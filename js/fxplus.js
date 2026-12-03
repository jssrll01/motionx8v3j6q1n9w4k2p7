import * as store from './storage.js';
try { store.listProjects().filter(x => x.name === 'Neon Demo').forEach(x => { store.deleteProject(x.id); if (store.lastProjectId() === x.id) localStorage.removeItem('motionx.last'); }); } catch {}

(() => {
  let t = null, sx = 0, sy = 0, fired = false;
  const clear = () => { clearTimeout(t); t = null; };
  document.addEventListener('pointerdown', e => {
    fired = false;
    const c = e.target.closest && e.target.closest('.pcard');
    if (!c || e.target.closest('.pc-more') || e.button > 0) return;
    sx = e.clientX; sy = e.clientY;
    t = setTimeout(() => { const m = c.querySelector('.pc-more'); if (m) { navigator.vibrate && navigator.vibrate(12); m.click(); fired = true; } }, 300);
  }, true);
  document.addEventListener('pointermove', e => { if (t && Math.hypot(e.clientX - sx, e.clientY - sy) > 10) clear(); }, true);
  document.addEventListener('pointerup', () => { clear(); if (fired) setTimeout(() => { fired = false; }, 60); }, true);
  document.addEventListener('pointercancel', clear, true);
  document.addEventListener('scroll', clear, true);
  document.addEventListener('click', e => { if (fired) { fired = false; e.stopPropagation(); e.preventDefault(); } }, true);
})();

(() => {
  let list = null;
  const close = () => { if (list) list.remove(); list = null; };
  const open = (sel, b, sync) => {
    if (list) { close(); return; }
    list = document.createElement('div'); list.className = 'mx-dd-list'; list.setAttribute('role', 'listbox');
    [...sel.options].forEach(o => {
      if (o.hidden) return;
      const it = document.createElement('button'); it.type = 'button';
      it.className = 'mx-dd-item' + (o.selected ? ' on' : ''); it.textContent = o.text; it.disabled = o.disabled;
      it.onclick = () => { sel.value = o.value; sync(); sel.dispatchEvent(new Event('input', { bubbles: true })); sel.dispatchEvent(new Event('change', { bubbles: true })); close(); };
      list.append(it);
    });
    (b.closest('dialog') || document.body).append(list);
    const r = b.getBoundingClientRect(), below = innerHeight - r.bottom, h = Math.min(list.scrollHeight, 260);
    list.style.minWidth = r.width + 'px';
    list.style.left = Math.max(8, Math.min(r.left, innerWidth - list.offsetWidth - 8)) + 'px';
    if (below < h + 12 && r.top > below) { list.style.bottom = (innerHeight - r.top + 6) + 'px'; list.style.maxHeight = Math.min(260, r.top - 12) + 'px'; list.classList.add('up'); }
    else { list.style.top = (r.bottom + 6) + 'px'; list.style.maxHeight = Math.min(260, below - 12) + 'px'; }
    const on = list.querySelector('.on'); if (on) on.scrollIntoView({ block: 'nearest' });
  };
  const enhance = sel => { return;
    if (sel.dataset.mx || sel.multiple || sel.size > 1) return;
    sel.dataset.mx = '1';
    const w = sel.offsetWidth, b = document.createElement('button');
    b.type = 'button'; b.className = 'mx-dd ' + sel.className; if (w) b.style.minWidth = w + 'px';
    const lab = document.createElement('span'); b.append(lab);
    const sync = () => { const o = sel.options[sel.selectedIndex], t = o ? o.text : ''; if (lab.textContent !== t) lab.textContent = t; if (b.disabled !== sel.disabled) b.disabled = sel.disabled; };
    sync(); sel.after(b); sel.classList.add('mx-dd-native');
    sel.addEventListener('change', sync); sel._mxSync = sync;
    b.onclick = () => open(sel, b, sync);
  };
  let q = false;
  new MutationObserver(() => { if (q) return; q = true; requestAnimationFrame(() => { q = false;
    document.querySelectorAll('select:not([data-mx])').forEach(enhance);
    document.querySelectorAll('select[data-mx]').forEach(s => s._mxSync && s._mxSync()); }); })
    .observe(document.body, { childList: true, subtree: true });
  document.querySelectorAll('select').forEach(enhance);
  document.addEventListener('pointerdown', e => { if (list && !list.contains(e.target) && !e.target.closest('.mx-dd')) close(); }, true);
  addEventListener('scroll', e => { if (list && !list.contains(e.target)) close(); }, true);
  addEventListener('resize', close);
  addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
})();

(() => {
  const hh = document.getElementById('homeHead'); if (!hh) return;
  new MutationObserver(() => { hh.classList.remove('mx-swap'); void hh.offsetWidth; hh.classList.add('mx-swap'); })
    .observe(hh, { childList: true, characterData: true, subtree: true });
})();

(() => {
  let list = null;
  const close = () => { if (list) list.remove(); list = null; };
  const find = t => {
    if (!t || !t.closest) return null;
    const s = t.closest('select'); if (s) return s;
    const w = t.closest(':has(> select)');
    if (w && w.querySelectorAll('select').length === 1 && w.getBoundingClientRect().height < 90) return w.querySelector('select');
    return null;
  };
  const open = sel => {
    close();
    list = document.createElement('div'); list.className = 'mx-dd-list';
    [...sel.options].forEach(o => {
      if (o.hidden) return;
      const it = document.createElement('button'); it.type = 'button';
      it.className = 'mx-dd-item' + (o.selected ? ' on' : ''); it.textContent = o.text; it.disabled = o.disabled;
      it.onclick = () => { sel.value = o.value; sel.dispatchEvent(new Event('input', { bubbles: true })); sel.dispatchEvent(new Event('change', { bubbles: true })); close(); };
      list.append(it);
    });
    (sel.closest('dialog') || document.body).append(list);
    const r = sel.getBoundingClientRect(), below = innerHeight - r.bottom, h = Math.min(list.scrollHeight, 280);
    list.style.minWidth = r.width + 'px';
    list.style.left = Math.max(8, Math.min(r.left, innerWidth - list.offsetWidth - 8)) + 'px';
    if (below < h + 12 && r.top > below) { list.style.bottom = (innerHeight - r.top + 6) + 'px'; list.style.maxHeight = Math.min(280, r.top - 12) + 'px'; list.classList.add('up'); }
    else { list.style.top = (r.bottom + 6) + 'px'; list.style.maxHeight = Math.min(280, below - 12) + 'px'; }
    const on = list.querySelector('.on'); if (on) on.scrollIntoView({ block: 'nearest' });
  };
  document.addEventListener('pointerdown', e => {
    if (list && list.contains(e.target)) return;
    const s = find(e.target);
    if (s && !s.disabled && !s.multiple) { e.preventDefault(); e.stopPropagation(); open(s); return; }
    close();
  }, true);
  ['mousedown', 'click'].forEach(t => document.addEventListener(t, e => { if (find(e.target)) e.preventDefault(); }, true));
  addEventListener('scroll', e => { if (list && !list.contains(e.target)) close(); }, true);
  addEventListener('resize', close);
  addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
})();

(() => {
  const show = m => {
    const d = document.createElement('div');
    d.textContent = 'Error: ' + m;
    d.style.cssText = 'position:fixed;left:8px;right:8px;top:8px;z-index:999999;background:#b3261e;color:#fff;padding:10px 12px;border-radius:10px;font:13px/1.35 system-ui;word-break:break-word';
    document.body.append(d); setTimeout(() => d.remove(), 9000);
  };
  addEventListener('error', e => show(e.message || 'unknown'));
  addEventListener('unhandledrejection', e => show((e.reason && e.reason.message) || String(e.reason)));
})();

setTimeout(() => {
  try {
    const els = document.elementsFromPoint(567, 402).slice(0, 6).map(e => e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (e.className && e.className.baseVal === undefined ? '.' + String(e.className).trim().split(/\s+/).join('.') : ''));
    const d = document.createElement('div');
    d.textContent = 'AT SPOT: ' + els.join(' > ');
    d.style.cssText = 'position:fixed;left:8px;right:8px;bottom:90px;z-index:999999;background:#0a7a4b;color:#fff;padding:10px 12px;border-radius:10px;font:13px/1.35 system-ui;word-break:break-word';
    document.body.append(d); setTimeout(() => d.remove(), 25000);
  } catch {}
}, 2500);
