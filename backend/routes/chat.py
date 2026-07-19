from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from backend.schemas import ChatRequest, ChatResponse, NewChatResponse
from backend.services.gemini import chat_with_gemini, stream_chat_with_gemini
from backend.tools import CRICKET_STRATEGIST_TOOLS

router = APIRouter()

tools = [t.func if hasattr(t, "func") else t for t in CRICKET_STRATEGIST_TOOLS]

@router.post("/chat", response_model=NewChatResponse)
async def chat_endpoint(request: ChatRequest):
    """Conversational endpoint returning standard NewChatResponse format."""
    try:
        reply, conv_id = await chat_with_gemini(
            message=request.message,
            conversation_id=request.conversation_id,
            custom_tools=tools
        )
        return NewChatResponse(response=reply, conversation_id=conv_id)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/api/chat", response_model=ChatResponse)
async def legacy_chat_endpoint(request: ChatRequest):
    """Backward compatibility endpoint for React client chat requests."""
    try:
        reply, conv_id = await chat_with_gemini(
            message=request.message,
            conversation_id=request.conversation_id,
            custom_tools=tools
        )
        return ChatResponse(message=reply, conversation_id=conv_id)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/api/chat/stream")
async def chat_stream_endpoint(request: ChatRequest):
    """Streaming conversation chunks back to the React client."""
    try:
        generator = stream_chat_with_gemini(
            message=request.message,
            conversation_id=request.conversation_id,
            custom_tools=tools
        )
        return StreamingResponse(generator, media_type="text/event-stream")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
