import { useMemo } from 'react';
import {
  ArrowRight,
  BookOpen,
  Building2,
  Download,
  FileText,
  GraduationCap,
  Pill,
  Scale,
} from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import { normalizeStudyMaterial } from '../utils/studyMaterials';

const STUDY_TABS = {
  'syllabus-diploma': {
    label: 'Diploma Syllabus',
    sub: 'CTEVT 3-Year',
    icon: GraduationCap,
  },
  'syllabus-bachelor': {
    label: 'Bachelor (B.Pharm)',
    sub: '4-Year University',
    icon: BookOpen,
  },
  'medicine-info': {
    label: 'Medicine Informations',
    sub: 'Formulary & Drugs',
    icon: Pill,
  },
  jurisprudence: {
    label: 'Jurisprudence (Acts)',
    sub: 'Laws & DDA Codes',
    icon: Scale,
  },
  colleges: {
    label: 'Pharmacy Colleges',
    sub: 'Accredited Institutes',
    icon: Building2,
  },
};

export default function HomeStudyPanel({ onOpenStudyMaterial, onViewAll }) {
  const { data } = useSiteData();

  const materials = useMemo(() => {
    const content = data.studyMaterialsContent || {};
    const source =
      Array.isArray(data.studyMaterialsList) && data.studyMaterialsList.length > 0
        ? data.studyMaterialsList
        : Object.values(content);

    const seen = new Set();
    const list = [];
    for (const raw of source) {
      const slug = String(raw?.slug || '').trim();
      if (!slug || seen.has(slug)) continue;
      const merged = normalizeStudyMaterial({ ...(content[slug] || {}), ...(raw || {}), slug });
      if (!merged) continue;
      seen.add(slug);
      const meta = STUDY_TABS[slug] || { label: merged.tabLabel || 'Study Section', sub: 'Academic Resource', icon: BookOpen };
      list.push({ ...merged, icon: meta.icon, label: merged.tabLabel || meta.label, sub: merged.tabSub || meta.sub });
    }
    return list.slice(0, 5);
  }, [data.studyMaterialsContent, data.studyMaterialsList]);

  if (materials.length === 0) return null;

  return (
    <section
      aria-label="Study materials"
      className="overflow-hidden rounded-[24px] border border-[#bcd5de]/80 bg-white shadow-[0_26px_60px_-42px_rgba(9,68,84,0.55)] dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="flex items-center justify-between gap-3 border-b border-[#dbeaf0] px-5 py-4 dark:border-slate-800">
        <div>
          <p className="text-[10px] font-extrabold uppercase tracking-[0.22em] text-[#16627a] dark:text-[#8be8c4]">
            Academic Library
          </p>
          <h2 className="mt-1 text-[19px] font-black tracking-tight text-slate-900 dark:text-white">
            Study Materials
          </h2>
        </div>
        <span className="inline-flex h-10 w-10 items-center justify-center rounded-[13px] bg-[#e4eff3] text-[#16627a] dark:bg-[#16627a]/25 dark:text-[#8be8c4]">
          <BookOpen size={19} />
        </span>
      </div>

      <div className="space-y-2 p-3">
        {materials.map((material) => {
          const Icon = material.icon;
          const downloadCount = material.downloads?.length || 0;
          return (
            <button
              key={material.slug}
              type="button"
              onClick={() => onOpenStudyMaterial?.(material.slug)}
              className="group flex w-full cursor-pointer items-center gap-3 rounded-2xl px-2.5 py-2.5 text-left transition hover:bg-[#f2f8fb] dark:hover:bg-slate-800/70"
            >
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[13px] bg-[#e4eff3] text-[#16627a] transition group-hover:bg-[#16627a] group-hover:text-white dark:bg-[#16627a]/20 dark:text-[#8be8c4] dark:group-hover:bg-[#16627a] dark:group-hover:text-white">
                <Icon size={18} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13.5px] font-extrabold text-slate-900 transition-colors group-hover:text-[#16627a] dark:text-slate-100 dark:group-hover:text-[#8be8c4]">
                  {material.label}
                </span>
                <span className="mt-1 flex items-center gap-2 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  <span className="truncate">{material.sub}</span>
                  {downloadCount > 0 && (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-[#e8f2f6] px-2 py-0.5 text-[9.5px] font-bold text-[#16627a] dark:bg-[#16627a]/25 dark:text-[#8be8c4]">
                      <Download size={10} /> {downloadCount}
                    </span>
                  )}
                </span>
              </span>
              <ArrowRight size={15} className="shrink-0 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-[#16627a] dark:text-slate-600 dark:group-hover:text-[#8be8c4]" />
            </button>
          );
        })}
      </div>

      <div className="border-t border-[#dbeaf0] p-3 dark:border-slate-800">
        <button
          type="button"
          onClick={onViewAll || (() => onOpenStudyMaterial?.(materials[0]?.slug || 'syllabus-diploma'))}
          className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#e4eff3] px-3 py-2.5 text-[12px] font-extrabold text-[#16627a] transition hover:bg-[#16627a] hover:text-white hover:shadow-[0_10px_20px_-12px_rgba(22,98,122,0.8)] dark:bg-[#16627a]/20 dark:text-[#8be8c4] dark:hover:bg-[#16627a] dark:hover:text-white"
        >
          <FileText size={14} /> Open study library <ArrowRight size={14} />
        </button>
      </div>
    </section>
  );
}
