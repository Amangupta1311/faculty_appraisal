import json
from datetime import datetime

from flask_sqlalchemy import SQLAlchemy


db = SQLAlchemy()


class User(db.Model):
    __tablename__ = "users"

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(120), nullable=False)
    employee_code = db.Column(db.String(50), unique=True, nullable=False)
    department = db.Column(db.String(120), nullable=False)
    designation = db.Column(db.String(120), nullable=True)
    email = db.Column(db.String(255), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)
    role = db.Column(db.String(20), nullable=False, default="faculty")
    is_active = db.Column(db.Boolean, nullable=False, default=True)

    appraisals = db.relationship("Appraisal", backref="user", lazy=True, cascade="all, delete-orphan")

    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "employee_code": self.employee_code,
            "department": self.department,
            "designation": self.designation,
            "email": self.email,
            "role": self.role,
            "is_active": self.is_active,
        }


class Appraisal(db.Model):
    __tablename__ = "appraisals"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)

    personal_info = db.Column(db.Text, nullable=False)
    publications = db.Column(db.Text, nullable=False)
    events = db.Column(db.Text, nullable=False)
    projects = db.Column(db.Text, nullable=False)
    lectures = db.Column(db.Text, nullable=False)

    submitted_at = db.Column(db.DateTime, default=datetime.utcnow, nullable=False)

    def _safe_loads(self, raw_value):
        try:
            return json.loads(raw_value)
        except (TypeError, ValueError):
            return {}

    def to_dict(self):
        return {
            "id": self.id,
            "user_id": self.user_id,
            "personal_info": self._safe_loads(self.personal_info),
            "publications": self._safe_loads(self.publications),
            "events": self._safe_loads(self.events),
            "projects": self._safe_loads(self.projects),
            "lectures": self._safe_loads(self.lectures),
            "submitted_at": self.submitted_at.isoformat(),
        }
