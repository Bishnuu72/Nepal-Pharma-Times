import React from 'react';
import { Briefcase, MapPin, ArrowRight } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';

export default function CareerBoard({ onSelectJob, onViewAllJobs }) {
  const { data } = useSiteData();
  const careerListings = data.careerListings || [];
  const home = data.siteContents?.home || {};
  return (
    <aside id="jobs" aria-label="Pharmaceutical Career Board" >
      <div className="bg-white rounded-lg border border-slate-200 shadow-xs hover:shadow-md transition-shadow overflow-hidden flex flex-col">
        {/* Olive Green Header Banner */}
        <div className="bg-[#5d8557] px-4 py-3 text-center">
          <h2 className="text-white text-[14px] font-extrabold tracking-widest uppercase">{home.careerBoardTitle || 'Career Board'}</h2>
          <p className="text-[#d4ebc8] text-[11px] font-medium mt-0.5 leading-snug">
            {home.careerBoardSubtitle || 'Pharma jobs & global announcements'}
          </p>
        </div>

        {/* Jobs List */}
        <div className="flex flex-col divide-y divide-slate-100 px-1">
          {careerListings.map((job) => (
            <div
              key={job.id}
              className="group py-3 px-3 cursor-pointer hover:bg-[#f8fafc] transition-colors rounded-md"
              onClick={() => onSelectJob(job)}
              role="button"
              tabIndex={0}
              title={`View ${job.title} at ${job.company}`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <h3 className="text-[12.5px] font-bold text-slate-900 group-hover:text-[#16627a] transition-colors leading-snug line-clamp-2">{job.title}</h3>
                  <div className="flex items-center gap-1 mt-1">
                    <Briefcase size={11} className="text-[#5d8557] flex-shrink-0" />
                    <div className="text-[11px] text-slate-500 font-medium">{job.company}</div>
                  </div>
                  {job.location && (
                    <div className="flex items-center gap-1 mt-0.5">
                      <MapPin size={10} className="text-slate-400 flex-shrink-0" />
                      <span className="text-[10.5px] text-slate-400">{job.location}</span>
                    </div>
                  )}
                </div>
                <ArrowRight size={14} className="text-slate-300 group-hover:text-[#16627a] flex-shrink-0 mt-0.5 transition-colors" />
              </div>
            </div>
          ))}
        </div>

        {/* Footer Action */}
        <div className="p-3 border-t border-slate-100 bg-slate-50/70">
          <button
            type="button"
            className="w-full bg-[#5d8557] hover:bg-[#4e7249] text-white text-[11.5px] font-extrabold py-2 px-3 rounded tracking-wider uppercase transition-colors shadow-xs hover:shadow-sm inline-flex items-center justify-center gap-1.5"
            onClick={onViewAllJobs}
          >
            See All Jobs <ArrowRight size={13} />
          </button>
        </div>
      </div>
    </aside>
  );
}
