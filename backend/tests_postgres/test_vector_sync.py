import pytest

pytestmark = pytest.mark.postgres

VECTORS = {
    "profile": [1.0, 0.0, 0.0],
    "job": [0.0, 1.0, 0.0],
    "project": [0.0, 0.0, 1.0],
}


@pytest.fixture
def store(vector_url, fixed_embeddings):
    from langchain_postgres.vectorstores import PGVector

    return PGVector(
        embeddings=fixed_embeddings(VECTORS),
        collection_name="test_resume_vectors",
        connection=vector_url,
        use_jsonb=True,
    )


def contents(store):
    return {d.page_content for d in store.similarity_search("profile", k=10)}


def test_sync_replaces_chunks_without_an_empty_window(store):
    from backend.vector_sync import sync_chunks

    sync_chunks(store, ["profile", "job"])
    assert contents(store) == {"profile", "job"}

    # Watch the collection at each step of the next sync.
    seen_counts = []
    real_add, real_delete = store.add_embeddings, store.delete

    def add_spy(*args, **kwargs):
        seen_counts.append(len(contents(store)))
        return real_add(*args, **kwargs)

    def delete_spy(*args, **kwargs):
        seen_counts.append(len(contents(store)))
        return real_delete(*args, **kwargs)

    store.add_embeddings, store.delete = add_spy, delete_spy
    store.embeddings.calls.clear()

    sync_chunks(store, ["profile", "project"])

    assert seen_counts and all(n > 0 for n in seen_counts)
    assert contents(store) == {"profile", "project"}  # "job" was removed
    assert store.embeddings.calls == [["project"]]  # only the new chunk was embedded


def test_resyncing_the_same_chunks_makes_no_embedding_calls(store):
    from backend.vector_sync import sync_chunks

    sync_chunks(store, ["profile", "job"])
    store.embeddings.calls.clear()

    sync_chunks(store, ["profile", "job"])

    assert store.embeddings.calls == []
    assert contents(store) == {"profile", "job"}


def test_chunk_ids_are_stable_and_per_collection():
    from backend.vector_sync import chunk_id

    assert chunk_id("resume_vectors", "profile") == chunk_id("resume_vectors", "profile")
    assert chunk_id("resume_vectors", "profile") != chunk_id("resume_vectors", "job")
    assert chunk_id("resume_vectors", "profile") != chunk_id("other", "profile")


def test_first_sync_replaces_rows_added_without_stable_ids(store):
    """Rows from before this change have random ids; the first sync swaps them out."""
    from backend.vector_sync import sync_chunks

    store.add_texts(["profile", "job"])  # random ids, as the old sync wrote them

    sync_chunks(store, ["profile", "project"])

    assert contents(store) == {"profile", "project"}
    assert len(store.similarity_search("profile", k=10)) == 2
