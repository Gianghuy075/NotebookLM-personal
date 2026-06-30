'use client';

import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { chat, getSettings } from '@/lib/api-client';
import type { ChatMessage } from '@/lib/api-client';
import { MessageSquare, Send, Trash2, Bot, User, Sparkles, Cpu } from 'lucide-react';

interface ChatInterfaceProps {
  selectedDocs: string[];
  provider: string;
  model: string;
}

export default function ChatInterface({ selectedDocs = [], provider: initialProvider, model: initialModel }: ChatInterfaceProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [provider, setProvider] = useState(initialProvider || 'openai');
  const [model, setModel] = useState(initialModel || 'gpt-4o-mini');
  const [providers, setProviders] = useState<Record<string, any>>({});
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadSettings();
  }, []);

  // Đồng bộ lại provider/model nếu thằng cha thay đổi
  useEffect(() => {
    if (initialProvider) setProvider(initialProvider);
    if (initialModel) setModel(initialModel);
  }, [initialProvider, initialModel]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const loadSettings = async () => {
    try {
      const settings = await getSettings();
      setProviders(settings.providers);
      if (!initialProvider && Object.keys(settings.providers).length > 0) {
        const firstProvider = Object.keys(settings.providers)[0];
        setProvider(firstProvider);
        setModel(settings.providers[firstProvider].models[0]);
      }
    } catch (error) {
      console.error('Failed to load settings:', error);
    }
  };

  const handleSendMessage = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || loading) return;

    if (!selectedDocs.length) {
      alert('Vui lòng chọn ít nhất một tài liệu ở cột bên trái để trò chuyện.');
      return;
    }

    setLoading(true);
    const userMessage: ChatMessage = {
      role: 'user',
      content: input,
      timestamp: new Date().toISOString(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');

    try {
      // 🟢 TIÊM INSTRUCTION NGẦM: Ép AI xử lý dữ liệu và phản hồi hoàn toàn bằng tiếng Việt
      const targetedInput = `${input}\n\n[System Instruction: Trả lời hoàn toàn bằng tiếng Việt (Vietnamese), bất kể tài liệu gốc sử dụng ngôn ngữ nào]`;

      const response = await chat(targetedInput, selectedDocs, provider, model);

      const assistantMessage: ChatMessage = {
        role: 'assistant',
        content: response.response || 'Không có phản hồi từ AI Core.',
        timestamp: new Date().toISOString(),
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      const errorMessage: ChatMessage = {
        role: 'assistant',
        content: `Lỗi: ${error instanceof Error ? error.message : 'Đã xảy ra lỗi không xác định'}`,
        timestamp: new Date().toISOString(),
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="flex flex-col h-full w-full mx-auto rounded-2xl border border-white/10 dark:border-white/5 bg-gradient-to-b from-slate-900/90 to-slate-950/95 backdrop-blur-xl shadow-2xl text-slate-100 overflow-hidden relative group">

      {/* Hiệu ứng viền Neon mờ */}
      <div className="absolute -inset-px bg-gradient-to-r from-cyan-500/10 via-purple-500/10 to-emerald-500/10 rounded-2xl blur-sm opacity-70 group-hover:opacity-100 transition duration-1000 pointer-events-none" />

      {/* Header gọn gàng chứa Model Selector */}
      <div className="relative z-10 border-b border-white/10 bg-slate-950/40 p-3.5 backdrop-blur-md">
        <div className="flex items-center justify-between gap-4">

          {/* Nhãn hiệu phân khu Chat */}
          <div className="flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-cyan-500/10 to-blue-500/10 rounded-xl border border-cyan-500/20 text-cyan-400 font-medium text-xs tracking-wider uppercase select-none">
            <MessageSquare className="w-3.5 h-3.5" />
            <span>Trợ lý Chat</span>
          </div>

          {/* Bộ chọn Model & Provider */}
          {Object.keys(providers).length > 0 && (
            <div className="flex gap-2 items-center">
              <div className="flex items-center gap-1.5 bg-slate-900/60 border border-white/5 px-2 py-1 rounded-lg">
                <Cpu className="w-3 h-3 text-cyan-400" />
                <select
                  value={provider}
                  onChange={(e) => {
                    setProvider(e.target.value);
                    if (providers[e.target.value]) {
                      setModel(providers[e.target.value].models[0]);
                    }
                  }}
                  className="bg-transparent text-[11px] font-medium text-slate-300 focus:outline-none cursor-pointer pr-1"
                >
                  {Object.keys(providers).map(key => (
                    <option key={key} value={key} className="bg-slate-900 text-slate-200">
                      {key.toUpperCase()}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-1.5 bg-slate-900/60 border border-white/5 px-2 py-1 rounded-lg">
                <Sparkles className="w-3 h-3 text-purple-400" />
                <select
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  className="bg-transparent text-[11px] font-medium text-slate-300 focus:outline-none cursor-pointer pr-1"
                >
                  {providers[provider]?.models.map((m: string) => (
                    <option key={m} value={m} className="bg-slate-900 text-slate-200">
                      {m}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Dòng chảy lịch sử tin nhắn hội thoại */}
      <div className="relative z-10 flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar bg-gradient-to-b from-transparent to-slate-950/20">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center p-8 animate-pulse">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-cyan-500/20 to-purple-500/20 border border-cyan-500/30 flex items-center justify-center mb-3 shadow-inner">
              <MessageSquare className="w-6 h-6 text-cyan-400" />
            </div>
            <h3 className="text-base font-semibold tracking-wider bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">
              AI Chat Node Online
            </h3>
            <p className="text-xs text-slate-500 max-w-xs mt-1.5 leading-relaxed">
              Hệ thống đã sẵn sàng. Hãy chọn tài liệu ở bên trái và bắt đầu đặt câu hỏi tra cứu hội thoại.
            </p>
          </div>
        ) : (
          messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex gap-2.5 items-start animate-messageIn ${msg.role === 'user' ? 'justify-end' : 'justify-start'
                }`}
            >
              {msg.role !== 'user' && (
                <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-blue-600 to-cyan-500 flex items-center justify-center shadow-md shadow-cyan-500/10 shrink-0">
                  <Bot className="w-3.5 h-3.5 text-white" />
                </div>
              )}

              <div className="flex flex-col max-w-[85%] md:max-w-[75%]">
                <div
                  className={`px-3.5 py-2.5 rounded-2xl text-xs relative group/msg transition-all duration-200 ${msg.role === 'user'
                    ? 'bg-gradient-to-br from-blue-600 to-indigo-600 text-white rounded-tr-none shadow-md shadow-indigo-500/5'
                    : 'bg-white/[0.04] border border-white/10 text-slate-200 rounded-tl-none shadow-sm'
                    }`}
                >
                  <p className="whitespace-pre-wrap break-words leading-relaxed">{msg.content}</p>
                </div>
                <span className={`text-[9px] mt-1 text-slate-500 font-mono ${msg.role === 'user' ? 'text-right mr-1' : 'text-left ml-1'}`}>
                  {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>

              {msg.role === 'user' && (
                <div className="w-7 h-7 rounded-lg bg-slate-800 border border-white/10 flex items-center justify-center shrink-0">
                  <User className="w-3.5 h-3.5 text-slate-300" />
                </div>
              )}
            </div>
          ))
        )}

        {/* Hiệu ứng gõ chữ khi loading */}
        {loading && (
          <div className="flex gap-2.5 items-start animate-fadeIn">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-blue-600 to-cyan-500 flex items-center justify-center shrink-0">
              <Bot className="w-3.5 h-3.5 text-white" />
            </div>
            <div className="bg-white/[0.04] border border-white/10 px-3 py-2.5 rounded-2xl rounded-tl-none flex items-center gap-1 shadow-sm">
              <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-bounce [animation-delay:-0.3s]" />
              <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-bounce [animation-delay:-0.15s]" />
              <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-bounce" />
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Khu vực Ô nhập lệnh gửi tin */}
      <div className="relative z-10 border-t border-white/10 bg-slate-950/40 p-3 backdrop-blur-md">
        <form onSubmit={handleSendMessage} className="relative bg-slate-900/90 rounded-xl border border-white/10 focus-within:border-cyan-500/50 transition-colors p-2 shadow-inner">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Đặt câu hỏi về các tài liệu đã chọn (AI sẽ phản hồi bằng tiếng Việt)..."
            rows={2}
            disabled={loading}
            className="w-full bg-transparent px-3 py-1 text-xs text-slate-100 placeholder-slate-500 focus:outline-none resize-none custom-scrollbar leading-relaxed"
          />

          <div className="flex justify-between items-center mt-1.5 pt-1.5 border-t border-white/5 px-1.5">
            <div className="text-[10px] text-slate-500 hidden sm:inline font-sans">
              Nhấn <kbd className="bg-white/5 px-1 py-0.5 rounded text-slate-400">Enter</kbd> để gửi, <kbd className="bg-white/5 px-1 py-0.5 rounded text-slate-400">Shift + Enter</kbd> để xuống dòng
            </div>

            <div className="flex gap-1.5 ml-auto">
              <Button
                type="button"
                onClick={() => setMessages([])}
                variant="ghost"
                disabled={loading || messages.length === 0}
                className="h-7 w-7 p-0 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"
                title="Xóa cuộc hội thoại"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </Button>

              <Button
                type="submit"
                disabled={loading || !input.trim()}
                className="h-7 px-3.5 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white rounded-lg flex items-center gap-1.5 font-semibold shadow-md transition-all duration-300 disabled:opacity-40 disabled:pointer-events-none"
              >
                <span className="text-[11px]">Gửi</span>
                <Send className="w-3 h-3" />
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}