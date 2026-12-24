import os 
from google import genai
from dotenv import load_dotenv

load_dotenv()

client = genai.Client(
    api_key = os.getenv('GOOGLE_API_KEY')
)


def generate_embedding(text):

    response = client.models.embed_content(
        model="gemini-embedding-001",
        contents=text
    )

    return response.embeddings[0].values


if __name__ == "__main__":

    sample_text = "Block my lost debit card immediately."

    vector = generate_embedding(sample_text)


    print("Embedding generated successfully!")
    print("Vector dimensions:", len(vector))
    print("First 10 values:", vector[:10])
