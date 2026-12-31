import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Briefcase,
  Building,
  GraduationCap,
  Info,
  Newspaper,
  Pill,
  Scale,
} from 'lucide-react';
import HeroSlider from '../components/HeroSlider';
import NoticeTicker from '../components/NoticeTicker';
import HomeBlogShowcase from '../components/HomeBlogShowcase';
import HomeResearchPanel from '../components/HomeResearchPanel';
import HomeStudyPanel from '../components/HomeStudyPanel';
import HomeAboutShowcase from '../components/HomeAboutShowcase';
import NewsFeed from '../components/NewsFeed';
import CareerBoard from '../components/CareerBoard';
import AdSlot from '../components/AdSlot';
import SocialFollowCard from '../components/SocialFollowCard';
import NewsletterSignup from '../components/NewsletterSignup';
import { useSiteData } from '../context/SiteDataContext';

const ICON_MAP = {
  newspaper: Newspaper,
  'graduation-cap': GraduationCap,
  'book-open': BookOpen,
  pill: Pill,
  scale: Scale,
  building: Building,
  briefcase: Briefcase,
  info: Info,
};

const HUB_TONES = {
  teal: 'bg-[#e4eff3] text-[#16627a] group-hover:bg-[#16627a] dark:bg-[#16627a]/25 dark:text-[#8be8c4]',
  green: 'bg-[#eef5ea] text-[#5d8557] group-hover:bg-[#5d8557] dark:bg-[#5d8557]/25 dark:text-[#9fe0b0]',
  indigo: 'bg-indigo-50 text-indigo-600 group-hover:bg-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-300',
  amber: 'bg-amber-50 text-amber-600 group-hover:bg-amber-500 dark:bg-amber-500/20 dark:text-amber-300',
};

function HubCard({ icon: Icon, title, desc, onClick, color = 'teal' }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex w-full cursor-pointer items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-3 text-left shadow-[0_14px_36px_-32px_rgba(9,68,84,0.5)] transition duration-200 hover:-translate-y-0.5 hover:border-[#bcd5de] hover:shadow-[0_20px_42px_-32px_rgba(9,68,84,0.55)] dark:border-slate-800 dark:bg-slate-900"
    >
      <span
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors duration-200 group-hover:text-white ${
          HUB_TONES[color] || HUB_TONES.teal
        }`}
      >
        <Icon size={18} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[12.5px] font-extrabold leading-snug text-slate-900 transition-colors group-hover:text-[#16627a] dark:text-slate-100 dark:group-hover:text-[#8be8c4]">
          {title}
        </span>
        <span className="mt-0.5 block text-[10.5px] leading-snug text-slate-500 line-clamp-2 dark:text-slate-400">
          {desc}
        </span>
      </span>
      <ArrowUpRight
        size={15}
        className="shrink-0 text-slate-300 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#16627a] dark:text-slate-600 dark:group-hover:text-[#8be8c4]"
      />
    </button>
  );
}

function SectionHeading({ eyebrow, title, actionLabel, onAction }) {
  return (
    <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
      <div>
        <p className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#16627a] dark:text-[#8bd3e2]">
          <Newspaper size={12} /> {eyebrow}
        </p>
        <h2 className="mt-1 text-[20px] font-black tracking-tight text-slate-900 dark:text-white sm:text-[23px]">
          {title}
        </h2>
      </div>
      {actionLabel && (
        <button
          type="button"
          onClick={onAction}
          className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-[11px] font-extrabold text-[#16627a] transition hover:border-[#16627a] hover:bg-[#16627a] hover:text-white dark:border-slate-700 dark:bg-slate-900 dark:text-[#8bd3e2] dark:hover:bg-[#16627a]"
        >
          {actionLabel} <ArrowRight size={13} />
        </button>
      )}
    </div>
  );
}

export default function HomePage({
  onSelectArticle,
  onSelectPaper,
  onSelectJob,
  onNavigatePage,
  onOpenStudyMaterial,
}) {
  const { data } = useSiteData();
  const home = data.siteContents?.home || {};
  const homeAds = data.siteContents?.adBanners?.home || {};
  const hubCards = home.hubCards || [];
  const general = data.siteContents?.general || {};
  const socials = {
    ...(general.footerSocials || {}),
    ...(general.headerSocials || {}),
    ...(general.socials || {}),
  };

  return (
    <div className="space-y-5 pb-8">
      <HeroSlider onSelectArticle={onSelectArticle} />

      <NoticeTicker onSelectNotice={onSelectArticle} />

      {hubCards.length > 0 && (
        <section aria-label="Portal services and study hub">
          <SectionHeading
            eyebrow="Quick Access"
            title={home.servicesHeading || 'Essential Portals & Academic Services'}
          />
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {hubCards.map((card) => {
              const IconComponent = ICON_MAP[card.icon] || Newspaper;
              return (
                <HubCard
                  key={card.id || card.title}
                  icon={IconComponent}
                  title={card.title}
                  desc={card.desc}
                  color={card.color || 'teal'}
                  onClick={() =>
                    card.actionType === 'study'
                      ? onOpenStudyMaterial(card.target)
                      : onNavigatePage(card.target)
                  }
                />
              );
            })}
          </div>
        </section>
      )}

      <AdSlot
        variant="banner"
        ad={homeAds.banner}
        email={data.siteContents?.general?.footerEmail}
        inquirySubject="Homepage banner advertising inquiry — Nepal Pharma Times"
      />

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_336px] xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="flex min-w-0 flex-col gap-5">
          <HomeBlogShowcase
            onSelectArticle={onSelectArticle}
            onViewAll={() => onNavigatePage('Blog')}
          />

          <section
            aria-label="News and regulatory desk"
            className="rounded-[26px] border border-slate-200/80 bg-white p-4 shadow-[0_24px_60px_-48px_rgba(9,68,84,0.45)] dark:border-slate-800 dark:bg-slate-900 sm:p-6"
          >
            <SectionHeading
              eyebrow="Newsroom"
              title="News & Regulatory Desk"
              actionLabel="See all news"
              onAction={() => onNavigatePage('News & Notice')}
            />
            <NewsFeed
              onSelectArticle={onSelectArticle}
              onViewAll={() => onNavigatePage('News & Notice')}
            />
          </section>
        </div>

        <aside className="flex flex-col gap-5">
          <HomeResearchPanel
            onSelectPaper={onSelectPaper}
            onViewAll={() => onNavigatePage('Research')}
          />

          <SocialFollowCard socials={socials} />

          <AdSlot
            variant="sidebar"
            ad={homeAds.sidebar}
            email={data.siteContents?.general?.footerEmail}
            inquirySubject="Sidebar advertising inquiry — Nepal Pharma Times"
          />

          <HomeStudyPanel
            onOpenStudyMaterial={onOpenStudyMaterial}
            onViewAll={() => onNavigatePage('Study Materials')}
          />

          <CareerBoard
            onSelectJob={onSelectJob}
            onViewAllJobs={() => onNavigatePage('Job Vacancy')}
          />

          <NewsletterSignup variant="card" />
        </aside>
      </div>

      <HomeAboutShowcase onLearnMore={() => onNavigatePage('About')} />

      <AdSlot
        variant="banner"
        ad={homeAds.bottomBanner}
        email={data.siteContents?.general?.footerEmail}
        inquirySubject="Homepage banner advertising inquiry — Nepal Pharma Times"
      />
    </div>
  );
}
