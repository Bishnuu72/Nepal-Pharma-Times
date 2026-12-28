import { ArrowRight, BadgeCheck, MapPin, Quote, Target, Telescope } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import { resolveAssetUrl } from '../services/api';
import { normalizeAbout } from '../data/aboutDefaults';

export default function HomeAboutShowcase({ onLearnMore }) {
  const { data } = useSiteData();
  const about = normalizeAbout(data.siteContents?.about || {});
  const founder = about.founder || {};
  const photo = founder.photoUrl ? resolveAssetUrl(founder.photoUrl) : '';
  const bio = Array.isArray(founder.bio) ? founder.bio : [];
  const focus = Array.isArray(founder.focus) ? founder.focus : [];

  return (
    <section
      aria-label="About Nepal Pharma Times and founder"
      className="relative overflow-hidden rounded-[30px] bg-[#0b3440] text-white shadow-[0_34px_80px_-52px_rgba(7,45,57,0.9)]"
    >
      <div className="pointer-events-none absolute inset-0 opacity-40 [background-image:radial-gradient(circle_at_12%_18%,rgba(93,133,87,0.55),transparent_32%),radial-gradient(circle_at_88%_20%,rgba(22,98,122,0.9),transparent_38%),linear-gradient(135deg,transparent_40%,rgba(255,255,255,0.04)_40%,rgba(255,255,255,0.04)_41%,transparent_41%)]" />
      <div className="relative grid gap-0 lg:grid-cols-[0.86fr_1.34fr]">
        <div className="relative min-h-[290px] overflow-hidden bg-gradient-to-br from-[#123f4d] to-[#1e5f72] sm:min-h-[360px]">
          {photo ? (
            <img
              src={photo}
              alt={founder.name || about.portalName}
              className="absolute inset-0 h-full w-full object-cover object-center"
              loading="lazy"
              onError={(event) => {
                event.currentTarget.style.display = 'none';
              }}
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-[72px] font-black tracking-tighter text-white/20">
                {founder.initials || 'NPT'}
              </span>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#071f27]/90 via-[#071f27]/20 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e2572b] px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-[0.16em] text-white">
              {about.founderSpotlightLabel || 'Founder Spotlight'}
            </span>
            <h3 className="mt-2 text-[22px] font-black leading-tight sm:text-[25px]">
              {founder.name || 'Kaushal Kumar Yadav'}
            </h3>
            <p className="mt-1 text-[11.5px] font-semibold text-white/70">
              {founder.role || 'Founder, Nepal Pharma Times'}
            </p>
          </div>
        </div>

        <div className="flex flex-col justify-center p-5 sm:p-8 lg:p-9">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[9.5px] font-extrabold uppercase tracking-[0.16em] text-[#bdeee4] ring-1 ring-white/10">
              <BadgeCheck size={12} /> Independent Pharma Journalism
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#5d8557]/35 px-2.5 py-1 text-[9.5px] font-bold text-[#cbe7c5]">
              Since {about.established || '2023'}
            </span>
          </div>

          <h2 className="mt-4 max-w-2xl text-[24px] font-black leading-[1.14] tracking-tight sm:text-[30px]">
            {founder.missionHeading || "A voice for Nepal's pharmaceutical community"}
          </h2>

          {bio[0] && (
            <p className="mt-3.5 max-w-2xl text-[12.5px] leading-relaxed text-white/70 sm:text-[13.5px]">
              {bio[0]}
            </p>
          )}

          {founder.quote && (
            <div className="mt-5 flex items-start gap-3 rounded-2xl border border-white/10 bg-white/[0.07] p-4 backdrop-blur-sm">
              <Quote size={18} className="mt-0.5 shrink-0 text-[#f0a58d]" />
              <p className="font-serif text-[13.5px] italic leading-relaxed text-white/90 sm:text-[15px]">
                &ldquo;{founder.quote}&rdquo;
              </p>
            </div>
          )}

          <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <div className="rounded-xl border border-white/10 bg-white/[0.05] p-3">
              <div className="flex items-center gap-1.5 text-[9.5px] font-extrabold uppercase tracking-[0.16em] text-[#9fd8e3]">
                <Target size={12} /> Mission
              </div>
              <p className="mt-1.5 text-[11.5px] leading-relaxed text-white/70 line-clamp-3">{about.mission}</p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/[0.05] p-3">
              <div className="flex items-center gap-1.5 text-[9.5px] font-extrabold uppercase tracking-[0.16em] text-[#b8dcae]">
                <Telescope size={12} /> Vision
              </div>
              <p className="mt-1.5 text-[11.5px] leading-relaxed text-white/70 line-clamp-3">{about.vision}</p>
            </div>
          </div>

          {focus.length > 0 && (
            <div className="mt-5 flex flex-wrap items-center gap-2">
              {focus.slice(0, 4).map((item) => (
                <span
                  key={item}
                  className="rounded-full border border-white/10 bg-white/[0.06] px-2.5 py-1 text-[10px] font-semibold text-white/75"
                >
                  {item}
                </span>
              ))}
              {founder.location && (
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-white/55">
                  <MapPin size={11} /> {founder.location}
                </span>
              )}
            </div>
          )}

          <div className="mt-6">
            <button
              type="button"
              onClick={onLearnMore}
              className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-[11px] font-extrabold text-[#0b3440] shadow-sm transition hover:bg-[#d9f0f4]"
            >
              Learn more about us <ArrowRight size={13} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
