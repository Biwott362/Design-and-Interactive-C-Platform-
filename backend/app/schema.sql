-- CodeAble SQLite schema (safe to run repeatedly).
-- Learning content tables are re-seeded from app/content/*.json on start-up;
-- quiz_attempts holds learner data and is never cleared by seeding.

CREATE TABLE IF NOT EXISTS schema_info (
    id          INTEGER PRIMARY KEY CHECK (id = 1),
    version     INTEGER NOT NULL,
    applied_at  TEXT    NOT NULL DEFAULT (datetime('now'))
);

INSERT INTO schema_info (id, version) VALUES (1, 2)
    ON CONFLICT (id) DO UPDATE SET version = excluded.version, applied_at = datetime('now')
    WHERE schema_info.version <> excluded.version;

CREATE TABLE IF NOT EXISTS modules (
    slug         TEXT    PRIMARY KEY,
    position     INTEGER NOT NULL,
    title        TEXT    NOT NULL,
    description  TEXT    NOT NULL,
    icon         TEXT    NOT NULL,
    difficulty   TEXT    NOT NULL,
    objectives   TEXT    NOT NULL,             -- JSON array of strings
    available    INTEGER NOT NULL DEFAULT 0,   -- 1 once the module is implemented
    visualizer   TEXT                          -- JSON trace program, NULL if none
);

CREATE TABLE IF NOT EXISTS lesson_sections (
    id           INTEGER PRIMARY KEY,
    module_slug  TEXT    NOT NULL REFERENCES modules (slug) ON DELETE CASCADE,
    position     INTEGER NOT NULL,
    slug         TEXT    NOT NULL,
    title        TEXT    NOT NULL,
    content      TEXT    NOT NULL,             -- JSON: explanation, syntax, example, visual, practice
    UNIQUE (module_slug, slug)
);

CREATE TABLE IF NOT EXISTS quiz_questions (
    id           TEXT    PRIMARY KEY,
    module_slug  TEXT    NOT NULL REFERENCES modules (slug) ON DELETE CASCADE,
    position     INTEGER NOT NULL,
    type         TEXT    NOT NULL CHECK (type IN ('multiple_choice', 'predict_output', 'identify_type')),
    prompt       TEXT    NOT NULL,
    code         TEXT,
    options      TEXT    NOT NULL,             -- JSON array of {id, text}
    answer       TEXT    NOT NULL,             -- id of the correct option
    explanation  TEXT    NOT NULL
);

CREATE TABLE IF NOT EXISTS quiz_attempts (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    module_slug   TEXT    NOT NULL REFERENCES modules (slug),
    score         INTEGER NOT NULL,
    total         INTEGER NOT NULL,
    answers       TEXT    NOT NULL,            -- JSON object {question_id: option_id}
    submitted_at  TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_quiz_attempts_module ON quiz_attempts (module_slug);
