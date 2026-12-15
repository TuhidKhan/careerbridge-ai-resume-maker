# CareerBridge — Resume and Cover Letter Maker

An AI-powered web application that takes a candidate's real background and a job advertisement, then generates a tailored, ATS-friendly **Resume** and **Cover Letter** in seconds.

Built with a **Python + FastAPI** AI backend (featuring automatic **Gemini -> Groq** fallback) and a **Next.js + Tailwind CSS** frontend ready for Vercel.

---

## Key Features

- **Job Ad Analysis (Chain of Thought):** Extracts key ATS keywords and maps them to the candidate's real skills before writing.
- **Anti-Hallucination Prompting:** Strictly forbids inventing fake employers, degrees, dates, or metrics.
- **Automatic LLM Fallback Router:** Uses **Google Gemini** (`gemini-3.5-flash-lite`) first, and automatically switches to **Groq** (`openai/gpt-oss-120b`) if Gemini hits a rate limit or downtime.
- **3 Instant Resume Templates:** Switch between **ATS Classic**, **Modern Tech**, and **Executive Clean** without re-calling the AI.
- **Tone Switching:** Generate or regenerate cover letters in **Formal**, **Friendly**, or **Confident** tones.
- **ATS Keyword Match Evaluator:** Calculates a real-time keyword match percentage and highlights matched vs. missing keywords.
- **Copy & PDF Export:** 1-click plain-text copy and clean print-to-PDF support.

---

## Project Structure

```text
resume_maker/
├── backend/
│   ├── prompts/
│   │   ├── resume_prompt.txt
│   │   └── cover_letter_prompt.txt
│   ├── utils/
│   │   ├── llm_router.py       # Gemini -> Groq automatic fallback
│   │   ├── generator.py        # Prompt loading & JSON generation
│   │   └── evaluator.py        # ATS keyword match & cover letter checks
│   ├── main.py                 # FastAPI server
│   └── requirements.txt
├── frontend/                   # Next.js + Tailwind CSS UI (Vercel-ready)
├── examples/
│   ├── sample_profile.json
│   ├── job_ad_1_python_dev.txt
│   ├── job_ad_2_data_analyst.txt
│   └── outputs/                # Saved example results
├── .env.example
└── README.md
```

---

## How to Run Locally

### 1. Configure API Keys
Copy `.env.example` to `.env` in the project root and add your keys:
```env
GEMINI_API_KEY=your_gemini_api_key_here
GROQ_API_KEY=your_groq_api_key_here
```

### 2. Start the Python Backend (Terminal 1)
```powershell
.\.venv\Scripts\activate
uvicorn backend.main:app --reload --port 8000
```
Health check: `http://localhost:8000/api/health`

### 3. Start the Next.js Frontend (Terminal 2)
```powershell
cd frontend
npm run dev
```
Open **`http://localhost:3000`** in your browser.

---

## Deploying to Vercel

1. **Backend:** Deploy `backend/` to a Python host such as **Render** or **Railway** with `GEMINI_API_KEY` and `GROQ_API_KEY` set in its environment variables, using start command:
   ```bash
   uvicorn backend.main:app --host 0.0.0.0 --port $PORT
   ```
2. **Frontend:** Import the `frontend/` directory into **Vercel** and add the environment variable:
   ```env
   NEXT_PUBLIC_API_URL=https://your-backend-url.onrender.com
   ```

---

Developed by **Tuhid Khan**
- LinkedIn: https://www.linkedin.com/in/tuhid-khan/
- GitHub: https://github.com/TuhidKhan
