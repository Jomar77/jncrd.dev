"""#16: the backend runs on the homelab, so CD deploys only the frontend and nothing calls Railway."""
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parents[2]
FILES = [ROOT / ".github" / "workflows" / "cd.yml", ROOT / "docs" / "ci-templates" / "cd.yml"]


def test_no_workflow_or_template_mentions_railway():
    paths = [*(ROOT / ".github" / "workflows").glob("*.yml"), *(ROOT / "docs" / "ci-templates").glob("*")]
    assert [p.name for p in paths if "railway" in p.read_text(encoding="utf-8").lower()] == []


def test_cd_offers_only_the_frontend_deploy():
    for path in FILES:
        wf = yaml.safe_load(path.read_text(encoding="utf-8"))
        target = wf[True]["workflow_dispatch"]["inputs"]["target"]  # PyYAML reads `on` as True
        assert target["options"] == ["frontend"], path
        assert target["default"] == "frontend", path
        assert set(wf["jobs"]) == {"ci", "deploy-frontend"}, path
