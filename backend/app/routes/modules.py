"""Learning modules, lessons and quizzes.

Quiz answers never leave the server: GET /quiz omits them and submissions are
graded here, so feedback cannot be read from the browser before answering.
"""

import json

from flask import Blueprint, abort, current_app, jsonify, request

from ..db import get_db
from ..progress import module_progress

modules_bp = Blueprint("modules", __name__)


def _summary(row, progress):
    return {
        "slug": row["slug"],
        "title": row["title"],
        "description": row["description"],
        "icon": row["icon"],
        "difficulty": row["difficulty"],
        "objectives": json.loads(row["objectives"]),
        "available": bool(row["available"]),
        "section_count": row["section_count"],
        "question_count": row["question_count"],
        "progress": progress[row["slug"]],
    }


def _fetch_modules(db, slug=None):
    query = """
        SELECT m.*,
               (SELECT COUNT(*) FROM lesson_sections s WHERE s.module_slug = m.slug) AS section_count,
               (SELECT COUNT(*) FROM quiz_questions q WHERE q.module_slug = m.slug) AS question_count
        FROM modules m
    """
    if slug is None:
        return db.execute(query + " ORDER BY m.position").fetchall()
    return db.execute(query + " WHERE m.slug = ?", (slug,)).fetchone()


def _get_available_module(db, slug):
    row = _fetch_modules(db, slug)
    if row is None:
        abort(404, description=f"No module named '{slug}'.")
    if not row["available"]:
        abort(404, description=f"The '{row['title']}' module is not available yet.")
    return row


def _quiz_questions(db, slug):
    return db.execute(
        "SELECT * FROM quiz_questions WHERE module_slug = ? ORDER BY position", (slug,)
    ).fetchall()


@modules_bp.get("/modules")
def list_modules():
    db = get_db()
    progress = module_progress(db)
    return jsonify({"modules": [_summary(row, progress) for row in _fetch_modules(db)]})


@modules_bp.get("/modules/<slug>")
def get_module(slug):
    db = get_db()
    row = _get_available_module(db, slug)
    sections = db.execute(
        "SELECT slug, title, content FROM lesson_sections WHERE module_slug = ? ORDER BY position",
        (slug,),
    ).fetchall()
    payload = _summary(row, module_progress(db))
    payload["visualizer"] = json.loads(row["visualizer"]) if row["visualizer"] else None
    payload["sections"] = [
        {"slug": section["slug"], "title": section["title"], **json.loads(section["content"])}
        for section in sections
    ]
    return jsonify(payload)


@modules_bp.get("/modules/<slug>/quiz")
def get_quiz(slug):
    db = get_db()
    row = _get_available_module(db, slug)
    questions = [
        {
            "id": question["id"],
            "type": question["type"],
            "prompt": question["prompt"],
            "code": question["code"],
            "options": json.loads(question["options"]),
        }
        for question in _quiz_questions(db, slug)
    ]
    return jsonify(
        {
            "module": {"slug": row["slug"], "title": row["title"]},
            "pass_percentage": current_app.config["QUIZ_PASS_PERCENTAGE"],
            "questions": questions,
        }
    )


@modules_bp.post("/modules/<slug>/quiz/attempts")
def submit_quiz(slug):
    db = get_db()
    _get_available_module(db, slug)
    questions = _quiz_questions(db, slug)
    if not questions:
        abort(404, description="This module has no quiz.")

    body = request.get_json(silent=True)
    answers = body.get("answers") if isinstance(body, dict) else None
    if not isinstance(answers, dict):
        abort(400, description="Send a JSON body of the form {\"answers\": {\"question_id\": \"option_id\"}}.")

    question_ids = {question["id"] for question in questions}
    unknown = sorted(set(answers) - question_ids)
    if unknown:
        abort(400, description=f"Unknown question id(s): {', '.join(unknown)}.")
    missing = [question["id"] for question in questions if question["id"] not in answers]
    if missing:
        abort(400, description=f"Answer every question before submitting ({len(missing)} unanswered).")

    results = []
    for question in questions:
        options = json.loads(question["options"])
        selected = answers[question["id"]]
        if selected not in {option["id"] for option in options}:
            abort(400, description=f"'{selected}' is not an option for question {question['id']}.")
        results.append(
            {
                "question_id": question["id"],
                "selected": selected,
                "correct_option": question["answer"],
                "is_correct": selected == question["answer"],
                "explanation": question["explanation"],
            }
        )

    score = sum(result["is_correct"] for result in results)
    total = len(results)
    cursor = db.execute(
        "INSERT INTO quiz_attempts (module_slug, score, total, answers) VALUES (?, ?, ?, ?)",
        (slug, score, total, json.dumps(answers)),
    )
    db.commit()

    percentage = score * 100 / total
    pass_percentage = current_app.config["QUIZ_PASS_PERCENTAGE"]
    return (
        jsonify(
            {
                "attempt_id": cursor.lastrowid,
                "score": score,
                "total": total,
                "percentage": round(percentage),
                "passed": percentage >= pass_percentage,
                "pass_percentage": pass_percentage,
                "results": results,
            }
        ),
        201,
    )
