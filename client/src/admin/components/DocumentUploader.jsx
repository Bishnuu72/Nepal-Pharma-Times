import { useRef, useState } from 'react';
import { Upload, Loader2 } from 'lucide-react';
import { uploadFile } from '../../services/api';
import { formatFileSize } from '../../utils/studyMaterials';

export default function DocumentUploader({
  onUploaded,
  label = 'Upload PDF',
  uploadEndpoint = '/api/study/upload-pdf',
  variant = 'primary',
  disabled = false,
}) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const inputRef = useRef(null);

  const handleFile = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setError('');

    if (!/\.pdf$/i.test(file.name) || (file.type && file.type !== 'application/pdf')) {
      setError('Please choose a PDF file.');
      if (inputRef.current) inputRef.current.value = '';
      return;
    }
    if (file.size > 25 * 1024 * 1024) {
      setError('PDF must be 25 MB or smaller.');
      if (inputRef.current) inputRef.current.value = '';
      return;
    }

    setUploading(true);
    try {
      const res = await uploadFile(uploadEndpoint, file);
      if (res?.data) {
        const data = res.data;
        onUploaded?.({
          url: data.url || '',
          size: data.size || formatFileSize(data.sizeBytes) || formatFileSize(file.size),
          originalName: data.originalName || file.name,
          fileName: data.fileName || '',
          mimeType: data.mimeType || 'application/pdf',
          sizeBytes: data.sizeBytes || file.size,
        });
      }
    } catch (err) {
      setError(err.message || 'Upload failed');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const isSecondary = variant === 'secondary';

  return (
    <div className="inline-flex flex-col items-start">
      <input
        ref={inputRef}
        type="file"
        accept=".pdf,application/pdf"
        onChange={handleFile}
        className="hidden"
      />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={uploading || disabled}
        className={
          isSecondary
            ? 'inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11.5px] font-bold text-slate-700 transition-colors hover:border-[#16627a] hover:text-[#16627a] disabled:opacity-60'
            : 'inline-flex items-center gap-1.5 rounded-lg bg-[#16627a] px-3.5 py-2 text-[12px] font-bold text-white transition-colors hover:bg-[#135265] disabled:opacity-60'
        }
      >
        {uploading ? <Loader2 size={13} className="animate-spin" /> : <Upload size={13} />}
        <span>{uploading ? 'Uploading PDF...' : label}</span>
      </button>
      {error && <p className="mt-1 text-[11px] font-medium text-red-600">{error}</p>}
    </div>
  );
}
