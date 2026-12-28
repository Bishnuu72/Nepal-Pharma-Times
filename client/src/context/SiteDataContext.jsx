import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { apiRequest } from '../services/api';
import {
  heroSlides as fallbackHeroSlides,
  ddaNpcUpdates as fallbackDdaNpcUpdates,
  localMfgSpotlight as fallbackLocalMfgSpotlight,
  researchPapersList as fallbackResearchList,
  featuredResearch as fallbackFeaturedResearch,
  allNewsAndNotices as fallbackNewsNotices,
  allJobVacancies as fallbackJobs,
  careerListings as fallbackCareerListings,
  studyMaterialsContent as fallbackStudyMaterials,
  detailedCollegesList as fallbackColleges,
} from '../data/pharmaData';
import { DEFAULT_ABOUT, normalizeAbout } from '../data/aboutDefaults';
import { createDefaultAdBanners, resolveAdBanners } from '../utils/adBanners';

const fallbackSiteContents = {
  general: {
    siteName: 'Nepal Pharma Times',
    logoUrl: '/Nepal Pharma Times Logo.png',
    footerTagline: "Trusted journalism on Nepal's pharmaceutical sector — from regulatory gazettes to industry milestones.",
    footerAddress: 'Bijulibazar, Kathmandu, Nepal',
    footerEmail: 'info@nepalpharmatimes.com.np',
    footerPhone: '+977-1-4567890',
    footerSearchPlaceholder: 'Search...',
    copyrightText: '© 2026 Nepal Pharma Times. All rights reserved.',
    headerSocials: {
      facebook: 'https://facebook.com',
      tiktok: 'https://tiktok.com',
      youtube: 'https://youtube.com',
    },
    footerSocials: {
      facebook: 'https://facebook.com',
      youtube: 'https://youtube.com',
      linkedin: 'https://linkedin.com',
      x: 'https://twitter.com',
    },
  },
  home: {
    tickerLabel: 'Notice',
    servicesHeading: 'Essential Portals & Academic Services',
    hubCards: [
      { id: 'hub-1', icon: 'newspaper', title: 'News & Notice', desc: 'DDA price caps, circulars, NPC licensing announcements.', color: 'teal', actionType: 'page', target: 'News & Notice' },
      { id: 'hub-2', icon: 'graduation-cap', title: 'Diploma Syllabus', desc: 'CTEVT 3-Year Pharmacy curriculum and licensing guides.', color: 'teal', actionType: 'study', target: 'syllabus-diploma' },
      { id: 'hub-3', icon: 'book-open', title: 'Bachelor (B.Pharm)', desc: '4-Year 8-semester curriculum across TU, KU, PoU, and PU.', color: 'teal', actionType: 'study', target: 'syllabus-bachelor' },
      { id: 'hub-4', icon: 'pill', title: 'Medicine Informations', desc: 'National Essential Drugs List, Formulary, dosing & ADR.', color: 'green', actionType: 'study', target: 'medicine-info' },
      { id: 'hub-5', icon: 'scale', title: 'Jurisprudence', desc: 'Drug Act 2035, Drug Registration Regulation 2038, WHO-GMP.', color: 'indigo', actionType: 'study', target: 'jurisprudence' },
      { id: 'hub-6', icon: 'building', title: 'Pharmacy Colleges', desc: 'Accredited university campuses (IOM TU, KU, PoU) & CTEVT.', color: 'green', actionType: 'study', target: 'colleges' },
      { id: 'hub-7', icon: 'briefcase', title: 'Job Vacancy', desc: 'QA/QC, Production, Clinical Pharmacist & Regulatory openings.', color: 'amber', actionType: 'page', target: 'Job Vacancy' },
      { id: 'hub-8', icon: 'info', title: 'About Pharma Times', desc: 'Editorial mission, governance, history of pharmacy regulation.', color: 'teal', actionType: 'page', target: 'About' },
    ],
    updatesCol1Title: 'DDA & NPC Updates',
    updatesCol1Button: 'View All Updates',
    updatesCol1ArchiveTitle: 'All DDA & NPC Official Directives',
    updatesCol1ArchiveDesc: 'Comprehensive archive of regulatory circulars, blacklisted formulations, GMP audit schedules, and pricing notifications from Department of Drug Administration.',
    updatesCol2Title: 'Local Mfg. Spotlight',
    updatesCol2Button: 'View All Spotlight',
    updatesCol2ArchiveTitle: 'Local Manufacturing Spotlight Archive',
    updatesCol2ArchiveDesc: "In-depth profiles of Nepal's top pharmaceutical formulation units, cleanroom retrofitting progress, API backward integration, and quality assurance innovations.",
    updatesCol3Title: 'Research Papers',
    updatesCol3Button: 'View All Papers',
    researchSectionTitle: 'Research Papers',
    careerBoardTitle: 'Career Board',
    careerBoardSubtitle: 'Pharma jobs & global announcements',
    careerBoardButton: 'See All Jobs',
    categoryOrder: [
      'Pricing & Policy',
      'DDA Directives',
      'NPC Circulars',
      'Industry News',
      'Workshops & Events',
      'Exclusive Interview',
    ],
  },
  pages: {
    newsBadge: 'Official Press & Gazette Desk',
    newsTitle: 'News & Regulatory Notices',
    newsDescription: 'Verified regulatory circulars from the Department of Drug Administration (DDA), Nepal Pharmacy Council (NPC), Ministry of Health and Population (MoHP), and pharmaceutical industry developments.',
    newsSearchPlaceholder: 'Search by title, category, or authority...',
    studyBadge: 'Academic & Curriculum Repository',
    studyTitle: 'Pharmaceutical Study Materials',
    studyDescription: 'Official CTEVT and University curricula, National Drug Formulary monographs, pharmaceutical statutory acts (Drug Act 2035), and accredited pharmacy college directories across Nepal.',
    jobsBadge: 'Nepal Pharma Career Portal',
    jobsTitle: 'Pharmaceutical Career Openings',
    jobsDescription: 'Verified employment vacancies in WHO-GMP manufacturing plants, analytical testing laboratories, regulatory documentation cells, and clinical hospital pharmacies across Nepal.',
    jobsSearchPlaceholder: 'Search by role (QA/QC), company, city...',
    blogBadge: 'Editorial Perspectives & Deep Dives',
    blogTitle: 'Nepal Pharma Times Blog',
    blogDescription: 'In-depth commentary, career guidance for pharmacy students, regulatory analysis, and perspectives from Nepal’s pharmaceutical leaders.',
  },
  about: normalizeAbout(DEFAULT_ABOUT),
  postDetail: {
    directivesHeading: 'Key Strategic Directives & Industry Impact',
    directivesBody: 'According to senior officials and pharmaceutical scientists participating in the evaluation, the primary objective is establishing transparent manufacturing standards aligned with international WHO-GMP requirements. This protocol ensures that pharmaceutical formulations produced in Nepal meet rigorous dissolution testing and bio-equivalence criteria.',
    calloutTitle: 'Official Gazette Notice Summary',
    calloutBody: 'All authorized retail outlets, community dispensaries, and hospital pharmacies are instructed to verify batch compliance numbers and report any non-conforming lots directly through the official DDA DAMIS monitoring system.',
    roadmapHeading: 'Implementation Roadmap for Healthcare Stakeholders',
    roadmapItems: [
      'Mandatory serialization with 2D data-matrix codes on all secondary packaging cartons.',
      'Routine testing for active pharmaceutical ingredient (API) assay percentages across random retail samples.',
      'Continuing professional development seminars organized by the Nepal Pharmacy Council for community dispensers.',
      'Digital tracking of essential medicine reserves to prevent shortages in remote district hospitals.',
    ],
    closingNote: 'Nepal Pharma Times will continue to monitor compliance updates from the regulatory desk and publish annexures as soon as they are gazetted by the Ministry of Health and Population.',
    trendingTags: ['DDA Guidelines', 'Price Cap 50 Medicines', 'QA/QC Jobs', 'Bioequivalence', 'Nepal Pharmacy Council', 'CTEVT Diploma', 'WHO-GMP'],
  },
  adBanners: createDefaultAdBanners(),
};

const fallbackTickerNotices = [
  {
    id: 'ticker-1',
    badge: 'DDA Circular',
    badgeColor: 'bg-red-500',
    title: 'Mandatory QR serialization & track-and-trace compliance for all life-saving antibiotics starting Kartik 2083 (Ref: DDA/PR-082/2026).',
    date: 'Today',
    category: 'DDA Directives',
    fullContent: 'The Department of Drug Administration (DDA) directs all pharmaceutical manufacturers and importers to print verifiable 2D data-matrix QR codes with batch serialization on secondary carton packaging to curb counterfeit medications.',
  },
  {
    id: 'ticker-2',
    badge: 'NPC Notice',
    badgeColor: 'bg-[#16627a]',
    title: 'Nepal Pharmacy Council 24th Pharmacist & Assistant Pharmacist License Registration Examination applications now open.',
    date: 'Nov 2026',
    category: 'NPC Circulars',
    fullContent: 'Eligible B.Pharm and D.Pharm graduates are hereby notified to submit their biometric verification dossiers and academic equivalence certificates before the registration deadline.',
  },
];

const initialData = {
  heroSlides: fallbackHeroSlides,
  heroPosts: [],
  tickerNotices: fallbackTickerNotices,
  ddaNpcUpdates: fallbackDdaNpcUpdates,
  localMfgSpotlight: fallbackLocalMfgSpotlight,
  researchPapersList: fallbackResearchList,
  featuredResearch: fallbackFeaturedResearch,
  allResearchPapers: [...fallbackResearchList, ...fallbackFeaturedResearch],
  newsNotices: fallbackNewsNotices,
  jobs: fallbackJobs,
  careerListings: fallbackCareerListings,
  studyMaterialsList: Object.entries(fallbackStudyMaterials).map(([slug, val]) => ({ slug, ...val })),
  studyMaterialsContent: fallbackStudyMaterials,
  colleges: fallbackColleges,
  blogs: [
    {
      id: 1,
      title: 'How WHO-GMP Modernization Is Transforming Domestic Pharma in Nepal',
      slug: 'who-gmp-modernization-domestic-pharma-nepal',
      category: 'Industry Insights',
      author: 'Kaushal Kumar Yadav',
      authorRole: 'Founder & Editor-in-Chief',
      date: 'October 22, 2026',
      readTime: '6 min read',
      coverImage: '/images/hero-lab.jpg',
      excerpt: 'From HVAC cleanroom retrofits to electronic batch manufacturing records, Nepalese formulation units are raising quality benchmarks for self-reliance.',
      content: 'Nepal\'s domestic pharmaceutical manufacturing sector has entered a decisive phase of quality modernization.',
      tags: ['WHO-GMP', 'Domestic Pharma', 'Quality Assurance', 'DDA'],
      isFeatured: true,
      isPublished: true,
    },
  ],
  siteContents: fallbackSiteContents,
};

const SiteDataContext = createContext({
  data: initialData,
  loading: true,
  backendConnected: false,
  refreshSiteData: async () => {},
});

export function SiteDataProvider({ children }) {
  const [data, setData] = useState(initialData);
  const [loading, setLoading] = useState(true);
  const [backendConnected, setBackendConnected] = useState(false);

  const refreshSiteData = useCallback(async () => {
    try {
      const response = await apiRequest('/api/bootstrap');
      if (response?.success && response?.data) {
        setData((prev) => {
          const incomingSiteContents = response.data.siteContents || {};
          return {
            ...prev,
            ...response.data,
            siteContents: {
              ...prev.siteContents,
              ...incomingSiteContents,
              general: {
                ...prev.siteContents.general,
                ...(incomingSiteContents.general || {}),
              },
              home: {
                ...prev.siteContents.home,
                ...(incomingSiteContents.home || {}),
              },
              pages: {
                ...prev.siteContents.pages,
                ...(incomingSiteContents.pages || {}),
              },
              about: normalizeAbout({
                ...prev.siteContents.about,
                ...(incomingSiteContents.about || {}),
              }),
              postDetail: {
                ...prev.siteContents.postDetail,
                ...(incomingSiteContents.postDetail || {}),
              },
              adBanners: resolveAdBanners(incomingSiteContents, prev.siteContents.adBanners),
            },
          };
        });
        setBackendConnected(true);
      }
    } catch {
      setBackendConnected(false);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshSiteData();
  }, [refreshSiteData]);

  return (
    <SiteDataContext.Provider value={{ data, loading, backendConnected, refreshSiteData }}>
      {children}
    </SiteDataContext.Provider>
  );
}

export function useSiteData() {
  return useContext(SiteDataContext);
}

