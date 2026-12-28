import React, { useEffect, useRef, useState } from 'react';
import { Upload, Trash2, Copy, Check, FileText, Loader2 } from 'lucide-react';
import { apiRequest, uploadFile, resolveAssetUrl } from '../../services/api';

export default function MediaLibrary({ notify }) {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const imageInputRef = useRef(null);
  const docInputRef = useRef(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await apiRequest('/api/upload/media');
      setFiles(res.data || []);
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleUpload = async (e, type) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const endpoint = type === 'document' ? '/api/upload/document' : '/api/upload/image';
      await uploadFile(endpoint, file);
      notify(`${type === 'document' ? 'Document' : 'Image'} uploaded successfully.`);
      await load();
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this file from media library?')) return;
    try {
      await apiRequest(`/api/upload/media/${id}`, { method: 'DELETE' });
      notify('File deleted.');
      await load();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const copyUrl = (file) => {
    navigator.clipboard.writeText(file.url);
    setCopiedId(file.id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">Media Library</h2>
          <p className="text-[12.5px] text-slate-500">
            Upload, manage, and copy URLs for images and PDF documents.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <input
            ref={imageInputRef}
            type="file"
            accept="image/*"
            onChange={(e) => handleUpload(e, 'image')}
            className="hidden"
          />
          <input
            ref={docInputRef}
            type="file"
            accept=".pdf,.doc,.docx,application/pdf"
            onChange={(e) => handleUpload(e, 'document')}
            className="hidden"
          />
          <button
            type="button"
            disabled={uploading}
            onClick={() => imageInputRef.current?.click()}
            className="inline-flex items-center gap-2 bg-[#16627a] hover:bg-[#135265] text-white text-[12.5px] font-bold px-3.5 py-2 rounded-lg disabled:opacity-60"
          >
            {uploading ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
            Upload Image
          </button>
          <button
            type="button"
            disabled={uploading}
            onClick={() => docInputRef.current?.click()}
            className="inline-flex items-center gap-2 bg-slate-800 hover:bg-slate-900 text-white text-[12.5px] font-bold px-3.5 py-2 rounded-lg disabled:opacity-60"
          >
            <FileText size={14} />
            Upload PDF/Doc
          </button>
        </div>
      </div>

      {loading ? (
        <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-slate-500 text-sm">
          Loading media files...
        </div>
      ) : files.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-10 text-center text-slate-500 text-sm">
          No uploaded media files yet. Upload an image or PDF above.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {files.map((file) => (
            <div key={file.id} className="bg-white rounded-xl border border-slate-200 overflow-hidden flex flex-col">
              <div className="h-36 bg-slate-100 flex items-center justify-center overflow-hidden">
                {file.category === 'image' ? (
                  <img
                    src={resolveAssetUrl(file.url)}
                    alt={file.originalName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="flex flex-col items-center gap-1 text-slate-500">
                    <FileText size={32} />
                    <span className="text-[11px] font-bold uppercase">Document</span>
                  </div>
                )}
              </div>

              <div className="p-3 flex-1 flex flex-col justify-between gap-2">
                <div>
                  <p className="text-[12.5px] font-bold text-slate-800 truncate" title={file.originalName}>
                    {file.originalName}
                  </p>
                  <p className="text-[11px] text-slate-400">
                    {(file.sizeBytes / 1024).toFixed(1)} KB • {file.category}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => copyUrl(file)}
                    className="inline-flex items-center gap-1 text-[11.5px] font-bold text-[#16627a] hover:underline"
                  >
                    {copiedId === file.id ? <Check size={13} /> : <Copy size={13} />}
                    {copiedId === file.id ? 'Copied' : 'Copy URL'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(file.id)}
                    className="p-1.5 rounded hover:bg-red-50 text-red-600"
                    title="Delete"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
