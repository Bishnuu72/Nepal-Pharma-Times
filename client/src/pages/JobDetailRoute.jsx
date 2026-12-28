import { useMemo } from 'react';
import { ArrowLeft, Briefcase, Loader2 } from 'lucide-react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useSiteData } from '../context/SiteDataContext';
import DetailModal from '../components/DetailModal';
import JobVacancyPage from './JobVacancyPage';

export default function JobDetailRoute({ onSelectJob }) {
  const { jobId } = useParams();
  const { data, loading } = useSiteData();
  const location = useLocation();
  const navigate = useNavigate();
  const job = useMemo(
    () => (data.jobs || []).find((item) => String(item.id) === String(jobId)),
    [data.jobs, jobId]
  );
  const backPath = location.state?.from || '/jobs';

  const handleClose = () => {
    navigate(backPath);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (!job && loading) {
    return (
      <div className="flex min-h-[45vh] flex-col items-center justify-center gap-3 text-slate-500">
        <Loader2 size={28} className="animate-spin text-[#16627a]" />
        <p className="text-[13px] font-semibold">Loading job details...</p>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-slate-200 bg-white px-6 py-14 text-center shadow-xs">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#eef5ea] text-[#5d8557]">
          <Briefcase size={26} />
        </div>
        <h1 className="mt-4 text-[24px] font-extrabold text-slate-900">Job not found</h1>
        <p className="mx-auto mt-2 max-w-md text-[13px] leading-relaxed text-slate-500">
          This vacancy may have been closed, removed, or the link may be incorrect.
        </p>
        <button
          type="button"
          onClick={() => navigate('/jobs', { replace: true })}
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#16627a] px-5 py-2.5 text-[11.5px] font-extrabold text-white transition hover:bg-[#0e586c]"
        >
          <ArrowLeft size={14} /> Back to all jobs
        </button>
      </div>
    );
  }

  return (
    <>
      <JobVacancyPage onSelectJob={onSelectJob} />
      <DetailModal key={job.id} isOpen onClose={handleClose} item={{ ...job, isJob: true }} />
    </>
  );
}
