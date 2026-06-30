# NotebookLM Clone - Quick Start Guide

Get up and running in 5 minutes!

## Prerequisites

- Python 3.9+ installed
- Node.js 18+ installed
- At least one API key from: OpenAI, Anthropic, Groq, or Google

## 1. Install Dependencies (1 min)

**Backend:**
```bash
# Create and activate virtual environment
python -m venv .venv
source .venv/bin/activate  # macOS/Linux
# or
.venv\Scripts\activate     # Windows

# Install Python packages
pip install fastapi uvicorn python-multipart pydantic pydantic-settings python-dotenv PyPDF2 markdown anthropic openai google-generativeai groq openai-whisper librosa soundfile
```

**Frontend:**
```bash
npm install  # or: pnpm install
```

## 2. Start Backend (1 min)

**Option A: Using startup scripts**
```bash
bash run-backend.sh        # macOS/Linux
# or
run-backend.bat           # Windows
```

**Option B: Manual start**
```bash
source .venv/bin/activate  # macOS/Linux
# or
.venv\Scripts\activate     # Windows

python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000 --reload
```

Server will run on: **http://localhost:8000**

## 3. Start Frontend (1 min)

In a new terminal:
```bash
npm run dev  # or: pnpm dev
```

Frontend will run on: **http://localhost:3000**

## 4. Add API Keys (1 min)

1. Go to http://localhost:3000
2. You should see a message: "Backend server not running" - Wait 5 seconds and refresh (backend is starting)
3. Click "Settings" tab
4. Add your API keys:
   - **OpenAI**: Get from https://platform.openai.com/api-keys
   - **Claude**: Get from https://console.anthropic.com/
   - **Groq**: Get from https://console.groq.com/
   - **Google**: Get from https://aistudio.google.com/apikey

## 5. Start Using (1 min)

1. Click "Chat & Analysis" tab
2. Upload PDF, TXT, or Markdown files by dragging to the upload area
3. Select documents with checkboxes
4. Ask questions about your documents!

## Modes

- **Chat**: Ask questions about your documents
- **Summarize**: Get quick summaries (choose: concise, detailed, bullet-points)
- **Analyze**: Compare documents, extract highlights, synthesize information

## File Support

- **PDF** (.pdf)
- **Text** (.txt)
- **Markdown** (.md)

## Troubleshooting

### Frontend shows "Backend Disconnected"
- Make sure backend is running: http://localhost:8000/health
- Wait 10 seconds - the frontend checks every 5 seconds

### API key not working
- Double-check the key is correct
- Make sure it's from the right environment (test vs. production)
- Some models might not be available with your key

### Document upload fails
- Check file size (very large PDFs may take time)
- Verify file format is supported
- Check backend logs for errors

### Slow responses
- Larger documents = slower processing
- Some models are slower but more accurate (GPT-4 vs GPT-3.5)
- Groq is fastest, OpenAI has best quality

## Next Steps

- Read full docs: `README_NOTEBOOKLM.md`
- Check API docs: http://localhost:8000/docs
- Explore different providers and models
- Upload your own documents to analyze

## Common Tasks

### Using Different AI Provider
1. Settings tab → add API key
2. Chat interface → select provider and model from dropdown

### Summarizing Multiple Documents
1. Select multiple documents with checkboxes
2. Click "Summarize" mode
3. Choose style (concise/detailed/bullet-points)
4. Send

### Comparing Documents
1. Select 2+ documents
2. Click "Analyze" mode
3. Choose "Comparison"
4. Ask your question or just send
5. AI will compare and contrast the documents

### Extracting Key Insights
1. Select documents
2. Click "Analyze" mode
3. Choose "Highlights"
4. Ask what you want highlighted
5. Get the most important points

## That's it!

You now have a personal AI document analyzer running on your machine. No data leaves your computer except API calls to your chosen provider.

Happy analyzing!
