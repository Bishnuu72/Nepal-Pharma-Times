import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
} from 'lucide-react';
import { apiRequest, setAuthToken } from '../services/api';
import AuthShowcase from './AuthShowcase';

const INPUT_CLASS =
  'w-full rounded-xl border border-[#d5e3e9] bg-white py-3 pl-11 pr-4 text-[13.5px] font-medium text-[#12313c] shadow-[0_1px_2px_rgba(9,68,84,0.04)] outline-none transition placeholder:text-[#91a7b0] focus:border-[#16627a] focus:ring-4 focus:ring-[#16627a]/10 disabled:cursor-not-allowed disabled:bg-[#f3f7f8] disabled:text-[#78909a]';

export default function AdminLogin({ onLoginSuccess }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await apiRequest('/api/auth/admin/login', {
        method: 'POST',
        body: { email: email.trim(), password },
        token: '',
      });
      if (!res.token) {
        throw new Error('Login failed. Please try again.');
      }
      setAuthToken(res.token);
      onLoginSuccess(res.admin);
    } catch (err) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-auth-shell min-h-screen bg-[#f4f8fa] lg:grid lg:grid-cols-[1.08fr_0.92fr]">
      <AuthShowcase />

      <section className="relative flex min-h-[calc(100vh-250px)] flex-col overflow-hidden bg-[#f8fbfc] px-5 pb-6 pt-5 sm:min-h-[calc(100vh-300px)] sm:px-10 sm:pb-8 sm:pt-6 lg:min-h-screen lg:px-14 xl:px-20">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#cfe8ef]/55 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-28 -left-20 h-72 w-72 rounded-full bg-[#dff3e8]/70 blur-3xl" />

        <div className="relative z-10 flex flex-1 flex-col">
          <div className="flex items-center justify-end">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11.5px] font-bold text-[#56737d] transition-colors hover:text-[#16627a]"
            >
              <ArrowLeft size={13} />
              Back to public site
            </Link>
          </div>

          <div className="flex flex-1 items-center justify-center py-8 sm:py-10">
            <div className="w-full max-w-[400px]">
              <div className="mb-7">
                <span className="inline-flex items-center gap-2 text-[10.5px] font-extrabold uppercase tracking-[0.18em] text-[#16627a]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#2ea466]" />
                  Secure admin access
                </span>
                <h1 className="mt-3 font-serif text-[30px] font-bold leading-tight tracking-[-0.02em] text-[#0b2f3b] sm:text-[36px]">
                  Welcome back
                </h1>
                <p className="mt-2.5 text-[13px] leading-relaxed text-[#5a7680]">
                  Sign in to the editorial control panel to manage news, notices, jobs, blogs, and
                  learning resources.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                {error && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-[12.5px] font-semibold leading-relaxed text-red-700"
                  >
                    <AlertCircle size={16} className="mt-0.5 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <div>
                  <label
                    htmlFor="admin-email"
                    className="mb-1.5 block text-[12px] font-bold text-[#294752]"
                  >
                    Admin email
                  </label>
                  <div className="relative">
                    <Mail
                      size={16}
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#7d98a2]"
                      aria-hidden="true"
                    />
                    <input
                      id="admin-email"
                      name="email"
                      type="email"
                      required
                      autoComplete="username"
                      autoFocus
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (error) setError('');
                      }}
                      disabled={loading}
                      placeholder="you@nepalpharmatimes.com.np"
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between gap-3">
                    <label
                      htmlFor="admin-password"
                      className="block text-[12px] font-bold text-[#294752]"
                    >
                      Password
                    </label>
                    <Link
                      to="/admin/forgot-password"
                      className="text-[11.5px] font-bold text-[#16627a] transition-colors hover:text-[#0c4b5e]"
                    >
                      Forgot password?
                    </Link>
                  </div>
                  <div className="relative">
                    <Lock
                      size={16}
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#7d98a2]"
                      aria-hidden="true"
                    />
                    <input
                      id="admin-password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (error) setError('');
                      }}
                      disabled={loading}
                      placeholder="Enter your password"
                      className={`${INPUT_CLASS} pr-12`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((visible) => !visible)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-[#7b959f] transition hover:bg-[#eaf3f6] hover:text-[#16627a] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#16627a]/30"
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="group inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0e586c] to-[#1a738b] px-4 py-3 text-[13.5px] font-extrabold text-white shadow-[0_14px_28px_-14px_rgba(14,88,108,0.8)] transition hover:from-[#0b4a5b] hover:to-[#16627a] focus:outline-none focus-visible:ring-4 focus-visible:ring-[#16627a]/25 disabled:cursor-not-allowed disabled:opacity-65"
                >
                  {loading ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : (
                    <Lock size={15} />
                  )}
                  {loading ? 'Signing in...' : 'Sign in to dashboard'}
                  {!loading && (
                    <ArrowRight
                      size={16}
                      className="transition-transform group-hover:translate-x-0.5"
                    />
                  )}
                </button>
              </form>

              <div className="mt-6 flex items-start gap-3 rounded-2xl border border-[#d9e8ee] bg-[#f0f7f9] px-4 py-3.5">
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white text-[#16627a] shadow-sm">
                  <ShieldCheck size={15} />
                </span>
                <p className="text-[11.5px] leading-relaxed text-[#526d77]">
                  This is a protected administration area. Updating or resetting your password
                  automatically signs out older sessions.
                </p>
              </div>
            </div>
          </div>

          <p className="text-center text-[11px] leading-relaxed text-[#78909a]">
            © {new Date().getFullYear()} Nepal Pharma Times · Authorized editorial staff only
          </p>
        </div>
      </section>
    </div>
  );
}
