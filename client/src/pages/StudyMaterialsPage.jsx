import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Award,
  BookOpen,
  Building2,
  Calendar,
  Download,
  Eye,
  FileText,
  GraduationCap,
  Library,
  MapPin,
  Pill,
  Scale,
  Search,
  Users,
  X,
} from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import { resolveAssetUrl } from '../services/api';
import StudyPdfViewer from '../components/StudyPdfViewer';
import {
  getPdfDownloadFilename,
  isAllowedStudyFileUrl,
  normalizeStudyMaterial,
} from '../utils/studyMaterials';

const TAB_META = {
  'syllabus-diploma': {
    label: 'Diploma Syllabus',
    sub: 'CTEVT 3-Year',
    icon: GraduationCap,
  },
  'syllabus-bachelor': {
    label: 'Bachelor (B.Pharm)',
    sub: '4-Year University',
    icon: BookOpen,
  },
  'medicine-info': {
    label: 'Medicine Informations',
    sub: 'Formulary & Drugs',
    icon: Pill,
  },
  jurisprudence: {
    label: 'Jurisprudence (Acts)',
    sub: 'Laws & DDA Codes',
    icon: Scale,
  },
  colleges: {
    label: 'Pharmacy Colleges',
    sub: 'Accredited Institutes',
    icon: Building2,
  },
};

const FALLBACK_HERO = {
  badge: 'Academic & Curriculum Repository',
  title: 'Pharmaceutical Study Materials',
  description:
    'Official CTEVT and University curricula, National Drug Formulary monographs, pharmaceutical statutory acts (Drug Act 2035), and accredited pharmacy college directories across Nepal.',
};

const FALLBACK_COLLEGE_MATERIAL = {
  slug: 'colleges',
  tabLabel: 'Pharmacy Colleges',
  tabSub: 'Accredited Institutes',
  title: 'Accredited Pharmacy Colleges in Nepal',
  subtitle: 'Directory of Institutions offering B.Pharm, M.Pharm, Pharm.D and Diploma in Nepal',
  badge: 'Academic Directory',
  overview:
    'Comprehensive directory of educational institutions recognized by the Nepal Pharmacy Council (NPC) and affiliated with national universities and CTEVT.',
  sections: [],
  downloads: [],
  displayOrder: 99,
};

function getTabMeta(slug) {
  return (
    TAB_META[slug] || {
      label: 'Study Section',
      sub: 'Academic Resource',
      icon: BookOpen,
    }
  );
}

function getUniversityLabel(name) {
  return String(name || '')
    .replace(/\s*\([^)]*\)\s*/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function scrollToElementOnMobile(element) {
  if (!element || typeof window === 'undefined') return;
  if (!window.matchMedia('(max-width: 767px)').matches) return;
  const top = element.getBoundingClientRect().top + window.scrollY - 12;
  window.scrollTo({ top, behavior: 'smooth' });
}

export default function StudyMaterialsPage({ initialSection = 'syllabus-diploma' }) {
  const { data } = useSiteData();
  const [searchParams, setSearchParams] = useSearchParams();
  const [collegeSearch, setCollegeSearch] = useState('');
  const [universityFilter, setUniversityFilter] = useState('All');
  const [previewDoc, setPreviewDoc] = useState(null);
  const contentRef = useRef(null);
  const shouldScrollToContentRef = useRef(false);

  const pages = data.siteContents?.pages || {};
  const hero = {
    badge: pages.studyBadge || FALLBACK_HERO.badge,
    title: pages.studyTitle || FALLBACK_HERO.title,
    description: pages.studyDescription || FALLBACK_HERO.description,
  };

  const { materialMap, tabs } = useMemo(() => {
    const map = {};
    const content = data.studyMaterialsContent || {};
    for (const [slug, raw] of Object.entries(content)) {
      const material = normalizeStudyMaterial({ ...(raw || {}), slug });
      if (material) map[slug] = material;
    }

    const sourceList =
      Array.isArray(data.studyMaterialsList) && data.studyMaterialsList.length > 0
        ? data.studyMaterialsList
        : Object.values(map);

    const orderedList = [...sourceList].sort(
      (a, b) =>
        Number(a?.displayOrder ?? a?.display_order ?? 0) -
        Number(b?.displayOrder ?? b?.display_order ?? 0)
    );

    const resultTabs = [];
    const seen = new Set();
    for (const item of orderedList) {
      const slug = String(item?.slug || '').trim();
      if (!slug || seen.has(slug)) continue;
      const material = normalizeStudyMaterial({ ...(map[slug] || {}), ...(item || {}), slug });
      if (!material) continue;
      if (!map[slug]) map[slug] = material;
      const meta = getTabMeta(slug);
      resultTabs.push({
        id: slug,
        label: material.tabLabel || meta.label,
        sub: material.tabSub || meta.sub,
        icon: meta.icon,
      });
      seen.add(slug);
    }

    for (const [slug, material] of Object.entries(map)) {
      if (seen.has(slug)) continue;
      const meta = getTabMeta(slug);
      resultTabs.push({
        id: slug,
        label: material.tabLabel || meta.label,
        sub: material.tabSub || meta.sub,
        icon: meta.icon,
      });
      seen.add(slug);
    }

    if (!map.colleges) {
      map.colleges = normalizeStudyMaterial(FALLBACK_COLLEGE_MATERIAL);
    }
    if (!seen.has('colleges')) {
      const meta = getTabMeta('colleges');
      resultTabs.push({
        id: 'colleges',
        label: map.colleges.tabLabel || meta.label,
        sub: map.colleges.tabSub || meta.sub,
        icon: meta.icon,
      });
    }

    return { materialMap: map, tabs: resultTabs };
  }, [data.studyMaterialsContent, data.studyMaterialsList]);

  const requestedTab = searchParams.get('section') || initialSection;
  const activeTab = tabs.some((tab) => tab.id === requestedTab)
    ? requestedTab
    : tabs[0]?.id || 'syllabus-diploma';
  const currentData =
    materialMap[activeTab] ||
    normalizeStudyMaterial(FALLBACK_COLLEGE_MATERIAL);
  const isCollegesTab = activeTab === 'colleges';

  const detailedCollegesList = useMemo(() => {
    const list = Array.isArray(data.colleges) ? data.colleges : [];
    return [...list].sort(
      (a, b) => Number(a?.displayOrder || 0) - Number(b?.displayOrder || 0)
    );
  }, [data.colleges]);

  const universityOptions = useMemo(() => {
    const seen = new Set();
    const list = [];
    for (const college of detailedCollegesList) {
      const name =
        getUniversityLabel(college.university) || String(college.university || '').trim();
      if (name && !seen.has(name)) {
        seen.add(name);
        list.push(name);
      }
    }
    return list;
  }, [detailedCollegesList]);

  const activeUniversity =
    universityFilter === 'All' || universityOptions.includes(universityFilter)
      ? universityFilter
      : 'All';

  const filteredColleges = useMemo(
    () =>
      detailedCollegesList.filter((college) => {
        const query = collegeSearch.trim().toLowerCase();
        const degrees = Array.isArray(college.degrees) ? college.degrees : [];
        const haystack = [
          college.name,
          college.university,
          college.type,
          college.location,
          college.recognition,
          college.highlights,
          ...degrees,
        ]
          .map((value) => String(value || '').toLowerCase())
          .join(' ');

        const matchesSearch = !query || haystack.includes(query);
        const matchesUniversity =
          activeUniversity === 'All' ||
          (getUniversityLabel(college.university) ||
            String(college.university || '').trim()) === activeUniversity;

        return matchesSearch && matchesUniversity;
      }),
    [activeUniversity, collegeSearch, detailedCollegesList]
  );

  const availableDownloads = (currentData.downloads || []).filter((doc) =>
    isAllowedStudyFileUrl(doc.url)
  );

  const totalPdfCount = useMemo(
    () =>
      Object.values(materialMap).reduce(
        (total, material) =>
          total +
          (material.downloads || []).filter((doc) => isAllowedStudyFileUrl(doc.url)).length,
        0
      ),
    [materialMap]
  );

  const closeViewer = useCallback(() => setPreviewDoc(null), []);

  useEffect(() => {
    if (!shouldScrollToContentRef.current) return;
    shouldScrollToContentRef.current = false;
    const frame = window.requestAnimationFrame(() => {
      scrollToElementOnMobile(contentRef.current);
    });
    return () => window.cancelAnimationFrame(frame);
  }, [activeTab]);

  const handleTabSelect = (tabId) => {
    setCollegeSearch('');
    setUniversityFilter('All');
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set('section', tabId);
    shouldScrollToContentRef.current = true;
    setSearchParams(nextParams);
    if (tabId === activeTab) {
      shouldScrollToContentRef.current = false;
      window.requestAnimationFrame(() => scrollToElementOnMobile(contentRef.current));
    }
  };

  const clearCollegeFilters = () => {
    setCollegeSearch('');
    setUniversityFilter('All');
  };

  const heroStats = [
    { icon: Library, value: tabs.length, label: tabs.length === 1 ? 'Section' : 'Sections' },
    {
      icon: Building2,
      value: detailedCollegesList.length,
      label: detailedCollegesList.length === 1 ? 'College' : 'Colleges',
    },
    {
      icon: FileText,
      value: totalPdfCount,
      label: totalPdfCount === 1 ? 'PDF Resource' : 'PDF Resources',
    },
  ];

  return (
    <div className="pb-10">
      <section className="relative mb-6 overflow-hidden rounded-2xl bg-gradient-to-br from-[#073b4b] via-[#0f566a] to-[#1c7c8c] p-6 text-white shadow-lg shadow-[#0f566a]/15 md:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-white/10 blur-2xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 left-1/3 h-64 w-64 rounded-full bg-[#e2572b]/25 blur-3xl"
        />

        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[10.5px] font-extrabold uppercase tracking-[0.16em] text-white/90">
            <BookOpen size={13} />
            <span>{hero.badge}</span>
          </div>
          <h1 className="mt-3 max-w-4xl text-2xl font-black leading-tight tracking-tight md:text-[34px]">
            {hero.title}
          </h1>
          <p className="mt-2 max-w-3xl text-[13px] leading-relaxed text-white/80 md:text-sm">
            {hero.description}
          </p>

          <div className="mt-6 flex flex-wrap gap-2.5">
            {heroStats.map((stat) => {
              const Icon = stat.icon;
              return (
                <div
                  key={stat.label}
                  className="inline-flex items-center gap-2.5 rounded-xl border border-white/15 bg-white/10 px-3 py-2 backdrop-blur-sm"
                >
                  <Icon size={15} className="text-[#9fe3dd]" />
                  <span className="text-sm font-extrabold leading-none">{stat.value}</span>
                  <span className="text-[11px] font-semibold text-white/75">{stat.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <nav
        aria-label="Study material sections"
        className="mb-4 grid grid-cols-2 gap-1.5 md:mb-6 md:grid-cols-3 md:gap-2.5 xl:grid-cols-5"
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isSelected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              aria-current={isSelected ? 'page' : undefined}
              className={`group flex items-center gap-2 rounded-lg border p-2 text-left transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16627a] focus-visible:ring-offset-2 md:gap-3 md:rounded-xl md:p-3.5 dark:focus-visible:ring-offset-[#0b1120] ${
                isSelected
                  ? 'border-[#16627a] bg-[#16627a] text-white shadow-md shadow-[#16627a]/20'
                  : 'border-slate-200 bg-white text-slate-700 hover:-translate-y-0.5 hover:border-[#b9d5df] hover:shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-[#2d6f82]'
              }`}
              onClick={() => handleTabSelect(tab.id)}
            >
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors md:h-10 md:w-10 ${
                  isSelected
                    ? 'bg-white/15 text-white'
                    : 'bg-[#e4eff3] text-[#16627a] group-hover:bg-[#d7e8ee] dark:bg-[#16627a]/20 dark:text-[#8be8c4]'
                }`}
              >
                <Icon className="h-4 w-4 md:h-[19px] md:w-[19px]" />
              </span>
              <span className="min-w-0 flex-1">
                <span
                  className={`block text-[11px] font-extrabold leading-tight md:text-[12.5px] md:leading-snug ${
                    isSelected ? 'text-white' : 'text-slate-900 dark:text-white'
                  }`}
                >
                  {tab.label}
                </span>
                <span
                  className={`mt-0.5 block truncate text-[9px] font-medium md:text-[10.5px] ${
                    isSelected ? 'text-white/75' : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {tab.sub || 'Academic resource'}
                </span>
              </span>
            </button>
          );
        })}
      </nav>

      <div ref={contentRef} className="space-y-6">
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="relative p-5 md:p-6">
            <div
              aria-hidden="true"
              className="absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-[#16627a] via-[#2b8a78] to-[#e2572b]"
            />
            <div className="flex flex-wrap items-start justify-between gap-4 pl-1">
              <div className="min-w-0 flex-1">
                {currentData.badge && (
                  <span className="inline-flex items-center rounded-full bg-[#eef5ea] px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#4f7a4d] dark:bg-emerald-500/10 dark:text-emerald-300">
                    {currentData.badge}
                  </span>
                )}
                <h2 className="mt-2.5 text-xl font-black leading-tight text-slate-900 dark:text-white md:text-2xl">
                  {currentData.title}
                </h2>
                {currentData.subtitle && (
                  <p className="mt-1.5 text-[13px] font-semibold text-[#16627a] dark:text-[#8be8c4]">
                    {currentData.subtitle}
                  </p>
                )}
              </div>
            </div>

            {currentData.overview && (
              <p className="mt-3 max-w-4xl pl-1 text-[13px] leading-relaxed text-slate-600 dark:text-slate-300">
                {currentData.overview}
              </p>
            )}

            <div className="mt-4 flex flex-wrap gap-2 pl-1">
              {!isCollegesTab && (
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1.5 text-[11px] font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  <BookOpen size={13} className="text-[#16627a] dark:text-[#8be8c4]" />
                  {(currentData.sections || []).length}{' '}
                  {(currentData.sections || []).length === 1 ? 'Module' : 'Modules'}
                </span>
              )}
              {isCollegesTab && (
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1.5 text-[11px] font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  <Building2 size={13} className="text-[#16627a] dark:text-[#8be8c4]" />
                  {detailedCollegesList.length} Listed{' '}
                  {detailedCollegesList.length === 1 ? 'College' : 'Colleges'}
                </span>
              )}
              {availableDownloads.length > 0 && (
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-red-50 px-2.5 py-1.5 text-[11px] font-bold text-red-700 dark:bg-red-500/10 dark:text-red-300">
                  <FileText size={13} />
                  {availableDownloads.length}{' '}
                  {availableDownloads.length === 1 ? 'PDF Ready' : 'PDFs Ready'}
                </span>
              )}
            </div>
          </div>
        </section>

        {isCollegesTab ? (
          <div className="space-y-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900 md:p-5">
              <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
                <div className="relative min-w-0 flex-1">
                  <Search
                    size={16}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    type="text"
                    value={collegeSearch}
                    onChange={(event) => setCollegeSearch(event.target.value)}
                    placeholder="Search college, city, university, or degree..."
                    aria-label="Search pharmacy colleges"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-9 text-[12.5px] text-slate-800 placeholder:text-slate-400 transition focus:border-[#16627a] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#16627a]/15 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500"
                  />
                  {collegeSearch && (
                    <button
                      type="button"
                      onClick={() => setCollegeSearch('')}
                      aria-label="Clear college search"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 transition hover:bg-slate-200 hover:text-slate-700 dark:hover:bg-slate-700"
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="mr-1 text-[10.5px] font-extrabold uppercase tracking-wider text-slate-400">
                    University
                  </span>
                  <button
                    type="button"
                    aria-pressed={activeUniversity === 'All'}
                    onClick={() => setUniversityFilter('All')}
                    className={`rounded-full px-3 py-1.5 text-[11px] font-bold transition ${
                      activeUniversity === 'All'
                        ? 'bg-[#16627a] text-white shadow-xs'
                        : 'bg-[#e4eff3] text-[#16627a] hover:bg-[#d2e5ec] dark:bg-[#16627a]/20 dark:text-[#8be8c4]'
                    }`}
                  >
                    All
                  </button>
                  {universityOptions.map((university) => (
                    <button
                      key={university}
                      type="button"
                      title={university}
                      aria-pressed={activeUniversity === university}
                      onClick={() => setUniversityFilter(university)}
                      className={`rounded-full px-3 py-1.5 text-[11px] font-bold transition ${
                        activeUniversity === university
                          ? 'bg-[#16627a] text-white shadow-xs'
                          : 'bg-[#e4eff3] text-[#16627a] hover:bg-[#d2e5ec] dark:bg-[#16627a]/20 dark:text-[#8be8c4]'
                      }`}
                    >
                      {university}
                    </button>
                  ))}
                </div>
              </div>

              <p className="mt-3 text-[11.5px] font-medium text-slate-500 dark:text-slate-400">
                Showing <strong className="text-slate-700 dark:text-slate-200">{filteredColleges.length}</strong>{' '}
                of {detailedCollegesList.length}{' '}
                {detailedCollegesList.length === 1 ? 'college' : 'colleges'}
                {collegeSearch.trim() ? ` matching “${collegeSearch.trim()}”` : ''}.
              </p>
            </div>

            {filteredColleges.length > 0 ? (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                {filteredColleges.map((col) => {
                  const degrees = Array.isArray(col.degrees) ? col.degrees : [];
                  return (
                    <article
                      key={col.id ?? col.name}
                      className="group flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#b9d5df] hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-[#2d6f82]"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="inline-flex max-w-full items-center gap-1.5 rounded-full bg-[#e4eff3] px-2.5 py-1 text-[10px] font-extrabold text-[#16627a] dark:bg-[#16627a]/20 dark:text-[#8be8c4]">
                          <GraduationCap size={12} className="shrink-0" />
                          <span className="truncate" title={col.university}>
                            {getUniversityLabel(col.university) || col.university}
                          </span>
                        </span>
                        {col.intakeSeats && (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#eef5ea] px-2.5 py-1 text-[10px] font-extrabold text-[#4f7a4d] dark:bg-emerald-500/10 dark:text-emerald-300">
                            <Users size={12} />
                            {col.intakeSeats}
                          </span>
                        )}
                      </div>

                      <h3 className="mt-3 text-[14.5px] font-extrabold leading-snug text-slate-900 dark:text-white">
                        {col.name}
                      </h3>

                      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11.5px] font-medium text-slate-500 dark:text-slate-400">
                        {col.location && (
                          <span className="inline-flex items-center gap-1.5">
                            <MapPin size={13} className="shrink-0 text-[#16627a] dark:text-[#8be8c4]" />
                            {col.location}
                          </span>
                        )}
                        {col.established && (
                          <span className="inline-flex items-center gap-1.5">
                            <Calendar size={13} className="shrink-0 text-[#16627a] dark:text-[#8be8c4]" />
                            Est. {col.established}
                          </span>
                        )}
                      </div>

                      {degrees.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {degrees.map((degree, idx) => (
                            <span
                              key={`${degree}-${idx}`}
                              className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[10.5px] font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                            >
                              {degree}
                            </span>
                          ))}
                        </div>
                      )}

                      {col.highlights && (
                        <p className="mt-3 flex-1 text-[12px] leading-relaxed text-slate-600 dark:text-slate-300">
                          {col.highlights}
                        </p>
                      )}

                      {col.recognition && (
                        <div className="mt-4 flex items-start gap-2 border-t border-slate-100 pt-3 text-[11px] font-semibold leading-snug text-[#4f7a4d] dark:border-slate-800 dark:text-emerald-300">
                          <Award size={13} className="mt-0.5 shrink-0" />
                          <span>{col.recognition}</span>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center dark:border-slate-700 dark:bg-slate-900">
                <Search size={26} className="mx-auto text-slate-300 dark:text-slate-600" />
                <h3 className="mt-3 text-[14px] font-extrabold text-slate-800 dark:text-white">
                  No colleges match your filters
                </h3>
                <p className="mx-auto mt-1 max-w-md text-[12.5px] text-slate-500 dark:text-slate-400">
                  Try a different college name, city, degree, or university.
                </p>
                <button
                  type="button"
                  onClick={clearCollegeFilters}
                  className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#16627a] px-4 py-2 text-[12px] font-bold text-white transition hover:bg-[#135265]"
                >
                  Reset filters
                </button>
              </div>
            )}
          </div>
        ) : (currentData.sections || []).length > 0 ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {(currentData.sections || []).map((section, idx) => {
              const items = Array.isArray(section.items) ? section.items : [];
              return (
                <article
                  key={`${section.heading}-${idx}`}
                  className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-all duration-200 hover:border-[#b9d5df] hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-[#2d6f82]"
                >
                  <div className="flex items-start gap-3 border-b border-slate-100 pb-3 dark:border-slate-800">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#16627a] to-[#2b8a78] text-[11px] font-black text-white shadow-sm">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-[14px] font-extrabold leading-snug text-slate-900 dark:text-white">
                        {section.heading}
                      </h3>
                      {section.description && (
                        <p className="mt-1 text-[11.5px] leading-relaxed text-slate-500 dark:text-slate-400">
                          {section.description}
                        </p>
                      )}
                    </div>
                    <span className="shrink-0 rounded-full bg-slate-100 px-2 py-1 text-[10px] font-bold text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                      {items.length} {items.length === 1 ? 'topic' : 'topics'}
                    </span>
                  </div>

                  <ul className="mt-4 space-y-3">
                    {items.map((item, itemIdx) => (
                      <li
                        key={`${item}-${itemIdx}`}
                        className="flex items-start gap-3 text-[12.5px] leading-relaxed text-slate-700 dark:text-slate-200"
                      >
                        <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#2b8a78] ring-4 ring-[#2b8a78]/10" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center dark:border-slate-700 dark:bg-slate-900">
            <BookOpen size={26} className="mx-auto text-slate-300 dark:text-slate-600" />
            <h3 className="mt-3 text-[14px] font-extrabold text-slate-800 dark:text-white">
              No modules published yet
            </h3>
            <p className="mt-1 text-[12.5px] text-slate-500 dark:text-slate-400">
              Add content sections from the admin dashboard to publish them here.
            </p>
          </div>
        )}

        {availableDownloads.length > 0 && (
          <section
            aria-label="PDF resources"
            className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-gradient-to-r from-[#f4fafb] to-white px-5 py-4 dark:border-slate-800 dark:from-slate-800/60 dark:to-slate-900 md:px-6">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-300">
                  <Library size={19} />
                </span>
                <div>
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#e2572b]">
                    Download Centre
                  </p>
                  <h3 className="text-[15px] font-extrabold text-slate-900 dark:text-white">
                    Reference PDFs &amp; Downloads
                  </h3>
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e4eff3] px-2.5 py-1 text-[11px] font-extrabold text-[#16627a] dark:bg-[#16627a]/20 dark:text-[#8be8c4]">
                <FileText size={12} />
                {availableDownloads.length} {availableDownloads.length === 1 ? 'PDF' : 'PDFs'}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3 p-5 md:grid-cols-2 md:p-6">
              {availableDownloads.map((doc, idx) => (
                <article
                  key={`${doc.title}-${idx}`}
                  className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 transition-all duration-200 hover:border-[#b9d5df] hover:shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:hover:border-[#2d6f82] sm:flex-row sm:items-center"
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-300">
                    <FileText size={21} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <h4 className="text-[12.5px] font-extrabold leading-snug text-slate-900 dark:text-white">
                      {doc.title}
                    </h4>
                    {doc.description && (
                      <p className="mt-1 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                        {doc.description}
                      </p>
                    )}
                    <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[10.5px] font-semibold text-slate-500 dark:text-slate-400">
                      <span className="rounded bg-red-50 px-1.5 py-0.5 text-red-600 dark:bg-red-500/10 dark:text-red-300">
                        PDF
                      </span>
                      {doc.size && <span>{doc.size}</span>}
                      {doc.originalName && doc.originalName !== doc.title && (
                        <span className="max-w-[180px] truncate" title={doc.originalName}>
                          {doc.originalName}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setPreviewDoc(doc)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-[11px] font-bold text-slate-700 transition hover:border-[#16627a] hover:text-[#16627a] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-[#8be8c4] dark:hover:text-[#8be8c4]"
                    >
                      <Eye size={13} />
                      View
                    </button>
                    <a
                      href={resolveAssetUrl(doc.url)}
                      download={getPdfDownloadFilename(doc)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#16627a] px-3 py-2 text-[11px] font-extrabold text-white transition hover:bg-[#135265]"
                    >
                      <Download size={13} />
                      Download
                    </a>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}
      </div>

      <StudyPdfViewer doc={previewDoc} onClose={closeViewer} />
    </div>
  );
}
