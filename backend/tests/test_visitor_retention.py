"""#20: visitor emails are kept only as long as the 3-question quota needs them."""
from datetime import datetime, timedelta, timezone
from unittest.mock import patch

from backend import main
from backend.config import settings
from backend.models import Visitor
from backend.tests.conftest import TestingSessionLocal


def _add(email, age, verified=True):
    db = TestingSessionLocal()
    db.add(Visitor(email=email, is_verified=verified, questions_asked=0,
                   created_at=datetime.now(timezone.utc) - age))
    db.commit()
    db.close()


def _emails():
    db = TestingSessionLocal()
    try:
        return {v.email for v in db.query(Visitor).filter(Visitor.email.like("ret-%")).all()}
    finally:
        db.close()


def test_retention_defaults_to_90_days():
    assert settings.visitor_retention_days == 90


def test_old_visitors_and_stale_unverified_ones_are_purged(setup_db):
    _add("ret-old@example.com", timedelta(days=91))
    _add("ret-recent@example.com", timedelta(days=89))
    _add("ret-unverified-old@example.com", timedelta(hours=25), verified=False)
    _add("ret-unverified-new@example.com", timedelta(hours=23), verified=False)
    with patch.object(main, "SessionLocal", TestingSessionLocal):
        main._purge_visitors()
    assert _emails() == {"ret-recent@example.com", "ret-unverified-new@example.com"}


def test_the_retention_period_comes_from_settings(setup_db):
    _add("ret-ten-days@example.com", timedelta(days=10))
    with patch.object(main, "SessionLocal", TestingSessionLocal), \
            patch.object(settings, "visitor_retention_days", 7):
        main._purge_visitors()
    assert "ret-ten-days@example.com" not in _emails()


def test_a_retention_below_one_day_is_refused():
    import pytest
    from pydantic import ValidationError

    from backend.config import Settings
    with pytest.raises(ValidationError):
        Settings(visitor_retention_days=0)
