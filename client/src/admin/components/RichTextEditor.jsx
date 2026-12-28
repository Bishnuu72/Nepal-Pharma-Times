import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Heading2,
  Heading3,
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
  Underline,
  Undo2,
  Unlink,
} from 'lucide-react';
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

export default function RichTextEditor({
  value = '',
  onChange,
  placeholder = 'Write your article here...',
  ariaLabel = 'Blog content editor',
}) {
  const editorRef = useRef(null);
  const savedRangeRef = useRef(null);
  const [active, setActive] = useState(EMPTY_ACTIVE);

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
    </div>
  );
}
