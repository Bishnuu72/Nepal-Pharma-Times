import { useEffect, useState } from 'react';
import { Plus, Edit2, Trash2, Search, Star, Eye, EyeOff, FileText, ExternalLink, X } from 'lucide-react';
import { apiRequest, resolveAssetUrl } from '../../services/api';
import ModalForm from '../components/ModalForm';
import ImageUploader from '../components/ImageUploader';
import DocumentUploader from '../components/DocumentUploader';

const iconTypes = ['microscope', 'flask', 'shield', 'file-text', 'pill', 'dna'];
const themeColors = ['teal', 'green', 'indigo', 'amber', 'blue'];

const emptyPaper = {
  title: '',
  author: '',
  journal: 'Nepal Journal of Pharmaceutical Sciences',
  date: 'October 2026',
  doi: '',
  summary: '',
  content: '',
  category: 'Clinical Pharmacy',
  iconType: 'microscope',
  themeColor: 'teal',
  readTime: '6 min read',
  image: '/images/research-1.jpg',
  pdfUrl: '',
  pdfName: '',
  pdfSize: '',
  isFeatured: false,
  showInUpdates: false,
  displayOrder: 1,
  isActive: true,
};

export default function ResearchManager({ notify, onDataChanged }) {
  const [papers, setPapers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyPaper);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await apiRequest('/api/research?all=true');
      setPapers(res.data || []);
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    apiRequest('/api/research?all=true')
      .then((res) => {
        if (!cancelled) setPapers(res.data || []);
      })
      .catch((err) => {
        if (!cancelled) notify(err.message, 'error');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [notify]);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...emptyPaper, displayOrder: papers.length + 1 });
    setModalOpen(true);
  };

  const openEdit = (paper) => {
    setEditingId(paper.id);
    setForm({
      ...emptyPaper,
      ...paper,
      date: paper.date || paper.published || '',
      pdfUrl: paper.pdfUrl || '',
      pdfName: paper.pdfName || '',
      pdfSize: paper.pdfSize || '',
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form, published: form.date };
      if (editingId) {
        await apiRequest(`/api/research/${editingId}`, { method: 'PUT', body: payload });
        notify('Research paper updated.');
      } else {
        await apiRequest('/api/research', { method: 'POST', body: payload });
        notify('Research paper published.');
      }
      setModalOpen(false);
      await load();
      onDataChanged();
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this research paper permanently?')) return;
    try {
      await apiRequest(`/api/research/${id}`, { method: 'DELETE' });
      notify('Research paper deleted.');
      await load();
      onDataChanged();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const toggleActive = async (paper) => {
    try {
      await apiRequest(`/api/research/${paper.id}`, {
        method: 'PUT',
        body: { ...paper, isActive: !paper.isActive },
      });
      await load();
      onDataChanged();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const filtered = papers.filter((p) => {
    const q = search.toLowerCase();
    return (
      !q ||
      p.title?.toLowerCase().includes(q) ||
      p.author?.toLowerCase().includes(q) ||
      p.journal?.toLowerCase().includes(q) ||
      p.category?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">Research Papers & Publications</h2>
          <p className="text-[12.5px] text-slate-500">
            Manage peer-reviewed pharmaceutical research, clinical studies, and featured papers.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 bg-[#16627a] hover:bg-[#135265] text-white text-[13px] font-bold px-4 py-2 rounded-lg transition-colors"
        >
          <Plus size={16} />
          Add Research Paper
        </button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-3 flex items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title, author, journal, or category..."
            className="w-full pl-9 pr-3 py-1.5 text-[12.5px] border border-slate-200 rounded-md focus:outline-none focus:border-[#16627a]"
          />
        </div>
        <span className="text-[12px] font-semibold text-slate-500">
          {filtered.length} of {papers.length} papers
        </span>
      </div>

      {loading ? (
        <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-slate-500 text-sm">
          Loading research papers...
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-10 text-center text-slate-500 text-sm">
          No research papers match your search.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((paper) => (
            <div
              key={paper.id}
              className={`bg-white rounded-xl border p-4 flex flex-col gap-3 ${
                paper.isActive ? 'border-slate-200' : 'border-slate-200 opacity-60'
              }`}
            >
              <div className="flex items-start gap-3">
                {paper.image ? (
                  <img
                    src={resolveAssetUrl(paper.image)}
                    alt={paper.title}
                    className="w-16 h-16 rounded-lg object-cover border border-slate-200 flex-shrink-0"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-lg bg-slate-100 flex items-center justify-center text-slate-400 flex-shrink-0">
                    <FileText size={20} />
                  </div>
                )}

                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5 mb-1">
                    {paper.isFeatured && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-800">
                        <Star size={10} /> Featured
                      </span>
                    )}
                    <span className="text-[10.5px] font-bold px-2 py-0.5 rounded bg-teal-50 text-[#16627a]">
                      {paper.category || 'Research'}
                    </span>
                    <span className="text-[10.5px] text-slate-400 ml-auto">
                      #{paper.displayOrder}
                    </span>
                  </div>
                  <h3 className="text-[14px] font-extrabold text-slate-900 line-clamp-2">
                    {paper.title}
                  </h3>
                  <p className="text-[11.5px] text-slate-500 mt-0.5 truncate">
                    {paper.author} • {paper.journal} ({paper.date})
                  </p>
                </div>
              </div>

              <p className="text-[12px] text-slate-600 line-clamp-2">{paper.summary}</p>

              <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-[11.5px]">
                <span className="flex min-w-0 items-center gap-2 text-slate-400 max-w-[60%]">
                  <span className="truncate">{paper.doi ? `DOI: ${paper.doi}` : paper.readTime}</span>
                  {paper.pdfUrl && (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded bg-red-50 px-1.5 py-0.5 text-[9.5px] font-extrabold uppercase tracking-wide text-red-600">
                      <FileText size={10} /> PDF
                    </span>
                  )}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => toggleActive(paper)}
                    title={paper.isActive ? 'Hide' : 'Publish'}
                    className="p-1.5 rounded-md border border-slate-200 hover:bg-slate-50 text-slate-600"
                  >
                    {paper.isActive ? <Eye size={14} /> : <EyeOff size={14} />}
                  </button>
                  <button
                    type="button"
                    onClick={() => openEdit(paper)}
                    className="p-1.5 rounded-md border border-slate-200 hover:bg-slate-50 text-[#16627a]"
                  >
                    <Edit2 size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(paper.id)}
                    className="p-1.5 rounded-md border border-slate-200 hover:bg-red-50 text-red-600"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <ModalForm
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Edit Research Paper' : 'Add Research Paper'}
        subtitle="Publish or update a pharmaceutical research study."
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-[12px] font-bold text-slate-700 mb-1">Paper Title *</label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full border border-slate-200 rounded-md px-3 py-2 text-[13px]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[12px] font-bold text-slate-700 mb-1">Author(s) *</label>
              <input
                type="text"
                required
                value={form.author}
                onChange={(e) => setForm({ ...form, author: e.target.value })}
                placeholder="Dr. A. Sharma et al."
                className="w-full border border-slate-200 rounded-md px-3 py-2 text-[13px]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-bold text-slate-700 mb-1">Journal / Institution</label>
              <input
                type="text"
                value={form.journal}
                onChange={(e) => setForm({ ...form, journal: e.target.value })}
                className="w-full border border-slate-200 rounded-md px-3 py-2 text-[13px]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[12px] font-bold text-slate-700 mb-1">Category</label>
              <input
                type="text"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                placeholder="Clinical Pharmacy"
                className="w-full border border-slate-200 rounded-md px-3 py-2 text-[13px]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-bold text-slate-700 mb-1">Published Date</label>
              <input
                type="text"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                placeholder="October 2026"
                className="w-full border border-slate-200 rounded-md px-3 py-2 text-[13px]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-bold text-slate-700 mb-1">Read Time</label>
              <input
                type="text"
                value={form.readTime}
                onChange={(e) => setForm({ ...form, readTime: e.target.value })}
                placeholder="6 min read"
                className="w-full border border-slate-200 rounded-md px-3 py-2 text-[13px]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-[12px] font-bold text-slate-700 mb-1">DOI / Reference</label>
              <input
                type="text"
                value={form.doi}
                onChange={(e) => setForm({ ...form, doi: e.target.value })}
                placeholder="10.1016/j.ejps.2026..."
                className="w-full border border-slate-200 rounded-md px-3 py-2 text-[13px]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-bold text-slate-700 mb-1">Icon Type</label>
              <select
                value={form.iconType}
                onChange={(e) => setForm({ ...form, iconType: e.target.value })}
                className="w-full border border-slate-200 rounded-md px-3 py-2 text-[13px]"
              >
                {iconTypes.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[12px] font-bold text-slate-700 mb-1">Theme Color</label>
              <select
                value={form.themeColor}
                onChange={(e) => setForm({ ...form, themeColor: e.target.value })}
                className="w-full border border-slate-200 rounded-md px-3 py-2 text-[13px]"
              >
                {themeColors.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>

          <ImageUploader
            label="Cover Image"
            value={form.image}
            onChange={(url) => setForm({ ...form, image: url })}
          />

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <label className="block text-[12px] font-bold text-slate-700">Research Paper PDF (Optional)</label>
                <p className="mt-0.5 text-[11px] leading-relaxed text-slate-500">
                  Upload the full paper so readers can open or download it from the research detail page.
                </p>
              </div>
              {form.pdfUrl && (
                <button
                  type="button"
                  onClick={() => setForm({ ...form, pdfUrl: '', pdfName: '', pdfSize: '' })}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-md bg-red-50 px-2.5 py-1.5 text-[11px] font-bold text-red-600 transition hover:bg-red-100"
                >
                  <X size={12} /> Remove PDF
                </button>
              )}
            </div>

            {form.pdfUrl ? (
              <div className="mt-3 flex flex-wrap items-center gap-3 rounded-lg border border-emerald-200 bg-white p-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-red-50 text-red-600">
                  <FileText size={18} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[12.5px] font-bold text-slate-900">
                    {form.pdfName || 'Research paper PDF'}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    {form.pdfSize || 'PDF attached'}
                  </p>
                </div>
                <a
                  href={resolveAssetUrl(form.pdfUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-bold text-[#16627a] transition hover:border-[#16627a]"
                >
                  <ExternalLink size={12} /> View PDF
                </a>
              </div>
            ) : (
              <div className="mt-3 flex flex-wrap items-center gap-3 rounded-lg border border-dashed border-slate-300 bg-white p-3">
                <DocumentUploader
                  label="Upload Paper PDF"
                  uploadEndpoint="/api/upload/pdf"
                  onUploaded={(uploaded) =>
                    setForm((prev) => ({
                      ...prev,
                      pdfUrl: uploaded.url || '',
                      pdfName: uploaded.originalName || uploaded.fileName || 'Research paper PDF',
                      pdfSize: uploaded.size || '',
                    }))
                  }
                />
                <span className="text-[11px] text-slate-500">PDF only · up to 25 MB</span>
              </div>
            )}
          </div>

          <div>
            <label className="block text-[12px] font-bold text-slate-700 mb-1">Abstract / Summary</label>
            <textarea
              rows={2}
              value={form.summary}
              onChange={(e) => setForm({ ...form, summary: e.target.value })}
              className="w-full border border-slate-200 rounded-md px-3 py-2 text-[13px]"
            />
          </div>

          <div>
            <label className="block text-[12px] font-bold text-slate-700 mb-1">Full Paper Content / Notes</label>
            <textarea
              rows={5}
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
              className="w-full border border-slate-200 rounded-md px-3 py-2 text-[13px]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-5 pt-1">
            <label className="inline-flex items-center gap-2 text-[12.5px] font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={Boolean(form.isFeatured)}
                onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
              />
              Featured Research
            </label>
            <label className="inline-flex items-center gap-2 text-[12.5px] font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={Boolean(form.showInUpdates)}
                onChange={(e) => setForm({ ...form, showInUpdates: e.target.checked })}
              />
              Show in Updates Column
            </label>
            <label className="inline-flex items-center gap-2 text-[12.5px] font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={Boolean(form.isActive)}
                onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
              />
              Published
            </label>
            <div className="ml-auto flex items-center gap-2">
              <label className="text-[12px] font-bold text-slate-600">Order:</label>
              <input
                type="number"
                value={form.displayOrder}
                onChange={(e) => setForm({ ...form, displayOrder: Number(e.target.value) })}
                className="w-16 border border-slate-200 rounded-md px-2 py-1 text-[12.5px]"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 text-[13px] font-bold text-slate-600 hover:bg-slate-100 rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 text-[13px] font-bold text-white bg-[#16627a] hover:bg-[#135265] rounded-lg disabled:opacity-60"
            >
              {saving ? 'Saving...' : editingId ? 'Update Paper' : 'Publish Paper'}
            </button>
          </div>
        </form>
      </ModalForm>
    </div>
  );
}
