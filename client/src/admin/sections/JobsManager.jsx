import { useEffect, useRef, useState } from 'react';
import { Plus, Edit2, Trash2, Briefcase, Users, MapPin, Eye, EyeOff, FileText, Download, Mail, Phone, CalendarDays, Loader2, X } from 'lucide-react';
import { apiRequest, downloadFile, fetchFileBlob } from '../../services/api';
import ModalForm from '../components/ModalForm';

const emptyJob = {
  title: '',
  company: '',
  department: 'Quality Assurance',
  location: 'Kathmandu / Lalitpur',
  type: 'Full-time',
  salary: 'Negotiable (Industry Standard)',
  experience: '1-3 Years',
  qualification: 'B.Pharm / M.Pharm (NPC Registered)',
  deadline: 'November 30, 2026',
  openings: 1,
  description: '',
  responsibilitiesText: '',
  requirementsText: '',
  showInSidebar: true,
  isActive: true,
};

async function fetchJobsData() {
  const [jobsRes, appsRes] = await Promise.all([
    apiRequest('/api/jobs?all=true'),
    apiRequest('/api/jobs/applications/list'),
  ]);
  return {
    jobs: jobsRes.data || [],
    applications: appsRes.data || [],
  };
}

export default function JobsManager({ notify, onDataChanged }) {
  const [tab, setTab] = useState('jobs');
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyJob);
  const [saving, setSaving] = useState(false);
  const [downloadingId, setDownloadingId] = useState(null);
  const previewRequestRef = useRef(0);
  const previewUrlRef = useRef('');
  const [preview, setPreview] = useState({
    open: false,
    app: null,
    loading: false,
    url: '',
    mime: '',
    error: '',
  });

  const loadJobs = async () => {
    setLoading(true);
    try {
      const data = await fetchJobsData();
      setJobs(data.jobs);
      setApplications(data.applications);
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    fetchJobsData()
      .then((data) => {
        if (!active) return;
        setJobs(data.jobs);
        setApplications(data.applications);
      })
      .catch((err) => {
        if (active) notify(err.message, 'error');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [notify]);

  useEffect(() => () => {
    previewRequestRef.current += 1;
    if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...emptyJob });
    setModalOpen(true);
  };

  const openEdit = (job) => {
    setEditingId(job.id);
    setForm({
      ...job,
      responsibilitiesText: (job.responsibilities || []).join('\n'),
      requirementsText: (job.requirements || []).join('\n'),
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        department: form.department.trim(),
        responsibilities: form.responsibilitiesText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        requirements: form.requirementsText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
      };
      if (editingId) {
        await apiRequest(`/api/jobs/${editingId}`, { method: 'PUT', body: payload });
        notify('Job vacancy updated.');
      } else {
        await apiRequest('/api/jobs', { method: 'POST', body: payload });
        notify('Job vacancy created.');
      }
      setModalOpen(false);
      await loadJobs();
      onDataChanged();
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteJob = async (id) => {
    if (!window.confirm('Delete this job vacancy?')) return;
    try {
      await apiRequest(`/api/jobs/${id}`, { method: 'DELETE' });
      notify('Job vacancy deleted.');
      await loadJobs();
      onDataChanged();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const toggleActive = async (job) => {
    try {
      await apiRequest(`/api/jobs/${job.id}`, {
        method: 'PUT',
        body: { ...job, isActive: !job.isActive },
      });
      await loadJobs();
      onDataChanged();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const downloadResume = async (app) => {
    if (!app.resumeUrl || downloadingId) return;
    setDownloadingId(app.id);
    try {
      await downloadFile(app.resumeUrl, app.resumeOriginalName || 'candidate-cv');
    } catch (err) {
      notify(err.message || 'Could not download CV.', 'error');
    } finally {
      setDownloadingId(null);
    }
  };

  const closeResumePreview = () => {
    previewRequestRef.current += 1;
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = '';
    }
    setPreview({ open: false, app: null, loading: false, url: '', mime: '', error: '' });
  };

  const openResumePreview = async (app) => {
    if (!app.resumeUrl) return;
    const requestId = ++previewRequestRef.current;
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = '';
    }
    setPreview({ open: true, app, loading: true, url: '', mime: '', error: '' });
    try {
      const blob = await fetchFileBlob(app.resumeUrl);
      if (requestId !== previewRequestRef.current) return;
      const isPdf =
        blob.type === 'application/pdf' || /\.pdf$/i.test(app.resumeOriginalName || '');
      const previewBlob =
        isPdf && blob.type !== 'application/pdf'
          ? blob.slice(0, blob.size, 'application/pdf')
          : blob;
      const url = URL.createObjectURL(previewBlob);
      previewUrlRef.current = url;
      setPreview({
        open: true,
        app,
        loading: false,
        url,
        mime: isPdf ? 'application/pdf' : blob.type,
        error: '',
      });
    } catch (err) {
      if (requestId !== previewRequestRef.current) return;
      setPreview({
        open: true,
        app,
        loading: false,
        url: '',
        mime: '',
        error: err.message || 'Could not load CV preview.',
      });
    }
  };

  const updateAppStatus = async (id, status) => {
    try {
      await apiRequest(`/api/jobs/applications/${id}`, {
        method: 'PATCH',
        body: { status },
      });
      notify('Application status updated.');
      await loadJobs();
      onDataChanged();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const deleteApp = async (id) => {
    if (!window.confirm('Remove this application?')) return;
    try {
      await apiRequest(`/api/jobs/applications/${id}`, { method: 'DELETE' });
      notify('Application removed.');
      await loadJobs();
      onDataChanged();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const roleOptions = Array.from(
    new Set(jobs.map((job) => (job.department || '').trim()).filter(Boolean))
  ).sort((a, b) => a.localeCompare(b));
  const previewIsPdf =
    preview.mime === 'application/pdf' ||
    /\.pdf$/i.test(preview.app?.resumeOriginalName || preview.app?.resumeUrl || '');

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">Job Vacancies & Applications</h2>
          <p className="text-[12.5px] text-slate-500">
            Post pharmaceutical career openings and review submitted candidate applications.
          </p>
        </div>
        {tab === 'jobs' && (
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 bg-[#16627a] hover:bg-[#135265] text-white text-[13px] font-bold px-4 py-2 rounded-lg transition-colors"
          >
            <Plus size={16} />
            Post Job Vacancy
          </button>
        )}
      </div>

      <div className="flex items-center gap-2 border-b border-slate-200">
        <button
          type="button"
          onClick={() => setTab('jobs')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 text-[13px] font-bold border-b-2 transition-colors ${
            tab === 'jobs'
              ? 'border-[#16627a] text-[#16627a]'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Briefcase size={15} />
          Job Listings ({jobs.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('applications')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 text-[13px] font-bold border-b-2 transition-colors ${
            tab === 'applications'
              ? 'border-[#16627a] text-[#16627a]'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Users size={15} />
          Applications ({applications.length})
        </button>
      </div>

      {loading ? (
        <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-slate-500 text-sm">
          Loading career data...
        </div>
      ) : tab === 'jobs' ? (
        <div className="space-y-3">
          {jobs.map((job) => (
            <div
              key={job.id}
              className={`bg-white rounded-xl border p-4 flex flex-wrap items-center justify-between gap-4 ${
                job.isActive ? 'border-slate-200' : 'border-slate-200 opacity-60'
              }`}
            >
              <div className="flex-1 min-w-[240px]">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span className="text-[10.5px] font-bold px-2 py-0.5 rounded bg-teal-50 text-[#16627a]">
                    Role: {job.department || 'General'}
                  </span>
                  <span className="text-[10.5px] font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                    {job.type}
                  </span>
                  {job.showInSidebar && (
                    <span className="text-[10.5px] font-bold px-2 py-0.5 rounded bg-amber-50 text-amber-700">
                      Career Sidebar
                    </span>
                  )}
                </div>
                <h3 className="text-[15px] font-extrabold text-slate-900">{job.title}</h3>
                <p className="text-[12px] text-slate-500 flex items-center gap-2 mt-0.5">
                  <span className="font-semibold text-slate-700">{job.company}</span>
                  <span>•</span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin size={12} /> {job.location}
                  </span>
                  <span>•</span>
                  <span>Deadline: {job.deadline}</span>
                  {job.createdAt && (
                    <>
                      <span>•</span>
                      <span>
                        Posted: {new Date(job.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                      </span>
                    </>
                  )}
                </p>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => toggleActive(job)}
                  className="p-2 rounded-md border border-slate-200 hover:bg-slate-50 text-slate-600"
                  title={job.isActive ? 'Hide' : 'Activate'}
                >
                  {job.isActive ? <Eye size={14} /> : <EyeOff size={14} />}
                </button>
                <button
                  type="button"
                  onClick={() => openEdit(job)}
                  className="p-2 rounded-md border border-slate-200 hover:bg-slate-50 text-[#16627a]"
                >
                  <Edit2 size={14} />
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteJob(job.id)}
                  className="p-2 rounded-md border border-slate-200 hover:bg-red-50 text-red-600"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : applications.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-10 text-center text-slate-500 text-sm">
          No job applications received yet.
        </div>
      ) : (
        <div className="space-y-3">
          {applications.map((app) => (
            <div
              key={app.id}
              className="bg-white rounded-xl border border-slate-200 p-4 flex flex-wrap items-start justify-between gap-4"
            >
              <div className="flex-1 min-w-[240px]">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span className="text-[13px] font-extrabold text-slate-900">
                    {app.applicantName}
                  </span>
                  {app.npcNumber && (
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                      NPC: {app.npcNumber}
                    </span>
                  )}
                </div>
                <p className="text-[12px] font-bold text-[#16627a]">
                  Applied for: {app.jobTitle} ({app.jobCompany})
                  {app.jobDepartment ? ` · Role: ${app.jobDepartment}` : ''}
                </p>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 mt-2 text-[11.5px] text-slate-600">
                  {app.email ? (
                    <a href={`mailto:${app.email}`} className="inline-flex items-center gap-1 font-semibold text-[#16627a] hover:underline">
                      <Mail size={12} /> {app.email}
                    </a>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-slate-400"><Mail size={12} /> No email</span>
                  )}
                  {app.phone ? (
                    <a href={`tel:${app.phone}`} className="inline-flex items-center gap-1 font-semibold text-slate-700 hover:text-[#16627a]">
                      <Phone size={12} /> {app.phone}
                    </a>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-slate-400"><Phone size={12} /> No phone</span>
                  )}
                  {app.qualification && <span>Qualification: {app.qualification}</span>}
                  {app.createdAt && (
                    <span className="inline-flex items-center gap-1 text-slate-500">
                      <CalendarDays size={12} />
                      {new Date(app.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                    </span>
                  )}
                </div>
                {app.coverNote && (
                  <p className="text-[12px] text-slate-600 mt-2 bg-slate-50 p-2.5 rounded-md border border-slate-100 whitespace-pre-wrap">
                    {app.coverNote}
                  </p>
                )}
                <div className="mt-2.5 flex flex-wrap items-center gap-2">
                  {app.resumeUrl ? (
                    <>
                      <button
                        type="button"
                        onClick={() => openResumePreview(app)}
                        disabled={preview.loading && preview.app?.id === app.id}
                        className="inline-flex items-center gap-2 rounded-lg border border-[#16627a]/25 bg-[#e4eff3]/50 px-3 py-2 text-[11.5px] font-bold text-[#16627a] transition-colors hover:bg-[#d7e8ee] disabled:opacity-60"
                        title="Preview candidate CV"
                      >
                        {preview.loading && preview.app?.id === app.id ? (
                          <Loader2 size={14} className="animate-spin" />
                        ) : (
                          <FileText size={14} />
                        )}
                        <span className="max-w-[260px] truncate">{app.resumeOriginalName || 'Candidate CV'}</span>
                        <span className="inline-flex items-center gap-1 rounded-md bg-white/70 px-1.5 py-0.5 text-[10.5px] font-extrabold">
                          <Eye size={12} /> View CV
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => downloadResume(app)}
                        disabled={downloadingId === app.id}
                        className="rounded-lg border border-slate-200 p-2 text-slate-600 transition-colors hover:bg-slate-50 disabled:opacity-60"
                        title="Download CV"
                        aria-label="Download CV"
                      >
                        {downloadingId === app.id ? (
                          <Loader2 size={14} className="animate-spin" />
                        ) : (
                          <Download size={14} />
                        )}
                      </button>
                    </>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-amber-700 bg-amber-50 border border-amber-200 rounded-md px-2.5 py-1.5">
                      <FileText size={12} /> No CV attached
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <select
                  value={app.status}
                  onChange={(e) => updateAppStatus(app.id, e.target.value)}
                  className="border border-slate-200 rounded-md px-2.5 py-1.5 text-[12px] font-semibold"
                >
                  <option value="pending">Pending</option>
                  <option value="reviewed">Reviewed</option>
                  <option value="shortlisted">Shortlisted</option>
                  <option value="rejected">Rejected</option>
                </select>
                <button
                  type="button"
                  onClick={() => deleteApp(app.id)}
                  className="p-2 rounded-md border border-slate-200 hover:bg-red-50 text-red-600"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ModalForm
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Edit Job Vacancy' : 'Post Job Vacancy'}
        subtitle="Provide role details, eligibility, and responsibilities."
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[12px] font-bold text-slate-700 mb-1">Job Title *</label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full border border-slate-200 rounded-md px-3 py-2 text-[13px]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-bold text-slate-700 mb-1">Company / Organization *</label>
              <input
                type="text"
                required
                value={form.company}
                onChange={(e) => setForm({ ...form, company: e.target.value })}
                className="w-full border border-slate-200 rounded-md px-3 py-2 text-[13px]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[12px] font-bold text-slate-700 mb-1">Role / Department *</label>
              <input
                type="text"
                required
                list="job-role-options"
                value={form.department}
                onChange={(e) => setForm({ ...form, department: e.target.value })}
                className="w-full border border-slate-200 rounded-md px-3 py-2 text-[13px]"
              />
              <datalist id="job-role-options">
                {roleOptions.map((role) => (
                  <option key={role} value={role} />
                ))}
              </datalist>
            </div>
            <div>
              <label className="block text-[12px] font-bold text-slate-700 mb-1">Location</label>
              <input
                type="text"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                className="w-full border border-slate-200 rounded-md px-3 py-2 text-[13px]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-bold text-slate-700 mb-1">Job Type</label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                className="w-full border border-slate-200 rounded-md px-3 py-2 text-[13px]"
              >
                <option value="Full-time">Full-time</option>
                <option value="Part-time">Part-time</option>
                <option value="Contract">Contract</option>
                <option value="Internship">Internship</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[12px] font-bold text-slate-700 mb-1">Salary</label>
              <input
                type="text"
                value={form.salary}
                onChange={(e) => setForm({ ...form, salary: e.target.value })}
                className="w-full border border-slate-200 rounded-md px-3 py-2 text-[13px]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-bold text-slate-700 mb-1">Experience</label>
              <input
                type="text"
                value={form.experience}
                onChange={(e) => setForm({ ...form, experience: e.target.value })}
                className="w-full border border-slate-200 rounded-md px-3 py-2 text-[13px]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-bold text-slate-700 mb-1">Deadline</label>
              <input
                type="text"
                value={form.deadline}
                onChange={(e) => setForm({ ...form, deadline: e.target.value })}
                className="w-full border border-slate-200 rounded-md px-3 py-2 text-[13px]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div className="sm:col-span-3">
              <label className="block text-[12px] font-bold text-slate-700 mb-1">Qualification</label>
              <input
                type="text"
                value={form.qualification}
                onChange={(e) => setForm({ ...form, qualification: e.target.value })}
                className="w-full border border-slate-200 rounded-md px-3 py-2 text-[13px]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-bold text-slate-700 mb-1">Openings</label>
              <input
                type="number"
                min={1}
                value={form.openings}
                onChange={(e) => setForm({ ...form, openings: Number(e.target.value) })}
                className="w-full border border-slate-200 rounded-md px-3 py-2 text-[13px]"
              />
            </div>
          </div>

          <div>
            <label className="block text-[12px] font-bold text-slate-700 mb-1">Description</label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full border border-slate-200 rounded-md px-3 py-2 text-[13px]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[12px] font-bold text-slate-700 mb-1">
                Responsibilities (one per line)
              </label>
              <textarea
                rows={4}
                value={form.responsibilitiesText}
                onChange={(e) => setForm({ ...form, responsibilitiesText: e.target.value })}
                className="w-full border border-slate-200 rounded-md px-3 py-2 text-[12.5px]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-bold text-slate-700 mb-1">
                Requirements (one per line)
              </label>
              <textarea
                rows={4}
                value={form.requirementsText}
                onChange={(e) => setForm({ ...form, requirementsText: e.target.value })}
                className="w-full border border-slate-200 rounded-md px-3 py-2 text-[12.5px]"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-5 pt-1">
            <label className="inline-flex items-center gap-2 text-[12.5px] font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={Boolean(form.showInSidebar)}
                onChange={(e) => setForm({ ...form, showInSidebar: e.target.checked })}
              />
              Show in Home Career Sidebar
            </label>
            <label className="inline-flex items-center gap-2 text-[12.5px] font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={Boolean(form.isActive)}
                onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
              />
              Active
            </label>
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
              {saving ? 'Saving...' : editingId ? 'Update Job' : 'Post Job'}
            </button>
          </div>
        </form>
      </ModalForm>

      {preview.open && preview.app && (
        <div
          className="fixed inset-0 z-[300] flex items-center justify-center bg-slate-900/70 p-4 backdrop-blur-sm"
          onClick={closeResumePreview}
        >
          <div
            className="flex h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label={`CV preview for ${preview.app.applicantName}`}
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-4 py-3 sm:px-5">
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#e4eff3] text-[#16627a]">
                  <FileText size={18} />
                </span>
                <div className="min-w-0">
                  <p className="text-[13px] font-extrabold text-slate-900">Candidate CV</p>
                  <p className="truncate text-[11.5px] text-slate-500">
                    {preview.app.applicantName} · {preview.app.resumeOriginalName || 'Candidate CV'}
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => downloadResume(preview.app)}
                  disabled={downloadingId === preview.app.id}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11.5px] font-bold text-slate-600 hover:bg-slate-50 disabled:opacity-60"
                  title="Download CV"
                >
                  {downloadingId === preview.app.id ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : (
                    <Download size={14} />
                  )}
                  <span className="hidden sm:inline">Download CV</span>
                </button>
                <button
                  type="button"
                  onClick={closeResumePreview}
                  className="rounded-lg p-2 text-slate-500 hover:bg-slate-200/70 hover:text-slate-800"
                  aria-label="Close CV preview"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            <div className="relative min-h-0 flex-1 bg-slate-100">
              {preview.loading && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-slate-500">
                  <Loader2 size={24} className="animate-spin text-[#16627a]" />
                  <p className="text-[12.5px] font-semibold">Loading CV preview...</p>
                </div>
              )}

              {!preview.loading && preview.error && (
                <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
                  <FileText size={32} className="text-slate-300" />
                  <div>
                    <p className="text-[13px] font-extrabold text-slate-800">Unable to preview this CV</p>
                    <p className="mt-1 text-[12px] text-slate-500">{preview.error}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => openResumePreview(preview.app)}
                    className="rounded-lg bg-[#16627a] px-4 py-2 text-[12px] font-bold text-white hover:bg-[#135265]"
                  >
                    Try Again
                  </button>
                </div>
              )}

              {!preview.loading && !preview.error && preview.url && previewIsPdf && (
                <iframe
                  src={preview.url}
                  title={`CV preview for ${preview.app.applicantName}`}
                  className="h-full w-full border-0 bg-white"
                />
              )}

              {!preview.loading && !preview.error && preview.url && !previewIsPdf && (
                <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
                  <FileText size={32} className="text-slate-300" />
                  <div>
                    <p className="text-[13px] font-extrabold text-slate-800">Inline preview is not available for this file type</p>
                    <p className="mt-1 max-w-md text-[12px] text-slate-500">
                      {preview.app.resumeOriginalName || 'This CV'} must be downloaded to open in its native application. PDF files can be previewed directly here.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => downloadResume(preview.app)}
                    disabled={downloadingId === preview.app.id}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#16627a] px-4 py-2 text-[12px] font-bold text-white hover:bg-[#135265] disabled:opacity-60"
                  >
                    {downloadingId === preview.app.id ? (
                      <Loader2 size={14} className="animate-spin" />
                    ) : (
                      <Download size={14} />
                    )}
                    Download CV
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
