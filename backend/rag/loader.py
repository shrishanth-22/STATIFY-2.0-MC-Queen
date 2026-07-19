import os
from typing import List
from langchain_community.document_loaders import DirectoryLoader, TextLoader
from langchain_core.documents import Document
from langchain_text_splitters import RecursiveCharacterTextSplitter

class DocumentLoader:
    def load_and_split(self, data_dir: str) -> List[Document]:
        """Scans the data directory for TXT files, loads them, and splits them

        into semantic chunks suitable for indexing in the vector store.
        """
        os.makedirs(data_dir, exist_ok=True)
        
        files = [f for f in os.listdir(data_dir) if f.endswith(".txt")]
        if not files:
            return []

        loader = DirectoryLoader(data_dir, glob="*.txt", loader_cls=TextLoader)
        try:
            docs = loader.load()
        except Exception as e:
            print(f"Error loading directory: {str(e)}")
            return []

        splitter = RecursiveCharacterTextSplitter(chunk_size=400, chunk_overlap=40)
        return splitter.split_documents(docs)
