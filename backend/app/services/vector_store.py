import math
import re
from collections import Counter
from typing import Iterable


def _tokenize(text: str) -> list[str]:
    return re.findall(r"[a-z0-9]+", text.lower())


def retrieve_relevant_chunks(
    query: str,
    documents: Iterable[tuple[str, str]],
    top_k: int = 5,
) -> list[dict]:
    """
    Lightweight deterministic TF-IDF / cosine similarity retriever over startup documents.
    `documents` is an iterable of (source_name, full_text).
    """
    from app.services.document_processor import chunk_text

    corpus: list[tuple[str, str, Counter]] = []
    df: Counter = Counter()

    for source_name, full_text in documents:
        for chunk in chunk_text(full_text):
            tokens = _tokenize(chunk)
            if not tokens:
                continue
            tf = Counter(tokens)
            corpus.append((source_name, chunk, tf))
            for tok in tf.keys():
                df[tok] += 1

    if not corpus:
        return []

    n_docs = len(corpus)
    q_tokens = _tokenize(query)
    q_tf = Counter(q_tokens)

    scored = []
    for source_name, chunk, tf in corpus:
        score = 0.0
        norm_d = 0.0
        for tok, count in tf.items():
            idf = math.log((1 + n_docs) / (1 + df[tok])) + 1.0
            w_d = count * idf
            norm_d += w_d * w_d
            if tok in q_tf:
                w_q = q_tf[tok] * idf
                score += w_d * w_q
        if score > 0 and norm_d > 0:
            scored.append(
                {
                    "source_name": source_name,
                    "excerpt": chunk[:450],
                    "score": round(score / math.sqrt(norm_d), 4),
                }
            )

    scored.sort(key=lambda x: x["score"], reverse=True)
    return scored[:top_k]
