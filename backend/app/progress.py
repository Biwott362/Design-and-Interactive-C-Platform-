"""Learner progress derived from stored quiz attempts.

CodeAble has no learner accounts yet, so progress belongs to whoever uses this
installation. A module is "completed" once a quiz attempt reaches the pass mark.
"""

from flask import current_app


def learning_status(available, best_percentage):
    if not available:
        return "coming_soon"
    if best_percentage is None:
        return "not_started"
    if best_percentage >= current_app.config["QUIZ_PASS_PERCENTAGE"]:
        return "completed"
    return "in_progress"


def module_progress(db):
    """Return {module_slug: {...}} with attempt statistics for every module."""
    rows = db.execute(
        """
        SELECT m.slug, m.available,
               COUNT(a.id) AS attempts,
               MAX(a.score * 100.0 / a.total) AS best_percentage,
               MAX(a.submitted_at) AS last_attempt_at
        FROM modules m
        LEFT JOIN quiz_attempts a ON a.module_slug = m.slug
        GROUP BY m.slug
        """
    ).fetchall()
    progress = {}
    for row in rows:
        raw_best = row["best_percentage"]
        best = round(raw_best) if raw_best is not None else None
        progress[row["slug"]] = {
            "status": learning_status(bool(row["available"]), raw_best),
            "attempts": row["attempts"],
            "best_percentage": best,
            "last_attempt_at": row["last_attempt_at"],
        }
    return progress
