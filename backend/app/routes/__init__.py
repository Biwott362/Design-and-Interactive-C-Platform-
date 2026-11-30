"""API blueprints. Every blueprint is mounted under the /api prefix."""

from .health import health_bp

API_PREFIX = "/api"


def register_blueprints(app):
    app.register_blueprint(health_bp, url_prefix=API_PREFIX)
