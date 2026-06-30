from typing import Optional, List
from pydantic import BaseModel, Field
from datetime import datetime

# Document Models
class DocumentInfo(BaseModel):
    id: str
    filename: str
    content_type: str
    size: int
    upload_date: datetime
    content_preview: str = ""

class DocumentRequest(BaseModel):
    filename: str
    content_type: str
    
# Chat Models
class Message(BaseModel):
    role: str  # "user" or "assistant"
    content: str
    timestamp: datetime = Field(default_factory=datetime.now)
    
class ChatRequest(BaseModel):
    message: str
    documents: List[str] = []  # List of document IDs
    provider: str = "openai"
    model: str = "gpt-4o-mini"
    
class ChatResponse(BaseModel):
    response: str
    documents_used: List[str]
    provider: str
    model: str
    
# Settings Models
class AIProviderSettings(BaseModel):
    provider: str
    api_key: str
    models: List[str] = []
    is_active: bool = True
    
class SettingsResponse(BaseModel):
    providers: dict
    default_provider: str
    default_model: str
    
# Summarization Models
class SummarizeRequest(BaseModel):
    documents: List[str]
    style: str = "concise"  # concise, detailed, bullet-points
    
class SummarizeResponse(BaseModel):
    summary: str
    documents_used: List[str]
    
# Multi-document Analysis
class AnalysisRequest(BaseModel):
    documents: List[str]
    question: str
    analysis_type: str = "comparison"  # comparison, synthesis, highlights
    
class AnalysisResponse(BaseModel):
    analysis: str
    documents_used: List[str]
    analysis_type: str
