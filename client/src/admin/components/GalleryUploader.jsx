import { useRef, useState } from 'react';
import { Loader2, Upload, X } from 'lucide-react';
import { resolveAssetUrl, uploadFile } from '../../services/api';

export default function GalleryUploader({
  label = 'Photo Gallery',
  images = [],
  onChange,
  max = 12,
  uploadEndpoint = '/api/upload/image',
  firstIsCover = false,
}) {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState({ done: 0, total: 0 });
  const [error, setError] = useState('');
  const inputRef = useRef(null);

  const remaining = Math.max(0, max - images.length);

  const handleFiles = async (event) => {
    const picked = Array.from(event.target.files || []);
    if (inputRef.current) inputRef.current.value = '';
    if (picked.length === 0) return;

    if (remaining === 0) {
      setError(`You can add up to ${max} gallery photos. Remove a photo to add another.`);
      return;
    }

    const files = picked.slice(0, remaining);
    const skipped = picked.length - files.length;
    setError('');
    setUploading(true);
    setProgress({ done: 0, total: files.length });

    let completed = 0;
    const results = await Promise.allSettled(
      files.map(async (file) => {
        try {
          const res = await uploadFile(uploadEndpoint, file);
          if (!res?.data?.url) throw new Error('Upload failed');
          return res.data.url;
        } finally {
          completed += 1;
          setProgress({ done: completed, total: files.length });
        }
      })
    );

    const uploaded = results.filter((result) => result.status === 'fulfilled').map((result) => result.value);
    const failed = results.length - uploaded.length;

    if (uploaded.length > 0) {
      onChange([...images, ...uploaded]);
    }

    const messages = [];
    if (skipped > 0) messages.push(`${skipped} extra photo(s) were skipped (max ${max} photos).`);
    if (failed > 0) messages.push(`${failed} photo(s) failed to upload. Use JPG, PNG, WEBP, GIF or SVG under 8MB.`);
    if (messages.length > 0) setError(messages.join(' '));
    setUploading(false);
    setProgress({ done: 0, total: 0 });
  };

  const removeImage = (index) => {
    onChange(images.filter((_, idx) => idx !== index));
  };

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <label className="block text-[11.5px] font-bold uppercase tracking-wide text-slate-600">{label}</label>
        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-extrabold text-slate-500">
          {images.length} / {max}
        </span>
      </div>

      <input ref={inputRef} type="file" accept="image/*" multiple onChange={handleFiles} className="hidden" />

      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={uploading || remaining === 0}
        className="inline-flex items-center gap-2 rounded-lg bg-[#16627a] px-3.5 py-2 text-[12px] font-bold text-white transition-colors hover:bg-[#135265] disabled:cursor-not-allowed disabled:opacity-55"
      >
        {uploading ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
        {uploading ? `Uploading ${progress.done}/${progress.total}...` : 'Upload Multiple Photos'}
      </button>

      <p className="text-[11px] leading-relaxed text-slate-400">
        {firstIsCover
          ? `Select several photos at once. The first photo becomes the cover automatically, and the rest appear as a gallery. Max ${max} photos, 8MB each.`
          : `Select several photos at once. They appear in a gallery inside the article. Max ${max} photos, 8MB each.`}
      </p>

      {error && <p className="text-[11.5px] font-semibold leading-snug text-red-600">{error}</p>}

      {images.length > 0 ? (
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {images.map((url, idx) => (
            <div
              key={`${url}-${idx}`}
              className="group relative overflow-hidden rounded-lg border border-slate-200 bg-slate-100 dark:border-slate-700 dark:bg-slate-800"
            >
              <img
                src={resolveAssetUrl(url)}
                alt={`Gallery photo ${idx + 1}`}
                className="aspect-[4/3] w-full object-cover"
              />
              <span
                className={`absolute left-1.5 top-1.5 flex h-5 items-center justify-center rounded-full bg-black/65 text-[9px] font-extrabold text-white ${
                  firstIsCover && idx === 0 ? 'px-2 uppercase tracking-wide' : 'w-5'
                }`}
              >
                {firstIsCover && idx === 0 ? 'Cover' : idx + 1}
              </span>
              <button
                type="button"
                onClick={() => removeImage(idx)}
                title="Remove photo"
                aria-label={`Remove gallery photo ${idx + 1}`}
                className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-black/65 text-white transition hover:bg-red-600 sm:opacity-0 sm:group-hover:opacity-100"
              >
                <X size={12} />
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-lg border border-dashed border-slate-200 px-3 py-4 text-center text-[11.5px] text-slate-400 dark:border-slate-700">
          {firstIsCover
            ? 'No photos yet. You can publish without a photo, or upload multiple images; the first becomes the cover.'
            : 'No gallery photos yet. Upload multiple images to showcase them inside this article.'}
        </div>
      )}
    </div>
  );
}
