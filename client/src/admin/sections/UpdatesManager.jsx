import React, { useEffect, useState } from 'react';
import { Plus, Edit2, Trash2 } from 'lucide-react';
import { apiRequest } from '../../services/api';
import ModalForm from '../components/ModalForm';
import ImageUploader from '../components/ImageUploader';

const emptyCard = {
  sectionType: 'dda_npc',
  title: '',
  description: '',
  fullContent: '',
  badge: 'DDA',
  icon: 'file-text',
  hasDot: false,
  image: '/images/news-price-cap.jpg',
  displayOrder: 1,
  isActive: true,
};

export default function UpdatesManager({ notify, onDataChanged }) {
  const [cards, setCards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyCard);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await apiRequest('/api/posts/updates?all=true');
      setCards(res.data || []);
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openCreate = (sectionType = 'dda_npc') => {
    setEditingId(null);
    setForm({
      ...emptyCard,
      sectionType,
      icon: sectionType === 'local_mfg' ? 'megaphone' : 'file-text',
      badge: sectionType === 'local_mfg' ? 'MoHP' : 'DDA',
    });
    setModalOpen(true);
  };

  const openEdit = (card) => {
    setEditingId(card.id);
    setForm({ ...card });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingId) {
        await apiRequest(`/api/posts/updates/${editingId}`, { method: 'PUT', body: form });
        notify('Update card saved.');
      } else {
        await apiRequest('/api/posts/updates', { method: 'POST', body: form });
        notify('Update card created.');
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
    if (!window.confirm('Delete this card?')) return;
    try {
      await apiRequest(`/api/posts/updates/${id}`, { method: 'DELETE' });
      notify('Card deleted.');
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
          <h2 className="text-[16px] font-extrabold text-slate-900">DDA & NPC Updates + Local Mfg. Spotlight</h2>
          <p className="text-[12px] text-slate-500">
            Manage cards displayed in the 3-column Highlights Row on the homepage.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => openCreate('dda_npc')}
            className="inline-flex items-center gap-1.5 bg-[#16627a] text-white text-[12px] font-bold px-3.5 py-2 rounded-lg"
          >
            <Plus size={14} /> Add DDA/NPC Card
          </button>
          <button
            type="button"
            onClick={() => openCreate('local_mfg')}
            className="inline-flex items-center gap-1.5 bg-[#5d8557] text-white text-[12px] font-bold px-3.5 py-2 rounded-lg"
          >
            <Plus size={14} /> Add Mfg. Spotlight
          </button>
        </div>
      </div>

      {loading ? (
        <div className="p-8 text-center text-slate-400 text-[13px]">Loading highlight cards...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {cards.map((card) => (
            <div key={card.id} className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-[10.5px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-[#e4eff3] text-[#16627a]">
                    {card.sectionType === 'dda_npc' ? 'DDA & NPC Updates' : 'Local Mfg. Spotlight'}
                  </span>
                  <span className="text-[10.5px] font-bold text-slate-500">{card.badge}</span>
                </div>
                <h3 className="text-[14px] font-extrabold text-slate-900">{card.title}</h3>
                <p className="text-[12px] text-slate-500 mt-1">{card.description}</p>
              </div>
              <div className="flex justify-end gap-2 mt-4 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => openEdit(card)}
                  className="inline-flex items-center gap-1 text-[11.5px] font-bold text-[#16627a] bg-[#e4eff3] px-3 py-1 rounded"
                >
                  <Edit2 size={12} /> Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(card.id)}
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
        title={editingId ? 'Edit Highlight Card' : 'Add Highlight Card'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label className={labelCls}>Column Group</label>
              <select
                value={form.sectionType}
                onChange={(e) => setForm({ ...form, sectionType: e.target.value })}
                className={inputCls}
              >
                <option value="dda_npc">DDA & NPC Updates</option>
                <option value="local_mfg">Local Mfg. Spotlight</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Badge</label>
              <input
                type="text"
                value={form.badge}
                onChange={(e) => setForm({ ...form, badge: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Icon</label>
              <select
                value={form.icon}
                onChange={(e) => setForm({ ...form, icon: e.target.value })}
                className={inputCls}
              >
                <option value="file-text">Document (File Text)</option>
                <option value="bell">Alert Bell</option>
                <option value="megaphone">Megaphone</option>
                <option value="graduation-cap">Academic / Insights</option>
              </select>
            </div>
          </div>

          <div>
            <label className={labelCls}>Card Title *</label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className={inputCls}
            />
          </div>

          <div>
            <label className={labelCls}>Summary Description</label>
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className={inputCls}
            />
          </div>

          <div>
            <label className={labelCls}>Full Article Content</label>
            <textarea
              rows={4}
              value={form.fullContent}
              onChange={(e) => setForm({ ...form, fullContent: e.target.value })}
              className={inputCls}
            />
          </div>

          <ImageUploader
            label="Post Detail Image"
            value={form.image}
            onChange={(url) => setForm({ ...form, image: url })}
          />

          <div className="flex flex-wrap items-center gap-5">
            <label className="inline-flex items-center gap-2 text-[12px] font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={Boolean(form.hasDot)}
                onChange={(e) => setForm({ ...form, hasDot: e.target.checked })}
                className="accent-[#16627a]"
              />
              Show red notification dot
            </label>
            <label className="inline-flex items-center gap-2 text-[12px] font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={Boolean(form.isActive)}
                onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                className="accent-[#16627a]"
              />
              Active
            </label>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 text-[12px] font-bold bg-slate-100 text-slate-600 rounded-lg">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="px-5 py-2 text-[12px] font-bold bg-[#16627a] text-white rounded-lg">
              {saving ? 'Saving...' : 'Save Card'}
            </button>
          </div>
        </form>
      </ModalForm>
    </div>
  );
}

