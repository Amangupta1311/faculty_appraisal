# Faculty Self-Appraisal System - Project Guide

## 1. What This Project Is

The Faculty Self-Appraisal System is a full-stack web application designed for colleges and universities.

It allows faculty members to:
- register and log in
- fill out self-appraisal forms
- add academic and professional activity details
- submit the appraisal for review
- view their own submitted appraisals

It allows admins to:
- log in as an administrator
- view all faculty submissions
- sort submissions by name, employee code, or date
- manage the appraisal records

## 2. What The Project Does

This project digitizes the faculty self-appraisal process.

Instead of using paper forms or manual spreadsheets, the system provides:
- structured online form entry
- centralized data storage
- role-based access control
- easy retrieval of submissions
- admin-side review and sorting

## 3. How This Project Helps

This system helps in several ways:

- Saves time for faculty because they can enter data once and submit online
- Reduces paperwork and manual record handling
- Makes data easier to organize and search
- Helps admins review submissions faster
- Improves data consistency using structured fields
- Makes future reporting and evaluation simpler

## 4. User Roles

### Faculty User
Faculty users can:
- register an account
- log in
- fill the appraisal form
- add research publications
- add seminars and events
- add projects
- add teaching details
- submit the form
- view their own submissions

### Admin User
Admin users can:
- log in with admin credentials
- view all faculty submissions
- sort submissions by different fields
- access the admin dashboard
- review overall data across users

## 5. Main Features

### Authentication
- Login and registration pages
- JWT-based authentication in backend
- Role-based route protection

### Faculty Appraisal Form
The form contains sections for:
- Personal Information
- Research Publications
- Events and Seminars
- Projects
- Lectures and Teaching

### Admin Panel
- Table view of all submissions
- Sorting by name, employee code, and date
- Clean summary layout

### Database Storage
- Faculty users stored in a User table
- Appraisal submissions stored in an Appraisal table
- JSON-formatted form sections stored in the database

## 6. Technology Stack

### Frontend
- React.js
- React Router
- Tailwind CSS
- Vite

### Backend
- Python
- Flask
- Flask-JWT-Extended
- Flask-CORS
- SQLAlchemy

### Database
- SQLite by default
- MySQL optional through environment configuration

## 7. Folder Structure

```text
project/
  backend/
    app.py
    config.py
    models.py
    requirements.txt
    .env.example
    routes/
      auth.py
      appraisal.py
      admin.py
  frontend/
    package.json
    src/
      api.js
      App.jsx
      main.jsx
      index.css
      components/
        Navbar.jsx
        ProtectedRoute.jsx
      pages/
        Login.jsx
        Register.jsx
        FacultyForm.jsx
        AdminPanel.jsx
  postman/
    Faculty-Self-Appraisal.postman_collection.json
  README.md
```

## 8. How To Run The Project

Open two terminals.

### Backend
1. Go to backend folder:
   ```powershell
   cd backend
   ```
2. Create virtual environment if needed:
   ```powershell
   python -m venv ..\.venv
   ```
3. Activate virtual environment:
   ```powershell
   ..\.venv\Scripts\Activate.ps1
   ```
4. Install backend dependencies:
   ```powershell
   python -m pip install -r requirements.txt
   ```
5. Start backend:
   ```powershell
   python app.py
   ```

### Frontend
1. Go to frontend folder:
   ```powershell
   cd frontend
   ```
2. Install frontend dependencies:
   ```powershell
   npm install
   ```
3. Start frontend:
   ```powershell
   npm run dev
   ```

## 9. How To Stop The Project

- In the frontend terminal, press `Ctrl + C`
- In the backend terminal, press `Ctrl + C`

## 10. Database Information

### SQLite Default
- No manual database creation is required
- The database file is created automatically on first backend run
- File path: `backend/appraisal.db`

### MySQL Optional Setup
If you want to use MySQL instead of SQLite:

1. Create the database in MySQL:
   ```sql
   CREATE DATABASE faculty_appraisal;
   ```
2. Set the database URL before starting backend:
   ```powershell
   $env:DATABASE_URL = "mysql+pymysql://root:root@127.0.0.1:3306/faculty_appraisal"
   ```
3. Start backend normally

## 11. API Endpoints

### Auth APIs
- `POST /api/register` - Register new user
- `POST /api/login` - Login and get JWT token

### Faculty APIs
- `POST /api/appraisal/submit` - Submit appraisal form
- `GET /api/appraisal/mine` - Get current user's submissions

### Admin APIs
- `GET /api/admin/all` - Get all submissions
- `GET /api/admin/all?sort=name` - Sort by name
- `GET /api/admin/all?sort=emp_code` - Sort by employee code
- `GET /api/admin/all?sort=date` - Sort by submission date

## 12. Default Admin Credentials

Use these for testing:
- Email: `admin@college.edu`
- Password: `Admin@123`

## 13. How The Data Flows

1. User opens frontend in browser
2. User logs in or registers
3. Frontend stores JWT token in localStorage
4. Faculty submits appraisal form
5. Frontend sends form data to Flask backend
6. Backend stores data in database using SQLAlchemy
7. Admin logs in and views all stored appraisals

## 14. What DBMS Means In This Project

DBMS means Database Management System.

In this project, the DBMS is responsible for:
- storing user data
- storing appraisal submissions
- keeping records organized
- supporting data retrieval and sorting
- making sure information is managed consistently

## 15. What To Say In Viva Or Demo

You can explain the project like this:

"This is a Faculty Self-Appraisal System. It is a web application where faculty members can submit their academic activities through an online form. The admin can view and sort all submissions. The frontend is built with React and Tailwind CSS, the backend uses Flask, and the database uses SQLAlchemy with SQLite by default. It improves record management, reduces paperwork, and makes appraisal tracking easier."

## 16. Postman Testing

A Postman collection is included here:
- `postman/Faculty-Self-Appraisal.postman_collection.json`

It contains requests for:
- register
- login
- submit appraisal
- get my submissions
- get all admin submissions

## 17. Notes

- Frontend and backend are separated into different folders
- CORS is enabled for cross-origin requests
- JWT is used for protected routes
- Admin access is role-based
- SQLite database is auto-created if missing
- MySQL can be enabled by setting `DATABASE_URL`

## 18. Short Summary

This project is a complete digital solution for faculty appraisal management.
It helps faculty submit their work easily and helps admins review and manage records efficiently.
