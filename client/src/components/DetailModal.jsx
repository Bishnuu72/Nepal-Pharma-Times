import { useState } from 'react';
import { X, Calendar, User, MapPin, Building, Briefcase, Share2, Check, Bookmark, GraduationCap, Clock, Send } from 'lucide-react';
import JobApplicationModal from './JobApplicationModal';

export default function DetailModal({ isOpen, onClose, item }) {
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);
  const [applyOpen, setApplyOpen] = useState(false);

  if (!isOpen || !item) return null;

  const handleShare = () => {
    setCopied(true);
    navigator.clipboard?.writeText(window.location.href);
    setTimeout(() => setCopied(false), 2000);
  };

  const isJob = item.isJob || item.company;

  return (
    <div 
      className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-xl shadow-2xl w-full max-w-[600px] max-h-[90vh] overflow-y-auto relative"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
      >
        <button
          type="button"
          className="absolute top-3 right-3 p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-full transition-colors z-10"
          onClick={onClose}
          aria-label="Close dialog"
        >
          <X size={18} />
        </button>

        {isJob ? (
          /* Job Listing View */
          <div className="p-6">
            <div className="mb-4">
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <span className="inline-block bg-[#eef5ea] text-[#5d8557] text-[11px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full">
                  {item.type || 'Full Time'}
                </span>
                <span className="inline-flex items-center gap-1 bg-[#e4eff3] text-[#16627a] text-[11px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full">
                  <Briefcase size={11} />
                  Role: {(item.department || '').trim() || 'General'}
                </span>
              </div>
              <h2 className="text-xl font-extrabold text-slate-900 leading-tight">{item.title}</h2>
              <div className="flex flex-wrap items-center gap-3 mt-2">
                <span className="flex items-center gap-1.5 text-[12px] text-slate-600">
                  <Building size={14} className="text-[#16627a]" /> {item.company}
                </span>
                <span className="flex items-center gap-1.5 text-[12px] text-slate-600">
                  <MapPin size={14} className="text-[#16627a]" /> {item.location || 'Nepal'}
                </span>
                <span className="flex items-center gap-1.5 text-[12px] text-slate-600">
                  <Briefcase size={14} className="text-[#16627a]" /> Exp: {item.experience || '2+ Years'}
                </span>
              </div>
            </div>

            <div className="space-y-4 text-[13px] text-slate-700 leading-relaxed">
              <div>
                <h4 className="font-extrabold text-slate-900 mb-1.5">Role Overview:</h4>
                <p>{item.description || 'No role description provided.'}</p>
              </div>
              {item.responsibilities?.length > 0 && (
                <div>
                  <h4 className="font-extrabold text-slate-900 mb-1.5">Core Responsibilities:</h4>
                  <ul className="mt-2 space-y-1 list-disc pl-5">
                    {item.responsibilities.map((resp, idx) => (
                      <li key={idx}>{resp}</li>
                    ))}
                  </ul>
                </div>
              )}
              {item.requirements?.length > 0 && (
                <div>
                  <h4 className="font-extrabold text-slate-900 mb-1.5">Requirements:</h4>
                  <ul className="space-y-1 list-disc pl-5">
                    {item.requirements.map((req, idx) => (
                      <li key={idx}>{req}</li>
                    ))}
                  </ul>
                </div>
              )}
              <div className="grid grid-cols-1 gap-2 rounded-lg border border-slate-200 bg-slate-50 p-3 text-[12px] sm:grid-cols-2">
                {item.qualification && (
                  <div className="flex items-start gap-2">
                    <GraduationCap size={14} className="mt-0.5 flex-shrink-0 text-[#16627a]" />
                    <span><strong>Qualification:</strong> {item.qualification}</span>
                  </div>
                )}
                {item.salary && (
                  <div className="flex items-start gap-2">
                    <Briefcase size={14} className="mt-0.5 flex-shrink-0 text-[#16627a]" />
                    <span><strong>Salary:</strong> {item.salary}</span>
                  </div>
                )}
                {item.deadline && (
                  <div className="flex items-start gap-2">
                    <Clock size={14} className="mt-0.5 flex-shrink-0 text-[#16627a]" />
                    <span><strong>Deadline:</strong> {item.deadline}</span>
                  </div>
                )}
                {item.openings && (
                  <div className="flex items-start gap-2">
                    <User size={14} className="mt-0.5 flex-shrink-0 text-[#16627a]" />
                    <span><strong>Openings:</strong> {item.openings}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-100">
              <button
                type="button"
                className="w-full inline-flex items-center justify-center gap-2 bg-[#16627a] hover:bg-[#135265] text-white font-extrabold py-2.5 px-4 rounded-md tracking-wide uppercase text-[13px] transition-colors shadow-md"
                onClick={() => setApplyOpen(true)}
              >
                <Send size={15} />
                Apply For This Position
              </button>
              <p className="mt-2 text-center text-[11px] text-slate-400">
                You will need your name, email, phone number, and CV to apply.
              </p>
            </div>
          </div>
        ) : (
          /* Article / Paper / Update View */
          <div>
            {item.image && (
              <div className="w-full h-44 overflow-hidden rounded-t-xl">
                <img src={item.image} alt={item.title} className="w-full h-full object-cover" />
              </div>
            )}

            <div className="p-6">
              <div className="mb-3">
                {item.category && (
                  <span className="inline-block bg-[#e4eff3] text-[#16627a] text-[11px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full mb-2">
                    {item.category}
                  </span>
                )}
                <h2 className="text-xl font-extrabold text-slate-900 leading-tight">{item.title}</h2>

                <div className="flex flex-wrap items-center gap-3 mt-2">
                  {item.author && (
                    <span className="flex items-center gap-1.5 text-[12px] text-slate-500">
                      <User size={13} className="text-[#16627a]" /> {item.author}
                    </span>
                  )}
                  {item.date && (
                    <span className="flex items-center gap-1.5 text-[12px] text-slate-500">
                      <Calendar size={13} className="text-[#16627a]" /> {item.date}
                    </span>
                  )}
                  {item.doi && (
                    <span className="text-[11px] text-[#5d8557] font-semibold bg-[#eef5ea] px-2 py-0.5 rounded-full">{item.doi}</span>
                  )}
                  <div className="ml-auto flex items-center gap-1.5">
                    <button
                      type="button"
                      className={`p-1.5 rounded-full transition-colors ${saved ? 'text-[#16627a] bg-[#e4eff3]' : 'text-slate-400 hover:text-[#16627a] hover:bg-[#e4eff3]'}`}
                      onClick={() => setSaved(!saved)}
                      title={saved ? 'Remove Bookmark' : 'Bookmark Article'}
                    >
                      <Bookmark size={15} fill={saved ? 'currentColor' : 'none'} />
                    </button>
                    <button
                      type="button"
                      className="p-1.5 text-slate-400 hover:text-[#16627a] hover:bg-[#e4eff3] rounded-full transition-colors"
                      onClick={handleShare}
                      title="Share Link"
                    >
                      {copied ? <Check size={15} className="text-[#2ea466]" /> : <Share2 size={15} />}
                    </button>
                  </div>
                </div>
              </div>

              <div className="space-y-3 text-[13px] text-slate-700 leading-relaxed">
                <p className="font-semibold text-slate-800 border-l-2 border-[#16627a] pl-3 py-0.5 bg-[#f8fafc] rounded-r-md">
                  {item.excerpt || item.summary || item.description}
                </p>
                {item.fullContent ? (
                  <p>{item.fullContent}</p>
                ) : item.content ? (
                  <p>{item.content}</p>
                ) : (
                  <p>
                    The Department of Drug Administration (DDA) together with the Ministry of Health and Population continues to enforce strict safety, bio-availability, and pricing standards across all domestic formulations and imported finished pharmaceuticals to protect public health.
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {applyOpen && (
        <JobApplicationModal
          key={item.id}
          job={item}
          onClose={() => setApplyOpen(false)}
        />
      )}
    </div>
  );
}
