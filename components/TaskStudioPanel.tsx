'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { summarize, analyze } from '@/lib/api-client';
import { FileText, BarChart2, Sparkles, Loader2, Copy, Check, CornerDownLeft } from 'lucide-react';

interface TaskStudioProps {
    selectedDocs: string[];
    provider: string;
    model: string;
}

export default function TaskStudioPanel({ selectedDocs, provider, model }: TaskStudioProps) {
    const [activeDialog, setActiveDialog] = useState<'summarize' | 'analyze' | null>(null);
    const [promptInput, setPromptInput] = useState('');
    const [analysisType, setAnalysisType] = useState('comparison');
    const [loading, setLoading] = useState(false);
    const [generatedResult, setGeneratedResult] = useState<string | null>(null);
    const [copied, setCopied] = useState(false);

    const handleExecuteTask = async () => {
        // KHÓA LOGIC: Nếu đang trong tiến trình xử lý request trước, chặn click tiếp theo ngay lập tức
        if (loading || !activeDialog) return;

        if (!selectedDocs.length) {
            alert('Vui lòng chọn ít nhất một tài liệu ở cột bên trái để khởi tạo tác vụ.');
            return;
        }

        setLoading(true);
        setGeneratedResult(null);

        try {
            let res;
            if (activeDialog === 'summarize') {
                // 🟢 ÉP TIẾNG VIỆT CHO TÓM TẮT: Tiêm prompt chỉ thị xuất văn bản tiếng Việt
                const inputStyle = promptInput.trim() || 'concise';
                const targetedPrompt = `${inputStyle}\n\n[System Instruction: Luôn luôn tóm tắt và phản hồi hoàn toàn bằng tiếng Việt]`;

                res = await summarize(selectedDocs, targetedPrompt);
                setGeneratedResult(res.summary || res.response || 'Không có kết quả tóm tắt trả về.');
            } else if (activeDialog === 'analyze') {
                // 🟢 ÉP TIẾNG VIỆT CHO PHÂN TÍCH: Tiêm prompt chỉ thị phân tích bằng tiếng Việt
                const targetedPrompt = `${promptInput}\n\n[System Instruction: Luôn luôn phân tích, đối chiếu dữ liệu và phản hồi hoàn toàn bằng tiếng Việt]`;

                res = await analyze(selectedDocs, targetedPrompt, analysisType);
                setGeneratedResult(res.analysis || res.response || 'Không có kết quả phân tích trả về.');
            }
            setActiveDialog(null); // Đóng cấu hình sau khi hoàn thành tác vụ
            setPromptInput('');
        } catch (err) {
            setGeneratedResult(`Lỗi thực thi: ${err instanceof Error ? err.message : 'Lỗi hệ thống lõi không xác định'}`);
        } finally {
            setLoading(false); // Giải phóng tiến trình
        }
    };

    const handleCopy = () => {
        if (!generatedResult) return;
        navigator.clipboard.writeText(generatedResult);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="h-full flex flex-col space-y-4 relative">
            {/* Header Phân Khu */}
            <div className="shrink-0 pb-2 border-b border-white/5">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-purple-400 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" /> Task Intelligence Studio
                </h3>
                <p className="text-[11px] text-slate-400 mt-0.5">Sinh tài liệu tóm tắt và phân tích chuyên sâu một chạm.</p>
            </div>

            {/* Grid Nút Bấm Khởi Tạo */}
            <div className="grid grid-cols-2 gap-3 shrink-0">
                <button
                    onClick={() => !loading && setActiveDialog('summarize')}
                    disabled={loading}
                    className="flex flex-col items-center justify-center p-4 rounded-xl border border-white/5 bg-slate-900/40 hover:bg-slate-900/80 hover:border-cyan-500/30 transition text-center group disabled:opacity-40 disabled:pointer-events-none"
                >
                    <FileText className="w-5 h-5 text-cyan-400 mb-2 group-hover:scale-110 transition-transform" />
                    <span className="text-xs font-semibold text-slate-200">Khởi tạo Tóm tắt</span>
                    <span className="text-[10px] text-slate-500 mt-1">Trích xuất nội dung cốt lõi</span>
                </button>

                <button
                    onClick={() => !loading && setActiveDialog('analyze')}
                    disabled={loading}
                    className="flex flex-col items-center justify-center p-4 rounded-xl border border-white/5 bg-slate-900/40 hover:bg-slate-900/80 hover:border-purple-500/30 transition text-center group disabled:opacity-40 disabled:pointer-events-none"
                >
                    <BarChart2 className="w-5 h-5 text-purple-400 mb-2 group-hover:scale-110 transition-transform" />
                    <span className="text-xs font-semibold text-slate-200">Phân tích Sâu</span>
                    <span className="text-[10px] text-slate-500 mt-1">So sánh & tổng hợp dữ liệu</span>
                </button>
            </div>

            {/* Vùng Hiển Thị Báo Cáo Tĩnh */}
            <div className="flex-1 min-h-0 bg-slate-900/30 border border-white/5 rounded-xl p-4 overflow-y-auto custom-scrollbar relative">
                {loading ? (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/40 backdrop-blur-sm gap-2 z-10">
                        <Loader2 className="w-6 h-6 animate-spin text-cyan-400" />
                        <p className="text-xs font-mono text-slate-400">Hệ thống AI đang biên soạn báo cáo bằng Tiếng Việt...</p>
                    </div>
                ) : generatedResult ? (
                    <div className="space-y-3 animate-fadeIn">
                        <div className="flex justify-between items-center pb-2 border-b border-white/5">
                            <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/10">
                                Báo cáo đã khởi tạo
                            </span>
                            <button
                                onClick={handleCopy}
                                className="text-slate-400 hover:text-white p-1 rounded hover:bg-white/5 transition flex items-center gap-1 text-[11px]"
                            >
                                {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                                {copied ? 'Đã sao chép' : 'Sao chép'}
                            </button>
                        </div>
                        <div className="text-xs text-slate-300 leading-relaxed whitespace-pre-wrap break-words">
                            {generatedResult}
                        </div>
                    </div>
                ) : (
                    <div className="h-full flex flex-col items-center justify-center text-center p-4">
                        <p className="text-xs text-slate-500">Chưa có báo cáo nào được khởi tạo.</p>
                        <p className="text-[10px] text-slate-600 mt-1">Chọn một tác vụ phía trên để biên soạn dữ liệu bằng tiếng Việt.</p>
                    </div>
                )}
            </div>

            {/* DIALOG POPUP CẤU HÌNH CONFIG */}
            {activeDialog && (
                <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-fadeIn">
                    <div className="w-full max-w-sm bg-slate-900 border border-white/10 rounded-xl p-4 shadow-2xl space-y-4">
                        <div className="flex justify-between items-center pb-2 border-b border-white/5">
                            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200 flex items-center gap-1.5">
                                {activeDialog === 'summarize' ? <FileText className="w-3.5 h-3.5 text-cyan-400" /> : <BarChart2 className="w-3.5 h-3.5 text-purple-400" />}
                                Cấu hình tác vụ {activeDialog === 'summarize' ? 'Tóm tắt' : 'Phân tích'}
                            </h4>
                            <button
                                onClick={() => !loading && setActiveDialog(null)}
                                disabled={loading}
                                className="text-slate-400 hover:text-white text-xs disabled:opacity-20"
                            >
                                ✕
                            </button>
                        </div>

                        {activeDialog === 'analyze' && (
                            <div className="space-y-1">
                                <label className="text-[11px] text-slate-400 font-medium">Phương pháp phân tích:</label>
                                <select
                                    value={analysisType}
                                    onChange={(e) => setAnalysisType(e.target.value)}
                                    disabled={loading}
                                    className="w-full px-2 py-1.5 text-xs rounded-lg border border-white/10 bg-slate-950 text-slate-200 focus:outline-none disabled:opacity-50"
                                >
                                    <option value="comparison">Comparison (So sánh đối chiếu)</option>
                                    <option value="synthesis">Synthesis (Tổng hợp hợp nhất)</option>
                                    <option value="highlights">Highlights (Điểm nhấn quan trọng)</option>
                                </select>
                            </div>
                        )}

                        <div className="space-y-1">
                            <label className="text-[11px] text-slate-400 font-medium">Chỉ dẫn tùy chỉnh (Prompt):</label>
                            <textarea
                                value={promptInput}
                                onChange={(e) => setPromptInput(e.target.value)}
                                disabled={loading}
                                placeholder={activeDialog === 'summarize' ? 'Ví dụ: tóm tắt ngắn gọn dưới dạng bullet-points...' : 'Nhập câu hỏi phân tích cụ thể cho tài liệu...'}
                                rows={3}
                                className="w-full bg-slate-950 border border-white/10 rounded-lg p-2 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-cyan-500/50 resize-none disabled:opacity-50"
                            />
                        </div>

                        {/* Các nút bấm hành động kèm thuộc tính khóa cứng click */}
                        <div className="flex gap-2 pt-2">
                            <Button
                                variant="ghost"
                                onClick={() => !loading && setActiveDialog(null)}
                                disabled={loading}
                                className="flex-1 text-xs h-8 text-slate-400 hover:text-white disabled:opacity-30"
                            >
                                Hủy bỏ
                            </Button>
                            <Button
                                onClick={handleExecuteTask}
                                disabled={loading}
                                className="flex-1 text-xs h-8 bg-gradient-to-r from-cyan-600 to-blue-600 text-white font-medium shadow-md disabled:opacity-50 disabled:pointer-events-none"
                            >
                                {loading ? (
                                    <>
                                        <Loader2 className="w-3 h-3 animate-spin mr-1.5" />
                                        Đang khởi tạo...
                                    </>
                                ) : (
                                    <>
                                        Thực thi tác vụ <CornerDownLeft className="w-3 h-3 ml-1" />
                                    </>
                                )}
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}