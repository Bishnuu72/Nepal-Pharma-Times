import { useState } from 'react';
import { MessageCircle, Send, UserRound } from 'lucide-react';
import { apiRequest } from '../services/api';

const inputClass =
  'w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-[12.5px] text-slate-800 placeholder:text-slate-400 transition focus:border-[#16627a] focus:outline-none focus:ring-2 focus:ring-[#16627a]/15 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100';

function formatCommentDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export default function BlogComments({
  slug,
  endpoint,
  idPrefix = 'comment',
  comments = [],
  onCommentAdded,
  headerAction = null,
}) {
  const targetEndpoint = endpoint || `/api/blogs/${slug}/comments`;
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting) return;

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedComment = comment.trim();
    if (!trimmedName) {
      setError('Please enter your name.');
      setSuccess('');
      return;
    }
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      setSuccess('');
      return;
    }
    if (trimmedComment.length < 2) {
      setError('Please write a comment before posting.');
      setSuccess('');
      return;
    }

    setSubmitting(true);
    setError('');
    setSuccess('');
    try {
      const res = await apiRequest(targetEndpoint, {
        method: 'POST',
        body: { name: trimmedName, email: trimmedEmail, comment: trimmedComment },
      });
      if (res.data?.comment) {
        onCommentAdded?.(res.data.comment);
      }
      setName('');
      setEmail('');
      setComment('');
      setSuccess('Thanks! Your comment has been posted.');
    } catch (err) {
      setError(err.message || 'Could not post your comment. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="mt-9 border-t border-slate-100 pt-7 dark:border-slate-800" aria-label="Comments">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#e2572b]">
            <MessageCircle size={12} /> Discussion
          </p>
          <h2 className="mt-1 font-serif text-[21px] font-bold text-slate-900 dark:text-white">
            Comments ({comments.length})
          </h2>
        </div>
        <div className="flex flex-wrap items-center justify-end gap-2.5">
          <span
            className={`${headerAction ? 'hidden sm:inline' : ''} text-[11px] font-semibold text-slate-400`}
          >
            Join the conversation
          </span>
          {headerAction}
        </div>
      </div>

      {comments.length > 0 ? (
        <div className="mt-5 space-y-3">
          {comments.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40"
            >
              <div className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#16627a] to-[#0e586c] text-[11px] font-extrabold text-white">
                  {item.name?.trim()?.charAt(0)?.toUpperCase() || 'U'}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                    <p className="text-[12.5px] font-extrabold text-slate-900 dark:text-white">
                      {item.name}
                    </p>
                    <p className="text-[10.5px] font-semibold text-slate-400">
                      {formatCommentDate(item.createdAt)}
                    </p>
                  </div>
                  <p className="mt-1.5 whitespace-pre-line break-words text-[12.5px] leading-relaxed text-slate-600 dark:text-slate-300">
                    {item.comment}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="mt-4 rounded-2xl border border-dashed border-slate-200 px-4 py-5 text-center text-[12px] font-medium text-slate-400 dark:border-slate-700">
          No comments yet. Be the first to share your thoughts on this article.
        </p>
      )}

      <form
        onSubmit={handleSubmit}
        className="mt-6 rounded-2xl border border-slate-200 bg-slate-50/60 p-4 sm:p-5 dark:border-slate-800 dark:bg-slate-800/30"
      >
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#16627a]/10 text-[#16627a] dark:bg-[#16627a]/25 dark:text-[#8bd3e2]">
            <UserRound size={15} />
          </span>
          <div>
            <h3 className="text-[13px] font-extrabold text-slate-900 dark:text-white">Leave a comment</h3>
            <p className="text-[10.5px] font-medium text-slate-400">Your email will not be published.</p>
          </div>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor={`${idPrefix}-name`} className="mb-1.5 block text-[10.5px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Name *
            </label>
            <input
              id={`${idPrefix}-name`}
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your full name"
              maxLength={150}
              required
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor={`${idPrefix}-email`} className="mb-1.5 block text-[10.5px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Email *
            </label>
            <input
              id={`${idPrefix}-email`}
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              maxLength={190}
              required
              className={inputClass}
            />
          </div>
        </div>

        <div className="mt-3">
          <label htmlFor={`${idPrefix}-text`} className="mb-1.5 block text-[10.5px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Comment *
          </label>
          <textarea
            id={`${idPrefix}-text`}
            rows={4}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Share your thoughts, questions, or feedback..."
            maxLength={2000}
            required
            className={`${inputClass} resize-y`}
          />
          <p className="mt-1 text-right text-[10px] font-medium text-slate-400">{comment.length} / 2000</p>
        </div>

        {error && (
          <p role="alert" className="mt-2 text-[11.5px] font-semibold text-red-600 dark:text-red-400">
            {error}
          </p>
        )}
        {success && (
          <p role="status" className="mt-2 text-[11.5px] font-semibold text-emerald-600 dark:text-emerald-400">
            {success}
          </p>
        )}

        <div className="mt-4 flex justify-end">
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 rounded-full bg-[#16627a] px-5 py-2.5 text-[11.5px] font-extrabold text-white shadow-sm shadow-[#16627a]/25 transition hover:bg-[#0e586c] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Send size={13} /> {submitting ? 'Posting...' : 'Post Comment'}
          </button>
        </div>
      </form>
    </section>
  );
}
