import os
import sys
import time
import logging
import uuid
from pathlib import Path
from typing import AsyncGenerator, Optional

project_root = str(Path(__file__).resolve().parents[2])
if project_root not in sys.path:
    sys.path.insert(0, project_root)

from google.antigravity import Agent, LocalAgentConfig
                                  
from google.antigravity.hooks import policy

from backend.config import settings
from backend.rag.retriever import Retriever
from backend.services.player_stats import PlayerService

logger = logging.getLogger("cricketmind_gemini")
logger.setLevel(logging.INFO)
if not logger.handlers:
    handler = logging.StreamHandler(sys.stdout)
    formatter = logging.Formatter("[%(asctime)s] %(levelname)s in %(module)s: %(message)s")
    handler.setFormatter(formatter)
    logger.addHandler(handler)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
CONVERSATIONS_SAVE_DIR = os.path.join(os.path.dirname(BASE_DIR), "data", "conversations")
os.makedirs(CONVERSATIONS_SAVE_DIR, exist_ok=True)

RAG_KEYWORDS = {
    "history", "record", "happened", "previous", "last", "past", "ipl", "t20", "odi", "test",
    "dimension", "boundary", "stadium", "chinnaswamy", "wankhede", "eden gardens", "narendra modi",
    "chidambaram", "jaitley", "ground", "score", "run"
}

def load_system_prompt() -> str:
    """Load strategist persona system instructions from prompts/system_prompt.txt."""
    prompt_path = os.path.join(os.path.dirname(BASE_DIR), "prompts", "system_prompt.txt")
    if os.path.exists(prompt_path):
        try:
            with open(prompt_path, "r", encoding="utf-8") as f:
                return f.read()
        except Exception as e:
            logger.error(f"Failed to read system prompt file: {str(e)}", exc_info=True)
    return "You are an expert fantasy cricket strategist. Keep responses clean, concise, and under 150 words."

async def chat_with_gemini(
    message: str,
    conversation_id: Optional[str] = None,
    custom_tools: Optional[list] = None
) -> tuple[str, str]:
    """Sends user prompt to the Google Antigravity SDK strategist agent and returns final text."""
    if not conversation_id:
        conversation_id = str(uuid.uuid4())

    if not settings.gemini_api_key:
        raise ValueError("GEMINI_API_KEY environment variable is missing. Setup a valid API key to proceed.")
    api_key = settings.gemini_api_key

    model_name = settings.model_name
    if model_name == "gemini-1.5-flash":
        model_name = "gemini-3.5-flash"

    db_file = os.path.join(CONVERSATIONS_SAVE_DIR, f"{conversation_id}.db")
    if not os.path.exists(db_file):
        try:
            with open(db_file, "w") as f:
                pass
        except Exception as e:
            logger.error(f"Failed to pre-create session database file: {str(e)}")

    enriched_message = message
    is_rag_needed = any(kw in message.lower() for kw in RAG_KEYWORDS)
    if is_rag_needed:
        try:
            logger.info("RAG context query requested.")
            start_rag = time.perf_counter()
            retriever = Retriever()
            contexts = retriever.retrieve(message, top_k=3)
            logger.info(f"RAG context retrieval completed in {time.perf_counter() - start_rag:.4f}s")
            if contexts:
                context_str = "\n".join([f"- {c['content']}" for c in contexts])
                enriched_message = (
                    f"[Retrieved RAG Context]:\n{context_str}\n\n"
                    f"User Message: {message}"
                )
        except Exception as e:
            logger.error(f"RAG context retrieval failed: {str(e)}", exc_info=True)

    config = LocalAgentConfig(
        api_key=api_key,
        model=model_name,
        conversation_id=conversation_id,
        save_dir=CONVERSATIONS_SAVE_DIR,
        tools=custom_tools or [],
        policies=[policy.allow_all()],
        system_instructions=load_system_prompt(),
    )

    try:
        start_agent = time.perf_counter()
        async with Agent(config=config) as agent:
            response = await agent.chat(enriched_message)
            output_text = await response.text()
        logger.info(f"Agent chat completed in {time.perf_counter() - start_agent:.4f}s")
        return output_text, conversation_id
    except Exception as e:
        logger.error(f"Agent session execution failed: {str(e)}", exc_info=True)
        raise e

async def stream_chat_with_gemini(
    message: str,
    conversation_id: Optional[str] = None,
    custom_tools: Optional[list] = None
) -> AsyncGenerator[str, None]:
    """Streams conversation tokens from the Google Antigravity SDK strategist agent."""
    if not conversation_id:
        conversation_id = str(uuid.uuid4())

    yield f"__CONVERSATION_ID__:{conversation_id}\n"

    if not settings.gemini_api_key:
        raise ValueError("GEMINI_API_KEY environment variable is missing. Setup a valid API key to proceed.")
    api_key = settings.gemini_api_key

    model_name = settings.model_name
    if model_name == "gemini-1.5-flash":
        model_name = "gemini-3.5-flash"

    db_file = os.path.join(CONVERSATIONS_SAVE_DIR, f"{conversation_id}.db")
    if not os.path.exists(db_file):
        try:
            with open(db_file, "w") as f:
                pass
        except Exception as e:
            logger.error(f"Failed to pre-create session database file: {str(e)}")

    enriched_message = message
    is_rag_needed = any(kw in message.lower() for kw in RAG_KEYWORDS)
    if is_rag_needed:
        try:
            logger.info("RAG context query requested.")
            start_rag = time.perf_counter()
            retriever = Retriever()
            contexts = retriever.retrieve(message, top_k=3)
            logger.info(f"RAG context retrieval completed in {time.perf_counter() - start_rag:.4f}s")
            if contexts:
                context_str = "\n".join([f"- {c['content']}" for c in contexts])
                enriched_message = (
                    f"[Retrieved RAG Context]:\n{context_str}\n\n"
                    f"User Message: {message}"
                )
        except Exception as e:
            logger.error(f"RAG context retrieval failed: {str(e)}", exc_info=True)

    config = LocalAgentConfig(
        api_key=api_key,
        model=model_name,
        conversation_id=conversation_id,
        save_dir=CONVERSATIONS_SAVE_DIR,
        tools=custom_tools or [],
        policies=[policy.allow_all()],
        system_instructions=load_system_prompt(),
    )

    try:
        start_agent = time.perf_counter()
        async with Agent(config=config) as agent:
            response = await agent.chat(enriched_message)
            logger.info(f"Agent stream session initialized in {time.perf_counter() - start_agent:.4f}s")
            
            has_thoughts = False
            async for thought in response.thoughts:
                if not has_thoughts:
                    yield "### Reasoning:\n"
                    has_thoughts = True
                yield thought
                
            if has_thoughts:
                yield "\n\n### Recommendation:\n"
                
            async for chunk in response.chunks:
                yield chunk
    except Exception as e:
        logger.error(f"Agent streaming session execution failed: {str(e)}", exc_info=True)
        yield f"\nError: {str(e)}\n"
