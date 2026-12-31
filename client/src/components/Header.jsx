import React, { useState, useRef, useEffect } from 'react';
import Logo from './Logo';
import { Search, Menu, X, ChevronDown, ChevronRight, GraduationCap, Pill, Scale, Building, BookOpen, Sun, Moon } from 'lucide-react';
import { navigationLinks } from '../data/pharmaData';
import { useSiteData } from '../context/SiteDataContext';

export default function Header({ 
  onOpenSearch, 
  activeTab, 
  setActiveTab,
  onOpenStudyMaterial,
  theme = 'light',
  onToggleTheme
}) {
  const { data } = useSiteData();
  const general = data.siteContents?.general || {};
  const headerSocials = {
    ...(general.footerSocials || {}),
    ...(general.headerSocials || {}),
    ...(general.socials || {}),
  };
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [submenuOpen, setSubmenuOpen] = useState(false);
  const dropdownRef = useRef(null);

  const dropdownTimeoutRef = useRef(null);
  const submenuTimeoutRef = useRef(null);

  const handleDropdownEnter = () => {
    if (dropdownTimeoutRef.current) {
      clearTimeout(dropdownTimeoutRef.current);
      dropdownTimeoutRef.current = null;
    }
    setDropdownOpen(true);
  };

  const handleDropdownLeave = () => {
    if (dropdownTimeoutRef.current) {
      clearTimeout(dropdownTimeoutRef.current);
    }
    dropdownTimeoutRef.current = setTimeout(() => {
      setDropdownOpen(false);
      setSubmenuOpen(false);
    }, 280);
  };

  const handleSubmenuEnter = () => {
    if (submenuTimeoutRef.current) {
      clearTimeout(submenuTimeoutRef.current);
      submenuTimeoutRef.current = null;
    }
    if (dropdownTimeoutRef.current) {
      clearTimeout(dropdownTimeoutRef.current);
      dropdownTimeoutRef.current = null;
    }
    setDropdownOpen(true);
    setSubmenuOpen(true);
  };

  const handleSubmenuLeave = () => {
    if (submenuTimeoutRef.current) {
      clearTimeout(submenuTimeoutRef.current);
    }
    submenuTimeoutRef.current = setTimeout(() => {
      setSubmenuOpen(false);
    }, 240);
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        if (dropdownTimeoutRef.current) clearTimeout(dropdownTimeoutRef.current);
        if (submenuTimeoutRef.current) clearTimeout(submenuTimeoutRef.current);
        setDropdownOpen(false);
        setSubmenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      if (dropdownTimeoutRef.current) clearTimeout(dropdownTimeoutRef.current);
      if (submenuTimeoutRef.current) clearTimeout(submenuTimeoutRef.current);
    };
  }, []);

  const handleStudyMaterialClick = (materialId) => {
    if (dropdownTimeoutRef.current) clearTimeout(dropdownTimeoutRef.current);
    if (submenuTimeoutRef.current) clearTimeout(submenuTimeoutRef.current);
    setActiveTab('Study Materials');
    setDropdownOpen(false);
    setSubmenuOpen(false);
    setMobileMenuOpen(false);
    if (onOpenStudyMaterial) {
      onOpenStudyMaterial(materialId);
    }
  };

  return (
    <header className="w-full bg-white dark:bg-slate-900 shadow-xs relative z-50 transition-colors duration-200">
      {/* Top utility row: Logo, Social Icons, Dark/Light Mode, Search */}
      <div className="bg-white dark:bg-slate-900 py-3 border-b border-slate-100 dark:border-slate-800 transition-colors duration-200">
        <div className="max-w-[1140px] mx-auto px-4 flex items-center justify-between">
          <Logo onClick={() => setActiveTab('Home')} />

          <div className="flex items-center gap-1.5 sm:gap-3">
            {/* Social Icons: Facebook, TikTok, YouTube */}
            <div className="hidden sm:flex items-center gap-1 sm:gap-1.5 border-r border-slate-200 dark:border-slate-700 pr-2 sm:pr-3">
              {/* Facebook Icon */}
              <a
                href={headerSocials.facebook || 'https://facebook.com'}
                target="_blank"
                rel="noopener noreferrer"
                className="w-8 h-8 rounded-full flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-white hover:bg-[#1877F2] transition-all"
                title="Follow Nepal Pharma Times on Facebook"
                aria-label="Facebook"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                </svg>
              </a>

              {/* TikTok Icon */}
              <a
                href={headerSocials.tiktok || 'https://tiktok.com'}
                target="_blank"
                rel="noopener noreferrer"
                className="w-8 h-8 rounded-full flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-white hover:bg-black dark:hover:bg-slate-700 transition-all"
                title="Follow Nepal Pharma Times on TikTok"
                aria-label="TikTok"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.27 1.76-.28 1.07.03 2.29.77 3.08.7.77 1.78 1.15 2.82 1.07 1.25-.03 2.4-1.01 2.59-2.26.06-1.45.03-2.9.03-4.35.01-4.52.01-9.04.01-13.56.02-.38.03-.76.03-1.14z"/>
                </svg>
              </a>

              {/* YouTube Icon */}
              <a
                href={headerSocials.youtube || 'https://youtube.com'}
                target="_blank"
                rel="noopener noreferrer"
                className="w-8 h-8 rounded-full flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-white hover:bg-[#FF0000] transition-all"
                title="Subscribe to Nepal Pharma Times on YouTube"
                aria-label="YouTube"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
                </svg>
              </a>
            </div>

            {/* Dark / Light Theme Toggle Button */}
            <button
              type="button"
              className="p-2 text-slate-600 dark:text-amber-300 hover:text-[#16627a] dark:hover:text-amber-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-all"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              id="theme-toggle-btn"
            >
              {theme === 'dark' ? (
                <Sun size={20} className="text-amber-400" />
              ) : (
                <Moon size={20} className="text-slate-600" />
              )}
            </button>

            {/* Search Trigger Button */}
            <button
              type="button"
              className="p-2 text-slate-600 dark:text-slate-300 hover:text-[#16627a] dark:hover:text-[#8be8c4] hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors"
              onClick={onOpenSearch}
              aria-label="Open Search"
              title="Search articles, regulatory updates, syllabus, jobs"
            >
              <Search size={20} strokeWidth={2.2} />
            </button>

            {/* Mobile hamburger toggle */}
            <button
              type="button"
              className="md:hidden p-2 text-slate-700 dark:text-slate-200 hover:text-[#16627a] rounded-md"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Main Teal Navigation Bar */}
      <nav className="bg-[#16627a] w-full" aria-label="Main Navigation">
        <div className="max-w-[1140px] mx-auto px-4">
          <ul className={`${mobileMenuOpen ? 'flex' : 'hidden'} md:flex flex-col md:flex-row items-stretch md:items-center justify-center list-none py-2 md:py-2.5 gap-1 md:gap-5`}>
            {navigationLinks.map((item, index) => {
              const isActive = activeTab === item.name;

              // Study Materials with Dropdown
              if (item.hasDropdown) {
                return (
                  <React.Fragment key={item.id}>
                    <li 
                      className="relative md:py-0"
                      ref={dropdownRef}
                      onMouseEnter={handleDropdownEnter}
                      onMouseLeave={handleDropdownLeave}
                    >
                      <button
                        type="button"
                        className={`inline-flex items-center justify-between md:justify-start w-full md:w-auto gap-1.5 text-sm md:text-[13.5px] font-bold tracking-wide px-3 py-3 md:px-2 md:py-1 rounded-md md:rounded transition-colors hover:bg-white/10 md:hover:bg-transparent ${isActive ? 'text-[#5be0ad]' : 'text-white hover:text-[#8be8c4]'}`}
                        onClick={() => setDropdownOpen(!dropdownOpen)}
                        aria-expanded={dropdownOpen}
                        aria-haspopup="true"
                      >
                        <span>{item.name}</span>
                        <ChevronDown size={14} className={`transition-transform duration-200 ${dropdownOpen ? 'rotate-180' : ''}`} />
                      </button>

                      {/* Dropdown Menu */}
                      <div 
                        className={`md:absolute md:top-full md:left-0 w-full md:w-auto md:min-w-[295px] bg-white dark:bg-slate-900 rounded-md shadow-xl border border-[#bcd5de] dark:border-slate-700 py-1.5 z-50 ${dropdownOpen ? 'block' : 'hidden'} md:before:content-[''] md:before:absolute md:before:-top-4 md:before:left-0 md:before:right-0 md:before:h-5`}
                        onMouseEnter={handleDropdownEnter}
                        onMouseLeave={handleDropdownLeave}
                      >
                        {item.dropdownItems.map((dropItem) => {
                          if (dropItem.hasSubmenu) {
                            return (
                              <div
                                key={dropItem.id}
                                className="relative"
                                onMouseEnter={handleSubmenuEnter}
                                onMouseLeave={handleSubmenuLeave}
                              >
                                <button
                                  type="button"
                                  className="w-full text-left px-4 py-3 md:py-2.5 flex items-center justify-between hover:bg-[#e4eff3] dark:hover:bg-slate-800 transition-colors border-b border-slate-100 dark:border-slate-800"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSubmenuOpen(!submenuOpen);
                                  }}
                                >
                                  <div className="flex items-center gap-2.5">
                                    <BookOpen size={16} className="text-[#16627a] dark:text-[#8be8c4] flex-shrink-0" />
                                    <span className="text-[13.5px] font-bold text-slate-900 dark:text-slate-100">{dropItem.name}</span>
                                  </div>
                                  <ChevronRight size={14} className="text-slate-400" />
                                </button>

                                {/* Nested Submenu for Syllabus: Diploma & Bachelor */}
                                <div 
                                  className={`md:absolute md:bottom-[-6px] md:left-[98%] w-full md:w-auto md:min-w-[280px] bg-white dark:bg-slate-900 rounded-md shadow-2xl border border-[#bcd5de] dark:border-slate-700 py-1.5 z-50 ${submenuOpen ? 'block' : 'hidden'} md:before:content-[''] md:before:absolute md:before:-top-3 md:before:-bottom-3 md:before:-left-5 md:before:w-6`}
                                  onMouseEnter={handleSubmenuEnter}
                                  onMouseLeave={handleSubmenuLeave}
                                >
                                  {dropItem.submenuItems.map((subItem) => (
                                    <button
                                      key={subItem.id}
                                      type="button"
                                      className="w-full text-left px-4 py-3 md:py-2.5 flex items-start gap-2.5 hover:bg-[#e4eff3] dark:hover:bg-slate-800 transition-colors border-b border-slate-100 dark:border-slate-800 last:border-b-0"
                                      onClick={() => handleStudyMaterialClick(subItem.id)}
                                    >
                                      <GraduationCap size={15} className="text-[#16627a] dark:text-[#8be8c4] mt-0.5 flex-shrink-0" />
                                      <div className="flex flex-col">
                                        <div className="text-[13px] font-bold text-slate-900 dark:text-slate-100 leading-snug">{subItem.name}</div>
                                        <div className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug mt-0.5">{subItem.desc}</div>
                                      </div>
                                    </button>
                                  ))}
                                </div>
                              </div>
                            );
                          }

                          // Normal dropdown items
                          const getDropIcon = (id) => {
                            if (id === 'medicine-info') return <Pill size={16} className="text-[#16627a] dark:text-[#8be8c4]" />;
                            if (id === 'jurisprudence') return <Scale size={16} className="text-[#16627a] dark:text-[#8be8c4]" />;
                            if (id === 'colleges') return <Building size={16} className="text-[#16627a] dark:text-[#8be8c4]" />;
                            return <BookOpen size={16} className="text-[#16627a] dark:text-[#8be8c4]" />;
                          };

                          return (
                            <button
                              key={dropItem.id}
                              type="button"
                              className="w-full text-left px-4 py-3 md:py-2.5 flex items-start gap-2.5 hover:bg-[#e4eff3] dark:hover:bg-slate-800 transition-colors border-b border-slate-100 dark:border-slate-800 last:border-b-0"
                              onClick={() => handleStudyMaterialClick(dropItem.id)}
                            >
                              <span className="mt-0.5 flex-shrink-0">{getDropIcon(dropItem.id)}</span>
                              <div className="flex flex-col">
                                <div className="text-[13.5px] font-bold text-slate-900 dark:text-slate-100 leading-snug">{dropItem.name}</div>
                                <div className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug mt-0.5">{dropItem.desc}</div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </li>

                    {index < navigationLinks.length - 1 && (
                      <li className="hidden md:block text-white/30 select-none text-xs" aria-hidden="true">|</li>
                    )}
                  </React.Fragment>
                );
              }

              // Standard Top Nav Links (Home, News & Notice, Job Vacancy, About)
              return (
                <React.Fragment key={item.id}>
                  <li>
                    <button
                      type="button"
                      className={`block w-full text-left md:text-center text-sm md:text-[13.5px] font-bold tracking-wide px-3 py-3 md:px-2 md:py-1 rounded-md md:rounded transition-colors hover:bg-white/10 md:hover:bg-transparent ${
                        isActive 
                          ? 'text-[#5be0ad]' 
                          : 'text-white hover:text-[#8be8c4]'
                      }`}
                      onClick={() => {
                        setActiveTab(item.name);
                        setMobileMenuOpen(false);
                      }}
                      id={`nav-${item.name.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
                    >
                      {item.label || item.name}
                    </button>
                  </li>

                  {index < navigationLinks.length - 1 && (
                    <li className="hidden md:block text-white/30 select-none text-xs" aria-hidden="true">|</li>
                  )}
                </React.Fragment>
              );
            })}
          </ul>
        </div>
      </nav>
    </header>
  );
}
