'use client';

import { useState, useEffect } from 'react';
import { listDocuments, uploadDocument, deleteDocument } from '@/lib/api-client';
import type { Document } from '@/lib/api-client';
import { UploadCloud, FileText, Trash2, Loader2, AlertCircle, History, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface DocumentListProps {
  onDocumentSelect?: (docIds: string[]) => void;
  selectedDocs?: string[];
  onSessionSelect?: (sessionIds: string[]) => void;
  selectedSessions?: string[];
}

const MOCK_SESSIONS = [
  { id: 'sess-01', title: 'Hội thoại về thông số SEHO Plus', date: '30/06', preview: 'Hỏi về module cảnh báo lũ...' },
  { id: 'sess-02', title: 'Phân tích sổ tay kỹ thuật HNT', date: '29/06', preview: 'Đối chiếu quy trình vận hành hồ chứa...' },
];

export default function DocumentList({
  onDocumentSelect,
  selectedDocs = [],
  onSessionSelect,
  selectedSessions = []
}: DocumentListProps) {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  // State quản lý Custom Dialog Xóa
  const [deleteModal, setDeleteModal] = useState<{ isOpen: boolean; docId: string; docName: string }>({
    isOpen: false,
    docId: '',
    docName: '',
  });

  const [selectedDocsSet, setSelectedDocsSet] = useState<Set<string>>(new Set(selectedDocs));
  const [selectedSessSet, setSelectedSessSet] = useState<Set<string>>(new Set(selectedSessions));

  useEffect(() => {
    loadDocuments();
  }, []);

  const loadDocuments = async () => {
    setLoading(true);
    try {
      const data = await listDocuments();
      setDocuments(data.documents || []);
      setError('');
    } catch (err) {
      setError('Không thể nạp danh sách tài liệu từ hệ thống.');
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      await uploadDocument(file);
      await loadDocuments();
      setError('');
    } catch (err) {
      setError('Tải lên thất bại. Định dạng file không hỗ trợ.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  // Mở hộp thoại cảnh báo tùy chỉnh thay vì gọi confirm()
  const triggerDeleteAlert = (docId: string, docName: string) => {
    setDeleteModal({ isOpen: true, docId, docName });
  };

  const handleConfirmDelete = async () => {
    const { docId } = deleteModal;
    if (!docId) return;

    try {
      await deleteDocument(docId);
      await loadDocuments();

      setSelectedDocsSet(prev => {
        const updated = new Set(prev);
        if (updated.has(docId)) {
          updated.delete(docId);
          if (onDocumentSelect) onDocumentSelect(Array.from(updated));
        }
        return updated;
      });
      setError('');
    } catch (err) {
      setError('Lỗi không thể xóa tài liệu mục tiêu.');
    } finally {
      // Đóng modal sau khi xử lý xong
      setDeleteModal({ isOpen: false, docId: '', docName: '' });
    }
  };

  const handleDocSelectChange = (docId: string) => {
    setSelectedDocsSet(prev => {
      const updated = new Set(prev);
      if (updated.has(docId)) {
        updated.delete(docId);
      } else {
        updated.add(docId);
      }
      if (onDocumentSelect) {
        onDocumentSelect(Array.from(updated));
      }
      return updated;
    });
  };

  const handleSessSelectChange = (sessId: string) => {
    setSelectedSessSet(prev => {
      const updated = new Set(prev);
      if (updated.has(sessId)) {
        updated.delete(sessId);
      } else {
        updated.add(sessId);
      }
      if (onSessionSelect) {
        onSessionSelect(Array.from(updated));
      }
      return updated;
    });
  };

  return (
    <div className="p-3 flex flex-col h-full space-y-4 bg-slate-950/40 backdrop-blur-md rounded-2xl border border-white/5 overflow-hidden relative">

      {/* ─── PHÂN KHU TRÊN: QUẢN LÝ TÀI LIỆU ─── */}
      <div className="flex-1 flex flex-col min-h-0 space-y-2 pb-2 border-b border-white/5">
        <div className="flex justify-between items-end shrink-0 px-1">
          <h2 className="font-semibold text-xs tracking-wider text-cyan-400 uppercase flex items-center gap-1.5">
            <FileText className="w-3.5 h-3.5" /> Nguồn tài liệu ({documents.length})
          </h2>
        </div>

        {/* Upload Component */}
        <div className="relative group/upload rounded-xl border border-dashed border-white/10 bg-slate-900/20 p-2.5 text-center hover:bg-slate-900/40 hover:border-cyan-500/40 transition-all duration-300 shrink-0">
          <input
            type="file"
            onChange={handleUpload}
            disabled={uploading}
            accept=".pdf,.txt,.md"
            className="absolute inset-0 cursor-pointer opacity-0 z-10"
          />
          <div className="flex flex-col items-center justify-center pointer-events-none">
            {uploading ? (
              <Loader2 className="w-4 h-4 text-cyan-400 animate-spin mb-1" />
            ) : (
              <UploadCloud className="w-4 h-4 text-slate-400 group-hover/upload:text-cyan-400 transition-colors mb-1" />
            )}
            <p className="text-[11px] text-slate-300">Tải tệp tin (.pdf, .txt, .md)</p>
          </div>
        </div>

        {error && (
          <div className="rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 p-2 text-[10px] flex items-center gap-1.5 shrink-0 animate-fadeIn">
            <AlertCircle className="w-3 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Danh sách tài liệu */}
        <div className="flex-1 overflow-y-auto custom-scrollbar pr-1 space-y-1.5">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-6 text-slate-500 gap-1.5">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-slate-400" />
              <p className="text-[10px] font-mono">Đang nạp tài liệu...</p>
            </div>
          ) : documents.length === 0 ? (
            <div className="text-center py-6 border border-white/[0.01] bg-slate-900/10 rounded-xl">
              <p className="text-[11px] text-slate-500">Chưa tải lên file nào</p>
            </div>
          ) : (
            documents.map(doc => {
              const isPdf = doc.filename.toLowerCase().endsWith('.pdf');
              return (
                <div
                  key={doc.id}
                  className={`relative flex flex-col p-2.5 rounded-xl border transition-all group/doc ${selectedDocsSet.has(doc.id)
                    ? 'bg-slate-900/80 border-cyan-500/30 shadow-md shadow-cyan-500/5'
                    : 'bg-slate-900/40 border-white/5 hover:bg-slate-900/60 hover:border-white/10'
                    }`}
                >
                  <div className="flex items-start gap-2 min-w-0">
                    <div className="flex items-center h-4.5">
                      <input
                        type="checkbox"
                        checked={selectedDocsSet.has(doc.id)}
                        onChange={() => handleDocSelectChange(doc.id)}
                        className="h-3 w-3 rounded border-white/20 bg-slate-950 text-cyan-500 focus:ring-cyan-500/30 focus:ring-offset-slate-950 cursor-pointer"
                      />
                    </div>

                    <div className="flex-1 min-w-0 cursor-pointer" onClick={() => handleDocSelectChange(doc.id)}>
                      <span className="font-medium text-[11px] text-slate-200 group-hover/doc:text-white transition-colors truncate block select-none" title={doc.filename}>
                        {doc.filename}
                      </span>
                      <div className="mt-0.5 flex items-center gap-1.5">
                        <span className="text-[9px] font-mono text-slate-500">
                          {doc.size > 1024 * 1024
                            ? `${(doc.size / (1024 * 1024)).toFixed(1)} MB`
                            : `${(doc.size / 1024).toFixed(1)} KB`
                          }
                        </span>
                        <span className={`text-[8px] scale-90 uppercase font-bold tracking-wider px-1 rounded border ${isPdf ? 'text-red-400/80 bg-red-500/10 border-red-500/10' : 'text-cyan-400/80 bg-cyan-500/10 border-cyan-500/10'
                          }`}>
                          {isPdf ? 'PDF' : doc.filename.split('.').pop() || 'DOC'}
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={() => triggerDeleteAlert(doc.id, doc.filename)}
                      className="text-slate-500 hover:text-rose-400 p-0.5 rounded transition-all opacity-0 group-hover/doc:opacity-100 focus:opacity-100"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* ─── PHÂN KHU DƯỚI: HỘI THOẠI CŨ ─── */}
      <div className="flex-1 flex flex-col min-h-0 space-y-2">
        <div className="flex justify-between items-end shrink-0 px-1 pt-1">
          <h2 className="font-semibold text-xs tracking-wider text-purple-400 uppercase flex items-center gap-1.5">
            <History className="w-3.5 h-3.5" /> Hội thoại cũ ({MOCK_SESSIONS.length})
          </h2>
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar pr-1 space-y-1.5">
          {MOCK_SESSIONS.map(sess => (
            <div
              key={sess.id}
              className={`p-2.5 rounded-xl border flex flex-col transition-all group/doc ${selectedSessSet.has(sess.id)
                ? 'bg-slate-900/80 border-purple-500/30 shadow-md shadow-purple-500/5'
                : 'bg-slate-900/40 border-white/5 hover:bg-slate-900/60 hover:border-white/10'
                }`}
            >
              <div className="flex items-start gap-2 min-w-0">
                <div className="flex items-center h-4.5">
                  <input
                    type="checkbox"
                    checked={selectedSessSet.has(sess.id)}
                    onChange={() => handleSessSelectChange(sess.id)}
                    className="h-3 w-3 rounded border-white/20 bg-slate-950 text-purple-500 focus:ring-purple-500/30 focus:ring-offset-slate-950 cursor-pointer"
                  />
                </div>

                <div className="flex-1 min-w-0 cursor-pointer select-none" onClick={() => handleSessSelectChange(sess.id)}>
                  <div className="flex justify-between items-center">
                    <span className="text-[11px] font-bold text-slate-200 truncate pr-1 group-hover/doc:text-white transition-colors">
                      {sess.title}
                    </span>
                    <span className="text-[9px] text-slate-500 font-mono shrink-0">{sess.date}</span>
                  </div>
                  <p className="text-[10px] text-slate-400 truncate mt-0.5 italic">{sess.preview}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ─── CUSTOM ALERT DIALOG MODAL (Đồng bộ Dark UI toàn hệ thống) ─── */}
      {deleteModal.isOpen && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-[100] flex items-center justify-center p-4 animate-fadeIn">
          <div className="w-full max-w-sm bg-[#0d1220] border border-white/10 rounded-2xl p-5 shadow-2xl space-y-4 relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-rose-500/40 to-transparent" />

            <div className="flex items-center gap-2.5 text-rose-400">
              <div className="p-1.5 rounded-lg bg-rose-500/10 border border-rose-500/20">
                <AlertTriangle className="w-4 h-4" />
              </div>
              <h4 className="text-xs font-bold uppercase tracking-wider">Xác nhận xóa tài liệu</h4>
            </div>

            <div className="space-y-1">
              <p className="text-xs text-slate-400 leading-relaxed">
                Bạn có chắc chắn muốn xóa vĩnh viễn tài liệu này khỏi bộ nhớ lưu trữ của <span className="text-cyan-400 font-medium">AI Core</span>?
              </p>
              <div className="p-2 rounded-lg bg-slate-900/60 border border-white/5 mt-2">
                <p className="text-xs font-mono text-slate-200 truncate" title={deleteModal.docName}>
                  {deleteModal.docName}
                </p>
              </div>
            </div>

            <div className="flex gap-2.5 pt-1.5">
              <Button
                variant="ghost"
                onClick={() => setDeleteModal({ isOpen: false, docId: '', docName: '' })}
                className="flex-1 text-xs h-8.5 border border-white/5 bg-slate-900/40 text-slate-400 hover:text-white hover:bg-white/5 rounded-xl"
              >
                Hủy
              </Button>
              <Button
                onClick={handleConfirmDelete}
                className="flex-1 text-xs h-8.5 bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-500 hover:to-red-500 text-white font-medium rounded-xl shadow-lg shadow-rose-500/10"
              >
                Xác nhận xóa
              </Button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}