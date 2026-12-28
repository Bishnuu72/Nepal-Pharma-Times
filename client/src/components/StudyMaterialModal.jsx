import React, { useState } from 'react';
import { X, BookOpen, Download, Building, Scale, Pill, GraduationCap, CheckCircle2 } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';

export default function StudyMaterialModal({ isOpen, onClose, initialTab = 'syllabus-diploma' }) {
  const { data } = useSiteData();
  const studyMaterialsContent = data.studyMaterialsContent || {};
  const [activeTab, setActiveTab] = useState(initialTab);
  const [downloadSuccess, setDownloadSuccess] = useState('');
  const [collegeSearch, setCollegeSearch] = useState('');

  React.useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);

  if (!isOpen) return null;

  const tabsConfig = [
    { id: 'syllabus-diploma', label: 'Diploma Syllabus', icon: GraduationCap },
    { id: 'syllabus-bachelor', label: 'Bachelor (B.Pharm)', icon: GraduationCap },
    { id: 'medicine-info', label: 'Medicine Informations', icon: Pill },
    { id: 'jurisprudence', label: 'Jurisprudence (Acts)', icon: Scale },
    { id: 'colleges', label: 'Pharmacy Colleges', icon: Building }
  ];

  const currentContent = studyMaterialsContent[activeTab] || studyMaterialsContent['syllabus-diploma'];

  const handleDownload = (fileTitle) => {
    setDownloadSuccess(fileTitle);
    setTimeout(() => setDownloadSuccess(''), 2500);
  };

  return (
    <div 
      className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <div 
        className="bg-white rounded-xl shadow-2xl w-full max-w-[760px] max-h-[90vh] overflow-hidden flex flex-col relative"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-labelledby="study-modal-title"
      >
        {/* Top Header Bar */}
        <div className="p-5 border-b border-slate-200 flex items-start justify-between gap-4 bg-slate-50">
          <div>
            <span className="inline-block bg-[#eef5ea] text-[#5d8557] text-[10.5px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full mb-1.5">
              {currentContent.badge}
            </span>
            <h2 id="study-modal-title" className="text-xl font-extrabold text-slate-900 leading-tight">
              {currentContent.title}
            </h2>
            <p className="text-[12px] text-slate-500 mt-0.5 font-medium">
              {currentContent.subtitle}
            </p>
          </div>
          <button 
            type="button" 
            className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-200 rounded-full transition-colors"
            onClick={onClose}
            aria-label="Close study materials window"
          >
            <X size={18} />
          </button>
        </div>

        {/* Tab Navigation Row */}
        <div className="flex border-b border-slate-200 overflow-x-auto bg-white px-2">
          {tabsConfig.map((t) => {
            const Icon = t.icon;
            const isSelected = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                className={`flex items-center gap-2 px-3.5 py-2.5 text-[12px] font-bold border-b-2 whitespace-nowrap transition-colors ${
                  isSelected
                    ? 'border-[#16627a] text-[#16627a]'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
                onClick={() => {
                  setActiveTab(t.id);
                  setCollegeSearch('');
                }}
              >
                <Icon size={15} />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {downloadSuccess && (
            <div className="flex items-center gap-2 bg-[#eef5ea] border border-[#5d8557]/30 text-[#5d8557] px-3.5 py-2.5 rounded-lg text-[12.5px] font-semibold">
              <CheckCircle2 size={16} />
              <span>Downloading official resource: <strong>{downloadSuccess}</strong></span>
            </div>
          )}

          {/* Overview Callout */}
          <div className="flex items-start gap-3 bg-[#e4eff3]/60 border border-[#bcd5de]/50 p-4 rounded-lg">
            <BookOpen size={18} className="text-[#16627a] flex-shrink-0 mt-0.5" />
            <p className="text-[12.5px] text-slate-700 leading-relaxed">{currentContent.overview}</p>
          </div>

          {/* If colleges tab, provide live filter */}
          {activeTab === 'colleges' && (
            <div>
              <input
                type="text"
                placeholder="Search college name, university (TU, KU, PoU), or city..."
                value={collegeSearch}
                onChange={(e) => setCollegeSearch(e.target.value)}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-[12.5px] text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#16627a]"
              />
            </div>
          )}

          {/* Sections Breakdown */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {currentContent.sections.map((section, sIndex) => {
              const filteredItems = activeTab === 'colleges' && collegeSearch.trim()
                ? section.items.filter((item) =>
                    item.toLowerCase().includes(collegeSearch.toLowerCase())
                  )
                : section.items;

              if (activeTab === 'colleges' && collegeSearch.trim() && filteredItems.length === 0) {
                return null;
              }

              return (
                <div key={sIndex} className="bg-slate-50 border border-slate-200/80 rounded-lg p-3.5">
                  <h3 className="text-[12.5px] font-extrabold text-slate-900 mb-2 pb-1 border-b border-slate-200">
                    {section.heading}
                  </h3>
                  <ul className="space-y-1.5">
                    {filteredItems.map((item, iIndex) => (
                      <li key={iIndex} className="flex items-start gap-2 text-[11.5px] text-slate-600 leading-snug">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#5d8557] mt-1.5 flex-shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>

          {/* Downloads / Official Syllabus Guides */}
          {currentContent.downloads && currentContent.downloads.length > 0 && (
            <div className="pt-2">
              <h4 className="text-[12.5px] font-extrabold text-slate-800 uppercase tracking-wider mb-2.5">
                Official Documents & Syllabi
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {currentContent.downloads.map((doc, dIdx) => (
                  <div key={dIdx} className="border border-slate-200 rounded-lg p-3 flex items-center justify-between gap-3 bg-white">
                    <div className="min-w-0 flex-1">
                      <div className="text-[12px] font-bold text-slate-900 truncate">{doc.title}</div>
                      <div className="text-[10.5px] text-slate-500 mt-0.5">{doc.size} • Verified PDF</div>
                    </div>
                    <button
                      type="button"
                      className="inline-flex items-center gap-1 bg-[#16627a] hover:bg-[#135265] text-white text-[11px] font-bold px-2.5 py-1 rounded transition-colors flex-shrink-0"
                      onClick={() => handleDownload(doc.title)}
                      title={`Download ${doc.title}`}
                    >
                      <Download size={13} />
                      <span>PDF</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
