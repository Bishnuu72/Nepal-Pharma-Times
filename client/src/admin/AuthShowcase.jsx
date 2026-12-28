import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';

const SLIDES = [
  {
    image: '/images/hero-lab.jpg',
    alt: 'Scientist pipetting samples in a pharmaceutical laboratory',
    kicker: 'Research & evidence',
    title: 'Keeping pharmacy professionals informed.',
    description:
      "From drug regulation to clinical practice — the stories that shape Nepal's pharmaceutical sector.",
  },
  {
    image: '/images/news-workshop.jpg',
    alt: 'Pharmacy professionals collaborating during a workshop',
    kicker: 'Newsroom & community',
    title: 'A newsroom built for pharmacy practice.',
    description:
      'Breaking notices, policy briefs, interviews, jobs and learning resources in one trusted place.',
  },
  {
    image: '/images/news-interview.jpg',
    alt: 'Healthcare leaders discussing regulatory affairs',
    kicker: 'Policy & regulation',
    title: 'Context behind every circular.',
    description:
      'Clear, dependable reporting on DDA updates, medicines standards and healthcare policy.',
  },
  {
    image: '/images/news-price-cap.jpg',
    alt: 'Medicines and pharmacy counter with a pharmacist in the background',
    kicker: 'From the counter',
    title: 'Independent journalism for better healthcare.',
    description:
      'Manage and publish trusted content for pharmacists, students and researchers across Nepal.',
  },
];

const SLIDE_INTERVAL_MS = 5500;

export default function AuthShowcase() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return undefined;

    const timer = setInterval(() => {
      if (!paused) {
        setActiveIndex((current) => (current + 1) % SLIDES.length);
      }
    }, SLIDE_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [paused]);

  const activeSlide = SLIDES[activeIndex];

  return (
    <section
      className="relative h-[250px] overflow-hidden bg-[#062f3c] sm:h-[300px] lg:h-auto lg:min-h-screen"
      aria-label="Nepal Pharma Times newsroom showcase"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {SLIDES.map((slide, index) => (
        <div
          key={slide.image}
          className={`absolute inset-0 transition-opacity duration-[1200ms] ease-out ${
            index === activeIndex ? 'z-10 opacity-100' : 'z-0 opacity-0'
          }`}
          aria-hidden={index !== activeIndex}
        >
          <img
            src={slide.image}
            alt={index === activeIndex ? slide.alt : ''}
            className={`h-full w-full object-cover ${
              index === activeIndex ? 'auth-slide-image' : ''
            }`}
            loading={index === 0 ? 'eager' : 'lazy'}
          />
        </div>
      ))}

      <div className="absolute inset-0 z-20 bg-[#04232d]/35" />
      <div className="absolute inset-0 z-20 bg-gradient-to-r from-[#04232d] via-[#094454]/70 to-[#16627a]/15" />
      <div className="absolute inset-0 z-20 bg-gradient-to-t from-[#031c24] via-transparent to-[#062b37]/45" />
      <div className="editorial-grid absolute inset-0 z-20 opacity-25" />

      <div className="relative z-30 flex h-full flex-col justify-between p-5 text-white sm:p-8 lg:p-10 xl:p-14">
        <div className="flex items-start justify-between gap-4">
          <Link
            to="/"
            className="inline-flex items-center rounded-xl bg-[#ffffff] px-3 py-2 shadow-[0_12px_28px_-14px_rgba(0,0,0,0.65)] transition-transform hover:scale-[1.02]"
            aria-label="Nepal Pharma Times home"
          >
            <img
              src="/Nepal Pharma Times Logo.png"
              alt="Nepal Pharma Times"
              className="h-7 w-auto sm:h-8 lg:h-9"
            />
          </Link>
          <span className="hidden items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[10.5px] font-bold uppercase tracking-[0.14em] text-white/90 backdrop-blur-md sm:inline-flex">
            <ShieldCheck size={13} className="text-[#7de3bd]" />
            Editorial CMS
          </span>
        </div>

        <div className="max-w-[560px] pb-1">
          <div
            key={`kicker-${activeIndex}`}
            className="mb-2.5 flex items-center gap-2.5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#9ce8ce] sm:text-[11px]"
          >
            <span className="h-px w-7 bg-[#7de3bd]" />
            {activeSlide.kicker}
          </div>
          <h2
            key={`title-${activeIndex}`}
            className="animate-fadeIn font-serif text-[22px] font-bold leading-[1.28] tracking-[-0.01em] text-white sm:text-[30px] lg:text-[36px] xl:text-[42px]"
          >
            {activeSlide.title}
          </h2>
          <p
            key={`desc-${activeIndex}`}
            className="animate-fadeIn mt-3 hidden max-w-md text-[12.5px] leading-relaxed text-white/80 sm:block lg:text-[13.5px]"
          >
            {activeSlide.description}
          </p>
        </div>

        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2" role="tablist" aria-label="Showcase slides">
            {SLIDES.map((slide, index) => (
              <button
                key={slide.image}
                type="button"
                role="tab"
                aria-selected={index === activeIndex}
                aria-label={`Show slide ${index + 1}: ${slide.kicker}`}
                onClick={() => setActiveIndex(index)}
                className={`h-1.5 rounded-full transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7de3bd] focus-visible:ring-offset-2 focus-visible:ring-offset-[#062f3c] ${
                  index === activeIndex
                    ? 'w-8 bg-[#7de3bd]'
                    : 'w-3 bg-white/35 hover:bg-white/65'
                }`}
              />
            ))}
          </div>
          <span className="text-[10.5px] font-bold tracking-[0.2em] text-white/70">
            0{activeIndex + 1} <span className="text-white/35">/</span> 0{SLIDES.length}
          </span>
        </div>
      </div>
    </section>
  );
}
