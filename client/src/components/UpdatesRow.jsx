import { FileText, Bell, Megaphone, GraduationCap } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import { UPDATE_ARCHIVES } from '../data/updateArchives';

export default function UpdatesRow({ onSelectUpdate, onSelectPaper }) {
  const { data } = useSiteData();
  const ddaNpcUpdates = data.ddaNpcUpdates || [];
  const localMfgSpotlight = data.localMfgSpotlight || [];
  const researchPapersList = data.researchPapersList || [];
  const home = data.siteContents?.home || {};

  return (
    <section className="my-6 w-full" aria-label="Regulatory and Research Highlights">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {/* Column 1: DDA & NPC Updates */}
        <div className="bg-white rounded-lg border border-slate-200/90 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between overflow-hidden">
          <div className="bg-[#16627a] px-4 py-2.5 text-center">
            <h2 className="text-white text-[14px] font-extrabold tracking-wide uppercase">
              {home.updatesCol1Title || 'DDA & NPC Updates'}
            </h2>
          </div>
          <div className="p-4 flex-1 flex flex-col justify-center">
            <div className="grid grid-cols-2 gap-3">
              {ddaNpcUpdates.map((item) => (
                <div 
                  key={item.id} 
                  className="group bg-[#f8fafc] hover:bg-[#e4eff3] border border-slate-200 hover:border-[#bcd5de] rounded-md p-3 flex flex-col items-center text-center cursor-pointer transition-all duration-200 hover:-translate-y-0.5"
                  onClick={() => onSelectUpdate({ ...item, contentType: 'update' })}
                  role="button"
                  tabIndex={0}
                  title={`Click to read ${item.title}`}
                >
                  <div className="text-[#16627a] mb-2 relative group-hover:scale-110 transition-transform">
                    {item.icon === 'file-text' ? (
                      <FileText size={30} strokeWidth={1.8} />
                    ) : (
                      <div className="relative">
                        <Bell size={30} strokeWidth={1.8} />
                        {item.hasDot && (
                          <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-red-500 rounded-full ring-2 ring-white" />
                        )}
                      </div>
                    )}
                  </div>
                  <div className="text-[11.5px] font-bold text-slate-800 leading-snug line-clamp-2">{item.title}</div>
                </div>
              ))}
            </div>
          </div>
          <div className="p-3 bg-slate-50/70 border-t border-slate-100">
            <button 
              type="button" 
              className="w-full bg-[#1a687f] hover:bg-[#135265] text-white text-[11.5px] font-extrabold py-2 px-3 rounded tracking-wider uppercase transition-colors shadow-xs hover:shadow-sm"
              onClick={() => onSelectUpdate(UPDATE_ARCHIVES[0])}
            >
              View All Updates
            </button>
          </div>
        </div>

        {/* Column 2: Local Mfg. Spotlight */}
        <div className="bg-white rounded-lg border border-slate-200/90 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between overflow-hidden">
          <div className="bg-[#16627a] px-4 py-2.5 text-center">
            <h2 className="text-white text-[14px] font-extrabold tracking-wide uppercase">Local Mfg. Spotlight</h2>
          </div>
          <div className="p-4 flex-1 flex flex-col justify-center">
            <div className="grid grid-cols-2 gap-3">
              {localMfgSpotlight.map((item) => (
                <div 
                  key={item.id} 
                  className="group bg-[#f8fafc] hover:bg-[#e4eff3] border border-slate-200 hover:border-[#bcd5de] rounded-md p-3 flex flex-col items-center text-center cursor-pointer transition-all duration-200 hover:-translate-y-0.5"
                  onClick={() => onSelectUpdate({ ...item, contentType: 'update' })}
                  role="button"
                  tabIndex={0}
                  title={`Click to read ${item.title}`}
                >
                  <div className="text-[#16627a] mb-2 relative group-hover:scale-110 transition-transform">
                    {item.icon === 'megaphone' ? (
                      <Megaphone size={30} strokeWidth={1.8} />
                    ) : (
                      <GraduationCap size={32} strokeWidth={1.8} />
                    )}
                  </div>
                  <div className="text-[11.5px] font-bold text-slate-800 leading-snug line-clamp-2">{item.title}</div>
                </div>
              ))}
            </div>
          </div>
          <div className="p-3 bg-slate-50/70 border-t border-slate-100">
            <button 
              type="button" 
              className="w-full bg-[#1a687f] hover:bg-[#135265] text-white text-[11.5px] font-extrabold py-2 px-3 rounded tracking-wider uppercase transition-colors shadow-xs hover:shadow-sm"
              onClick={() => onSelectUpdate(UPDATE_ARCHIVES[1])}
            >
              View All Spotlight
            </button>
          </div>
        </div>

        {/* Column 3: Research Papers */}
        <div className="bg-white rounded-lg border border-slate-200/90 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between overflow-hidden md:col-span-2 lg:col-span-1">
          <div className="bg-[#16627a] px-4 py-2.5 text-center">
            <h2 className="text-white text-[14px] font-extrabold tracking-wide uppercase">Research Papers</h2>
          </div>
          <div className="p-4 flex-1 flex flex-col justify-center">
            <div className="flex flex-col divide-y divide-slate-100">
              {researchPapersList.map((paper) => (
                <div 
                  key={paper.id} 
                  className="py-2.5 px-1 group cursor-pointer"
                  onClick={() => onSelectPaper(paper)}
                  role="button"
                  tabIndex={0}
                >
                  <h3 className="text-[12px] font-bold text-slate-800 group-hover:text-[#16627a] transition-colors leading-snug line-clamp-2">
                    {paper.title}
                  </h3>
                  <span className="text-[10.5px] text-slate-500 font-medium mt-0.5 block">{paper.journal}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="p-3 bg-slate-50/70 border-t border-slate-100">
            <button 
              type="button" 
              className="w-full bg-[#1a687f] hover:bg-[#135265] text-white text-[11.5px] font-extrabold py-2 px-3 rounded tracking-wider uppercase transition-colors shadow-xs hover:shadow-sm"
              onClick={() => onSelectPaper(researchPapersList[0])}
            >
              View All Papers
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
