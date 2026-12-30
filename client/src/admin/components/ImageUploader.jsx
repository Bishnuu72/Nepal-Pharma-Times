import { useState, useRef } from 'react';
import { Upload, Image as ImageIcon, Loader2, X, FolderOpen } from 'lucide-react';
import { uploadFile, apiRequest, resolveAssetUrl } from '../../services/api';

export default function ImageUploader({
  label = 'Image',
  value = '',
  onChange,
  hint,
  largePreview = false,
  uploadEndpoint = '/api/upload/image',
  showLibrary = true,
  showUpload = true,
  placeholder = 'Paste image URL or upload...',
}) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [mediaList, setMediaList] = useState([]);
  const [loadingLibrary, setLoadingLibrary] = useState(false);
  const fileInputRef = useRef(null);

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setUploading(true);
    try {
      const res = await uploadFile(uploadEndpoint, file);
      if (res?.data?.url) {
        onChange(res.data.url);
      }
    } catch (err) {
      setError(err.message || 'Image upload failed');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const openLibrary = async () => {
    setLibraryOpen(true);
    setLoadingLibrary(true);
    try {
      const res = await apiRequest('/api/upload/media');
      const images = (res?.data || []).filter((item) => item.category === 'image');
      setMediaList(images);
    } catch (err) {
      setError(err.message || 'Could not load media library');
    } finally {
      setLoadingLibrary(false);
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-[11.5px] font-bold text-slate-600 uppercase tracking-wide">
        {label}
      </label>

      <div className="flex flex-col sm:flex-row gap-2">
        <input
          type="text"
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="flex-1 border border-slate-200 bg-white rounded-lg px-3 py-2 text-[12.5px] text-slate-800 focus:outline-none focus:border-[#16627a]"
        />

        {(showUpload || showLibrary) && (
          <div className="flex items-center gap-2">
            {showUpload && (
              <>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                  className="inline-flex items-center gap-1.5 bg-[#16627a] hover:bg-[#135265] text-white text-[12px] font-bold px-3 py-2 rounded-lg transition-colors disabled:opacity-60 whitespace-nowrap"
                >
                  {uploading ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
                  <span>{uploading ? 'Uploading...' : 'Upload'}</span>
                </button>
              </>
            )}

            {showLibrary && (
              <button
                type="button"
                onClick={openLibrary}
                className="inline-flex items-center gap-1.5 border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-[12px] font-bold px-3 py-2 rounded-lg transition-colors whitespace-nowrap"
              >
                <FolderOpen size={14} />
                <span>Library</span>
              </button>
            )}
          </div>
        )}
      </div>

      {hint && <p className="text-[11px] text-slate-400">{hint}</p>}
      {error && <p className="text-[11.5px] font-semibold text-red-600">{error}</p>}

      {value &&
        (largePreview ? (
          <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-slate-100 dark:border-slate-700 dark:bg-slate-800">
            <img
              src={resolveAssetUrl(value)}
              alt="Preview"
              className="aspect-[16/9] w-full object-cover"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
            <button
              type="button"
              onClick={() => onChange('')}
              className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-black/60 text-white transition hover:bg-red-600"
              title="Clear image"
            >
              <X size={13} />
            </button>
            <div className="absolute inset-x-0 bottom-0 truncate bg-gradient-to-t from-black/75 to-transparent px-2.5 pb-1.5 pt-5 text-[10px] font-semibold text-white">
              {value}
            </div>
          </div>
        ) : (
          <div className="relative inline-flex items-center gap-3 p-2 border border-slate-200 rounded-lg bg-slate-50">
            <img
              src={resolveAssetUrl(value)}
              alt="Preview"
              className="w-24 h-16 object-cover rounded border border-slate-200 bg-white"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
            <div className="text-[11px] text-slate-500 max-w-[220px] truncate">{value}</div>
            <button
              type="button"
              onClick={() => onChange('')}
              className="p-1 text-slate-400 hover:text-red-600 rounded"
              title="Clear image"
            >
              <X size={14} />
            </button>
          </div>
        ))}

      {libraryOpen && (
        <div
          className="fixed inset-0 z-[300] flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
          onClick={() => setLibraryOpen(false)}
        >
          <div
            className="bg-white rounded-xl shadow-2xl w-full max-w-[680px] max-h-[80vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2 font-extrabold text-[14px] text-slate-900">
                <ImageIcon size={17} className="text-[#16627a]" />
                <span>Select Image from Library</span>
              </div>
              <button
                type="button"
                onClick={() => setLibraryOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-700 rounded-full"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-4 overflow-y-auto space-y-4">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                  Built-in Theme Images
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {[
                    '/images/hero-lab.jpg',
                    '/images/news-price-cap.jpg',
                    '/images/news-interview.jpg',
                    '/images/news-workshop.jpg',
                    '/Nepal Pharma Times Logo.png',
                  ].map((imgPath) => (
                    <button
                      key={imgPath}
                      type="button"
                      onClick={() => {
                        onChange(imgPath);
                        setLibraryOpen(false);
                      }}
                      className="group border border-slate-200 hover:border-[#16627a] rounded-lg overflow-hidden text-left transition-all"
                    >
                      <img src={imgPath} alt={imgPath} className="w-full h-20 object-cover bg-slate-100" />
                      <div className="px-2 py-1 text-[10px] font-semibold text-slate-600 truncate">
                        {imgPath.split('/').pop()}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                  Uploaded Images
                </div>
                {loadingLibrary ? (
                  <div className="py-6 text-center text-[12px] text-slate-400">Loading uploaded images...</div>
                ) : mediaList.length === 0 ? (
                  <div className="py-6 text-center text-[12px] text-slate-400 border border-dashed border-slate-200 rounded-lg">
                    No uploaded images yet. Use the Upload button to add images.
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {mediaList.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          onChange(item.url);
                          setLibraryOpen(false);
                        }}
                        className="group border border-slate-200 hover:border-[#16627a] rounded-lg overflow-hidden text-left transition-all"
                      >
                        <img
                          src={resolveAssetUrl(item.url)}
                          alt={item.originalName}
                          className="w-full h-20 object-cover bg-slate-100"
                        />
                        <div className="px-2 py-1 text-[10px] font-semibold text-slate-600 truncate">
                          {item.originalName}
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

