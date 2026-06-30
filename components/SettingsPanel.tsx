'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { updateAPIKeys, getSettings } from '@/lib/api-client';
import { KeyRound, Cpu, CheckCircle2, AlertTriangle, HelpCircle, Save, Loader2 } from 'lucide-react';

export default function SettingsPanel() {
  const [keys, setKeys] = useState({
    openai: '',
    anthropic: '',
    groq: '',
    google: '',
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [providers, setProviders] = useState<Record<string, any>>({});

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const settings = await getSettings();
      setProviders(settings.providers);
    } catch (error) {
      console.error('Failed to load settings:', error);
    }
  };

  const handleSave = async () => {
    setLoading(true);
    setMessage('');
    try {
      await updateAPIKeys({
        openai_key: keys.openai,
        anthropic_key: keys.anthropic,
        groq_key: keys.groq,
        google_key: keys.google,
      });
      setMessage('success|API keys updated successfully!');
      setKeys({ openai: '', anthropic: '', groq: '', google: '' });
      await loadSettings();
      setTimeout(() => setMessage(''), 4000);
    } catch (error) {
      setMessage('error|Failed to update API keys: ' + (error instanceof Error ? error.message : 'Unknown error'));
    } finally {
      setLoading(false);
    }
  };

  const formFields = [
    { id: 'openai', label: 'OpenAI API Key', placeholder: 'sk-proj-...', link: 'https://platform.openai.com/api-keys' },
    { id: 'anthropic', label: 'Anthropic API Key', placeholder: 'sk-ant-...', link: 'https://console.anthropic.com/' },
    { id: 'groq', label: 'Groq API Key', placeholder: 'gsk_...', link: 'https://console.groq.com/' },
    { id: 'google', label: 'Google Gemini API Key', placeholder: 'AIzaSy...', link: 'https://aistudio.google.com/apikey' },
  ];

  return (
    // Xóa bỏ max-w-4xl mx-auto, thay bằng w-full h-full để khớp với khung cha
    <div className="w-full space-y-5 animate-fadeIn">
      {/* Title */}
      <div>
        <h2 className="text-base font-bold tracking-wider text-slate-100 flex items-center gap-2">
          <KeyRound className="w-4 h-4 text-cyan-400" />
          SYSTEM CONFIGURATION
        </h2>
        <p className="text-[11px] text-slate-400 mt-0.5">
          Configure AI architecture provider API endpoints to unlock data intelligence capabilities.
        </p>
      </div>

      {/* Active Providers - Chuyển sang 4 cột dẹt trải đều màn hình */}
      {Object.keys(providers).length > 0 && (
        <div className="rounded-xl border border-white/5 bg-slate-950/40 p-4 backdrop-blur-md">
          <h3 className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-3 flex items-center gap-1.5">
            <Cpu className="w-3.5 h-3.5 text-purple-400" />
            Core Models Status
          </h3>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {Object.entries(providers).map(([provider, config]: [string, any]) => (
              <div key={provider} className="flex items-center justify-between p-3 rounded-xl bg-slate-900/40 border border-white/5 hover:border-cyan-500/10 transition group">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="relative flex h-1.5 w-1.5 shrink-0">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-bold uppercase tracking-wide text-slate-200 group-hover:text-white transition-colors truncate">{provider}</p>
                    <p className="text-[10px] text-slate-400 truncate">{config.models.length} architectures</p>
                  </div>
                </div>
                <span className="text-[9px] font-mono font-bold bg-cyan-500/10 text-cyan-400 px-1.5 py-0.5 rounded border border-cyan-500/10 shrink-0">
                  ONLINE
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Main Form Box - Chuyển sang grid 2x2 gọn gàng */}
      <div className="rounded-xl border border-white/5 bg-slate-950/40 p-5 backdrop-blur-md space-y-4 relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-cyan-500/20 to-transparent" />

        <h3 className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">Inject Encryption Keys</h3>

        {/* Tăng Grid lên 2 cột diện rộng, tối ưu chiều cao */}
        <div className="grid gap-4 sm:grid-cols-2">
          {formFields.map((field) => (
            <div key={field.id} className="space-y-1">
              <div className="flex justify-between items-center px-0.5">
                <label className="text-xs font-medium text-slate-300">{field.label}</label>
                <a
                  href={field.link}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[10px] text-slate-500 hover:text-cyan-400 transition-colors inline-flex items-center gap-0.5"
                >
                  <HelpCircle className="w-2.5 h-2.5" /> Endpoint URL
                </a>
              </div>
              <input
                type="password"
                placeholder={field.placeholder}
                value={keys[field.id as keyof typeof keys]}
                onChange={(e) => setKeys({ ...keys, [field.id]: e.target.value })}
                className="w-full px-3 py-1.5 text-xs font-mono rounded-lg border border-white/10 bg-slate-900/80 text-slate-200 placeholder-slate-600 focus:outline-none focus:border-cyan-500/40 focus:ring-2 focus:ring-cyan-500/5 transition duration-150"
              />
            </div>
          ))}
        </div>

        {/* Dynamic Alerts */}
        {message && (
          <div className={`p-2.5 rounded-lg text-xs flex items-center gap-2 border animate-fadeIn ${message.startsWith('success')
            ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
            : 'bg-rose-500/10 border-rose-500/20 text-rose-400'
            }`}>
            {message.startsWith('success') ? (
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
            )}
            <span>{message.split('|')[1]}</span>
          </div>
        )}

        {/* Action Button */}
        <Button
          onClick={handleSave}
          disabled={loading || !Object.values(keys).some(k => k)}
          className="w-full h-9 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 shadow-md shadow-cyan-500/5 transition-all active:scale-[0.99] disabled:opacity-30 disabled:pointer-events-none"
        >
          {loading ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Committing changes...</span>
            </>
          ) : (
            <>
              <Save className="w-3.5 h-3.5" />
              <span>Save System Credentials</span>
            </>
          )}
        </Button>
      </div>

      {/* Manual Guide - Dàn phẳng hàng ngang thành flex/grid để tiết kiệm không gian đứng */}
      <div className="rounded-xl border border-white/5 bg-slate-900/10 p-4">
        <h3 className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-2">Deployment Procedure</h3>
        <div className="grid gap-3 sm:grid-cols-3 text-[11px] text-slate-400 leading-relaxed">
          <div className="flex gap-2">
            <span className="text-cyan-400 font-mono font-bold">01.</span>
            <span>Khởi tạo / Lựa chọn dịch vụ mô hình (AI Provider) khả dụng bên trên.</span>
          </div>
          <div className="flex gap-2">
            <span className="text-cyan-400 font-mono font-bold">02.</span>
            <span>Truy cập đường dẫn chỉ định (Endpoint URL) lấy mã khóa bảo mật tương ứng.</span>
          </div>
          <div className="flex gap-2">
            <span className="text-cyan-400 font-mono font-bold">03.</span>
            <span>Inject token mã hóa vào form, nhấn lưu để đồng bộ trực tiếp hệ thống.</span>
          </div>
        </div>
      </div>
    </div>
  );
}