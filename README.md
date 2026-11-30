# CodeAble

**Design and Implementation of an Interactive Digital C++ Learning Platform for Visualizing Fundamental Programming Concepts**

CodeAble is a browser-based platform that helps beginner programmers understand fundamental
C++ concepts through structured explanations, visual simulations, guided code tracing and
exercises, with accessibility features for learners with different needs.

> **Status:** project foundation (stage 1). The landing page, the Flask API with a health check,
> and the SQLite setup work. The learning modules have not been implemented yet.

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
│   │   ├── db.py            SQLite connection helpers + `init-db` CLI command
│   │   ├── errors.py        JSON error handlers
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
│   │   ├── components/      Reusable UI components
│   │   ├── data/            Static content (modules, features)
│   │   ├── services/api.js  API client
│   │   ├── styles/          Global styles and design tokens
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
Flask server, so the frontend and backend share an origin and no CORS configuration is needed.

## API

| Method | Endpoint      | Description                                     |
| ------ | ------------- | ----------------------------------------------- |
| GET    | `/api/health` | Backend and database status (200 OK / 503 degraded) |

Example response:

```json
{
  "status": "ok",
  "service": "CodeAble API",
  "version": "0.1.0",
  "database": { "status": "connected", "schema_version": 1 },
  "timestamp": "2026-11-30T21:51:17.350123+00:00"
}
```

Errors are returned as JSON: `{"error": {"code": 404, "name": "Not Found", "message": "..."}}`.

## Checks

```bash
# Backend tests
cd backend && python -m pytest

# Frontend lint and production build
cd frontend && npm run lint && npm run build
```

## Environment variables

| File                | Variable            | Default                 | Purpose                                 |
| ------------------- | ------------------- | ----------------------- | --------------------------------------- |
| `backend/.env`      | `CODEABLE_ENV`      | `development`           | `development`, `testing` or `production` |
|                     | `SECRET_KEY`        | dev-only value          | Flask secret key                        |
|                     | `DATABASE_PATH`     | `codeable.db`           | SQLite file (relative to `instance/`)   |
|                     | `FLASK_RUN_HOST`    | `127.0.0.1`             | Host for `python run.py`                |
|                     | `FLASK_RUN_PORT`    | `5000`                  | Port for `python run.py`                |
| `frontend/.env.local` | `VITE_BACKEND_URL` | `http://127.0.0.1:5000` | Target of the Vite `/api` proxy        |
|                     | `VITE_API_BASE_URL` | empty (same origin)     | API base URL used by the browser (must be same-origin; CORS is not enabled) |

## Roadmap

1. Project foundation (done)
2. Learning dashboard and module page layout
3. Variables & data types, decision making, loops, functions, arrays, basic debugging
4. Interactive C++ code visualiser (deterministic tracing engine)
5. Exercises and quizzes with immediate feedback
6. Accessibility settings (text-to-speech, font size, contrast)
7. Learner progress tracking
