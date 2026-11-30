"""Learner progress: per-module status and quiz attempt history."""

from flask import Blueprint, current_app, jsonify

from ..db import get_db
from ..progress import module_progress

progress_bp = Blueprint("progress", __name__)


@progress_bp.get("/progress")
def get_progress():
    db = get_db()
    progress = module_progress(db)
    modules = db.execute("SELECT slug, title FROM modules ORDER BY position").fetchall()
    attempts = db.execute(
        """
        SELECT a.id, a.module_slug, m.title AS module_title, a.score, a.total, a.submitted_at
        FROM quiz_attempts a JOIN modules m ON m.slug = a.module_slug
        ORDER BY a.id DESC LIMIT 20
        """
    ).fetchall()
    return jsonify(
        {
            "pass_percentage": current_app.config["QUIZ_PASS_PERCENTAGE"],
            "modules": [
                {"slug": row["slug"], "title": row["title"], **progress[row["slug"]]} for row in modules
            ],
            "recent_attempts": [
                {
                    "id": row["id"],
                    "module_slug": row["module_slug"],
                    "module_title": row["module_title"],
                    "score": row["score"],
                    "total": row["total"],
                    "percentage": round(row["score"] * 100 / row["total"]),
                    "submitted_at": row["submitted_at"],
                }
                for row in attempts
            ],
        }
    )
