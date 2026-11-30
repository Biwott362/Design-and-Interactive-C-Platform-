import sqlite3

from app import routes


def test_health_reports_ok(client):
    response = client.get("/api/health")
    assert response.status_code == 200
    data = response.get_json()
    assert data["status"] == "ok"
    assert data["service"] == "CodeAble API"
    assert data["database"] == {"status": "connected", "schema_version": 2}
    assert "timestamp" in data


def test_health_reports_degraded_when_database_fails(client, monkeypatch):
    class BrokenConnection:
        def execute(self, *_args, **_kwargs):
            raise sqlite3.OperationalError("database is locked")

    monkeypatch.setattr(routes.health, "get_db", lambda: BrokenConnection())
    response = client.get("/api/health")
    assert response.status_code == 503
    data = response.get_json()
    assert data["status"] == "degraded"
    assert data["database"]["status"] == "unavailable"


def test_unknown_route_returns_json_404(client):
    response = client.get("/api/does-not-exist")
    assert response.status_code == 404
    assert response.get_json()["error"]["code"] == 404


def test_method_not_allowed_keeps_allow_header(client):
    response = client.post("/api/health")
    assert response.status_code == 405
    assert "GET" in response.headers["Allow"]
    assert response.get_json()["error"]["code"] == 405
