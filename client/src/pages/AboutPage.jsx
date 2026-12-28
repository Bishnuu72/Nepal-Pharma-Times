import { useState } from 'react';
import {
  Building,
  ShieldCheck,
  Award,
  Calendar,
  MapPin,
  Phone,
  Mail,
  Clock,
  CheckCircle2,
  Send,
  Users,
  Sparkles,
  Quote,
  ArrowUpRight,
  Loader2,
  AlertCircle,
  BadgeCheck,
} from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import { apiRequest, resolveAssetUrl } from '../services/api';
import { normalizeAbout } from '../data/aboutDefaults';

function FacebookIcon({ className = '' }) {
  return (
    <svg className={className} width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
    </svg>
  );
}

function InstagramIcon({ className = '' }) {
  return (
    <svg
      className={className}
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

export default function AboutPage() {
  const { data } = useSiteData();
  const about = normalizeAbout(data.siteContents?.about);
  const founder = about.founder;
  const contactInfo = about.contactInfo;
  const formSettings = contactInfo.form;
  const inquiryOptions = formSettings.inquiryOptions;

  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    organization: '',
    inquiryType: inquiryOptions[0]?.value || 'Editorial Inquiry',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const [failedPhotoUrl, setFailedPhotoUrl] = useState('');

  const showPhoto = Boolean(founder.photoUrl) && failedPhotoUrl !== founder.photoUrl;
  const phoneHref =
    founder.phoneHref || `tel:${String(founder.phone || '').replace(/[^\d+]/g, '')}`;
  const initials =
    founder.initials ||
    String(founder.name || 'NPT')
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 3)
      .map((word) => word[0])
      .join('')
      .toUpperCase();

  const resetForm = () => ({
    name: '',
    email: '',
    organization: '',
    inquiryType: inquiryOptions[0]?.value || 'Editorial Inquiry',
    message: '',
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await apiRequest('/api/inquiries', {
        method: 'POST',
        body: contactForm,
        token: '',
      });
      setSubmitted(true);
      setContactForm(resetForm());
    } catch (err) {
      setError(err.message || formSettings.errorMessage);
    } finally {
      setSubmitting(false);
    }
  };

  const inputCls =
    'w-full border border-slate-200 bg-white rounded-md px-3 py-2 text-[12.5px] text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#16627a] focus:ring-1 focus:ring-[#16627a]/20 transition-colors';
  const labelCls = 'block text-[11px] font-bold text-slate-600 uppercase tracking-wide mb-1';
  const quickFacts = [
    { label: about.quickFactLabels.established, value: about.established },
    { label: about.quickFactLabels.headquarters, value: about.headquarters },
    { label: about.quickFactLabels.registration, value: about.registration },
  ].filter((fact) => fact.value);

  return (
    <div className="pb-10 space-y-8">
      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-xl bg-gradient-to-r from-[#094454] via-[#0f5267] to-[#16627a] p-6 md:p-8 text-white shadow-xs">
        <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-[#8be8c4]/15 blur-3xl" aria-hidden="true" />
        <div className="pointer-events-none absolute -bottom-24 left-1/3 h-56 w-56 rounded-full bg-[#e8c97a]/10 blur-3xl" aria-hidden="true" />
        <div className="relative">
          <div className="inline-flex items-center gap-2 bg-white/15 text-white/90 text-[11px] font-bold uppercase tracking-widest px-3 py-1 rounded-full mb-3">
            <Building size={13} />
            <span>{about.heroBadge}</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold leading-tight mb-2">{about.heroTitle}</h1>
          <p className="text-white/80 text-[13px] leading-relaxed max-w-3xl">{about.heroSubtitle}</p>
          {about.heroTags.length > 0 && (
            <div className="mt-5 flex flex-wrap gap-2">
              {about.heroTags.map((item, index) => (
                <span
                  key={`${item}-${index}`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[10.5px] font-bold text-white/85"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-[#8be8c4]" />
                  {item}
                </span>
              ))}
            </div>
          )}
          {quickFacts.length > 0 && (
            <div className="mt-6 grid grid-cols-1 gap-2.5 border-t border-white/15 pt-5 sm:grid-cols-3">
              {quickFacts.map((fact, index) => (
                <div key={`${fact.label}-${index}`} className="rounded-lg border border-white/10 bg-white/[0.06] px-3.5 py-2.5 backdrop-blur-sm">
                  <div className="text-[9.5px] font-bold uppercase tracking-[0.16em] text-[#b7f4dc]">{fact.label}</div>
                  <div className="mt-1 text-[11.5px] font-semibold leading-snug text-white/90">{fact.value}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Founder / Admin Spotlight */}
      <section
        className="relative overflow-hidden rounded-2xl border border-[#d8e4dc] bg-gradient-to-br from-[#fbfaf3] via-white to-[#eef6f1] shadow-sm dark:border-slate-800 dark:from-slate-900 dark:via-slate-900 dark:to-slate-900"
        aria-label="Founder of Nepal Pharma Times"
      >
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#8be8c4]/20 blur-3xl dark:bg-[#16627a]/20" aria-hidden="true" />
        <div className="pointer-events-none absolute -bottom-28 -left-20 h-72 w-72 rounded-full bg-[#e8c97a]/20 blur-3xl dark:bg-[#16627a]/20" aria-hidden="true" />
        <div className="relative grid lg:grid-cols-[0.92fr_1.25fr]">
          <div className="relative overflow-hidden bg-gradient-to-br from-[#073d4b] via-[#0d5265] to-[#16627a] p-6 text-white sm:p-8">
            <div className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full border border-white/10" aria-hidden="true" />
            <div className="pointer-events-none absolute -bottom-24 -left-16 h-56 w-56 rounded-full border border-white/10" aria-hidden="true" />
            <div className="pointer-events-none absolute right-8 top-1/3 h-40 w-40 rounded-full bg-[#8be8c4]/10 blur-2xl" aria-hidden="true" />
            <div className="relative flex h-full flex-col">
              <div className="inline-flex w-fit items-center gap-2 rounded-full border border-[#8be8c4]/20 bg-[#8be8c4]/10 px-3 py-1 text-[10.5px] font-bold uppercase tracking-widest text-[#b7f4dc]">
                <Sparkles size={13} />
                <span>{about.founderSpotlightLabel}</span>
              </div>

              <div className="relative mx-auto mt-6 w-full max-w-[292px]">
                <div className="pointer-events-none absolute -left-4 -top-4 h-24 w-24 rounded-full border border-[#8be8c4]/25" aria-hidden="true" />
                <div className="pointer-events-none absolute -bottom-5 -right-5 h-32 w-32 rounded-full bg-[#e8c97a]/15 blur-xl" aria-hidden="true" />
                <div className="relative rounded-[28px] border border-white/20 bg-white/10 p-2 shadow-2xl shadow-black/25 backdrop-blur-sm">
                  <div className="relative overflow-hidden rounded-[21px] bg-gradient-to-br from-[#eaf7ef] via-[#c8f0df] to-[#8be8c4]">
                    {showPhoto ? (
                      <img
                        src={resolveAssetUrl(founder.photoUrl)}
                        alt={founder.name}
                        className="aspect-[4/5] w-full object-cover object-top"
                        onError={() => setFailedPhotoUrl(founder.photoUrl)}
                      />
                    ) : (
                      <div className="flex aspect-[4/5] w-full items-center justify-center text-5xl font-black tracking-tight text-[#0b4b5b]">
                        {initials}
                      </div>
                    )}
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#073d4b]/70 via-[#073d4b]/10 to-transparent" aria-hidden="true" />
                    <div className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-[#073d4b]/70 px-2.5 py-1 text-[10px] font-bold text-white backdrop-blur-sm">
                      <BadgeCheck size={12} className="text-[#8be8c4]" />
                      <span>{about.portalName}</span>
                    </div>
                  </div>
                  <span className="absolute -right-3 -top-3 flex h-10 w-10 items-center justify-center rounded-full border-2 border-white/60 bg-[#e8c97a] text-[#3d3213] shadow-lg">
                    <Sparkles size={17} />
                  </span>
                </div>
              </div>

              <div className="mt-5 text-center">
                <h2 className="text-xl font-extrabold leading-tight sm:text-2xl">{founder.name}</h2>
                <p className="mt-1 text-[12px] font-semibold uppercase tracking-wider text-[#b7f4dc]">{founder.role}</p>
              </div>

              <div className="mt-6 rounded-xl border border-white/15 bg-white/[0.07] p-4 backdrop-blur-sm">
                <Quote size={18} className="mb-1.5 text-[#8be8c4]" />
                <p className="text-[12.5px] leading-relaxed text-white/85">{founder.quote}</p>
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-center p-6 sm:p-8">
            <div className="flex items-center gap-2 text-[10.5px] font-bold uppercase tracking-[0.18em] text-[#16627a] dark:text-[#8be8c4]">
              <span className="h-px w-7 bg-[#16627a]/40 dark:bg-[#8be8c4]/40" />
              {founder.missionEyebrow}
            </div>
            <h2 className="mt-3 text-xl font-extrabold leading-tight text-slate-900 sm:text-2xl">
              {founder.missionHeading}
            </h2>
            <div className="mt-4 space-y-3">
              {founder.bio.filter(Boolean).map((paragraph, idx) => (
                <p key={idx} className="text-[12.5px] leading-relaxed text-slate-600 sm:text-[13px]">
                  {paragraph}
                </p>
              ))}
            </div>

            {founder.focus.length > 0 && (
              <div className="mt-5 flex flex-wrap gap-2">
                {founder.focus.map((item, index) => (
                  <span
                    key={`${item}-${index}`}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#bcd5de] bg-white/80 px-3 py-1 text-[10.5px] font-bold text-[#16627a] dark:border-slate-700 dark:bg-slate-800/80 dark:text-[#8be8c4]"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-[#5d8557] dark:bg-[#8be8c4]" />
                    {item}
                  </span>
                ))}
              </div>
            )}

            <div className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {founder.location && (
                <div className="flex items-start gap-2.5 rounded-lg border border-slate-200/80 bg-white/70 px-3.5 py-2.5 text-[12px] text-[#334155] dark:border-white/10 dark:bg-white/[0.06] dark:text-[#e2e8f0]">
                  <MapPin size={15} className="mt-0.5 flex-shrink-0 text-[#16627a] dark:text-[#8be8c4]" />
                  <span>{founder.location}</span>
                </div>
              )}
              {founder.phone && (
                <a
                  href={phoneHref}
                  className="flex items-center gap-2.5 rounded-lg border border-slate-200/80 bg-white/70 px-3.5 py-2.5 text-[12px] text-[#334155] transition-colors hover:border-[#8be8c4] hover:text-[#16627a] dark:border-white/10 dark:bg-white/[0.06] dark:text-[#e2e8f0] dark:hover:text-[#8be8c4]"
                >
                  <Phone size={15} className="flex-shrink-0 text-[#16627a] dark:text-[#8be8c4]" />
                  <span>{founder.phone}</span>
                </a>
              )}
              {founder.email && (
                <a
                  href={`mailto:${founder.email}`}
                  className="flex items-center gap-2.5 rounded-lg border border-slate-200/80 bg-white/70 px-3.5 py-2.5 text-[12px] text-[#334155] transition-colors hover:border-[#8be8c4] hover:text-[#16627a] dark:border-white/10 dark:bg-white/[0.06] dark:text-[#e2e8f0] dark:hover:text-[#8be8c4] sm:col-span-2"
                >
                  <Mail size={15} className="flex-shrink-0 text-[#16627a] dark:text-[#8be8c4]" />
                  <span className="break-all">{founder.email}</span>
                </a>
              )}
            </div>

            {(founder.facebook || founder.instagram) && (
              <div className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap">
                {founder.facebook && (
                  <a
                    href={founder.facebook}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#16627a]/20 bg-white px-4 py-2.5 text-[12px] font-bold text-[#16627a] shadow-2xs transition-colors hover:border-[#16627a]/40 hover:bg-[#eef6f1] dark:border-slate-700 dark:text-[#8be8c4] dark:hover:border-[#8be8c4]/40 dark:hover:bg-slate-800"
                  >
                    <FacebookIcon className="h-4 w-4" />
                    {about.facebookButtonLabel}
                    <ArrowUpRight size={14} className="opacity-60" />
                  </a>
                )}
                {founder.instagram && (
                  <a
                    href={founder.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#16627a]/20 bg-white px-4 py-2.5 text-[12px] font-bold text-[#16627a] shadow-2xs transition-colors hover:border-[#16627a]/40 hover:bg-[#eef6f1] dark:border-slate-700 dark:text-[#8be8c4] dark:hover:border-[#8be8c4]/40 dark:hover:bg-slate-800"
                  >
                    <InstagramIcon className="h-4 w-4" />
                    {about.instagramButtonLabel}
                    <ArrowUpRight size={14} className="opacity-60" />
                  </a>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Mission & Vision Section */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-5" aria-label="Mission and Vision">
        <div className="relative overflow-hidden bg-white border border-slate-200 rounded-xl p-6 shadow-xs hover:border-[#bcd5de] transition-all">
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#5d8557] to-[#8be8c4]" aria-hidden="true" />
          <div className="w-12 h-12 rounded-lg bg-[#eef5ea] text-[#5d8557] flex items-center justify-center mb-4">
            <Award size={24} />
          </div>
          <h2 className="text-lg font-extrabold text-slate-900 mb-2">{about.missionSectionTitle}</h2>
          <p className="text-[13px] text-slate-600 leading-relaxed">{about.mission}</p>
        </div>

        <div className="relative overflow-hidden bg-white border border-slate-200 rounded-xl p-6 shadow-xs hover:border-[#bcd5de] transition-all">
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#16627a] to-[#8be8c4]" aria-hidden="true" />
          <div className="w-12 h-12 rounded-lg bg-[#e4eff3] text-[#16627a] flex items-center justify-center mb-4">
            <ShieldCheck size={24} />
          </div>
          <h2 className="text-lg font-extrabold text-slate-900 mb-2">{about.visionSectionTitle}</h2>
          <p className="text-[13px] text-slate-600 leading-relaxed">{about.vision}</p>
        </div>
      </section>

      {/* Core Pillars */}
      {about.corePillars.length > 0 && (
        <section aria-label="Core Pillars">
          <h2 className="text-[15px] font-extrabold text-slate-800 uppercase tracking-widest mb-4 border-b-2 border-[#bcd5de] pb-1.5">
            {about.pillarsSectionTitle}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {about.corePillars.map((pillar, idx) => (
              <div key={idx} className="bg-white border border-slate-200 rounded-lg p-5 shadow-xs relative overflow-hidden group hover:border-[#bcd5de] transition-all">
                <span className="text-3xl font-extrabold text-slate-100 group-hover:text-[#e4eff3] transition-colors absolute top-3 right-3 select-none">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <h3 className="text-[13.5px] font-extrabold text-slate-900 mb-2 relative z-10">{pillar.title}</h3>
                <p className="text-[12px] text-slate-600 leading-relaxed relative z-10">{pillar.desc}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Historical Milestones */}
      {about.historicalMilestones.length > 0 && (
        <section aria-label="Historical Milestones">
          <div className="mb-4">
            <h2 className="text-[15px] font-extrabold text-slate-800 uppercase tracking-widest border-b-2 border-[#bcd5de] pb-1.5">
              {about.milestonesSectionTitle}
            </h2>
            {about.milestonesIntro && (
              <p className="text-[12.5px] text-slate-500 mt-1">{about.milestonesIntro}</p>
            )}
          </div>

          <div className="space-y-3">
            {about.historicalMilestones.map((item, idx) => (
              <div key={idx} className="bg-white border border-slate-200 rounded-lg p-4 flex flex-col sm:flex-row sm:items-center gap-3 shadow-2xs hover:border-[#bcd5de] transition-all">
                <div className="inline-flex items-center gap-1.5 bg-[#e4eff3] text-[#16627a] font-mono text-[12px] font-extrabold px-3 py-1 rounded-md flex-shrink-0 self-start sm:self-center">
                  <Calendar size={13} />
                  <span>{item.year}</span>
                </div>
                <p className="text-[12.5px] text-slate-700 leading-relaxed">{item.event}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Editorial Governance */}
      {about.editorialGovernance.length > 0 && (
        <section aria-label="Editorial Governance">
          <h2 className="text-[15px] font-extrabold text-slate-800 uppercase tracking-widest mb-4 border-b-2 border-[#bcd5de] pb-1.5">
            {about.governanceSectionTitle}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {about.editorialGovernance.map((gov, idx) => (
              <div key={idx} className="bg-white border border-slate-200 rounded-lg p-4 shadow-xs text-center flex flex-col items-center">
                <div className="w-10 h-10 rounded-full bg-[#eef5ea] text-[#5d8557] flex items-center justify-center mb-2.5">
                  <Users size={18} />
                </div>
                <h3 className="text-[13px] font-extrabold text-slate-900 mb-0.5">{gov.name}</h3>
                <p className="text-[11.5px] text-slate-500 font-medium">{gov.role}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Contact & Editorial Desk Section */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs" aria-label="Editorial Secretariat & Contact Desk">
        <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_1.4fr]">
          {/* Left: Secretariat Info */}
          <div className="bg-[#16627a] text-white p-5 sm:p-6 md:p-8 flex flex-col justify-between">
            <div>
              <h2 className="text-xl font-extrabold mb-2">{contactInfo.deskTitle}</h2>
              <p className="text-white/80 text-[12.5px] leading-relaxed mb-6">{contactInfo.deskDescription}</p>

              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <MapPin size={18} className="text-[#8be8c4] flex-shrink-0 mt-0.5" />
                  <div>
                    <div className="text-[11px] uppercase tracking-wider text-white/60 font-bold">{contactInfo.infoLabels.address}</div>
                    <div className="text-[12.5px] font-medium text-white">{contactInfo.address}</div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone size={18} className="text-[#8be8c4] flex-shrink-0 mt-0.5" />
                  <div>
                    <div className="text-[11px] uppercase tracking-wider text-white/60 font-bold">{contactInfo.infoLabels.phone}</div>
                    <div className="text-[12.5px] font-medium text-white">{contactInfo.phone}</div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail size={18} className="text-[#8be8c4] flex-shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <div className="text-[11px] uppercase tracking-wider text-white/60 font-bold">{contactInfo.infoLabels.emails}</div>
                    <div className="mt-0.5 text-[11px] text-white/60">{contactInfo.infoLabels.generalEmail}</div>
                    <div className="text-[11px] sm:text-[12.5px] font-medium text-white break-words">{contactInfo.email}</div>
                    <div className="mt-1 text-[11px] text-white/60">{contactInfo.infoLabels.regulatoryEmail}</div>
                    <div className="text-[11px] sm:text-[12.5px] font-medium text-white break-words">{contactInfo.regulatoryDesk}</div>
                    {contactInfo.careersDesk && (
                      <>
                        <div className="mt-1 text-[11px] text-white/60">Career Desk</div>
                        <div className="text-[11px] sm:text-[12.5px] font-medium text-white break-words">{contactInfo.careersDesk}</div>
                      </>
                    )}
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock size={18} className="text-[#8be8c4] flex-shrink-0 mt-0.5" />
                  <div>
                    <div className="text-[11px] uppercase tracking-wider text-white/60 font-bold">{contactInfo.infoLabels.hours}</div>
                    <div className="text-[12.5px] font-medium text-white">{contactInfo.hours}</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-4 border-t border-white/20 text-[11px] text-white/60">
              {contactInfo.deskFooterBadge}
            </div>
          </div>

          {/* Right: Contact Form */}
          <div className="p-6 md:p-8">
            <h3 className="text-lg font-extrabold text-slate-900 mb-1">{contactInfo.formTitle}</h3>
            <p className="text-[12px] text-slate-500 mb-5">{contactInfo.formSubtitle}</p>

            {submitted ? (
              <div className="flex flex-col items-center justify-center p-8 text-center gap-3 bg-[#eef5ea] rounded-xl text-[#5d8557]">
                <CheckCircle2 size={44} />
                <h4 className="text-base font-extrabold text-slate-900">{formSettings.successTitle}</h4>
                <p className="text-[12.5px] text-slate-600 max-w-sm">{formSettings.successMessage}</p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="mt-2 inline-flex items-center gap-1.5 rounded-md border border-[#5d8557]/30 bg-white px-4 py-2 text-[12px] font-bold text-[#16627a] transition-colors hover:bg-[#e4eff3]"
                >
                  <Send size={13} />
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3.5">
                {error && (
                  <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-[12px] font-semibold text-red-700">
                    <AlertCircle size={15} className="mt-0.5 flex-shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label htmlFor="abt-name" className={labelCls}>{formSettings.nameLabel}</label>
                    <input
                      id="abt-name"
                      type="text"
                      required
                      maxLength={150}
                      placeholder={formSettings.namePlaceholder}
                      value={contactForm.name}
                      onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label htmlFor="abt-email" className={labelCls}>{formSettings.emailLabel}</label>
                    <input
                      id="abt-email"
                      type="email"
                      required
                      maxLength={190}
                      placeholder={formSettings.emailPlaceholder}
                      value={contactForm.email}
                      onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                      className={inputCls}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label htmlFor="abt-org" className={labelCls}>{formSettings.organizationLabel}</label>
                    <input
                      id="abt-org"
                      type="text"
                      maxLength={200}
                      placeholder={formSettings.organizationPlaceholder}
                      value={contactForm.organization}
                      onChange={(e) => setContactForm({ ...contactForm, organization: e.target.value })}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label htmlFor="abt-type" className={labelCls}>{formSettings.categoryLabel}</label>
                    <select
                      id="abt-type"
                      value={contactForm.inquiryType}
                      onChange={(e) => setContactForm({ ...contactForm, inquiryType: e.target.value })}
                      className={`${inputCls} bg-white`}
                    >
                      {inquiryOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="abt-msg" className={labelCls}>{formSettings.messageLabel}</label>
                  <textarea
                    id="abt-msg"
                    rows={4}
                    required
                    maxLength={5000}
                    placeholder={formSettings.messagePlaceholder}
                    value={contactForm.message}
                    onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                    className={inputCls}
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 bg-[#16627a] hover:bg-[#135265] disabled:opacity-60 text-white text-[12.5px] font-bold px-5 py-2.5 rounded-md transition-colors shadow-xs"
                >
                  {submitting ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />}
                  <span>{submitting ? formSettings.sendingButtonText : formSettings.submitButtonText}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
