import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Clock3,
  Copy,
  Download,
  Edit3,
  Eye,
  Inbox,
  LayoutTemplate,
  Loader2,
  Mail,
  Plus,
  RefreshCw,
  Save,
  Search,
  Send,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { apiRequest } from '../../services/api';
import ModalForm from '../components/ModalForm';

const DEFAULT_FORM = {
  subject: '',
  preheader: '',
  category: 'news',
  headline: '',
  intro: '',
  body: '',
  featuredItems: [],
  ctaLabel: 'Read the latest news',
  ctaUrl: '/news',
};

const CONTENT_TABS = [
  { key: 'news', label: 'News & Notice' },
  { key: 'study', label: 'Study Materials' },
  { key: 'blog', label: 'Blogs' },
  { key: 'research', label: 'Research Papers' },
  { key: 'custom', label: 'Custom Link' },
];

const inputCls =
  'w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-[12.5px] text-slate-800 placeholder:text-slate-400 focus:border-[#16627a] focus:outline-none focus:ring-2 focus:ring-[#16627a]/15';
const labelCls = 'mb-1 block text-[11px] font-bold uppercase tracking-wide text-slate-500';

function formatDate(value) {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '-';
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function statusBadge(status) {
  const styles = {
    sent: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    draft: 'bg-slate-100 text-slate-600 border-slate-200',
    failed: 'bg-red-50 text-red-700 border-red-200',
    sending: 'bg-amber-50 text-amber-700 border-amber-200',
  };
  const labels = { sent: 'Sent', draft: 'Draft', failed: 'Failed', sending: 'Sending' };
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10.5px] font-bold ${
        styles[status] || styles.draft
      }`}
    >
      {labels[status] || status}
    </span>
  );
}

function csvCell(value) {
  return `"${String(value ?? '').replace(/"/g, '""')}"`;
}

function ContentPickerModal({ initialType, selectedItems, maxItems, onAdd, onClose }) {
  const startType = CONTENT_TABS.some((item) => item.key === initialType) ? initialType : 'news';
  const [tab, setTab] = useState(startType);
  const [options, setOptions] = useState({ type: '', items: [] });
  const [error, setError] = useState('');
  const [custom, setCustom] = useState({ title: '', url: '', summary: '', tag: '' });
  const [customError, setCustomError] = useState('');
  const atLimit = selectedItems.length >= maxItems;

  useEffect(() => {
    if (tab === 'custom') return undefined;
    let cancelled = false;
    apiRequest(`/api/newsletter/admin/content-options?type=${tab}`)
      .then((res) => {
        if (cancelled) return;
        setOptions({ type: tab, items: Array.isArray(res.data) ? res.data : [] });
        setError('');
      })
      .catch((err) => {
        if (cancelled) return;
        setOptions({ type: tab, items: [] });
        setError(err.message || 'Could not load content options.');
      });
    return () => {
      cancelled = true;
    };
  }, [tab]);

  const loading = tab !== 'custom' && options.type !== tab;

  const isSelected = (item) =>
    selectedItems.some(
      (existing) => existing.url === item.url && existing.title === item.title
    );

  const handleAdd = (item) => {
    if (atLimit) return;
    onAdd(item);
  };

  const handleCustomSubmit = (event) => {
    event.preventDefault();
    if (atLimit) return;
    if (!custom.title.trim()) {
      setCustomError('Add a title for the custom link.');
      return;
    }
    setCustomError('');
    handleAdd({
      title: custom.title.trim(),
      url: custom.url.trim(),
      summary: custom.summary.trim(),
      tag: custom.tag.trim(),
      meta: '',
    });
  };

  return (
    <ModalForm
      isOpen
      onClose={onClose}
      title="Add featured content"
      subtitle={`Choose existing content or add a custom link. Up to ${maxItems} featured items.`}
      maxWidth="max-w-[860px]"
    >
      <div className="mb-4 flex flex-wrap gap-1.5 rounded-xl bg-slate-100 p-1">
        {CONTENT_TABS.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setTab(item.key)}
            className={`rounded-lg px-3 py-1.5 text-[12px] font-bold transition ${
              tab === item.key
                ? 'bg-white text-[#16627a] shadow-sm'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab !== 'custom' ? (
        <div className="space-y-2.5">
          {loading ? (
            <div className="flex items-center justify-center gap-2 rounded-xl border border-dashed border-slate-200 py-12 text-[12.5px] text-slate-500">
              <Loader2 size={16} className="animate-spin" /> Loading content...
            </div>
          ) : error ? (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[12px] text-red-700">
              {error}
            </div>
          ) : options.items.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 py-12 text-center text-[12.5px] text-slate-500">
              No published content found for this section yet.
            </div>
          ) : (
            options.items.map((item) => {
              const alreadyAdded = isSelected(item);
              return (
                <div
                  key={item.id}
                  className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-3.5 sm:flex-row sm:items-start sm:justify-between"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-[#e4eff3] px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-[#16627a]">
                        {item.tag || item.type}
                      </span>
                      {item.meta ? (
                        <span className="text-[10.5px] text-slate-400">{item.meta}</span>
                      ) : null}
                    </div>
                    <h3 className="mt-1.5 text-[13px] font-extrabold leading-snug text-slate-900">
                      {item.title}
                    </h3>
                    {item.summary ? (
                      <p className="mt-1 text-[11.5px] leading-relaxed text-slate-500">
                        {item.summary}
                      </p>
                    ) : null}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleAdd(item)}
                    disabled={atLimit || alreadyAdded}
                    className="inline-flex flex-shrink-0 items-center justify-center gap-1.5 rounded-lg border border-[#16627a] px-3 py-1.5 text-[11.5px] font-bold text-[#16627a] transition hover:bg-[#16627a] hover:text-white disabled:cursor-not-allowed disabled:border-slate-200 disabled:text-slate-400 disabled:hover:bg-transparent"
                  >
                    {alreadyAdded ? (
                      <>
                        <CheckCircle2 size={13} /> Added
                      </>
                    ) : (
                      <>
                        <Plus size={13} /> Add
                      </>
                    )}
                  </button>
                </div>
              );
            })
          )}
        </div>
      ) : (
        <form onSubmit={handleCustomSubmit} className="space-y-3.5">
          <div className="grid gap-3.5 sm:grid-cols-2">
            <div>
              <label className={labelCls} htmlFor="custom-link-title">
                Title
              </label>
              <input
                id="custom-link-title"
                type="text"
                value={custom.title}
                onChange={(event) => setCustom((prev) => ({ ...prev, title: event.target.value }))}
                maxLength={120}
                placeholder="Announcement title"
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls} htmlFor="custom-link-url">
                Link URL
              </label>
              <input
                id="custom-link-url"
                type="text"
                value={custom.url}
                onChange={(event) => setCustom((prev) => ({ ...prev, url: event.target.value }))}
                maxLength={500}
                placeholder="/news or https://..."
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls} htmlFor="custom-link-tag">
                Label (optional)
              </label>
              <input
                id="custom-link-tag"
                type="text"
                value={custom.tag}
                onChange={(event) => setCustom((prev) => ({ ...prev, tag: event.target.value }))}
                maxLength={40}
                placeholder="Announcement"
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls} htmlFor="custom-link-summary">
                Short description (optional)
              </label>
              <input
                id="custom-link-summary"
                type="text"
                value={custom.summary}
                onChange={(event) =>
                  setCustom((prev) => ({ ...prev, summary: event.target.value }))
                }
                maxLength={240}
                placeholder="A short summary for the card"
                className={inputCls}
              />
            </div>
          </div>
          {customError ? (
            <p className="flex items-center gap-1.5 text-[11.5px] font-semibold text-red-600">
              <AlertCircle size={13} /> {customError}
            </p>
          ) : null}
          {atLimit ? (
            <p className="text-[11.5px] text-amber-700">
              You have reached the {maxItems}-item limit. Remove an item before adding another.
            </p>
          ) : null}
          <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 px-4 py-2 text-[12px] font-bold text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={atLimit}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#16627a] px-4 py-2 text-[12px] font-bold text-white hover:bg-[#135265] disabled:opacity-50"
            >
              <Plus size={14} /> Add custom link
            </button>
          </div>
        </form>
      )}
    </ModalForm>
  );
}

function ConfirmSendModal({ campaign, activeSubscribers, smtp, sending, onClose, onConfirm }) {
  if (!campaign) return null;
  const smtpReady = Boolean(smtp?.configured);
  const hasSubscribers = activeSubscribers > 0;
  const blocked = !smtpReady || !hasSubscribers;

  return (
    <ModalForm
      isOpen
      onClose={sending ? () => {} : onClose}
      title="Send newsletter?"
      subtitle="This will deliver the newsletter to every active subscriber."
      maxWidth="max-w-[520px]"
    >
      <div className="space-y-4">
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
          <p className="text-[10.5px] font-bold uppercase tracking-wide text-slate-400">Subject</p>
          <p className="mt-1 text-[13.5px] font-extrabold leading-snug text-slate-900">
            {campaign.subject}
          </p>
        </div>
        <div className="flex items-center justify-between rounded-xl border border-[#bcd5de] bg-[#e4eff3]/50 px-4 py-3">
          <span className="flex items-center gap-2 text-[12px] font-bold text-slate-700">
            <Users size={15} className="text-[#16627a]" /> Active subscribers
          </span>
          <span className="text-[17px] font-extrabold text-[#16627a]">{activeSubscribers}</span>
        </div>
        {!smtpReady ? (
          <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-[11.5px] leading-relaxed text-red-700">
            <AlertCircle size={15} className="mt-0.5 flex-shrink-0" />
            Email delivery is not configured. Add SMTP_APP_PASSWORD to server/.env and restart the API
            server before sending.
          </div>
        ) : null}
        {!hasSubscribers ? (
          <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-[11.5px] leading-relaxed text-amber-800">
            <AlertCircle size={15} className="mt-0.5 flex-shrink-0" />
            There are no active subscribers yet. Share the footer signup form before sending.
          </div>
        ) : null}
        <p className="text-[11.5px] leading-relaxed text-slate-500">
          Each subscriber receives the branded email with their own one-click unsubscribe link. This
          action cannot be undone.
        </p>
        <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={onClose}
            disabled={sending}
            className="rounded-lg border border-slate-200 px-4 py-2 text-[12px] font-bold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={sending || blocked}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#16627a] px-4 py-2 text-[12px] font-bold text-white hover:bg-[#135265] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {sending ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
            {sending ? `Sending to ${activeSubscribers}...` : `Send to ${activeSubscribers}`}
          </button>
        </div>
      </div>
    </ModalForm>
  );
}

function ViewCampaignModal({ viewing, onClose }) {
  if (!viewing) return null;
  return (
    <ModalForm
      isOpen
      onClose={onClose}
      title={viewing.title || 'Newsletter preview'}
      subtitle="Read-only email preview"
      maxWidth="max-w-[900px]"
    >
      {viewing.loading ? (
        <div className="flex items-center justify-center gap-2 py-20 text-[12.5px] text-slate-500">
          <Loader2 size={16} className="animate-spin" /> Rendering newsletter...
        </div>
      ) : viewing.error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-[12px] text-red-700">
          {viewing.error}
        </div>
      ) : (
        <iframe
          title="Newsletter email preview"
          srcDoc={viewing.html}
          sandbox=""
          className="h-[640px] w-full rounded-lg border border-slate-200 bg-white"
        />
      )}
    </ModalForm>
  );
}

export default function NewsletterManager({ notify }) {
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [templates, setTemplates] = useState([]);
  const [subscribers, setSubscribers] = useState([]);
  const [campaigns, setCampaigns] = useState([]);
  const [stats, setStats] = useState({});
  const [smtp, setSmtp] = useState({ configured: false, fromName: '' });
  const [activeTab, setActiveTab] = useState('compose');

  const [form, setForm] = useState(DEFAULT_FORM);
  const [editingId, setEditingId] = useState(null);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);

  const [previewHtml, setPreviewHtml] = useState('');
  const [previewLoading, setPreviewLoading] = useState(true);
  const [previewError, setPreviewError] = useState('');
  const [previewDevice, setPreviewDevice] = useState('desktop');

  const [subscriberSearch, setSubscriberSearch] = useState('');
  const [deletingSubscriberId, setDeletingSubscriberId] = useState(null);
  const [deletingCampaignId, setDeletingCampaignId] = useState(null);

  const [confirmSend, setConfirmSend] = useState(null);
  const [sending, setSending] = useState(false);
  const [viewing, setViewing] = useState(null);
  const viewRequestRef = useRef(0);

  const applyOverview = useCallback((res) => {
    const data = res?.data || {};
    setTemplates(Array.isArray(data.templates) ? data.templates : []);
    setSubscribers(Array.isArray(data.subscribers) ? data.subscribers : []);
    setCampaigns(Array.isArray(data.campaigns) ? data.campaigns : []);
    setStats(data.stats || {});
    setSmtp(data.smtp || { configured: false, fromName: '' });
  }, []);

  const reloadOverview = useCallback(
    async (silent = false) => {
      if (!silent) setLoading(true);
      try {
        const res = await apiRequest('/api/newsletter/admin/overview');
        applyOverview(res);
        setLoadError('');
        return true;
      } catch (err) {
        if (!silent) setLoadError(err.message || 'Could not load newsletter data.');
        notify(err.message || 'Could not refresh newsletter data.', 'error');
        return false;
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [applyOverview, notify]
  );

  useEffect(() => {
    let cancelled = false;
    apiRequest('/api/newsletter/admin/overview')
      .then((res) => {
        if (cancelled) return;
        applyOverview(res);
        setLoadError('');
      })
      .catch((err) => {
        if (cancelled) return;
        setLoadError(err.message || 'Could not load newsletter data.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [applyOverview]);

  useEffect(() => {
    let ignore = false;
    const timer = setTimeout(async () => {
      if (ignore) return;
      setPreviewLoading(true);
      try {
        const res = await apiRequest('/api/newsletter/admin/preview', {
          method: 'POST',
          body: form,
        });
        if (ignore) return;
        setPreviewHtml(res.data?.html || '');
        setPreviewError('');
      } catch (err) {
        if (ignore) return;
        setPreviewError(err.message || 'Could not render the newsletter preview.');
      } finally {
        if (!ignore) setPreviewLoading(false);
      }
    }, 420);
    return () => {
      ignore = true;
      clearTimeout(timer);
    };
  }, [form]);

  const activeSubscribers = Number(stats.activeSubscribers || 0);
  const smtpReady = Boolean(smtp?.configured);
  const sendBlockedReason = !smtpReady
    ? 'Configure SMTP delivery before sending.'
    : activeSubscribers < 1
      ? 'Add at least one active subscriber before sending.'
      : '';

  const filteredSubscribers = useMemo(() => {
    const term = subscriberSearch.trim().toLowerCase();
    if (!term) return subscribers;
    return subscribers.filter((item) => String(item.email || '').toLowerCase().includes(term));
  }, [subscribers, subscriberSearch]);

  const templateLabel = (key) =>
    templates.find((item) => item.key === key)?.label || 'General Update';

  const handleSelectTemplate = (template) => {
    setForm((prev) => {
      const previousTemplate = templates.find((item) => item.key === prev.category);
      const replaceCta =
        !prev.ctaLabel ||
        !prev.ctaUrl ||
        (previousTemplate &&
          prev.ctaLabel === previousTemplate.ctaLabel &&
          prev.ctaUrl === previousTemplate.ctaUrl);
      return {
        ...prev,
        category: template.key,
        ctaLabel: replaceCta ? template.ctaLabel : prev.ctaLabel,
        ctaUrl: replaceCta ? template.ctaUrl : prev.ctaUrl,
      };
    });
  };

  const handleAddFeaturedItem = (item) => {
    setForm((prev) => {
      if (prev.featuredItems.length >= 4) return prev;
      return { ...prev, featuredItems: [...prev.featuredItems, item] };
    });
    setPickerOpen(false);
  };

  const handleRemoveFeaturedItem = (index) => {
    setForm((prev) => ({
      ...prev,
      featuredItems: prev.featuredItems.filter((_, itemIndex) => itemIndex !== index),
    }));
  };

  const handleMoveFeaturedItem = (index, direction) => {
    setForm((prev) => {
      const target = index + direction;
      if (target < 0 || target >= prev.featuredItems.length) return prev;
      const items = [...prev.featuredItems];
      [items[index], items[target]] = [items[target], items[index]];
      return { ...prev, featuredItems: items };
    });
  };

  const resetComposer = (silent = false) => {
    setEditingId(null);
    setForm(DEFAULT_FORM);
    setFormError('');
    setPickerOpen(false);
    if (!silent) notify('Composer cleared.');
  };

  const validateForm = () => {
    if (!form.subject.trim()) {
      setFormError('Add a newsletter subject before saving.');
      return false;
    }
    setFormError('');
    return true;
  };

  const handleSaveDraft = async ({ thenSend = false } = {}) => {
    if (saving) return;
    if (!validateForm()) return;
    setSaving(true);
    try {
      const endpoint = editingId
        ? `/api/newsletter/admin/campaigns/${editingId}`
        : '/api/newsletter/admin/campaigns';
      const res = await apiRequest(endpoint, {
        method: editingId ? 'PUT' : 'POST',
        body: form,
      });
      const saved = res.data;
      setEditingId(saved.id);
      notify(res.message || 'Newsletter draft saved.');
      await reloadOverview(true);
      if (thenSend) setConfirmSend(saved);
    } catch (err) {
      setFormError(err.message || 'Could not save the newsletter draft.');
      notify(err.message || 'Could not save the newsletter draft.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleEditCampaign = (campaign) => {
    setEditingId(campaign.id);
    setForm({
      subject: campaign.subject || '',
      preheader: campaign.preheader || '',
      category: campaign.category || 'general',
      headline: campaign.headline || '',
      intro: campaign.intro || '',
      body: campaign.body || '',
      featuredItems: Array.isArray(campaign.featuredItems) ? campaign.featuredItems : [],
      ctaLabel: campaign.ctaLabel || '',
      ctaUrl: campaign.ctaUrl || '',
    });
    setFormError('');
    setPickerOpen(false);
    setActiveTab('compose');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDuplicateCampaign = (campaign) => {
    setEditingId(null);
    setForm({
      subject: campaign.subject || '',
      preheader: campaign.preheader || '',
      category: campaign.category || 'general',
      headline: campaign.headline || '',
      intro: campaign.intro || '',
      body: campaign.body || '',
      featuredItems: Array.isArray(campaign.featuredItems) ? campaign.featuredItems : [],
      ctaLabel: campaign.ctaLabel || '',
      ctaUrl: campaign.ctaUrl || '',
    });
    setFormError('');
    setActiveTab('compose');
    notify('Campaign copied as a new draft. Save it when ready.');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteCampaign = async (campaign) => {
    if (!window.confirm(`Delete "${campaign.subject}"? This cannot be undone.`)) return;
    setDeletingCampaignId(campaign.id);
    try {
      const res = await apiRequest(`/api/newsletter/admin/campaigns/${campaign.id}`, {
        method: 'DELETE',
      });
      notify(res.message || 'Campaign deleted.');
      if (editingId === campaign.id) resetComposer(true);
      await reloadOverview(true);
    } catch (err) {
      notify(err.message || 'Could not delete the campaign.', 'error');
    } finally {
      setDeletingCampaignId(null);
    }
  };

  const handleViewCampaign = async (campaign) => {
    const requestId = viewRequestRef.current + 1;
    viewRequestRef.current = requestId;
    setViewing({ title: campaign.subject, html: '', loading: true, error: '' });
    try {
      const res = await apiRequest('/api/newsletter/admin/preview', {
        method: 'POST',
        body: {
          subject: campaign.subject || '',
          preheader: campaign.preheader || '',
          category: campaign.category || 'general',
          headline: campaign.headline || '',
          intro: campaign.intro || '',
          body: campaign.body || '',
          featuredItems: campaign.featuredItems || [],
          ctaLabel: campaign.ctaLabel || '',
          ctaUrl: campaign.ctaUrl || '',
        },
      });
      if (viewRequestRef.current !== requestId) return;
      setViewing({
        title: campaign.subject,
        html: res.data?.html || '',
        loading: false,
        error: '',
      });
    } catch (err) {
      if (viewRequestRef.current !== requestId) return;
      setViewing({
        title: campaign.subject,
        html: '',
        loading: false,
        error: err.message || 'Could not render this newsletter.',
      });
    }
  };

  const closeViewCampaign = () => {
    viewRequestRef.current += 1;
    setViewing(null);
  };

  const performSend = async () => {
    if (!confirmSend || sending) return;
    setSending(true);
    const sendingId = confirmSend.id;
    try {
      const res = await apiRequest(`/api/newsletter/admin/campaigns/${sendingId}/send`, {
        method: 'POST',
      });
      const failed = Number(res.data?.failedCount || 0);
      notify(res.message || 'Newsletter sent.', failed > 0 ? 'error' : 'success');
      setConfirmSend(null);
      if (editingId === sendingId) resetComposer(true);
      await reloadOverview(true);
    } catch (err) {
      notify(err.message || 'Could not send the newsletter.', 'error');
      await reloadOverview(true);
    } finally {
      setSending(false);
    }
  };

  const handleDeleteSubscriber = async (subscriber) => {
    if (!window.confirm(`Remove ${subscriber.email} from the newsletter list?`)) return;
    setDeletingSubscriberId(subscriber.id);
    try {
      const res = await apiRequest(`/api/newsletter/admin/subscribers/${subscriber.id}`, {
        method: 'DELETE',
      });
      notify(res.message || 'Subscriber removed.');
      await reloadOverview(true);
    } catch (err) {
      notify(err.message || 'Could not remove the subscriber.', 'error');
    } finally {
      setDeletingSubscriberId(null);
    }
  };

  const handleExportSubscribers = () => {
    if (filteredSubscribers.length === 0) {
      notify('There are no subscribers to export.', 'error');
      return;
    }
    const rows = [
      ['Email', 'Status', 'Source', 'Subscribed At', 'Unsubscribed At'],
      ...filteredSubscribers.map((item) => [
        item.email,
        item.status,
        item.source || '',
        item.subscribedAt || '',
        item.unsubscribedAt || '',
      ]),
    ];
    const csv = rows.map((row) => row.map(csvCell).join(',')).join('\r\n');
    const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const date = new Date().toISOString().slice(0, 10);
    link.href = url;
    link.download = `npt-newsletter-subscribers-${date}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white p-8 text-sm text-slate-500">
        <Loader2 size={16} className="animate-spin" /> Loading newsletter studio...
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="rounded-xl border border-red-200 bg-white p-8 text-center">
        <p className="text-sm font-bold text-red-700">{loadError}</p>
        <button
          type="button"
          onClick={() => reloadOverview(false)}
          className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#16627a] px-4 py-2 text-[12.5px] font-bold text-white hover:bg-[#135265]"
        >
          <RefreshCw size={14} /> Try again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">Newsletter Studio</h2>
          <p className="mt-0.5 text-[12.5px] text-slate-500">
            Compose responsive emails, manage subscribers, and review delivery history.
          </p>
        </div>
        <button
          type="button"
          onClick={() => reloadOverview(true)}
          className="inline-flex w-fit items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-[12px] font-bold text-slate-600 hover:bg-slate-50"
        >
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#e4eff3] text-[#16627a]">
            <Users size={18} />
          </span>
          <div>
            <p className="text-[21px] font-extrabold leading-none text-slate-900">{activeSubscribers}</p>
            <p className="mt-1 text-[11px] font-semibold text-slate-500">Active subscribers</p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
            <Mail size={18} />
          </span>
          <div>
            <p className="text-[21px] font-extrabold leading-none text-slate-900">
              {Number(stats.totalSubscribers || 0) - activeSubscribers}
            </p>
            <p className="mt-1 text-[11px] font-semibold text-slate-500">Unsubscribed</p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
            <Clock3 size={18} />
          </span>
          <div>
            <p className="text-[21px] font-extrabold leading-none text-slate-900">
              {Number(stats.draftCampaigns || 0)}
            </p>
            <p className="mt-1 text-[11px] font-semibold text-slate-500">Saved drafts</p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <CheckCircle2 size={18} />
          </span>
          <div>
            <p className="text-[21px] font-extrabold leading-none text-slate-900">
              {Number(stats.sentCampaigns || 0)}
            </p>
            <p className="mt-1 text-[11px] font-semibold text-slate-500">Sent campaigns</p>
          </div>
        </div>
      </div>

      {!smtpReady ? (
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-[12px] leading-relaxed text-amber-800">
          <AlertCircle size={16} className="mt-0.5 flex-shrink-0" />
          <p>
            SMTP delivery is not configured. You can compose and save drafts now, but add{' '}
            <code className="rounded bg-amber-100 px-1 py-0.5 font-mono text-[11px]">
              SMTP_APP_PASSWORD
            </code>{' '}
            to <code className="rounded bg-amber-100 px-1 py-0.5 font-mono text-[11px]">server/.env</code>{' '}
            and restart the API server before sending.
          </p>
        </div>
      ) : null}

      <div className="flex w-fit max-w-full flex-wrap gap-1 rounded-xl border border-slate-200 bg-white p-1">
        {[
          { id: 'compose', label: 'Compose', icon: Edit3 },
          { id: 'subscribers', label: `Subscribers (${subscribers.length})`, icon: Users },
          { id: 'campaigns', label: `Campaigns (${campaigns.length})`, icon: Send },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-[12px] font-bold transition ${
                activeTab === tab.id
                  ? 'bg-[#16627a] text-white shadow-sm'
                  : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
              }`}
            >
              <Icon size={14} /> {tab.label}
            </button>
          );
        })}
      </div>

      {activeTab === 'compose' ? (
        <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
          <form
            onSubmit={(event) => {
              event.preventDefault();
              handleSaveDraft();
            }}
            className="space-y-5 rounded-xl border border-slate-200 bg-white p-5"
          >
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-[15px] font-extrabold text-slate-900">
                  {editingId ? `Editing draft #${editingId}` : 'New newsletter'}
                </h3>
                <p className="mt-0.5 text-[11.5px] text-slate-500">
                  Build your issue and watch the email preview update live.
                </p>
              </div>
              <button
                type="button"
                onClick={() => resetComposer()}
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-[11.5px] font-bold text-slate-600 hover:bg-slate-50"
              >
                New / Reset
              </button>
            </div>

            <div>
              <div className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-slate-500">
                <LayoutTemplate size={14} className="text-[#16627a]" /> Email template
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                {templates.map((template) => {
                  const selected = form.category === template.key;
                  return (
                    <button
                      key={template.key}
                      type="button"
                      onClick={() => handleSelectTemplate(template)}
                      className={`rounded-xl border p-3 text-left transition ${
                        selected
                          ? 'border-[#16627a] bg-[#eef7f8] ring-2 ring-[#16627a]/10'
                          : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      <span className="flex items-center gap-2 text-[12.5px] font-extrabold text-slate-900">
                        <span
                          className="h-2.5 w-2.5 flex-shrink-0 rounded-full"
                          style={{ backgroundColor: template.accent }}
                        />
                        {template.label}
                      </span>
                      <span className="mt-1 block text-[10.5px] leading-relaxed text-slate-500">
                        {template.description}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid gap-3.5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className={labelCls} htmlFor="newsletter-subject">
                  Subject line <span className="text-red-500">*</span>
                </label>
                <input
                  id="newsletter-subject"
                  type="text"
                  value={form.subject}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, subject: event.target.value }))
                  }
                  maxLength={200}
                  placeholder="e.g. This week in Nepal's pharmaceutical sector"
                  className={inputCls}
                />
              </div>
              <div className="sm:col-span-2">
                <label className={labelCls} htmlFor="newsletter-preheader">
                  Preview text
                </label>
                <input
                  id="newsletter-preheader"
                  type="text"
                  value={form.preheader}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, preheader: event.target.value }))
                  }
                  maxLength={300}
                  placeholder="Short inbox preview shown next to the subject"
                  className={inputCls}
                />
              </div>
              <div className="sm:col-span-2">
                <label className={labelCls} htmlFor="newsletter-headline">
                  Email headline
                </label>
                <input
                  id="newsletter-headline"
                  type="text"
                  value={form.headline}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, headline: event.target.value }))
                  }
                  maxLength={220}
                  placeholder="Leave blank to use the subject line in the email header"
                  className={inputCls}
                />
              </div>
              <div className="sm:col-span-2">
                <label className={labelCls} htmlFor="newsletter-intro">
                  Introduction
                </label>
                <textarea
                  id="newsletter-intro"
                  rows={3}
                  value={form.intro}
                  onChange={(event) => setForm((prev) => ({ ...prev, intro: event.target.value }))}
                  maxLength={1500}
                  placeholder="A short opening note from the newsroom"
                  className={inputCls}
                />
              </div>
              <div className="sm:col-span-2">
                <label className={labelCls} htmlFor="newsletter-body">
                  Main message
                </label>
                <textarea
                  id="newsletter-body"
                  rows={6}
                  value={form.body}
                  onChange={(event) => setForm((prev) => ({ ...prev, body: event.target.value }))}
                  maxLength={8000}
                  placeholder="Write additional details, announcements, or notes. Leave a blank line between paragraphs."
                  className={inputCls}
                />
                <p className="mt-1 text-[10.5px] text-slate-400">
                  Blank lines create paragraph spacing in the email. {form.body.length}/8000 characters.
                </p>
              </div>
            </div>

            <div>
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
                    Featured content ({form.featuredItems.length}/4)
                  </p>
                  <p className="text-[10.5px] text-slate-400">
                    Pull posts from the website or add a custom link card.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setPickerOpen(true)}
                  disabled={form.featuredItems.length >= 4}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#16627a] px-3 py-1.5 text-[11.5px] font-bold text-[#16627a] hover:bg-[#16627a] hover:text-white disabled:cursor-not-allowed disabled:border-slate-200 disabled:text-slate-400 disabled:hover:bg-transparent"
                >
                  <Plus size={13} /> Add content
                </button>
              </div>

              {form.featuredItems.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-4 py-5 text-center text-[11.5px] text-slate-500">
                  No featured items yet. Add up to four news stories, resources, blogs, papers, or
                  custom links.
                </div>
              ) : (
                <div className="space-y-2">
                  {form.featuredItems.map((item, index) => (
                    <div
                      key={`${item.id || item.url || 'featured'}-${index}`}
                      className="flex items-start gap-2 rounded-xl border border-slate-200 bg-slate-50/70 p-2.5"
                    >
                      <span className="mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-md bg-white text-[10.5px] font-extrabold text-slate-500 ring-1 ring-slate-200">
                        {index + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[12px] font-extrabold text-slate-800">
                          {item.title || 'Untitled item'}
                        </p>
                        <p className="mt-0.5 truncate text-[10.5px] text-slate-400">
                          {[item.tag, item.url].filter(Boolean).join(' · ') || 'Custom content'}
                        </p>
                      </div>
                      <div className="flex flex-shrink-0 items-center gap-0.5">
                        <button
                          type="button"
                          onClick={() => handleMoveFeaturedItem(index, -1)}
                          disabled={index === 0}
                          className="rounded-md p-1 text-slate-400 hover:bg-white hover:text-slate-700 disabled:cursor-not-allowed disabled:opacity-30"
                          aria-label={`Move ${item.title || 'item'} up`}
                        >
                          <ArrowUp size={13} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleMoveFeaturedItem(index, 1)}
                          disabled={index === form.featuredItems.length - 1}
                          className="rounded-md p-1 text-slate-400 hover:bg-white hover:text-slate-700 disabled:cursor-not-allowed disabled:opacity-30"
                          aria-label={`Move ${item.title || 'item'} down`}
                        >
                          <ArrowDown size={13} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemoveFeaturedItem(index)}
                          className="rounded-md p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                          aria-label={`Remove ${item.title || 'item'}`}
                        >
                          <X size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="grid gap-3.5 border-t border-slate-100 pt-4 sm:grid-cols-2">
              <div>
                <label className={labelCls} htmlFor="newsletter-cta-label">
                  Button label
                </label>
                <input
                  id="newsletter-cta-label"
                  type="text"
                  value={form.ctaLabel}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, ctaLabel: event.target.value }))
                  }
                  maxLength={80}
                  placeholder="Read the latest news"
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls} htmlFor="newsletter-cta-url">
                  Button link
                </label>
                <input
                  id="newsletter-cta-url"
                  type="text"
                  value={form.ctaUrl}
                  onChange={(event) => setForm((prev) => ({ ...prev, ctaUrl: event.target.value }))}
                  maxLength={500}
                  placeholder="/news or https://..."
                  className={inputCls}
                />
              </div>
              <p className="text-[10.5px] text-slate-400 sm:col-span-2">
                Leave these blank to use the selected template&apos;s default call to action.
              </p>
            </div>

            {formError ? (
              <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-[11.5px] font-semibold leading-relaxed text-red-700">
                <AlertCircle size={14} className="mt-0.5 flex-shrink-0" /> {formError}
              </div>
            ) : null}

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4">
              <p className="text-[10.5px] text-slate-400">
                {editingId ? `Draft #${editingId} will be updated.` : 'A new draft will be created.'}
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleSaveDraft({ thenSend: true })}
                  disabled={saving || Boolean(sendBlockedReason)}
                  title={sendBlockedReason || 'Save this newsletter and continue to send'}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#16627a] px-4 py-2 text-[12px] font-bold text-[#16627a] hover:bg-[#eef7f8] disabled:cursor-not-allowed disabled:border-slate-200 disabled:text-slate-400 disabled:hover:bg-transparent"
                >
                  <Send size={14} /> Save &amp; Send
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#16627a] px-4 py-2 text-[12px] font-bold text-white hover:bg-[#135265] disabled:opacity-60"
                >
                  {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                  {saving ? 'Saving...' : 'Save Draft'}
                </button>
              </div>
            </div>
          </form>

          <div className="xl:sticky xl:top-20">
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-4 py-3">
                <div className="flex items-center gap-2">
                  <Eye size={15} className="text-[#16627a]" />
                  <span className="text-[12.5px] font-extrabold text-slate-800">Live email preview</span>
                  {previewLoading ? <Loader2 size={13} className="animate-spin text-slate-400" /> : null}
                </div>
                <div className="flex rounded-lg border border-slate-200 bg-white p-0.5">
                  {['desktop', 'mobile'].map((device) => (
                    <button
                      key={device}
                      type="button"
                      onClick={() => setPreviewDevice(device)}
                      className={`rounded-md px-2.5 py-1 text-[10.5px] font-bold capitalize transition ${
                        previewDevice === device
                          ? 'bg-[#16627a] text-white'
                          : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      {device}
                    </button>
                  ))}
                </div>
              </div>
              {previewError ? (
                <div className="border-b border-red-200 bg-red-50 px-4 py-2.5 text-[11.5px] font-semibold text-red-700">
                  {previewError}
                </div>
              ) : null}
              <div className="bg-[#e8edf1] p-3 sm:p-4">
                <div
                  className={`mx-auto w-full transition-all duration-200 ${
                    previewDevice === 'mobile' ? 'max-w-[390px]' : 'max-w-full'
                  }`}
                >
                  {previewHtml ? (
                    <iframe
                      title="Newsletter email preview"
                      srcDoc={previewHtml}
                      sandbox=""
                      className="h-[660px] w-full rounded-xl border border-slate-300 bg-white shadow-sm 2xl:h-[760px]"
                    />
                  ) : (
                    <div className="flex h-[420px] flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-white/60 px-6 text-center text-[12px] text-slate-500">
                      <Mail size={22} className="text-slate-400" />
                      Start composing to see the email preview here.
                    </div>
                  )}
                </div>
              </div>
              <div className="border-t border-slate-100 px-4 py-2.5 text-[10.5px] leading-relaxed text-slate-400">
                Preview is rendered by the server using the exact email markup sent to subscribers.
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {activeTab === 'subscribers' ? (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="flex flex-col gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-[14px] font-extrabold text-slate-900">Newsletter subscribers</h3>
              <p className="text-[11.5px] text-slate-500">
                People who signed up through the website footer.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search
                  size={14}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  type="text"
                  value={subscriberSearch}
                  onChange={(event) => setSubscriberSearch(event.target.value)}
                  placeholder="Search by email..."
                  className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-8 pr-3 text-[12px] text-slate-800 placeholder:text-slate-400 focus:border-[#16627a] focus:outline-none sm:w-56"
                />
              </div>
              <button
                type="button"
                onClick={handleExportSubscribers}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-[11.5px] font-bold text-slate-600 hover:bg-slate-50"
              >
                <Download size={13} /> Export CSV
              </button>
            </div>
          </div>

          {filteredSubscribers.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-2 px-6 py-14 text-center">
              <Inbox size={26} className="text-slate-300" />
              <p className="text-[13px] font-bold text-slate-700">
                {subscribers.length === 0 ? 'No subscribers yet' : 'No matching subscribers'}
              </p>
              <p className="max-w-sm text-[11.5px] leading-relaxed text-slate-500">
                {subscribers.length === 0
                  ? 'When visitors subscribe through the footer, their email addresses will appear here.'
                  : 'Try a different email search.'}
              </p>
            </div>
          ) : (
            <div className="max-h-[560px] overflow-auto">
              <table className="w-full min-w-[700px] text-left">
                <thead className="sticky top-0 bg-slate-50 text-[10.5px] font-extrabold uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Email</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Subscribed</th>
                    <th className="px-4 py-3">Source</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredSubscribers.map((subscriber) => (
                    <tr key={subscriber.id} className="hover:bg-slate-50/60">
                      <td className="px-4 py-3 text-[12.5px] font-semibold text-slate-800">
                        {subscriber.email}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex rounded-full border px-2 py-0.5 text-[10.5px] font-bold ${
                            subscriber.status === 'subscribed'
                              ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                              : 'border-slate-200 bg-slate-100 text-slate-500'
                          }`}
                        >
                          {subscriber.status === 'subscribed' ? 'Subscribed' : 'Unsubscribed'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-[12px] text-slate-500">
                        {formatDate(subscriber.subscribedAt)}
                      </td>
                      <td className="px-4 py-3 text-[12px] capitalize text-slate-500">
                        {subscriber.source || 'footer'}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleDeleteSubscriber(subscriber)}
                          disabled={deletingSubscriberId === subscriber.id}
                          className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11.5px] font-bold text-red-600 hover:bg-red-50 disabled:opacity-50"
                        >
                          {deletingSubscriberId === subscriber.id ? (
                            <Loader2 size={13} className="animate-spin" />
                          ) : (
                            <Trash2 size={13} />
                          )}
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : null}

      {activeTab === 'campaigns' ? (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 p-4">
            <div>
              <h3 className="text-[14px] font-extrabold text-slate-900">Campaign history</h3>
              <p className="text-[11.5px] text-slate-500">
                Edit drafts, send newsletters, and review delivery results.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                resetComposer(true);
                setActiveTab('compose');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#16627a] px-3.5 py-2 text-[12px] font-bold text-white hover:bg-[#135265]"
            >
              <Plus size={14} /> New newsletter
            </button>
          </div>

          {campaigns.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-2 px-6 py-14 text-center">
              <Send size={26} className="text-slate-300" />
              <p className="text-[13px] font-bold text-slate-700">No campaigns yet</p>
              <p className="max-w-sm text-[11.5px] leading-relaxed text-slate-500">
                Your saved drafts and sent newsletters will appear here.
              </p>
            </div>
          ) : (
            <div className="max-h-[640px] overflow-auto">
              <table className="w-full min-w-[900px] text-left">
                <thead className="sticky top-0 bg-slate-50 text-[10.5px] font-extrabold uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Newsletter</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Delivery</th>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {campaigns.map((campaign) => {
                    const busyDelete = deletingCampaignId === campaign.id;
                    const canEdit = campaign.status === 'draft' || campaign.status === 'failed';
                    const canSend = campaign.status === 'draft' || campaign.status === 'failed';
                    return (
                      <tr key={campaign.id} className="align-top hover:bg-slate-50/60">
                        <td className="max-w-[300px] px-4 py-3">
                          <p className="truncate text-[12.5px] font-extrabold text-slate-900">
                            {campaign.subject}
                          </p>
                          <p className="mt-0.5 text-[10.5px] text-slate-400">
                            {templateLabel(campaign.category)} · #{campaign.id}
                          </p>
                          {campaign.lastError ? (
                            <p className="mt-1 text-[10.5px] leading-relaxed text-red-600">
                              {campaign.lastError}
                            </p>
                          ) : null}
                        </td>
                        <td className="px-4 py-3">{statusBadge(campaign.status)}</td>
                        <td className="px-4 py-3 text-[11.5px] leading-relaxed text-slate-600">
                          {campaign.status === 'draft' ? (
                            <span className="text-slate-400">
                              {activeSubscribers} active subscriber{activeSubscribers === 1 ? '' : 's'}
                            </span>
                          ) : (
                            <>
                              <span className="font-semibold text-slate-700">
                                {campaign.sentCount} / {campaign.recipientCount} delivered
                              </span>
                              {campaign.failedCount > 0 ? (
                                <span className="mt-0.5 block text-red-600">
                                  {campaign.failedCount} failed
                                </span>
                              ) : null}
                            </>
                          )}
                        </td>
                        <td className="px-4 py-3 text-[11.5px] leading-relaxed text-slate-500">
                          {formatDate(campaign.sentAt || campaign.updatedAt || campaign.createdAt)}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex flex-wrap items-center justify-end gap-1.5">
                            {campaign.status === 'sent' ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() => handleViewCampaign(campaign)}
                                  className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2 py-1 text-[11px] font-bold text-slate-600 hover:bg-slate-50"
                                >
                                  <Eye size={12} /> View
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDuplicateCampaign(campaign)}
                                  className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2 py-1 text-[11px] font-bold text-slate-600 hover:bg-slate-50"
                                >
                                  <Copy size={12} /> Duplicate
                                </button>
                              </>
                            ) : null}
                            {canEdit ? (
                              <button
                                type="button"
                                onClick={() => handleEditCampaign(campaign)}
                                className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2 py-1 text-[11px] font-bold text-slate-600 hover:bg-slate-50"
                              >
                                <Edit3 size={12} /> Edit
                              </button>
                            ) : null}
                            {canEdit ? (
                              <button
                                type="button"
                                onClick={() => handleViewCampaign(campaign)}
                                className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2 py-1 text-[11px] font-bold text-slate-600 hover:bg-slate-50"
                              >
                                <Eye size={12} /> View
                              </button>
                            ) : null}
                            {canSend ? (
                              <button
                                type="button"
                                onClick={() => setConfirmSend(campaign)}
                                disabled={Boolean(sendBlockedReason)}
                                title={sendBlockedReason || 'Send newsletter'}
                                className="inline-flex items-center gap-1 rounded-md bg-[#16627a] px-2 py-1 text-[11px] font-bold text-white hover:bg-[#135265] disabled:cursor-not-allowed disabled:opacity-40"
                              >
                                <Send size={12} /> {campaign.status === 'failed' ? 'Retry' : 'Send'}
                              </button>
                            ) : null}
                            {campaign.status !== 'sent' && campaign.status !== 'sending' ? (
                              <button
                                type="button"
                                onClick={() => handleDeleteCampaign(campaign)}
                                disabled={busyDelete}
                                className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-bold text-red-600 hover:bg-red-50 disabled:opacity-50"
                              >
                                {busyDelete ? (
                                  <Loader2 size={12} className="animate-spin" />
                                ) : (
                                  <Trash2 size={12} />
                                )}
                                Delete
                              </button>
                            ) : null}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : null}

      {pickerOpen ? (
        <ContentPickerModal
          initialType={form.category}
          selectedItems={form.featuredItems}
          maxItems={4}
          onAdd={handleAddFeaturedItem}
          onClose={() => setPickerOpen(false)}
        />
      ) : null}

      <ConfirmSendModal
        campaign={confirmSend}
        activeSubscribers={activeSubscribers}
        smtp={smtp}
        sending={sending}
        onClose={() => setConfirmSend(null)}
        onConfirm={performSend}
      />

      <ViewCampaignModal viewing={viewing} onClose={closeViewCampaign} />
    </div>
  );
}
