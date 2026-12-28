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
    label: 'Jurisprudence',
    sub: 'Acts & DDA Codes',
    icon: Scale,
  },
  colleges: {
    label: 'Pharmacy Colleges',
    sub: 'Accredited Institutes',
    icon: Building2,
  },
};

export default function HomeStudyPanel({ onOpenStudyMaterial }) {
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
      className="overflow-hidden rounded-[24px] border border-slate-200/80 bg-white shadow-[0_22px_55px_-46px_rgba(9,68,84,0.5)] dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="flex items-center justify-between gap-2 border-b border-slate-100 px-4 py-4 dark:border-slate-800">
        <div>
          <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#5d8557] dark:text-[#9fe0b0]">
            Academic Library
          </p>
          <h2 className="mt-0.5 text-[17px] font-black tracking-tight text-slate-900 dark:text-white">
            Study Materials
          </h2>
        </div>
        <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#eef5ea] text-[#5d8557] dark:bg-[#5d8557]/25 dark:text-[#9fe0b0]">
          <BookOpen size={17} />
        </span>
      </div>

      <div className="space-y-1.5 p-2.5">
        {materials.map((material) => {
          const Icon = material.icon;
          const downloadCount = material.downloads?.length || 0;
          return (
            <button
              key={material.slug}
              type="button"
              onClick={() => onOpenStudyMaterial?.(material.slug)}
              className="group flex w-full cursor-pointer items-center gap-3 rounded-xl px-2.5 py-2 text-left transition hover:bg-[#f4f8f1] dark:hover:bg-slate-800/70"
            >
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#eef5ea] text-[#5d8557] transition group-hover:bg-[#5d8557] group-hover:text-white dark:bg-[#5d8557]/20 dark:text-[#9fe0b0] dark:group-hover:bg-[#5d8557] dark:group-hover:text-white">
                <Icon size={17} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[12.5px] font-extrabold text-slate-900 transition-colors group-hover:text-[#16627a] dark:text-slate-100 dark:group-hover:text-[#8be8c4]">
                  {material.label}
                </span>
                <span className="mt-0.5 flex items-center gap-1.5 text-[10.5px] font-medium text-slate-500 dark:text-slate-400">
                  <span className="truncate">{material.sub}</span>
                  <span className="inline-flex items-center gap-0.5 rounded bg-slate-100 px-1.5 py-0.5 text-[9px] font-bold text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                    <Download size={9} /> {downloadCount || 1}
                  </span>
                </span>
              </span>
              <ArrowRight size={14} className="shrink-0 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-[#5d8557] dark:text-slate-600 dark:group-hover:text-[#9fe0b0]" />
            </button>
          );
        })}
      </div>

      <div className="border-t border-slate-100 p-3 dark:border-slate-800">
        <button
          type="button"
          onClick={() => onOpenStudyMaterial?.(materials[0]?.slug || 'syllabus-diploma')}
          className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#f1f7ee] px-3 py-2 text-[11.5px] font-extrabold text-[#4f7549] transition hover:bg-[#5d8557] hover:text-white dark:bg-[#5d8557]/20 dark:text-[#9fe0b0] dark:hover:bg-[#5d8557] dark:hover:text-white"
        >
          <FileText size={13} /> Open study library <ArrowRight size={13} />
        </button>
      </div>
    </section>
  );
}
