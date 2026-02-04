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

## API overview
- `POST /auth/signup`
- `POST /auth/signin`
- `POST /auth/refresh`
- `GET /appointments/` (auth required)
- `POST /appointments/` (auth required)
- `DELETE /appointments/{appointment_id}` (auth required)
