"""SQLite database helpers.

A connection is opened lazily per request (stored on ``flask.g``) and closed
automatically when the application context ends.
"""

import os
import sqlite3

import click
from flask import current_app, g

from .content import seed_content


def resolve_database_path(app):
    """Return an absolute path for the configured SQLite database file."""
    path = app.config["DATABASE_PATH"]
    if path == ":memory:" or os.path.isabs(path):
        return path
    return os.path.join(app.instance_path, path)


def get_db():
    """Return the SQLite connection for the current application context."""
    if "db" not in g:
        g.db = sqlite3.connect(
            resolve_database_path(current_app),
            detect_types=sqlite3.PARSE_DECLTYPES,
        )
        g.db.row_factory = sqlite3.Row
        g.db.execute("PRAGMA foreign_keys = ON")
    return g.db


def close_db(_exception=None):
    db = g.pop("db", None)
    if db is not None:
        db.close()


def init_db():
    """Create tables from schema.sql and seed learning content (safe to run repeatedly)."""
    db = get_db()
    with current_app.open_resource("schema.sql") as schema_file:
        db.executescript(schema_file.read().decode("utf-8"))
    seed_content(db)
    db.commit()


@click.command("init-db")
def init_db_command():
    """Flask CLI command: ``flask --app run init-db``."""
    init_db()
    click.echo(f"Initialised database at {resolve_database_path(current_app)}")


def init_app(app):
    """Register database teardown, CLI command and ensure the schema exists."""
    os.makedirs(app.instance_path, exist_ok=True)
    app.teardown_appcontext(close_db)
    app.cli.add_command(init_db_command)
    with app.app_context():
        init_db()
