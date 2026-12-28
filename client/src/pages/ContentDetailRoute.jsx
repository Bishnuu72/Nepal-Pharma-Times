import { useMemo } from 'react';
import { ArrowLeft, FileText, Loader2 } from 'lucide-react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useSiteData } from '../context/SiteDataContext';
import { resolveDetailArticle } from '../utils/contentDetail';
import PostDetailPage from './PostDetailPage';

const FALLBACK_PATHS = {
  news: '/news',
  research: '/',
  update: '/',
  notice: '/',
  highlight: '/',
};

const BACK_LABELS = {
  news: 'Back to all posts',
  research: 'Back to home',
  update: 'Back to home',
  notice: 'Back to home',
  highlight: 'Back to home',
};

export default function ContentDetailRoute({ kind, onSelectArticle }) {
  const { id } = useParams();
  const { data, loading } = useSiteData();
  const location = useLocation();
  const navigate = useNavigate();
  const fallbackPath = FALLBACK_PATHS[kind] || '/';
  const article = useMemo(() => resolveDetailArticle(kind, id, data), [kind, id, data]);

  const handleBack = () => {
    const target = location.state?.from || fallbackPath;
    navigate(target, { replace: !location.state?.from });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (!article && loading) {
    return (
      <div className="flex min-h-[45vh] flex-col items-center justify-center gap-3 text-slate-500">
        <Loader2 size={28} className="animate-spin text-[#16627a]" />
        <p className="text-[13px] font-semibold">Loading article...</p>
      </div>
    );
  }

  if (!article) {
    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-slate-200 bg-white px-6 py-14 text-center shadow-xs">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#e4eff3] text-[#16627a]">
          <FileText size={26} />
        </div>
        <h1 className="mt-4 text-[24px] font-extrabold text-slate-900">Article not found</h1>
        <p className="mx-auto mt-2 max-w-md text-[13px] leading-relaxed text-slate-500">
          This post may have been removed, unpublished, or the link may be incorrect.
        </p>
        <button
          type="button"
          onClick={() => navigate(fallbackPath, { replace: true })}
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#16627a] px-5 py-2.5 text-[11.5px] font-extrabold text-white transition hover:bg-[#0e586c]"
        >
          <ArrowLeft size={14} /> {kind === 'news' ? 'Back to News & Notice' : 'Back to Home'}
        </button>
      </div>
    );
  }

  return (
    <PostDetailPage
      key={`${kind}-${article.id ?? id}`}
      article={article}
      onSelectArticle={onSelectArticle}
      onBack={handleBack}
      onHome={() => {
        navigate('/');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }}
      backLabel={BACK_LABELS[kind] || 'Back'}
    />
  );
}
