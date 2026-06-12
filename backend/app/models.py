from pydantic import BaseModel, Field


class PolicyAnalysis(BaseModel):
    executive_summary: str = Field(default="")
    key_coverages: list[str] = Field(default_factory=list)
    exclusions: list[str] = Field(default_factory=list)
    waiting_periods: list[str] = Field(default_factory=list)
    claim_process: list[str] = Field(default_factory=list)
    risk_alerts: list[str] = Field(default_factory=list)
    simple_english_explanation: str = Field(default="")


class UploadResponse(BaseModel):
    policy_id: str
    filename: str
    pages: int
    analysis: PolicyAnalysis
    ai_powered: bool


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=1000)


class ChatResponse(BaseModel):
    answer: str


class HealthResponse(BaseModel):
    status: str
    service: str

