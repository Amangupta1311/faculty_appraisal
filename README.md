# Faculty Self-Appraisal System

Full-stack web app where faculty can register, log in, submit self-appraisal forms, and review their own submissions. Admin can view all submissions and sort by name, employee code, or date.

## Quick Manual Run

Open two PowerShell terminals from project root.

Terminal 1 (backend):

```powershell
cd backend
python -m venv ..\.venv
..\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python app.py
```

cd backend
python app.py

Terminal 2 (frontend):

```powershell
cd frontend
npm install
npm run dev
```

cd frontend
npm run dev

Stop both using Ctrl + C in each terminal.

If you are using Command Prompt (cmd) instead of PowerShell, use:

```bat
cd backend
python -m venv ..\.venv
..\.venv\Scripts\activate.bat
python app.py
```

## Tech Stack

- Frontend: React.js, React Router, Tailwind CSS, Vite
- Backend: Python, Flask
- Database: SQLAlchemy (SQLite default, MySQL optional)
- Auth: Flask-JWT-Extended (JWT)
- API Testing: Postman

## Current Project Status

- Frontend: Complete and connected to backend APIs
- Backend: Complete with auth, faculty, and admin routes
- Database: Already created for SQLite at backend/appraisal.db

## Folder Structure

```
project/
  backend/
    app.py
    models.py
    config.py
    requirements.txt
    appraisal.db
    .env.example
    routes/
      auth.py
      appraisal.py
      admin.py
      ai.py
  frontend/
    package.json
    src/
      api.js
      pages/
        Login.jsx
        Register.jsx
        FacultyForm.jsx
        AdminPanel.jsx
      components/
        Navbar.jsx
        ProtectedRoute.jsx
  postman/
    Faculty-Self-Appraisal.postman_collection.json
```

## Database Setup (Important)

### SQLite (default)

- No manual DB creation needed.
- The file backend/appraisal.db is auto-created on first backend run.

### MySQL (optional, your root/root setup)

1. Create database once in MySQL:
   CREATE DATABASE faculty_appraisal;
2. Set DATABASE_URL before running backend:
   PowerShell:
   $env:DATABASE_URL = "mysql+pymysql://root:root@127.0.0.1:3306/faculty_appraisal"
3. Run backend as usual; tables are auto-created by db.create_all().

If DATABASE_URL is not set, app uses SQLite automatically.

## Manual Run (Step-by-step)

Open two separate PowerShell terminals from the project root.

### Terminal 1: Start Backend

1. Go to backend folder:
  cd backend
2. Create virtual environment (first time only):
  python -m venv ..\.venv
3. Activate virtual environment (PowerShell):
  ..\.venv\Scripts\Activate.ps1
4. Activate virtual environment (Command Prompt / cmd):
  ..\.venv\Scripts\activate.bat
5. Install backend dependencies:
  python -m pip install -r requirements.txt
6. Start Flask backend:
  python app.py
7. Confirm backend is running at:
  http://127.0.0.1:5000

### Terminal 2: Start Frontend

1. Go to frontend folder:
  cd frontend
2. Install frontend dependencies:
  npm install
3. Start frontend:
  npm run dev
4. Open the URL shown in terminal (usually http://localhost:3000 or http://localhost:3001).

### To Stop the App

1. In frontend terminal, press Ctrl + C
2. In backend terminal, press Ctrl + C

## API Base URL

- Backend: http://127.0.0.1:5000
- Frontend expects backend at the above URL by default.

## API Endpoints

### Auth

- POST /api/register
  - Register new user (faculty by default)
- POST /api/login
  - Login and receive JWT + user info

### Faculty (JWT required)

- POST /api/appraisal/submit
  - Submit full appraisal form JSON
- GET /api/appraisal/mine
  - Get current faculty user's submissions

### Admin (JWT required, admin role only)

- GET /api/admin/all
  - Get all submissions
- GET /api/admin/all?sort=name
  - Sort by name
- GET /api/admin/all?sort=emp_code
  - Sort by employee code
- GET /api/admin/all?sort=date
  - Sort by submitted date (latest first)
- GET /api/admin/insights
  - Generate AI summary report from all faculty submissions using Gemini

## AI Feature Setup

Admin AI Insights adds one-click analysis in the admin panel. When the admin clicks "Generate AI Insights", the backend gathers all appraisal submissions, builds a summarized academic prompt, sends it to Google Gemini, and returns a concise report that is rendered on the admin page.

How to get Gemini API key:

1. Go to https://aistudio.google.com/app/apikey
2. Sign in with your Google account
3. Click "Create API Key"
4. Copy your key
5. Set it as an environment variable: `GEMINI_API_KEY` (recommended via a local `.env` file)

Note: `gemini-1.5-flash` is available on free tier and does not require billing setup for demo use. Google AI Studio free quota typically allows about 15 requests/minute, which is enough for project demos.

## Postman

Import:

- postman/Faculty-Self-Appraisal.postman_collection.json

Collection includes register, login, submit, mine, and all admin sort requests.
Login request automatically stores token into collection variable token.

## Default Admin Credentials

- Email: admin@college.edu
- Password: Admin@123

## Notes

- CORS is enabled for frontend-backend communication.
- JWT token is sent as Bearer token from frontend.
- For production, change JWT_SECRET_KEY via environment variable.
