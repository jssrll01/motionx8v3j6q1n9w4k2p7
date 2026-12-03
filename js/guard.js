(() => {
  const stop = e => { e.preventDefault(); e.stopPropagation(); return false; };
  const editable = n => { const t = n && (n.nodeType === 1 ? n : n.parentElement); return t && t.closest('input,textarea,[contenteditable="true"]'); };
  addEventListener('contextmenu', stop, true);
  addEventListener('selectstart', e => { if (!editable(e.target)) stop(e); }, true);
  addEventListener('dragstart', e => { if (e.target.tagName === 'IMG') stop(e); }, true);
  addEventListener('keydown', e => {
    const k = (e.key || '').toLowerCase(), m = e.ctrlKey || e.metaKey;
    if (k === 'f12') return stop(e);
    if (m && e.shiftKey && 'ijck'.includes(k)) return stop(e);
    if (m && e.altKey && 'ijc'.includes(k)) return stop(e);
    if (m && k === 'u') return stop(e);
  }, true);
})();
