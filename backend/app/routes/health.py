"""Health-check endpoint used to verify the backend and database are reachable."""

import sqlite3
from datetime import datetime, timezone

from flask import Blueprint, current_app, jsonify

from ..db import get_db

health_bp = Blueprint("health", __name__)


@health_bp.get("/health")
def health():
    database_status = "connected"
    schema_version = None
    try:
        row = get_db().execute("SELECT version FROM schema_info WHERE id = 1").fetchone()
        schema_version = row["version"] if row else None
    except sqlite3.Error as error:
        current_app.logger.error("Database health check failed: %s", error)
        database_status = "unavailable"

    healthy = database_status == "connected"
    payload = {
        "status": "ok" if healthy else "degraded",
        "service": f"{current_app.config['APP_NAME']} API",
        "version": current_app.config["API_VERSION"],
        "database": {"status": database_status, "schema_version": schema_version},
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }
    return jsonify(payload), 200 if healthy else 503
