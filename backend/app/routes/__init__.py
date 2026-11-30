"""API blueprints. Every blueprint is mounted under the /api prefix."""

from .health import health_bp
from .modules import modules_bp
from .progress import progress_bp

API_PREFIX = "/api"


def register_blueprints(app):
    for blueprint in (health_bp, modules_bp, progress_bp):
        app.register_blueprint(blueprint, url_prefix=API_PREFIX)
