# CodeAble

**Design and Implementation of an Interactive Digital C++ Learning Platform for Visualizing Fundamental Programming Concepts**

CodeAble is a browser-based platform that helps beginner programmers understand fundamental
C++ concepts through structured explanations, visual simulations, guided code tracing and
exercises, with accessibility features for learners with different needs.

> **Status:** stage 2. The landing page, navigation, learning dashboard and the complete
> **Variables & Data Types** module (lessons, interactive variable visualizer, practice questions
> and a graded quiz) work. The other five modules, accessibility settings and learner accounts
> are not implemented yet and are labelled "Coming soon".

## Tech stack

| Layer    | Technology                                          |
| -------- | --------------------------------------------------- |
| Frontend | React 19, JavaScript, HTML5, CSS3 (built with Vite) |
| Backend  | Python 3.10+, Flask 3 REST API                      |
| Database | SQLite (Python standard library `sqlite3`)          |

C++ programs are **never executed on the server**. Visualisations use predefined, validated
examples and a deterministic code-tracing engine.

## Project structure

```
.
├── backend/                 Flask REST API
│   ├── app/
│   │   ├── __init__.py      Application factory (create_app)
│   │   ├── config.py        Environment-based configuration
│   │   ├── content/         Lesson and quiz content (JSON), seeded into SQLite on start-up
│   │   ├── content.py       Content loading, validation and seeding
│   │   ├── cors.py          CORS allow-list for direct browser calls
│   │   ├── db.py            SQLite connection helpers + `init-db` CLI command
│   │   ├── errors.py        JSON error handlers
│   │   ├── progress.py      Learning status derived from quiz attempts
│   │   ├── schema.sql       Database schema
│   │   └── routes/          API blueprints (mounted under /api)
│   ├── instance/            SQLite database file (generated, git-ignored)
│   ├── tests/               pytest test suite
│   ├── requirements.txt
│   ├── .env.example
│   └── run.py               Development entry point
├── frontend/                React single-page app
│   ├── public/
│   ├── src/
│   │   ├── components/      Reusable UI components (lesson/, quiz/, visualizer/)
│   │   ├── data/            Static landing-page content and status labels
│   │   ├── hooks/           Data-loading hook (useApiResource)
│   │   ├── pages/           One component per route (Home, Learn, Module, Practice, ...)
│   │   ├── services/api.js  API client
│   │   ├── styles/          Global styles and design tokens
│   │   ├── visualizer/      Deterministic tracing engine (no UI) + unit tests
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   └── vite.config.js       Includes the /api dev proxy to Flask
├── docs/                    Proposal, requirements and design documents
└── README.md
```

## Prerequisites

- Node.js 20.19+ or 22.12+ (required by Vite 8) and npm
- Python 3.10+ and pip
- Git

## Getting started

### 1. Backend (Flask API)

```bash
cd backend
python -m venv .venv
# Windows: .venv\Scripts\activate    macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env        # Windows: copy .env.example .env
python run.py
```

The API runs at <http://127.0.0.1:5000>. The SQLite database is created automatically at
`backend/instance/codeable.db` on first start. You can also run `flask --app run init-db`.

### 2. Frontend (React)

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open <http://localhost:5173>. During development Vite forwards every `/api/*` request to the
Flask server on port 5000. **Flask must be running**; otherwise the proxy answers `502` and the
System status panel shows "Backend is not reachable" (it re-checks every 10 seconds).
Flask also sends CORS headers for the origins in `CORS_ORIGINS`, so the frontend can call it
directly by setting `VITE_API_BASE_URL=http://127.0.0.1:5000` in `frontend/.env.local`.

### Windows 11 (PowerShell)

Terminal 1 – backend:

```powershell
cd backend
py -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
Copy-Item .env.example .env
.\.venv\Scripts\python.exe run.py
```

Terminal 2 – frontend:

```powershell
cd frontend
npm install
npm run dev
```

Calling `.venv\Scripts\python.exe` directly avoids the PowerShell execution-policy error that
`Activate.ps1` can raise. If `py` is not found, install Python from python.org (tick
"Add python.exe to PATH") or use `python` instead.

### Troubleshooting "Backend is not reachable"

1. Make sure the backend terminal shows `Running on http://127.0.0.1:5000`.
2. Open <http://127.0.0.1:5000/api/health> in the browser; it should return JSON with `"status": "ok"`.
3. `ModuleNotFoundError: No module named 'flask'` means the dependencies were installed into a
   different Python; rerun the `pip install` command above with `.venv\Scripts\python.exe`.
4. If port 5000 is in use, set `FLASK_RUN_PORT=5001` in `backend/.env` and
   `VITE_BACKEND_URL=http://127.0.0.1:5001` in `frontend/.env.local`, then restart both servers.

## API

| Method | Endpoint                              | Description                                               |
| ------ | ------------------------------------- | --------------------------------------------------------- |
| GET    | `/api/health`                         | Backend and database status (200 OK / 503 degraded)       |
| GET    | `/api/modules`                        | All six modules with objectives, difficulty and status    |
| GET    | `/api/modules/<slug>`                 | Lesson sections and visualizer program (404 if not built) |
| GET    | `/api/modules/<slug>/quiz`            | Quiz questions **without** answers                        |
| POST   | `/api/modules/<slug>/quiz/attempts`   | Body `{"answers": {"var-q1": "c", ...}}`; graded on the server, returns score, feedback and explanations, and stores the attempt (201) |
| GET    | `/api/progress`                       | Per-module status, best score and recent quiz attempts    |

Learning status is computed from stored quiz attempts: `not_started`, `in_progress`, or
`completed` once a quiz score reaches `QUIZ_PASS_PERCENTAGE` (70%). Modules that are not built
yet are `coming_soon`. There are no learner accounts yet, so progress belongs to the local
installation.

Example response:

```json
{
  "status": "ok",
  "service": "CodeAble API",
  "version": "0.1.0",
  "database": { "status": "connected", "schema_version": 2 },
  "timestamp": "2026-11-30T21:51:17.350123+00:00"
}
```

Errors are returned as JSON: `{"error": {"code": 404, "name": "Not Found", "message": "..."}}`.

## Checks

```bash
# Backend tests
cd backend && python -m pytest

# Frontend tracing-engine tests, lint and production build
cd frontend && npm test && npm run lint && npm run build
```

## Adding a learning module

The Variables & Data Types module is the template for the other five:

1. Write `backend/app/content/<module>.json` with `visualizer`, `sections` and `quiz`, following
   `variables.json`. Each section has `explanation`, `syntax`, `example`, `visual` (a trace
   program) and `practice`.
2. Add `"lesson_file": "<module>.json"` to that module in `backend/app/content/modules.json`.
3. Restart Flask. The content is validated (trace steps, literals, answers) and seeded into
   SQLite; invalid content stops start-up with a message naming the problem.
4. Trace programs use `declare`, `assign` and `output` steps, which the frontend engine in
   `frontend/src/visualizer/variableTrace.js` turns into visual states. Later modules (loops,
   arrays, functions) will add new step types to this engine.

## Environment variables

| File                | Variable            | Default                 | Purpose                                 |
| ------------------- | ------------------- | ----------------------- | --------------------------------------- |
| `backend/.env`      | `CODEABLE_ENV`      | `development`           | `development`, `testing` or `production` |
|                     | `SECRET_KEY`        | dev-only value          | Flask secret key                        |
|                     | `DATABASE_PATH`     | `codeable.db`           | SQLite file (relative to `instance/`)   |
|                     | `CORS_ORIGINS`      | `http://localhost:5173,http://127.0.0.1:5173` | Origins allowed to call the API directly |
|                     | `FLASK_RUN_HOST`    | `127.0.0.1`             | Host for `python run.py`                |
|                     | `FLASK_RUN_PORT`    | `5000`                  | Port for `python run.py`                |
| `frontend/.env.local` | `VITE_BACKEND_URL` | `http://127.0.0.1:5000` | Target of the Vite `/api` proxy        |
|                     | `VITE_API_BASE_URL` | empty (same origin)     | API base URL used by the browser        |

## Roadmap

1. Project foundation (done)
2. Learning dashboard, navigation and the Variables & Data Types module with visualizer and quiz (done)
3. Decision making, loops, functions, arrays, basic debugging
4. Extend the tracing engine for control flow, arrays and function calls
5. More exercise types
6. Accessibility settings (text-to-speech, font size, contrast)
7. Learner progress tracking
