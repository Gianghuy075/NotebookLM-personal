@echo off
REM NotebookLM Clone - Backend Startup Script for Windows

echo NotebookLM Clone - Starting Backend Server
echo ==========================================

REM Check if venv exists
if not exist ".venv" (
    echo Virtual environment not found. Creating one...
    python -m venv .venv
)

REM Activate venv
call .venv\Scripts\activate.bat

REM Install dependencies if needed
echo Checking dependencies...
pip install -q fastapi uvicorn python-multipart pydantic pydantic-settings python-dotenv PyPDF2 markdown anthropic openai google-generativeai groq openai-whisper librosa soundfile

REM Start the server
echo.
echo Starting FastAPI server on http://localhost:8000
echo API docs: http://localhost:8000/docs
echo.
echo Press Ctrl+C to stop the server
echo.

python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000 --reload
