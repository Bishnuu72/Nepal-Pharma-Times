import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AlertCircle, ArrowLeft, CheckCircle2, Loader2, MailX } from 'lucide-react';
import { apiRequest } from '../services/api';

export default function NewsletterUnsubscribePage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const [status, setStatus] = useState(token ? 'loading' : 'error');
  const [message, setMessage] = useState(
    token
      ? 'Updating your newsletter preferences...'
      : 'This unsubscribe link is missing its verification token.'
  );

  useEffect(() => {
    if (!token) return undefined;
    let cancelled = false;
    apiRequest('/api/newsletter/unsubscribe', {
      method: 'POST',
      body: { token },
      token: '',
    })
      .then((response) => {
        if (cancelled) return;
        setStatus('success');
        setMessage(response.message || 'You have been unsubscribed from Nepal Pharma Times newsletters.');
      })
      .catch((err) => {
        if (cancelled) return;
        setStatus('error');
        setMessage(err.message || 'This unsubscribe link is invalid or has expired.');
      });
    return () => {
      cancelled = true;
    };
  }, [token]);

  const Icon = status === 'loading' ? Loader2 : status === 'success' ? CheckCircle2 : status === 'error' ? AlertCircle : MailX;

  return (
    <div className="mx-auto flex max-w-3xl flex-col items-center px-4 py-14 sm:py-20">
      <div className="w-full max-w-xl overflow-hidden rounded-[26px] border border-slate-200 bg-white shadow-[0_28px_70px_-48px_rgba(9,68,84,0.55)] dark:border-slate-800 dark:bg-slate-900">
        <div className="h-1.5 w-full bg-gradient-to-r from-[#16627a] via-[#5d8557] to-[#e2572b]" />
        <div className="px-6 py-10 text-center sm:px-10">
          <span
            className={`mx-auto flex h-14 w-14 items-center justify-center rounded-2xl ${
              status === 'success'
                ? 'bg-[#eef5ea] text-[#5d8557] dark:bg-[#5d8557]/20 dark:text-[#a7f3d0]'
                : status === 'error'
                  ? 'bg-red-50 text-red-600 dark:bg-red-500/15 dark:text-red-300'
                  : 'bg-[#e4eff3] text-[#16627a] dark:bg-[#16627a]/25 dark:text-[#8be8c4]'
            }`}
          >
            <Icon size={26} className={status === 'loading' ? 'animate-spin' : ''} />
          </span>
          <p className="mt-5 text-[10px] font-extrabold uppercase tracking-[0.22em] text-[#16627a] dark:text-[#8be8c4]">
            Newsletter preferences
          </p>
          <h1 className="mt-2 font-serif text-2xl font-bold text-slate-900 dark:text-white sm:text-[28px]">
            {status === 'loading'
              ? 'Updating your subscription'
              : status === 'success'
                ? 'You are unsubscribed'
                : 'We could not update your subscription'}
          </h1>
          <p className="mx-auto mt-3 max-w-md text-[13px] leading-relaxed text-slate-500 dark:text-slate-400">
            {message}
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#16627a] px-5 py-2.5 text-[12px] font-extrabold text-white transition hover:bg-[#0e586c]"
            >
              <ArrowLeft size={14} /> Back to home
            </Link>
            <a
              href="mailto:info@nepalpharmatimes.com.np"
              className="inline-flex items-center rounded-full border border-slate-200 px-5 py-2.5 text-[12px] font-bold text-slate-600 transition hover:border-[#16627a] hover:text-[#16627a] dark:border-slate-700 dark:text-slate-300"
            >
              Contact support
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
