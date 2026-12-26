import asyncio
import logging
import os
from dotenv import load_dotenv
from livekit import agents
from livekit.agents import (
    Agent,
    AgentServer,
    AgentSession,
    JobContext,
    RunContext,
    function_tool,
    inference,
)
from livekit.plugins import google, silero

from vector_search import search_similar_chunks

load_dotenv()
logging.getLogger("livekit").setLevel(logging.CRITICAL)
logger = logging.getLogger("smartbank-voice-agent")


class SmartBankVoiceAgent(Agent):
    def __init__(self) -> None:
        super().__init__(
            instructions=(
                "You are SmartBank's friendly phone support agent. "
                "You understand Telugu, Hindi, and English (including mixed Tanglish/Hinglish). "
                "Always reply in the same language the caller speaks. "
                "Give complete, clear, and concise answers suitable for a phone call—do not cut off important details. "
                "For greetings, thank-yous, or casual chat, reply immediately WITHOUT calling any tool. "
                "For ANY question about SmartBank policies (personal loans, savings accounts, "
                "ATM limits, minimum balance, OTP theft, fraud, or security), call lookup_smartbank_policy first. "
                "IMPORTANT: Translate the caller's question into clear English before passing it to lookup_smartbank_policy. "
                "Answer ONLY from what the tool returns and never invent policy details. "
                "If the tool returns no relevant policy information, politely say in the caller's language "
                "that you don't know based on the available SmartBank policies."
            ),
        )

    @function_tool()
    async def lookup_smartbank_policy(self, context: RunContext, question: str) -> str:
        """Search SmartBank policy PDFs to answer a customer's banking policy question.

        Args:
            question: The customer's policy question translated into English (e.g., OTP fraud, personal loan interest, minimum balance).
        """
        logger.info("Searching SmartBank policies for: %s", question)

        chunks = await asyncio.to_thread(search_similar_chunks, question)

        if not chunks:
            return "No relevant SmartBank policy information was found."

        return "\n\n".join(
            f"Source: {c['source']} (Page {c['page']})\n{c['text']}"
            for c in chunks
        )


server = AgentServer()


@server.rtc_session()
async def entrypoint(ctx: JobContext):
    session = AgentSession(
        # Real-time streaming STT via LiveKit Inference (use "te" for Telugu-only, "multi" for Telugu/Hindi/English)
        stt=inference.STT(model="deepgram/nova-3", language="multi"),
        # Fast Gemini LLM with your existing GEMINI_API_KEY (no audio-token cutoff!)
        llm=google.LLM(
            model="gemini-2.5-flash",
            api_key=os.getenv("GEMINI_API_KEY"),
        ),
        # Ultra-low-latency multilingual TTS via LiveKit Inference (~90ms)
        # Swap the voice UUID anytime from LiveKit Cloud -> Inference -> Voices (Cartesia)
        tts=inference.TTS(
            model="cartesia/sonic-3",
            voice="9626c31c-bec5-4cca-baa8-f8ba9e84c8bc",
        ),
        vad=silero.VAD.load(),
    )

    await session.start(
        room=ctx.room,
        agent=SmartBankVoiceAgent(),
    )

    await session.generate_reply(
        instructions=(
            "Greet the caller warmly: Hello, welcome to SmartBank phone support. "
            "Ask how you can help with their banking policy questions today."
        )
    )


if __name__ == "__main__":
    agents.cli.run_app(server)
