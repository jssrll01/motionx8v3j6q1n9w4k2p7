const KEY = 'motionx.installX';
let deferred = null;
let bar = null;
let pill = null;
let timer = 0;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

function installed() {
  return matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
}
function dismissed() {
  try { return localStorage.getItem(KEY) === '1'; } catch (e) { return false; }
}
function addStyle() {
  const s = document.createElement('style');
  s.textContent = [
    '#mxNet{position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 8px);transform:translateX(-50%);z-index:9999;padding:10px 16px;min-height:44px;box-sizing:border-box;display:flex;align-items:center;border-radius:22px;background:#232638;color:#f2f3f8;font:600 13px/1 inherit;box-shadow:0 4px 18px rgba(0,0,0,.45);pointer-events:none;opacity:0;visibility:hidden}',
    '#mxNet.on{opacity:1;visibility:visible}',
    '#mxNet.off{background:#7a2e3b}',
    '#mxNet.ok{background:#1f6b4a}',
    '#mxInstall{position:fixed;left:12px;right:12px;bottom:calc(env(safe-area-inset-bottom,0px) + 84px);z-index:9998;display:flex;align-items:center;gap:8px;padding:8px 8px 8px 16px;border-radius:16px;background:#232638;color:#f2f3f8;box-shadow:0 6px 24px rgba(0,0,0,.5)}',
    '#mxInstall[hidden]{display:none}',
    '#mxInstall span{flex:1;font:600 14px/1.3 inherit}',
    '#mxInstall button{min-width:44px;min-height:44px;border:0;border-radius:12px;font:600 14px/1 inherit;cursor:pointer}',
    '#mxInstall .go{padding:0 16px;background:#6c7cff;color:#fff}',
    '#mxInstall .x{background:transparent;color:#f2f3f8;font-size:20px}'
  ].join('');
  if (!reduce) s.textContent += '#mxNet{transition:opacity .2s,visibility .2s}';
  document.head.appendChild(s);
}
function buildPill() {
  pill = document.createElement('div');
  pill.id = 'mxNet';
  pill.setAttribute('role', 'status');
  pill.setAttribute('aria-live', 'polite');
  pill.setAttribute('data-testid', 'net-status');
  document.body.appendChild(pill);
}
function showPill(text, cls, ms) {
  clearTimeout(timer);
  pill.textContent = text;
  pill.className = 'on ' + cls;
  if (ms) timer = setTimeout(() => { pill.className = ''; }, ms);
}
function onOffline() { showPill('Offline. Changes save on this device.', 'off', 0); }
function onOnline() { showPill('Back online', 'ok', 2500); }
function hideBar() { if (bar) bar.hidden = true; }
function buildBar() {
  bar = document.createElement('div');
  bar.id = 'mxInstall';
  bar.hidden = true;
  bar.setAttribute('data-testid', 'install-bar');
  const t = document.createElement('span');
  t.textContent = 'Install MOTIONX for full-screen editing';
  const go = document.createElement('button');
  go.className = 'go';
  go.type = 'button';
  go.textContent = 'Install';
  go.setAttribute('data-testid', 'install-go');
  const x = document.createElement('button');
  x.className = 'x';
  x.type = 'button';
  x.textContent = '\u00d7';
  x.setAttribute('aria-label', 'Dismiss');
  x.setAttribute('data-testid', 'install-x');
  go.onclick = async () => {
    if (!deferred) return hideBar();
    const d = deferred;
    deferred = null;
    hideBar();
    try { await d.prompt(); await d.userChoice; } catch (e) {}
  };
  x.onclick = () => {
    try { localStorage.setItem(KEY, '1'); } catch (e) {}
    hideBar();
  };
  bar.append(t, go, x);
  document.body.appendChild(bar);
}
function init() {
  addStyle();
  buildPill();
  buildBar();
  if (!navigator.onLine) onOffline();
  addEventListener('offline', onOffline);
  addEventListener('online', onOnline);
  addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferred = e;
    if (!installed() && !dismissed()) bar.hidden = false;
  });
  addEventListener('appinstalled', () => {
    deferred = null;
    hideBar();
  });
  matchMedia('(display-mode: standalone)').addEventListener('change', (e) => { if (e.matches) hideBar(); });
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
