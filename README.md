# BarberBook

Simple haircut appointment app with FastAPI + Postgres backend and React + Tailwind frontend.

## Stack
- Frontend: React + TypeScript + Tailwind (Vite)
- Backend: FastAPI + SQLAlchemy + Postgres

## Local setup

### 1) Postgres
```bash
cd C:\Users\evyat\Desktop\BarberBook
docker compose up -d
```
Data is stored in `postgres_data` inside the project.

### 2) Backend
```bash
cd C:\Users\evyat\Desktop\BarberBook\backend
python -m venv .venv
.\.venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
uvicorn app.main:app --reload
```

### 3) Frontend
```bash
cd C:\Users\evyat\Desktop\BarberBook\frontend
npm install
copy .env.example .env
npm run dev
```

## SQL runner script
Use this when you need to run custom SQL locally (for example, dropping tables during development).

1) Edit `backend/scripts/command.sql`
2) Run:
```bash
cd C:\Users\evyat\Desktop\BarberBook\backend
python scripts\run_sql.py
```

Optional: run a different SQL file
```bash
set SQL_FILE=C:\path\to\my.sql
python scripts\run_sql.py
```

## API overview
- `POST /auth/signup`
- `POST /auth/signin`
- `POST /auth/refresh`
- `GET /auth/me`
- `PUT /auth/me`
- `GET /appointments/` (auth required)
- `POST /appointments/` (auth required)
- `DELETE /appointments/{appointment_id}` (auth required)
