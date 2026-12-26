
from question_classifier import classify_question
from fastapi import FastAPI
from dotenv import load_dotenv
from google import genai
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware
from vector_search import search_similar_chunks
import uuid
from livekit import api as lk_api

import os

load_dotenv()

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "https://fintech-smart-bank.vercel.app",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

client = genai.Client(
    api_key=os.getenv("GEMINI_API_KEY")
)


class ChatRequest(BaseModel):
    question: str


@app.get("/")
def home():
    return {"message": "Hello Welcome to SmartBank"}


@app.post("/ask")
def ask_ai(request: ChatRequest):

    category = classify_question(request.question)

    print("\n========== QUESTION ROUTING ==========")
    print("QUESTION:", request.question)
    print("CATEGORY:", category)
    print("======================================\n")

    # 1. Greeting handling using Gemini
    if category == "greeting":

        prompt = f"""
        You are SmartBank's friendly AI banking assistant.

        The customer has sent a casual greeting or
        conversational message.

        Respond naturally, politely, and briefly.
        Be friendly and welcoming.

        Do not invent banking policies, account details,
        or financial information.

        If appropriate, invite the customer to ask
        a SmartBank banking question.

        Customer message:
        {request.question}
        """

        try:
            response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=prompt
        )

        except Exception as error:
            print("Gemini API Error:", error)

            return {
                "answer": "SmartBank AI is temporarily unavailable. Please try again in a few moments.",
                "sources": []
            }

        return {
            "answer": response.text,
            "sources": []
        }

    # 2. Clarification handling
    if category == "clarification":
        return {
            "answer": (
                "Could you please specify which banking "
                "product you are asking about, such as a "
                "Personal Loan or Savings Account?"
            ),
            "sources": []
        }

    # 3. RAG retrieval
    relevant_chunks = search_similar_chunks(
        request.question
    )

    if not relevant_chunks:
        return {
            "answer": (
                "I don't know based on the available "
                "SmartBank policies."
            ),
            "sources": []
        }

    context = ""

    for chunk in relevant_chunks:
        context += f"""
        Source: {chunk["source"]}
        Page: {chunk["page"]}
        Content: {chunk["text"]}
        """

    print("\n========== RETRIEVED CONTEXT ==========\n")
    print(context)
    print("\n=======================================\n")

    # 4. Banking policy prompt
    prompt = f"""
    You are SmartBank's AI banking assistant.

    Answer the customer's question using the policy
    context below.

    IMPORTANT INSTRUCTIONS:

    1. Read all the provided policy context carefully.
    2. Search for information that directly answers
       the customer's question.
    3. The answer does not need to use exactly the
       same words as the question.
    4. If the context contains the answer, you MUST
       provide it.
    5. Do not refuse to answer when the required
       information is explicitly present in the context.
    6. Never use outside knowledge.
    7. Never invent information.
    8. If the answer is genuinely absent from the context,
       respond exactly:
       I don't know based on the available SmartBank policies.
    9. Never contradict facts explicitly provided
       by the customer.
    10. Do not instruct customers to make statements
        that conflict with what they have told you.
    11. Apply policy instructions only when they are
        relevant to the customer's specific situation.

    POLICY CONTEXT:

    {context}

    CUSTOMER QUESTION:

    {request.question}

    Provide a clear and concise answer:
    """

    # 5. Generate banking answer using Gemini
    try:
        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=prompt
        )
    except Exception as error:
        print("Gemini API Error:", error)
        return {
            "answer": "SmartBank AI is temporarily unavailable. Please try again in a few moments.",
            "sources": []
        }

    print("\n========== GEMINI RESPONSE ==========\n")
    print(response.text)
    print("\n=====================================\n")

    return {
        "answer": response.text,
        "sources": [
            {
                "source": chunk["source"],
                "page": chunk["page"],
                "similarity": round(
                    chunk["similarity"], 4
                )
            }
            for chunk in relevant_chunks
        ]
    }

class TokenRequest(BaseModel):
    user_name: str = "SmartBank Customer"


@app.post("/livekit-token")
def create_livekit_token(request: TokenRequest):
    livekit_url = os.getenv("LIVEKIT_URL")
    api_key = os.getenv("LIVEKIT_API_KEY")
    api_secret = os.getenv("LIVEKIT_API_SECRET")

    if not livekit_url or not api_key or not api_secret:
        return {"error": "LiveKit credentials are not configured."}

    room_name = f"smartbank-call-{uuid.uuid4().hex[:8]}"
    identity = f"caller-{uuid.uuid4().hex[:6]}"

    token = (
        lk_api.AccessToken(api_key, api_secret)
        .with_identity(identity)
        .with_name(request.user_name)
        .with_grants(
            lk_api.VideoGrants(
                room_join=True,
                room=room_name,
            )
        )
        .to_jwt()
    )

    return {"token": token, "url": livekit_url, "room": room_name}