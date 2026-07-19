import os
import sys
from pathlib import Path
from typing import AsyncGenerator, Optional

project_root = str(Path(__file__).resolve().parents[1])
if project_root not in sys.path:
    sys.path.insert(0, project_root)

from backend.services.gemini import chat_with_gemini, stream_chat_with_gemini, load_system_prompt

async def chat_with_strategist(
    message: str,
    conversation_id: Optional[str] = None
) -> tuple[str, str]:
    """Wrapper function forwarding requests to the gemini service chat."""
    from backend.tools import CRICKET_STRATEGIST_TOOLS
    tools = [t.func if hasattr(t, "func") else t for t in CRICKET_STRATEGIST_TOOLS]
    return await chat_with_gemini(message, conversation_id, tools)

async def stream_chat_with_strategist(
    message: str,
    conversation_id: Optional[str] = None
) -> AsyncGenerator[str, None]:
    """Wrapper function forwarding requests to the gemini service streaming generator."""
    from backend.tools import CRICKET_STRATEGIST_TOOLS
    tools = [t.func if hasattr(t, "func") else t for t in CRICKET_STRATEGIST_TOOLS]
    async for chunk in stream_chat_with_gemini(message, conversation_id, tools):
        yield chunk
