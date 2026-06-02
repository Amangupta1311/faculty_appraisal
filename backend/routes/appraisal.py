import json

from flask import Blueprint, jsonify, request
from flask_jwt_extended import get_jwt_identity, jwt_required

from models import Appraisal, db


appraisal_bp = Blueprint("appraisal", __name__)


@appraisal_bp.post("/appraisal/submit")
@jwt_required()
def submit_appraisal():
    payload = request.get_json(silent=True) or {}

    user_id = int(get_jwt_identity())

    personal_payload = payload.get("personal", {}) or {}
    personal_payload["awards"] = payload.get("awards", [])
    personal_payload["mentorship"] = payload.get("mentorship", [])
    personal_payload["consultancy"] = payload.get("consultancy", [])
    personal_payload["community"] = payload.get("community", [])
    personal_payload["teaching_load"] = payload.get("teachingLoad", {})

    appraisal = Appraisal(
        user_id=user_id,
        personal_info=json.dumps(personal_payload),
        publications=json.dumps(payload.get("publications", [])),
        events=json.dumps(payload.get("events", [])),
        projects=json.dumps(payload.get("projects", [])),
        lectures=json.dumps(payload.get("lectures", [])),
    )

    db.session.add(appraisal)
    db.session.commit()

    return jsonify({"message": "Appraisal submitted successfully", "submission": appraisal.to_dict()}), 201


@appraisal_bp.get("/appraisal/mine")
@jwt_required()
def my_submissions():
    user_id = int(get_jwt_identity())

    submissions = (
        Appraisal.query.filter_by(user_id=user_id)
        .order_by(Appraisal.submitted_at.desc())
        .all()
    )

    return jsonify({"submissions": [item.to_dict() for item in submissions]})


@appraisal_bp.delete('/appraisal/<int:appraisal_id>')
@jwt_required()
def delete_appraisal(appraisal_id):
    user_id = int(get_jwt_identity())

    appraisal = Appraisal.query.get(appraisal_id)
    if not appraisal:
        return jsonify({"message": "Not found"}), 404

    if appraisal.user_id != user_id:
        return jsonify({"message": "Forbidden"}), 403

    db.session.delete(appraisal)
    db.session.commit()

    return jsonify({"message": "Appraisal deleted"}), 200
