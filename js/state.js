
import { applyEase, makeEase } from './easing.js';

export const ANIM_PROPS = ['x', 'y', 'scale', 'rotation', 'opacity'];
export const PROP_META = {
  x:        { label: 'Pos X',   min: -2000, max: 4000, step: 1 },
  y:        { label: 'Pos Y',   min: -2000, max: 4000, step: 1 },
  scale:    { label: 'Scale',   min: 0,     max: 5,    step: 0.01 },
  rotation: { label: 'Rotate',  min: -720,  max: 720,  step: 0.5 },
  opacity:  { label: 'Opacity', min: 0,     max: 1,    step: 0.01 },
  scaleX:   { label: 'Scale X', min: -5,    max: 5,    step: 0.01 },
  scaleY:   { label: 'Scale Y', min: -5,    max: 5,    step: 0.01 },
  skew:     { label: 'Skew',    min: -85,   max: 85,   step: 0.5 },
  anchorX:  { label: 'Pivot X', min: -2000, max: 2000, step: 1 },
  anchorY:  { label: 'Pivot Y', min: -2000, max: 2000, step: 1 },
  z:        { label: 'Z Position', min: -4000, max: 4000, step: 1 },
  rotX:     { label: 'Rotate X', min: -360, max: 360, step: 0.5 },
  rotY:     { label: 'Rotate Y', min: -360, max: 360, step: 0.5 },
  zoom:     { label: 'Zoom',    min: 0.2,   max: 5,    step: 0.01 },
};

export const XFORM3D_PROPS = ['z', 'rotX', 'rotY'];

export const XFORM_PROPS = ['scaleX', 'scaleY', 'skew', 'anchorX', 'anchorY'];
const PROP_DEFAULT = { scaleX: 1, scaleY: 1, skew: 0, anchorX: 0, anchorY: 0, z: 0, rotX: 0, rotY: 0, zoom: 1 };

export const ASPECTS = {
  '9:16': [1080, 1920], '16:9': [1920, 1080], '1:1': [1080, 1080], '4:5': [1080, 1350], '4:3': [1440, 1080],
};

export const uid = () => Math.random().toString(36).slice(2, 10);
export const clone = o => JSON.parse(JSON.stringify(o));


export const RESOLUTIONS = [[480, '480p (SD)'], [720, '720p (HD)'], [1080, '1080p (FHD)'], [1440, '1440p (QHD)'], [2160, '2160p (4K UHD)']];

export function sizeFor(aspect, short = 1080) {
  const [a, b] = String(aspect).split(':').map(Number);
  if (!(a > 0 && b > 0)) return [short, short];
  const even = v => Math.max(2, Math.round(v / 2) * 2);
  return a >= b ? [even(short * a / b), short] : [short, even(short * b / a)];
}

export function newProject(aspect = '9:16', name = 'Untitled', { res, fps = 30, bg = '#05060a' } = {}) {
  const [w, h] = res ? sizeFor(aspect, res) : (ASPECTS[aspect] || sizeFor(aspect, 1080));
  return {
    id: uid(), name, aspect, w, h, fps, duration: 6, bg,
    created: Date.now(), modified: Date.now(), layers: [], version: 1,
  };
}

const NEON = ['#00f0ff', '#ff2bd6', '#c6ff00', '#ff7a00', '#8a5cff', '#ffffff'];
let colorIx = 0;
const nextColor = () => NEON[(colorIx++) % NEON.length];

function baseLayer(p, type, name) {
  return {
    id: uid(), type, name, visible: true, locked: false, solo: false, muted: false, expr: {},
    start: 0, end: p.duration, blend: 'normal',
    props: { x: p.w / 2, y: p.h / 2, scale: 1, rotation: 0, opacity: 1 },
    keys: {}, effects: [],
  };
}

export function makeLayer(p, type, opts = {}) {
  const short = Math.min(p.w, p.h);
  let L;
  switch (type) {
    case 'shape': {
      const kind = opts.kind || 'rect';
      L = baseLayer(p, 'shape', opts.name || 'Shape ' + (p.layers.filter(l => l.type === 'shape').length + 1));
      L.shape = {
        kind, w: short * 0.4, h: short * 0.4, radius: kind === 'rect' ? short * 0.02 : 0,
        points: kind === 'polygon' ? 6 : 5, inner: 0.45, thickness: 0.25,
        fill: opts.fill || nextColor(), fill2: '#ff2bd6', gradient: false, gradAngle: 45,
        stroke: '#ffffff', strokeW: 0, fillOn: true,
        ...(opts.shape || {}),
      };
      if (kind === 'line') { L.shape.h = short * 0.02; L.shape.w = short * 0.6; }
      if (kind === 'path') { L.shape.pts = opts.pts || []; L.shape.closed = true; L.shape.fill = opts.fill || '#d8d8d8'; }
      break;
    }
    case 'text': {
      L = baseLayer(p, 'text', 'Text');
      L.text = {
        content: opts.content || 'NEON', size: Math.round(short * 0.14), font: 'system', weight: 800,
        fill: nextColor(), stroke: '#000000', strokeW: 0, align: 'center', tracking: 0.05, lineHeight: 1.1, italic: false,
      };
      break;
    }
    case 'solid': {
      L = baseLayer(p, 'solid', 'Solid');
      L.solid = { color: opts.color || '#12131c', fill2: '#2a0a3a', gradient: false, gradAngle: 90 };
      break;
    }
    case 'draw': {
      L = baseLayer(p, 'draw', 'Drawing ' + (p.layers.filter(l => l.type === 'draw').length + 1));
      L.draw = { strokes: [] };
      break;
    }
    case 'audio': {
      L = baseLayer(p, 'audio', opts.name || 'Audio');
      L.media = { id: opts.mediaId, volume: 1, offset: 0, duration: opts.mediaDuration || 0 };
      if (opts.mediaDuration) L.end = Math.min(p.duration, opts.mediaDuration);
      break;
    }
    case 'adjust': {
      L = baseLayer(p, 'adjust', 'Adjustment');
      break;
    }
    
    case 'comp': { 
      L = baseLayer(p, 'comp', opts.name || 'Element');
      L.comp = { id: opts.compId, speed: 1, offset: 0, bg: false };
      if (opts.w && opts.h) L.props.scale = +Math.min(1, p.w / opts.w, p.h / opts.h).toFixed(3);
      if (opts.duration) L.end = Math.min(p.duration, opts.duration);
      break;
    }
    case 'camera': { 
      L = baseLayer(p, 'camera', 'Camera');
      break;
    }
    case 'group': case 'null': {
      L = baseLayer(p, type, opts.name || (type === 'group' ? 'Group' : 'Null') + ' ' + (p.layers.filter(l => l.type === type).length + 1));
      break;
    }
    case 'image': case 'video': {
      L = baseLayer(p, type, opts.name || (type === 'image' ? 'Image' : 'Video'));
      L.media = { id: opts.mediaId, w: opts.w || p.w, h: opts.h || p.h, volume: 1, offset: 0 };
      const fit = Math.min(p.w / L.media.w, p.h / L.media.h);
      L.props.scale = +fit.toFixed(3);
      if (type === 'video' && opts.mediaDuration) L.end = Math.min(p.duration, opts.mediaDuration);
      break;
    }
    default: throw new Error('unknown layer ' + type);
  }
  return L;
}


export function hasKeys(L, prop) { return !!(L.keys[prop] && L.keys[prop].length); }


export const NS = ['shape', 'text', 'solid', 'shadow', 'media'];

export function evalNs(L, ns, t) {
  const o = L[ns]; if (!o) return o;
  let out = null;
  for (const k in L.keys) if (k.startsWith(ns + '.') && L.keys[k].length) { out = out || { ...o }; out[k.slice(ns.length + 1)] = valueAt(L, k, t); }
  return out || o;
}


export function baseGet(L, prop) {
  if (prop in L.props) return L.props[prop];
  const i = prop.indexOf('.'); if (i < 0) return PROP_DEFAULT[prop];
  const ns = prop.slice(0, i), rest = prop.slice(i + 1);
  if (NS.includes(ns)) return L[ns]?.[rest];
  if (ns === 'fx') { const j = rest.indexOf('.'), f = (L.effects || []).find(e => e.id === rest.slice(0, j)); return f ? f.params[rest.slice(j + 1)] : undefined; }
  return undefined;
}
export function baseSet(L, prop, v) {
  const i = prop.indexOf('.'); if (i < 0) { L.props[prop] = v; return; }
  const ns = prop.slice(0, i), rest = prop.slice(i + 1);
  if (NS.includes(ns)) { if (L[ns]) L[ns][rest] = v; }
  else if (ns === 'fx') { const j = rest.indexOf('.'), f = (L.effects || []).find(e => e.id === rest.slice(0, j)); if (f) f.params[rest.slice(j + 1)] = v; }
}
const hexRe = /^#[0-9a-f]{6}$/i;
const hx = h => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
export function lerpV(a, b, e) {
  if (typeof a === 'number' && typeof b === 'number') return a + (b - a) * e;
  if (Array.isArray(a) && Array.isArray(b)) return a.map((x, i) => x + ((b[i] ?? x) - x) * e);
  if (typeof a === 'string' && hexRe.test(a) && typeof b === 'string' && hexRe.test(b)) {
    const A = hx(a), B = hx(b); return '#' + A.map((x, i) => Math.round(Math.min(255, Math.max(0, x + (B[i] - x) * e))).toString(16).padStart(2, '0')).join('');
  }
  return e >= 1 ? b : a; 
}
const exprCache = new Map();
function noise(x, seed) {
  const hash = n => { const v = Math.sin(n * 127.1 + seed * 311.7) * 43758.5453; return (v - Math.floor(v)) * 2 - 1; };
  const i = Math.floor(x), u = x - i, k = u * u * (3 - 2 * u);
  return hash(i) + (hash(i + 1) - hash(i)) * k;
}
function repeatKeys(e, ping) {
  const ks = e.L.keys[e.prop];
  if (ks === undefined || ks.length < 2) return e.value;
  const a = ks[0].t, span = ks[ks.length - 1].t - a;
  if (span <= 0 || e.t <= a + span) return e.value;
  let x = (e.t - a) % (ping ? 2 * span : span);
  if (x > span) x = 2 * span - x;
  return rawAt(e.L, e.prop, a + x);
}
let audioProbe = () => 0;
export function setAudioProbe(fn) { audioProbe = fn; }
const exprFns = new Map([
  ['audio', [0, e => audioProbe(e.t)]],
  ['sin', [1, (e, a) => Math.sin(a)]], ['cos', [1, (e, a) => Math.cos(a)]], ['abs', [1, (e, a) => Math.abs(a)]],
  ['floor', [1, (e, a) => Math.floor(a)]], ['round', [1, (e, a) => Math.round(a)]],
  ['min', [2, (e, a, b) => Math.min(a, b)]], ['max', [2, (e, a, b) => Math.max(a, b)]],
  ['clamp', [3, (e, a, b, c) => Math.min(c, Math.max(b, a))]],
  ['wiggle', [2, (e, f, amp) => e.value + noise(e.t * f, e.seed) * amp]],
  ['loop', [0, e => repeatKeys(e, false)]], ['pingpong', [0, e => repeatKeys(e, true)]],
]);
export function compileExpr(src) {
  if (src.length > 200) throw new Error('Too long');
  const tk = src.toLowerCase().match(/\d*\.?\d+|[a-z]+|\S/g) || [];
  let i = 0;
  const need = c => { if (tk[i++] !== c) throw new Error('Expected ' + c); };
  const sum = () => {
    let a = product();
    while (tk[i] === '+' || tk[i] === '-') {
      const op = tk[i++], l = a, r = product();
      a = op === '+' ? e => l(e) + r(e) : e => l(e) - r(e);
    }
    return a;
  };
  const product = () => {
    let a = unit();
    while (tk[i] === '*' || tk[i] === '/' || tk[i] === '%') {
      const op = tk[i++], l = a, r = unit();
      a = op === '*' ? e => l(e) * r(e) : op === '/' ? e => l(e) / r(e) : e => l(e) % r(e);
    }
    return a;
  };
  const unit = () => {
    const w = tk[i++];
    if (w === '-') { const a = unit(); return e => -a(e); }
    if (w === '(') { const a = sum(); need(')'); return a; }
    if (/^\d*\.?\d+$/.test(w || '')) { const n = Number(w); return () => n; }
    if (w === 'value') return e => e.value;
    if (w === 't') return e => e.t - e.L.start;
    if (w === 'time') return e => e.t;
    if (w === 'pi') return () => Math.PI;
    const def = exprFns.get(w);
    if (def === undefined) throw new Error('Unknown word: ' + (w || 'end'));
    need('(');
    const args = [];
    while (tk[i] !== ')') {
      args.push(sum());
      if (tk[i] === ')') break;
      need(',');
    }
    need(')');
    if (args.length !== def[0]) throw new Error(w + ' needs ' + def[0] + ' values');
    return e => def[1](e, ...args.map(a => a(e)));
  };
  const out = sum();
  if (i !== tk.length) throw new Error('Unexpected ' + tk[i]);
  return out;
}
export function valueAt(L, prop, t) {
  const value = rawAt(L, prop, t), src = L.expr?.[prop];
  if (typeof src !== 'string' || src === '') return value;
  let fn = exprCache.get(src);
  if (fn === undefined) {
    try { fn = compileExpr(src); } catch { fn = null; }
    if (exprCache.size > 200) exprCache.clear();
    exprCache.set(src, fn);
  }
  if (fn === null) return value;
  let seed = 0;
  for (const c of L.id + prop) seed = (seed * 31 + c.charCodeAt(0)) % 9973;
  const v = fn({ L, prop, t, value, seed });
  return Number.isFinite(v) ? v : value;
}
export function rawAt(L, prop, t) {
  const ks = L.keys[prop];
  if (!ks || !ks.length) return baseGet(L, prop);
  if (t <= ks[0].t) return ks[0].v;
  const last = ks[ks.length - 1];
  if (t >= last.t) return last.v;
  for (let i = 0; i < ks.length - 1; i++) {
    const a = ks[i], b = ks[i + 1];
    if (t >= a.t && t < b.t) {
      const u = (t - a.t) / (b.t - a.t || 1);
      return lerpV(a.v, b.v, applyEase(a.ease, u));
    }
  }
  return last.v;
}

export function findKey(L, prop, t, eps = 1 / 120) {
  const ks = L.keys[prop] || [];
  return ks.find(k => Math.abs(k.t - t) < eps);
}

export function setKey(L, prop, t, v, ease) {
  const ks = L.keys[prop] || (L.keys[prop] = []);
  let k = findKey(L, prop, t);
  if (k) { k.v = v; if (ease) k.ease = ease; }
  else {
    k = { id: uid(), t: +t.toFixed(4), v, ease: ease || makeEase('easeInOut') };
    ks.push(k); ks.sort((a, b) => a.t - b.t);
  }
  return k;
}

export function removeKey(L, prop, id) {
  const ks = L.keys[prop]; if (!ks) return;
  const i = ks.findIndex(k => k.id === id);
  if (i >= 0) ks.splice(i, 1);
  if (!ks.length) delete L.keys[prop];
}


export function writeProp(L, prop, t, v) {
  if (L.expr?.[prop]) v = rawAt(L, prop, t) + (v - valueAt(L, prop, t));
  if (hasKeys(L, prop)) setKey(L, prop, t, v); else baseSet(L, prop, v);
}



export function copyKeys(list) {
  const t0 = Math.min(...list.map(x => x.k.t));
  return { keys: list.map(({ prop, k }) => ({ prop, dt: +(k.t - t0).toFixed(4), v: clone(k.v), ease: clone(k.ease) })) };
}
export function pasteKeys(L, clip, t) {
  const out = [];
  for (const q of clip?.keys || []) {
    if (baseGet(L, q.prop) === undefined && !(q.prop in PROP_META)) continue;
    out.push(setKey(L, q.prop, +(t + q.dt).toFixed(4), clone(q.v), clone(q.ease)));
  }
  return out;
}

export function allKeys(L) {
  const out = [];
  for (const p of Object.keys(L.keys)) for (const k of L.keys[p]) out.push({ prop: p, k });
  return out;
}




const isMedia = L => L.media && (L.type === 'video' || L.type === 'audio');
export function rampRate(L, t) {
  const m = L.media, r = m.ramp;
  if (r === null || r === undefined || m.reverse) return m.speed || 1;
  const h = (L.end - L.start) / 2 || 1, x = Math.max(0, Math.min(2 * h, t - L.start));
  return x <= h ? r[0] + (r[1] - r[0]) * x / h : r[1] + (r[2] - r[1]) * (x - h) / h;
}
export function mediaTime(L, t) {
  const m = L.media, sp = m.speed || 1;
  if (m.ramp && m.reverse !== true) {
    const r = m.ramp, h = (L.end - L.start) / 2 || 1, x = Math.max(0, Math.min(2 * h, t - L.start)), a = Math.min(x, h), b = Math.max(0, x - h);
    return Math.max(0, (m.offset || 0) + r[0] * a + (r[1] - r[0]) * a * a / (2 * h) + r[1] * b + (r[2] - r[1]) * b * b / (2 * h));
  }
  return Math.max(0, (m.offset || 0) + (m.reverse ? L.end - t : t - L.start) * sp);
}


export function setStart(L, s) {
  if (isMedia(L) && !L.media.reverse) {
    const o = L.media.offset || 0, sp = L.media.speed || 1;
    s = Math.max(s, L.start - o / sp);
    L.media.offset = +(o + (s - L.start) * sp).toFixed(4);
  }
  L.start = s;
}

export function setEnd(L, e) {
  if (isMedia(L) && L.media.reverse) {
    const o = L.media.offset || 0, sp = L.media.speed || 1;
    e = Math.min(e, L.end + o / sp);
    L.media.offset = +(o + (L.end - e) * sp).toFixed(4);
  }
  L.end = e;
}


export function setSpeed(L, sp) {
  const m = L.media, old = m.speed || 1;
  L.end = L.start + (L.end - L.start) * old / sp; m.speed = sp;
}

export function setReverse(L, on) { L.media.reverse = !!on; }

export function shiftLayer(L, dt) {
  L.start += dt; L.end += dt;
  for (const p of Object.keys(L.keys)) for (const k of L.keys[p]) k.t = +(k.t + dt).toFixed(4);
}


export class History {
  constructor(limit = 60) { this.stack = []; this.ix = -1; this.limit = limit; }
  push(state) {
    const s = JSON.stringify(state);
    if (this.stack[this.ix] === s) return;
    this.stack = this.stack.slice(0, this.ix + 1);
    this.stack.push(s);
    if (this.stack.length > this.limit) this.stack.shift();
    this.ix = this.stack.length - 1;
  }
  canUndo() { return this.ix > 0; }
  canRedo() { return this.ix < this.stack.length - 1; }
  undo() { if (!this.canUndo()) return null; this.ix--; return JSON.parse(this.stack[this.ix]); }
  redo() { if (!this.canRedo()) return null; this.ix++; return JSON.parse(this.stack[this.ix]); }
  reset(state) { this.stack = []; this.ix = -1; this.push(state); }
}

export function soloOK(p, L) {
  if (p.layers.some(l => l.solo) === false) return true;
  let c = L, n = 0;
  while (c && n++ < 10) {
    if (c.solo) return true;
    const g = c.group;
    c = g ? p.layers.find(l => l.id === g) : null;
  }
  return L.type === 'group' && p.layers.some(m => m.group === L.id && soloInside(p, m, 0));
}
function soloInside(p, L, d) {
  return Boolean(L.solo) || (d < 10 && p.layers.some(m => m.group === L.id && soloInside(p, m, d + 1)));
}
export function isLocked(p, L) {
  let c = L, n = 0;
  while (c && n++ < 10) {
    if (c.locked) return true;
    const g = c.group;
    c = g ? p.layers.find(l => l.id === g) : null;
  }
  return false;
}
