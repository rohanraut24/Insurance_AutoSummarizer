from fastapi import Depends, FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware

from app.ai import GeminiService
from app.config import Settings, get_settings
from app.models import ChatRequest, ChatResponse, HealthResponse, UploadResponse
from app.pdf import extract_pdf_text
from app.store import policy_store


app = FastAPI(
    title="Insurance Policy Intelligence Assistant API",
    description="Upload insurance PDFs, extract policy intelligence, and chat with the policy.",
    version="1.0.0",
)

settings = get_settings()
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def get_ai_service(settings: Settings = Depends(get_settings)) -> GeminiService:
    return GeminiService(settings.api_key)


@app.get("/api/health", response_model=HealthResponse)
async def health() -> HealthResponse:
    return HealthResponse(status="ok", service="insurance-policy-intelligence-api")


@app.post("/api/policies", response_model=UploadResponse)
async def upload_policy(
    file: UploadFile = File(...),
    ai_service: GeminiService = Depends(get_ai_service),
) -> UploadResponse:
    text, pages = await extract_pdf_text(file)
    analysis = ai_service.analyze_policy(text)
    record = policy_store.create(file.filename or "policy.pdf", text, pages, analysis)

    return UploadResponse(
        policy_id=record.policy_id,
        filename=record.filename,
        pages=record.pages,
        analysis=record.analysis,
        ai_powered=ai_service.is_enabled,
    )


@app.post("/api/policies/{policy_id}/chat", response_model=ChatResponse)
async def chat_with_policy(
    policy_id: str,
    request: ChatRequest,
    ai_service: GeminiService = Depends(get_ai_service),
) -> ChatResponse:
    record = policy_store.get(policy_id)
    if not record:
        raise HTTPException(status_code=404, detail="Policy session not found. Upload the PDF again.")

    answer = ai_service.chat(record.text, record.analysis, request.message)
    return ChatResponse(answer=answer)
