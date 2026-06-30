# NotebookLM Clone - AI-Powered Document Analysis

A local desktop application similar to Google's NotebookLM that allows you to upload documents and analyze them using multiple AI providers (OpenAI, Claude, Groq, Google Gemini).

## Features

- **Multiple AI Providers**: Support for OpenAI, Anthropic Claude, Groq, and Google Gemini
- **Document Management**: Upload PDF, TXT, and Markdown files
- **Chat Interface**: Ask questions about your documents with context-aware responses
- **Summarization**: Generate concise, detailed, or bullet-point summaries
- **Multi-Document Analysis**: Compare, synthesize, or extract highlights from multiple documents
- **Easy Configuration**: Web-based settings panel to add API keys

## System Requirements

- Python 3.9+
- Node.js 18+ (for frontend)
- 2GB RAM minimum
- CUDA support optional (for faster audio processing)

## Installation

### 1. Clone and Setup Backend

```bash
# Navigate to project directory
cd notebooklm-clone

# Create virtual environment
python -m venv .venv

# Activate virtual environment
# On macOS/Linux:
source .venv/bin/activate
# On Windows:
.venv\Scripts\activate

# Install Python dependencies
pip install fastapi uvicorn python-multipart pydantic python-dotenv PyPDF2 markdown anthropic openai google-generativeai groq openai-whisper librosa soundfile
```

### 2. Setup Frontend

The frontend is already set up with Next.js. Just install Node dependencies:

```bash
npm install
# or
pnpm install
```

### 3. Configure API Keys

You have two options:

**Option A: Configure through Web Interface**
1. Start the backend server (see below)
2. Start the frontend dev server
3. Go to http://localhost:3000
4. Click "Settings" tab
5. Add your API keys for the providers you want to use

**Option B: Add to .env file**
Edit `.env` in the project root:

```env
OPENAI_API_KEY=sk-...
ANTHROPIC_API_KEY=sk-ant-...
GROQ_API_KEY=gsk_...
GOOGLE_API_KEY=AIza...
```

## Running the Application

### Terminal 1: Start Backend Server

```bash
# Activate virtual environment first
source .venv/bin/activate  # macOS/Linux
# or
.venv\Scripts\activate     # Windows

# Run the backend
python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000 --reload
```

Or use the startup script:

```bash
bash run-backend.sh  # macOS/Linux
# or
.\run-backend.ps1   # Windows PowerShell
```

The backend will be available at: http://localhost:8000
API documentation at: http://localhost:8000/docs

### Terminal 2: Start Frontend Dev Server

```bash
npm run dev
# or
pnpm dev
```

The frontend will be available at: http://localhost:3000

## Usage

1. **Upload Documents**
   - Click or drag documents to the upload area
   - Supports: PDF, TXT, Markdown files

2. **Chat with Documents**
   - Select documents you want to analyze
   - Type your question
   - Choose AI provider and model
   - Get context-aware responses

3. **Summarize Documents**
   - Select documents
   - Click "Summarize" mode
   - Choose style (concise, detailed, or bullet-points)
   - Get instant summaries

4. **Analyze Multiple Documents**
   - Select 2+ documents
   - Click "Analyze" mode
   - Choose analysis type (comparison, synthesis, highlights)
   - Get deep insights

## API Documentation

The backend provides a REST API:

- `GET /health` - Health check
- `GET /api/settings` - Get current settings and available providers
- `POST /api/settings/update-keys` - Update API keys
- `GET /api/documents` - List all documents
- `POST /api/documents/upload` - Upload a document
- `DELETE /api/documents/{doc_id}` - Delete a document
- `POST /api/chat` - Chat with documents
- `POST /api/summarize` - Summarize documents
- `POST /api/analyze` - Analyze and compare documents

Full API docs at: http://localhost:8000/docs

## Getting API Keys

### OpenAI
1. Go to https://platform.openai.com/api-keys
2. Sign up or log in
3. Create a new API key
4. Copy and paste into settings

### Anthropic
1. Go to https://console.anthropic.com/
2. Sign up or log in
3. Create an API key
4. Copy and paste into settings

### Groq
1. Go to https://console.groq.com/
2. Sign up or log in
3. Create an API key
4. Copy and paste into settings

### Google Gemini
1. Go to https://aistudio.google.com/apikey
2. Sign in with Google
3. Create an API key
4. Copy and paste into settings

## Project Structure

```
├── backend/
│   ├── main.py              # FastAPI application
│   ├── config.py            # Configuration settings
│   ├── models.py            # Pydantic models
│   ├── services/
│   │   ├── ai_service.py    # AI provider abstraction
│   │   └── document_service.py  # Document management
│   └── data/                # Local data storage
├── app/
│   ├── page.tsx             # Main page component
│   ├── layout.tsx           # Root layout
│   └── globals.css          # Global styles
├── components/
│   ├── ChatInterface.tsx    # Chat component
│   ├── DocumentList.tsx     # Document manager
│   └── SettingsPanel.tsx    # Settings component
├── lib/
│   └── api-client.ts        # API client functions
└── public/                  # Static assets
```

## Troubleshooting

### Backend won't start
- Make sure Python 3.9+ is installed
- Check that virtual environment is activated
- Try: `pip install --upgrade pip setuptools`
- Check port 8000 isn't in use

### Frontend won't connect to backend
- Make sure backend is running on port 8000
- Check for CORS errors in browser console
- Verify firewall isn't blocking localhost:8000

### API key not working
- Double-check the key is correct
- Make sure it's for the right environment (live vs test)
- Check that the provider supports your model
- Some providers have rate limits - wait a bit and retry

### Documents won't upload
- Check file size (large PDFs may take time)
- Make sure file format is supported (PDF, TXT, MD)
- Check backend logs for detailed error messages

### Chat is slow
- Larger documents take longer to process
- LLM responses depend on provider and model
- Check your internet connection
- Some models are slower but more accurate

## Development

### Adding a New AI Provider

1. Update `backend/services/ai_service.py`:
   - Add `_init_<provider>()` method
   - Add `_chat_<provider>()` method
   - Update `get_available_providers()` return

2. Update `backend/config.py`:
   - Add provider API key setting

3. Update `components/SettingsPanel.tsx`:
   - Add input field for new provider key

4. Update `.env`:
   - Add new provider key variable

### Performance Tips

- Use smaller models (gpt-3.5-turbo, llama-3-8b) for faster responses
- Keep documents concise (under 10,000 words)
- Use summarize mode for long documents first
- Consider using faster providers like Groq

## Privacy & Data

- Documents are stored locally in `backend/data/documents/`
- API keys are stored only in memory during runtime
- No data is sent to external servers except to AI providers
- Delete documents when done to free up space

## License

This project is provided as-is for personal use.

## Support

For issues:
1. Check the troubleshooting section above
2. Review API provider documentation
3. Check backend logs for detailed errors
4. Ensure all dependencies are installed correctly

## Future Enhancements

- Audio transcription support
- Podcast/voice generation
- Advanced analytics
- Document export
- Collaborative features
- Cloud storage integration
- Custom AI model support
