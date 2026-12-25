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


def test_langchain_postgres_is_held_back_entirely():
    # It is on 0.0.x, where Dependabot calls every release a patch, and any of
    # them could drop the deprecated PGVector class.
    ignores = _updates()[("uv", "/backend")]["ignore"]
    assert {"dependency-name": "langchain-postgres"} in ignores


def test_base_images_stay_on_the_runtime_ci_tests():
    # A new Python minor or Node major is a major upgrade, not a weekly bump.
    python = _updates()[("docker", "/backend")]["ignore"]
    assert {"dependency-name": "python",
            "update-types": ["version-update:semver-major", "version-update:semver-minor"]} in python
    node = _updates()[("docker", "/frontend")]["ignore"]
    assert {"dependency-name": "node", "update-types": ["version-update:semver-major"]} in node
