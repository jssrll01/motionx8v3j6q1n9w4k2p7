const kill = (n) => {
  const e = n.nodeType === 3 ? n.parentElement : n;
  if (e && e.nodeType === 1 && e.childElementCount === 0 && /^\s*AT SPOT:/.test(e.textContent)) e.remove();
};
const scan = (n) => {
  kill(n);
  if (n.nodeType === 1) n.querySelectorAll('*').forEach(kill);
};
new MutationObserver((list) => {
  for (const m of list) {
    m.addedNodes.forEach(scan);
    if (m.type === 'characterData') kill(m.target);
  }
}).observe(document.documentElement, { childList: true, subtree: true, characterData: true });
scan(document.documentElement);
