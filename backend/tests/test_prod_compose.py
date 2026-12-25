"""#15: the box's stack is in git, hardened, with secrets only in a chmod-600 .env."""
import re
from pathlib import Path

import yaml

DEPLOY = Path(__file__).resolve().parents[2] / "deploy"


def _compose():
    return yaml.safe_load((DEPLOY / "compose.prod.yml").read_text(encoding="utf-8"))


def test_api_and_db_are_hardened_and_publish_no_ports():
    services = _compose()["services"]
    assert set(services) == {"api", "db"}
    for name, svc in services.items():
        assert "ports" not in svc, name
        assert svc["read_only"] is True, name
        assert any(t.startswith("/tmp") for t in svc["tmpfs"]), name
        assert svc["cap_drop"] == ["ALL"], name
        assert "no-new-privileges:true" in svc["security_opt"], name
        assert svc["mem_limit"], name


def test_networks_and_volume_are_the_existing_ones():
    compose = _compose()
    assert set(compose["services"]["api"]["networks"]) == {"edge", "data-jncrd"}
    assert compose["services"]["db"]["networks"] == ["data-jncrd"]
    assert all(net["external"] for net in compose["networks"].values())
    # A wrong volume name must fail, not start an empty database.
    assert compose["volumes"]["pgdata"]["external"] is True
    # ...and so must a wrong mount path, which would start a new cluster inside it.
    assert compose["services"]["db"]["volumes"] == ["pgdata:${PGDATA_MOUNT:?copy the mount target from docker inspect}"]


def test_db_image_is_set_per_box_not_latest():
    image = _compose()["services"]["db"]["image"]
    assert image.startswith("${DB_IMAGE:?"), image


def test_secrets_only_in_the_env_file():
    text = (DEPLOY / "compose.prod.yml").read_text(encoding="utf-8")
    assert _compose()["services"]["api"]["env_file"] == [".env"]
    # A secret-looking key may only take its value from deploy/.env.
    assert not re.search(r"^\s*\w*(PASSWORD|SECRET|KEY)\w*:\s*(?!\$\{)\S", text, re.M)
    example = (DEPLOY / ".env.example").read_text(encoding="utf-8")
    filled = [ln for ln in example.splitlines() if ln and not ln.startswith("#") and not ln.endswith("=")]
    assert filled == []
