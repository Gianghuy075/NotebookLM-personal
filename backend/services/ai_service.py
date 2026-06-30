"""AI Service - Unified interface for multiple AI providers"""
from typing import Optional
from backend.config import settings

class AIService:
    """Manages interactions with multiple AI providers"""
    
    def __init__(self):
        self.providers = {
            "openai": self._init_openai,
            "anthropic": self._init_anthropic,
            "groq": self._init_groq,
            "google": self._init_google,
        }
        self.clients = {}
        self._initialize_clients()
    
    def _initialize_clients(self):
        """Initialize clients for all configured providers"""
        if settings.openai_api_key:
            self.clients["openai"] = self._init_openai()
        if settings.anthropic_api_key:
            self.clients["anthropic"] = self._init_anthropic()
        if settings.groq_api_key:
            self.clients["groq"] = self._init_groq()
        if settings.google_api_key:
            self.clients["google"] = self._init_google()
    
    def _init_openai(self):
        """Initialize OpenAI client"""
        try:
            from openai import OpenAI
            return OpenAI(api_key=settings.openai_api_key)
        except Exception as e:
            print(f"Failed to initialize OpenAI: {e}")
            return None
    
    def _init_anthropic(self):
        """Initialize Anthropic client"""
        try:
            import anthropic
            return anthropic.Anthropic(api_key=settings.anthropic_api_key)
        except Exception as e:
            print(f"Failed to initialize Anthropic: {e}")
            return None
    
    def _init_groq(self):
        """Initialize Groq client"""
        try:
            from groq import Groq
            return Groq(api_key=settings.groq_api_key)
        except Exception as e:
            print(f"Failed to initialize Groq: {e}")
            return None
    
    def _init_google(self):
        """Initialize Google Generative AI client"""
        try:
            import google.generativeai as genai
            genai.configure(api_key=settings.google_api_key)
            return genai
        except Exception as e:
            print(f"Failed to initialize Google Generative AI: {e}")
            return None
    
    async def chat(
        self,
        message: str,
        context: str = "",
        provider: str = "openai",
        model: str = "gpt-4o-mini"
    ) -> Optional[str]:
        """Send a chat message and get response"""
        
        if provider not in self.clients or not self.clients[provider]:
            raise ValueError(f"Provider '{provider}' not configured or unavailable")
        
        system_prompt = "You are a helpful AI assistant. You help users understand and analyze documents."
        
        if context:
            system_prompt += f"\n\nContext from documents:\n{context}"
        
        try:
            if provider == "openai":
                return await self._chat_openai(message, system_prompt, model)
            elif provider == "anthropic":
                return await self._chat_anthropic(message, system_prompt, model)
            elif provider == "groq":
                return await self._chat_groq(message, system_prompt, model)
            elif provider == "google":
                return await self._chat_google(message, system_prompt, model)
        except Exception as e:
            raise Exception(f"Error calling {provider}: {str(e)}")
    
    async def _chat_openai(self, message: str, system_prompt: str, model: str) -> str:
        """Chat with OpenAI"""
        client = self.clients["openai"]
        response = client.chat.completions.create(
            model=model,
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": message}
            ],
            temperature=0.7,
            max_tokens=2000
        )
        return response.choices[0].message.content
    
    async def _chat_anthropic(self, message: str, system_prompt: str, model: str) -> str:
        """Chat with Anthropic Claude"""
        client = self.clients["anthropic"]
        response = client.messages.create(
            model=model or "claude-3-5-sonnet-20241022",
            max_tokens=2000,
            system=system_prompt,
            messages=[
                {"role": "user", "content": message}
            ]
        )
        return response.content[0].text
    
    async def _chat_groq(self, message: str, system_prompt: str, model: str) -> str:
        """Chat with Groq"""
        client = self.clients["groq"]
        response = client.chat.completions.create(
            model=model or "mixtral-8x7b-32768",
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": message}
            ],
            temperature=0.7,
            max_tokens=2000
        )
        return response.choices[0].message.content
    
    async def _chat_google(self, message: str, system_prompt: str, model: str) -> str:
        """Chat with Google Generative AI"""
        client = self.clients["google"]
        genai_model = client.GenerativeModel(
            model_name=model or "gemini-1.5-flash",
            system_instruction=system_prompt
        )
        response = genai_model.generate_content(message)
        return response.text
    
    def get_available_providers(self) -> dict:
        """Get list of available providers and their models"""
        available = {}
        
        if "openai" in self.clients and self.clients["openai"]:
            available["openai"] = {
                "models": ["gpt-4o-mini", "gpt-4o", "gpt-4-turbo", "gpt-3.5-turbo"],
                "available": True
            }
        
        if "anthropic" in self.clients and self.clients["anthropic"]:
            available["anthropic"] = {
                "models": ["claude-3-5-sonnet-20241022", "claude-3-opus-20240229", "claude-3-haiku-20240307"],
                "available": True
            }
        
        if "groq" in self.clients and self.clients["groq"]:
            available["groq"] = {
                "models": ["mixtral-8x7b-32768", "llama-3-70b-versatile", "llama-3-8b-instant"],
                "available": True
            }
        
        if "google" in self.clients and self.clients["google"]:
            available["google"] = {
                "models": ["gemini-1.5-flash", "gemini-1.5-pro", "gemini-pro"],
                "available": True
            }
        
        return available

# Global instance
ai_service = AIService()
