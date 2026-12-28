import React, { useEffect, useState } from 'react';
import { Trash2, Mail, Building2, Clock } from 'lucide-react';
import { apiRequest } from '../../services/api';

const statusColors = {
  new: 'bg-blue-100 text-blue-800',
  read: 'bg-slate-100 text-slate-700',
  replied: 'bg-emerald-100 text-emerald-800',
  archived: 'bg-amber-100 text-amber-800',
};

export default function InquiriesManager({ notify, onDataChanged }) {
  const [inquiries, setInquiries] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const res = await apiRequest('/api/inquiries');
      setInquiries(res.data || []);
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const updateStatus = async (id, status) => {
    try {
      await apiRequest(`/api/inquiries/${id}`, { method: 'PATCH', body: { status } });
      notify('Inquiry status updated.');
      await load();
      onDataChanged();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this inquiry?')) return;
    try {
      await apiRequest(`/api/inquiries/${id}`, { method: 'DELETE' });
      notify('Inquiry deleted.');
      await load();
      onDataChanged();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const filtered = inquiries.filter((inq) => filter === 'all' || inq.status === filter);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">Editorial Inquiries & Press Submissions</h2>
          <p className="text-[12.5px] text-slate-500">
            Review messages submitted via the About & Contact Secretariat form.
          </p>
        </div>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="border border-slate-200 bg-white rounded-lg px-3 py-1.5 text-[12.5px] font-semibold"
        >
          <option value="all">All ({inquiries.length})</option>
          <option value="new">New</option>
          <option value="read">Read</option>
          <option value="replied">Replied</option>
          <option value="archived">Archived</option>
        </select>
      </div>

      {loading ? (
        <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-slate-500 text-sm">
          Loading inquiries...
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-10 text-center text-slate-500 text-sm">
          No inquiries found.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((inq) => (
            <div key={inq.id} className="bg-white rounded-xl border border-slate-200 p-4 space-y-2">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[14px] font-extrabold text-slate-900">{inq.name}</span>
                    <span
                      className={`text-[10.5px] font-bold uppercase px-2 py-0.5 rounded ${
                        statusColors[inq.status] || 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {inq.status}
                    </span>
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-teal-50 text-[#16627a]">
                      {inq.inquiryType}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-[12px] text-slate-500 mt-1">
                    <span className="inline-flex items-center gap-1">
                      <Mail size={12} /> {inq.email}
                    </span>
                    {inq.organization && (
                      <span className="inline-flex items-center gap-1">
                        <Building2 size={12} /> {inq.organization}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1">
                      <Clock size={12} /> {new Date(inq.createdAt).toLocaleString()}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={inq.status}
                    onChange={(e) => updateStatus(inq.id, e.target.value)}
                    className="border border-slate-200 rounded-md px-2.5 py-1 text-[12px] font-semibold"
                  >
                    <option value="new">New</option>
                    <option value="read">Read</option>
                    <option value="replied">Replied</option>
                    <option value="archived">Archived</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => handleDelete(inq.id)}
                    className="p-1.5 rounded-md border border-slate-200 hover:bg-red-50 text-red-600"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              <p className="text-[13px] text-slate-700 bg-slate-50 p-3 rounded-lg border border-slate-100 whitespace-pre-line">
                {inq.message}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
