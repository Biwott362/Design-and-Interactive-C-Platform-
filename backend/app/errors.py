"""Consistent JSON error responses for the REST API."""

from flask import jsonify
from werkzeug.exceptions import HTTPException


def register_error_handlers(app):
    @app.errorhandler(HTTPException)
    def handle_http_error(error):
        # Start from Werkzeug's response to keep headers such as Allow on 405 errors.
        response = error.get_response()
        response.data = jsonify(
            {"error": {"code": error.code, "name": error.name, "message": error.description}}
        ).get_data()
        response.content_type = "application/json"
        return response

    @app.errorhandler(Exception)
    def handle_unexpected_error(error):
        app.logger.exception("Unhandled error: %s", error)
        response = jsonify(
            {
                "error": {
                    "code": 500,
                    "name": "Internal Server Error",
                    "message": "An unexpected error occurred.",
                }
            }
        )
        return response, 500
