import React, { useEffect, useState } from 'react';
import { Plus, Edit2, Trash2, Eye, EyeOff } from 'lucide-react';
import { apiRequest } from '../../services/api';
import ModalForm from '../components/ModalForm';

const emptyTicker = {
  badge: 'DDA Circular',
  badgeColor: 'bg-red-500',
  title: '',
  date: 'Today',
  category: 'DDA Directives',
  fullContent: '',
  displayOrder: 1,
  isActive: true,
};

const tickerColors = [
  { label: 'Red', value: 'bg-red-500' },
  { label: 'Teal', value: 'bg-[#16627a]' },
  { label: 'Olive Green', value: 'bg-[#5d8557]' },
  { label: 'Amber', value: 'bg-amber-600' },
  { label: 'Purple', value: 'bg-purple-600' },
];

export default function TickerManager({ notify, onDataChanged }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyTicker);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await apiRequest('/api/posts/ticker?all=true');
      setItems(res.data || []);
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...emptyTicker, displayOrder: items.length + 1 });
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditingId(item.id);
    setForm({ ...item });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingId) {
        await apiRequest(`/api/posts/ticker/${editingId}`, { method: 'PUT', body: form });
        notify('Ticker notice updated.');
      } else {
        await apiRequest('/api/posts/ticker', { method: 'POST', body: form });
        notify('Ticker notice added.');
      }
      setModalOpen(false);
      await load();
      onDataChanged();
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this ticker notice?')) return;
    try {
      await apiRequest(`/api/posts/ticker/${id}`, { method: 'DELETE' });
      notify('Ticker notice deleted.');
      await load();
      onDataChanged();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const toggleActive = async (item) => {
    try {
      await apiRequest(`/api/posts/ticker/${item.id}`, {
        method: 'PUT',
        body: { ...item, isActive: !item.isActive },
      });
      await load();
      onDataChanged();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const inputCls = 'w-full border border-slate-200 rounded-lg px-3 py-2 text-[12.5px] text-slate-800 focus:outline-none focus:border-[#16627a]';
  const labelCls = 'block text-[11px] font-bold text-slate-600 uppercase tracking-wide mb-1';

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white border border-slate-200 rounded-xl p-4">
        <div>
          <h2 className="text-[16px] font-extrabold text-slate-900">Moving Live Notice Ticker</h2>
          <p className="text-[12px] text-slate-500">
            Manage the scrolling regulatory alerts bar under the hero cards.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 bg-[#16627a] hover:bg-[#135265] text-white text-[12px] font-bold px-4 py-2 rounded-lg"
        >
          <Plus size={15} /> Add Ticker Notice
        </button>
      </div>

      {loading ? (
        <div className="p-8 text-center text-slate-400 text-[13px]">Loading ticker notices...</div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
          {items.map((item) => (
            <div key={item.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1 flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className={`text-[10px] font-extrabold text-white ${item.badgeColor} px-2 py-0.5 rounded`}>
                    {item.badge}
                  </span>
                  <span className="text-[11px] font-semibold text-slate-500">{item.category}</span>
                  <span className="text-[11px] text-slate-400">• {item.date}</span>
                </div>
                <p className="text-[13px] font-bold text-slate-900">{item.title}</p>
              </div>

              <div className="flex items-center gap-1.5 flex-shrink-0">
                <button
                  type="button"
                  onClick={() => toggleActive(item)}
                  className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded ${
                    item.isActive ? 'bg-[#eef5ea] text-[#5d8557]' : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {item.isActive ? <Eye size={12} /> : <EyeOff size={12} />}
                  <span>{item.isActive ? 'Active' : 'Hidden'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => openEdit(item)}
                  className="inline-flex items-center gap-1 text-[11.5px] font-bold text-[#16627a] bg-[#e4eff3] px-3 py-1 rounded"
                >
                  <Edit2 size={12} /> Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(item.id)}
                  className="inline-flex items-center gap-1 text-[11.5px] font-bold text-red-600 bg-red-50 px-2.5 py-1 rounded"
                >
                  <Trash2 size={12} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ModalForm
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Edit Ticker Notice' : 'Add Ticker Notice'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className={labelCls}>Badge Text</label>
              <input
                type="text"
                required
                value={form.badge}
                onChange={(e) => setForm({ ...form, badge: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Badge Color</label>
              <select
                value={form.badgeColor}
                onChange={(e) => setForm({ ...form, badgeColor: e.target.value })}
                className={inputCls}
              >
                {tickerColors.map((c) => (
                  <option key={c.value} value={c.value}>{c.label}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className={labelCls}>Ticker Headline *</label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className={inputCls}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label className={labelCls}>Category</label>
              <input
                type="text"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Date Label</label>
              <input
                type="text"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Order</label>
              <input
                type="number"
                value={form.displayOrder}
                onChange={(e) => setForm({ ...form, displayOrder: Number(e.target.value) })}
                className={inputCls}
              />
            </div>
          </div>

          <div>
            <label className={labelCls}>Full Content (shown when clicked)</label>
            <textarea
              rows={4}
              value={form.fullContent}
              onChange={(e) => setForm({ ...form, fullContent: e.target.value })}
              className={inputCls}
            />
          </div>

          <div className="flex items-center gap-2">
            <input
              id="ticker-active"
              type="checkbox"
              checked={Boolean(form.isActive)}
              onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
              className="accent-[#16627a]"
            />
            <label htmlFor="ticker-active" className="text-[12.5px] font-semibold text-slate-700">
              Active in ticker
            </label>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 text-[12px] font-bold bg-slate-100 text-slate-600 rounded-lg">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="px-5 py-2 text-[12px] font-bold bg-[#16627a] text-white rounded-lg">
              {saving ? 'Saving...' : 'Save Notice'}
            </button>
          </div>
        </form>
      </ModalForm>
    </div>
  );
}

