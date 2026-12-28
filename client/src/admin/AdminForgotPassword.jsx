import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import { apiRequest } from '../services/api';
import AuthShowcase from './AuthShowcase';

const INPUT_CLASS =
  'w-full rounded-xl border border-[#d5e3e9] bg-white py-3 pl-11 pr-4 text-[13.5px] font-medium text-[#12313c] shadow-[0_1px_2px_rgba(9,68,84,0.04)] outline-none transition placeholder:text-[#91a7b0] focus:border-[#16627a] focus:ring-4 focus:ring-[#16627a]/10 disabled:cursor-not-allowed disabled:bg-[#f3f7f8] disabled:text-[#78909a]';
const RESEND_COOLDOWN_SECONDS = 60;

function OtpInput({ value, onChange, disabled }) {
  const inputsRef = useRef([]);

  useEffect(() => {
    if (disabled) return undefined;
    const frame = requestAnimationFrame(() => inputsRef.current[0]?.focus());
    return () => cancelAnimationFrame(frame);
  }, [disabled]);

  const digits = Array.from({ length: 6 }, (_, index) =>
    value[index] && value[index] !== ' ' ? value[index] : ''
  );

  const commit = (nextDigits) => {
    onChange(nextDigits.map((digit) => digit || ' ').join('').replace(/\s+$/, ''));
  };

  const handleChange = (index, rawValue) => {
    const cleaned = String(rawValue || '').replace(/\D/g, '');
    if (!cleaned) {
      const next = [...digits];
      next[index] = '';
      commit(next);
      return;
    }

    if (cleaned.length > 1) {
      const next = [...digits];
      const chars = cleaned.slice(0, 6 - index).split('');
      chars.forEach((char, offset) => {
        next[index + offset] = char;
      });
      commit(next);
      const nextIndex = Math.min(index + chars.length, 5);
      const nextInput = inputsRef.current[nextIndex];
      nextInput?.focus();
      nextInput?.select();
      return;
    }

    const next = [...digits];
    next[index] = cleaned;
    commit(next);
    if (index < 5) {
      const nextInput = inputsRef.current[index + 1];
      nextInput?.focus();
      nextInput?.select();
    }
  };

  const handleKeyDown = (index, event) => {
    if (event.key === 'Backspace') {
      event.preventDefault();
      const next = [...digits];
      if (next[index]) {
        next[index] = '';
        commit(next);
        if (index > 0) inputsRef.current[index - 1]?.focus();
      } else if (index > 0) {
        next[index - 1] = '';
        commit(next);
        inputsRef.current[index - 1]?.focus();
      }
      return;
    }
    if (event.key === 'ArrowLeft' && index > 0) {
      event.preventDefault();
      inputsRef.current[index - 1]?.focus();
    } else if (event.key === 'ArrowRight' && index < 5) {
      event.preventDefault();
      inputsRef.current[index + 1]?.focus();
    }
  };

  const handlePaste = (index, event) => {
    const pasted = String(event.clipboardData?.getData('text') || '')
      .replace(/\D/g, '')
      .slice(0, 6);
    if (!pasted) return;
    event.preventDefault();

    const next = [...digits];
    if (pasted.length === 6) {
      pasted.split('').forEach((char, offset) => {
        next[offset] = char;
      });
    } else {
      pasted.split('').forEach((char, offset) => {
        if (index + offset < 6) next[index + offset] = char;
      });
    }
    commit(next);
    const nextIndex = Math.min(index + pasted.length, 5);
    const nextInput = inputsRef.current[nextIndex];
    nextInput?.focus();
    nextInput?.select();
  };

  return (
    <div className="grid grid-cols-6 gap-2 sm:gap-2.5" role="group" aria-label="6-digit verification code">
      {digits.map((digit, index) => (
        <input
          key={index}
          ref={(element) => {
            inputsRef.current[index] = element;
          }}
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={1}
          autoComplete={index === 0 ? 'one-time-code' : 'off'}
          aria-label={`Verification code digit ${index + 1} of 6`}
          value={digit}
          onChange={(event) => handleChange(index, event.target.value)}
          onKeyDown={(event) => handleKeyDown(index, event)}
          onPaste={(event) => handlePaste(index, event)}
          onFocus={(event) => event.target.select()}
          disabled={disabled}
          className={`h-12 w-full min-w-0 rounded-xl border bg-white text-center text-[20px] font-extrabold text-[#12313c] shadow-[0_1px_2px_rgba(9,68,84,0.04)] outline-none transition focus:border-[#16627a] focus:ring-4 focus:ring-[#16627a]/10 disabled:cursor-not-allowed disabled:bg-[#f3f7f8] disabled:opacity-70 sm:h-14 sm:text-[22px] ${
            digit ? 'border-[#9bbcc7]' : 'border-[#d5e3e9]'
          }`}
        />
      ))}
    </div>
  );
}

export default function AdminForgotPassword() {
  const [step, setStep] = useState('request');
  const [emailInput, setEmailInput] = useState('');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [otpKey, setOtpKey] = useState(0);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const timer = setTimeout(() => setCooldown((current) => Math.max(0, current - 1)), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const handleRequestCode = async (event) => {
    event.preventDefault();
    setError('');
    setNotice('');
    const target = emailInput.trim().toLowerCase();
    if (!target) {
      setError('Enter your admin email address.');
      return;
    }

    setLoading(true);
    try {
      await apiRequest('/api/auth/admin/forgot-password', {
        method: 'POST',
        body: { email: target },
        token: '',
      });
      setEmail(target);
      setCode('');
      setOtpKey((key) => key + 1);
      setNewPassword('');
      setConfirmPassword('');
      setCooldown(RESEND_COOLDOWN_SECONDS);
      setNotice(
        `If an admin account matches ${target}, a 6-digit verification code has been sent. It expires in 10 minutes.`
      );
      setStep('reset');
    } catch (err) {
      setError(err.message || 'Unable to send a verification code. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResendCode = async () => {
    if (cooldown > 0 || resending || submitting) return;
    setError('');
    setNotice('');
    setResending(true);
    try {
      await apiRequest('/api/auth/admin/forgot-password', {
        method: 'POST',
        body: { email },
        token: '',
      });
      setCode('');
      setOtpKey((key) => key + 1);
      setCooldown(RESEND_COOLDOWN_SECONDS);
      setNotice(
        `If an admin account matches ${email}, a new 6-digit verification code has been sent. It expires in 10 minutes.`
      );
    } catch (err) {
      setError(err.message || 'Unable to resend the verification code. Please try again.');
    } finally {
      setResending(false);
    }
  };

  const handleChangeEmail = () => {
    setEmailInput(email);
    setEmail('');
    setCode('');
    setNewPassword('');
    setConfirmPassword('');
    setShowNewPassword(false);
    setShowConfirmPassword(false);
    setCooldown(0);
    setError('');
    setNotice('');
    setStep('request');
  };

  const handleResetSubmit = async (event) => {
    event.preventDefault();
    setError('');
    const cleanCode = code.replace(/\s/g, '');
    if (!/^\d{6}$/.test(cleanCode)) {
      setError('Enter all 6 digits of the verification code.');
      return;
    }
    if (newPassword.length < 8) {
      setError('New password must be at least 8 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('New passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiRequest('/api/auth/admin/reset-password', {
        method: 'POST',
        body: { email, code: cleanCode, newPassword },
        token: '',
      });
      setSuccessMessage(res.message || 'Password reset successfully. Sign in with your new password.');
      setCode('');
      setNewPassword('');
      setConfirmPassword('');
      setShowNewPassword(false);
      setShowConfirmPassword(false);
      setNotice('');
      setError('');
      setStep('success');
    } catch (err) {
      const message = err.message || 'Unable to reset your password. Please try again.';
      setError(message);
      if (/verification code|attempt/i.test(message)) {
        setCode('');
        setOtpKey((key) => key + 1);
      }
    } finally {
      setSubmitting(false);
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
              to="/admin"
              className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11.5px] font-bold text-[#56737d] transition-colors hover:text-[#16627a]"
            >
              <ArrowLeft size={13} />
              Back to sign in
            </Link>
          </div>

          <div className="flex flex-1 items-center justify-center py-8 sm:py-10">
            <div className="w-full max-w-[420px]">
              {step === 'request' && (
                <div className="animate-fadeIn">
                  <div className="mb-7">
                    <span className="inline-flex items-center gap-2 text-[10.5px] font-extrabold uppercase tracking-[0.18em] text-[#16627a]">
                      <KeyRound size={13} />
                      Account recovery
                    </span>
                    <h1 className="mt-3 font-serif text-[30px] font-bold leading-tight tracking-[-0.02em] text-[#0b2f3b] sm:text-[36px]">
                      Forgot password?
                    </h1>
                    <p className="mt-2.5 text-[13px] leading-relaxed text-[#5a7680]">
                      Enter the email linked to your admin account. We&apos;ll send a 6-digit
                      verification code that expires in 10 minutes.
                    </p>
                  </div>

                  <form onSubmit={handleRequestCode} className="space-y-5" noValidate>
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
                        htmlFor="reset-email"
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
                          id="reset-email"
                          name="email"
                          type="email"
                          required
                          autoComplete="username"
                          autoFocus
                          value={emailInput}
                          onChange={(event) => {
                            setEmailInput(event.target.value);
                            if (error) setError('');
                          }}
                          disabled={loading}
                          placeholder="you@nepalpharmatimes.com.np"
                          className={INPUT_CLASS}
                        />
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
                        <KeyRound size={15} />
                      )}
                      {loading ? 'Sending code...' : 'Send 6-digit code'}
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
                      Reset codes are single-use and are only sent to the registered admin inbox.
                      Never share your code with anyone.
                    </p>
                  </div>
                </div>
              )}

              {step === 'reset' && (
                <div className="animate-fadeIn">
                  <div className="mb-5">
                    <span className="inline-flex items-center gap-2 text-[10.5px] font-extrabold uppercase tracking-[0.18em] text-[#16627a]">
                      <KeyRound size={13} />
                      Verify &amp; reset
                    </span>
                    <h1 className="mt-3 font-serif text-[30px] font-bold leading-tight tracking-[-0.02em] text-[#0b2f3b] sm:text-[36px]">
                      Check your inbox
                    </h1>
                    <p className="mt-2.5 text-[13px] leading-relaxed text-[#5a7680]">
                      Enter the 6-digit verification code from your email, then choose a new
                      password.
                    </p>
                  </div>

                  {notice && (
                    <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-[#cfe3ea] bg-[#f0f7f9] px-3.5 py-3 text-[12px] leading-relaxed text-[#47646e]">
                      <Mail size={15} className="mt-0.5 shrink-0 text-[#16627a]" />
                      <span>{notice}</span>
                    </div>
                  )}

                  <form onSubmit={handleResetSubmit} className="space-y-5" noValidate>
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
                      <div className="mb-2 flex items-center justify-between gap-3">
                        <span className="text-[12px] font-bold text-[#294752]">
                          6-digit verification code
                        </span>
                        <button
                          type="button"
                          onClick={handleChangeEmail}
                          disabled={submitting}
                          className="text-[11.5px] font-bold text-[#16627a] transition-colors hover:text-[#0c4b5e] hover:underline disabled:opacity-50"
                        >
                          Use a different email
                        </button>
                      </div>
                      <OtpInput
                        key={otpKey}
                        value={code}
                        onChange={(nextCode) => {
                          setCode(nextCode);
                          if (error) setError('');
                        }}
                        disabled={submitting}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="new-password"
                        className="mb-1.5 block text-[12px] font-bold text-[#294752]"
                      >
                        New password
                      </label>
                      <div className="relative">
                        <Lock
                          size={16}
                          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#7d98a2]"
                          aria-hidden="true"
                        />
                        <input
                          id="new-password"
                          name="newPassword"
                          type={showNewPassword ? 'text' : 'password'}
                          required
                          minLength={8}
                          autoComplete="new-password"
                          value={newPassword}
                          onChange={(event) => {
                            setNewPassword(event.target.value);
                            if (error) setError('');
                          }}
                          disabled={submitting}
                          placeholder="At least 8 characters"
                          className={`${INPUT_CLASS} pr-12`}
                        />
                        <button
                          type="button"
                          onClick={() => setShowNewPassword((visible) => !visible)}
                          aria-label={showNewPassword ? 'Hide new password' : 'Show new password'}
                          className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-[#7b959f] transition hover:bg-[#eaf3f6] hover:text-[#16627a] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#16627a]/30"
                        >
                          {showNewPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="confirm-new-password"
                        className="mb-1.5 block text-[12px] font-bold text-[#294752]"
                      >
                        Confirm new password
                      </label>
                      <div className="relative">
                        <Lock
                          size={16}
                          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#7d98a2]"
                          aria-hidden="true"
                        />
                        <input
                          id="confirm-new-password"
                          name="confirmPassword"
                          type={showConfirmPassword ? 'text' : 'password'}
                          required
                          minLength={8}
                          autoComplete="new-password"
                          value={confirmPassword}
                          onChange={(event) => {
                            setConfirmPassword(event.target.value);
                            if (error) setError('');
                          }}
                          disabled={submitting}
                          placeholder="Re-enter your new password"
                          className={`${INPUT_CLASS} pr-12`}
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmPassword((visible) => !visible)}
                          aria-label={
                            showConfirmPassword ? 'Hide password confirmation' : 'Show password confirmation'
                          }
                          className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-[#7b959f] transition hover:bg-[#eaf3f6] hover:text-[#16627a] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#16627a]/30"
                        >
                          {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                      </div>
                      <p className="mt-1.5 text-[11px] leading-relaxed text-[#78909a]">
                        Use at least 8 characters and a password you don&apos;t reuse elsewhere.
                      </p>
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="group inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0e586c] to-[#1a738b] px-4 py-3 text-[13.5px] font-extrabold text-white shadow-[0_14px_28px_-14px_rgba(14,88,108,0.8)] transition hover:from-[#0b4a5b] hover:to-[#16627a] focus:outline-none focus-visible:ring-4 focus-visible:ring-[#16627a]/25 disabled:cursor-not-allowed disabled:opacity-65"
                    >
                      {submitting ? (
                        <Loader2 size={16} className="animate-spin" />
                      ) : (
                        <Lock size={15} />
                      )}
                      {submitting ? 'Resetting password...' : 'Reset password'}
                    </button>
                  </form>

                  <div className="mt-5 flex flex-col items-center gap-1.5 text-center">
                    <p className="text-[12px] text-[#5a7680]">Didn&apos;t receive the code?</p>
                    <button
                      type="button"
                      onClick={handleResendCode}
                      disabled={cooldown > 0 || resending || submitting}
                      className="inline-flex items-center gap-1.5 text-[12px] font-bold text-[#16627a] transition-colors hover:text-[#0c4b5e] disabled:cursor-not-allowed disabled:text-[#8aa1aa]"
                    >
                      <RefreshCw size={13} className={resending ? 'animate-spin' : ''} />
                      {resending
                        ? 'Sending a new code...'
                        : cooldown > 0
                          ? `Resend code in ${cooldown}s`
                          : 'Resend verification code'}
                    </button>
                  </div>
                </div>
              )}

              {step === 'success' && (
                <div className="animate-fadeIn">
                  <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#e8f6ef] text-[#1f8a5b]">
                    <CheckCircle2 size={28} />
                  </div>
                  <span className="inline-flex items-center gap-2 text-[10.5px] font-extrabold uppercase tracking-[0.18em] text-[#1f8a5b]">
                    Recovery complete
                  </span>
                  <h1 className="mt-3 font-serif text-[30px] font-bold leading-tight tracking-[-0.02em] text-[#0b2f3b] sm:text-[36px]">
                    Password reset
                  </h1>
                  <p className="mt-2.5 text-[13px] leading-relaxed text-[#5a7680]">
                    {successMessage}
                  </p>
                  <div className="mt-5 flex items-start gap-3 rounded-2xl border border-[#cfe3ea] bg-[#f0f7f9] px-4 py-3.5">
                    <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white text-[#16627a] shadow-sm">
                      <ShieldCheck size={15} />
                    </span>
                    <p className="text-[11.5px] leading-relaxed text-[#526d77]">
                      Your old password can no longer be used, and existing admin sessions have been
                      signed out.
                    </p>
                  </div>
                  <Link
                    to="/admin"
                    className="group mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0e586c] to-[#1a738b] px-4 py-3 text-[13.5px] font-extrabold text-white shadow-[0_14px_28px_-14px_rgba(14,88,108,0.8)] transition hover:from-[#0b4a5b] hover:to-[#16627a] focus:outline-none focus-visible:ring-4 focus-visible:ring-[#16627a]/25"
                  >
                    Sign in with new password
                    <ArrowRight
                      size={16}
                      className="transition-transform group-hover:translate-x-0.5"
                    />
                  </Link>
                </div>
              )}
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
