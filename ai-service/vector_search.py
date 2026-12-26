import numpy as np
import json
from pathlib import Path

from embedding_service import generate_embedding
from question_classifier import classify_question

# Load embeddings once at startup instead of reading disk on every request
EMBEDDINGS_PATH = Path(__file__).parent / "embeddings.json"
with open(EMBEDDINGS_PATH, "r", encoding="utf-8") as file:
    STORED_CHUNKS = json.load(file)


def cosine_similarity(vector_a, vector_b):

    vector_a = np.array(vector_a)
    vector_b = np.array(vector_b)

    dot_product = np.dot(vector_a, vector_b)

    magnitude_a = np.linalg.norm(vector_a)
    magnitude_b = np.linalg.norm(vector_b)

    if magnitude_a == 0 or magnitude_b == 0:
        return 0.0

    similarity = dot_product / (magnitude_a * magnitude_b)

    return float(similarity)

def search_similar_chunks(question, top_k=3, min_similarity=0.55):
    category = classify_question(question)

    if category == "unsupported":
        return []

    question_embedding = generate_embedding(question)

    results = []

    for chunk in STORED_CHUNKS:
        if chunk["category"] != category:
            continue

        score = cosine_similarity(
            question_embedding,
            chunk["embedding"]
        )

        results.append({
            "source": chunk["source"],
            "page": chunk["page"],
            "category": chunk["category"],
            "chunk_id": chunk["chunk_id"],
            "text": chunk["text"],
            "similarity": score
        })

    results.sort(
    key=lambda item: item["similarity"],
    reverse=True
)

    relevant_results = [
        result
        for result in results
        if result["similarity"] >= min_similarity
    ]

    return relevant_results[:top_k]


if __name__ == "__main__":

    question = "What should I do if someone steals my OTP?"

    results = search_similar_chunks(question)


    print("\nTop matching policy chunks:\n")

    for result in results:

        print("Source:", result["source"])
        print("Category:", result["category"])
        print("Page:", result["page"])
        print("Similarity:", round(result["similarity"], 4))
        print("Text:", result["text"])
        print("-" * 50)