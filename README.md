## VidyaSaathi 🎓

Multilingual AI learning companion for students, built as a **fullstack app**:

- **Frontend**: Next.js 16 (React 19) — `frontend/`
- **Backend**: FastAPI (Python) — `backend/`
- **AI**: Google Gemini via `google-generativeai`

### Features

- **Snap & Learn**: Upload textbook pages / notes and get step‑by‑step explanations.
- **AI Tutor**: Chat with a friendly tutor in your preferred language.
- **Smart Study Planner**: AI‑generated flashcards + spaced repetition and exam readiness.
- **Research Copilot**: Search academic papers and auto‑generate citations.
- **Assignment Feedback**: Rubric‑based feedback for essays, code, and lab reports.

---

## 1. Prerequisites

- **Node.js** 18+ (for Next.js frontend)
- **Python** 3.10–3.13 (for FastAPI backend)
- A **Google Gemini API key**

---

## 2. Backend Setup (`backend/`)

From the `backend` folder:

```bash
cd backend

# Create & activate virtualenv (Linux/macOS)
python3 -m venv .venv
source .venv/bin/activate

# Or on Windows (PowerShell)
python -m venv .venv
.venv\Scripts\Activate.ps1

# Install dependencies
python -m pip install --upgrade pip
python -m pip install -r requirements.txt
```

### Configure environment

Create a `.env` file in `backend/`:

```bash
GEMINI_API_KEY=your_gemini_api_key_here
```

### Run the API

```bash
cd backend
source .venv/bin/activate  # or Windows equivalent
python -m uvicorn app:app --reload --port 8000
```

The API will be available at `http://localhost:8000`.

Key endpoints:

- `GET /` – Health/info
- `POST /snap-learn` – Image → explanation
- `POST /tutor` – Chat tutor
- `POST /study-planner` – Study plan
- `POST /research` – Research copilot
- `POST /feedback` – Assignment feedback
- `POST /flashcards` – Flashcard generation

---

## 3. Frontend Setup (`frontend/`)

From the `frontend` folder:

```bash
cd frontend
npm install
```

### Configure environment (optional)

By default, the frontend talks to `http://localhost:8000` for the API.  
To point to another backend URL (e.g. deployed server), create `frontend/.env.local`:

```bash
NEXT_PUBLIC_API_BASE_URL=https://your-backend-host.com
```

### Run the Next.js dev server

```bash
cd frontend
npm run dev
```

The app will be available at `http://localhost:3000`.

Make sure **both** servers are running:

- FastAPI backend: `http://localhost:8000`
- Next.js frontend: `http://localhost:3000`

---

## 4. How the pieces connect

- The frontend never calls Gemini directly.
- All AI features go through the FastAPI backend:
  - `src/lib/gemini.js` uses `fetch` to call the backend endpoints.
- Backend uses `google-generativeai` with your `GEMINI_API_KEY`.
- CORS is enabled in `backend/app.py` so the browser can call the API from `localhost:3000`.

---

## 5. Production / Sharing Notes

- **Do not commit or share** your `.env` files with API keys.
- When sharing:
  - Zip the whole `Vidyasaathi` folder **without** `.env` files, or
  - Push `backend/` and `frontend/` to GitHub and document how to create `.env`.

---

## 6. Troubleshooting

- **`ModuleNotFoundError: No module named 'google'`**  
  - Make sure you activated the virtualenv **and** used `python -m pip install -r requirements.txt`.
  - Run `python -c "import google.generativeai; print('OK')"` inside the venv to confirm.

- **Frontend can’t reach backend (`CORS` or `Network` errors)**  
  - Check backend is running on `http://localhost:8000`.
  - If backend runs on a different host/port, set `NEXT_PUBLIC_API_BASE_URL` accordingly.

"# vidhyasaathi" 
