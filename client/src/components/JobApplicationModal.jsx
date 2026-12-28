import { useRef, useState } from 'react';
import {
  X,
  Upload,
  FileText,
  CheckCircle2,
  Loader2,
  AlertCircle,
  User,
  Mail,
  Phone,
  Briefcase,
  Trash2,
} from 'lucide-react';
import { apiRequest } from '../services/api';

const inputCls =
  'w-full border border-slate-200 bg-white rounded-lg px-3 py-2.5 text-[13px] text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#16627a] focus:ring-2 focus:ring-[#16627a]/15 transition-colors';
const labelCls = 'block text-[11px] font-bold text-slate-600 uppercase tracking-wide mb-1.5';

export default function JobApplicationModal({ job, onClose, onApplied }) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [qualification, setQualification] = useState('');
  const [npcNumber, setNpcNumber] = useState('');
  const [coverNote, setCoverNote] = useState('');
  const [cvFile, setCvFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const fileInputRef = useRef(null);

  if (!job) return null;

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    const allowedExt = /\.(pdf|doc|docx)$/i.test(file.name);
    if (!allowedExt) {
      setError('Please upload your CV as a PDF, DOC, or DOCX file.');
      e.target.value = '';
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError('CV file must be 10 MB or smaller.');
      e.target.value = '';
      return;
    }
    setCvFile(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!cvFile) {
      setError('Please upload your CV before submitting your application.');
      return;
    }
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('applicantName', fullName.trim());
      formData.append('email', email.trim());
      formData.append('phone', phone.trim());
      formData.append('qualification', qualification.trim());
      formData.append('npcNumber', npcNumber.trim());
      formData.append('coverNote', coverNote.trim());
      formData.append('cv', cvFile);

      await apiRequest(`/api/jobs/${job.id}/apply`, {
        method: 'POST',
        body: formData,
        token: '',
      });
      setSubmitted(true);
      onApplied?.(job);
    } catch (err) {
      setError(err.message || 'Could not submit your application. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[220] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[92vh] w-full max-w-[620px] flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={`Apply for ${job.title}`}
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 bg-gradient-to-r from-[#094454] to-[#16627a] px-5 py-4 text-white sm:px-6">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-widest text-[#b7f4dc]">
              <Briefcase size={11} />
              Job Application
            </div>
            <h2 className="mt-1.5 break-words text-lg font-extrabold leading-tight">{job.title}</h2>
            <p className="mt-0.5 break-words text-[12px] text-white/75">{job.company}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex-shrink-0 rounded-full p-1.5 text-white/70 transition-colors hover:bg-white/10 hover:text-white"
            aria-label="Close application form"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 sm:p-6">
          {submitted ? (
            <div className="flex flex-col items-center justify-center gap-3 py-8 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#eef5ea] text-[#5d8557]">
                <CheckCircle2 size={34} />
              </div>
              <h3 className="text-lg font-extrabold text-slate-900">Application Submitted</h3>
              <p className="max-w-sm text-[12.5px] leading-relaxed text-slate-600">
                Thank you, {fullName || 'candidate'}. Your application for{' '}
                <span className="font-bold text-slate-800">{job.title}</span> at {job.company} has
                been received along with your CV. Our recruitment team will review your profile and
                contact you if shortlisted.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-2 inline-flex items-center gap-2 rounded-lg bg-[#16627a] px-5 py-2.5 text-[12.5px] font-bold text-white transition-colors hover:bg-[#135265]"
              >
                Done
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="rounded-lg border border-[#bcd5de] bg-[#e4eff3]/50 px-3.5 py-2.5 text-[12px] leading-relaxed text-[#475569] dark:border-[#2a4a59] dark:bg-[#12242e] dark:text-[#cbd5e1]">
                Enter your name, email, phone number, and upload your CV to apply. Fields marked * are required.
              </div>

              {error && (
                <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-[12px] font-semibold text-red-700 dark:border-red-800/60 dark:bg-red-950/40 dark:text-red-200">
                  <AlertCircle size={15} className="mt-0.5 flex-shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div>
                <label htmlFor="job-app-name" className={labelCls}>
                  <span className="inline-flex items-center gap-1.5">
                    <User size={12} className="text-[#16627a]" />
                    Full Name *
                  </span>
                </label>
                <input
                  id="job-app-name"
                  type="text"
                  required
                  maxLength={150}
                  autoComplete="name"
                  placeholder="Your full name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className={inputCls}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="job-app-email" className={labelCls}>
                    <span className="inline-flex items-center gap-1.5">
                      <Mail size={12} className="text-[#16627a]" />
                      Email Address *
                    </span>
                  </label>
                  <input
                    id="job-app-email"
                    type="email"
                    required
                    maxLength={190}
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label htmlFor="job-app-phone" className={labelCls}>
                    <span className="inline-flex items-center gap-1.5">
                      <Phone size={12} className="text-[#16627a]" />
                      Phone Number *
                    </span>
                  </label>
                  <input
                    id="job-app-phone"
                    type="tel"
                    required
                    maxLength={25}
                    autoComplete="tel"
                    placeholder="+977 98XXXXXXXX"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className={inputCls}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="job-app-cv" className={labelCls}>
                  <span className="inline-flex items-center gap-1.5">
                    <FileText size={12} className="text-[#16627a]" />
                    Upload CV / Resume *
                  </span>
                </label>
                <input
                  ref={fileInputRef}
                  id="job-app-cv"
                  type="file"
                  accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                  onChange={handleFileChange}
                  className="hidden"
                />
                {cvFile ? (
                  <div className="flex items-center justify-between gap-3 rounded-lg border border-[#bcd5de] bg-[#eef5ea] px-3.5 py-2.5 dark:border-[#2a4a59]">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <FileText size={18} className="flex-shrink-0 text-[#16627a] dark:text-[#8be8c4]" />
                      <div className="min-w-0">
                        <div className="truncate text-[12.5px] font-bold text-slate-800">{cvFile.name}</div>
                        <div className="text-[10.5px] text-slate-500">
                          {(cvFile.size / 1024).toFixed(0)} KB · Ready to upload
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setCvFile(null);
                        if (fileInputRef.current) fileInputRef.current.value = '';
                      }}
                      className="rounded-md p-1.5 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600"
                      title="Remove CV"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex w-full flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed border-[#16627a]/35 bg-slate-50 px-4 py-5 text-center transition-colors hover:border-[#16627a] hover:bg-[#e4eff3]/40 dark:border-[#3d6d80] dark:bg-[#0f1b2d] dark:hover:border-[#8be8c4]"
                  >
                    <Upload size={20} className="text-[#16627a] dark:text-[#8be8c4]" />
                    <span className="text-[12.5px] font-bold text-[#16627a] dark:text-[#8be8c4]">Choose CV file</span>
                    <span className="text-[10.5px] text-slate-500 dark:text-slate-400">PDF, DOC, or DOCX · up to 10 MB</span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="job-app-qual" className={labelCls}>Highest Qualification</label>
                  <input
                    id="job-app-qual"
                    type="text"
                    maxLength={150}
                    placeholder="e.g. B.Pharm / M.Pharm"
                    value={qualification}
                    onChange={(e) => setQualification(e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label htmlFor="job-app-npc" className={labelCls}>NPC Registration No.</label>
                  <input
                    id="job-app-npc"
                    type="text"
                    maxLength={80}
                    placeholder="Optional"
                    value={npcNumber}
                    onChange={(e) => setNpcNumber(e.target.value)}
                    className={inputCls}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="job-app-cover" className={labelCls}>Short Cover Note</label>
                <textarea
                  id="job-app-cover"
                  rows={3}
                  maxLength={2000}
                  placeholder="Briefly tell the employer why you are a good fit (optional)"
                  value={coverNote}
                  onChange={(e) => setCoverNote(e.target.value)}
                  className={inputCls}
                />
              </div>

              <div className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={submitting}
                  className="rounded-lg px-4 py-2.5 text-[12.5px] font-bold text-slate-600 transition-colors hover:bg-slate-100 disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#16627a] px-5 py-2.5 text-[12.5px] font-bold text-white shadow-xs transition-colors hover:bg-[#135265] disabled:opacity-60"
                >
                  {submitting ? <Loader2 size={15} className="animate-spin" /> : <Upload size={15} />}
                  {submitting ? 'Submitting Application...' : 'Submit Application'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
