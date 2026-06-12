from fastapi import HTTPException, UploadFile
import fitz


MAX_FILE_SIZE = 15 * 1024 * 1024
MAX_TEXT_CHARS = 80_000


async def extract_pdf_text(file: UploadFile) -> tuple[str, int]:
    if file.content_type not in {"application/pdf", "application/octet-stream"}:
        raise HTTPException(status_code=400, detail="Please upload a PDF file.")

    data = await file.read()
    if not data:
        raise HTTPException(status_code=400, detail="The uploaded PDF is empty.")
    if len(data) > MAX_FILE_SIZE:
        raise HTTPException(status_code=413, detail="PDF is too large. Please upload a file under 15 MB.")

    try:
        document = fitz.open(stream=data, filetype="pdf")
    except Exception as exc:
        raise HTTPException(status_code=400, detail="Could not read this PDF.") from exc

    pages: list[str] = []
    for page in document:
        text = page.get_text("text").strip()
        if text:
            pages.append(text)

    full_text = "\n\n".join(pages).strip()
    if not full_text:
        raise HTTPException(
            status_code=422,
            detail="No readable text found. Scanned PDFs need OCR before analysis.",
        )

    return full_text[:MAX_TEXT_CHARS], document.page_count

