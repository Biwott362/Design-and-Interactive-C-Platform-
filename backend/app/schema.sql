-- CodeAble SQLite schema.
-- Tables for learners, progress and quiz results will be added in later stages.

CREATE TABLE IF NOT EXISTS schema_info (
    id          INTEGER PRIMARY KEY CHECK (id = 1),
    version     INTEGER NOT NULL,
    applied_at  TEXT    NOT NULL DEFAULT (datetime('now'))
);

INSERT OR IGNORE INTO schema_info (id, version) VALUES (1, 1);
