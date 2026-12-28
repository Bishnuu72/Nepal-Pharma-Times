import { useState } from 'react';
import { 
  Briefcase, 
  Building, 
  MapPin, 
  DollarSign, 
  Search, 
  GraduationCap, 
  Clock, 
  ArrowRight,
  ShieldCheck 
} from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import JobApplicationModal from '../components/JobApplicationModal';

export default function JobVacancyPage({ onSelectJob }) {
  const { data } = useSiteData();
  const allJobVacancies = data.jobs || [];
  const [selectedDept, setSelectedDept] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [applyJob, setApplyJob] = useState(null);

  const roleCounts = new Map();
  allJobVacancies.forEach((job) => {
    const role = (job.department || '').trim() || 'General';
    roleCounts.set(role, (roleCounts.get(role) || 0) + 1);
  });
  const departments = [
    { value: 'All', label: 'All Roles', count: allJobVacancies.length },
    ...Array.from(roleCounts.keys())
      .sort((a, b) => a.localeCompare(b))
      .map((role) => ({ value: role, label: role, count: roleCounts.get(role) })),
  ];
  const activeDept =
    selectedDept === 'All' || roleCounts.has(selectedDept) ? selectedDept : 'All';
  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredJobs = allJobVacancies.filter((job) => {
    const role = (job.department || '').trim() || 'General';
    const matchesDept = activeDept === 'All' || role === activeDept;
    const matchesSearch =
      !normalizedQuery ||
      [job.title, job.company, role, job.location, job.qualification].some((value) =>
        (value || '').toLowerCase().includes(normalizedQuery)
      );
    return matchesDept && matchesSearch;
  });

  return (
    <div className="pb-10">
      {/* Hero Banner */}
      <div className="bg-gradient-to-r from-[#094454] to-[#16627a] rounded-xl p-6 md:p-8 mb-6 text-white shadow-xs">
        <div className="inline-flex items-center gap-2 bg-white/15 text-white/90 text-[11px] font-bold uppercase tracking-widest px-3 py-1 rounded-full mb-3">
          <Briefcase size={13} />
          <span>Nepal Pharma Career Portal</span>
        </div>
        <h1 className="text-2xl md:text-3xl font-extrabold leading-tight mb-2">Pharmaceutical Career Openings</h1>
        <p className="text-white/80 text-[13px] leading-relaxed max-w-2xl">
          Verified employment vacancies in WHO-GMP manufacturing plants, analytical testing laboratories, 
          regulatory documentation cells, and clinical hospital pharmacies across Nepal.
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col md:flex-row gap-3 mb-6">
        <div className="flex flex-wrap gap-1.5 flex-1">
          {departments.map((dept) => (
            <button
              key={dept.value}
              type="button"
              className={`inline-flex items-center gap-1.5 text-[11.5px] font-bold px-3 py-1.5 rounded-full transition-colors ${
                activeDept === dept.value
                  ? 'bg-[#16627a] text-white shadow-xs'
                  : 'bg-[#e4eff3] text-[#16627a] hover:bg-[#bcd5de]'
              }`}
              onClick={() => setSelectedDept(dept.value)}
            >
              <span>{dept.label}</span>
              <span className={`text-[10px] font-extrabold ${activeDept === dept.value ? 'text-white/80' : 'text-[#16627a]/70'}`}>
                {dept.count}
              </span>
            </button>
          ))}
        </div>

        <div className="relative self-start w-full md:w-[300px] lg:w-[340px] md:flex-shrink-0">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by role (QA/QC), company, city..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full border border-slate-200 bg-white rounded-lg pl-9 pr-3 py-2 text-[12.5px] text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#16627a] focus:ring-1 focus:ring-[#16627a]/20 transition-colors"
          />
        </div>
      </div>

      {/* Job Listings Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filteredJobs.map((job) => (
          <div 
            key={job.id} 
            className="group bg-white rounded-lg border border-slate-200 hover:border-[#bcd5de] hover:shadow-md transition-all p-5 flex flex-col justify-between cursor-pointer"
            onClick={() => onSelectJob(job)}
            role="button"
            tabIndex={0}
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#5d8557] bg-[#eef5ea] px-2 py-0.5 rounded-full">
                  {job.type}
                </span>
                <div className="flex items-center gap-1 text-[11px] text-slate-400 font-medium">
                  <Clock size={11} />
                  <span>Due: {job.deadline}</span>
                </div>
              </div>

              <h2 className="text-[14.5px] font-extrabold text-slate-900 group-hover:text-[#16627a] transition-colors leading-snug mb-1.5">
                {job.title}
              </h2>

              <div className="mb-2">
                <span className="inline-flex max-w-full items-center gap-1 rounded-full bg-[#e4eff3] px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#16627a]">
                  <Briefcase size={10} className="shrink-0" />
                  <span className="break-words">Role: {(job.department || '').trim() || 'General'}</span>
                </span>
              </div>

              <div className="flex items-center gap-1.5 text-[12px] font-semibold text-[#16627a] mb-3">
                <Building size={14} className="flex-shrink-0" />
                <span>{job.company}</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11.5px] text-slate-600 mb-3 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                <div className="flex items-center gap-1.5">
                  <MapPin size={13} className="text-slate-400 flex-shrink-0" />
                  <span className="leading-snug">{job.location}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <DollarSign size={13} className="text-slate-400 flex-shrink-0" />
                  <span className="leading-snug">{job.salary}</span>
                </div>
                <div className="flex items-center gap-1.5 sm:col-span-2">
                  <GraduationCap size={13} className="text-slate-400 flex-shrink-0" />
                  <span className="leading-snug">{job.qualification}</span>
                </div>
                <div className="flex items-center gap-1.5 sm:col-span-2">
                  <ShieldCheck size={13} className="text-slate-400 flex-shrink-0" />
                  <span className="leading-snug">Exp: {job.experience}</span>
                </div>
              </div>

              <p className="text-[12px] text-slate-600 leading-relaxed mb-3 line-clamp-2">
                {job.description}
              </p>

              {job.responsibilities && (
                <div className="mb-4">
                  <div className="text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1.5">Core Responsibilities:</div>
                  <ul className="space-y-1">
                    {job.responsibilities.slice(0, 2).map((r, rIdx) => (
                      <li key={rIdx} className="text-[11.5px] text-slate-600 flex items-start gap-1.5">
                        <span className="text-[#5d8557] font-bold">•</span>
                        <span className="line-clamp-1">{r}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
              <button
                type="button"
                className="bg-[#5d8557] hover:bg-[#4e7249] text-white text-[11.5px] font-bold px-3.5 py-1.5 rounded-md transition-colors shadow-2xs"
                onClick={(e) => {
                  e.stopPropagation();
                  setApplyJob(job);
                }}
              >
                Apply Now
              </button>
              <button
                type="button"
                className="inline-flex items-center gap-1 text-[11.5px] font-bold text-[#16627a] hover:text-[#0e586c] transition-colors"
                onClick={() => onSelectJob(job)}
              >
                <span>View Full Spec</span>
                <ArrowRight size={13} />
              </button>
            </div>
          </div>
        ))}

        {filteredJobs.length === 0 && (
          <div className="col-span-full text-center py-12 text-slate-500">
            <Search size={36} className="mx-auto mb-3 text-slate-300" />
            <p className="text-[14px] font-semibold">
              {allJobVacancies.length === 0 ? 'No job vacancies are open right now' : 'No job vacancies currently match your search'}
            </p>
            {allJobVacancies.length > 0 && (
              <p className="text-[12px] text-slate-400 mt-1">
                {normalizedQuery ? `“${searchQuery.trim()}”` : 'Current filters'} in {activeDept === 'All' ? 'All Roles' : activeDept}
              </p>
            )}
          </div>
        )}
      </div>

      {applyJob && (
        <JobApplicationModal
          key={applyJob.id}
          job={applyJob}
          onClose={() => setApplyJob(null)}
        />
      )}
    </div>
  );
}
