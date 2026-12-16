"""Replace the resume chunks in a PGVector collection without an empty window.

Each chunk gets an id derived from its text, so a sync can upsert the new set,
then delete only the ids that are no longer in it. Unchanged chunks keep their
rows and cost no embedding calls. Kept free of rag_engine so it can be tested
against a real store without OpenAI.
"""
import threading
import uuid
from typing import Iterable, List, Set

# Fixed namespace for chunk ids. Changing it re-embeds every chunk once.
CHUNK_ID_NAMESPACE = uuid.UUID("6f1d3c2a-8b4e-4f7a-9c1d-2e5b7a9f0c13")

# Two syncs interleaving could delete each other's chunks. The API runs one
# uvicorn worker (see Dockerfile), so a process lock is enough.
_sync_lock = threading.Lock()


def chunk_id(collection_name: str, text: str) -> str:
    # The embedding table's id is unique across all collections, so include the
    # collection name: the same text in two collections must not share a row.
    return str(uuid.uuid5(CHUNK_ID_NAMESPACE, f"{collection_name}\n{text}"))


def existing_ids(store) -> Set[str]:
    """Ids of every row in the store's collection.

    PGVector has no public way to list ids, so this uses its session and table
    (langchain-postgres 0.0.17, pinned in uv.lock).
    """
    with store._make_sync_session() as session:
        collection = store.get_collection(session)
        if collection is None:
            return set()
        rows = (
            session.query(store.EmbeddingStore.id)
            .filter(store.EmbeddingStore.collection_id == collection.uuid)
            .all()
        )
    return {row[0] for row in rows}


def sync_chunks(store, texts: Iterable[str]) -> None:
    """Make the collection hold exactly `texts`, never leaving it empty mid-sync.

    Order matters: embed (may fail, nothing touched yet), upsert the new chunks,
    then delete the stale ones.
    """
    with _sync_lock:
        _sync_chunks(store, texts)


def _sync_chunks(store, texts: Iterable[str]) -> None:
    unique: List[str] = list(dict.fromkeys(texts))
    ids = [chunk_id(store.collection_name, t) for t in unique]
    have = existing_ids(store)

    new = [(i, t) for i, t in zip(ids, unique) if i not in have]
    if new:
        new_texts = [t for _, t in new]
        vectors = store.embedding_function.embed_documents(new_texts)
        store.add_embeddings(texts=new_texts, embeddings=vectors, ids=[i for i, _ in new])

    stale = sorted(have - set(ids))
    if stale:
        store.delete(ids=stale, collection_only=True)
