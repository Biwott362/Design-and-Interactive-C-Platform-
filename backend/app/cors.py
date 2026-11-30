"""Minimal CORS support for local frontend-backend communication.

In development the Vite dev server proxies /api to Flask, so requests are
same-origin. These headers let the React app also call Flask directly
(e.g. VITE_API_BASE_URL=http://127.0.0.1:5000) from an allow-listed origin.
"""

from flask import request


def init_cors(app):
    @app.after_request
    def add_cors_headers(response):
        origin = request.headers.get("Origin")
        if origin and origin in app.config["CORS_ORIGINS"]:
            response.headers["Access-Control-Allow-Origin"] = origin
            response.headers["Access-Control-Allow-Methods"] = "GET, POST, PUT, DELETE, OPTIONS"
            response.headers["Access-Control-Allow-Headers"] = "Content-Type, Accept"
            response.vary.add("Origin")
        return response
