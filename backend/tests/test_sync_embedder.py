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


def test_process_and_embed_resume_clears_only_after_successful_embedding(monkeypatch):
    """The old collection should only be cleared once new embeddings exist,
    so a failed sync can never leave the chatbot's knowledge base empty."""
    calls = []
    monkeypatch.setattr(sync_embedder, "clear_collection", lambda: calls.append("clear"))
    monkeypatch.setattr(
        sync_embedder.vectorstore,
        "embedding_function",
        _FakeEmbeddings(lambda texts: calls.append("embed") or [[0.1]] * len(texts)),
    )
    monkeypatch.setattr(
        sync_embedder.vectorstore,
        "add_embeddings",
        lambda **kwargs: calls.append("add"),
    )

    sync_embedder.process_and_embed_resume(_make_payload())

    assert calls == ["embed", "clear", "add"]


def test_process_and_embed_resume_preserves_existing_data_on_embedding_failure(monkeypatch):
    """If computing embeddings fails (e.g. OpenAI outage), the existing
    vector store must be left untouched instead of being cleared first."""
    calls = []
    monkeypatch.setattr(sync_embedder, "clear_collection", lambda: calls.append("clear"))

    def boom(texts):
        raise RuntimeError("OpenAI is down")

    monkeypatch.setattr(sync_embedder.vectorstore, "embedding_function", _FakeEmbeddings(boom))

    with pytest.raises(RuntimeError):
        sync_embedder.process_and_embed_resume(_make_payload())

    assert calls == []
