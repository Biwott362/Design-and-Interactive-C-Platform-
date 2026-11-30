import json

from app.content import CONTENT_DIR


def correct_answers():
    lesson = json.loads((CONTENT_DIR / "variables.json").read_text(encoding="utf-8"))
    return {question["id"]: question["answer"] for question in lesson["quiz"]}


def test_lists_six_modules_in_order(client):
    response = client.get("/api/modules")
    assert response.status_code == 200
    modules = response.get_json()["modules"]
    assert [m["slug"] for m in modules] == [
        "variables", "decisions", "loops", "functions", "arrays", "debugging",
    ]
    variables = modules[0]
    assert variables["available"] is True
    assert variables["section_count"] == 10
    assert variables["question_count"] == 9
    assert variables["progress"]["status"] == "not_started"
    assert all(m["objectives"] and m["difficulty"] for m in modules)
    assert all(m["progress"]["status"] == "coming_soon" for m in modules[1:])


def test_variables_module_has_lesson_and_visualizer(client):
    data = client.get("/api/modules/variables").get_json()
    assert data["visualizer"]["code"][0] == "int age = 20;"
    titles = [section["slug"] for section in data["sections"]]
    assert titles == [
        "introduction", "declaration", "initialization", "assignment",
        "int", "float", "double", "char", "bool", "string",
    ]
    for section in data["sections"]:
        for field in ("explanation", "syntax", "example", "visual", "practice"):
            assert section[field]


def test_unknown_and_unavailable_modules_return_404(client):
    assert client.get("/api/modules/pointers").status_code == 404
    response = client.get("/api/modules/loops")
    assert response.status_code == 404
    assert "not available yet" in response.get_json()["error"]["message"]


def test_quiz_does_not_expose_answers(client):
    data = client.get("/api/modules/variables/quiz").get_json()
    assert len(data["questions"]) == 9
    assert {q["type"] for q in data["questions"]} == {
        "multiple_choice", "predict_output", "identify_type",
    }
    for question in data["questions"]:
        assert "answer" not in question and "explanation" not in question


def test_submit_all_correct_scores_full_marks_and_completes_module(client):
    response = client.post("/api/modules/variables/quiz/attempts", json={"answers": correct_answers()})
    assert response.status_code == 201
    data = response.get_json()
    assert (data["score"], data["total"], data["percentage"], data["passed"]) == (9, 9, 100, True)
    assert all(result["is_correct"] and result["explanation"] for result in data["results"])

    progress = client.get("/api/progress").get_json()
    variables = progress["modules"][0]
    assert variables["status"] == "completed"
    assert variables["attempts"] == 1 and variables["best_percentage"] == 100
    assert progress["recent_attempts"][0]["score"] == 9


def test_partial_score_marks_module_in_progress(client):
    answers = correct_answers()
    wrong = ["var-q1", "var-q2", "var-q3"]
    for question_id in wrong:
        answers[question_id] = "d" if answers[question_id] != "d" else "a"
    data = client.post("/api/modules/variables/quiz/attempts", json={"answers": answers}).get_json()
    assert data["score"] == 6 and data["percentage"] == 67 and data["passed"] is False
    incorrect = [r for r in data["results"] if not r["is_correct"]]
    assert [r["question_id"] for r in incorrect] == wrong
    assert all(r["correct_option"] != r["selected"] for r in incorrect)
    modules = client.get("/api/modules").get_json()["modules"]
    assert modules[0]["progress"]["status"] == "in_progress"


def test_invalid_submissions_are_rejected(client):
    url = "/api/modules/variables/quiz/attempts"
    answers = correct_answers()
    assert client.post(url, data="not json", content_type="application/json").status_code == 400
    partial = dict(list(answers.items())[:3])
    assert client.post(url, json={"answers": partial}).status_code == 400
    assert client.post(url, json={"answers": {**answers, "bogus": "a"}}).status_code == 400
    assert client.post(url, json={"answers": {**answers, "var-q1": "z"}}).status_code == 400
    assert client.get("/api/progress").get_json()["modules"][0]["attempts"] == 0


def test_reseeding_keeps_learner_attempts(app, client):
    client.post("/api/modules/variables/quiz/attempts", json={"answers": correct_answers()})
    from app.db import init_db

    with app.app_context():
        init_db()
    assert client.get("/api/progress").get_json()["modules"][0]["attempts"] == 1
