import React, { useState } from 'react';
import { X, CheckCircle, ShieldCheck, Mail, Lock, User, Briefcase } from 'lucide-react';

export default function RegisterModal({ isOpen, onClose }) {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    role: 'Pharmacist',
    organization: '',
    password: '',
    regNumber: ''
  });
  const [isSubmitted, setIsSubmitted] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsSubmitted(true);
    setTimeout(() => {
      setTimeout(() => {
        setIsSubmitted(false);
        onClose();
      }, 1800);
    }, 400);
  };

  const inputBase = "w-full border border-slate-200 rounded-md px-3 py-2 text-[13px] text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#16627a] focus:ring-1 focus:ring-[#16627a]/30 transition-colors";
  const labelBase = "block text-[11.5px] font-bold text-slate-600 uppercase tracking-wide mb-1.5";

  return (
    <div 
      className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn"
      onClick={onClose}
    >
      <div 
        className="bg-white rounded-xl shadow-2xl w-full max-w-[480px] max-h-[90vh] overflow-y-auto relative"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-labelledby="register-title"
      >
        <button 
          type="button" 
          className="absolute top-3 right-3 p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-full transition-colors z-10"
          onClick={onClose}
          aria-label="Close registration dialog"
        >
          <X size={18} />
        </button>

        {isSubmitted ? (
          <div className="flex flex-col items-center justify-center p-10 text-center gap-4">
            <CheckCircle size={56} className="text-[#2ea466]" />
            <h3 className="text-xl font-extrabold text-slate-900">Welcome to Nepal Pharma Times!</h3>
            <p className="text-[13px] text-slate-600 leading-relaxed">
              Your professional account has been registered for <strong>{formData.email}</strong>. 
              Verification link has been sent to your email.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6">
            {/* Header */}
            <div className="mb-5">
              <div className="inline-flex items-center gap-1.5 bg-[#e4eff3] text-[#16627a] text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full mb-2.5">
                <ShieldCheck size={13} />
                <span>Professional Portal</span>
              </div>
              <h2 id="register-title" className="text-[22px] font-extrabold text-slate-900 leading-tight">Join Nepal Pharma Times</h2>
              <p className="text-[12.5px] text-slate-500 mt-1 leading-relaxed">
                Access exclusive regulatory circulars, DDA notifications, research preprints, and pharma career alerts.
              </p>
            </div>

            <div className="flex flex-col gap-3.5">
              <div>
                <label htmlFor="reg-name" className={labelBase}>Full Name</label>
                <div className="relative">
                  <User size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    id="reg-name"
                    type="text"
                    required
                    placeholder="e.g. Dr. Bishnu Yadav"
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    className={`${inputBase} pl-9`}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="reg-email" className={labelBase}>Professional Email</label>
                <div className="relative">
                  <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    id="reg-email"
                    type="email"
                    required
                    placeholder="name@pharmacy.com.np"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className={`${inputBase} pl-9`}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="reg-role" className={labelBase}>Professional Sector / Role</label>
                <div className="relative">
                  <Briefcase size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <select
                    id="reg-role"
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                    className={`${inputBase} pl-9 appearance-none`}
                  >
                    <option value="Pharmacist">Registered Pharmacist (NPC)</option>
                    <option value="QA/QC Chemist">QA / QC Analytical Chemist</option>
                    <option value="Regulatory Officer">Regulatory Affairs Specialist</option>
                    <option value="Manufacturer">Pharma Manufacturer / Plant Executive</option>
                    <option value="Researcher">Academic Researcher / Student</option>
                    <option value="Distributor">Wholesaler / Distributor</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="reg-org" className={labelBase}>Organization / Industry Name</label>
                <input
                  id="reg-org"
                  type="text"
                  placeholder="e.g. Kathmandu Pharma / TU"
                  value={formData.organization}
                  onChange={(e) => setFormData({ ...formData, organization: e.target.value })}
                  className={inputBase}
                />
              </div>

              <div>
                <label htmlFor="reg-pass" className={labelBase}>Create Password</label>
                <div className="relative">
                  <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    id="reg-pass"
                    type="password"
                    required
                    placeholder="At least 8 characters"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className={`${inputBase} pl-9`}
                  />
                </div>
              </div>

              <div className="flex items-start gap-2 mt-1">
                <input type="checkbox" id="terms-agree" required defaultChecked className="mt-0.5 accent-[#16627a]" />
                <label htmlFor="terms-agree" className="text-[11.5px] text-slate-600 leading-relaxed">
                  I agree to the <a href="#terms" className="text-[#16627a] underline hover:text-[#0e586c]">Editorial Terms</a> and DDA privacy standards
                </label>
              </div>
            </div>

            <button 
              type="submit" 
              className="w-full mt-5 bg-[#16627a] hover:bg-[#135265] text-white font-extrabold py-2.5 px-4 rounded-md tracking-wide uppercase text-[13px] transition-colors shadow-md hover:shadow-lg"
            >
              Create My Professional Account
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
