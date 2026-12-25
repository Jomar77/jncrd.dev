"""#17: one Postgres driver (psycopg 3), and no test tools in the runtime image."""
import tomllib
from pathlib import Path

import pytest

from backend.config import Settings

BACKEND = Path(__file__).resolve().parents[1]


@pytest.mark.parametrize("url", [
    "postgresql://u:p@db:5432/jncrd",
    "postgres://u:p@db:5432/jncrd",
    "postgresql+psycopg2://u:p@db:5432/jncrd",
])
def test_postgres_urls_use_psycopg_3(url):
    s = Settings(jwt_secret_key="x" * 32, database_url=url, vector_db_url=url, _env_file=None)
    assert s.database_url == "postgresql+psycopg://u:p@db:5432/jncrd"
    assert s.get_vector_db_url == "postgresql+psycopg://u:p@db:5432/jncrd"


def test_other_urls_are_left_alone():
    s = Settings(jwt_secret_key="x" * 32, database_url="sqlite:///./t.db",
                 vector_db_url="sqlite:///./v.db", _env_file=None)
    assert s.database_url == "sqlite:///./t.db"
    assert s.vector_db_url == "sqlite:///./v.db"


def test_runtime_dependencies_have_no_test_tools_or_psycopg2():
    deps = tomllib.loads((BACKEND / "pyproject.toml").read_text())["project"]["dependencies"]
    names = {d.split(">")[0].split("=")[0].split("[")[0].strip().lower() for d in deps}
    assert not names & {"pytest", "pytest-asyncio", "httpx", "psycopg2-binary"}
    assert "psycopg" in names


def test_tests_stay_out_of_the_image():
    lines = (BACKEND / ".dockerignore").read_text().split()
    assert "tests" in lines and "tests_postgres" in lines


def test_both_stages_pin_the_base_image_by_digest():
    froms = [l for l in (BACKEND / "Dockerfile").read_text().splitlines() if l.startswith("FROM ")]
    assert len(froms) == 2
    assert all("@sha256:" in l for l in froms)
