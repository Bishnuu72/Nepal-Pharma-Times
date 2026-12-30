import { useEffect, useMemo, useState } from 'react';
import {
  Clock,
  User,
  MessageSquare,
  Share2,
  Check,
  ArrowLeft,
  Bookmark,
  Camera,
  ChevronRight,
  Eye,
  Heart,
  Newspaper,
} from 'lucide-react';
import { prepareArticleHtml, toEditableHtml } from '../utils/blogContent';
import { apiRequest, resolveAssetUrl } from '../services/api';
import { useSiteData } from '../context/SiteDataContext';
import { getVisitorId } from '../utils/visitor';
import { sortNewsLatest } from '../data/newsCategories';
import AdSlot from '../components/AdSlot';
import BlogComments from '../components/BlogComments';

const NEWS_AD_INQUIRY = 'News & Notice advertising inquiry — Nepal Pharma Times';

const RECENT_POSTS_FALLBACK = [
  {
    id: 'rp-1',
    title: 'Latest Pharma News: Innovations in Quality Controls & Vaccine Manufacturing',
    category: 'BREAKING NEWS',
    categoryColor: 'text-[#e63946]',
    date: 'May 26, 2026',
    image: '/images/hero-lab.jpg',
    author: 'NPT Bureau',
    excerpt: 'Regional pharmaceutical leaders gather in Kathmandu to outline new safety protocols and indigenous vaccine cold-chain infrastructure across the Himalayan belt.',
    fullContent: 'Nepal Pharma Times reports: In a landmark regulatory assembly held at Kathmandu, delegates from DDA, domestic manufacturing associations, and regional biotechnology researchers established standardized procedures for continuous automation in vaccine formulation and high-speed blister validation. Stringent bio-equivalence benchmarks were confirmed to ensure international parity.',
  },
  {
    id: 'rp-2',
    title: 'DDA GMP Guidelines 2026 Mandates Electronic Batch Records for All Units',
    category: 'REGULATORY',
    categoryColor: 'text-purple-600',
    date: 'June 12, 2026',
    image: '/images/news-price-cap.jpg',
    author: 'Regulatory Affairs Desk',
    excerpt: 'Department of Drug Administration mandates WHO-standard electronic batch records and automated cleanroom air handling for all domestic formulation units.',
    fullContent: 'Under newly gazetted directives, all pharmaceutical manufacturing plants licensed in Nepal must complete validation audits for paperless computerized data management. This move aims to prevent data integrity anomalies and streamline audit dossiers for international prequalification.',
  },
  {
    id: 'rp-3',
    title: 'Essential Medicines Price Cap: Revised MRP for 50 Life-Saving Drugs',
    category: 'POLICY & PRICING',
    categoryColor: 'text-emerald-600',
    date: 'June 09, 2026',
    image: '/images/news-interview.jpg',
    author: 'Health Economics Cell',
    excerpt: 'Government revises maximum retail price (MRP) for 50 vital life-saving drugs to ensure affordability and universal accessibility.',
    fullContent: 'The Ministry of Health and Population alongside DDA released the updated benchmark pricing schedule covering 50 life-saving medications, including essential insulin formulations, antihypertensives, and critical emergency antibiotics. Commercial retail pharmacies have been granted a 30-day window to update price labeling.',
  },
  {
    id: 'rp-4',
    title: 'Exclusive Interview: DDA Director General on Digital Regulation Roadmap',
    category: 'INTERVIEW',
    categoryColor: 'text-amber-600',
    date: 'May 05, 2026',
    image: '/images/news-workshop.jpg',
    author: 'B. K. Sharma',
    excerpt: 'Director General discusses regulatory reforms, modern GMP compliance, and the future roadmap for Nepalese pharmaceutical self-reliance.',
    fullContent: 'The Director General outlined the upcoming integration of national pharmacovigilance databases with regional hospital clinical pharmacy departments. The digital portal enables real-time ADR (Adverse Drug Reaction) reporting directly from community practitioners.',
  },
  {
    id: 'rp-5',
    title: 'National Medicines Laboratory Expands HPLC-MS Quality Testing Protocols',
    category: 'LABORATORY',
    categoryColor: 'text-blue-600',
    date: 'April 24, 2026',
    image: '/images/hero-lab.jpg',
    author: 'Quality Science Team',
    excerpt: 'NML introduces advanced toxicological testing and impurity profiling for imported excipients and active pharmaceutical ingredients.',
    fullContent: 'To protect consumer safety, NML has commissioned state-of-the-art liquid chromatography-mass spectrometry instruments to detect trace solvent residues, nitrosamines, and diethylene glycol contaminants in oral formulations.',
  },
];

export default function PostDetailPage({ article, onSelectArticle, onBack, onHome, backLabel = 'Back to all posts' }) {
  const { data } = useSiteData();
  const newsAds = data.siteContents?.adBanners?.news || {};
  const editorialEmail =
    data.siteContents?.general?.footerEmail ||
    data.siteContents?.about?.contactInfo?.email ||
    'info@nepalpharmatimes.com.np';

  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);
  const [fontSize, setFontSize] = useState('normal');
  const [newsDetail, setNewsDetail] = useState({ id: null, data: null });
  const [engagement, setEngagement] = useState({
    id: null,
    liked: false,
    likesCount: 0,
    comments: [],
  });
  const [likeBusy, setLikeBusy] = useState(false);
  const [likeError, setLikeError] = useState('');

  const rawPost = article || RECENT_POSTS_FALLBACK[0];
  const isNewsArticle = Boolean(rawPost?.authority) || rawPost?.contentType === 'news';
  const newsId =
    isNewsArticle && /^\d+$/.test(String(rawPost?.id || '')) ? String(rawPost.id) : null;
  const fetchedDetail = newsDetail.id === newsId ? newsDetail.data : null;
  const currentPost =
    fetchedDetail != null ? { ...rawPost, ...fetchedDetail } : rawPost;

  const rawArticleContent = currentPost.fullContent || currentPost.content || '';
  const articleHtml = useMemo(
    () => prepareArticleHtml(toEditableHtml(rawArticleContent)).html,
    [rawArticleContent]
  );
  const galleryImages = Array.isArray(currentPost.galleryImages)
    ? currentPost.galleryImages.filter(Boolean)
    : [];
  const extraGalleryImages = galleryImages.filter((url) => url !== currentPost.image);
  const articleFontSize = fontSize === 'small' ? '13px' : fontSize === 'large' ? '17px' : '15px';

  const hasEngagement = engagement.id === newsId;
  const activeEngagement = hasEngagement
    ? engagement
    : {
        id: newsId,
        liked: Boolean(rawPost?.liked),
        likesCount: Number(rawPost?.likesCount || 0),
        comments: [],
      };
  const liked = activeEngagement.liked;
  const likesCount = activeEngagement.likesCount;
  const comments = hasEngagement
    ? activeEngagement.comments
    : Array.isArray(fetchedDetail?.comments)
      ? fetchedDetail.comments
      : [];
  const commentsCount = hasEngagement
    ? activeEngagement.comments.length
    : fetchedDetail
      ? Number(fetchedDetail.commentsCount ?? fetchedDetail.comments?.length ?? 0)
      : Number(rawPost?.commentsCount ?? rawPost?.comments ?? 0);
  const totalLikes = isNewsArticle ? likesCount : Number(rawPost?.likesCount || 0);

  const relatedNews = useMemo(() => {
    const source = data.newsNotices || [];
    if (source.length === 0) return RECENT_POSTS_FALLBACK;
    return sortNewsLatest(source)
      .filter((item) => String(item.id) !== String(rawPost?.id))
      .slice(0, 5)
      .map((item) => ({ ...item, categoryColor: 'text-[#16627a]' }));
  }, [data.newsNotices, rawPost?.id]);

  useEffect(() => {
    if (!newsId) return undefined;
    let cancelled = false;
    const visitorId = getVisitorId();
    apiRequest(`/api/posts/news/${newsId}?visitorId=${encodeURIComponent(visitorId)}`)
      .then((res) => {
        if (cancelled) return;
        const next = res?.data || null;
        setNewsDetail({ id: newsId, data: next });
        setLikeError('');
        if (next) {
          setEngagement({
            id: newsId,
            liked: Boolean(next.liked),
            likesCount: Number(next.likesCount || 0),
            comments: Array.isArray(next.comments) ? next.comments : [],
          });
        }
      })
      .catch(() => {
        if (!cancelled) setNewsDetail({ id: newsId, data: null });
      });
    return () => {
      cancelled = true;
    };
  }, [newsId]);

  const handleShare = () => {
    setCopied(true);
    navigator.clipboard?.writeText(window.location.href);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleLike = async () => {
    if (!newsId || likeBusy) return;
    setLikeBusy(true);
    setLikeError('');
    try {
      const res = await apiRequest(`/api/posts/news/${newsId}/like`, {
        method: 'POST',
        body: { visitorId: getVisitorId() },
      });
      setEngagement((prev) => {
        const base =
          prev.id === newsId
            ? prev
            : {
                id: newsId,
                liked: Boolean(rawPost?.liked),
                likesCount: Number(rawPost?.likesCount || 0),
                comments: [],
              };
        return {
          ...base,
          id: newsId,
          liked: Boolean(res.data?.liked),
          likesCount: Number(res.data?.likesCount || 0),
        };
      });
    } catch (err) {
      setLikeError(err.message || 'Could not update like. Please try again.');
    } finally {
      setLikeBusy(false);
    }
  };

  const handleCommentAdded = (newComment) => {
    setEngagement((prev) => {
      const base =
        prev.id === newsId
          ? prev
          : {
              id: newsId,
              liked,
              likesCount,
              comments,
            };
      return { ...base, id: newsId, comments: [newComment, ...(base.comments || [])] };
    });
  };

  const getFontSizeClass = () => {
    if (fontSize === 'small') return 'text-[13px] leading-relaxed';
    if (fontSize === 'large') return 'text-[17px] leading-loose';
    return 'text-[15px] leading-relaxed';
  };

  return (
    <div className="pb-12 max-w-[1140px] mx-auto animate-fadeIn">
      {/* Breadcrumb Navigation Bar */}
      <div className="flex items-center justify-between py-3 mb-4 border-b border-slate-200 dark:border-slate-800 text-[12px] text-slate-500 dark:text-slate-400">
        <div className="flex items-center gap-1.5 overflow-hidden min-w-0">
          <button
            type="button"
            onClick={onHome || onBack}
            className="hover:text-[#16627a] dark:hover:text-[#8be8c4] font-bold flex items-center gap-1 transition-colors"
          >
            <ArrowLeft size={14} />
            <span>Home</span>
          </button>
          <ChevronRight size={13} className="text-slate-400" />
          <span className="text-[#16627a] dark:text-[#8be8c4] font-semibold">{currentPost.category || 'News'}</span>
          <ChevronRight size={13} className="text-slate-400 hidden sm:inline" />
          <span className="truncate max-w-[320px] hidden sm:inline">{currentPost.title}</span>
        </div>

        <button
          type="button"
          onClick={onBack}
          className="inline-flex flex-shrink-0 items-center gap-1 text-[11.5px] font-bold text-[#16627a] dark:text-[#8be8c4] hover:underline"
        >
          &larr; {backLabel}
        </button>
      </div>

      {isNewsArticle && (
        <div className="mb-6">
          <AdSlot email={editorialEmail} ad={newsAds.banner} inquirySubject={NEWS_AD_INQUIRY} />
        </div>
      )}

      {/* Main 2-Column Layout: Left Post Content + Right Recent Posts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* ========================================================== */}
        {/* LEFT COLUMN: Main Post View (~68% width on lg)             */}
        {/* ========================================================== */}
        <article className="lg:col-span-8 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 sm:p-7 shadow-xs">
          {/* Featured Image */}
          {currentPost.image && (
            <div className="w-full h-[260px] sm:h-[380px] md:h-[420px] rounded-xl overflow-hidden mb-5 bg-slate-100 dark:bg-slate-800 shadow-sm">
              <img
                src={resolveAssetUrl(currentPost.image)}
                alt={currentPost.title}
                className="w-full h-full object-cover"
              />
            </div>
          )}

          {/* Category Tag */}
          <div className="mb-2.5">
            <span className="inline-block bg-[#e63946] text-white text-[11px] font-extrabold uppercase tracking-wider px-3 py-1 rounded shadow-2xs">
              {currentPost.category || 'Breaking News'}
            </span>
          </div>

          {/* Main Post Headline */}
          <h1 className="text-2xl sm:text-3xl md:text-[32px] font-black text-slate-900 dark:text-white leading-tight tracking-tight mb-4">
            {currentPost.title}
          </h1>

          {/* Meta Info Bar: Date, Views, Likes, Comments, Author, Font Size Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 py-3 border-y border-slate-100 dark:border-slate-800 text-[12px] text-slate-500 dark:text-slate-400 mb-6">
            <div className="flex flex-wrap items-center gap-4">
              {currentPost.date && (
                <span className="flex items-center gap-1.5 font-medium">
                  <Clock size={14} className="text-[#16627a] dark:text-[#8be8c4]" />
                  <span>{currentPost.date}</span>
                </span>
              )}
              {isNewsArticle && (
                <span className="flex items-center gap-1.5 font-medium" aria-label={`${currentPost.viewsCount || 0} views`}>
                  <Eye size={14} className="text-[#16627a] dark:text-[#8be8c4]" />
                  <span>{currentPost.viewsCount || 0} views</span>
                </span>
              )}
              <span
                className="flex items-center gap-1.5 font-medium"
                aria-label={`${totalLikes} likes`}
              >
                <Heart size={14} className="text-[#16627a] dark:text-[#8be8c4]" />
                <span>{totalLikes} Likes</span>
              </span>
              <span className="flex items-center gap-1.5 font-medium">
                <MessageSquare size={14} className="text-[#16627a] dark:text-[#8be8c4]" />
                <span>{isNewsArticle ? commentsCount : Number(currentPost.comments || 0)} Comments</span>
              </span>
              <span className="flex items-center gap-1.5 font-medium">
                <User size={14} className="text-[#16627a] dark:text-[#8be8c4]" />
                <span>{currentPost.author || 'NPT Bureau'}</span>
              </span>
            </div>

            {/* Font Resize A- / A+ Controls & Actions */}
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-semibold text-slate-400 mr-1 select-none">Text:</span>
              <button
                type="button"
                onClick={() => setFontSize('small')}
                className={`px-2 py-0.5 rounded text-[11px] font-extrabold transition-colors ${fontSize === 'small' ? 'bg-[#16627a] text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'}`}
                title="Smaller text"
              >
                A-
              </button>
              <button
                type="button"
                onClick={() => setFontSize('normal')}
                className={`px-2 py-0.5 rounded text-[11px] font-extrabold transition-colors ${fontSize === 'normal' ? 'bg-[#16627a] text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'}`}
                title="Default text"
              >
                A
              </button>
              <button
                type="button"
                onClick={() => setFontSize('large')}
                className={`px-2 py-0.5 rounded text-[11px] font-extrabold transition-colors ${fontSize === 'large' ? 'bg-[#16627a] text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'}`}
                title="Larger text"
              >
                A+
              </button>

              <button
                type="button"
                onClick={() => setSaved(!saved)}
                className={`p-1.5 rounded-full ml-2 transition-colors ${saved ? 'text-[#16627a] bg-[#e4eff3]' : 'text-slate-400 hover:text-[#16627a]'}`}
                title="Bookmark article"
              >
                <Bookmark size={15} fill={saved ? 'currentColor' : 'none'} />
              </button>
              <button
                type="button"
                onClick={handleShare}
                className="p-1.5 text-slate-400 hover:text-[#16627a] transition-colors"
                title="Share link"
              >
                {copied ? <Check size={15} className="text-[#2ea466]" /> : <Share2 size={15} />}
              </button>
            </div>
          </div>

          {/* Description & Article Body Content */}
          <div className="space-y-4 text-slate-700 dark:text-slate-200">
            {/* Lead Excerpt */}
            {(currentPost.description || currentPost.excerpt || currentPost.subtitle) && (
              <p className="text-[15px] sm:text-[16px] font-bold text-slate-800 dark:text-slate-100 border-l-4 border-[#16627a] pl-4 py-1.5 bg-[#f0f7f9] dark:bg-slate-800/80 rounded-r-lg leading-relaxed">
                {currentPost.description || currentPost.excerpt || currentPost.subtitle}
              </p>
            )}

            {/* Full Article Content (sanitized rich text) */}
            {articleHtml ? (
              <div
                className="blog-article-html"
                style={{ fontSize: articleFontSize }}
                dangerouslySetInnerHTML={{ __html: articleHtml }}
              />
            ) : (
              <div className={getFontSizeClass()}>
                <p className="mb-4">
                  The Department of Drug Administration (DDA) together with the Ministry of Health and Population continues to enforce strict safety, bio-availability, and pricing standards across all domestic formulations and imported finished pharmaceuticals to protect public health.
                </p>
              </div>
            )}
          </div>

          {extraGalleryImages.length > 0 && (
            <section
              className="mt-8 border-t border-slate-100 pt-6 dark:border-slate-800"
              aria-label="Article photo gallery"
            >
              <div className="mb-3 flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                <Camera size={14} className="text-[#16627a] dark:text-[#8be8c4]" />
                <span>
                  Photo Gallery · {extraGalleryImages.length}{' '}
                  {extraGalleryImages.length === 1 ? 'Photo' : 'Photos'}
                </span>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {extraGalleryImages.map((url, idx) => (
                  <img
                    key={`${url}-${idx}`}
                    src={resolveAssetUrl(url)}
                    alt={`${currentPost.title} photo ${idx + 2}`}
                    loading="lazy"
                    className="aspect-[4/3] w-full rounded-xl border border-slate-200 object-cover dark:border-slate-800"
                  />
                ))}
              </div>
            </section>
          )}

          {isNewsArticle && newsId && (
            <BlogComments
              key={newsId}
              endpoint={`/api/posts/news/${newsId}/comments`}
              idPrefix="news-comment"
              comments={comments}
              onCommentAdded={handleCommentAdded}
              headerAction={
                <div className="flex flex-col items-end gap-1">
                  <button
                    type="button"
                    onClick={handleLike}
                    disabled={likeBusy || !newsId}
                    aria-pressed={liked}
                    aria-label={liked ? 'Unlike this news post' : 'Like this news post'}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[11.5px] font-extrabold transition disabled:opacity-60 ${
                      liked
                        ? 'border-[#e2572b]/40 bg-[#e2572b]/10 text-[#c9481f] dark:border-[#f59e77]/40 dark:bg-[#e2572b]/20 dark:text-[#ffb08f]'
                        : 'border-slate-200 bg-white text-slate-600 hover:border-[#e2572b]/40 hover:text-[#c9481f] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                    }`}
                  >
                    <Heart size={14} className={liked ? 'fill-current' : ''} />
                    <span>{likeBusy ? 'Saving' : liked ? 'Liked' : 'Like'}</span>
                    <span className="tabular-nums">{likesCount}</span>
                  </button>
                  {likeError && (
                    <p role="alert" className="text-[10.5px] font-semibold text-red-600 dark:text-red-400">
                      {likeError}
                    </p>
                  )}
                </div>
              }
            />
          )}

          {/* Social Share Bar at bottom */}
          <div className="mt-8 pt-5 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-[12px] font-bold text-slate-500 uppercase tracking-wider">
              Share This Post:
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
              <a
                href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(typeof window !== 'undefined' ? window.location.href : '')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 whitespace-nowrap bg-[#1877F2] text-white px-3 py-1.5 rounded text-[11.5px] font-bold hover:opacity-90 transition-opacity"
              >
                Facebook
              </a>
              <a
                href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(currentPost.title)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 whitespace-nowrap bg-black dark:bg-slate-800 text-white px-3 py-1.5 rounded text-[11.5px] font-bold hover:opacity-90 transition-opacity"
              >
                X (Twitter)
              </a>
              <button
                type="button"
                onClick={handleShare}
                className="inline-flex items-center gap-1.5 whitespace-nowrap bg-[#16627a] text-white px-3 py-1.5 rounded text-[11.5px] font-bold hover:bg-[#135265] transition-colors"
              >
                {copied ? <Check size={13} /> : <Share2 size={13} />}
                <span>{copied ? 'Copied' : 'Copy Link'}</span>
              </button>
            </div>
          </div>
        </article>

        {/* ========================================================== */}
        {/* RIGHT SIDEBAR: Ad, Recent Posts, Trending Topics            */}
        {/* ========================================================== */}
        <aside className="lg:col-span-4 space-y-6">
          {isNewsArticle && (
            <AdSlot
              variant="sidebar"
              email={editorialEmail}
              ad={newsAds.sidebar}
              inquirySubject={NEWS_AD_INQUIRY}
            />
          )}

          {/* Recent Posts Card Container */}
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs">
            {/* Header */}
            <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 flex items-center justify-between">
              <h2 className="text-[13.5px] font-extrabold uppercase tracking-wider text-slate-900 dark:text-white">
                Recent Posts
              </h2>
              <span className="w-2 h-2 rounded-full bg-[#e63946]" />
            </div>

            {/* List of Recent Posts */}
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {relatedNews.length === 0 && (
                <p className="px-4 py-5 text-center text-[11.5px] text-slate-400">No other posts yet.</p>
              )}
              {relatedNews.map((post) => (
                <button
                  key={post.id}
                  type="button"
                  data-recent-post
                  onClick={() => onSelectArticle?.(post)}
                  className="group flex w-full cursor-pointer gap-3 p-3.5 text-left transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#16627a] dark:hover:bg-slate-800/60 dark:focus-visible:ring-[#8be8c4]"
                >
                  {/* Thumbnail Image */}
                  <span className="block h-16 w-20 flex-shrink-0 overflow-hidden rounded-md bg-slate-100 dark:bg-slate-800">
                    {post.image ? (
                      <img
                        src={resolveAssetUrl(post.image)}
                        alt={post.title}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        loading="lazy"
                      />
                    ) : (
                      <span className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#0f4c5c] via-[#16627a] to-[#3f7d6b]">
                        <Newspaper size={20} className="text-white/60" />
                      </span>
                    )}
                  </span>

                  {/* Title & Metadata */}
                  <span className="block min-w-0 flex-1">
                    <span className={`mb-0.5 block text-[9.5px] font-extrabold uppercase tracking-wider ${post.categoryColor || 'text-[#e63946]'}`}>
                      {post.category}
                    </span>
                    <span className="line-clamp-2 block text-[12.5px] font-bold leading-snug text-slate-900 transition-colors group-hover:text-[#16627a] dark:text-slate-100 dark:group-hover:text-[#8be8c4]">
                      {post.title}
                    </span>
                    <span className="mt-1 flex items-center gap-1 text-[10.5px] text-slate-400">
                      <Clock size={11} />
                      <span>{post.date}</span>
                    </span>
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Quick Category Tags Widget */}
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 shadow-xs">
            <h3 className="text-[12.5px] font-extrabold uppercase tracking-wider text-slate-900 dark:text-white mb-3 pb-2 border-b border-slate-100 dark:border-slate-800">
              Trending Topics
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {['DDA Guidelines', 'Price Cap 50 Medicines', 'QA/QC Jobs', 'Bioequivalence', 'Nepal Pharmacy Council', 'CTEVT Diploma', 'WHO-GMP'].map((tag) => (
                <span
                  key={tag}
                  className="text-[11px] font-semibold text-[#16627a] dark:text-[#8be8c4] bg-[#e4eff3] dark:bg-slate-800 px-2.5 py-1 rounded-md"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
