# BarberBook

Simple haircut appointment app with FastAPI + Postgres backend and React + Tailwind frontend.

## Stack
- Frontend: React + TypeScript + Tailwind (Vite)
- Backend: FastAPI + SQLAlchemy + Postgres

## Local setup

### Start everything with one command (recommended)
```powershell
powershell -ExecutionPolicy Bypass -File .\start.ps1
```
This opens 3 terminal windows:
- Docker (`docker compose up`)
- Backend (`uvicorn app.main:app --reload`)
- Frontend (`npm run dev`)

### 1) Postgres
```bash
cd .
docker compose up -d
```
Data is stored in `postgres_data` inside the project.

### 2) Backend
```bash
cd backend
python -m venv .venv
.\.venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
uvicorn app.main:app --reload
```

### 3) Frontend
```bash
cd frontend
npm install
copy .env.example .env
npm run dev
```

## SQL runner script
Use this when you need to run custom SQL locally (for example, dropping tables during development).

1) Edit `backend/scripts/command.sql`
2) Run:
```bash
cd backend
python scripts\run_sql.py
```

Optional: run a different SQL file
```bash
set SQL_FILE=C:\path\to\my.sql
python scripts\run_sql.py
```

## API overview
### Auth

```text
POST    /auth/signup                          Create a new user account.
POST    /auth/signin                          Sign in and get auth tokens.
POST    /auth/refresh                         Refresh access token.
GET     /auth/me                              Get current user profile (auth required).
PUT     /auth/me                              Update current user profile (auth required).
```

### Appointments

```text
GET     /appointments/                        List appointments (auth required).
POST    /appointments/                        Create an appointment (auth required).
DELETE  /appointments/{appointment_id}        Delete an appointment (auth required).
```

## Screenshots

<table>
  <tr>
    <td><img src="screenshots/1.png" alt="Screenshot 1" /></td>
    <td><img src="screenshots/2.png" alt="Screenshot 2" /></td>
  </tr>
  <tr>
    <td><img src="screenshots/3.png" alt="Screenshot 3" /></td>
    <td><img src="screenshots/4.png" alt="Screenshot 4" /></td>
  </tr>
  <tr>
    <td><img src="screenshots/5.png" alt="Screenshot 5" /></td>
    <td><img src="screenshots/6.png" alt="Screenshot 6" /></td>
  </tr>
  <tr>
    <td><img src="screenshots/7.png" alt="Screenshot 7" /></td>
    <td><img src="screenshots/8.png" alt="Screenshot 8" /></td>
  </tr>
</table>
