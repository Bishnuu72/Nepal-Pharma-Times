import { useEffect, useState } from 'react';
import {
  Save,
  Building,
  UserRound,
  Target,
  Layers,
  Calendar,
  Users,
  Mail,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  ExternalLink,
  Loader2,
  Image as ImageIcon,
} from 'lucide-react';
import { apiRequest, resolveAssetUrl } from '../../services/api';
import { DEFAULT_ABOUT, normalizeAbout } from '../../data/aboutDefaults';
import ImageUploader from '../components/ImageUploader';

const tabs = [
  { key: 'hero', label: 'Hero & Facts', icon: Building },
  { key: 'founder', label: 'Founder & Photo', icon: UserRound },
  { key: 'mission', label: 'Mission & Vision', icon: Target },
  { key: 'pillars', label: 'Core Pillars', icon: Layers },
  { key: 'milestones', label: 'Milestones', icon: Calendar },
  { key: 'governance', label: 'Governance', icon: Users },
  { key: 'contact', label: 'Contact & Inquiry Form', icon: Mail },
];

const inputCls =
  'w-full border border-slate-200 bg-white rounded-lg px-3 py-2 text-[12.5px] text-slate-800 focus:outline-none focus:border-[#16627a] focus:ring-1 focus:ring-[#16627a]/20';
const labelCls = 'block text-[11.5px] font-bold text-slate-600 uppercase tracking-wide mb-1';

function Field({ label, value, onChange, multiline = false, rows = 3, placeholder, hint }) {
  return (
    <div>
      <label className={labelCls}>{label}</label>
      {multiline ? (
        <textarea
          rows={rows}
          value={value ?? ''}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          className={inputCls}
        />
      ) : (
        <input
          type="text"
          value={value ?? ''}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          className={inputCls}
        />
      )}
      {hint && <p className="mt-1 text-[10.5px] text-slate-400">{hint}</p>}
    </div>
  );
}

function Card({ title, description, children }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
      {(title || description) && (
        <div>
          {title && <h3 className="text-[14px] font-extrabold text-slate-900">{title}</h3>}
          {description && <p className="text-[11.5px] text-slate-500 mt-0.5">{description}</p>}
        </div>
      )}
      {children}
    </div>
  );
}

function MoveButtons({ index, length, onMove }) {
  return (
    <div className="flex items-center gap-1">
      <button
        type="button"
        disabled={index === 0}
        onClick={() => onMove(index, -1)}
        className="p-1.5 rounded-md border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-30"
        title="Move up"
      >
        <ArrowUp size={13} />
      </button>
      <button
        type="button"
        disabled={index === length - 1}
        onClick={() => onMove(index, 1)}
        className="p-1.5 rounded-md border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-30"
        title="Move down"
      >
        <ArrowDown size={13} />
      </button>
    </div>
  );
}

export default function AboutManager({ notify, onDataChanged }) {
  const [activeTab, setActiveTab] = useState('hero');
  const [about, setAbout] = useState(() => normalizeAbout(DEFAULT_ABOUT));
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      try {
        const res = await apiRequest('/api/site-contents/about');
        if (!cancelled) setAbout(normalizeAbout(res.data));
      } catch (err) {
        if (!cancelled && err.status !== 404) {
          notify(err.message || 'Could not load About page content.', 'error');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [notify]);

  const setField = (path, value) => {
    setAbout((prev) => {
      const next = JSON.parse(JSON.stringify(prev));
      const keys = path.split('.');
      let cursor = next;
      for (let i = 0; i < keys.length - 1; i += 1) {
        if (!cursor[keys[i]] || typeof cursor[keys[i]] !== 'object') cursor[keys[i]] = {};
        cursor = cursor[keys[i]];
      }
      cursor[keys[keys.length - 1]] = value;
      return next;
    });
  };

  const moveItem = (listPath, index, direction) => {
    setAbout((prev) => {
      const next = JSON.parse(JSON.stringify(prev));
      const keys = listPath.split('.');
      let list = next;
      for (const key of keys) list = list[key];
      const target = index + direction;
      if (!Array.isArray(list) || target < 0 || target >= list.length) return prev;
      [list[index], list[target]] = [list[target], list[index]];
      return next;
    });
  };

  const updateListItem = (listPath, index, patch) => {
    setAbout((prev) => {
      const next = JSON.parse(JSON.stringify(prev));
      const keys = listPath.split('.');
      let list = next;
      for (const key of keys) list = list[key];
      if (!Array.isArray(list)) return prev;
      list[index] = { ...list[index], ...patch };
      return next;
    });
  };

  const removeListItem = (listPath, index) => {
    setAbout((prev) => {
      const next = JSON.parse(JSON.stringify(prev));
      const keys = listPath.split('.');
      let list = next;
      for (const key of keys) list = list[key];
      if (!Array.isArray(list)) return prev;
      list.splice(index, 1);
      return next;
    });
  };

  const appendListItem = (listPath, item) => {
    setAbout((prev) => {
      const next = JSON.parse(JSON.stringify(prev));
      const keys = listPath.split('.');
      let list = next;
      for (const key of keys) list = list[key];
      if (!Array.isArray(list)) return prev;
      list.push(item);
      return next;
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const form = about.contactInfo.form;
    if (!Array.isArray(form.inquiryOptions) || form.inquiryOptions.length === 0) {
      notify('Add at least one inquiry category option before saving.', 'error');
      setActiveTab('contact');
      return;
    }
    setSaving(true);
    try {
      const payload = normalizeAbout(about);
      const res = await apiRequest('/api/site-contents/about', {
        method: 'PUT',
        body: payload,
      });
      setAbout(normalizeAbout(res.data || payload));
      notify('About page content saved successfully.');
      onDataChanged();
    } catch (err) {
      notify(err.message || 'Could not save About page content.', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-8 flex items-center justify-center gap-2 text-slate-500 text-sm">
        <Loader2 size={16} className="animate-spin" />
        Loading About page content...
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">About Page</h2>
          <p className="text-[12.5px] text-slate-500">
            Manage every heading, portrait, bio, section, metric, contact detail, and inquiry form label on the public About page.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <a
            href="/about"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white text-[12px] font-bold text-slate-700 hover:bg-slate-50"
          >
            <ExternalLink size={14} />
            Preview Page
          </a>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 bg-[#16627a] hover:bg-[#135265] text-white text-[12.5px] font-bold px-4 py-2 rounded-lg disabled:opacity-60"
          >
            {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
            {saving ? 'Saving...' : 'Save About Page'}
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-[12px] font-bold border transition-colors ${
                activeTab === tab.key
                  ? 'bg-[#16627a] text-white border-[#16627a]'
                  : 'bg-white text-slate-600 border-slate-200 hover:border-[#16627a]'
              }`}
            >
              <Icon size={14} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {activeTab === 'hero' && (
        <div className="space-y-4">
          <Card title="About Hero Section" description="Top banner wording, badge, tags, and quick facts shown on the About page.">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Field label="Portal Name" value={about.portalName} onChange={(v) => setField('portalName', v)} />
              <Field label="Established Year" value={about.established} onChange={(v) => setField('established', v)} />
            </div>
            <Field label="Hero Badge" value={about.heroBadge} onChange={(v) => setField('heroBadge', v)} />
            <Field label="Hero Title" value={about.heroTitle} onChange={(v) => setField('heroTitle', v)} />
            <Field label="Hero Subtitle" value={about.heroSubtitle} onChange={(v) => setField('heroSubtitle', v)} multiline rows={3} />
            <Field
              label="Hero Highlight Tags (comma-separated)"
              value={(about.heroTags || []).join(', ')}
              onChange={(v) => setField('heroTags', v.split(',').map((s) => s.trim()).filter(Boolean))}
              hint="Displayed as pills under the hero subtitle."
            />
            <Field label="Headquarters" value={about.headquarters} onChange={(v) => setField('headquarters', v)} multiline rows={2} />
            <Field label="Media Registration" value={about.registration} onChange={(v) => setField('registration', v)} multiline rows={2} />
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-100">
              <Field label="Established Label" value={about.quickFactLabels?.established || ''} onChange={(v) => setField('quickFactLabels.established', v)} />
              <Field label="Headquarters Label" value={about.quickFactLabels?.headquarters || ''} onChange={(v) => setField('quickFactLabels.headquarters', v)} />
              <Field label="Registration Label" value={about.quickFactLabels?.registration || ''} onChange={(v) => setField('quickFactLabels.registration', v)} />
            </div>
          </Card>
        </div>
      )}

      {activeTab === 'founder' && (
        <div className="space-y-4">
          <Card title="Admin / Founder Portrait" description="This portrait appears prominently in the Founder Spotlight card on the About page.">
            <div className="grid grid-cols-1 lg:grid-cols-[1fr_190px] gap-4 items-start">
              <ImageUploader
                label="Admin / Founder Photo"
                value={about.founder?.photoUrl || ''}
                onChange={(url) => setField('founder.photoUrl', url)}
                hint="Recommended: portrait image (4:5 ratio). Upload a new file or choose from the media library."
              />
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-2">
                <div className="overflow-hidden rounded-lg bg-[#0d5265]">
                  {about.founder?.photoUrl ? (
                    <img
                      src={resolveAssetUrl(about.founder.photoUrl)}
                      alt="Founder portrait preview"
                      className="aspect-[4/5] w-full object-cover object-top"
                    />
                  ) : (
                    <div className="flex aspect-[4/5] w-full items-center justify-center text-slate-400">
                      <ImageIcon size={26} />
                    </div>
                  )}
                </div>
                <p className="mt-1.5 text-center text-[10px] font-semibold text-slate-400">Portrait Preview</p>
              </div>
            </div>
          </Card>

          <Card title="Founder Identity & Spotlights">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Field label="Spotlight Badge Label" value={about.founderSpotlightLabel} onChange={(v) => setField('founderSpotlightLabel', v)} />
              <Field label="Founder Name" value={about.founder?.name || ''} onChange={(v) => setField('founder.name', v)} />
              <Field label="Founder Role" value={about.founder?.role || ''} onChange={(v) => setField('founder.role', v)} />
              <Field label="Initials (fallback when no photo)" value={about.founder?.initials || ''} onChange={(v) => setField('founder.initials', v)} />
              <Field label="Location" value={about.founder?.location || ''} onChange={(v) => setField('founder.location', v)} />
              <Field label="Phone" value={about.founder?.phone || ''} onChange={(v) => setField('founder.phone', v)} />
              <Field label="Phone Link" value={about.founder?.phoneHref || ''} onChange={(v) => setField('founder.phoneHref', v)} placeholder="tel:+9779825388045" />
              <Field
                label="Founder Email"
                value={about.founder?.email || ''}
                onChange={(v) => setField('founder.email', v)}
                placeholder="founder@example.com"
                hint="Shown as a clickable email card in the Founder Spotlight. Leave blank to hide."
              />
              <Field label="Facebook URL" value={about.founder?.facebook || ''} onChange={(v) => setField('founder.facebook', v)} placeholder="https://facebook.com/username" />
              <Field label="Facebook Button Label" value={about.facebookButtonLabel} onChange={(v) => setField('facebookButtonLabel', v)} />
              <Field
                label="Instagram URL"
                value={about.founder?.instagram || ''}
                onChange={(v) => setField('founder.instagram', v)}
                placeholder="https://instagram.com/username"
                hint="Shown as an Instagram button in the Founder Spotlight. Leave blank to hide."
              />
              <Field label="Instagram Button Label" value={about.instagramButtonLabel} onChange={(v) => setField('instagramButtonLabel', v)} />
            </div>
            <Field label="Founder Quote" value={about.founder?.quote || ''} onChange={(v) => setField('founder.quote', v)} multiline rows={2} />
          </Card>

          <Card title="Founder Bio & Focus">
            <Field label="Bio Eyebrow" value={about.founder?.missionEyebrow || ''} onChange={(v) => setField('founder.missionEyebrow', v)} />
            <Field label="Bio Heading" value={about.founder?.missionHeading || ''} onChange={(v) => setField('founder.missionHeading', v)} />
            <Field
              label="Bio Paragraphs (one paragraph per line)"
              value={(about.founder?.bio || []).join('\n')}
              onChange={(v) => setField('founder.bio', v.split('\n').map((s) => s.trim()).filter(Boolean))}
              multiline
              rows={6}
            />
            <Field
              label="Focus Areas (comma-separated)"
              value={(about.founder?.focus || []).join(', ')}
              onChange={(v) => setField('founder.focus', v.split(',').map((s) => s.trim()).filter(Boolean))}
            />
          </Card>
        </div>
      )}

      {activeTab === 'mission' && (
        <div className="space-y-4">
          <Card title="Mission & Vision">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Field label="Mission Section Title" value={about.missionSectionTitle} onChange={(v) => setField('missionSectionTitle', v)} />
              <Field label="Vision Section Title" value={about.visionSectionTitle} onChange={(v) => setField('visionSectionTitle', v)} />
            </div>
            <Field label="Mission Statement" value={about.mission} onChange={(v) => setField('mission', v)} multiline rows={4} />
            <Field label="Vision Statement" value={about.vision} onChange={(v) => setField('vision', v)} multiline rows={4} />
          </Card>
        </div>
      )}

      {activeTab === 'pillars' && (
        <div className="space-y-4">
          <Card title="Core Pillars" description="Add, remove, edit, or reorder the pillar cards.">
            <Field label="Section Heading" value={about.pillarsSectionTitle} onChange={(v) => setField('pillarsSectionTitle', v)} />
            <div className="space-y-3">
              {(about.corePillars || []).map((pillar, index) => (
                <div key={index} className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-extrabold uppercase tracking-wide text-slate-500">Pillar {index + 1}</span>
                    <div className="flex items-center gap-1.5">
                      <MoveButtons index={index} length={about.corePillars.length} onMove={(i, d) => moveItem('corePillars', i, d)} />
                      <button
                        type="button"
                        onClick={() => removeListItem('corePillars', index)}
                        className="p-1.5 rounded-md border border-slate-200 bg-white text-red-600 hover:bg-red-50"
                        title="Remove pillar"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                  <Field label="Pillar Title" value={pillar.title || ''} onChange={(v) => updateListItem('corePillars', index, { title: v })} />
                  <Field label="Pillar Description" value={pillar.desc || ''} onChange={(v) => updateListItem('corePillars', index, { desc: v })} multiline rows={3} />
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={() => appendListItem('corePillars', { title: '', desc: '' })}
              className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-[#16627a]/40 px-3 py-2 text-[12px] font-bold text-[#16627a] hover:bg-[#e4eff3]"
            >
              <Plus size={14} />
              Add Pillar
            </button>
          </Card>
        </div>
      )}

      {activeTab === 'milestones' && (
        <div className="space-y-4">
          <Card title="Historical Milestones" description="Manage the timeline entries shown on the About page.">
            <Field label="Section Heading" value={about.milestonesSectionTitle} onChange={(v) => setField('milestonesSectionTitle', v)} />
            <Field label="Section Introduction" value={about.milestonesIntro} onChange={(v) => setField('milestonesIntro', v)} multiline rows={2} />
            <div className="space-y-3">
              {(about.historicalMilestones || []).map((item, index) => (
                <div key={index} className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-extrabold uppercase tracking-wide text-slate-500">Milestone {index + 1}</span>
                    <div className="flex items-center gap-1.5">
                      <MoveButtons index={index} length={about.historicalMilestones.length} onMove={(i, d) => moveItem('historicalMilestones', i, d)} />
                      <button
                        type="button"
                        onClick={() => removeListItem('historicalMilestones', index)}
                        className="p-1.5 rounded-md border border-slate-200 bg-white text-red-600 hover:bg-red-50"
                        title="Remove milestone"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                  <Field label="Year / Period" value={item.year || ''} onChange={(v) => updateListItem('historicalMilestones', index, { year: v })} />
                  <Field label="Milestone Description" value={item.event || ''} onChange={(v) => updateListItem('historicalMilestones', index, { event: v })} multiline rows={2} />
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={() => appendListItem('historicalMilestones', { year: '', event: '' })}
              className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-[#16627a]/40 px-3 py-2 text-[12px] font-bold text-[#16627a] hover:bg-[#e4eff3]"
            >
              <Plus size={14} />
              Add Milestone
            </button>
          </Card>
        </div>
      )}

      {activeTab === 'governance' && (
        <div className="space-y-4">
          <Card title="Editorial Governance" description="Manage the governance and integrity cards.">
            <Field label="Section Heading" value={about.governanceSectionTitle} onChange={(v) => setField('governanceSectionTitle', v)} />
            <div className="space-y-3">
              {(about.editorialGovernance || []).map((item, index) => (
                <div key={index} className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-extrabold uppercase tracking-wide text-slate-500">Governance Card {index + 1}</span>
                    <div className="flex items-center gap-1.5">
                      <MoveButtons index={index} length={about.editorialGovernance.length} onMove={(i, d) => moveItem('editorialGovernance', i, d)} />
                      <button
                        type="button"
                        onClick={() => removeListItem('editorialGovernance', index)}
                        className="p-1.5 rounded-md border border-slate-200 bg-white text-red-600 hover:bg-red-50"
                        title="Remove governance card"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                  <Field label="Name / Title" value={item.name || ''} onChange={(v) => updateListItem('editorialGovernance', index, { name: v })} />
                  <Field label="Description / Role" value={item.role || ''} onChange={(v) => updateListItem('editorialGovernance', index, { role: v })} multiline rows={2} />
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={() => appendListItem('editorialGovernance', { name: '', role: '' })}
              className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-[#16627a]/40 px-3 py-2 text-[12px] font-bold text-[#16627a] hover:bg-[#e4eff3]"
            >
              <Plus size={14} />
              Add Governance Card
            </button>
          </Card>
        </div>
      )}

      {activeTab === 'contact' && (
        <div className="space-y-4">
          <Card title="Editorial Secretariat" description="Contact details shown in the left panel of the About contact section.">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Field label="Desk Title" value={about.contactInfo?.deskTitle || ''} onChange={(v) => setField('contactInfo.deskTitle', v)} />
              <Field label="Desk Footer Badge" value={about.contactInfo?.deskFooterBadge || ''} onChange={(v) => setField('contactInfo.deskFooterBadge', v)} />
            </div>
            <Field label="Desk Description" value={about.contactInfo?.deskDescription || ''} onChange={(v) => setField('contactInfo.deskDescription', v)} multiline rows={2} />
            <Field label="Address" value={about.contactInfo?.address || ''} onChange={(v) => setField('contactInfo.address', v)} multiline rows={2} />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Field label="Phone" value={about.contactInfo?.phone || ''} onChange={(v) => setField('contactInfo.phone', v)} />
              <Field label="Working Hours" value={about.contactInfo?.hours || ''} onChange={(v) => setField('contactInfo.hours', v)} />
              <Field label="General Email" value={about.contactInfo?.email || ''} onChange={(v) => setField('contactInfo.email', v)} />
              <Field label="Regulatory Desk Email" value={about.contactInfo?.regulatoryDesk || ''} onChange={(v) => setField('contactInfo.regulatoryDesk', v)} />
              <Field label="Career Desk Email" value={about.contactInfo?.careersDesk || ''} onChange={(v) => setField('contactInfo.careersDesk', v)} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-100">
              <Field label="Address Label" value={about.contactInfo?.infoLabels?.address || ''} onChange={(v) => setField('contactInfo.infoLabels.address', v)} />
              <Field label="Phone Label" value={about.contactInfo?.infoLabels?.phone || ''} onChange={(v) => setField('contactInfo.infoLabels.phone', v)} />
              <Field label="Emails Label" value={about.contactInfo?.infoLabels?.emails || ''} onChange={(v) => setField('contactInfo.infoLabels.emails', v)} />
              <Field label="General Email Label" value={about.contactInfo?.infoLabels?.generalEmail || ''} onChange={(v) => setField('contactInfo.infoLabels.generalEmail', v)} />
              <Field label="Regulatory Email Label" value={about.contactInfo?.infoLabels?.regulatoryEmail || ''} onChange={(v) => setField('contactInfo.infoLabels.regulatoryEmail', v)} />
              <Field label="Hours Label" value={about.contactInfo?.infoLabels?.hours || ''} onChange={(v) => setField('contactInfo.infoLabels.hours', v)} />
            </div>
          </Card>

          <Card title="Inquiry Form Copy" description="All text shown in the public inquiry form, including labels, placeholders, and success feedback.">
            <Field label="Form Title" value={about.contactInfo?.formTitle || ''} onChange={(v) => setField('contactInfo.formTitle', v)} />
            <Field label="Form Subtitle" value={about.contactInfo?.formSubtitle || ''} onChange={(v) => setField('contactInfo.formSubtitle', v)} multiline rows={2} />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Field label="Name Label" value={about.contactInfo?.form?.nameLabel || ''} onChange={(v) => setField('contactInfo.form.nameLabel', v)} />
              <Field label="Name Placeholder" value={about.contactInfo?.form?.namePlaceholder || ''} onChange={(v) => setField('contactInfo.form.namePlaceholder', v)} />
              <Field label="Email Label" value={about.contactInfo?.form?.emailLabel || ''} onChange={(v) => setField('contactInfo.form.emailLabel', v)} />
              <Field label="Email Placeholder" value={about.contactInfo?.form?.emailPlaceholder || ''} onChange={(v) => setField('contactInfo.form.emailPlaceholder', v)} />
              <Field label="Organization Label" value={about.contactInfo?.form?.organizationLabel || ''} onChange={(v) => setField('contactInfo.form.organizationLabel', v)} />
              <Field label="Organization Placeholder" value={about.contactInfo?.form?.organizationPlaceholder || ''} onChange={(v) => setField('contactInfo.form.organizationPlaceholder', v)} />
              <Field label="Category Label" value={about.contactInfo?.form?.categoryLabel || ''} onChange={(v) => setField('contactInfo.form.categoryLabel', v)} />
              <Field label="Message Label" value={about.contactInfo?.form?.messageLabel || ''} onChange={(v) => setField('contactInfo.form.messageLabel', v)} />
            </div>
            <Field label="Message Placeholder" value={about.contactInfo?.form?.messagePlaceholder || ''} onChange={(v) => setField('contactInfo.form.messagePlaceholder', v)} multiline rows={2} />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Field label="Submit Button Text" value={about.contactInfo?.form?.submitButtonText || ''} onChange={(v) => setField('contactInfo.form.submitButtonText', v)} />
              <Field label="Sending Button Text" value={about.contactInfo?.form?.sendingButtonText || ''} onChange={(v) => setField('contactInfo.form.sendingButtonText', v)} />
              <Field label="Success Title" value={about.contactInfo?.form?.successTitle || ''} onChange={(v) => setField('contactInfo.form.successTitle', v)} />
              <Field label="Error Message" value={about.contactInfo?.form?.errorMessage || ''} onChange={(v) => setField('contactInfo.form.errorMessage', v)} />
            </div>
            <Field label="Success Message" value={about.contactInfo?.form?.successMessage || ''} onChange={(v) => setField('contactInfo.form.successMessage', v)} multiline rows={2} />

            <div className="pt-2 border-t border-slate-100 space-y-3">
              <div>
                <h4 className="text-[12.5px] font-extrabold text-slate-800">Inquiry Categories</h4>
                <p className="text-[11px] text-slate-500">These choices appear in the inquiry category dropdown.</p>
              </div>
              {(about.contactInfo?.form?.inquiryOptions || []).map((option, index) => (
                <div key={index} className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_auto] gap-2 items-end">
                  <Field label={`Option ${index + 1} Label`} value={option.label || ''} onChange={(v) => updateListItem('contactInfo.form.inquiryOptions', index, { label: v })} />
                  <Field label="Stored Value" value={option.value || ''} onChange={(v) => updateListItem('contactInfo.form.inquiryOptions', index, { value: v })} />
                  <button
                    type="button"
                    onClick={() => removeListItem('contactInfo.form.inquiryOptions', index)}
                    className="mb-0.5 p-2 rounded-md border border-slate-200 bg-white text-red-600 hover:bg-red-50"
                    title="Remove category"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={() => appendListItem('contactInfo.form.inquiryOptions', { label: '', value: '' })}
                className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-[#16627a]/40 px-3 py-2 text-[12px] font-bold text-[#16627a] hover:bg-[#e4eff3]"
              >
                <Plus size={14} />
                Add Inquiry Category
              </button>
            </div>
          </Card>
        </div>
      )}

      <div className="flex justify-end pt-1">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 bg-[#16627a] hover:bg-[#135265] text-white text-[12.5px] font-bold px-5 py-2.5 rounded-lg disabled:opacity-60"
        >
          {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
          {saving ? 'Saving...' : 'Save About Page'}
        </button>
      </div>
    </form>
  );
}
