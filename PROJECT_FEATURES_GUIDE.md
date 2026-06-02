# Faculty Self-Appraisal System — Features and Usage Guide

## Overview
This project is a full-stack Faculty Self-Appraisal System built with:
- Frontend: React, Vite, Tailwind CSS, React Router
- Backend: Python, Flask, SQLAlchemy
- Auth: JWT-based authentication via Flask-JWT-Extended
- Database: SQLite by default; MySQL optional via environment configuration
- AI: Google Gemini analysis for admin insights

The system supports two main user roles:
- **Faculty**: register, log in, complete and submit appraisal forms, view their submissions
- **Admin**: sign in, view all submissions, sort records, generate AI insights

---

## Feature List

### Authentication and User Management
- User registration endpoint: `POST /api/register`
- User login endpoint: `POST /api/login`
- Password hashing using `werkzeug.security`
- JWT token issuance with user claims and role-based access
- Default admin account created automatically on backend startup:
  - Email: `admin@college.edu`
  - Password: `Admin@123`

### Faculty Appraisal Functionality
- Faculty form collects:
  - `personal` information
  - `publications`
  - `events` / seminars
  - `projects`
  - `lectures` / teaching details
- Dynamic multi-entry sections for publications, events, projects, and lecture records
- Submit appraisal data to backend via `POST /api/appraisal/submit`
- Faculty can fetch their own submissions via `GET /api/appraisal/mine`
- Submission data is stored in SQLite and serialized as JSON text fields

### Admin Dashboard
- Admin-only route protection via JWT role checks
- Admin endpoint to fetch all submissions: `GET /api/admin/all`
- Sorting options supported by query param `sort=`:
  - `name`
  - `emp_code`
  - `date`
- Admin panel displays:
  - faculty name
  - employee code
  - department
  - submission date
  - simple actions UI
- Dashboard summary cards for total submissions, departments, and average submissions

### AI Insights Feature
- Admin endpoint for AI insights: `GET /api/admin/insights`
- Collects faculty appraisal summaries and sends them to Google Gemini
- Generates:
  - overall activity summary
  - top-performing departments
  - strongest research publication contributors
  - event/seminar active faculty
  - improvement recommendations
- Uses `google.generativeai` SDK and model selection logic
- Configurable model via `GEMINI_MODEL` environment variable

### Backend Data Model
- `User` model
  - `name`
  - `employee_code`
  - `department`
  - `designation`
  - `email`
  - `password_hash`
  - `role`
- `Appraisal` model
  - `user_id`
  - `personal_info`
  - `publications`
  - `events`
  - `projects`
  - `lectures`
  - `submitted_at`
- Automatic DB creation on startup with `db.create_all()`

### Frontend User Experience
- Clean, dark UI with glassmorphism effects
- Role-based navigation
- Protected routes for logged-in users only
- Registration and login pages
- Faculty form with section navigation and repeated inputs
- Admin panel with sort controls and AI insight generation
- Local storage persistence of auth token and user metadata

### Project Setup and Run Experience
- `backend/requirements.txt` for Flask dependencies
- `frontend/package.json` and Vite scripts for frontend development
- `postman/Faculty-Self-Appraisal.postman_collection.json` import file for API testing

---

## Project Structure

```
project/
  backend/
    app.py
    config.py
    models.py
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
    postcss.config.js
    tailwind.config.js
    vite.config.js
    src/
      api.js
      App.jsx
      index.css
      main.jsx
      components/
        Navbar.jsx
        ProtectedRoute.jsx
      pages/
        AdminPanel.jsx
        FacultyForm.jsx
        Login.jsx
        Register.jsx
  postman/
    Faculty-Self-Appraisal.postman_collection.json
  README.md
  PROJECT_GUIDE.md
  PROJECT_FEATURES_GUIDE.md
```

---

## How to Run the Project

### 1. Start the Backend

From the project root:

```powershell
cd backend
python -m venv ..\.venv
..\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python app.py
```

If using Command Prompt:

```bat
cd backend
python -m venv ..\.venv
..\.venv\Scripts\activate.bat
python app.py
```

cd backend
python app.py

The backend starts by default at `http://127.0.0.1:5000`.

### 2. Start the Frontend

Open a second terminal from the project root:

```powershell
cd frontend
npm install
npm run dev
```

cd frontend
npm run dev

Open the URL shown in the terminal (usually `http://localhost:3000`).

### 3. Access the App
- Faculty users: use registration or login with role `faculty`
- Admin users: log in with default admin credentials and select role `admin`

---

## API Reference

### Auth
- `POST /api/register`
  - Body: `name`, `employee_code`, `department`, `email`, `password`, optionally `designation`, `role`
- `POST /api/login`
  - Body: `email`, `password`
  - Returns: JWT `token` and `user` metadata

### Faculty Appraisal
- `POST /api/appraisal/submit`
  - Requires JWT auth
  - Body: `personal`, `publications`, `events`, `projects`, `lectures`
- `GET /api/appraisal/mine`
  - Requires JWT auth
  - Returns current user's submissions

### Admin
- `GET /api/admin/all?sort=name|emp_code|date`
  - Requires JWT auth as admin
- `GET /api/admin/insights`
  - Requires JWT auth as admin
  - Returns Gemini-generated insights

---

## Environment Configuration

### Backend environment variables
- `DATABASE_URL` — optional SQLAlchemy connection string
- `JWT_SECRET_KEY` — JWT signing secret
- `GEMINI_API_KEY` — Google Gemini API key for AI insights
- `GEMINI_MODEL` — Gemini model name (`gemini-1.5-flash` by default)

### Frontend environment
- `VITE_API_URL` — override backend base URL if needed

---

## How to Use the App

### Faculty Workflow
1. Open the app and register a new account.
2. Log in with your email and password.
3. Complete the self-appraisal sections:
   - Personal information
   - Research publications
   - Events and seminars
   - Projects
   - Lectures and teaching
4. Add additional rows where needed using the `+ Add Another` buttons.
5. Submit the form.
6. Optionally revisit the form later to view the submission count.

### Admin Workflow
1. Log in as admin using the default credentials or an admin account.
2. Visit the Admin Panel.
3. Sort submissions by name, employee code, or submission date.
4. Click `✨ Generate AI Insights` to create a summarized admin report.
5. Review the generated insights for faculty trends and recommendations.

---

## Notes and Recommendations

- The backend automatically creates the SQLite database and default admin user on first start.
- If you want to use MySQL, set `DATABASE_URL` before launching the backend.
- The AI insights feature requires a valid Gemini API key. If missing, the admin route returns an error.
- The frontend stores auth data in browser `localStorage` for session persistence.

---

## Helpful Commands

From `frontend/`:
- `npm install`
- `npm run dev`
- `npm run build`
- `npm run preview`

From `backend/`:
- `python -m pip install -r requirements.txt`
- `python app.py`

---

## Postman
Import `postman/Faculty-Self-Appraisal.postman_collection.json` to test:
- register
- login
- submit appraisal
- fetch own submissions
- fetch admin submissions
- generate AI insights

---

## Summary
This project provides a complete faculty appraisal workflow with student/faculty self-service, admin oversight, and optional AI-assisted reporting. The architecture is modular and ready for extension, including improved form validation, pagination, admin details view, or richer analytics.
