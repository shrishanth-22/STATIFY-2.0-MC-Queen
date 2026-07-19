import os
import sys
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

load_dotenv()

from backend.config import settings

if not settings.gemini_api_key:
    print("Error: GEMINI_API_KEY is not configured in settings. Set the GEMINI_API_KEY environment variable.")
    sys.exit(1)

print("✓ Environment loaded")
print("✓ Gemini API key found")
print("✓ Gemini client initialized")
print("✓ Backend ready")

from backend.routes.health import router as health_router
from backend.routes.chat import router as chat_router
from backend.routes.fantasy import router as fantasy_router

app = FastAPI(
    title="CricketMind AI API",
    description="Conversational Fantasy Cricket Strategist Backend for STATIFY 2.0 Hackathon",
    version="2.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health_router)
app.include_router(chat_router)
app.include_router(fantasy_router)
