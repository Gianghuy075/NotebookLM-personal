"""FastAPI application for NotebookLM-like system"""
from fastapi import FastAPI, File, UploadFile, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import os
from backend.config import settings
from backend.models import (
    ChatRequest, ChatResponse, SummarizeRequest, SummarizeResponse,
    AnalysisRequest, AnalysisResponse, SettingsResponse
)
from backend.services import ai_service, document_service

# Create FastAPI app
app = FastAPI(
    title="NotebookLM Clone",
    description="AI-powered document analysis system",
    version="1.0.0"
)

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ==================== Health Check ====================
@app.get("/health")
async def health():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "providers": list(ai_service.get_available_providers().keys())
    }

# ==================== Settings Endpoints ====================
@app.get("/api/settings")
async def get_settings() -> SettingsResponse:
    """Get current settings"""
    providers = ai_service.get_available_providers()
    return {
        "providers": providers,
        "default_provider": settings.default_provider,
        "default_model": settings.default_model
    }

@app.post("/api/settings/update-keys")
async def update_api_keys(
    openai_key: str = "",
    anthropic_key: str = "",
    groq_key: str = "",
    google_key: str = ""
):
    """Update API keys (stores in environment)"""
    if openai_key:
        settings.openai_api_key = openai_key
        os.environ["OPENAI_API_KEY"] = openai_key
    if anthropic_key:
        settings.anthropic_api_key = anthropic_key
        os.environ["ANTHROPIC_API_KEY"] = anthropic_key
    if groq_key:
        settings.groq_api_key = groq_key
        os.environ["GROQ_API_KEY"] = groq_key
    if google_key:
        settings.google_api_key = google_key
        os.environ["GOOGLE_API_KEY"] = google_key
    
    # Reinitialize AI service
    ai_service._initialize_clients()
    
    return {
        "status": "success",
        "message": "API keys updated",
        "providers": list(ai_service.get_available_providers().keys())
    }

# ==================== Document Endpoints ====================
@app.get("/api/documents")
async def list_documents():
    """List all documents"""
    documents = await document_service.list_documents()
    return {"documents": documents}

@app.post("/api/documents/upload")
async def upload_document(file: UploadFile = File(...)):
    """Upload a document"""
    try:
        content = await file.read()
        result = await document_service.upload_document(
            filename=file.filename,
            content=content,
            content_type=file.content_type or "text/plain"
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.get("/api/documents/{doc_id}")
async def get_document(doc_id: str):
    """Get document info"""
    info = await document_service.get_document_info(doc_id)
    if not info:
        raise HTTPException(status_code=404, detail="Document not found")
    return info

@app.delete("/api/documents/{doc_id}")
async def delete_document(doc_id: str):
    """Delete a document"""
    success = await document_service.delete_document(doc_id)
    if not success:
        raise HTTPException(status_code=404, detail="Document not found")
    return {"status": "success", "message": "Document deleted"}

# ==================== Chat Endpoints ====================
@app.post("/api/chat")
async def chat(request: ChatRequest) -> ChatResponse:
    """Chat with documents"""
    try:
        # Get context from documents
        context = ""
        used_docs = []
        
        if request.documents:
            context, used_docs = await document_service.get_documents_context(
                request.documents
            )
        
        # Call AI provider
        response = await ai_service.chat(
            message=request.message,
            context=context,
            provider=request.provider,
            model=request.model
        )
        
        return {
            "response": response,
            "documents_used": used_docs,
            "provider": request.provider,
            "model": request.model
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

# ==================== Summarization Endpoints ====================
@app.post("/api/summarize")
async def summarize(request: SummarizeRequest) -> SummarizeResponse:
    """Summarize documents"""
    try:
        if not request.documents:
            raise ValueError("No documents provided")
        
        # Get context
        context, used_docs = await document_service.get_documents_context(
            request.documents,
            max_length=5000
        )
        
        # Create summarization prompt based on style
        style_instructions = {
            "concise": "Provide a brief, concise summary (2-3 paragraphs)",
            "detailed": "Provide a comprehensive detailed summary",
            "bullet-points": "Provide a bullet-point summary with key takeaways"
        }
        
        prompt = f"""Please summarize the following content. {style_instructions.get(request.style, "")}\n\n{context}"""
        
        # Call AI
        summary = await ai_service.chat(
            message=prompt,
            context="",
            provider=settings.default_provider,
            model=settings.default_model
        )
        
        return {
            "summary": summary,
            "documents_used": used_docs
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

# ==================== Analysis Endpoints ====================
@app.post("/api/analyze")
async def analyze(request: AnalysisRequest) -> AnalysisResponse:
    """Analyze and compare documents"""
    try:
        if not request.documents:
            raise ValueError("No documents provided")
        
        # Get context
        context, used_docs = await document_service.get_documents_context(
            request.documents,
            max_length=5000
        )
        
        # Create analysis prompt based on type
        analysis_prompts = {
            "comparison": f"Compare and contrast the following documents, highlighting differences and similarities:\n\n{context}\n\nQuestion: {request.question}",
            "synthesis": f"Synthesize information from the following documents to answer this question:\n\nQuestion: {request.question}\n\nDocuments:\n{context}",
            "highlights": f"Extract and highlight the most important points from the following documents that relate to: {request.question}\n\nDocuments:\n{context}"
        }
        
        prompt = analysis_prompts.get(
            request.analysis_type,
            f"Analyze the following documents and answer this question: {request.question}\n\n{context}"
        )
        
        # Call AI
        analysis = await ai_service.chat(
            message=prompt,
            context="",
            provider=settings.default_provider,
            model=settings.default_model
        )
        
        return {
            "analysis": analysis,
            "documents_used": used_docs,
            "analysis_type": request.analysis_type
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

# ==================== Root Endpoint ====================
@app.get("/")
async def root():
    """Root endpoint"""
    return {
        "message": "NotebookLM Clone API",
        "docs": "/docs",
        "version": "1.0.0"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        app,
        host=settings.server_host,
        port=settings.server_port
    )
