from flask import Blueprint, jsonify, request
from flask_jwt_extended import get_jwt, jwt_required
from werkzeug.security import generate_password_hash

from models import Appraisal, User, db


admin_bp = Blueprint("admin", __name__)


def _is_admin():
    claims = get_jwt()
    return claims.get("role") == "admin"


def _admin_guard():
    if not _is_admin():
        return jsonify({"message": "Forbidden: admin access required"}), 403


def _safe_bool(value):
    if isinstance(value, bool):
        return value
    if isinstance(value, str):
        return value.strip().lower() in {"1", "true", "yes", "on"}
    return bool(value)


def _faculty_payload(user):
    appraisals = sorted(user.appraisals, key=lambda item: item.submitted_at, reverse=True)
    return {
        **user.to_dict(),
        "submission_count": len(appraisals),
        "latest_submission": appraisals[0].to_dict() if appraisals else None,
    }


@admin_bp.get("/admin/all")
@jwt_required()
def all_submissions():
    guard = _admin_guard()
    if guard:
        return guard

    sort = (request.args.get("sort") or "date").strip().lower()

    query = Appraisal.query.join(User, Appraisal.user_id == User.id)

    if sort == "name":
        query = query.order_by(User.name.asc())
    elif sort in {"emp_code", "employee_code"}:
        query = query.order_by(User.employee_code.asc())
    else:
        query = query.order_by(Appraisal.submitted_at.desc())

    records = query.all()

    # Bundle records by employee_code, name and date
    grouped = {}
    for appraisal in records:
        user = appraisal.user
        date_str = appraisal.submitted_at.date().isoformat()
        key = f"{user.employee_code}-{user.name}-{date_str}"
        item = {
            "id": appraisal.id,
            "submitted_at": appraisal.submitted_at.isoformat(),
            "user": {
                "id": user.id,
                "name": user.name,
                "employee_code": user.employee_code,
                "department": user.department,
                "designation": user.designation,
                "email": user.email,
                "role": user.role,
            },
            "data": appraisal.to_dict(),
        }

        if key not in grouped:
            grouped[key] = {"ids": [appraisal.id], "user": item["user"], "date": date_str, "data": [item["data"]]}
        else:
            grouped[key]["ids"].append(appraisal.id)
            grouped[key]["data"].append(item["data"])

    response = []
    for v in grouped.values():
        response.append({
            "ids": v["ids"],
            "user": v["user"],
            "date": v["date"],
            "data": v["data"],
        })

    return jsonify({"submissions": response})


@admin_bp.get("/admin/faculty")
@jwt_required()
def list_faculty():
    guard = _admin_guard()
    if guard:
        return guard

    employee_id = (request.args.get("employee_id") or "").strip()
    department = (request.args.get("department") or "").strip()
    designation = (request.args.get("designation") or "").strip()

    query = User.query.filter(User.role == "faculty")

    if employee_id:
        query = query.filter(User.employee_code.ilike(f"%{employee_id}%"))
    if department:
        query = query.filter(User.department.ilike(f"%{department}%"))
    if designation:
        query = query.filter(User.designation.ilike(f"%{designation}%"))

    users = query.order_by(User.name.asc()).all()
    return jsonify({"users": [_faculty_payload(user) for user in users]})


@admin_bp.post("/admin/faculty")
@jwt_required()
def create_faculty():
    guard = _admin_guard()
    if guard:
        return guard

    payload = request.get_json(silent=True) or {}

    name = (payload.get("name") or "").strip()
    employee_code = (payload.get("employee_code") or "").strip()
    department = (payload.get("department") or "").strip()
    email = (payload.get("email") or "").strip().lower()
    password = (payload.get("password") or "").strip()
    designation = (payload.get("designation") or "").strip() or None

    required_fields = {
        "name": name,
        "employee_code": employee_code,
        "department": department,
        "email": email,
        "password": password,
    }
    missing = [field for field, value in required_fields.items() if not value]
    if missing:
        return jsonify({"message": f"Missing required fields: {', '.join(missing)}"}), 400

    if User.query.filter_by(email=email).first():
        return jsonify({"message": "Email already registered"}), 409

    if User.query.filter_by(employee_code=employee_code).first():
        return jsonify({"message": "Employee code already exists"}), 409

    user = User(
        name=name,
        employee_code=employee_code,
        department=department,
        designation=designation,
        email=email,
        password_hash=generate_password_hash(password),
        role="faculty",
        is_active=_safe_bool(payload.get("is_active", True)),
    )

    db.session.add(user)
    db.session.commit()

    return jsonify({"message": "Faculty account created", "user": _faculty_payload(user)}), 201


@admin_bp.get("/admin/faculty/<int:user_id>/profile")
@jwt_required()
def faculty_profile(user_id):
    guard = _admin_guard()
    if guard:
        return guard

    user = User.query.filter_by(id=user_id, role="faculty").first()
    if not user:
        return jsonify({"message": "Faculty account not found"}), 404

    appraisals = sorted(user.appraisals, key=lambda item: item.submitted_at, reverse=True)
    return jsonify(
        {
            "user": _faculty_payload(user),
            "appraisals": [appraisal.to_dict() for appraisal in appraisals],
        }
    )


@admin_bp.put("/admin/faculty/<int:user_id>")
@jwt_required()
def update_faculty(user_id):
    guard = _admin_guard()
    if guard:
        return guard

    user = User.query.filter_by(id=user_id, role="faculty").first()
    if not user:
        return jsonify({"message": "Faculty account not found"}), 404

    payload = request.get_json(silent=True) or {}

    name = (payload.get("name") or "").strip()
    employee_code = (payload.get("employee_code") or "").strip()
    department = (payload.get("department") or "").strip()
    email = (payload.get("email") or "").strip().lower()
    designation = payload.get("designation")

    if not name or not employee_code or not department or not email:
        return jsonify({"message": "Name, employee code, department and email are required"}), 400

    duplicate_email = User.query.filter(User.email == email, User.id != user.id).first()
    if duplicate_email:
        return jsonify({"message": "Email already registered"}), 409

    duplicate_code = User.query.filter(User.employee_code == employee_code, User.id != user.id).first()
    if duplicate_code:
        return jsonify({"message": "Employee code already exists"}), 409

    user.name = name
    user.employee_code = employee_code
    user.department = department
    user.email = email
    user.designation = (designation or "").strip() or None

    if (payload.get("password") or "").strip():
        user.password_hash = generate_password_hash(payload["password"].strip())

    if "is_active" in payload:
        user.is_active = _safe_bool(payload.get("is_active"))

    db.session.commit()

    return jsonify({"message": "Faculty account updated", "user": _faculty_payload(user)})


@admin_bp.patch("/admin/faculty/<int:user_id>/status")
@jwt_required()
def update_faculty_status(user_id):
    guard = _admin_guard()
    if guard:
        return guard

    user = User.query.filter_by(id=user_id, role="faculty").first()
    if not user:
        return jsonify({"message": "Faculty account not found"}), 404

    payload = request.get_json(silent=True) or {}
    if "is_active" not in payload:
        return jsonify({"message": "is_active is required"}), 400

    user.is_active = _safe_bool(payload.get("is_active"))
    db.session.commit()

    return jsonify({"message": "Faculty status updated", "user": _faculty_payload(user)})


@admin_bp.delete("/admin/faculty/<int:user_id>")
@jwt_required()
def delete_faculty(user_id):
    guard = _admin_guard()
    if guard:
        return guard

    user = User.query.filter_by(id=user_id, role="faculty").first()
    if not user:
        return jsonify({"message": "Faculty account not found"}), 404

    db.session.delete(user)
    db.session.commit()

    return jsonify({"message": "Faculty account deleted"})
