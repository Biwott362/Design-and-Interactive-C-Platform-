"""Learning content: load and validate app/content/*.json, then seed SQLite.

The JSON files are the reviewed source of truth for lesson text, trace programs
and quiz questions. Validation runs on every start-up so a broken content file
stops the server with a clear message instead of serving incorrect lessons.
"""

import json
import re
from pathlib import Path

CONTENT_DIR = Path(__file__).parent / "content"

# Literal formats accepted for each C++ type shown in trace programs.
LITERAL_PATTERNS = {
    "int": re.compile(r"^-?\d+$"),
    "float": re.compile(r"^-?\d+(\.\d+)?$"),
    "double": re.compile(r"^-?\d+(\.\d+)?$"),
    "char": re.compile(r"^'(\\.|[^'\\])'$"),
    "bool": re.compile(r"^(true|false)$"),
    "string": re.compile(r'^".*"$'),
}
QUESTION_TYPES = {"multiple_choice", "predict_output", "identify_type"}


class ContentError(ValueError):
    """Raised when a content file is missing fields or internally inconsistent."""


def _require(condition, message):
    if not condition:
        raise ContentError(message)


def validate_trace(program, where):
    """Check that a trace program only uses declared variables and valid literals."""
    code = program.get("code")
    steps = program.get("steps")
    _require(isinstance(code, list) and code, f"{where}: 'code' must be a non-empty list")
    _require(isinstance(steps, list) and steps, f"{where}: 'steps' must be a non-empty list")

    declared = {}
    for number, step in enumerate(steps, start=1):
        at = f"{where} step {number}"
        line = step.get("line")
        _require(isinstance(line, int) and 1 <= line <= len(code), f"{at}: invalid line {line!r}")
        _require(step.get("explanation"), f"{at}: missing explanation")
        source = code[line - 1]
        action = step.get("action")

        if action == "output":
            _require(isinstance(step.get("text"), str), f"{at}: output needs 'text'")
            _require("cout" in source, f"{at}: line {line} does not contain cout")
            continue

        name = step.get("name")
        _require(name and name in source, f"{at}: line {line} does not mention {name!r}")
        if action == "declare":
            _require(name not in declared, f"{at}: {name!r} is declared twice")
            var_type = step.get("type")
            _require(var_type in LITERAL_PATTERNS, f"{at}: unsupported type {var_type!r}")
            _require(source.lstrip().startswith(var_type), f"{at}: line {line} does not declare a {var_type}")
            declared[name] = var_type
        elif action == "assign":
            _require(name in declared, f"{at}: {name!r} is assigned before it is declared")
            var_type = declared[name]
        else:
            raise ContentError(f"{at}: unknown action {action!r}")

        value = step.get("value")
        if value is not None:
            _require(
                LITERAL_PATTERNS[var_type].match(str(value)),
                f"{at}: {value!r} is not a valid {var_type} value",
            )
        else:
            _require(action == "declare", f"{at}: an assignment needs a value")


def validate_choice_question(question, where):
    options = question.get("options")
    _require(isinstance(options, list) and len(options) >= 2, f"{where}: needs at least 2 options")
    ids = [option.get("id") for option in options]
    _require(len(ids) == len(set(ids)) and all(ids), f"{where}: option ids must be unique")
    _require(all(option.get("text") for option in options), f"{where}: every option needs text")
    _require(question.get("answer") in ids, f"{where}: answer must be one of the option ids")
    _require(question.get("explanation"), f"{where}: missing explanation")


def validate_lesson(slug, lesson):
    if lesson.get("visualizer"):
        validate_trace(lesson["visualizer"], f"{slug} visualizer")

    section_slugs = set()
    for section in lesson.get("sections", []):
        where = f"{slug} section {section.get('slug')!r}"
        _require(section.get("slug") not in section_slugs, f"{where}: duplicate slug")
        section_slugs.add(section.get("slug"))
        for field in ("title", "explanation", "syntax", "example", "visual", "practice"):
            _require(section.get(field), f"{where}: missing {field!r}")
        _require(section["example"].get("code"), f"{where}: example needs code")
        validate_trace(section["visual"], f"{where} visual")
        _require(section["practice"].get("question"), f"{where}: practice needs a question")
        validate_choice_question(section["practice"], f"{where} practice")

    question_ids = set()
    for question in lesson.get("quiz", []):
        where = f"{slug} quiz question {question.get('id')!r}"
        _require(question.get("id") and question["id"] not in question_ids, f"{where}: duplicate id")
        question_ids.add(question["id"])
        _require(question.get("type") in QUESTION_TYPES, f"{where}: unknown type")
        _require(question.get("prompt"), f"{where}: missing prompt")
        validate_choice_question(question, where)


def load_modules():
    """Return every module from modules.json, with its lesson attached if it has one."""
    modules = json.loads((CONTENT_DIR / "modules.json").read_text(encoding="utf-8"))
    for module in modules:
        for field in ("slug", "title", "description", "icon", "difficulty", "objectives"):
            _require(module.get(field), f"module {module.get('slug')!r}: missing {field!r}")
        lesson_file = module.pop("lesson_file", None)
        module["lesson"] = None
        if lesson_file:
            lesson = json.loads((CONTENT_DIR / lesson_file).read_text(encoding="utf-8"))
            validate_lesson(module["slug"], lesson)
            module["lesson"] = lesson
    return modules


def seed_content(db):
    """Insert or refresh all learning content. Learner data is left untouched."""
    for position, module in enumerate(load_modules(), start=1):
        lesson = module["lesson"]
        db.execute(
            """
            INSERT INTO modules
                (slug, position, title, description, icon, difficulty, objectives, available, visualizer)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT (slug) DO UPDATE SET
                position = excluded.position, title = excluded.title,
                description = excluded.description, icon = excluded.icon,
                difficulty = excluded.difficulty, objectives = excluded.objectives,
                available = excluded.available, visualizer = excluded.visualizer
            """,
            (
                module["slug"],
                position,
                module["title"],
                module["description"],
                module["icon"],
                module["difficulty"],
                json.dumps(module["objectives"]),
                1 if lesson else 0,
                json.dumps(lesson["visualizer"]) if lesson and lesson.get("visualizer") else None,
            ),
        )
        db.execute("DELETE FROM lesson_sections WHERE module_slug = ?", (module["slug"],))
        db.execute("DELETE FROM quiz_questions WHERE module_slug = ?", (module["slug"],))
        if not lesson:
            continue

        for index, section in enumerate(lesson.get("sections", []), start=1):
            body = {key: value for key, value in section.items() if key not in ("slug", "title")}
            db.execute(
                "INSERT INTO lesson_sections (module_slug, position, slug, title, content) VALUES (?, ?, ?, ?, ?)",
                (module["slug"], index, section["slug"], section["title"], json.dumps(body)),
            )
        for index, question in enumerate(lesson.get("quiz", []), start=1):
            db.execute(
                """
                INSERT INTO quiz_questions
                    (id, module_slug, position, type, prompt, code, options, answer, explanation)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    question["id"],
                    module["slug"],
                    index,
                    question["type"],
                    question["prompt"],
                    question.get("code"),
                    json.dumps(question["options"]),
                    question["answer"],
                    question["explanation"],
                ),
            )
