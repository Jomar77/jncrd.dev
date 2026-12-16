import os

import pytest
from sqlalchemy import create_engine, inspect

pytestmark = pytest.mark.postgres

BACKEND_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def test_alembic_upgrade_head_from_empty(empty_db):
    from alembic import command
    from alembic.config import Config

    cfg = Config(os.path.join(BACKEND_DIR, "alembic.ini"))
    cfg.set_main_option("script_location", os.path.join(BACKEND_DIR, "alembic"))
    command.upgrade(cfg, "head")

    engine = create_engine(empty_db)
    tables = set(inspect(engine).get_table_names())
    engine.dispose()
    assert {"chatbot_daily_usage", "chatbot_otps", "chatbot_visitors", "alembic_version"} <= tables


def test_pgvector_add_search_delete(vector_url, fixed_embeddings):
    from langchain_postgres.vectorstores import PGVector

    vectors = {
        "python": [1.0, 0.0, 0.0],
        "react": [0.0, 1.0, 0.0],
        "sql": [0.0, 0.0, 1.0],
    }
    store = PGVector(
        embeddings=fixed_embeddings(vectors),
        collection_name="test_resume_vectors",
        connection=vector_url,
        use_jsonb=True,
    )

    store.add_texts(["python", "react", "sql"], ids=["a", "b", "c"])
    assert store.similarity_search("react", k=1)[0].page_content == "react"

    store.delete(ids=["b"])
    assert {d.page_content for d in store.similarity_search("react", k=3)} == {"python", "sql"}
