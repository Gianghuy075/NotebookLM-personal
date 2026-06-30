'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import SettingsPanel from '@/components/SettingsPanel';
import DocumentList from '@/components/DocumentList';
import ChatInterface from '@/components/ChatInterface';
import TaskStudioPanel from '@/components/TaskStudioPanel';
import { checkHealth } from '@/lib/api-client';
import { Settings, LayoutDashboard, X } from 'lucide-react';

export default function Page() {
  const [showSettings, setShowSettings] = useState(false); // Quản lý đóng/mở trang cấu hình riêng biệt
  const [backendConnected, setBackendConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Định nghĩa dữ liệu bối cảnh đồng bộ giữa 3 cột
  const [selectedDocs, setSelectedDocs] = useState<string[]>([]);
  const [selectedSessions, setSelectedSessions] = useState<string[]>([]);
  const [provider, setProvider] = useState('openai');
  const [model, setModel] = useState('gpt-4o-mini');

  useEffect(() => {
    const checkBackend = async () => {
      const health = await checkHealth();
      if (health && health.status === 'healthy') {
        setBackendConnected(true);
        setError(null);
      } else {
        setBackendConnected(false);
        setError(
          'Backend server not running. Please start the Python backend with: python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000'
        );
      }
    };

    checkBackend();
    const interval = setInterval(checkBackend, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="h-screen flex flex-col bg-[#0b0f19] text-slate-100 overflow-hidden font-sans relative">

      {/* Header tối giản cao cấp */}
      <header className="border-b border-white/10 bg-slate-950/40 backdrop-blur-md shrink-0 relative z-50">
        <div className="w-full flex items-center justify-between px-6 py-3">

          {/* Cụm trái: Logo */}
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-cyan-500 to-blue-600 text-white font-bold shadow-md shadow-cyan-500/10">
              <LayoutDashboard className="w-4.5 h-4.5" />
            </div>
            <div>
              <h1 className="text-sm font-bold tracking-wide bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent">
                NotebookLM Studio Custom AI
              </h1>
              <p className="text-[10px] text-slate-400">Nền tảng trí tuệ tài liệu thông minh</p>
            </div>
          </div>

          {/* Cụm phải: Trạng thái Core Engine + Duy nhất 1 Nút bấm Cấu hình dạng Icon */}
          <div className="flex items-center gap-4">
            {/* Trạng thái Core */}
            <div className="text-xs font-medium">
              {backendConnected ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shadow-sm">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                  Core Active
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/10 text-rose-400 border border-rose-500/20">
                  <span className="h-1.5 w-1.5 rounded-full bg-rose-500"></span>
                  Core Offline
                </span>
              )}
            </div>

            {/* 🟢 Nút Cấu hình Hệ thống (Click mở, Click lại đóng) */}
            <button
              onClick={() => setShowSettings(!showSettings)}
              className={`p-2 rounded-xl border transition-all ${showSettings
                ? 'bg-purple-500/20 border-purple-500/40 text-purple-400'
                : 'bg-slate-900 border-white/5 text-slate-400 hover:text-slate-200 hover:border-white/10'
                }`}
              title={showSettings ? "Quay lại không gian làm việc" : "Cấu hình hệ thống"}
            >
              <Settings className={`w-4 h-4 ${showSettings ? 'animate-spin [animation-duration:10s]' : ''}`} />
            </button>
          </div>

        </div>
      </header>

      {/* Error Alert */}
      {error && (
        <div className="bg-rose-500/10 border-b border-rose-500/20 px-6 py-2 shrink-0 relative z-40">
          <p className="text-[11px] font-mono text-rose-400">{error}</p>
        </div>
      )}

      {/* Main Workspace Hub */}
      <main className="flex-1 w-full p-4 md:p-5 overflow-hidden relative z-10">
        {!backendConnected ? (
          <div className="h-full flex items-center justify-center">
            <div className="rounded-2xl border border-white/10 bg-slate-950/40 p-8 text-center max-w-xl backdrop-blur-md shadow-xl">
              <h2 className="mb-3 text-xl font-bold text-slate-200">Server của hệ thống chưa được bật</h2>
              <p className="mb-5 text-sm text-slate-400 leading-relaxed">
                Để bật không gian làm việc AI thông minh này, bạn cần khởi động đơn vị xử lý lõi Python cục bộ.
              </p>
              <div className="rounded-xl bg-slate-900 border border-white/5 p-4 text-left">
                <p className="font-mono text-xs text-cyan-400 leading-6">
                  <span className="text-slate-500"># Mở Terminal & kích hoạt môi trường</span><br />
                  cd /path/to/project && source .venv/bin/activate<br />
                  <span className="text-slate-500"># Khởi động server</span><br />
                  python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="h-full w-full relative">

            {/* 1. KHÔNG GIAN LÀM VIỆC CHÍNH (Luôn luôn bật mặc định) */}
            <div className="grid h-full gap-4 lg:grid-cols-5 items-stretch overflow-hidden">
              {/* Cột 1: Nguồn tài liệu */}
              <div className="lg:col-span-1 rounded-2xl border border-white/5 bg-slate-950/20 overflow-y-auto custom-scrollbar">
                <DocumentList
                  onDocumentSelect={(ids) => setSelectedDocs(ids)}
                  selectedDocs={selectedDocs}
                  onSessionSelect={(ids) => setSelectedSessions(ids)}
                  selectedSessions={selectedSessions}
                />
              </div>

              {/* Cột 2: Khung Chat */}
              <div className="lg:col-span-2 h-full flex flex-col justify-stretch">
                <ChatInterface
                  selectedDocs={selectedDocs}
                  selectedSessions={selectedSessions}
                  provider={provider}
                  model={model}
                />
              </div>

              {/* Cột 3: Studio Tác vụ */}
              <div className="lg:col-span-2 h-full rounded-2xl border border-white/5 bg-slate-950/40 p-4 flex flex-col overflow-hidden relative">
                <TaskStudioPanel
                  selectedDocs={selectedDocs}
                  selectedSessions={selectedSessions}
                  provider={provider}
                  model={model}
                />
              </div>
            </div>

            {/* 🟢 2. LAYER CÀI ĐẶT HỆ THỐNG (Overlay mờ nảy lên khi kích hoạt nút bánh răng) */}
            {showSettings && (
              <div className="absolute inset-0 bg-[#0b0f19]/80 backdrop-blur-md z-40 rounded-2xl border border-white/5 p-6 md:p-8 overflow-y-auto custom-scrollbar flex flex-col animate-fadeIn">
                {/* Nút đóng góc phải panel cài đặt */}
                <div className="flex justify-end mb-2 shrink-0">
                  <button
                    onClick={() => setShowSettings(false)}
                    className="flex items-center gap-1 px-3 py-1.5 text-xs text-slate-400 hover:text-white bg-slate-900 border border-white/5 rounded-xl transition"
                  >
                    <X className="w-3.5 h-3.5 text-rose-400" /> Close Config
                  </button>
                </div>
                {/* Gọi Settings Panel */}
                <div className="flex-1">
                  <SettingsPanel />
                </div>
              </div>
            )}

          </div>
        )}
      </main>
    </div>
  );
}