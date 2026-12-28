import { useEffect, useState } from 'react';
import {
  Save,
  Send,
  Mail,
  Loader2,
  Building2,
  Briefcase,
} from 'lucide-react';
import { apiRequest } from '../../services/api';

const inputCls =
  'w-full border border-slate-200 bg-white rounded-lg px-3 py-2 text-[12.5px] text-slate-800 focus:outline-none focus:border-[#16627a] focus:ring-1 focus:ring-[#16627a]/20';
const labelCls = 'block text-[11.5px] font-bold text-slate-600 uppercase tracking-wide mb-1';

export default function EmailSettingsManager({ notify }) {
  const [inquiryRecipients, setInquiryRecipients] = useState('');
  const [jobRecipients, setJobRecipients] = useState('');
  const [senderName, setSenderName] = useState('Nepal Pharma Times');
  const [smtpConfigured, setSmtpConfigured] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);

  const applyResponse = (res) => {
    const data = res?.data || {};
    setInquiryRecipients((data.inquiryRecipients || []).join(', '));
    setJobRecipients((data.jobRecipients || []).join(', '));
    setSenderName(data.senderName || 'Nepal Pharma Times');
    setSmtpConfigured(Boolean(res?.smtp?.configured));
  };

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      try {
        const res = await apiRequest('/api/email-settings');
        if (!cancelled) applyResponse(res);
      } catch (err) {
        if (!cancelled) notify(err.message || 'Could not load email settings.', 'error');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [notify]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await apiRequest('/api/email-settings', {
        method: 'PUT',
        body: { inquiryRecipients, jobRecipients, senderName },
      });
      applyResponse(res);
      notify(res.message || 'Email notification settings saved.');
    } catch (err) {
      notify(err.message || 'Could not save email settings.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleTest = async () => {
    setTesting(true);
    try {
      const res = await apiRequest('/api/email-settings/test', { method: 'POST' });
      notify(res.message || 'Test email sent.');
    } catch (err) {
      notify(err.message || 'Test email failed.', 'error');
    } finally {
      setTesting(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-8 flex items-center justify-center gap-2 text-slate-500 text-sm">
        <Loader2 size={16} className="animate-spin" />
        Loading email settings...
      </div>
    );
  }

  return (
    <div className="space-y-5 max-w-4xl">
      <div>
        <h2 className="text-xl font-extrabold text-slate-900">Email & Notification Settings</h2>
        <p className="text-[12.5px] text-slate-500">
          Configure who receives website inquiry and job application notifications.
        </p>
      </div>

      <form onSubmit={handleSave} className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
          <div className="flex items-start gap-2.5 rounded-lg border border-[#bcd5de] bg-[#e4eff3]/60 p-3">
            <Mail size={17} className="mt-0.5 flex-shrink-0 text-[#16627a]" />
            <p className="text-[11.5px] leading-relaxed text-slate-600">
              Add one or more email addresses separated by commas or new lines. These addresses receive notification emails when a visitor submits the About inquiry form or applies for a job vacancy.
            </p>
          </div>

          <div>
            <label className={labelCls}>
              <span className="inline-flex items-center gap-1.5">
                <Building2 size={13} className="text-[#16627a]" />
                Inquiry & Contact Form Recipients
              </span>
            </label>
            <textarea
              rows={3}
              value={inquiryRecipients}
              onChange={(e) => setInquiryRecipients(e.target.value)}
              placeholder="earthmovers72@gmail.com"
              className={inputCls}
            />
            <p className="mt-1 text-[10.5px] text-slate-400">
              Receives new messages from the About page “Submit Press Release or Inquiry” form.
            </p>
          </div>

          <div>
            <label className={labelCls}>
              <span className="inline-flex items-center gap-1.5">
                <Briefcase size={13} className="text-[#16627a]" />
                Job Application Recipients
              </span>
            </label>
            <textarea
              rows={3}
              value={jobRecipients}
              onChange={(e) => setJobRecipients(e.target.value)}
              placeholder="earthmovers72@gmail.com"
              className={inputCls}
            />
            <p className="mt-1 text-[10.5px] text-slate-400">
              Receives candidate applications with Name, Email, Phone, and the uploaded CV attached.
            </p>
          </div>

          <div>
            <label className={labelCls}>Sender Display Name</label>
            <input
              type="text"
              value={senderName}
              onChange={(e) => setSenderName(e.target.value)}
              maxLength={120}
              placeholder="Nepal Pharma Times"
              className={inputCls}
            />
            <p className="mt-1 text-[10.5px] text-slate-400">
              The “From” name shown in recipient inboxes.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={handleTest}
              disabled={testing || !smtpConfigured}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-200 bg-white text-[12.5px] font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              title={!smtpConfigured ? 'Email delivery is not configured' : 'Send a test email'}
            >
              {testing ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />}
              {testing ? 'Sending...' : 'Send Test Email'}
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 bg-[#16627a] hover:bg-[#135265] text-white text-[12.5px] font-bold px-5 py-2 rounded-lg disabled:opacity-60"
            >
              {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
              {saving ? 'Saving...' : 'Save Settings'}
            </button>
          </div>
      </form>
    </div>
  );
}
