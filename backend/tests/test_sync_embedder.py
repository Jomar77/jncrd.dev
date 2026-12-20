import pytest

from backend import sync_embedder
from backend.sync_embedder import ProfileDto, ResumeSyncDto, ResumeSyncPayload


def _make_payload():
    return ResumeSyncPayload(
        version=1,
        data=ResumeSyncDto(
            profile=ProfileDto(
                name="Test",
                jobTitle="Test",
                summary="Test",
                avoidIndustries=[],
                workType="Test",
            ),
            workHistory=[],
            achievements=[],
            techDepths=[],
            softSkills=[],
            interviewStories=[],
            skillProfiles=[],
        ),
    )


class _FakeEmbeddings:
    def __init__(self, fn):
        self._fn = fn

    def embed_documents(self, texts):
        return self._fn(texts)


class _FakeStore:
    """Records what a sync does, in order."""

    collection_name = "resume_vectors"

    def __init__(self, embed_fn, calls):
        self.embedding_function = _FakeEmbeddings(embed_fn)
        self.calls = calls

    def add_embeddings(self, texts, embeddings, ids, **kwargs):
        self.calls.append(("add", list(texts)))

    def delete(self, ids, **kwargs):
        self.calls.append(("delete", sorted(ids)))


def test_process_and_embed_resume_syncs_its_chunks_into_the_vectorstore(monkeypatch):
    seen = {}
    monkeypatch.setattr(
        sync_embedder, "sync_chunks", lambda store, texts: seen.update(store=store, texts=texts)
    )

    sync_embedder.process_and_embed_resume(_make_payload())

    assert seen["store"] is sync_embedder.rag_engine.get_vectorstore()
    assert len(seen["texts"]) == 1 and seen["texts"][0].startswith("Profile Summary for Test:")


def test_sync_adds_new_chunks_before_deleting_stale_ones(monkeypatch):
    """Upsert first, delete second, so the collection is never empty mid-sync."""
    from backend import vector_sync

    calls = []
    store = _FakeStore(lambda texts: calls.append(("embed", list(texts))) or [[0.1]] * len(texts), calls)
    old_id = vector_sync.chunk_id("resume_vectors", "old")
    kept_id = vector_sync.chunk_id("resume_vectors", "kept")
    monkeypatch.setattr(vector_sync, "existing_ids", lambda s: {old_id, kept_id})

    vector_sync.sync_chunks(store, ["kept", "new"])

    assert calls == [("embed", ["new"]), ("add", ["new"]), ("delete", [old_id])]


def test_sync_leaves_existing_data_on_embedding_failure(monkeypatch):
    """If computing embeddings fails (e.g. OpenAI outage), nothing is added or deleted."""
    from backend import vector_sync

    calls = []

    def boom(texts):
        raise RuntimeError("OpenAI is down")

    store = _FakeStore(boom, calls)
    monkeypatch.setattr(vector_sync, "existing_ids", lambda s: {vector_sync.chunk_id("resume_vectors", "old")})

    with pytest.raises(RuntimeError):
        vector_sync.sync_chunks(store, ["new"])

    assert calls == []
