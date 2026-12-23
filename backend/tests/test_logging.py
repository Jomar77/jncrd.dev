"""Startup migrations run alembic's env.py in the API process (main.py). Loading
alembic.ini's logging config there switched off the app's loggers and raised the
root level to WARNING, so OTP send failures and info lines never showed."""
import logging

from backend.routers import auth
from backend.tests.conftest import _alembic_upgrade


def test_app_logging_survives_startup_migrations(setup_db):
    root = logging.getLogger()
    level = root.level
    root.setLevel(logging.INFO)  # what main.py's basicConfig sets
    try:
        _alembic_upgrade()
        assert not auth.logger.disabled
        assert auth.logger.isEnabledFor(logging.INFO)
    finally:
        root.setLevel(level)
