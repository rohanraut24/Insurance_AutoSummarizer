from dataclasses import dataclass
from datetime import datetime, timezone
from uuid import uuid4

from app.models import PolicyAnalysis


@dataclass
class PolicyRecord:
    policy_id: str
    filename: str
    text: str
    pages: int
    analysis: PolicyAnalysis
    created_at: datetime


class InMemoryPolicyStore:
    def __init__(self) -> None:
        self._records: dict[str, PolicyRecord] = {}

    def create(self, filename: str, text: str, pages: int, analysis: PolicyAnalysis) -> PolicyRecord:
        policy_id = str(uuid4())
        record = PolicyRecord(
            policy_id=policy_id,
            filename=filename,
            text=text,
            pages=pages,
            analysis=analysis,
            created_at=datetime.now(timezone.utc),
        )
        self._records[policy_id] = record
        return record

    def get(self, policy_id: str) -> PolicyRecord | None:
        return self._records.get(policy_id)


policy_store = InMemoryPolicyStore()

