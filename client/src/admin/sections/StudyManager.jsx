import { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  BookOpen,
  Building2,
  CheckCircle2,
  Edit2,
  ExternalLink,
  Eye,
  FileText,
  Plus,
  PlusCircle,
  Save,
  Search,
  Trash2,
} from 'lucide-react';
import { apiRequest, resolveAssetUrl } from '../../services/api';
import ModalForm from '../components/ModalForm';
import DocumentUploader from '../components/DocumentUploader';
import {
  formatFileSize,
  isAllowedStudyFileUrl,
  normalizeStudyMaterial,
} from '../../utils/studyMaterials';

const PAGE_HEADER_DEFAULT = {
  studyBadge: 'Academic & Curriculum Repository',
  studyTitle: 'Pharmaceutical Study Materials',
  studyDescription:
    'Official CTEVT and University curricula, National Drug Formulary monographs, pharmaceutical statutory acts (Drug Act 2035), and accredited pharmacy college directories across Nepal.',
};

const emptyCollege = {
  name: '',
  university: 'Tribhuvan University (TU)',
  type: 'Constituent / Public',
  location: 'Kathmandu',
  established: '1972',
  degreesText: 'B.Pharm, M.Pharm',
  intakeSeats: '30 Seats / Year',
  recognition: 'Nepal Pharmacy Council (NPC) Accredited',
  highlights: '',
  displayOrder: 1,
  isActive: true,
};

const inputClass =
  'w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-[12.5px] text-slate-800 placeholder:text-slate-400 transition focus:border-[#16627a] focus:outline-none focus:ring-2 focus:ring-[#16627a]/15';

function normalizeMaterialDraft(material) {
  const normalized = normalizeStudyMaterial(material);
  if (!normalized) return null;
  return {
    ...normalized,
    sections: (normalized.sections || []).map((section) => ({
      heading: section.heading || '',
      description: section.description || '',
      items: Array.isArray(section.items) ? section.items : [],
    })),
    downloads: (normalized.downloads || []).map((doc) => ({
      title: doc.title || '',
      description: doc.description || '',
      url: doc.url || '',
      size: doc.size || '',
      originalName: doc.originalName || '',
      mimeType: doc.mimeType || '',
    })),
  };
}

function fileTitleFromName(name = '') {
  return (
    String(name)
      .replace(/\.[^.]+$/, '')
      .replace(/[-_]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim() || 'Study Material PDF'
  );
}

function buildEditorData(matRes, colRes, preferredSlug) {
  const mats = (matRes?.data || [])
    .map(normalizeMaterialDraft)
    .filter(Boolean)
    .sort((a, b) => Number(a.displayOrder || 0) - Number(b.displayOrder || 0));
  const current = mats.find((m) => m.slug === preferredSlug) || mats[0];
  return {
    materials: mats,
    colleges: colRes?.data || [],
    selectedSlug: current ? current.slug : '',
    matForm: current ? JSON.parse(JSON.stringify(current)) : null,
  };
}

export default function StudyManager({ notify, onDataChanged }) {
  const [tab, setTab] = useState('materials');
  const [materials, setMaterials] = useState([]);
  const [selectedSlug, setSelectedSlug] = useState('syllabus-diploma');
  const [matForm, setMatForm] = useState(null);
  const [dirty, setDirty] = useState(false);
  const [pageHeader, setPageHeader] = useState(PAGE_HEADER_DEFAULT);
  const [savingHeader, setSavingHeader] = useState(false);
  const [colleges, setColleges] = useState([]);
  const [collegeSearch, setCollegeSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [savingMat, setSavingMat] = useState(false);

  const [collegeModalOpen, setCollegeModalOpen] = useState(false);
  const [editingCollegeId, setEditingCollegeId] = useState(null);
  const [collegeForm, setCollegeForm] = useState(emptyCollege);
  const [savingCollege, setSavingCollege] = useState(false);

  const load = async (preferredSlug) => {
    setLoading(true);
    try {
      const [matRes, colRes] = await Promise.all([
        apiRequest('/api/study/materials'),
        apiRequest('/api/study/colleges?all=true'),
      ]);
      const next = buildEditorData(matRes, colRes, preferredSlug || selectedSlug);
      setMaterials(next.materials);
      setColleges(next.colleges);
      setSelectedSlug(next.selectedSlug);
      setMatForm(next.matForm);
      setDirty(false);
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      apiRequest('/api/study/materials'),
      apiRequest('/api/study/colleges?all=true'),
      apiRequest('/api/site-contents/pages'),
    ])
      .then(([matRes, colRes, pageRes]) => {
        if (cancelled) return;
        const next = buildEditorData(matRes, colRes, 'syllabus-diploma');
        const currentPage = pageRes?.data || {};
        setMaterials(next.materials);
        setColleges(next.colleges);
        setPageHeader({
          studyBadge: currentPage.studyBadge ?? PAGE_HEADER_DEFAULT.studyBadge,
          studyTitle: currentPage.studyTitle ?? PAGE_HEADER_DEFAULT.studyTitle,
          studyDescription: currentPage.studyDescription ?? PAGE_HEADER_DEFAULT.studyDescription,
        });
        setSelectedSlug(next.selectedSlug);
        setMatForm(next.matForm);
        setDirty(false);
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const confirmDiscard = () =>
    !dirty || window.confirm('You have unsaved changes in this section. Discard them?');

  const handleSelectMaterial = (slug) => {
    if (slug === selectedSlug) return;
    if (!confirmDiscard()) return;
    const found = materials.find((m) => m.slug === slug);
    if (found) {
      setSelectedSlug(slug);
      setMatForm(JSON.parse(JSON.stringify(found)));
      setDirty(false);
    }
  };

  const handleTabChange = (nextTab) => {
    if (nextTab === tab) return;
    if (tab === 'materials') {
      if (!confirmDiscard()) return;
      const saved = materials.find((material) => material.slug === selectedSlug);
      setMatForm(saved ? JSON.parse(JSON.stringify(saved)) : null);
      setDirty(false);
    }
    setTab(nextTab);
  };

  const handleSavePageHeader = async (event) => {
    event.preventDefault();
    if (savingHeader) return;
    if (!String(pageHeader.studyTitle || '').trim()) {
      notify('Study Materials page title is required.', 'error');
      return;
    }

    setSavingHeader(true);
    try {
      const existingRes = await apiRequest('/api/site-contents/pages');
      const existing = existingRes?.data || {};
      const payload = {
        ...existing,
        studyBadge: String(pageHeader.studyBadge || '').trim(),
        studyTitle: String(pageHeader.studyTitle || '').trim(),
        studyDescription: String(pageHeader.studyDescription || '').trim(),
      };
      await apiRequest('/api/site-contents/pages', { method: 'PUT', body: payload });
      setPageHeader({
        studyBadge: payload.studyBadge,
        studyTitle: payload.studyTitle,
        studyDescription: payload.studyDescription,
      });
      notify('Study Materials page header saved.');
      onDataChanged();
    } catch (err) {
      notify(err.message || 'Could not save the page header.', 'error');
    } finally {
      setSavingHeader(false);
    }
  };

  const setMatField = (field, value) => {
    setMatForm((prev) => (prev ? { ...prev, [field]: value } : prev));
    setDirty(true);
  };

  const updateSection = (index, field, value) => {
    setMatForm((prev) => {
      if (!prev) return prev;
      const sections = [...(prev.sections || [])];
      sections[index] = { ...sections[index], [field]: value };
      return { ...prev, sections };
    });
    setDirty(true);
  };

  const updateSectionItems = (index, text) => {
    updateSection(
      index,
      'items',
      text.split('\n').map((line) => line.replace(/\r$/, ''))
    );
  };

  const addSection = () => {
    setMatForm((prev) =>
      prev
        ? {
            ...prev,
            sections: [
              ...(prev.sections || []),
              { heading: 'New Section', description: '', items: [] },
            ],
          }
        : prev
    );
    setDirty(true);
  };

  const removeSection = (index) => {
    if (!window.confirm('Remove this content section from the draft?')) return;
    setMatForm((prev) =>
      prev ? { ...prev, sections: (prev.sections || []).filter((_, i) => i !== index) } : prev
    );
    setDirty(true);
  };

  const moveSection = (index, direction) => {
    setMatForm((prev) => {
      if (!prev) return prev;
      const sectionList = [...(prev.sections || [])];
      const target = index + direction;
      if (target < 0 || target >= sectionList.length) return prev;
      [sectionList[index], sectionList[target]] = [sectionList[target], sectionList[index]];
      return { ...prev, sections: sectionList };
    });
    setDirty(true);
  };

  const addDownload = (uploaded) => {
    setMatForm((prev) =>
      prev
        ? {
            ...prev,
            downloads: [
              ...(prev.downloads || []),
              {
                title: fileTitleFromName(uploaded?.originalName),
                description: '',
                url: uploaded?.url || '',
                size: uploaded?.size || formatFileSize(uploaded?.sizeBytes) || '',
                originalName: uploaded?.originalName || '',
                mimeType: uploaded?.mimeType || '',
              },
            ],
          }
        : prev
    );
    setDirty(true);
    notify('PDF uploaded. Click "Save Section" to publish it.');
  };

  const addManualDownload = () => {
    setMatForm((prev) =>
      prev
        ? {
            ...prev,
            downloads: [
              ...(prev.downloads || []),
              {
                title: 'New PDF Resource',
                description: '',
                url: '',
                size: '',
                originalName: '',
                mimeType: '',
              },
            ],
          }
        : prev
    );
    setDirty(true);
  };

  const replaceDownloadFile = (index, uploaded) => {
    setMatForm((prev) => {
      if (!prev) return prev;
      const downloads = [...(prev.downloads || [])];
      const current = downloads[index] || {};
      downloads[index] = {
        ...current,
        title: current.title?.trim() ? current.title : fileTitleFromName(uploaded?.originalName),
        url: uploaded?.url || '',
        size: uploaded?.size || formatFileSize(uploaded?.sizeBytes) || '',
        originalName: uploaded?.originalName || '',
        mimeType: uploaded?.mimeType || '',
      };
      return { ...prev, downloads };
    });
    setDirty(true);
    notify('PDF uploaded. Click "Save Section" to publish it.');
  };

  const updateDownload = (index, field, value) => {
    setMatForm((prev) => {
      if (!prev) return prev;
      const downloads = [...(prev.downloads || [])];
      downloads[index] = { ...downloads[index], [field]: value };
      return { ...prev, downloads };
    });
    setDirty(true);
  };

  const removeDownload = (index) => {
    setMatForm((prev) =>
      prev ? { ...prev, downloads: (prev.downloads || []).filter((_, i) => i !== index) } : prev
    );
    setDirty(true);
  };

  const moveDownload = (index, direction) => {
    setMatForm((prev) => {
      if (!prev) return prev;
      const downloads = [...(prev.downloads || [])];
      const target = index + direction;
      if (target < 0 || target >= downloads.length) return prev;
      [downloads[index], downloads[target]] = [downloads[target], downloads[index]];
      return { ...prev, downloads };
    });
    setDirty(true);
  };

  const handleSaveMaterial = async (event) => {
    event.preventDefault();
    if (!matForm || savingMat) return;

    const title = String(matForm.title || '').trim();
    if (!title) {
      notify('Page title is required.', 'error');
      return;
    }

    const downloads = (matForm.downloads || []).map((doc) => {
      const url = String(doc.url || '').trim();
      return {
        title:
          String(doc.title || '').trim() ||
          fileTitleFromName(doc.originalName) ||
          'Untitled document',
        description: String(doc.description || '').trim(),
        url,
        size: String(doc.size || '').trim(),
        originalName: String(doc.originalName || '').trim(),
        mimeType: String(doc.mimeType || '').trim(),
      };
    });

    const invalidDoc = downloads.find(
      (doc) => doc.url && !isAllowedStudyFileUrl(doc.url)
    );
    if (invalidDoc) {
      notify(
        `"${invalidDoc.title}" has an invalid PDF URL. Upload a PDF or use a https:// link.`,
        'error'
      );
      return;
    }

    const payload = {
      ...matForm,
      tabLabel: String(matForm.tabLabel || '').trim(),
      tabSub: String(matForm.tabSub || '').trim(),
      title,
      subtitle: String(matForm.subtitle || '').trim(),
      badge: String(matForm.badge || '').trim(),
      overview: String(matForm.overview || '').trim(),
      displayOrder: Number(matForm.displayOrder) || 0,
      sections: (matForm.sections || [])
        .map((section) => ({
          heading: String(section.heading || '').trim() || 'Untitled Section',
          description: String(section.description || '').trim(),
          items: (section.items || [])
            .map((item) => String(item || '').trim())
            .filter(Boolean),
        }))
        .filter((section) => section.heading || section.items.length > 0),
      downloads,
    };

    setSavingMat(true);
    try {
      await apiRequest(`/api/study/materials/${matForm.slug}`, {
        method: 'PUT',
        body: payload,
      });
      notify(`Updated "${payload.tabLabel || title}" successfully.`);
      setDirty(false);
      await load(matForm.slug);
      onDataChanged();
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSavingMat(false);
    }
  };

  const openCreateCollege = () => {
    setEditingCollegeId(null);
    setCollegeForm({
      ...emptyCollege,
      displayOrder: colleges.length + 1,
      isActive: true,
    });
    setCollegeModalOpen(true);
  };

  const openEditCollege = (col) => {
    setEditingCollegeId(col.id);
    setCollegeForm({
      ...emptyCollege,
      ...col,
      degreesText: (col.degrees || []).join(', '),
      isActive: col.isActive !== false,
    });
    setCollegeModalOpen(true);
  };

  const handleSaveCollege = async (event) => {
    event.preventDefault();
    if (savingCollege) return;
    setSavingCollege(true);
    try {
      const payload = {
        ...collegeForm,
        name: String(collegeForm.name || '').trim(),
        university: String(collegeForm.university || '').trim(),
        type: String(collegeForm.type || '').trim(),
        location: String(collegeForm.location || '').trim(),
        established: String(collegeForm.established || '').trim(),
        intakeSeats: String(collegeForm.intakeSeats || '').trim(),
        recognition: String(collegeForm.recognition || '').trim(),
        highlights: String(collegeForm.highlights || '').trim(),
        displayOrder: Number(collegeForm.displayOrder) || 0,
        isActive: Boolean(collegeForm.isActive),
        degrees: String(collegeForm.degreesText || '')
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      };
      if (editingCollegeId) {
        await apiRequest(`/api/study/colleges/${editingCollegeId}`, {
          method: 'PUT',
          body: payload,
        });
        notify('College updated.');
      } else {
        await apiRequest('/api/study/colleges', { method: 'POST', body: payload });
        notify('College added.');
      }
      setCollegeModalOpen(false);
      await load(selectedSlug);
      onDataChanged();
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSavingCollege(false);
    }
  };

  const handleDeleteCollege = async (id) => {
    if (!window.confirm('Delete this college entry?')) return;
    try {
      await apiRequest(`/api/study/colleges/${id}`, { method: 'DELETE' });
      notify('College deleted.');
      await load(selectedSlug);
      onDataChanged();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const visibleColleges = colleges.filter((col) => {
    const query = collegeSearch.trim().toLowerCase();
    if (!query) return true;
    return [col.name, col.university, col.location, col.type]
      .map((value) => String(value || '').toLowerCase())
      .join(' ')
      .includes(query);
  });

  const readyPdfCount = (matForm?.downloads || []).filter((doc) =>
    isAllowedStudyFileUrl(doc.url)
  ).length;
  const pendingPdfCount = (matForm?.downloads || []).filter(
    (doc) => !isAllowedStudyFileUrl(doc.url)
  ).length;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">Study Materials & Colleges</h2>
          <p className="text-[12.5px] text-slate-500">
            Manage study sections, curriculum modules, downloadable PDFs, and the pharmacy colleges
            directory that appear on the public Study Materials page.
          </p>
        </div>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <form onSubmit={handleSavePageHeader} className="space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="text-[14px] font-extrabold text-slate-900">
                Study Materials Page Header
              </h3>
              <p className="mt-0.5 text-[12px] text-slate-500">
                Edit the badge, title, and description shown at the top of the public page.
              </p>
            </div>
            <button
              type="submit"
              disabled={savingHeader}
              className="inline-flex items-center gap-2 rounded-lg bg-[#16627a] px-4 py-2 text-[12px] font-bold text-white transition hover:bg-[#135265] disabled:opacity-60"
            >
              <Save size={14} />
              {savingHeader ? 'Saving...' : 'Save Page Header'}
            </button>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[11.5px] font-bold text-slate-700">
                Top Badge
              </label>
              <input
                type="text"
                value={pageHeader.studyBadge}
                onChange={(event) =>
                  setPageHeader((prev) => ({ ...prev, studyBadge: event.target.value }))
                }
                placeholder="Academic & Curriculum Repository"
                className={inputClass}
              />
            </div>
            <div>
              <label className="mb-1 block text-[11.5px] font-bold text-slate-700">
                Page Title *
              </label>
              <input
                type="text"
                value={pageHeader.studyTitle}
                onChange={(event) =>
                  setPageHeader((prev) => ({ ...prev, studyTitle: event.target.value }))
                }
                placeholder="Pharmaceutical Study Materials"
                className={inputClass}
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-[11.5px] font-bold text-slate-700">
              Intro Description
            </label>
            <textarea
              rows={2}
              value={pageHeader.studyDescription}
              onChange={(event) =>
                setPageHeader((prev) => ({ ...prev, studyDescription: event.target.value }))
              }
              placeholder="Describe what students can find on this page..."
              className={inputClass}
            />
          </div>
        </form>
      </section>

      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200">
        <button
          type="button"
          onClick={() => handleTabChange('materials')}
          className={`inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-[13px] font-bold transition ${
            tab === 'materials'
              ? 'border-[#16627a] text-[#16627a]'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <BookOpen size={15} />
          Study Sections ({materials.length})
        </button>
        <button
          type="button"
          onClick={() => handleTabChange('colleges')}
          className={`inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-[13px] font-bold transition ${
            tab === 'colleges'
              ? 'border-[#16627a] text-[#16627a]'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Building2 size={15} />
          Pharmacy Colleges ({colleges.length})
        </button>
      </div>

      {loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          Loading study data...
        </div>
      ) : tab === 'materials' ? (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <aside className="space-y-2 lg:col-span-3">
            <div className="px-1">
              <h3 className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-slate-400">
                Choose a Section
              </h3>
              <p className="mt-1 text-[11.5px] leading-relaxed text-slate-500">
                Select a tab below to edit its content and PDF resources.
              </p>
            </div>
            {materials.map((material) => {
              const isSelected = selectedSlug === material.slug;
              const docs = (material.downloads || []).filter((doc) =>
                isAllowedStudyFileUrl(doc.url)
              ).length;
              return (
                <button
                  key={material.slug}
                  type="button"
                  onClick={() => handleSelectMaterial(material.slug)}
                  className={`w-full rounded-xl border p-3.5 text-left transition ${
                    isSelected
                      ? 'border-[#16627a] bg-[#16627a] text-white shadow-sm'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-[#16627a] hover:shadow-xs'
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    <span
                      className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                        isSelected ? 'bg-white/15 text-white' : 'bg-[#e4eff3] text-[#16627a]'
                      }`}
                    >
                      <BookOpen size={14} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[12.5px] font-extrabold leading-snug">
                        {material.tabLabel || material.title}
                      </span>
                      <span
                        className={`mt-0.5 block text-[10.5px] ${
                          isSelected ? 'text-white/75' : 'text-slate-400'
                        }`}
                      >
                        {material.tabSub || material.slug}
                      </span>
                      <span
                        className={`mt-2 block text-[10.5px] font-semibold ${
                          isSelected ? 'text-white/80' : 'text-slate-500'
                        }`}
                      >
                        {(material.sections || []).length} modules · {docs} PDF
                        {docs === 1 ? '' : 's'} ready
                      </span>
                    </span>
                  </div>
                </button>
              );
            })}
            {materials.length === 0 && (
              <div className="rounded-xl border border-dashed border-slate-300 bg-white p-4 text-[12px] text-slate-500">
                No study sections found.
              </div>
            )}
          </aside>

          <div className="lg:col-span-9">
            {matForm ? (
              <form
                onSubmit={handleSaveMaterial}
                className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
                  <div>
                    <h3 className="text-[15px] font-extrabold text-slate-900">
                      Edit: {matForm.tabLabel || matForm.title}
                    </h3>
                    <p className="mt-0.5 text-[12px] text-slate-500">
                      Update this section&apos;s tab label, headings, modules, and PDF library.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10.5px] font-bold ${
                        dirty
                          ? 'bg-amber-50 text-amber-700'
                          : 'bg-emerald-50 text-emerald-700'
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          dirty ? 'bg-amber-500' : 'bg-emerald-500'
                        }`}
                      />
                      {dirty ? 'Unsaved changes' : 'Saved'}
                    </span>
                    <a
                      href={`/study-materials?section=${encodeURIComponent(matForm.slug)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-[11.5px] font-bold text-slate-600 transition hover:border-[#16627a] hover:text-[#16627a]"
                    >
                      <ExternalLink size={13} />
                      Preview
                    </a>
                    <button
                      type="submit"
                      disabled={savingMat}
                      className="inline-flex items-center gap-2 rounded-lg bg-[#16627a] px-4 py-2 text-[12px] font-bold text-white transition hover:bg-[#135265] disabled:opacity-60"
                    >
                      <Save size={14} />
                      {savingMat ? 'Saving...' : 'Save Section'}
                    </button>
                  </div>
                </div>

                <div className="space-y-3">
                  <h4 className="text-[12px] font-extrabold uppercase tracking-[0.12em] text-slate-400">
                    Tab &amp; Content Heading
                  </h4>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-[11.5px] font-bold text-slate-700">
                        Tab Label
                      </label>
                      <input
                        type="text"
                        value={matForm.tabLabel || ''}
                        onChange={(event) => setMatField('tabLabel', event.target.value)}
                        placeholder="e.g. Diploma Syllabus"
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11.5px] font-bold text-slate-700">
                        Tab Sub-label
                      </label>
                      <input
                        type="text"
                        value={matForm.tabSub || ''}
                        onChange={(event) => setMatField('tabSub', event.target.value)}
                        placeholder="e.g. CTEVT 3-Year"
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                    <div className="sm:col-span-6">
                      <label className="mb-1 block text-[11.5px] font-bold text-slate-700">
                        Page Title *
                      </label>
                      <input
                        type="text"
                        value={matForm.title || ''}
                        onChange={(event) => setMatField('title', event.target.value)}
                        placeholder="Section title"
                        className={inputClass}
                      />
                    </div>
                    <div className="sm:col-span-3">
                      <label className="mb-1 block text-[11.5px] font-bold text-slate-700">
                        Badge
                      </label>
                      <input
                        type="text"
                        value={matForm.badge || ''}
                        onChange={(event) => setMatField('badge', event.target.value)}
                        placeholder="Academic Resource"
                        className={inputClass}
                      />
                    </div>
                    <div className="sm:col-span-3">
                      <label className="mb-1 block text-[11.5px] font-bold text-slate-700">
                        Display Order
                      </label>
                      <input
                        type="number"
                        value={matForm.displayOrder ?? 0}
                        onChange={(event) => setMatField('displayOrder', event.target.value)}
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-[11.5px] font-bold text-slate-700">
                      Subtitle
                    </label>
                    <input
                      type="text"
                      value={matForm.subtitle || ''}
                      onChange={(event) => setMatField('subtitle', event.target.value)}
                      placeholder="Short supporting line under the title"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-[11.5px] font-bold text-slate-700">
                      Overview
                    </label>
                    <textarea
                      rows={3}
                      value={matForm.overview || ''}
                      onChange={(event) => setMatField('overview', event.target.value)}
                      placeholder="Brief description of what this section covers..."
                      className={inputClass}
                    />
                  </div>
                </div>

                <div className="space-y-3 border-t border-slate-100 pt-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h4 className="text-[12px] font-extrabold uppercase tracking-[0.12em] text-slate-400">
                        Content Modules
                      </h4>
                      <p className="mt-0.5 text-[11.5px] text-slate-500">
                        Add subjects, chapters, or reference topics. Each module appears as a card
                        on the public page.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={addSection}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#16627a]/20 bg-[#e4eff3] px-3 py-2 text-[11.5px] font-bold text-[#16627a] transition hover:bg-[#d6e9f0]"
                    >
                      <PlusCircle size={14} />
                      Add Module
                    </button>
                  </div>

                  {(matForm.sections || []).map((section, idx) => {
                    const itemCount = (section.items || []).filter((item) =>
                      String(item).trim()
                    ).length;
                    return (
                      <div
                        key={idx}
                        className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4"
                      >
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#16627a] text-[10.5px] font-extrabold text-white">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <input
                            type="text"
                            value={section.heading || ''}
                            onChange={(event) =>
                              updateSection(idx, 'heading', event.target.value)
                            }
                            placeholder="Module heading"
                            className={`${inputClass} min-w-[180px] flex-1 font-bold`}
                          />
                          <span className="rounded-full bg-white px-2 py-1 text-[10px] font-bold text-slate-500">
                            {itemCount} {itemCount === 1 ? 'topic' : 'topics'}
                          </span>
                          <button
                            type="button"
                            onClick={() => moveSection(idx, -1)}
                            disabled={idx === 0}
                            aria-label="Move module up"
                            title="Move module up"
                            className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-500 transition hover:text-[#16627a] disabled:opacity-30"
                          >
                            <ArrowUp size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveSection(idx, 1)}
                            disabled={idx === (matForm.sections || []).length - 1}
                            aria-label="Move module down"
                            title="Move module down"
                            className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-500 transition hover:text-[#16627a] disabled:opacity-30"
                          >
                            <ArrowDown size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => removeSection(idx)}
                            aria-label="Remove module"
                            title="Remove module"
                            className="rounded-lg border border-slate-200 bg-white p-1.5 text-red-500 transition hover:bg-red-50 hover:text-red-700"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>

                        <input
                          type="text"
                          value={section.description || ''}
                          onChange={(event) =>
                            updateSection(idx, 'description', event.target.value)
                          }
                          placeholder="Optional short description for this module"
                          className={inputClass}
                        />

                        <div>
                          <textarea
                            rows={4}
                            value={(section.items || []).join('\n')}
                            onChange={(event) => updateSectionItems(idx, event.target.value)}
                            placeholder={'One topic per line...\nExample: Pharmaceutics I — Dosage Form Technology'}
                            className={`${inputClass} resize-y leading-relaxed`}
                          />
                          <p className="mt-1 text-[10.5px] text-slate-400">
                            Press Enter to add another topic. Empty lines are ignored when saved.
                          </p>
                        </div>
                      </div>
                    );
                  })}

                  {(matForm.sections || []).length === 0 && (
                    <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-[12px] text-slate-500">
                      No modules yet. Click &ldquo;Add Module&rdquo; to create the first one.
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={addSection}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-slate-300 py-2.5 text-[12px] font-bold text-slate-500 transition hover:border-[#16627a] hover:text-[#16627a]"
                  >
                    <Plus size={14} />
                    Add Another Module
                  </button>
                </div>

                <div className="space-y-3 border-t border-slate-100 pt-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h4 className="text-[12px] font-extrabold uppercase tracking-[0.12em] text-slate-400">
                        PDF Library
                      </h4>
                      <p className="mt-0.5 text-[11.5px] text-slate-500">
                        Upload PDFs for students to view and download on the public page. PDF only,
                        up to 25 MB each.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-red-50 px-2.5 py-1 text-[10.5px] font-bold text-red-600">
                        {readyPdfCount} ready
                      </span>
                      {pendingPdfCount > 0 && (
                        <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[10.5px] font-bold text-amber-700">
                          {pendingPdfCount} awaiting upload
                        </span>
                      )}
                      <DocumentUploader onUploaded={addDownload} label="Upload PDF" />
                      <button
                        type="button"
                        onClick={addManualDownload}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-[11.5px] font-bold text-slate-600 transition hover:border-[#16627a] hover:text-[#16627a]"
                      >
                        <Plus size={14} />
                        Add Link
                      </button>
                    </div>
                  </div>

                  {(matForm.downloads || []).map((doc, idx) => {
                    const hasFile = isAllowedStudyFileUrl(doc.url);
                    return (
                      <div
                        key={idx}
                        className="space-y-3 rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div className="flex min-w-0 items-center gap-2.5">
                            <span
                              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                                hasFile
                                  ? 'bg-red-50 text-red-600'
                                  : 'bg-amber-50 text-amber-600'
                              }`}
                            >
                              <FileText size={17} />
                            </span>
                            <div className="min-w-0">
                              <p className="truncate text-[12.5px] font-extrabold text-slate-900">
                                {doc.title || 'Untitled PDF resource'}
                              </p>
                              <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[10.5px] text-slate-500">
                                <span
                                  className={`inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 font-bold ${
                                    hasFile
                                      ? 'bg-emerald-50 text-emerald-700'
                                      : 'bg-amber-50 text-amber-700'
                                  }`}
                                >
                                  {hasFile && <CheckCircle2 size={10} />}
                                  {hasFile ? 'PDF ready' : 'No PDF attached'}
                                </span>
                                {doc.size && <span>{doc.size}</span>}
                              </p>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-1.5">
                            {hasFile && (
                              <a
                                href={resolveAssetUrl(doc.url)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-bold text-slate-600 transition hover:border-[#16627a] hover:text-[#16627a]"
                              >
                                <Eye size={13} />
                                Preview
                              </a>
                            )}
                            <DocumentUploader
                              variant="secondary"
                              label={hasFile ? 'Replace PDF' : 'Upload PDF'}
                              onUploaded={(uploaded) => replaceDownloadFile(idx, uploaded)}
                            />
                            <button
                              type="button"
                              onClick={() => moveDownload(idx, -1)}
                              disabled={idx === 0}
                              aria-label="Move PDF up"
                              title="Move PDF up"
                              className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-500 transition hover:text-[#16627a] disabled:opacity-30"
                            >
                              <ArrowUp size={14} />
                            </button>
                            <button
                              type="button"
                              onClick={() => moveDownload(idx, 1)}
                              disabled={idx === (matForm.downloads || []).length - 1}
                              aria-label="Move PDF down"
                              title="Move PDF down"
                              className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-500 transition hover:text-[#16627a] disabled:opacity-30"
                            >
                              <ArrowDown size={14} />
                            </button>
                            <button
                              type="button"
                              onClick={() => removeDownload(idx)}
                              aria-label="Remove PDF resource"
                              title="Remove PDF resource"
                              className="rounded-lg border border-slate-200 bg-white p-1.5 text-red-500 transition hover:bg-red-50 hover:text-red-700"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-12">
                          <input
                            type="text"
                            value={doc.title || ''}
                            onChange={(event) => updateDownload(idx, 'title', event.target.value)}
                            placeholder="Document title shown to students"
                            aria-label="PDF title"
                            className={`${inputClass} sm:col-span-6`}
                          />
                          <input
                            type="text"
                            value={doc.size || ''}
                            onChange={(event) => updateDownload(idx, 'size', event.target.value)}
                            placeholder="Size (e.g. 1.4 MB)"
                            aria-label="PDF file size"
                            className={`${inputClass} sm:col-span-2`}
                          />
                          <input
                            type="text"
                            value={doc.description || ''}
                            onChange={(event) =>
                              updateDownload(idx, 'description', event.target.value)
                            }
                            placeholder="Optional description or edition"
                            aria-label="PDF description"
                            className={`${inputClass} sm:col-span-4`}
                          />
                          <input
                            type="text"
                            value={doc.url || ''}
                            onChange={(event) => updateDownload(idx, 'url', event.target.value)}
                            placeholder="PDF URL — auto-filled after upload, or paste https://... link"
                            aria-label="PDF URL"
                            className={`${inputClass} font-mono text-[11px] sm:col-span-12`}
                          />
                        </div>
                      </div>
                    );
                  })}

                  {(matForm.downloads || []).length === 0 && (
                    <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-[12px] text-slate-500">
                      No PDF resources yet. Use &ldquo;Upload PDF&rdquo; above to add one.
                    </div>
                  )}

                  <p className="text-[11px] text-slate-400">
                    After uploading or editing a PDF resource, click &ldquo;Save Section&rdquo; to
                    publish it. Files remain available in the Media Library.
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 pt-4">
                  <span className="mr-auto text-[11.5px] text-slate-400">
                    {dirty ? 'You have unsaved changes.' : 'All changes saved.'}
                  </span>
                  <button
                    type="submit"
                    disabled={savingMat}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#16627a] px-5 py-2.5 text-[12.5px] font-bold text-white transition hover:bg-[#135265] disabled:opacity-60"
                  >
                    <Save size={14} />
                    {savingMat ? 'Saving...' : 'Save Section'}
                  </button>
                </div>
              </form>
            ) : (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-[12.5px] text-slate-500">
                Select a study section to edit its content.
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:max-w-sm">
              <Search
                size={15}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                value={collegeSearch}
                onChange={(event) => setCollegeSearch(event.target.value)}
                placeholder="Search colleges, cities, or universities..."
                aria-label="Search colleges"
                className={`${inputClass} pl-9`}
              />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[11.5px] font-semibold text-slate-500">
                Showing {visibleColleges.length} of {colleges.length}
              </span>
              <button
                type="button"
                onClick={openCreateCollege}
                className="inline-flex items-center gap-2 rounded-lg bg-[#16627a] px-4 py-2 text-[12.5px] font-bold text-white transition hover:bg-[#135265]"
              >
                <Plus size={15} />
                Add College
              </button>
            </div>
          </div>

          {visibleColleges.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-[12.5px] text-slate-500">
              {colleges.length === 0
                ? 'No colleges yet. Click "Add College" to create the first listing.'
                : 'No colleges match your search.'}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {visibleColleges.map((col) => (
                <article
                  key={col.id}
                  className={`space-y-3 rounded-2xl border border-slate-200 bg-white p-4 ${
                    col.isActive === false ? 'opacity-70' : ''
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="rounded-full bg-[#e4eff3] px-2 py-0.5 text-[10px] font-bold text-[#16627a]">
                          {col.university}
                        </span>
                        {col.isActive === false && (
                          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-500">
                            Hidden
                          </span>
                        )}
                        <span className="text-[10px] font-semibold text-slate-400">
                          Order #{col.displayOrder ?? 0}
                        </span>
                      </div>
                      <h3 className="mt-1.5 text-[14px] font-extrabold leading-snug text-slate-900">
                        {col.name}
                      </h3>
                      <p className="mt-1 text-[11.5px] text-slate-500">
                        {[col.location, col.type, col.established ? `Est. ${col.established}` : '']
                          .filter(Boolean)
                          .join(' · ')}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEditCollege(col)}
                        aria-label={`Edit ${col.name}`}
                        className="rounded-lg border border-slate-200 p-1.5 text-[#16627a] transition hover:bg-[#e4eff3]"
                      >
                        <Edit2 size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteCollege(col.id)}
                        aria-label={`Delete ${col.name}`}
                        className="rounded-lg border border-slate-200 p-1.5 text-red-600 transition hover:bg-red-50"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {(col.degrees || []).map((degree, idx) => (
                      <span
                        key={`${degree}-${idx}`}
                        className="rounded bg-slate-100 px-2 py-0.5 text-[10.5px] font-semibold text-slate-700"
                      >
                        {degree}
                      </span>
                    ))}
                    {col.intakeSeats && (
                      <span className="rounded bg-[#eef5ea] px-2 py-0.5 text-[10.5px] font-semibold text-[#4f7a4d]">
                        {col.intakeSeats}
                      </span>
                    )}
                  </div>
                  <p className="line-clamp-2 text-[12px] leading-relaxed text-slate-600">
                    {col.highlights}
                  </p>
                </article>
              ))}
            </div>
          )}
        </div>
      )}

      <ModalForm
        isOpen={collegeModalOpen}
        onClose={() => setCollegeModalOpen(false)}
        title={editingCollegeId ? 'Edit Pharmacy College' : 'Add Pharmacy College'}
        subtitle="Update the college details shown in the public directory."
      >
        <form onSubmit={handleSaveCollege} className="space-y-4">
          <div>
            <label className="mb-1 block text-[12px] font-bold text-slate-700">
              College Name *
            </label>
            <input
              type="text"
              required
              value={collegeForm.name}
              onChange={(event) => setCollegeForm({ ...collegeForm, name: event.target.value })}
              className={inputClass}
            />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[12px] font-bold text-slate-700">
                University / Board
              </label>
              <input
                type="text"
                value={collegeForm.university}
                onChange={(event) =>
                  setCollegeForm({ ...collegeForm, university: event.target.value })
                }
                className={inputClass}
              />
            </div>
            <div>
              <label className="mb-1 block text-[12px] font-bold text-slate-700">Type</label>
              <input
                type="text"
                value={collegeForm.type}
                onChange={(event) => setCollegeForm({ ...collegeForm, type: event.target.value })}
                className={inputClass}
              />
            </div>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-[12px] font-bold text-slate-700">Location</label>
              <input
                type="text"
                value={collegeForm.location}
                onChange={(event) =>
                  setCollegeForm({ ...collegeForm, location: event.target.value })
                }
                className={inputClass}
              />
            </div>
            <div>
              <label className="mb-1 block text-[12px] font-bold text-slate-700">
                Established
              </label>
              <input
                type="text"
                value={collegeForm.established}
                onChange={(event) =>
                  setCollegeForm({ ...collegeForm, established: event.target.value })
                }
                className={inputClass}
              />
            </div>
            <div>
              <label className="mb-1 block text-[12px] font-bold text-slate-700">
                Intake Seats
              </label>
              <input
                type="text"
                value={collegeForm.intakeSeats}
                onChange={(event) =>
                  setCollegeForm({ ...collegeForm, intakeSeats: event.target.value })
                }
                className={inputClass}
              />
            </div>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[12px] font-bold text-slate-700">
                Degrees (comma-separated)
              </label>
              <input
                type="text"
                value={collegeForm.degreesText}
                onChange={(event) =>
                  setCollegeForm({ ...collegeForm, degreesText: event.target.value })
                }
                placeholder="B.Pharm, M.Pharm"
                className={inputClass}
              />
            </div>
            <div>
              <label className="mb-1 block text-[12px] font-bold text-slate-700">
                Recognition
              </label>
              <input
                type="text"
                value={collegeForm.recognition}
                onChange={(event) =>
                  setCollegeForm({ ...collegeForm, recognition: event.target.value })
                }
                className={inputClass}
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-[12px] font-bold text-slate-700">
              Highlights
            </label>
            <textarea
              rows={3}
              value={collegeForm.highlights}
              onChange={(event) =>
                setCollegeForm({ ...collegeForm, highlights: event.target.value })
              }
              className={inputClass}
            />
          </div>
          <div className="grid grid-cols-1 items-end gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[12px] font-bold text-slate-700">
                Display Order
              </label>
              <input
                type="number"
                value={collegeForm.displayOrder ?? 0}
                onChange={(event) =>
                  setCollegeForm({ ...collegeForm, displayOrder: event.target.value })
                }
                className={inputClass}
              />
            </div>
            <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-[12px] font-bold text-slate-700">
              <input
                type="checkbox"
                checked={Boolean(collegeForm.isActive)}
                onChange={(event) =>
                  setCollegeForm({ ...collegeForm, isActive: event.target.checked })
                }
                className="h-4 w-4 accent-[#16627a]"
              />
              Show this college on the public page
            </label>
          </div>
          <div className="flex justify-end gap-2 border-t border-slate-200 pt-3">
            <button
              type="button"
              onClick={() => setCollegeModalOpen(false)}
              className="rounded-lg px-4 py-2 text-[13px] font-bold text-slate-600 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={savingCollege}
              className="rounded-lg bg-[#16627a] px-5 py-2 text-[13px] font-bold text-white hover:bg-[#135265] disabled:opacity-60"
            >
              {savingCollege ? 'Saving...' : editingCollegeId ? 'Update College' : 'Add College'}
            </button>
          </div>
        </form>
      </ModalForm>
    </div>
  );
}
