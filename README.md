# CareerNexus AI — AI-Powered Job & Interview Master Platform

**CareerNexus AI** is an enterprise-grade, end-to-end job readiness and interview master platform. It empowers software engineering candidates and professionals to optimize their resumes, practice aptitude exams, master Data Structures & Algorithms, track spaced repetition revision schedules, and conduct live interactive AI mock interviews with real-time feedback.

---

## 🌟 System Architecture Overview

```
[ Next.js / React Single Page App ]
               │
               ▼ (Nginx API Gateway / Reverse Proxy)
     ┌───────────────────┐
     │  FastAPI Backend  │ ─── [ AI Resume ATS Engine ]
     └─────────┬─────────┘ ─── [ Code Execution Judge ]
               │           ─── [ Interactive Speech AI ]
     ┌─────────┴─────────┐
     ▼                   ▼
[ PostgreSQL ]        [ Redis ]
```

---

## 🔥 Key Platform Features

| Module | Features & Capabilities |
| :--- | :--- |
| **Authentication & RBAC** | JWT Authentication, Bcrypt password hashing, Candidate & Admin role switching, XP level tracking, and activity streak counters. |
| **AI Resume ATS Analyzer** | Drag & drop PDF/text upload, target job role keyword matrix, ATS score meter (0-100%), missing keywords list, and AI bullet point action-verb rewriter. |
| **Aptitude Test Suite** | Quantitative, Logical Reasoning, and Core CS Fundamentals categories. Timed 5-minute exam mode, question palette grid, and detailed solution walkthroughs. |
| **Coding IDE & Judge** | Multi-language code editor (Python, JavaScript, C++, Java), automated test suite execution engine, runtime speed (ms) & memory tracking (KB). |
| **DSA Problem Tracker** | Spaced repetition status tracking (*Unsolved*, *Attempted*, *Mastered*, *Needs Revision*), search filters, intuition notes editor, and revision schedule. |
| **AI Mock Interview Room** | Persona selector (Senior Tech Lead, HR Specialist, System Architect), dynamic question generation, Web Speech API Text-to-Speech audio synthesis. |
| **Interview Feedback Report** | Scores across Technical Accuracy, Communication, Problem Solving Depth, and Behavioral Alignment (STAR method), transcript sentiment analysis. |
| **Progress Dashboard** | Competency radar chart (Recharts), readiness index gauge, XP activity timeline, and quick action cards. |
| **Global Leaderboard** | Top candidate standings based on coding speed, aptitude precision, and interview scores. |
| **Admin Control Panel** | System health telemetry, total submissions metrics, and management forms for adding new coding challenges and aptitude questions. |

---

## ⚡ Quick Start & Running Locally

### Option 1: Local Development (FastAPI + Vite React)

#### 1. Backend Setup
```bash
cd backend
python -m venv venv
# On Windows PowerShell:
.\venv\Scripts\Activate.ps1

pip install -r requirements.txt
python seed_data.py
python main.py
```
*Backend runs on `http://localhost:8000`. Swagger API docs available at `http://localhost:8000/docs`.*

#### 2. Frontend Setup
```bash
cd ../frontend
npm install
npm run dev
```
*Frontend runs on `http://localhost:3000`.*

---

### Option 2: Docker Container Deployment

Run the complete platform stack (Frontend, Backend API, PostgreSQL, Redis) via Docker Compose:

```bash
docker-compose up --build
```
Access the application at `http://localhost:3000`.

---

## 🔑 Demo Login Credentials

- **Candidate Demo Account**: `user@careernexus.ai` / `password123`
- **Admin Supervisor Account**: `admin@careernexus.ai` / `admin123`

---

## 🧪 Running Automated Tests

Run backend FastAPI pytest suite:
```bash
cd backend
pytest test_main.py
```
