import { useEffect, useState } from 'react';
import { Save, Globe, Home, FileText, Newspaper, Code } from 'lucide-react';
import { apiRequest } from '../../services/api';
import ImageUploader from '../components/ImageUploader';

const sectionTabs = [
  { key: 'general', label: 'General & Footer', icon: Globe },
  { key: 'home', label: 'Home Page', icon: Home },
  { key: 'pages', label: 'Page Headers', icon: FileText },
  { key: 'postDetail', label: 'Post Detail Page', icon: Newspaper },
];

export default function SiteTextEditor({ notify, onDataChanged }) {
  const [activeKey, setActiveKey] = useState('general');
  const [allContents, setAllContents] = useState({});
  const [formData, setFormData] = useState({});
  const [rawMode, setRawMode] = useState(false);
  const [rawJson, setRawJson] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await apiRequest('/api/site-contents');
      const data = res.data || {};
      setAllContents(data);
      const current = data[activeKey] || {};
      setFormData(current);
      setRawJson(JSON.stringify(current, null, 2));
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const switchTab = (key) => {
    setActiveKey(key);
    const current = allContents[key] || {};
    setFormData(current);
    setRawJson(JSON.stringify(current, null, 2));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      let payload = formData;
      if (rawMode) {
        payload = JSON.parse(rawJson);
      } else if (activeKey === 'general') {
        const mergedSocials = {
          facebook: payload.socials?.facebook || payload.headerSocials?.facebook || payload.footerSocials?.facebook || '',
          tiktok: payload.socials?.tiktok || payload.headerSocials?.tiktok || '',
          youtube: payload.socials?.youtube || payload.headerSocials?.youtube || payload.footerSocials?.youtube || '',
          linkedin: payload.socials?.linkedin || payload.footerSocials?.linkedin || '',
          x: payload.socials?.x || payload.footerSocials?.x || '',
        };
        payload = {
          ...payload,
          socials: mergedSocials,
          headerSocials: {
            facebook: mergedSocials.facebook,
            tiktok: mergedSocials.tiktok,
            youtube: mergedSocials.youtube,
          },
          footerSocials: {
            facebook: mergedSocials.facebook,
            youtube: mergedSocials.youtube,
            linkedin: mergedSocials.linkedin,
            x: mergedSocials.x,
          },
        };
      }
      await apiRequest(`/api/site-contents/${activeKey}`, {
        method: 'PUT',
        body: payload,
      });
      setAllContents({ ...allContents, [activeKey]: payload });
      setFormData(payload);
      setRawJson(JSON.stringify(payload, null, 2));
      notify(`Saved "${activeKey}" site text successfully.`);
      onDataChanged();
    } catch (err) {
      notify(err.message || 'Invalid JSON or save failed.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const setNested = (path, value) => {
    const keys = path.split('.');
    const clone = JSON.parse(JSON.stringify(formData));
    let cur = clone;
    for (let i = 0; i < keys.length - 1; i++) {
      if (!cur[keys[i]] || typeof cur[keys[i]] !== 'object') cur[keys[i]] = {};
      cur = cur[keys[i]];
    }
    cur[keys[keys.length - 1]] = value;
    setFormData(clone);
    setRawJson(JSON.stringify(clone, null, 2));
  };

  const getNested = (path, fallback = '') => {
    return path.split('.').reduce((acc, k) => (acc && acc[k] !== undefined ? acc[k] : undefined), formData) ?? fallback;
  };

  const renderField = (label, path, multiline = false) => (
    <div key={path}>
      <label className="block text-[12px] font-bold text-slate-700 mb-1">{label}</label>
      {multiline ? (
        <textarea
          rows={3}
          value={getNested(path, '')}
          onChange={(e) => setNested(path, e.target.value)}
          className="w-full border border-slate-200 rounded-md px-3 py-2 text-[13px]"
        />
      ) : (
        <input
          type="text"
          value={getNested(path, '')}
          onChange={(e) => setNested(path, e.target.value)}
          className="w-full border border-slate-200 rounded-md px-3 py-2 text-[13px]"
        />
      )}
    </div>
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">Site Text & Global Content</h2>
          <p className="text-[12.5px] text-slate-500">
            Edit general website copy, headings, page headers, and post detail text. About page content and founder profile are managed in the About Page section.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            if (!rawMode) setRawJson(JSON.stringify(formData, null, 2));
            setRawMode(!rawMode);
          }}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-bold border ${
            rawMode
              ? 'bg-slate-900 text-white border-slate-900'
              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
          }`}
        >
          <Code size={14} />
          {rawMode ? 'Form View' : 'Advanced JSON'}
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {sectionTabs.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => switchTab(t.key)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-[12.5px] font-bold border transition-colors ${
                activeKey === t.key
                  ? 'bg-[#16627a] text-white border-[#16627a]'
                  : 'bg-white text-slate-600 border-slate-200 hover:border-[#16627a]'
              }`}
            >
              <Icon size={14} />
              {t.label}
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-slate-500 text-sm">
          Loading site content...
        </div>
      ) : (
        <form onSubmit={handleSave} className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
          {rawMode ? (
            <div>
              <label className="block text-[12px] font-bold text-slate-700 mb-1">
                Raw JSON for "{activeKey}"
              </label>
              <textarea
                rows={18}
                value={rawJson}
                onChange={(e) => setRawJson(e.target.value)}
                className="w-full font-mono text-[12px] border border-slate-200 rounded-md p-3 bg-slate-50"
              />
            </div>
          ) : (
            <>
              {activeKey === 'general' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {renderField('Site Name', 'siteName')}
                    {renderField('Copyright Text', 'copyrightText')}
                  </div>
                  <ImageUploader
                    label="Site Logo"
                    value={getNested('logoUrl', '')}
                    onChange={(url) => setNested('logoUrl', url)}
                  />
                  {renderField('Footer Tagline', 'footerTagline', true)}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {renderField('Footer Address', 'footerAddress')}
                    {renderField('Footer Email', 'footerEmail')}
                    {renderField('Footer Phone', 'footerPhone')}
                  </div>
                  <div className="pt-3 border-t border-slate-100 space-y-2.5">
                    <div>
                      <h4 className="text-[13px] font-extrabold text-slate-800">
                        Social Media Links (Header, Homepage Card & Footer)
                      </h4>
                      <p className="text-[11.5px] text-slate-500">
                        Set your social links once here — they automatically update the Header, Homepage Follow Card, and Footer.
                      </p>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-[12px] font-bold text-slate-700 mb-1">Facebook URL</label>
                        <input
                          type="url"
                          placeholder="https://facebook.com/nepalpharmatimes"
                          value={
                            getNested('socials.facebook') ||
                            getNested('headerSocials.facebook') ||
                            getNested('footerSocials.facebook', '')
                          }
                          onChange={(e) => setNested('socials.facebook', e.target.value)}
                          className="w-full border border-slate-200 rounded-md px-3 py-2 text-[13px]"
                        />
                      </div>
                      <div>
                        <label className="block text-[12px] font-bold text-slate-700 mb-1">TikTok URL</label>
                        <input
                          type="url"
                          placeholder="https://tiktok.com/@nepalpharmatimes"
                          value={
                            getNested('socials.tiktok') ||
                            getNested('headerSocials.tiktok', '')
                          }
                          onChange={(e) => setNested('socials.tiktok', e.target.value)}
                          className="w-full border border-slate-200 rounded-md px-3 py-2 text-[13px]"
                        />
                      </div>
                      <div>
                        <label className="block text-[12px] font-bold text-slate-700 mb-1">YouTube URL</label>
                        <input
                          type="url"
                          placeholder="https://youtube.com/@nepalpharmatimes"
                          value={
                            getNested('socials.youtube') ||
                            getNested('headerSocials.youtube') ||
                            getNested('footerSocials.youtube', '')
                          }
                          onChange={(e) => setNested('socials.youtube', e.target.value)}
                          className="w-full border border-slate-200 rounded-md px-3 py-2 text-[13px]"
                        />
                      </div>
                      <div>
                        <label className="block text-[12px] font-bold text-slate-700 mb-1">LinkedIn URL</label>
                        <input
                          type="url"
                          placeholder="https://linkedin.com/company/nepalpharmatimes"
                          value={
                            getNested('socials.linkedin') ||
                            getNested('footerSocials.linkedin', '')
                          }
                          onChange={(e) => setNested('socials.linkedin', e.target.value)}
                          className="w-full border border-slate-200 rounded-md px-3 py-2 text-[13px]"
                        />
                      </div>
                      <div>
                        <label className="block text-[12px] font-bold text-slate-700 mb-1">X (Twitter) URL</label>
                        <input
                          type="url"
                          placeholder="https://x.com/nepalpharmatimes"
                          value={
                            getNested('socials.x') ||
                            getNested('footerSocials.x', '')
                          }
                          onChange={(e) => setNested('socials.x', e.target.value)}
                          className="w-full border border-slate-200 rounded-md px-3 py-2 text-[13px]"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeKey === 'home' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {renderField('Ticker Label', 'tickerLabel')}
                    {renderField('Services Hub Heading', 'servicesHeading')}
                    {renderField('Updates Col 1 Title', 'updatesCol1Title')}
                    {renderField('Updates Col 1 Button', 'updatesCol1Button')}
                    {renderField('Updates Col 2 Title', 'updatesCol2Title')}
                    {renderField('Updates Col 2 Button', 'updatesCol2Button')}
                    {renderField('Updates Col 3 Title', 'updatesCol3Title')}
                    {renderField('Updates Col 3 Button', 'updatesCol3Button')}
                    {renderField('Research Section Title', 'researchSectionTitle')}
                    {renderField('Career Board Title', 'careerBoardTitle')}
                    {renderField('Career Board Subtitle', 'careerBoardSubtitle')}
                    {renderField('Career Board Button', 'careerBoardButton')}
                  </div>
                  {renderField('DDA Archive Title', 'updatesCol1ArchiveTitle')}
                  {renderField('DDA Archive Description', 'updatesCol1ArchiveDesc', true)}
                  {renderField('Local Mfg Archive Title', 'updatesCol2ArchiveTitle')}
                  {renderField('Local Mfg Archive Description', 'updatesCol2ArchiveDesc', true)}
                </div>
              )}

              {activeKey === 'pages' && (
                <div className="space-y-4">
                  <h4 className="text-[13px] font-extrabold text-slate-800">News & Notice Page</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {renderField('News Badge', 'newsBadge')}
                    {renderField('News Title', 'newsTitle')}
                  </div>
                  {renderField('News Description', 'newsDescription', true)}

                  <h4 className="text-[13px] font-extrabold text-slate-800 pt-2 border-t border-slate-100">
                    Study Materials Page
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {renderField('Study Badge', 'studyBadge')}
                    {renderField('Study Title', 'studyTitle')}
                  </div>
                  {renderField('Study Description', 'studyDescription', true)}

                  <h4 className="text-[13px] font-extrabold text-slate-800 pt-2 border-t border-slate-100">
                    Job Vacancy Page
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {renderField('Jobs Badge', 'jobsBadge')}
                    {renderField('Jobs Title', 'jobsTitle')}
                  </div>
                  {renderField('Jobs Description', 'jobsDescription', true)}

                  <h4 className="text-[13px] font-extrabold text-slate-800 pt-2 border-t border-slate-100">
                    Blog Page
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {renderField('Blog Badge', 'blogBadge')}
                    {renderField('Blog Title', 'blogTitle')}
                  </div>
                  {renderField('Blog Description', 'blogDescription', true)}
                </div>
              )}

              {activeKey === 'postDetail' && (
                <div className="space-y-4">
                  {renderField('Directives Heading', 'directivesHeading')}
                  {renderField('Directives Body', 'directivesBody', true)}
                  {renderField('Callout Title', 'calloutTitle')}
                  {renderField('Callout Body', 'calloutBody', true)}
                  {renderField('Roadmap Heading', 'roadmapHeading')}
                  {renderField('Closing Note', 'closingNote', true)}
                  <div>
                    <label className="block text-[12px] font-bold text-slate-700 mb-1">
                      Trending Tags (comma-separated)
                    </label>
                    <input
                      type="text"
                      value={(getNested('trendingTags', []) || []).join(', ')}
                      onChange={(e) =>
                        setNested(
                          'trendingTags',
                          e.target.value.split(',').map((s) => s.trim()).filter(Boolean)
                        )
                      }
                      className="w-full border border-slate-200 rounded-md px-3 py-2 text-[13px]"
                    />
                  </div>
                </div>
              )}
            </>
          )}

          <div className="flex justify-end pt-3 border-t border-slate-200">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 bg-[#16627a] hover:bg-[#135265] text-white text-[13px] font-bold px-5 py-2 rounded-lg disabled:opacity-60"
            >
              <Save size={15} />
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
