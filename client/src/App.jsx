import { useState, useEffect } from 'react';
import { Navigate, Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import RegisterModal from './components/RegisterModal';
import SearchModal from './components/SearchModal';
import StudyMaterialModal from './components/StudyMaterialModal';
import AdminApp from './admin/AdminApp';

// Dedicated Web Pages
import HomePage from './pages/HomePage';
import NewsNoticePage from './pages/NewsNoticePage';
import StudyMaterialsPage from './pages/StudyMaterialsPage';
import JobVacancyPage from './pages/JobVacancyPage';
import BlogPage from './pages/BlogPage';
import BlogPitchPage from './pages/BlogPitchPage';
import AboutPage from './pages/AboutPage';
import ContentDetailRoute from './pages/ContentDetailRoute';
import JobDetailRoute from './pages/JobDetailRoute';
import ResearchPage from './pages/ResearchPage';
import ResearchDetailPage from './pages/ResearchDetailPage';
import NewsletterUnsubscribePage from './pages/NewsletterUnsubscribePage';

const ROUTE_BY_TAB = {
  Home: '/',
  'News & Notice': '/news',
  'Study Materials': '/study-materials',
  'Job Vacancy': '/jobs',
  Blog: '/blog',
  About: '/about',
  Research: '/research',
};

function getActiveTabFromPath(pathname) {
  if (pathname.startsWith('/news')) return 'News & Notice';
  if (pathname.startsWith('/study-materials')) return 'Study Materials';
  if (pathname.startsWith('/jobs')) return 'Job Vacancy';
  if (pathname.startsWith('/blog')) return 'Blog';
  if (pathname.startsWith('/about')) return 'About';
  if (pathname.startsWith('/research')) return 'News & Notice';
  return 'Home';
}

function isDetailPath(pathname) {
  return (
    /^\/(news|research|updates|notices|highlights|jobs)\/[^/]+/.test(pathname) ||
    /^\/blog\/(?!pitch\/?$)[^/]+/.test(pathname)
  );
}

function PublicSite() {
  const navigate = useNavigate();
  const location = useLocation();
  const activeTab = getActiveTabFromPath(location.pathname);
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchInitialQuery, setSearchInitialQuery] = useState('');
  const [isStudyMaterialModalOpen, setIsStudyMaterialModalOpen] = useState(false);
  const [studyMaterialTab, setStudyMaterialTab] = useState('syllabus-diploma');

  // Theme State with localStorage & OS preference support
  const [theme, setTheme] = useState(() => {
    if (typeof window !== 'undefined') {
      const savedTheme = localStorage.getItem('pharma_theme');
      if (savedTheme) return savedTheme;
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    return 'light';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('pharma_theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleOpenSearchWithQuery = (query = '') => {
    setSearchInitialQuery(query);
    setIsSearchOpen(true);
  };

  const handleOpenStudyMaterial = (tabId = 'syllabus-diploma') => {
    setStudyMaterialTab(tabId);
    navigate(`/study-materials?section=${encodeURIComponent(tabId)}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigatePage = (pageName) => {
    const targetRoute = ROUTE_BY_TAB[pageName] || '/';
    navigate(targetRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const getDetailOrigin = (fallbackPath) => {
    if (isDetailPath(location.pathname)) {
      return location.state?.from || fallbackPath;
    }
    return `${location.pathname}${location.search}`;
  };

  const openDetail = (path, fallbackPath) => {
    navigate(path, { state: { from: getDetailOrigin(fallbackPath) } });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectJob = (job) => {
    if (!job?.id) return;
    openDetail(`/jobs/${encodeURIComponent(job.id)}`, '/jobs');
  };

  // Open any article/post detail at its own refresh-safe URL.
  const handleSelectArticle = (article) => {
    if (!article) return;

    if (article.isJob || article.company) {
      handleSelectJob(article);
      return;
    }

    if (article.contentType === 'research') {
      handleSelectPaper(article);
      return;
    }
    if (article.contentType === 'update') {
      handleSelectUpdate(article);
      return;
    }
    if (article.contentType === 'highlight') {
      openDetail(`/highlights/${encodeURIComponent(article.id ?? article.slug)}`, '/');
      return;
    }
    if (article.contentType === 'notice') {
      openDetail(`/notices/${encodeURIComponent(article.id ?? article.slug)}`, '/');
      return;
    }
    if (article.contentType === 'news' || article.authority) {
      openDetail(`/news/${encodeURIComponent(article.id ?? article.slug)}`, '/news');
      return;
    }
    if (article.contentType === 'blog' || article.slug) {
      openDetail(`/blog/${encodeURIComponent(article.slug)}`, '/blog');
      return;
    }

    navigate('/about');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectPaper = (paper) => {
    if (!paper) return;
    openDetail(`/research/${encodeURIComponent(paper.id ?? paper.slug)}`, '/research');
  };

  const handleSelectUpdate = (update) => {
    if (!update) return;
    openDetail(`/updates/${encodeURIComponent(update.id)}`, '/');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f0f4f7] dark:bg-[#0b1120] text-slate-800 dark:text-slate-100 antialiased font-sans transition-colors duration-200">
      {/* Site Header: Logo, Social Icons, Dark/Light Mode, Search trigger, Navigation bar */}
      <Header
        onOpenSearch={() => handleOpenSearchWithQuery('')}
        activeTab={activeTab}
        setActiveTab={handleNavigatePage}
        onOpenStudyMaterial={handleOpenStudyMaterial}
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      {/* Dynamic Main Body based on Active Route */}
      <main className="flex-1">
        <div className="max-w-[1140px] mx-auto px-4 py-5 w-full">
          <Routes>
            <Route
              path="/"
              element={
                <HomePage
                  onSelectArticle={handleSelectArticle}
                  onSelectPaper={handleSelectPaper}
                  onSelectUpdate={handleSelectUpdate}
                  onSelectJob={handleSelectJob}
                  onNavigatePage={handleNavigatePage}
                  onOpenStudyMaterial={handleOpenStudyMaterial}
                />
              }
            />
            <Route
              path="/news"
              element={<NewsNoticePage onSelectNotice={handleSelectArticle} />}
            />
            <Route
              path="/news/:id"
              element={<ContentDetailRoute kind="news" onSelectArticle={handleSelectArticle} />}
            />
            <Route
              path="/study-materials"
              element={<StudyMaterialsPage initialSection={studyMaterialTab} />}
            />
            <Route
              path="/jobs"
              element={<JobVacancyPage onSelectJob={handleSelectJob} />}
            />
            <Route
              path="/jobs/:jobId"
              element={<JobDetailRoute onSelectJob={handleSelectJob} />}
            />
            <Route path="/blog" element={<BlogPage />} />
            <Route path="/blog/pitch" element={<BlogPitchPage />} />
            <Route path="/blog/:slug" element={<BlogPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/research" element={<ResearchPage />} />
            <Route path="/research/:id" element={<ResearchDetailPage />} />
            <Route path="/newsletter/unsubscribe" element={<NewsletterUnsubscribePage />} />
            <Route
              path="/updates/:id"
              element={<ContentDetailRoute kind="update" onSelectArticle={handleSelectArticle} />}
            />
            <Route
              path="/notices/:id"
              element={<ContentDetailRoute kind="notice" onSelectArticle={handleSelectArticle} />}
            />
            <Route
              path="/highlights/:id"
              element={<ContentDetailRoute kind="highlight" onSelectArticle={handleSelectArticle} />}
            />
            <Route path="/post" element={<Navigate to="/news" replace />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </main>

      {/* Site Footer */}
      <Footer />

      {/* Interactive Modals */}
      <RegisterModal
        isOpen={isRegisterOpen}
        onClose={() => setIsRegisterOpen(false)}
      />

      {isSearchOpen && (
        <SearchModal
          isOpen={isSearchOpen}
          onClose={() => setIsSearchOpen(false)}
          initialQuery={searchInitialQuery}
          onOpenStudyMaterial={handleOpenStudyMaterial}
          onSelectItem={(item) => {
            if (item.contentType === 'study') {
              handleOpenStudyMaterial(item.slug);
            } else if (item.isJob || item.contentType === 'job') {
              handleSelectJob(item);
            } else if (item.contentType === 'research') {
              handleSelectPaper(item);
            } else {
              handleSelectArticle(item);
            }
          }}
        />
      )}

      <StudyMaterialModal
        isOpen={isStudyMaterialModalOpen}
        onClose={() => setIsStudyMaterialModalOpen(false)}
        initialTab={studyMaterialTab}
      />
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/admin/*" element={<AdminApp />} />
      <Route path="/*" element={<PublicSite />} />
    </Routes>
  );
}
