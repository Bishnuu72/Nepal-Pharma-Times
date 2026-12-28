import { useId, useState } from 'react';
import { AlertCircle, CheckCircle2, Loader2, Mail } from 'lucide-react';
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
    return (
      <section
        aria-label="Newsletter signup"
        className="overflow-hidden rounded-[24px] border border-slate-200/80 bg-white shadow-[0_22px_55px_-46px_rgba(9,68,84,0.5)] dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="relative overflow-hidden bg-gradient-to-br from-[#0e586c] via-[#16627a] to-[#0f4c5c] px-5 py-4 text-center text-white">
          <div className="pointer-events-none absolute -right-8 -top-10 h-28 w-28 rounded-full bg-white/10 blur-2xl" />
          <p className="relative text-[9.5px] font-extrabold uppercase tracking-[0.2em] text-[#b9ded4]">
            Stay updated
          </p>
          <h2 className="relative mt-1 text-[18px] font-black uppercase tracking-[0.2em]">
            Newsletter
          </h2>
          <p className="relative mt-1.5 text-[11px] font-medium leading-relaxed text-[#d9ece7]">
            Join our community of subscribers and receive regular updates
          </p>
        </div>

        <div className="p-4">
          <form onSubmit={handleSubmit} className="space-y-2.5">
            <label htmlFor={inputId} className="sr-only">
              Email address
            </label>
            <div className="relative">
              <Mail
                size={14}
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                id={inputId}
                type="email"
                required
                autoComplete="email"
                placeholder="Your Email Address"
                value={email}
                onChange={handleChange}
                className="h-11 w-full rounded-full border border-slate-200 bg-white pl-10 pr-4 text-[12.5px] text-slate-800 shadow-[0_2px_8px_rgba(15,23,42,0.04)] placeholder:text-slate-400 focus:border-[#16627a] focus:outline-none focus:ring-2 focus:ring-[#16627a]/15 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:placeholder:text-slate-500"
              />
            </div>
            <button
              type="submit"
              disabled={subscribing}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#16627a] px-5 text-[12.5px] font-extrabold text-white shadow-[0_8px_20px_-10px_rgba(22,98,122,0.7)] transition hover:bg-[#0f4c5c] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {subscribing ? <Loader2 size={14} className="animate-spin" /> : null}
              {subscribing ? 'Subscribing...' : 'Subscribe'}
            </button>
          </form>
          <div className="mt-2.5 min-h-[16px] text-center">{statusNode}</div>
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
