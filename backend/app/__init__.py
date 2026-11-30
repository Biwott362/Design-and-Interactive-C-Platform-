"""CodeAble Flask application factory."""

from dotenv import load_dotenv
from flask import Flask

load_dotenv()

from . import db  # noqa: E402
from .cors import init_cors  # noqa: E402
from .config import get_config  # noqa: E402
from .errors import register_error_handlers  # noqa: E402
from .routes import register_blueprints  # noqa: E402


def create_app(config_name=None, overrides=None):
    """Create and configure the Flask application.

    :param config_name: "development", "testing" or "production".
    :param overrides: optional dict of config values (used by tests).
    """
    app = Flask(__name__, instance_relative_config=True)
    app.config.from_object(get_config(config_name))
    if overrides:
        app.config.update(overrides)
    app.json.sort_keys = False

    db.init_app(app)
    init_cors(app)
    register_error_handlers(app)
    register_blueprints(app)
    return app
