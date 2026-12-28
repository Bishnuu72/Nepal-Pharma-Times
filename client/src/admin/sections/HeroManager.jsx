import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  Clock,
  ImageOff,
  Loader2,
  Newspaper,
  Plus,
  RefreshCw,
  Search,
  X,
} from 'lucide-react';
import { apiRequest, resolveAssetUrl } from '../../services/api';
import { sortNewsLatest } from '../../data/newsCategories';
import { sortByDateDesc } from '../../utils/contentDates';

const MAX_HERO_POSTS = 3;

function candidateKey(type, id) {
  return `${type}:${id}`;
}

function toCandidate(type, post) {
  const id = Number(post?.id);
  if (!id) return null;
  return {
    key: candidateKey(type, id),
    type,
    id,
    title: post.title || 'Untitled post',
    category: post.category || (type === 'blog' ? 'Blog' : 'News & Notice'),
    date: post.date || '',
    excerpt: post.excerpt || '',
    author: type === 'blog' ? post.author || '' : post.authority || post.author || '',
    image: type === 'blog' ? post.coverImage || post.image || '' : post.image || '',
    post,
  };
}

function HeroThumb({ item }) {
  const url = item?.image ? resolveAssetUrl(item.image) : '';
  if (url) {
    return (
      <img
        src={url}
        alt={item.title}
        className="h-full w-full object-cover"
        onError={(event) => {
          event.currentTarget.style.display = 'none';
        }}
      />
    );
  }
  return (
    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#0e586c] to-[#5d8557] text-white/70">
      {item?.type === 'blog' ? <BookOpen size={22} /> : <Newspaper size={22} />}
    </div>
  );
}

export default function HeroManager({ notify, onDataChanged }) {
  const [slots, setSlots] = useState([]);
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [activeType, setActiveType] = useState('all');
  const [initialKeys, setInitialKeys] = useState([]);

  const applyHeroPayload = useCallback((heroPosts, bootstrapData) => {
    const news = sortNewsLatest(bootstrapData?.newsNotices || []);
    const blogs = sortByDateDesc(bootstrapData?.blogs || []);
    const allCandidates = [
      ...news.map((post) => toCandidate('news', post)).filter(Boolean),
      ...blogs.map((post) => toCandidate('blog', post)).filter(Boolean),
    ];
    const byKey = new Map(allCandidates.map((candidate) => [candidate.key, candidate]));
    const resolvedSlots = (Array.isArray(heroPosts) ? heroPosts : [])
      .map((post) => {
        const type = post.sourceType === 'blog' || post.contentType === 'blog' ? 'blog' : 'news';
        const id = Number(post.sourceId ?? post.id);
        return byKey.get(candidateKey(type, id)) || toCandidate(type, post);
      })
      .filter(Boolean)
      .slice(0, MAX_HERO_POSTS);

    setCandidates(allCandidates);
    setSlots(resolvedSlots);
    setInitialKeys(resolvedSlots.map((slot) => slot.key));
  }, []);

  const load = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    try {
      const [heroRes, bootstrapRes] = await Promise.all([
        apiRequest('/api/posts/hero'),
        apiRequest('/api/bootstrap'),
      ]);
      applyHeroPayload(heroRes.data || [], bootstrapRes.data || {});
    } catch (err) {
      notify(err.message || 'Could not load hero selections.', 'error');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    Promise.all([apiRequest('/api/posts/hero'), apiRequest('/api/bootstrap')])
      .then(([heroRes, bootstrapRes]) => {
        if (!cancelled) applyHeroPayload(heroRes.data || [], bootstrapRes.data || {});
      })
      .catch((err) => {
        if (!cancelled) notify(err.message || 'Could not load hero selections.', 'error');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [applyHeroPayload, notify]);

  const selectedKeys = useMemo(() => new Set(slots.map((slot) => slot.key)), [slots]);
  const dirty = useMemo(
    () =>
      slots.length !== initialKeys.length ||
      slots.some((slot, index) => slot.key !== initialKeys[index]),
    [slots, initialKeys]
  );

  const filteredCandidates = useMemo(() => {
    const q = search.trim().toLowerCase();
    return candidates.filter((candidate) => {
      if (activeType !== 'all' && candidate.type !== activeType) return false;
      if (!q) return true;
      return [candidate.title, candidate.category, candidate.author, candidate.excerpt]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(q));
    });
  }, [candidates, activeType, search]);

  const addCandidate = (candidate) => {
    if (selectedKeys.has(candidate.key)) return;
    if (slots.length >= MAX_HERO_POSTS) {
      notify(`You can feature up to ${MAX_HERO_POSTS} posts. Remove one first.`, 'error');
      return;
    }
    setSlots((prev) => [...prev, candidate]);
  };

  const removeSlot = (key) => {
    setSlots((prev) => prev.filter((slot) => slot.key !== key));
  };

  const moveSlot = (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= slots.length) return;
    setSlots((prev) => {
      const next = [...prev];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };

  const handleSave = async () => {
    if (slots.length === 0) {
      notify('Choose at least one post for the hero section.', 'error');
      return;
    }
    setSaving(true);
    try {
      const res = await apiRequest('/api/posts/hero', {
        method: 'PUT',
        body: { items: slots.map((slot) => ({ type: slot.type, id: slot.id })) },
      });
      notify('Hero selection saved.');
      setInitialKeys(slots.map((slot) => slot.key));
      if (Array.isArray(res.data)) {
        const byKey = new Map(candidates.map((candidate) => [candidate.key, candidate]));
        const normalized = res.data
          .map((post) => {
            const type = post.sourceType === 'blog' || post.contentType === 'blog' ? 'blog' : 'news';
            const id = Number(post.sourceId ?? post.id);
            return byKey.get(candidateKey(type, id)) || toCandidate(type, post);
          })
          .filter(Boolean);
        setSlots(normalized);
        setInitialKeys(normalized.map((slot) => slot.key));
      }
      await onDataChanged?.();
    } catch (err) {
      notify(err.message || 'Could not save hero selection.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const newCount = slots.filter((slot) => !initialKeys.includes(slot.key)).length;

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-[16px] font-extrabold text-slate-900">Home Hero Featured Posts</h2>
          <p className="mt-0.5 max-w-2xl text-[12px] leading-relaxed text-slate-500">
            Pick up to 3 stories from existing News &amp; Notices and Blogs. The first slot is the large
            lead story; the other two appear as side cards. If no selection is saved, the newest 2 news
            and newest blog fill the hero automatically.
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => load(true)}
            disabled={loading || refreshing || saving}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-[11.5px] font-bold text-slate-600 transition hover:border-[#16627a] hover:text-[#16627a] disabled:opacity-50"
          >
            <RefreshCw size={13} className={refreshing ? 'animate-spin' : ''} />
            Refresh
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving || loading || !dirty || slots.length === 0}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#16627a] px-4 py-2 text-[12px] font-extrabold text-white transition hover:bg-[#135265] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
            {saving ? 'Saving...' : 'Save Hero Selection'}
          </button>
        </div>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-[13.5px] font-extrabold text-slate-900">Live Hero Order</h3>
            <p className="text-[11.5px] text-slate-500">
              {slots.length} of {MAX_HERO_POSTS} slots filled
              {dirty ? ` · ${newCount > 0 ? `${newCount} unsaved addition${newCount === 1 ? '' : 's'}` : 'unsaved order changes'}` : ' · saved'}
            </p>
          </div>
          {dirty && (
            <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[10.5px] font-bold text-amber-700">
              Unsaved changes
            </span>
          )}
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-2 rounded-xl border border-dashed border-slate-200 py-10 text-[12.5px] font-semibold text-slate-400">
            <Loader2 size={16} className="animate-spin" /> Loading hero selections...
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {Array.from({ length: MAX_HERO_POSTS }).map((_, index) => {
              const slot = slots[index];
              if (!slot) {
                return (
                  <div
                    key={`empty-${index}`}
                    className="flex min-h-[188px] flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-4 text-center"
                  >
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-slate-300 shadow-2xs">
                      <Plus size={16} />
                    </span>
                    <p className="mt-2 text-[11.5px] font-bold text-slate-500">
                      {index === 0 ? 'Main lead story' : `Side card ${index}`}
                    </p>
                    <p className="mt-0.5 text-[10.5px] text-slate-400">Add a post from the library below</p>
                  </div>
                );
              }

              return (
                <div
                  key={slot.key}
                  className="flex min-h-[188px] flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs"
                >
                  <div className="relative h-24 bg-slate-100">
                    <HeroThumb item={slot} />
                    <span className="absolute left-2 top-2 rounded-md bg-[#0b2e36]/85 px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wide text-white backdrop-blur-sm">
                      {index === 0 ? 'Main Lead' : `Side ${index}`}
                    </span>
                    <span
                      className={`absolute right-2 top-2 inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wide text-white ${
                        slot.type === 'blog' ? 'bg-[#5d8557]' : 'bg-[#e2572b]'
                      }`}
                    >
                      {slot.type === 'blog' ? <BookOpen size={10} /> : <Newspaper size={10} />}
                      {slot.type}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-3">
                    <span className="text-[9.5px] font-extrabold uppercase tracking-wide text-[#16627a]">
                      {slot.category}
                    </span>
                    <h4 className="mt-1 text-[12.5px] font-extrabold leading-snug text-slate-900 line-clamp-2">
                      {slot.title}
                    </h4>
                    <p className="mt-1 flex items-center gap-1 text-[10.5px] text-slate-400">
                      <Clock size={10} /> {slot.date || 'Recently published'}
                    </p>

                    <div className="mt-auto flex items-center justify-between gap-2 pt-3">
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => moveSlot(index, -1)}
                          disabled={index === 0}
                          title="Move earlier"
                          className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border border-slate-200 text-slate-500 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-35"
                        >
                          <ArrowLeft size={13} />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveSlot(index, 1)}
                          disabled={index >= slots.length - 1}
                          title="Move later"
                          className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border border-slate-200 text-slate-500 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-35"
                        >
                          <ArrowRight size={13} />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeSlot(slot.key)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-md bg-red-50 px-2.5 py-1.5 text-[10.5px] font-bold text-red-600 transition hover:bg-red-100"
                      >
                        <X size={12} /> Remove
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h3 className="text-[13.5px] font-extrabold text-slate-900">Choose from Published Posts</h3>
            <p className="text-[11.5px] text-slate-500">
              {candidates.length} published posts available · {slots.length}/{MAX_HERO_POSTS} selected
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
              {[
                { id: 'all', label: 'All' },
                { id: 'news', label: 'News & Notice' },
                { id: 'blog', label: 'Blogs' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveType(tab.id)}
                  className={`cursor-pointer rounded-md px-3 py-1.5 text-[11px] font-bold transition ${
                    activeType === tab.id
                      ? 'bg-white text-[#16627a] shadow-2xs'
                      : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <div className="relative min-w-[200px] flex-1">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search posts..."
                className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-[12px] text-slate-800 focus:border-[#16627a] focus:outline-none"
              />
            </div>
          </div>
        </div>

        <div className="mt-4 max-h-[480px] space-y-2 overflow-y-auto pr-1">
          {loading ? (
            <p className="py-8 text-center text-[12.5px] text-slate-400">Loading posts...</p>
          ) : filteredCandidates.length === 0 ? (
            <div className="flex flex-col items-center gap-1.5 rounded-xl border border-dashed border-slate-200 py-9 text-center text-slate-400">
              <ImageOff size={20} />
              <p className="text-[12px] font-semibold">No posts match this filter.</p>
            </div>
          ) : (
            filteredCandidates.map((candidate) => {
              const selected = selectedKeys.has(candidate.key);
              const full = slots.length >= MAX_HERO_POSTS && !selected;
              return (
                <div
                  key={candidate.key}
                  className={`flex items-center gap-3 rounded-xl border p-2.5 transition ${
                    selected
                      ? 'border-[#bcd5de] bg-[#f2f8fa]'
                      : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/60'
                  }`}
                >
                  <div className="h-14 w-20 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                    <HeroThumb item={candidate} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`rounded px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wide ${
                          candidate.type === 'blog'
                            ? 'bg-[#eef5ea] text-[#4f7549]'
                            : 'bg-[#fff1ec] text-[#c24b25]'
                        }`}
                      >
                        {candidate.type === 'blog' ? 'Blog' : 'News'}
                      </span>
                      <span className="text-[10px] font-semibold text-slate-400">{candidate.category}</span>
                      <span className="text-[10px] text-slate-300">·</span>
                      <span className="text-[10px] text-slate-400">{candidate.date || 'No date'}</span>
                    </div>
                    <p className="mt-1 truncate text-[12.5px] font-extrabold text-slate-900">{candidate.title}</p>
                    <p className="truncate text-[10.5px] text-slate-400">{candidate.author || candidate.excerpt}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => addCandidate(candidate)}
                    disabled={selected || full}
                    className={`inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg px-3 py-1.5 text-[11px] font-extrabold transition ${
                      selected
                        ? 'cursor-default bg-[#16627a] text-white'
                        : full
                          ? 'cursor-not-allowed bg-slate-100 text-slate-400'
                          : 'border border-[#bcd5de] bg-white text-[#16627a] hover:bg-[#16627a] hover:text-white'
                    }`}
                  >
                    {selected ? (
                      <>
                        <Check size={12} /> Added
                      </>
                    ) : (
                      <>
                        <Plus size={12} /> {full ? 'Full' : 'Add'}
                      </>
                    )}
                  </button>
                </div>
              );
            })
          )}
        </div>
      </section>
    </div>
  );
}
