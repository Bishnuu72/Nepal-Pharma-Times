import { useId, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Loader2,
  Mail,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { apiRequest } from '../services/api';

export default function NewsletterSignup({ variant = 'footer', source }) {
  const inputId = useId();
  const [email, setEmail] = useState('');
  const [subscribing, setSubscribing] = useState(false);
  const [status, setStatus] = useState(null);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || subscribing) return;

    setSubscribing(true);
    setStatus(null);
    try {
      const response = await apiRequest('/api/newsletter/subscribe', {
        method: 'POST',
        body: {
          email: trimmed,
          source: source || (variant === 'card' ? 'home_sidebar' : 'footer'),
        },
        token: '',
      });
      setStatus({ type: 'success', message: response.message || "You're subscribed!" });
      if (!response.alreadySubscribed) setEmail('');
    } catch (err) {
      setStatus({
        type: 'error',
        message: err.message || 'Could not subscribe right now. Please try again.',
      });
    } finally {
      setSubscribing(false);
    }
  };

  const statusNode = status ? (
    <p
      className={`inline-flex items-start gap-1.5 text-[11px] font-semibold leading-snug ${
        status.type === 'error'
          ? 'text-red-600 dark:text-red-400'
          : 'text-[#4f7549] dark:text-[#a7f3d0]'
      }`}
      aria-live="polite"
    >
      {status.type === 'error' ? (
        <AlertCircle size={13} className="mt-0.5 shrink-0" />
      ) : (
        <CheckCircle2 size={13} className="mt-0.5 shrink-0" />
      )}
      <span>{status.message}</span>
    </p>
  ) : null;

  const handleChange = (event) => {
    setEmail(event.target.value);
    if (status) setStatus(null);
  };

  if (variant === 'card') {
    const benefits = [
      'Regulatory & policy alerts',
      'Jobs, research & event updates',
      'Exam-ready study resources',
    ];

    return (
      <section
        aria-label="Newsletter signup"
        className="relative overflow-hidden rounded-[26px] border border-[#bcd5de]/80 bg-white shadow-[0_26px_60px_-42px_rgba(9,68,84,0.55)] transition-shadow duration-300 hover:shadow-[0_30px_70px_-40px_rgba(9,68,84,0.65)] dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="relative overflow-hidden bg-gradient-to-br from-[#094454] via-[#0e586c] to-[#16627a] px-5 pb-6 pt-5 text-white">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-14 -top-16 h-44 w-44 rounded-full border border-white/10"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-7 -top-9 h-28 w-28 rounded-full border border-white/10 bg-white/5"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-16 -left-10 h-36 w-36 rounded-full bg-[#5eead4]/15 blur-2xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.14)_1px,transparent_1px)] bg-[size:12px_12px] opacity-40"
          />

          <div className="relative flex items-start justify-between gap-3">
            <div className="min-w-0">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-[0.18em] text-[#c8f0e3] backdrop-blur">
                <Sparkles size={11} /> Weekly Newsletter
              </span>
              <h2 className="mt-3 text-[22px] font-black leading-[1.12] tracking-tight">
                The Pharma
                <span className="block text-[#9fe8c9]">Brief</span>
              </h2>
            </div>
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-white/10 text-[#d5f5ea] shadow-[inset_0_1px_0_rgba(255,255,255,0.15)] backdrop-blur">
              <Mail size={19} />
            </span>
          </div>

          <p className="relative mt-3 text-[11.5px] font-medium leading-relaxed text-[#d9ece7]">
            Your weekly edge in Nepal&apos;s pharmacy world. Get the most
            important headlines, opportunities and insights — straight to your
            inbox.
          </p>
        </div>

        <div className="px-5 pb-5 pt-4">
          <ul className="space-y-1.5">
            {benefits.map((benefit) => (
              <li
                key={benefit}
                className="flex items-center gap-2 text-[11.5px] font-semibold text-slate-700 dark:text-slate-300"
              >
                <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#e4eff3] text-[#16627a] dark:bg-[#16627a]/30 dark:text-[#8be8c4]">
                  <CheckCircle2 size={11} />
                </span>
                {benefit}
              </li>
            ))}
          </ul>

          <form onSubmit={handleSubmit} className="mt-4 space-y-2.5">
            <label htmlFor={inputId} className="sr-only">
              Email address
            </label>
            <div className="relative">
              <Mail
                size={15}
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                id={inputId}
                type="email"
                required
                autoComplete="email"
                placeholder="Enter your email address"
                value={email}
                onChange={handleChange}
                className="h-11 w-full rounded-full border border-slate-200 bg-white pl-10 pr-4 text-[12px] text-slate-800 shadow-[0_2px_10px_rgba(15,23,42,0.04)] transition placeholder:text-slate-400 focus:border-[#16627a] focus:outline-none focus:ring-2 focus:ring-[#16627a]/15 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:placeholder:text-slate-500"
              />
            </div>
            <button
              type="submit"
              disabled={subscribing}
              className="group/btn inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#16627a] to-[#0e586c] px-5 text-[12.5px] font-extrabold text-white shadow-[0_12px_24px_-12px_rgba(22,98,122,0.85)] transition hover:from-[#0f4c5c] hover:to-[#094454] hover:shadow-[0_14px_28px_-12px_rgba(9,68,84,0.9)] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {subscribing ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <Sparkles size={14} />
              )}
              {subscribing ? 'Subscribing...' : 'Subscribe — it’s free'}
              {!subscribing && (
                <ArrowRight
                  size={14}
                  className="transition-transform duration-200 group-hover/btn:translate-x-0.5"
                />
              )}
            </button>
          </form>

          <div className="mt-2.5 flex min-h-[16px] justify-center">{statusNode}</div>

          <p className="mt-2 text-center text-[10px] leading-relaxed text-slate-500 dark:text-slate-400">
            Join pharmacy professionals, students &amp; educators across Nepal.
          </p>
          <p className="mt-2 flex items-center justify-center gap-1.5 text-[9.5px] font-bold uppercase tracking-[0.12em] text-slate-400 dark:text-slate-500">
            <ShieldCheck size={12} className="text-[#5d8557] dark:text-[#9fe0b0]" />
            No spam · Unsubscribe anytime
          </p>
        </div>
      </section>
    );
  }

  return (
    <section aria-label="Newsletter signup" className="mx-auto flex w-full max-w-[620px] flex-col items-center text-center">
      <h2 className="text-[13px] font-extrabold uppercase tracking-[0.22em] text-[#16627a] sm:text-[14px]">
        Newsletter
      </h2>
      <p className="mt-1.5 text-[10.5px] leading-snug text-slate-500 dark:text-slate-400 sm:text-[11px]">
        Join our community of subscribers and receive regular updates
      </p>

      <form
        onSubmit={handleSubmit}
        className="mt-3 flex w-full max-w-[500px] items-center justify-center gap-2"
      >
        <label htmlFor={inputId} className="sr-only">
          Email address
        </label>
        <input
          id={inputId}
          type="email"
          required
          autoComplete="email"
          placeholder="Your Email Address"
          value={email}
          onChange={handleChange}
          className="h-9 w-full min-w-0 flex-1 rounded-full border border-slate-200 bg-white px-4 text-[12px] text-slate-800 shadow-[0_2px_8px_rgba(15,23,42,0.04)] placeholder:text-slate-500 focus:border-[#16627a] focus:outline-none focus:ring-2 focus:ring-[#16627a]/15 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:placeholder:text-slate-500"
        />
        <button
          type="submit"
          disabled={subscribing}
          className="inline-flex h-9 min-w-[104px] shrink-0 items-center justify-center gap-1.5 rounded-full bg-[#16627a] px-4 text-[12px] font-bold text-white shadow-[0_8px_20px_-10px_rgba(22,98,122,0.7)] transition hover:bg-[#0f4c5c] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {subscribing ? <Loader2 size={14} className="animate-spin" /> : null}
          {subscribing ? 'Subscribing...' : 'Subscribe'}
        </button>
      </form>

      <div className="mt-1.5 min-h-[15px]">{statusNode}</div>
    </section>
  );
}
