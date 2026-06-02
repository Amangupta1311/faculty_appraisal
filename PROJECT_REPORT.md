# Faculty Self-Appraisal System — Project Report

Project: Faculty Self-Appraisal System

Student: [Your Name]

Supervisor: [Supervisor Name]

Date: [Submission Date]

---

Declaration
I declare that the work presented in this report is my own and has not been submitted elsewhere for any degree.

Acknowledgements
I thank my project guide, colleagues, and users who reviewed the prototype and provided feedback used to improve the system.

Abstract
This document presents a full, student-level report for a Faculty Self-Appraisal System. The system provides a user-friendly web interface for faculty to record and submit appraisal information and for administrators to review, sort, export, and summarize submissions. The design emphasizes clear data structure, secure authentication, draft capability, and a simple insights module. Chapters 1–7 below have been expanded with plain-language explanations, detailed requirements, design decisions, modeling guidance, testing strategies, and recommendations for future work.

---

**CHAPTER 1 — INTRODUCTION (Expanded)**

1.1 Background and Context
Modern colleges and universities periodically collect appraisal and activity reports from faculty for purposes such as annual reviews, promotions, accreditation, and departmental planning. Historically these have been collected on paper, via email, or using spreadsheets. These methods make consistent data collection and reporting difficult. A lightweight web application provides a consistent digital form for faculty, central storage, and admin tools for review and reporting.

1.2 Problem Statement (detailed)
- Inconsistent data formats: different faculty fill forms differently, making aggregation and comparison difficult.
- Lost or delayed submissions: paper forms can be lost; email threads may be missed.
- Manual consolidation: admins spend significant time merging and cleaning data from spreadsheets.
- Lack of quick insights: generating summaries (e.g., total publications per year) requires manual work.

1.3 Project Aims and Objectives
Primary aims:
- Replace manual forms with a web-based structured form to improve data quality.
- Reduce admin overhead for consolidating and reporting appraisal data.
- Provide secure access and role-based views.

Objectives (measurable examples):
- Ensure required fields are validated so less than 5% of submissions have missing critical data.
- Allow admins to export filtered results to CSV within 10 seconds for a dataset of several hundred records.

1.4 Scope and Limitations
In scope:
- Faculty registration and login, draft and submit flows, faculty view of submissions, admin listing, sorting, filtering, CSV export, and a simple insights summary.

Out of scope (for initial release):
- Enterprise single sign-on (SSO), multi-stage approval workflows, compliance-specific audit trails beyond basic logging, and large-scale performance optimization for thousands of concurrent users.

1.5 Stakeholders and Roles
- Faculty: create and submit appraisal forms.
- Department Admins: list and review submissions, export data.
- System Admin: deploys and maintains application.

1.6 Report Structure
This report expands on the system rationale, requirements, design choices, model descriptions, test plans, and recommended enhancements across Chapters 2–7.

---

**CHAPTER 2 — LITERATURE SURVEY & FEASIBILITY (Expanded)**

2.1 Survey of Current Practices
Current practices in many institutions include:
- Paper forms and scanned documents.
- Spreadsheets shared via email or cloud drives.
- Institutional HR systems (usually central, enterprise-grade) used by large universities.

2.2 Strengths and Weaknesses of Each Approach
- Paper: simple but error-prone and slow.
- Spreadsheets: flexible but require manual consolidation and are not transaction-safe.
- Enterprise HR systems: robust but costly and often require complex configuration for academic appraisal specifics.

2.3 Why a Targeted Web App Works for Departments
- Cost-effective: open-source technologies and affordable hosting.
- Tailored: can match appraisal fields required by the department.
- Incremental: can start small (basic features) and grow (insights, SSO) later.

2.4 Technical Feasibility
The project uses common technologies (web framework, database, SPA). Developers can run and test locally; deployment on a small cloud VM or departmental server is straightforward. Switching from a local SQLite file to a hosted relational database (MySQL/Postgres) is supported by ORMs.

2.5 Economic & Operational Feasibility
Costs are mainly hosting and optional AI API usage. Operational duties include backups and applying security patches. Admin training is minimal: using the admin UI and exporting CSVs.

2.6 Risks and Mitigations
- Data privacy: ensure HTTPS and limited access; consider data retention policies.
- External services availability: cache insights results and provide fallback messages.

---

**CHAPTER 3 — REQUIREMENTS ANALYSIS (Expanded)**

3.1 Requirement Gathering Process
We used three methods: (1) inspect example appraisal forms to list fields, (2) interview potential users (faculty/admin) to understand workflows, and (3) prototype UI to validate flows and collect feedback.

3.2 Functional Requirements (detailed)
- FR1: Registration: email, name, password; unique email enforcement.
- FR2: Login: secure authentication returning a session token.
- FR3: Draft saves: users can save incomplete forms and return later.
- FR4: Submit: mark a form as final; after submission, record timestamp and owner.
- FR5: View my submissions: paginated list with basic search.
- FR6: Admin list: complete list of submissions; admin can sort by name, employee code, or date; filter by department and date range.
- FR7: Export: admin can export current list to CSV.
- FR8: Insights: generate a short summary report with totals and averages for key metrics.

3.3 Non-Functional Requirements (detailed)
- NFR1 Security: secure password storage, token expiry, role checks on protected endpoints.
- NFR2 Availability: service should be available during working hours; maintenance windows planned.
- NFR3 Scalability: design permits moving to a hosted DB and adding more server instances when needed.
- NFR4 Usability: clean forms, help text, and accessibility support (labels, ARIA where required).

3.4 Data Dictionary (comprehensive)
Users table:
- `id` (int, PK)
- `name` (string)
- `email` (string, unique)
- `password_hash` (string)
- `role` (enum: faculty/admin)
- `created_at` (datetime)

Appraisals table:
- `id` (int, PK)
- `user_id` (int, FK -> users.id)
- `employee_code` (string)
- `period_start` (date)
- `period_end` (date)
- `data` (JSON) — sections and numbers
- `remarks` (text)
- `status` (enum: draft/submitted/reviewed)
- `created_at`, `updated_at`

Audit logs:
- `id`, `user_id`, `action`, `target_type`, `target_id`, `timestamp`, `ip_address`

3.5 Validation Rules and Business Logic
- `employee_code`: pattern [A-Z0-9]{3,10}
- `period_end` must be >= `period_start`
- required numeric fields must be non-negative

3.6 Use Cases (sample detailed)
Use Case: Save Draft
- Actor: Faculty
- Steps: open form -> fill some fields -> click Save Draft -> server persists `status=draft`
- Post-condition: draft visible under "My Submissions"

Use Case: Admin Export
- Actor: Admin
- Steps: open Admin List -> apply filters -> click Export -> server streams CSV
- Post-condition: CSV file downloads with current filtered data

3.7 Acceptance Criteria (detailed)
- All major functions have passing automated tests.
- Admin export contains all visible columns and matches filters.
- Drafts persist correctly and are editable by the owner.

---

**CHAPTER 4 — DESIGN & SRS (Expanded)**

4.1 High-level Architecture
The system uses a client-server model. The client (browser) runs a single-page app that calls REST endpoints on the server. The server manages business rules and persistence. Optionally, a worker service processes heavy tasks like insights generation.

4.2 API Specification (fuller)
Endpoint: POST /api/register
- Input: `{name, email, password}`
- Output: `201 Created` with user id or `400` on validation error.

Endpoint: POST /api/login
- Input: `{email, password}`
- Output: `200 OK` with token; `401` on failure.

Endpoint: POST /api/appraisal
- Input: appraisal JSON (see Appendix)
- Output: `201 Created` with appraisal id or `400` with field errors.

Endpoint: GET /api/appraisal/mine
- Query parameters: page, per_page
- Output: paginated list of a user's appraisals.

Endpoint: GET /api/admin/all
- Query parameters: sort, filter, page, per_page
- Requires admin token. Returns paginated results and total count.

Endpoint: GET /api/admin/insights
- Query parameters: from, to, department
- Returns aggregated counts and a short natural-language summary.

4.3 Data Storage and Indexing
- Use indexes on `user_id`, `employee_code`, and `created_at` to make common queries fast.
- Keep flexible fields in JSON for form sections; extract any frequently queried metrics into top-level columns when needed.

4.4 Security Controls
- Password hashing with a strong algorithm.
- Token-based authentication with expiration and refresh logic.
- Role-based authorization checks on admin endpoints.
- Rate limiting on authentication endpoints.

4.5 Error Handling and API Responses
- Use consistent error structure: `{error: "field name", message: "explanation"}` for client errors, and generic messages for server errors.
- Log server errors with enough context for troubleshooting but do not expose internal details to clients.

4.6 UI Considerations and Accessibility
- Break the appraisal form into small sections to reduce user overwhelm.
- Provide inline help text for complex fields.
- Support keyboard navigation and ARIA labels for screen readers.

---

**CHAPTER 5 — SYSTEM MODELING & UML (Expanded)**

5.1 Entity Relationship and Data Flow (descriptive)
ER summary: `User (1) - (N) Appraisal`. `AuditLog` links to `User` and target entries. The DFD shows data moving from User -> Frontend -> API -> Services -> Database.

5.2 Class Responsibilities (detailed)
- `UserModel`: CRUD operations for user profiles; methods: `create_user`, `find_by_email`, `check_password`.
- `AuthController`: endpoints for register/login; uses `UserModel` and `TokenService`.
- `AppraisalModel`: data access for appraisals; methods: `create`, `update`, `list_by_user`, `list_all`.
- `AppraisalController`: validates input and calls `AppraisalModel`.

5.3 Sequence Flows (expanded)
Login sequence (detailed):
1. Client posts credentials.
2. AuthController validates and calls `UserModel.find_by_email`.
3. `UserModel` returns user; password checked.
4. `TokenService` issues a JWT with claims.
5. Client stores token and uses it for future requests.

Submit sequence (detailed):
1. Client posts appraisal with JWT.
2. API middleware verifies token and attaches user to request.
3. AppraisalController runs business validation.
4. On success, `AppraisalModel.create` persists record and writes an audit log entry.
5. Controller returns `201` with resource id.

5.4 State Machines and Business Rules
- Draft -> Submit: owner may submit; submitted records become read-only for regular users.
- Admin may mark records as Reviewed and add reviewer notes (optional feature).

5.5 Deployment Notes
- Dev: single host with local DB.
- Prod: stateless app servers, managed DB, backups, and secure storage for attachments if any.

---

**CHAPTER 6 — TESTING, EVALUATION & FUTURE WORK (Expanded)**

6.1 Test Strategy (detailed)
Unit tests:
- Validate individual functions (e.g., `validate_employee_code`).
- Mock DB in unit tests for service logic.

Integration tests:
- Spin up a test DB; run API endpoints and verify persisted data.

E2E tests:
- Use a headless browser to simulate register->login->submit workflows and verify expected outcomes.

6.2 Test Matrix (examples)
- TC-01: Register with valid details -> 201 and user persisted.
- TC-02: Login with invalid password -> 401 and no token.
- TC-03: Save draft and reload page -> draft content appears and is editable.
- TC-04: Submit form with invalid dates -> 400 and message.
- TC-05: Admin export of filtered results -> CSV with correct rows.

6.3 Evaluation (what to check)
- Data correctness: required fields present and valid.
- Security: token protection of endpoints; hashed passwords.
- Usability: average time to complete form, user feedback.

6.4 Limitations and Risks (detailed)
- External AI services for insights might cost money and have rate limits.
- The demo app is not hardened for enterprise compliance; additional logging and retention policies are needed for production.

6.5 Roadmap and Future Enhancements (prioritized)
- Short-term: export, better validation messages, improved UI.
- Mid-term: dashboards, scheduled reports, attachments storage.
- Long-term: SSO and institutional integrations, audit compliance features.

---

**CHAPTER 7 — REFERENCES, APPENDICES & DELIVERY**

7.1 References and Guidance
- OWASP guidance for web app security.
- REST API design references and JSON schema usage.

7.2 Appendices (useful artifacts)
- Appendix A: sample JSON request examples for register, login, submit.
- Appendix B: sample CSV export format and column list.
- Appendix C: suggested diagrams to include in final submission (Use-case, ER, Sequence, DFD).

7.3 How to package the report for submission
- Include the `PROJECT_REPORT.md` file, a `docs/diagrams/` folder with PNGs, and a `postman/` collection for API verification. Optionally export to PDF using a markdown-to-PDF tool.

---

If you want I will now:
- expand a single chapter further into a 3+ page text file (pick a chapter), or
- generate diagram PNGs for ERD/DFD/Sequence and add them to `docs/diagrams/`, or
- split the report into separate per-chapter files for easier editing.
