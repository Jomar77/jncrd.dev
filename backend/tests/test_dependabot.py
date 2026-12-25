"""#18: weekly, grouped Dependabot updates for uv, npm, Docker and Actions."""
from pathlib import Path

import yaml  # PyYAML comes with langchain, so no new dependency

CONFIG = Path(__file__).resolve().parents[2] / ".github" / "dependabot.yml"


def _updates():
    return {(u["package-ecosystem"], u["directory"]): u for u in yaml.safe_load(CONFIG.read_text())["updates"]}


def test_every_ecosystem_is_checked_weekly():
    updates = _updates()
    assert set(updates) == {
        ("uv", "/backend"), ("npm", "/frontend"),
        ("docker", "/backend"), ("docker", "/frontend"), ("github-actions", "/"),
    }
    for u in updates.values():
        assert u["schedule"]["interval"] == "weekly"
        assert len(u["groups"]) == 1


def test_uv_and_npm_get_minor_and_patch_only():
    updates = _updates()
    for key in [("uv", "/backend"), ("npm", "/frontend")]:
        u = updates[key]
        (group,) = u["groups"].values()
        assert sorted(group["update-types"]) == ["minor", "patch"]
        assert {"dependency-name": "*", "update-types": ["version-update:semver-major"]} in u["ignore"]


def test_langchain_postgres_minor_bumps_are_held_back():
    ignores = _updates()[("uv", "/backend")]["ignore"]
    assert {"dependency-name": "langchain-postgres", "update-types": ["version-update:semver-minor"]} in ignores
