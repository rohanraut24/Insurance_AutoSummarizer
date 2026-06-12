export type PolicyAnalysis = {
  executive_summary: string;
  key_coverages: string[];
  exclusions: string[];
  waiting_periods: string[];
  claim_process: string[];
  risk_alerts: string[];
  simple_english_explanation: string;
};

export type UploadResponse = {
  policy_id: string;
  filename: string;
  pages: number;
  analysis: PolicyAnalysis;
  ai_powered: boolean;
};

export type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000";

export async function uploadPolicy(file: File): Promise<UploadResponse> {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(`${API_BASE_URL}/api/policies`, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    throw new Error(await getErrorMessage(response));
  }

  return response.json();
}

export async function askPolicy(policyId: string, message: string): Promise<string> {
  const response = await fetch(`${API_BASE_URL}/api/policies/${policyId}/chat`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ message }),
  });

  if (!response.ok) {
    throw new Error(await getErrorMessage(response));
  }

  const data = (await response.json()) as { answer: string };
  return data.answer;
}

async function getErrorMessage(response: Response): Promise<string> {
  try {
    const data = (await response.json()) as { detail?: string };
    return data.detail ?? "Request failed. Please try again.";
  } catch {
    return "Request failed. Please try again.";
  }
}

