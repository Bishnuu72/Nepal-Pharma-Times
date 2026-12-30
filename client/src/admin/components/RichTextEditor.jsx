import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Heading2,
  Heading3,
  ImagePlus,
  Italic,
  Link2,
  List,
  ListOrdered,
  Minus,
  Pilcrow,
  Quote,
  Redo2,
  RemoveFormatting,
  Strikethrough,
  Table2,
  Underline,
  Undo2,
  Unlink,
  X,
} from 'lucide-react';
import ImageUploader from './ImageUploader';
import { escapeHtml, sanitizeHtml } from '../../utils/blogContent';

const EMPTY_ACTIVE = {
  bold: false,
  italic: false,
  underline: false,
  strike: false,
  unordered: false,
  ordered: false,
  alignLeft: true,
  alignCenter: false,
  alignRight: false,
  block: 'p',
};

function ToolButton({ onClick, active = false, title, children }) {
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      aria-pressed={active}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className={`inline-flex h-8 min-w-8 items-center justify-center gap-1 rounded-lg px-2 text-[11px] font-extrabold transition-colors ${
        active
          ? 'bg-[#16627a] text-white shadow-sm'
          : 'text-slate-600 hover:bg-slate-200/80 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-white'
      }`}
    >
      {children}
    </button>
  );
}

function Divider() {
  return <span className="mx-0.5 h-5 w-px shrink-0 bg-slate-200 dark:bg-slate-700" aria-hidden="true" />;
}

const EMPTY_IMAGE_DIALOG = {
  open: false,
  url: '',
  alt: '',
  caption: '',
  error: '',
};

const EMPTY_TABLE_DIALOG = {
  open: false,
  rows: 3,
  cols: 3,
  header: true,
  error: '',
};

const REPLACEABLE_BLOCKS = new Set(['P', 'DIV', 'H2', 'H3', 'H4', 'BLOCKQUOTE']);

const modalInputClass =
  'w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-[12.5px] text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#16627a] focus:ring-4 focus:ring-[#16627a]/10 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100';

function getTopLevelChild(editor, node) {
  let current = node?.nodeType === 1 ? node : node?.parentElement;
  while (current && current !== editor && current.parentElement && current.parentElement !== editor) {
    current = current.parentElement;
  }
  return current && current.parentElement === editor ? current : null;
}

function placeCaretAtStart(node) {
  if (!node) return;
  const selection = window.getSelection();
  if (!selection) return;
  const range = document.createRange();
  range.selectNodeContents(node);
  range.collapse(true);
  selection.removeAllRanges();
  selection.addRange(range);
}

function isSupportedImageUrl(value) {
  return /^(https?:\/\/|\/\/|\/|\.\/|data:image\/(?:png|jpe?g|gif|webp);)/i.test(value);
}

export default function RichTextEditor({
  value = '',
  onChange,
  placeholder = 'Write your article here...',
  ariaLabel = 'Blog content editor',
  allowImageUpload = true,
}) {
  const editorRef = useRef(null);
  const savedRangeRef = useRef(null);
  const [active, setActive] = useState(EMPTY_ACTIVE);
  const [imageDialog, setImageDialog] = useState(EMPTY_IMAGE_DIALOG);
  const [tableDialog, setTableDialog] = useState(EMPTY_TABLE_DIALOG);

  useEffect(() => {
    const el = editorRef.current;
    if (el && value !== el.innerHTML) {
      el.innerHTML = value || '';
    }
  }, [value]);

  useEffect(() => {
    if (typeof document.execCommand === 'function') {
      try {
        document.execCommand('defaultParagraphSeparator', false, 'p');
      } catch {
        // Some browsers do not support defaultParagraphSeparator.
      }
    }
  }, []);

  const updateActive = useCallback(() => {
    const el = editorRef.current;
    if (!el) return;
    const selection = window.getSelection();
    if (!selection || !selection.rangeCount || !el.contains(selection.anchorNode)) return;

    const readState = (command) => {
      try {
        return document.queryCommandState(command);
      } catch {
        return false;
      }
    };

    let block;
    try {
      block = String(document.queryCommandValue('formatBlock') || '')
        .toLowerCase()
        .replace(/[<>]/g, '');
    } catch {
      block = '';
    }

    const next = {
      bold: readState('bold'),
      italic: readState('italic'),
      underline: readState('underline'),
      strike: readState('strikeThrough'),
      unordered: readState('insertUnorderedList'),
      ordered: readState('insertOrderedList'),
      alignLeft: readState('justifyLeft'),
      alignCenter: readState('justifyCenter'),
      alignRight: readState('justifyRight'),
      block,
    };

    setActive((prev) => {
      const keys = Object.keys(next);
      if (keys.every((key) => prev[key] === next[key])) return prev;
      return next;
    });
  }, []);

  useEffect(() => {
    const handleSelectionChange = () => {
      updateActive();
    };
    document.addEventListener('selectionchange', handleSelectionChange);
    return () => document.removeEventListener('selectionchange', handleSelectionChange);
  }, [updateActive]);

  const emitChange = () => {
    const el = editorRef.current;
    if (!el) return;
    const html = el.innerHTML === '<br>' ? '' : el.innerHTML;
    onChange(html);
  };

  const runCommand = (command, commandValue = null) => {
    const el = editorRef.current;
    if (!el) return;
    el.focus();
    if (typeof document.execCommand === 'function') {
      try {
        document.execCommand(command, false, commandValue);
      } catch {
        // Ignore unsupported formatting command.
      }
    }
    emitChange();
    updateActive();
  };

  const applyBlock = (tag) => {
    const target = `<${tag}>`;
    if (tag === 'blockquote' && active.block === 'blockquote') {
      runCommand('formatBlock', '<p>');
      return;
    }
    runCommand('formatBlock', target);
  };

  const saveSelection = () => {
    const el = editorRef.current;
    const selection = window.getSelection();
    savedRangeRef.current = null;
    if (!el || !selection || selection.rangeCount === 0) return;
    if (!el.contains(selection.anchorNode)) return;
    savedRangeRef.current = selection.getRangeAt(0).cloneRange();
  };

  const restoreSelection = () => {
    const selection = window.getSelection();
    if (!savedRangeRef.current || !selection) return;
    selection.removeAllRanges();
    selection.addRange(savedRangeRef.current);
  };

  const handleLink = () => {
    const el = editorRef.current;
    if (!el) return;
    saveSelection();
    const rawUrl = window.prompt('Enter link URL', 'https://');
    if (!rawUrl) return;
    const trimmed = rawUrl.trim();
    if (!trimmed) return;
    const href = /^(https?:|mailto:|tel:|\/|#)/i.test(trimmed) ? trimmed : `https://${trimmed}`;
    restoreSelection();
    el.focus();
    const selection = window.getSelection();
    if (selection && selection.isCollapsed) {
      if (typeof document.execCommand === 'function') {
        document.execCommand('insertHTML', false, `<a href="${escapeHtml(href)}">${escapeHtml(href)}</a>`);
      }
    } else {
      runCommand('createLink', href);
      return;
    }
    emitChange();
    updateActive();
  };

  const insertBlockHtml = (html, { focusFirstCell = false } = {}) => {
    const el = editorRef.current;
    if (!el) return;

    el.focus();
    const selection = window.getSelection();
    const savedRange = savedRangeRef.current;
    if (savedRange && selection && el.contains(savedRange.commonAncestorContainer)) {
      selection.removeAllRanges();
      selection.addRange(savedRange);
    }
    savedRangeRef.current = null;

    let range = selection && selection.rangeCount > 0 ? selection.getRangeAt(0) : null;
    if (!range || !el.contains(range.commonAncestorContainer)) {
      range = document.createRange();
      range.selectNodeContents(el);
      range.collapse(false);
      if (selection) {
        selection.removeAllRanges();
        selection.addRange(range);
      }
    }

    const template = document.createElement('div');
    template.innerHTML = `${html}<p><br></p>`;
    const nodes = Array.from(template.childNodes).map((node) => node.cloneNode(true));
    const trailing = nodes[nodes.length - 1];
    const blocks = nodes.slice(0, -1);

    const buildFragment = () => {
      const fragment = document.createDocumentFragment();
      [...blocks, trailing].forEach((node) => fragment.appendChild(node));
      return fragment;
    };

    const topLevel = getTopLevelChild(el, range.startContainer);
    const isEmptyReplaceable =
      topLevel &&
      REPLACEABLE_BLOCKS.has(topLevel.tagName) &&
      !(topLevel.textContent || '').replace(/\u200b/g, '').trim() &&
      !topLevel.querySelector('img, table, figure, hr, video, audio');

    if (isEmptyReplaceable) {
      topLevel.replaceWith(buildFragment());
    } else if (topLevel) {
      const beforeRange = range.cloneRange();
      beforeRange.selectNodeContents(topLevel);
      beforeRange.setEnd(range.startContainer, range.startOffset);
      const beforeFragment = beforeRange.cloneContents();
      const caretAtStart =
        range.collapsed &&
        !(beforeRange.toString() || '').replace(/\u200b/g, '').trim() &&
        !beforeFragment.querySelector('img, table, figure, hr, video, audio');

      if (caretAtStart) {
        topLevel.before(buildFragment());
      } else {
        topLevel.after(buildFragment());
      }
    } else {
      range.deleteContents();
      range.insertNode(buildFragment());
    }

    const insertedTable = blocks
      .map((node) =>
        node.nodeType === 1
          ? node.tagName === 'TABLE'
            ? node
            : node.querySelector('table')
          : null
      )
      .find(Boolean);
    const focusTarget = focusFirstCell
      ? insertedTable?.querySelector('th, td') || trailing
      : trailing;
    placeCaretAtStart(focusTarget);

    emitChange();
    updateActive();
  };

  const openImageDialog = () => {
    saveSelection();
    setImageDialog({ ...EMPTY_IMAGE_DIALOG, open: true });
  };

  const closeImageDialog = () => {
    setImageDialog(EMPTY_IMAGE_DIALOG);
  };

  const handleInsertImage = () => {
    const url = imageDialog.url.trim();
    if (!url) {
      setImageDialog((prev) => ({ ...prev, error: 'Upload an image or paste an image URL first.' }));
      return;
    }
    if (!isSupportedImageUrl(url)) {
      setImageDialog((prev) => ({
        ...prev,
        error: 'Use an https:// image URL, a /uploads/ path, or upload an image file.',
      }));
      return;
    }
    const alt = imageDialog.alt.trim();
    const caption = imageDialog.caption.trim();
    const html = `<figure><img src="${escapeHtml(url)}" alt="${escapeHtml(alt)}" />${
      caption ? `<figcaption>${escapeHtml(caption)}</figcaption>` : ''
    }</figure>`;
    insertBlockHtml(html);
    setImageDialog(EMPTY_IMAGE_DIALOG);
  };

  const openTableDialog = () => {
    saveSelection();
    setTableDialog({ ...EMPTY_TABLE_DIALOG, open: true });
  };

  const closeTableDialog = () => {
    setTableDialog(EMPTY_TABLE_DIALOG);
  };

  const handleInsertTable = () => {
    const rows = Number(tableDialog.rows);
    const cols = Number(tableDialog.cols);
    if (!Number.isInteger(rows) || rows < 1 || rows > 20 || !Number.isInteger(cols) || cols < 1 || cols > 8) {
      setTableDialog((prev) => ({
        ...prev,
        error: 'Choose between 1 and 20 rows and between 1 and 8 columns.',
      }));
      return;
    }

    const headerRow = tableDialog.header
      ? `<thead><tr>${'<th scope="col"><br></th>'.repeat(cols)}</tr></thead>`
      : '';
    const bodyRowCount = tableDialog.header ? Math.max(rows - 1, 0) : rows;
    const bodyRows = bodyRowCount > 0
      ? `<tbody>${`<tr>${'<td><br></td>'.repeat(cols)}</tr>`.repeat(bodyRowCount)}</tbody>`
      : '';

    insertBlockHtml(`<table>${headerRow}${bodyRows}</table>`, { focusFirstCell: true });
    setTableDialog(EMPTY_TABLE_DIALOG);
  };

  const handlePaste = (event) => {
    const clipboard = event.clipboardData;
    if (!clipboard) return;
    const html = clipboard.getData('text/html');
    const text = clipboard.getData('text/plain');
    if (!html && !text) return;
    event.preventDefault();
    if (html) {
      if (typeof document.execCommand === 'function') {
        document.execCommand('insertHTML', false, sanitizeHtml(html));
      }
    } else if (typeof document.execCommand === 'function') {
      document.execCommand('insertText', false, text);
    }
    emitChange();
  };

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900">
      <div
        role="toolbar"
        aria-label="Text formatting toolbar"
        onMouseDown={(e) => e.preventDefault()}
        className="sticky top-0 z-10 flex flex-wrap items-center gap-1 border-b border-slate-200 bg-slate-50/95 px-2.5 py-2 backdrop-blur dark:border-slate-700 dark:bg-slate-800/95"
      >
        <ToolButton title="Undo" onClick={() => runCommand('undo')}>
          <Undo2 size={15} />
        </ToolButton>
        <ToolButton title="Redo" onClick={() => runCommand('redo')}>
          <Redo2 size={15} />
        </ToolButton>
        <Divider />
        <ToolButton title="Paragraph" active={active.block === 'p' || active.block === 'div' || active.block === ''} onClick={() => applyBlock('p')}>
          <Pilcrow size={15} />
        </ToolButton>
        <ToolButton title="Heading 2" active={active.block === 'h2'} onClick={() => applyBlock('h2')}>
          <Heading2 size={16} />
        </ToolButton>
        <ToolButton title="Heading 3" active={active.block === 'h3'} onClick={() => applyBlock('h3')}>
          <Heading3 size={16} />
        </ToolButton>
        <Divider />
        <ToolButton title="Bold" active={active.bold} onClick={() => runCommand('bold')}>
          <Bold size={15} />
        </ToolButton>
        <ToolButton title="Italic" active={active.italic} onClick={() => runCommand('italic')}>
          <Italic size={15} />
        </ToolButton>
        <ToolButton title="Underline" active={active.underline} onClick={() => runCommand('underline')}>
          <Underline size={15} />
        </ToolButton>
        <ToolButton title="Strikethrough" active={active.strike} onClick={() => runCommand('strikeThrough')}>
          <Strikethrough size={15} />
        </ToolButton>
        <Divider />
        <ToolButton title="Bullet list" active={active.unordered} onClick={() => runCommand('insertUnorderedList')}>
          <List size={15} />
        </ToolButton>
        <ToolButton title="Numbered list" active={active.ordered} onClick={() => runCommand('insertOrderedList')}>
          <ListOrdered size={15} />
        </ToolButton>
        <ToolButton title="Quote" active={active.block === 'blockquote'} onClick={() => applyBlock('blockquote')}>
          <Quote size={15} />
        </ToolButton>
        <Divider />
        <ToolButton title="Align left" active={active.alignLeft} onClick={() => runCommand('justifyLeft')}>
          <AlignLeft size={15} />
        </ToolButton>
        <ToolButton title="Align center" active={active.alignCenter} onClick={() => runCommand('justifyCenter')}>
          <AlignCenter size={15} />
        </ToolButton>
        <ToolButton title="Align right" active={active.alignRight} onClick={() => runCommand('justifyRight')}>
          <AlignRight size={15} />
        </ToolButton>
        <Divider />
        <ToolButton title="Add link" onClick={handleLink}>
          <Link2 size={15} />
        </ToolButton>
        <ToolButton title="Remove link" onClick={() => runCommand('unlink')}>
          <Unlink size={15} />
        </ToolButton>
        <ToolButton title="Divider line" onClick={() => runCommand('insertHorizontalRule')}>
          <Minus size={15} />
        </ToolButton>
        <ToolButton title="Insert image" onClick={openImageDialog}>
          <ImagePlus size={15} />
        </ToolButton>
        <ToolButton title="Insert table" onClick={openTableDialog}>
          <Table2 size={16} />
        </ToolButton>
        <ToolButton title="Clear formatting" onClick={() => runCommand('removeFormat')}>
          <RemoveFormatting size={15} />
        </ToolButton>
      </div>

      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        role="textbox"
        aria-multiline="true"
        aria-label={ariaLabel}
        data-placeholder={placeholder}
        onInput={emitChange}
        onPaste={handlePaste}
        onKeyUp={updateActive}
        onMouseUp={updateActive}
        className="rich-editor-content min-h-[440px] max-h-[68vh] overflow-y-auto px-5 py-5 outline-none sm:min-h-[520px] sm:px-6"
      />

      {imageDialog.open && (
        <div
          className="fixed inset-0 z-[280] flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="rich-text-image-dialog-title"
          onClick={closeImageDialog}
        >
          <div
            className="max-h-[90vh] w-full max-w-[540px] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl dark:border-slate-700 dark:bg-slate-900"
            onClick={(event) => event.stopPropagation()}
            onKeyDown={(event) => {
              if (event.key === 'Escape') {
                event.stopPropagation();
                closeImageDialog();
              }
            }}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3
                  id="rich-text-image-dialog-title"
                  className="flex items-center gap-2 text-[15px] font-extrabold text-slate-900 dark:text-white"
                >
                  <ImagePlus size={17} className="text-[#16627a] dark:text-[#8bd3e2]" />
                  Insert image
                </h3>
                <p className="mt-1 text-[11.5px] leading-relaxed text-slate-500 dark:text-slate-400">
                  {allowImageUpload
                    ? 'Upload an image, choose from the library, or paste an image URL. It will be inserted as a block between paragraphs.'
                    : 'Paste a public image URL. It will be inserted as a block between paragraphs.'}
                </p>
              </div>
              <button
                type="button"
                onClick={closeImageDialog}
                aria-label="Close image dialog"
                className="rounded-full p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              >
                <X size={18} />
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <ImageUploader
                label="Image source"
                value={imageDialog.url}
                onChange={(url) => setImageDialog((prev) => ({ ...prev, url, error: '' }))}
                showLibrary={allowImageUpload}
                showUpload={allowImageUpload}
                placeholder={allowImageUpload ? 'Paste image URL or upload...' : 'Paste a public image URL...'}
                hint={
                  allowImageUpload
                    ? 'JPG, PNG, GIF or WebP. Uploaded images are stored in the media library.'
                    : 'Use a full https:// image URL.'
                }
              />

              <label className="block">
                <span className="mb-1.5 block text-[11.5px] font-bold uppercase tracking-wide text-slate-600 dark:text-slate-300">
                  Alt text
                </span>
                <input
                  type="text"
                  value={imageDialog.alt}
                  onChange={(event) =>
                    setImageDialog((prev) => ({ ...prev, alt: event.target.value, error: '' }))
                  }
                  placeholder="Describe the image for readers and search engines"
                  maxLength={160}
                  className={modalInputClass}
                />
              </label>

              <label className="block">
                <span className="mb-1.5 block text-[11.5px] font-bold uppercase tracking-wide text-slate-600 dark:text-slate-300">
                  Caption <span className="font-medium normal-case text-slate-400">(optional)</span>
                </span>
                <input
                  type="text"
                  value={imageDialog.caption}
                  onChange={(event) =>
                    setImageDialog((prev) => ({ ...prev, caption: event.target.value, error: '' }))
                  }
                  placeholder="Add a short caption below the image"
                  maxLength={300}
                  className={modalInputClass}
                />
              </label>

              {imageDialog.error && (
                <p role="alert" className="text-[11.5px] font-semibold text-red-600 dark:text-red-400">
                  {imageDialog.error}
                </p>
              )}

              <div className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end dark:border-slate-800">
                <button
                  type="button"
                  onClick={closeImageDialog}
                  className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-[12px] font-bold text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleInsertImage}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#16627a] px-4 py-2 text-[12px] font-bold text-white transition hover:bg-[#135265]"
                >
                  <ImagePlus size={14} />
                  Insert image
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {tableDialog.open && (
        <div
          className="fixed inset-0 z-[280] flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="rich-text-table-dialog-title"
          onClick={closeTableDialog}
        >
          <div
            className="max-h-[90vh] w-full max-w-[420px] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl dark:border-slate-700 dark:bg-slate-900"
            onClick={(event) => event.stopPropagation()}
            onKeyDown={(event) => {
              if (event.key === 'Escape') {
                event.stopPropagation();
                closeTableDialog();
              }
            }}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3
                  id="rich-text-table-dialog-title"
                  className="flex items-center gap-2 text-[15px] font-extrabold text-slate-900 dark:text-white"
                >
                  <Table2 size={18} className="text-[#16627a] dark:text-[#8bd3e2]" />
                  Insert table
                </h3>
                <p className="mt-1 text-[11.5px] leading-relaxed text-slate-500 dark:text-slate-400">
                  The table is inserted between paragraphs. Wide tables scroll sideways on mobiles.
                </p>
              </div>
              <button
                type="button"
                onClick={closeTableDialog}
                aria-label="Close table dialog"
                className="rounded-full p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              >
                <X size={18} />
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="mb-1.5 block text-[11.5px] font-bold uppercase tracking-wide text-slate-600 dark:text-slate-300">
                    Rows
                  </span>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    step={1}
                    value={tableDialog.rows}
                    onChange={(event) =>
                      setTableDialog((prev) => ({ ...prev, rows: event.target.value, error: '' }))
                    }
                    className={modalInputClass}
                  />
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-[11.5px] font-bold uppercase tracking-wide text-slate-600 dark:text-slate-300">
                    Columns
                  </span>
                  <input
                    type="number"
                    min={1}
                    max={8}
                    step={1}
                    value={tableDialog.cols}
                    onChange={(event) =>
                      setTableDialog((prev) => ({ ...prev, cols: event.target.value, error: '' }))
                    }
                    className={modalInputClass}
                  />
                </label>
              </div>

              <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 dark:border-slate-700 dark:bg-slate-800/60">
                <input
                  type="checkbox"
                  checked={tableDialog.header}
                  onChange={(event) =>
                    setTableDialog((prev) => ({ ...prev, header: event.target.checked, error: '' }))
                  }
                  className="mt-0.5 h-4 w-4 accent-[#16627a]"
                />
                <span className="text-[12px] leading-relaxed text-slate-600 dark:text-slate-300">
                  <span className="block font-bold text-slate-800 dark:text-slate-100">
                    Use first row as a header
                  </span>
                  Header cells are styled clearly for both desktop and mobile readers.
                </span>
              </label>

              <p className="text-[11px] leading-relaxed text-slate-400 dark:text-slate-500">
                After inserting, you can type directly into each cell. Use paragraphs between tables, images, and text for the best layout.
              </p>

              {tableDialog.error && (
                <p role="alert" className="text-[11.5px] font-semibold text-red-600 dark:text-red-400">
                  {tableDialog.error}
                </p>
              )}

              <div className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end dark:border-slate-800">
                <button
                  type="button"
                  onClick={closeTableDialog}
                  className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-[12px] font-bold text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleInsertTable}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#16627a] px-4 py-2 text-[12px] font-bold text-white transition hover:bg-[#135265]"
                >
                  <Table2 size={15} />
                  Insert table
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
