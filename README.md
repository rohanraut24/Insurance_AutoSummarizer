# Insurance Policy Intelligence Assistant

Hackathon-ready AI web app for uploading insurance policy PDFs, extracting policy intelligence, and chatting with the policy.

## Stack

- Frontend: Next.js 15 App Router, TypeScript, Tailwind CSS
- Backend: Python FastAPI
- AI: Google Gemini 2.5 Flash
- PDF Processing: PyMuPDF
- Storage: In-memory only

## Run Locally

### Backend

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
uvicorn app.main:app --reload --port 8000
```

Set `GEMINI_API_KEY` or `GOOGLE_API_KEY` in `backend/.env` for Gemini responses. Without a key, the backend returns deterministic demo summaries so the app still runs.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:3000`.

## API

- `GET /api/health`
- `POST /api/policies` with multipart field `file`
- `POST /api/policies/{policy_id}/chat` with JSON `{ "message": "..." }`

