import { useEffect } from 'react';
import {
  Download,
  ExternalLink,
  FileText,
  X,
} from 'lucide-react';
import { resolveAssetUrl } from '../services/api';
import { getPdfDownloadFilename, isAllowedStudyFileUrl } from '../utils/studyMaterials';

export default function StudyPdfViewer({ doc, onClose }) {
  const title = doc?.title || 'Study material PDF';
  const fileUrl = doc && isAllowedStudyFileUrl(doc.url) ? resolveAssetUrl(doc.url) : '';
  const downloadName = getPdfDownloadFilename(doc);

  useEffect(() => {
    if (!doc) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [doc, onClose]);

  if (!doc || !fileUrl) return null;

  return (
    <div
      className="fixed inset-0 z-[150] flex items-center justify-center bg-slate-950/75 p-3 backdrop-blur-sm sm:p-6"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose?.();
      }}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="study-pdf-viewer-title"
        className="flex h-[92vh] max-h-[940px] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-900 sm:px-5">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600 dark:bg-red-500/15 dark:text-red-400">
              <FileText size={20} />
            </span>
            <div className="min-w-0">
              <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#e2572b]">
                PDF Preview
              </p>
              <h2
                id="study-pdf-viewer-title"
                className="truncate text-[14px] font-extrabold text-slate-900 dark:text-white"
                title={title}
              >
                {title}
              </h2>
              {doc.size && (
                <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  {doc.size}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <a
              href={fileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-[11.5px] font-bold text-slate-700 transition hover:border-[#16627a] hover:text-[#16627a] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <ExternalLink size={14} />
              Open in New Tab
            </a>
            <a
              href={fileUrl}
              download={downloadName}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#16627a] px-3 py-2 text-[11.5px] font-extrabold text-white transition hover:bg-[#135265]"
            >
              <Download size={14} />
              Download
            </a>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close PDF preview"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full text-slate-500 transition hover:bg-slate-200 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-700"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="relative flex-1 bg-slate-100 dark:bg-slate-950">
          <iframe
            src={fileUrl}
            title={`PDF preview: ${title}`}
            className="h-full w-full border-0"
          />
        </div>
      </div>
    </div>
  );
}
