from flask import Flask
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from werkzeug.security import generate_password_hash
import sqlite3

from config import Config
from models import User, db
from routes.admin import admin_bp
from routes.appraisal import appraisal_bp
from routes.auth import auth_bp


app = Flask(__name__)
app.config.from_object(Config)

CORS(app)
db.init_app(app)
JWTManager(app)

app.register_blueprint(auth_bp, url_prefix="/api")
app.register_blueprint(appraisal_bp, url_prefix="/api")
app.register_blueprint(admin_bp, url_prefix="/api")


def ensure_user_active_column():
    database_uri = app.config["SQLALCHEMY_DATABASE_URI"]
    if not database_uri.startswith("sqlite:///"):
        return

    database_path = database_uri.replace("sqlite:///", "", 1)
    connection = sqlite3.connect(database_path)
    try:
        cursor = connection.cursor()
        cursor.execute("PRAGMA table_info(users)")
        columns = {row[1] for row in cursor.fetchall()}
        if "is_active" not in columns:
                        cursor.execute("ALTER TABLE users ADD COLUMN is_active INTEGER NOT NULL DEFAULT 1")
                        connection.commit()
    finally:
        connection.close()


def create_default_admin():
    existing_admin = User.query.filter_by(email="admin@college.edu").first()
    if existing_admin:
        return

    admin = User(
        name="System Admin",
        employee_code="ADMIN001",
        department="Administration",
        designation="Administrator",
        email="admin@college.edu",
        password_hash=generate_password_hash("Admin@123"),
        role="admin",
    )
    db.session.add(admin)
    db.session.commit()


with app.app_context():
    db.create_all()
    ensure_user_active_column()
    create_default_admin()


if __name__ == "__main__":
    app.run(debug=True)
