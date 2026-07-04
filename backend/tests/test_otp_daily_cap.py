"""Tests for the daily per-IP cap on OTP verification.

A single IP must not be able to mint unlimited verified visitors (each verified
visitor is granted 3 chatbot questions). verify-otp is capped at 5 attempts per
day per IP, on top of its existing 10/minute limit.

The slowapi limiter is decorator-based and keyed by remote address, so it counts
every request regardless of the OTP being valid. That lets these tests use dummy
codes: the first 5 attempts are counted (returning 400 "No active OTP found"),
and the 6th is blocked with 429 before the handler runs.
"""


def test_sixth_verify_attempt_per_day_is_blocked(client):
    # The first five attempts are within the daily cap. They fail validation
    # (no real OTP) but must NOT be rate limited.
    for _ in range(5):
        resp = client.post(
            "/api/auth/verify-otp",
            json={"email": "capped@example.com", "otp_code": "000000"},
        )
        assert resp.status_code != 429, (
            f"attempt within the daily cap was rate limited: {resp.status_code}"
        )

    # The sixth attempt in the same day from the same IP is blocked.
    resp = client.post(
        "/api/auth/verify-otp",
        json={"email": "capped@example.com", "otp_code": "000000"},
    )
    assert resp.status_code == 429
