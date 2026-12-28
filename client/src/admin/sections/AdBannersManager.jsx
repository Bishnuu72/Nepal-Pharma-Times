import { useEffect, useMemo, useState } from 'react';
import {
  Copy,
  ExternalLink,
  Home,
  Image as ImageIcon,
  Megaphone,
  Microscope,
  Newspaper,
  PenSquare,
  Save,
} from 'lucide-react';
import { apiRequest, resolveAssetUrl } from '../../services/api';
import ImageUploader from '../components/ImageUploader';
import {
  AD_SECTIONS,
  createDefaultAdBanners,
  normalizeAdBanners,
  resolveAdBanners,
  serializeAd,
} from '../../utils/adBanners';

const SCOPE_ICONS = {
  home: Home,
  blog: PenSquare,
  news: Newspaper,
  research: Microscope,
};

function previewHref(value = '') {
  const raw = String(value || '').trim();
  if (!raw) return '';
  if (/^(https?:\/\/|mailto:|tel:|\/|#)/i.test(raw)) return raw;
  return `https://${raw}`;
}

function ToggleSwitch({ checked, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
        checked ? 'bg-[#16627a]' : 'bg-slate-300'
      }`}
    >
      <span
        className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-all ${
          checked ? 'left-[22px]' : 'left-0.5'
        }`}
      />
    </button>
  );
}

export default function AdBannersManager({ notify, onDataChanged }) {
  const [form, setForm] = useState(() => createDefaultAdBanners());
  const [savedSnapshot, setSavedSnapshot] = useState(() =>
    JSON.stringify(createDefaultAdBanners())
  );
  const [activeSectionKey, setActiveSectionKey] = useState(AD_SECTIONS[0].key);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    apiRequest('/api/site-contents')
      .then((res) => {
        if (cancelled) return;
        const next = resolveAdBanners(res?.data || {});
        setForm(next);
        setSavedSnapshot(JSON.stringify(next));
      })
      .catch((err) => {
        if (!cancelled) notify(err.message || 'Could not load ad banner settings.', 'error');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [notify]);

  const activeSection = useMemo(
    () => AD_SECTIONS.find((section) => section.key === activeSectionKey) || AD_SECTIONS[0],
    [activeSectionKey]
  );
  const dirty = useMemo(() => JSON.stringify(form) !== savedSnapshot, [form, savedSnapshot]);

  const updatePlacement = (sectionKey, placementKey, field, value) => {
    setForm((prev) => ({
      ...prev,
      [sectionKey]: {
        ...prev[sectionKey],
        [placementKey]: {
          ...prev[sectionKey]?.[placementKey],
          [field]: value,
        },
      },
    }));
  };

  const copyPlacement = (sectionKey, targetKey, sourceKey) => {
    setForm((prev) => ({
      ...prev,
      [sectionKey]: {
        ...prev[sectionKey],
        [targetKey]: { ...(prev[sectionKey]?.[sourceKey] || {}) },
      },
    }));
  };

  const handleSave = async (event) => {
    event.preventDefault();
    if (saving) return;

    for (const section of AD_SECTIONS) {
      for (const placement of section.placements) {
        const config = form[section.key]?.[placement.key];
        if (config?.isActive && !String(config.imageUrl || '').trim()) {
          setActiveSectionKey(section.key);
          notify(
            `Add a banner image for ${section.label} — ${placement.title} before activating it.`,
            'error'
          );
          return;
        }
      }
    }

    const payload = Object.fromEntries(
      AD_SECTIONS.map((section) => [
        section.key,
        Object.fromEntries(
          section.placements.map((placement) => [
            placement.key,
            serializeAd(form[section.key]?.[placement.key]),
          ])
        ),
      ])
    );

    setSaving(true);
    try {
      const res = await apiRequest('/api/site-contents/adBanners', {
        method: 'PUT',
        body: payload,
      });
      const next = normalizeAdBanners(res?.data || payload);
      setForm(next);
      setSavedSnapshot(JSON.stringify(next));
      notify('Ad banners saved successfully.');
      await onDataChanged?.();
    } catch (err) {
      notify(err.message || 'Could not save ad banners.', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
        Loading ad banner settings...
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">Ad Banners</h2>
          <p className="mt-0.5 text-[12.5px] text-slate-500">
            Manage independent ad banners for the home page, blog, news, and research sections from one place.
          </p>
        </div>
        <div className="flex items-center gap-3">
          {dirty && (
            <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[10.5px] font-bold text-amber-700">
              Unsaved changes
            </span>
          )}
          <button
            type="submit"
            disabled={saving || !dirty}
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#16627a] px-4 py-2 text-[13px] font-bold text-white transition hover:bg-[#135265] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Save size={15} /> {saving ? 'Saving...' : 'Save Ad Banners'}
          </button>
        </div>
      </div>

      <div
        role="tablist"
        aria-label="Ad banner sections"
        className="flex flex-wrap gap-2 rounded-xl border border-slate-200 bg-white p-2"
      >
        {AD_SECTIONS.map((section) => {
          const Icon = SCOPE_ICONS[section.key] || Megaphone;
          const activeCount = section.placements.filter(
            (placement) => form[section.key]?.[placement.key]?.isActive
          ).length;
          const isActive = activeSectionKey === section.key;
          return (
            <button
              key={section.key}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveSectionKey(section.key)}
              className={`inline-flex min-w-[170px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg px-3 py-2 text-[12px] font-extrabold transition ${
                isActive
                  ? 'bg-[#16627a] text-white shadow-xs'
                  : 'bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Icon size={15} />
              <span>{section.label}</span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-[9.5px] font-bold ${
                  isActive ? 'bg-white/15 text-white' : 'bg-white text-slate-500'
                }`}
              >
                {activeCount}/{section.placements.length}
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex items-start gap-3 rounded-xl border border-[#cfe3dc] bg-[#f2f9f6] p-4 text-[12px] text-[#125468]">
        <Megaphone size={17} className="mt-0.5 shrink-0" />
        <div>
          <p className="font-extrabold">{activeSection.label} ad placements</p>
          <p className="mt-0.5 leading-relaxed">{activeSection.intro}</p>
        </div>
      </div>

      <div
        className={`grid gap-5 ${
          activeSection.placements.length > 1 ? 'xl:grid-cols-2' : 'grid-cols-1'
        }`}
      >
        {activeSection.placements.map((placement) => {
          const config =
            form[activeSection.key]?.[placement.key] || {
              imageUrl: '',
              targetUrl: '',
              altText: 'Advertisement',
              isActive: false,
            };
          const href = previewHref(config.targetUrl);
          const fieldId = `ad-${activeSection.key}-${placement.key}`;
          return (
            <section
              key={`${activeSection.key}-${placement.key}`}
              className="space-y-4 rounded-xl border border-slate-200 bg-white p-5"
            >
              <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <h3 className="text-[15px] font-extrabold text-slate-900">{placement.title}</h3>
                  <p className="mt-0.5 text-[11.5px] leading-relaxed text-slate-500">
                    {placement.description}
                  </p>
                  {placement.copyFrom && (
                    <button
                      type="button"
                      onClick={() =>
                        copyPlacement(activeSection.key, placement.key, placement.copyFrom)
                      }
                      className="mt-2 inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-[10.5px] font-bold text-[#16627a] transition hover:border-[#16627a]/40 hover:bg-[#e4eff3]"
                    >
                      <Copy size={11} /> {placement.copyLabel || 'Copy settings'}
                    </button>
                  )}
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1.5">
                  <ToggleSwitch
                    checked={Boolean(config.isActive)}
                    onChange={(value) =>
                      updatePlacement(activeSection.key, placement.key, 'isActive', value)
                    }
                    label={`Activate ${placement.title}`}
                  />
                  <span
                    className={`text-[10px] font-bold uppercase tracking-wide ${
                      config.isActive ? 'text-emerald-600' : 'text-slate-400'
                    }`}
                  >
                    {config.isActive ? 'Active' : 'Hidden'}
                  </span>
                </div>
              </div>

              <ImageUploader
                label="Banner Image"
                value={config.imageUrl}
                onChange={(url) =>
                  updatePlacement(activeSection.key, placement.key, 'imageUrl', url)
                }
                hint={`${placement.recommended}. Upload an image or paste an image URL.`}
              />

              <div>
                <label
                  htmlFor={`${fieldId}-url`}
                  className="mb-1.5 block text-[11.5px] font-bold uppercase tracking-wide text-slate-600"
                >
                  Target URL
                </label>
                <div className="relative">
                  <ExternalLink
                    size={13}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    id={`${fieldId}-url`}
                    type="text"
                    value={config.targetUrl}
                    onChange={(e) =>
                      updatePlacement(activeSection.key, placement.key, 'targetUrl', e.target.value)
                    }
                    placeholder="https://example.com/campaign"
                    className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-8 pr-3 text-[12.5px] text-slate-800 focus:border-[#16627a] focus:outline-none"
                  />
                </div>
                <p className="mt-1.5 text-[10.5px] text-slate-400">
                  Where readers go when they click the banner. Leave blank to display a non-clickable
                  image.
                </p>
              </div>

              <div>
                <label
                  htmlFor={`${fieldId}-alt`}
                  className="mb-1.5 block text-[11.5px] font-bold uppercase tracking-wide text-slate-600"
                >
                  Alt Text
                </label>
                <input
                  id={`${fieldId}-alt`}
                  type="text"
                  value={config.altText}
                  onChange={(e) =>
                    updatePlacement(activeSection.key, placement.key, 'altText', e.target.value)
                  }
                  placeholder="Advertisement"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-[12.5px] text-slate-800 focus:border-[#16627a] focus:outline-none"
                />
              </div>

              <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50 p-3">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.16em] text-slate-400">
                    <ImageIcon size={12} /> Preview
                  </span>
                  {config.isActive && href && (
                    <span
                      className="max-w-[65%] truncate text-[10px] font-semibold text-[#16627a]"
                      title={href}
                    >
                      Links to {href}
                    </span>
                  )}
                </div>
                {config.imageUrl ? (
                  <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
                    <img
                      src={resolveAssetUrl(config.imageUrl)}
                      alt={config.altText || 'Advertisement preview'}
                      className="max-h-[190px] w-full object-contain"
                    />
                  </div>
                ) : (
                  <div className="flex h-28 items-center justify-center rounded-lg border border-dashed border-slate-200 bg-white text-[11.5px] font-medium text-slate-400">
                    No banner image selected yet
                  </div>
                )}
              </div>
            </section>
          );
        })}
      </div>
    </form>
  );
}
