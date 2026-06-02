# Easy Viva Questions and Short Answers

## Short Project Pitch (20–30s)
- "This is a web app for faculty self-appraisals. Faculty submit appraisal forms; admins review and manage submissions. It uses a React frontend and a Flask backend with a relational database."

---

## Very Easy Viva Questions (non-technical)
- What is the purpose of this project?
- Who are the users?
- What can a faculty user do?
- What can an admin do?
- How does a user log in?
- How do users submit an appraisal?
- How do admins see submissions?
- Where is the code for the frontend?
- Where is the code for the backend?
- How did you test the app manually?
- What was the hardest part while building this?
- What would you add if you had more time?

---

## Short Rehearsed Answers (10–20s each)
- Purpose: "To make faculty self-appraisals easy to submit and review." 
- Users: "Faculty and admins." 
- Faculty actions: "Fill and submit appraisal forms, view their submission history." 
- Admin actions: "View, approve/reject, and manage submissions." 
- Login: "Users enter credentials on the login page; the app verifies and opens their dashboard." 
- Submit: "Faculty fill the form and click submit; the entry is saved to the database." 
- View submissions: "Admins open the admin dashboard to see and filter submissions." 
- Frontend code: "In the `frontend` folder (React components under `src/components`)." 
- Backend code: "In the `backend` folder (`app.py` and `routes/`)." 
- Testing: "I tested flows like login, submit, and admin review manually and fixed bugs found." 
- Hardest part: "Designing the form flow and validation." 
- Future work: "Add export/reporting and email notifications."

---

## Very Basic Technical Questions + Answers

### Frontend (React)
- Q: What is React?
	A: A JavaScript library to build UI using reusable components.
- Q: What is a component?
	A: A reusable UI piece (like a form, navbar, or card).
- Q: What are props?
	A: Inputs passed from a parent component to a child.
- Q: What is state?
	A: Data stored inside a component that can change and re-render the UI.
- Q: Why use a SPA (Single Page Application)?
	A: Faster navigation because the page doesn’t fully reload each time.
- Q: How does the frontend talk to the backend?
	A: By calling API endpoints using `fetch`/Axios and sending/receiving JSON.
- Q: What is routing in React?
	A: Showing different pages/components based on the URL (e.g., dashboard, login).
- Q: What is Tailwind CSS?
	A: A utility-first CSS framework to style UI quickly using class names.

### Backend (Flask)
- Q: What is Flask?
	A: A lightweight Python web framework used to build APIs.
- Q: What is an API endpoint?
	A: A URL + method (GET/POST) that the frontend calls to get or send data.
- Q: What is the difference between GET and POST?
	A: GET fetches data; POST sends data (like submitting a form).
- Q: What is JSON?
	A: A common data format used to send data between frontend and backend.
- Q: What does authentication mean?
	A: Verifying who the user is (login).
- Q: What does authorization mean?
	A: Checking what the user is allowed to do (faculty vs admin access).
- Q: What is CORS (simple meaning)?
	A: A browser security rule; backend must allow frontend’s domain to call the API.
- Q: What are HTTP status codes?
	A: Response codes like 200 (OK), 400 (bad request), 401 (unauthorized), 500 (server error).

### Database
- Q: What is a database?
	A: A place to store application data like users and appraisals.
- Q: What is a table?
	A: A structured collection of rows and columns (e.g., Users table).
- Q: What is a primary key?
	A: A unique ID for each row (like user_id).
- Q: What is a foreign key?
	A: A reference from one table to another (linking appraisal to a user).
- Q: What is CRUD?
	A: Create, Read, Update, Delete — basic database operations.
- Q: Why use a relational database for this project?
	A: Data has clear relationships (users ↔ appraisals), and SQL queries are reliable.
- Q: What is an index (very simple)?
	A: A speed-up structure to make searching/filtering faster.
- Q: What is ORM (in simple words)?
	A: A tool that lets you work with database tables using classes/objects in code.

---

If you want, I can convert the rehearse answers into 10–15 second spoken lines you can memorize.

---

## Likely Viva Questions — Non-technical / Common
- What problem does this project solve, and who benefits from it?
- What are the main user roles and what can each role do?
- Demonstrate the main user flow (login → submit appraisal → view dashboard).
- What are the core features you implemented?
- How did you test the application manually?
- How long did you take to build the project and what parts did you work on personally?
- What were the biggest challenges you faced and how did you solve them?
- How would you improve the project if you had more time?
- What data do you store and why is it necessary?
- How do users recover a forgotten password?
- How does the admin approve or reject an appraisal?
- Can you show where the login and submission forms are in the project?

---

## Short Non-technical Answer Templates (30–60s)
- Problem & users: "This system streamlines faculty self-appraisals so faculty and admins can submit, review, and archive appraisal records efficiently."
- Main roles: "There are faculty users who submit appraisals and admins who review and manage submissions."
- Core features: "User authentication, appraisal form submission, faculty/admin dashboards, and admin review workflows."
- Development effort: "I implemented the frontend UI and integration with the backend, plus core API endpoints and the database models; it took X weeks."
- Challenges: "Integrating secure authentication and designing a clean form workflow; I solved this by using standard auth libraries and validating inputs both client- and server-side."
- Improvements: "Add reporting/export, analytics, and background processing for large exports or email notifications."

---

If you'd like, I can convert these non-technical answers into 10–15 second rehearsed lines you can memorize for the viva.
