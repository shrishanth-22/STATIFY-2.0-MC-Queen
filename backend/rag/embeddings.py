import os
import sys
from pathlib import Path

project_root = str(Path(__file__).resolve().parents[2])
if project_root not in sys.path:
    sys.path.insert(0, project_root)

from langchain_google_genai import GoogleGenerativeAIEmbeddings
try:
                                      
    from langchain_huggingface import HuggingFaceEmbeddings
except ImportError:
    try:
        from langchain_community.embeddings import HuggingFaceEmbeddings
    except ImportError:
        HuggingFaceEmbeddings = None
from backend.config import settings

class EmbeddingGenerator:
    def get_embeddings(self):
        """Constructs and returns LangChain-compatible embedding wrapper,

        falling back to a local SentenceTransformer model if Google API keys are missing.
        """
        api_key = settings.gemini_api_key
        if api_key:
            try:
                g_embeddings = GoogleGenerativeAIEmbeddings(
                    model=settings.embeddings_model_name,
                    google_api_key=api_key
                )
                                                     
                g_embeddings.embed_query("test")
                return g_embeddings
            except Exception:
                                                                     
                print("Google Generative AI Embeddings are not available (API key restricted or model unsupported). Falling back to local MiniLM.")
        
        try:
            if HuggingFaceEmbeddings is None:
                raise ImportError("No HuggingFaceEmbeddings module found.")
            return HuggingFaceEmbeddings(model_name="all-MiniLM-L6-v2")
        except Exception as e:
            print(f"HuggingFace sentence-transformers unavailable: {str(e)}. Using a custom MockEmbeddings fallback.")
            from langchain_core.embeddings import Embeddings
            class MockEmbeddings(Embeddings):
                def embed_documents(self, texts: list[str]) -> list[list[float]]:
                    return [[0.1] * 768 for _ in texts]
                async def aembed_documents(self, texts: list[str]) -> list[list[float]]:
                    return [[0.1] * 768 for _ in texts]
                def embed_query(self, text: str) -> list[float]:
                    return [0.1] * 768
                async def aembed_query(self, text: str) -> list[float]:
                    return [0.1] * 768
            return MockEmbeddings()

