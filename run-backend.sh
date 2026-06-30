#!/bin/bash

# NotebookLM Clone - Backend Startup Script

echo "NotebookLM Clone - Starting Backend Server"
echo "=========================================="

# Check if venv exists
if [ ! -d ".venv" ]; then
    echo "Virtual environment not found. Creating one..."
    python -m venv .venv
fi

# Activate venv
source .venv/bin/activate

# Install dependencies if needed
echo "Checking dependencies..."
pip install -q fastapi uvicorn python-multipart pydantic pydantic-settings python-dotenv PyPDF2 markdown anthropic openai google-generativeai groq openai-whisper librosa soundfile

# Start the server
echo ""
echo "Starting FastAPI server on http://localhost:8000"
echo "API docs: http://localhost:8000/docs"
echo ""
echo "Press Ctrl+C to stop the server"
echo ""

python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000 --reload
