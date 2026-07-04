import pytest
from pydantic import ValidationError

from backend.config import Settings


def test_jwt_secret_key_has_no_insecure_default(monkeypatch):
    """JWT_SECRET_KEY must be required with no fallback value.

    A hardcoded default would let the app boot with a publicly-known signing
    key if the env var is ever missing (new environment, dropped var on
    redeploy), silently allowing forged auth tokens.
    """
    monkeypatch.delenv("JWT_SECRET_KEY", raising=False)
    with pytest.raises(ValidationError):
        Settings(_env_file=None)
