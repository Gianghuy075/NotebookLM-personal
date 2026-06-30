"""Document Service - Handle document upload, processing and storage"""
import os
import uuid
import json
from pathlib import Path
from datetime import datetime
import hashlib
from typing import Optional, List, Dict, Tuple
from backend.config import settings

class DocumentService:
    """Manages document storage and processing"""
    
    def __init__(self):
        self.documents_dir = settings.documents_dir
        self.metadata_file = self.documents_dir / "metadata.json"
        self.metadata = self._load_metadata()
    
    def _load_metadata(self) -> Dict:
        """Load document metadata"""
        if self.metadata_file.exists():
            with open(self.metadata_file, 'r', encoding='utf-8') as f:
                return json.load(f)
        return {}
    
    def _save_metadata(self):
        """Save document metadata"""
        with open(self.metadata_file, 'w', encoding='utf-8') as f:
            json.dump(self.metadata, f, indent=2, default=str)
    
    async def upload_document(self, filename: str, content: bytes, content_type: str) -> Dict:
        """Upload and process a document"""
        doc_id = str(uuid.uuid4())
        
        # Extract text content based on file type
        text_content = ""
        is_pdf = content_type == "application/pdf" or filename.lower().endswith(".pdf")
        
        if is_pdf:
            text_content = await self._extract_pdf_text(content)
        elif content_type == "text/plain" or filename.lower().endswith(".txt"):
            text_content = content.decode('utf-8', errors='replace')
        elif content_type == "text/markdown" or filename.lower().endswith(".md"):
            text_content = content.decode('utf-8', errors='replace')
        else:
            # Fallback
            text_content = content.decode('utf-8', errors='ignore')
        
        # Store file
        file_path = self.documents_dir / f"{doc_id}.txt"
        with open(file_path, 'w', encoding='utf-8') as f:
            f.write(text_content)
        
        # Store metadata
        self.metadata[doc_id] = {
            "id": doc_id,
            "filename": filename,
            "content_type": content_type,
            "size": len(content),
            "upload_date": datetime.now().isoformat(),
            "text_length": len(text_content),
            "preview": text_content[:200]
        }
        self._save_metadata()
        
        return {
            "id": doc_id,
            "filename": filename,
            "content_type": content_type,
            "size": len(content),
            "upload_date": datetime.now().isoformat(),
            "preview": text_content[:200]
        }
    
    async def _extract_pdf_text(self, content: bytes) -> str:
        """Extract text from PDF"""
        try:
            from PyPDF2 import PdfReader
            from io import BytesIO
            
            pdf_file = BytesIO(content)
            reader = PdfReader(pdf_file)
            text = ""
            for page in reader.pages:
                text += page.extract_text() + "\n"
            return text
        except Exception as e:
            print(f"Error extracting PDF: {e}")
            return ""
    
    async def get_document_content(self, doc_id: str) -> Optional[str]:
        """Get document content"""
        file_path = self.documents_dir / f"{doc_id}.txt"
        if file_path.exists():
            with open(file_path, 'r', encoding='utf-8') as f:
                return f.read()
        return None
    
    async def get_documents_context(self, doc_ids: List[str], max_length: int = 3000) -> Tuple[str, List[str]]:
        """Get context from multiple documents"""
        context_parts = []
        used_docs = []
        current_length = 0
        
        for doc_id in doc_ids:
            if doc_id not in self.metadata:
                continue
            
            content = await self.get_document_content(doc_id)
            if not content:
                continue
            
            # Truncate if needed
            remaining = max_length - current_length
            if remaining <= 0:
                break
            
            if len(content) > remaining:
                content = content[:remaining]
            
            filename = self.metadata[doc_id]["filename"]
            context_parts.append(f"--- From {filename} ---\n{content}")
            used_docs.append(doc_id)
            current_length += len(content)
        
        return "\n\n".join(context_parts), used_docs
    
    async def delete_document(self, doc_id: str) -> bool:
        """Delete a document"""
        if doc_id not in self.metadata:
            return False
        
        file_path = self.documents_dir / f"{doc_id}.txt"
        if file_path.exists():
            file_path.unlink()
        
        del self.metadata[doc_id]
        self._save_metadata()
        return True
    
    async def list_documents(self) -> List[Dict]:
        """List all documents"""
        docs = []
        for doc_id, metadata in self.metadata.items():
            docs.append(metadata)
        return docs
    
    async def get_document_info(self, doc_id: str) -> Optional[Dict]:
        """Get document info"""
        return self.metadata.get(doc_id)

# Global instance
document_service = DocumentService()
