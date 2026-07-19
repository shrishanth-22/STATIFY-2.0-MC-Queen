import os
from typing import List, Dict, Any
from langchain_community.vectorstores import Chroma
from backend.config import settings
from backend.rag.embeddings import EmbeddingGenerator
from backend.rag.loader import DocumentLoader

class Retriever:
    _instance = None

    def __new__(cls, *args, **kwargs):
        if cls._instance is None:
            cls._instance = super().__new__(cls)
            cls._instance._initialized = False
        return cls._instance

    def __init__(self):
        if self._initialized:
            return
        self._initialized = True
        self.embedding_gen = EmbeddingGenerator()
        self.embeddings = self.embedding_gen.get_embeddings()
        self.persist_dir = settings.chroma_persist_dir
        self.data_dir = settings.data_dir
        self.db = None
        
        try:
            test_vector = self.embeddings.embed_query("test")
            current_dim = len(test_vector)
        except Exception:
            current_dim = None

        dim_file = os.path.join(self.persist_dir, "embedding_dim.txt")
        dim_mismatch = False
        if current_dim is not None:
            if os.path.exists(dim_file):
                try:
                    with open(dim_file, "r") as f:
                        saved_dim = int(f.read().strip())
                    if saved_dim != current_dim:
                        dim_mismatch = True
                except Exception:
                    dim_mismatch = True
            elif os.path.exists(self.persist_dir) and len(os.listdir(self.persist_dir)) > 0:
                if current_dim != 768:
                    dim_mismatch = True
        
        if dim_mismatch:
            print("Embedding dimension mismatch detected. Clearing old vector store.")
            import shutil
            if os.path.exists(self.persist_dir):
                shutil.rmtree(self.persist_dir)

        self.initialize_vector_db()

        if current_dim is not None and self.db is not None:
            try:
                os.makedirs(self.persist_dir, exist_ok=True)
                with open(dim_file, "w") as f:
                    f.write(str(current_dim))
            except Exception:
                pass

    def initialize_vector_db(self):
        """Initializes ChromaDB, loading raw data chunks if present

        or loading the existing database from the persist directory.
        """
        try:
            loader = DocumentLoader()
            documents = loader.load_and_split(self.data_dir)

            if documents:
                try:
                                                 
                    self.db = Chroma.from_documents(
                        documents=documents,
                        embedding=self.embeddings,
                        persist_directory=self.persist_dir
                    )
                except Exception as inner_e:
                    print(f"Chroma DB initialization failed: {str(inner_e)}. Re-creating database from scratch.")
                    import shutil
                    if os.path.exists(self.persist_dir):
                        shutil.rmtree(self.persist_dir)
                    self.db = Chroma.from_documents(
                        documents=documents,
                        embedding=self.embeddings,
                        persist_directory=self.persist_dir
                    )
            else:
                try:
                                          
                    self.db = Chroma(
                        persist_directory=self.persist_dir,
                        embedding_function=self.embeddings
                    )
                except Exception as inner_e:
                    print(f"Loading existing Chroma DB failed: {str(inner_e)}. Clearing persist dir.")
                    import shutil
                    if os.path.exists(self.persist_dir):
                        shutil.rmtree(self.persist_dir)
                    self.db = Chroma(
                        persist_directory=self.persist_dir,
                        embedding_function=self.embeddings
                    )
        except Exception as e:
            print(f"Error initializing vector database: {str(e)}")
            self.db = None

    def retrieve(self, query: str, top_k: int = 3) -> List[Dict[str, Any]]:
        """Query ChromaDB for relevant knowledge contexts.

        Args:
            query: The search term or context.
            top_k: Maximum number of contexts to fetch.
        """
        if not self.db:
            return []
        try:
            results = self.db.similarity_search(query, k=top_k)
            return [
                {
                    "content": doc.page_content,
                    "metadata": doc.metadata
                }
                for doc in results
            ]
        except Exception as e:
            print(f"Querying ChromaDB failed: {str(e)}")
            return []
