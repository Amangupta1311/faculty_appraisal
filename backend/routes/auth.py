from flask import Blueprint, jsonify, request
from flask_jwt_extended import create_access_token
from werkzeug.security import check_password_hash, generate_password_hash

from models import User, db


auth_bp = Blueprint("auth", __name__)


@auth_bp.post("/register")
def register():
    payload = request.get_json(silent=True) or {}

    required_fields = ["name", "employee_code", "department", "email", "password"]
    missing = [field for field in required_fields if not payload.get(field)]
    if missing:
        return jsonify({"message": f"Missing required fields: {', '.join(missing)}"}), 400

    email = payload["email"].strip().lower()
    employee_code = payload["employee_code"].strip()

    if User.query.filter_by(email=email).first():
        return jsonify({"message": "Email already registered"}), 409

    if User.query.filter_by(employee_code=employee_code).first():
        return jsonify({"message": "Employee code already exists"}), 409

    role = payload.get("role", "faculty")
    if role not in {"faculty", "admin"}:
        role = "faculty"

    user = User(
        name=payload["name"].strip(),
        employee_code=employee_code,
        department=payload["department"].strip(),
        designation=payload.get("designation", "Assistant Professor").strip(),
        email=email,
        password_hash=generate_password_hash(payload["password"]),
        role=role,
        is_active=True,
    )

    db.session.add(user)
    db.session.commit()

    return jsonify({"message": "User registered successfully"}), 201


@auth_bp.post("/login")
def login():
    payload = request.get_json(silent=True) or {}
    email = (payload.get("email") or "").strip().lower()
    password = payload.get("password") or ""

    if not email or not password:
        return jsonify({"message": "Email and password are required"}), 400

    user = User.query.filter_by(email=email).first()
    if not user or not check_password_hash(user.password_hash, password):
        return jsonify({"message": "Invalid email or password"}), 401

    if not user.is_active:
        return jsonify({"message": "Your account is inactive. Contact the administrator."}), 403

    claims = {
        "role": user.role,
        "name": user.name,
        "employee_code": user.employee_code,
        "department": user.department,
        "email": user.email,
    }
    access_token = create_access_token(identity=str(user.id), additional_claims=claims)

    return jsonify(
        {
            "token": access_token,
            "user": user.to_dict(),
        }
    )
