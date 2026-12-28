import React from 'react';
import { Atom, Dna, ArrowRight } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';

export default function ResearchPapersSection({ onSelectPaper }) {
  const { data } = useSiteData();
  const featuredResearch = data.featuredResearch || [];
  const sectionTitle = data.siteContents?.home?.researchSectionTitle || 'Research Papers';
  return (
    <section className="mb-5" id="research" aria-label="Featured Research Papers">
      <h2 className="text-[13px] font-extrabold text-slate-700 uppercase tracking-widest mb-3 border-b-2 border-[#bcd5de] pb-1.5">{sectionTitle}</h2>
      
      <div className="grid grid-cols-1 gap-3">
        {featuredResearch.map((item) => (
          <div
            key={item.id}
            className="group bg-white border border-slate-200 rounded-lg p-4 hover:border-[#bcd5de] hover:shadow-md transition-all cursor-pointer"
            onClick={() => onSelectPaper(item)}
            role="button"
            tabIndex={0}
          >
            <div className="flex items-start gap-3">
              <div className={`flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center ${item.themeColor === 'teal' ? 'bg-[#e4eff3] text-[#16627a]' : 'bg-[#eef5ea] text-[#5d8557]'}`}>
                {item.iconType === 'dna' ? (
                  <Dna size={20} strokeWidth={2.2} />
                ) : (
                  <Atom size={20} strokeWidth={2.2} />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-[12.5px] font-bold text-slate-900 leading-snug group-hover:text-[#16627a] transition-colors line-clamp-2">{item.title}</h3>
                <p className="text-[11px] text-slate-500 mt-1 leading-relaxed line-clamp-2">{item.summary}</p>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-[10.5px] text-[#5d8557] font-semibold">{item.journal}</span>
                  <button
                    type="button"
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-[#16627a] hover:text-[#0e586c] transition-colors"
                    onClick={() => onSelectPaper(item)}
                  >
                    Read More <ArrowRight size={12} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
