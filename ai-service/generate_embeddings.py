from embedding_service import generate_embedding
from pdf_processor import process_all_pdfs
from pathlib import Path
import json

def generate_all_embeddings():

    chunks = process_all_pdfs()

    embedded_chunks = []

    for index,chunk in enumerate(chunks):

        vector = generate_embedding(chunk["text"])
        
        chunk["embedding"] = vector

        embedded_chunks.append(chunk)
    
    return embedded_chunks

if __name__ == "__main__":

    result = generate_all_embeddings()

    print("\nEmbedding generation completed!")

    print("Total embedded chunks:", len(result))

    print("First chunk vector dimensions:", len(result[0]["embedding"]))

    output_file = Path(__file__).parent / "embeddings.json"

    with open(output_file, "w", encoding="utf-8") as file:
        json.dump(result, file, ensure_ascii=False)

    print("Embeddings saved successfully!")