from __future__ import annotations

import json
import re
from typing import Any

from google import genai

from app.models import PolicyAnalysis


ANALYSIS_PROMPT_TEMPLATE = """
You are an insurance policy analyst. Analyze the policy text and return only valid JSON.

Required JSON shape:
{
  "executive_summary": "2-4 sentence summary for a business user",
  "key_coverages": ["coverage item with limit/condition if present"],
  "exclusions": ["important exclusion"],
  "waiting_periods": ["waiting period or 'No explicit waiting period found'"],
  "claim_process": ["step in claim process"],
  "risk_alerts": ["risk, ambiguity, missing clause, or customer action item"],
  "simple_english_explanation": "Plain-language explanation with no jargon"
}

Rules:
- Be specific when the text gives limits, dates, conditions, deductibles, or eligibility rules.
- Do not invent facts.
- If a section is missing, say it was not found in the provided text.
- Keep lists concise and demo-friendly.

Policy text:
{{policy_text}}
""".strip()


CHAT_PROMPT = """
You are an insurance policy assistant. Answer the user's question using only the policy text and prior extracted analysis.
If the policy does not contain the answer, say that clearly and suggest what clause or document the user should check.
Use simple English and call out risks or conditions.

Extracted analysis:
{analysis}

Policy text:
{policy_text}

User question:
{question}
""".strip()


class GeminiService:
    def __init__(self, api_key: str | None):
        self.api_key = api_key
        self.client = genai.Client(api_key=api_key) if api_key else None

    @property
    def is_enabled(self) -> bool:
        return self.client is not None

    def analyze_policy(self, policy_text: str) -> PolicyAnalysis:
        if not self.client:
            return fallback_analysis(policy_text)

        response = self.client.models.generate_content(
            model="gemini-2.5-flash",
            contents=ANALYSIS_PROMPT_TEMPLATE.replace("{{policy_text}}", policy_text),
            config={"response_mime_type": "application/json", "temperature": 0.2},
        )
        parsed = _parse_json(response.text or "{}")
        return PolicyAnalysis(**parsed)

    def chat(self, policy_text: str, analysis: PolicyAnalysis, question: str) -> str:
        if not self.client:
            return fallback_chat(policy_text, question)

        response = self.client.models.generate_content(
            model="gemini-2.5-flash",
            contents=CHAT_PROMPT.format(
                analysis=analysis.model_dump_json(indent=2),
                policy_text=policy_text[:60_000],
                question=question,
            ),
            config={"temperature": 0.3},
        )
        return (response.text or "").strip()


def _parse_json(raw: str) -> dict[str, Any]:
    try:
        return json.loads(raw)
    except json.JSONDecodeError:
        match = re.search(r"\{.*\}", raw, flags=re.DOTALL)
        if not match:
            raise
        return json.loads(match.group(0))


def fallback_analysis(policy_text: str) -> PolicyAnalysis:
    lowered = policy_text.lower()

    coverages = _find_lines(
        policy_text,
        ["coverage", "benefit", "sum insured", "insured amount", "limit", "indemnity"],
        "No explicit coverage table found in the provided text.",
    )
    exclusions = _find_lines(
        policy_text,
        ["exclusion", "not covered", "excluded", "does not cover", "limitation"],
        "No explicit exclusion clause found in the provided text.",
    )
    waiting = _find_lines(
        policy_text,
        ["waiting period", "waiting", "moratorium", "pre-existing", "pre existing"],
        "No explicit waiting period found in the provided text.",
    )
    claims = _find_lines(
        policy_text,
        ["claim", "notify", "intimation", "documents", "settlement"],
        "Claim steps were not clearly found in the provided text.",
    )

    risk_alerts = []
    if "pre-existing" in lowered or "pre existing" in lowered:
        risk_alerts.append("Pre-existing condition language appears in the policy. Confirm disclosure and waiting-period rules.")
    if "deductible" in lowered:
        risk_alerts.append("A deductible appears to apply. Check the amount and whether it applies per claim or per policy year.")
    if "exclusion" in lowered:
        risk_alerts.append("Review exclusions carefully before relying on a benefit.")
    if not risk_alerts:
        risk_alerts.append("Gemini API key is not configured, so this is a rule-based demo analysis. Verify against the full policy wording.")

    intro = _first_sentences(policy_text, 3)
    return PolicyAnalysis(
        executive_summary=(
            "This policy has been parsed successfully. "
            "Configure GEMINI_API_KEY for full AI analysis; the current result is a deterministic demo extraction. "
            f"Opening text: {intro}"
        ),
        key_coverages=coverages,
        exclusions=exclusions,
        waiting_periods=waiting,
        claim_process=claims,
        risk_alerts=risk_alerts,
        simple_english_explanation=(
            "This document explains what the insurer may pay for, what it will not pay for, "
            "conditions that must be met, and how to submit a claim. Check limits, exclusions, "
            "waiting periods, deductibles, and notice deadlines before making a decision."
        ),
    )


def fallback_chat(policy_text: str, question: str) -> str:
    keywords = [word.lower() for word in re.findall(r"[A-Za-z]{4,}", question)[:8]]
    matches = []
    for line in _clean_lines(policy_text):
        lower_line = line.lower()
        if any(keyword in lower_line for keyword in keywords):
            matches.append(line)
        if len(matches) == 4:
            break

    if not matches:
        return (
            "I could not find a clear answer in the extracted text using the local demo mode. "
            "Set GEMINI_API_KEY for semantic policy chat, or check the relevant policy clause manually."
        )

    return "Relevant policy text I found:\n\n" + "\n".join(f"- {match}" for match in matches)


def _find_lines(policy_text: str, terms: list[str], empty_message: str) -> list[str]:
    lines = []
    for line in _clean_lines(policy_text):
        lower_line = line.lower()
        if any(term in lower_line for term in terms):
            lines.append(line)
        if len(lines) == 5:
            break
    return lines or [empty_message]


def _clean_lines(policy_text: str) -> list[str]:
    return [
        re.sub(r"\s+", " ", line).strip()
        for line in policy_text.splitlines()
        if len(re.sub(r"\s+", " ", line).strip()) > 35
    ]


def _first_sentences(text: str, limit: int) -> str:
    compact = re.sub(r"\s+", " ", text).strip()
    sentences = re.split(r"(?<=[.!?])\s+", compact)
    return " ".join(sentences[:limit])[:600]
