'use strict';

/* ---------- 常量 ---------- */
const KEY = 'renzhu.v1';
const CATS = [
  { id: 'takeout', name: '外卖', icon: 'restaurant',     c: '#F2700F', bg: '#FFF0E6', amt: 35, verb: '想点外卖' },
  { id: 'tea',     name: '奶茶', icon: 'local_drink',    c: '#A0632D', bg: '#F8EFE6', amt: 18, verb: '想买奶茶' },
  { id: 'coffee',  name: '咖啡', icon: 'local_cafe',     c: '#3B6FB6', bg: '#EAF1FB', amt: 25, verb: '想买咖啡' },
  { id: 'taxi',    name: '打车', icon: 'local_taxi',     c: '#C98A00', bg: '#FDF4D9', amt: 30, verb: '想打车' },
  { id: 'snack',   name: '零食', icon: 'cookie',         c: '#B4692E', bg: '#F8EEE4', amt: 15, verb: '想买零食' },
  { id: 'shop',    name: '网购', icon: 'shopping_bag',   c: '#7653D9', bg: '#F3EEFD', amt: 99, verb: '想网购' },
  { id: 'game',    name: '游戏', icon: 'sports_esports', c: '#D8436E', bg: '#FCE8EE', amt: 30, verb: '想充游戏' },
  { id: 'other',   name: '其他', icon: 'more_horiz',     c: '#6B7280', bg: '#F1F2F4', amt: 20, verb: '想花钱' }
];
const QUICK = ['takeout', 'tea', 'coffee', 'shop'];
const GICONS = [['旅行','flight'],['数码','smartphone'],['耳机','headphones'],['学习','school'],['礼物','redeem'],['应急','shield'],['家','home'],['出行','directions_car'],['游戏','sports_esports'],['其他','star']];
const GCOLORS = [['蓝','#2F80D1','#E8F2FC','#F2F7FD'],['绿','#12A06F','#E7F6EF','#F0FAF5'],['橙','#F2700F','#FFF0E6','#FFF7F1'],['紫','#7653D9','#F3EEFD','#F8F5FE'],['粉','#D8436E','#FCE8EE','#FDF3F6'],['金','#C98A00','#FDF4D9','#FEF9EB']];
const NOTE_CHIPS = ['自己带了饭', '冷静期过了', '走路回家', '喝白开水', '用旧的也挺好'];
const DURS = [['1 个月', 1], ['3 个月', 3], ['半年', 6]];
const WD = ['日', '一', '二', '三', '四', '五', '六'];
const DAY = 864e5;

/* ---------- 数据 ---------- */
function load() {
  try {
    const d = JSON.parse(localStorage.getItem(KEY));
    if (d && Array.isArray(d.entries) && Array.isArray(d.goals)) return d;
  } catch (e) {}
  return { v: 1, entries: [], goals: [] };
}
let db = load();
function persist() {
  try { localStorage.setItem(KEY, JSON.stringify(db)); }
  catch (e) { toast('保存失败：存储空间不足'); }
}
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});

/* ---------- 工具 ---------- */
const app = document.getElementById('app');
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const pad = n => String(n).padStart(2, '0');
const dkey = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const sod = d => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const addMonths = (d, n) => new Date(d.getFullYear(), d.getMonth() + n, d.getDate());
const weekStart = d => addDays(sod(d), -((d.getDay() + 6) % 7));
const ms = (name, cls, style) => `<span class="ms${cls ? ' ' + cls : ''}"${style ? ` style="${style}"` : ''}>${name}</span>`;
const catOf = id => CATS.find(c => c.id === id) || CATS[CATS.length - 1];
const md = d => (d.getMonth() + 1) + ' 月 ' + d.getDate() + ' 日';
const mdShort = d => (d.getMonth() + 1) + '/' + d.getDate();
const parseDay = s => { const p = s.split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]); };

function money(c, intOnly) {
  c = Math.round(c);
  const neg = c < 0; c = Math.abs(c);
  let s = Math.floor(c / 100).toLocaleString('en-US');
  if (!intOnly) s += '.' + pad(c % 100);
  return (neg ? '-' : '') + s;
}
const moneyS = c => (Math.round(c) % 100 === 0 ? money(c, true) : money(c));
function relTime(ts) {
  const d = new Date(ts), diff = Math.round((sod(d) - sod(new Date())) / DAY);
  const hm = pad(d.getHours()) + ':' + pad(d.getMinutes());
  if (diff === 0) return '今天 ' + hm;
  if (diff === -1) return '昨天 ' + hm;
  return (d.getMonth() + 1) + '月' + d.getDate() + '日 ' + hm;
}
function toast(t) {
  const el = document.createElement('div');
  el.className = 'toast'; el.textContent = t;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 2000);
}

/* ---------- 统计 ---------- */
const total = () => db.entries.reduce((s, e) => s + e.cents, 0);
const sumRange = (a, b) => db.entries.reduce((s, e) => (e.ts >= a && e.ts < b ? s + e.cents : s), 0);
const inRange = (a, b) => db.entries.filter(e => e.ts >= a && e.ts < b);
function streak() {
  const days = new Set(db.entries.map(e => dkey(new Date(e.ts))));
  let d = sod(new Date());
  if (!days.has(dkey(d))) d = addDays(d, -1);
  let n = 0;
  while (days.has(dkey(d))) { n++; d = addDays(d, -1); }
  return n;
}
function quickAmt(cat) { return (db.quick && db.quick[cat]) || catOf(cat).amt * 100; }
/* 快捷卡片：你最常记的 4 类，不够时用默认补齐 */
function quickCats() {
  const n = {};
  db.entries.forEach(e => { n[e.cat] = (n[e.cat] || 0) + 1; });
  const list = Object.keys(n).filter(k => k !== 'other' && CATS.some(c => c.id === k)).sort((a, b) => n[b] - n[a]).slice(0, 4);
  for (const id of QUICK) if (list.length < 4 && !list.includes(id)) list.push(id);
  return list;
}
const amtStr = c => String(Math.round(c) / 100);

/* 目标：钱按顺序流进还没完成的目标，完成的目标封存 */
function goalState() {
  let pool = total();
  db.goals.forEach(g => { if (g.done) pool -= g.cents; });
  let offset = db.goals.reduce((s, g) => (g.done ? s + g.cents : s), 0);
  let changed = false;
  const out = db.goals.map(g => {
    if (g.done) return { g, saved: g.cents, pct: 1, offset: 0 };
    const saved = Math.max(0, Math.min(g.cents, pool));
    pool -= saved;
    const o = { g, saved, pct: g.cents ? saved / g.cents : 0, offset };
    offset += g.cents;
    if (g.cents > 0 && saved >= g.cents) { g.done = Date.now(); changed = true; o.justDone = true; }
    return o;
  });
  if (changed) persist();
  return out;
}
function milestones(o) {
  const es = db.entries.slice().sort((a, b) => a.ts - b.ts);
  const ps = [0.25, 0.5, 0.75, 1], res = [null, null, null, null];
  let cum = 0, k = 0;
  for (const e of es) {
    cum += e.cents;
    while (k < 4 && cum >= o.offset + ps[k] * o.g.cents && o.pct >= ps[k]) { res[k] = e.ts; k++; }
  }
  return res;
}
function daysLeft(deadline) {
  return Math.round((parseDay(deadline) - sod(new Date())) / DAY);
}

/* ---------- 路由 ---------- */
const ui = {
  add: { a: '0', cat: 0, note: '' },
  stats: { p: 'month' },
  gnew: null
};
function route() { return (location.hash.replace(/^#\/?/, '') || 'home').split('?')[0]; }
function go(r) { if (route() === r) render(); else location.hash = '#/' + r; }
let lastRoute = null;
/* 苹果连续圆角（iOS squircle）：与 UIKit cornerCurve = .continuous 相同的曲线几何
   每个角：直边 → 贝塞尔缓入 → 中段近似圆弧 → 贝塞尔缓出，影响范围约 1.528 × 半径。
   全局自动处理：凡是 CSS 里写了圆角、又不是胶囊/正圆的元素，都换成这条曲线；带描边的用同一条曲线画描边。 */
const SQ_C = [
  ['L', 1.52866471, 0],
  ['C', 1.08849323, 0, 0.86840689, 0.02065429, 0.66993427, 0.06549600],
  ['L', 0.63149399, 0.07491100],
  ['C', 0.37282392, 0.16905899, 0.16906013, 0.37282401, 0.07491100, 0.63149399],
  ['L', 0.06549600, 0.66993427],
  ['C', 0.02065429, 0.86840689, 0, 1.08849323, 0, 1.52866471]
];
function sqD(w, h, rs) {
  const lim = Math.min(w, h) / 2 / 1.52866483;
  const [tr, br, bl, tl] = rs.map(r => Math.min(r, lim));
  const f = n => +n.toFixed(2);
  const maps = [
    [tr, (x, y, r) => [w - x * r, y * r]],
    [br, (x, y, r) => [w - y * r, h - x * r]],
    [bl, (x, y, r) => [x * r, h - y * r]],
    [tl, (x, y, r) => [y * r, x * r]]
  ];
  let d = `M${f(1.52866483 * tl)} 0`;
  for (const [r, m] of maps) for (const s of SQ_C) {
    const pts = [];
    for (let i = 1; i < s.length; i += 2) pts.push(m(s[i], s[i + 1], r).map(f).join(' '));
    d += ` ${s[0]}${pts.join(' ')}`;
  }
  return d + ' Z';
}
function sqPaint(el) {
  const o = el._sq, w = el.offsetWidth, h = el.offsetHeight;
  if (!w || !h) return;
  const d = sqD(w, h, o.rs);
  el.style.clipPath = `path('${d}')`;
  const strokes = [];
  if (o.bw) strokes.push([o.bc, o.bw]);
  if (o.ring) strokes.push(o.ring);
  if (strokes.length) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${strokes.map(([c, sw]) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${sw * 2}"/>`).join('')}</svg>`;
    el.style.backgroundImage = `url("data:image/svg+xml,${encodeURIComponent(svg)}")` + (o.bi && o.bi !== 'none' ? ', ' + o.bi : '');
    el.style.backgroundSize = '100% 100%' + (o.bi && o.bi !== 'none' ? ', ' + o.bs : '');
    el.style.backgroundRepeat = 'no-repeat';
    el.style.backgroundOrigin = 'border-box';
  }
}
const sqRO = 'ResizeObserver' in window ? new ResizeObserver(es => es.forEach(e => sqPaint(e.target))) : null;
function sqOne(el) {
  if (el._sq || el.closest('svg')) return;
  const cs = getComputedStyle(el);
  const raw = [cs.borderTopRightRadius, cs.borderBottomRightRadius, cs.borderBottomLeftRadius, cs.borderTopLeftRadius];
  if (raw.some(v => v.includes('%'))) return;              // 正圆：本来就是圆，不处理
  const rs = raw.map(v => parseFloat(v) || 0), mx = Math.max(...rs);
  if (mx < 6 || mx >= 99) return;                          // 太小不需要；999px 这类是有意做成胶囊
  const w = el.offsetWidth, h = el.offsetHeight;
  if (w && h && mx >= Math.min(w, h) / 2 - 0.5) return;   // 胶囊：两头本来就是半圆
  const bw = cs.borderTopStyle === 'solid' ? parseFloat(cs.borderTopWidth) : 0;
  // 选中态常用的「内描边」(inset box-shadow) 也改成沿同一条曲线画，否则四角会被裁断
  const m = cs.boxShadow.match(/^(rgba?\([^)]*\)) 0px 0px 0px ([\d.]+)px inset$/);
  const ring = m ? [m[1], parseFloat(m[2])] : null;
  el._sq = { rs, bw, bc: cs.borderTopColor, bi: cs.backgroundImage, bs: cs.backgroundSize, ring };
  el.style.borderRadius = '0';
  if (ring) el.style.boxShadow = 'none';
  if (bw) el.style.borderColor = 'transparent';
  sqPaint(el);
  sqRO.observe(el);
}
function applySq(root) {
  if (!sqRO || !window.CSS || !CSS.supports('clip-path', "path('M0 0')")) return;
  if (root.nodeType !== 1) return;
  sqOne(root);
  root.querySelectorAll('*').forEach(sqOne);
}
if ('MutationObserver' in window) new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => applySq(n)))).observe(document.documentElement, { childList: true, subtree: true });
/* 分段控件：重新渲染后，滑块从上次的位置滑到新位置，文字颜色同步渐变 */
const segMem = {};
function segSync() {
  document.querySelectorAll('.seg').forEach((s, i) => {
    let ind = s.querySelector('.seg-ind');
    if (!ind) { ind = document.createElement('span'); ind.className = 'seg-ind'; s.prepend(ind); }
    const btns = [...s.querySelectorAll('button')], on = s.querySelector('button.on');
    if (!on) { ind.style.opacity = 0; return; }
    const key = route() + ':' + i, x = on.offsetLeft, w = on.offsetWidth, idx = btns.indexOf(on);
    const prev = segMem[key];
    if (prev && prev.w && prev.idx !== idx && btns[prev.idx]) {
      ind.style.transition = 'none';
      ind.style.transform = `translateX(${prev.x}px)`; ind.style.width = prev.w + 'px';
      btns[prev.idx].classList.add('was'); on.classList.add('pending');
      ind.offsetWidth;
      ind.style.transition = '';
      requestAnimationFrame(() => { btns[prev.idx].classList.remove('was'); on.classList.remove('pending'); });
    }
    ind.style.transform = `translateX(${x}px)`; ind.style.width = w + 'px';
    segMem[key] = { x, w, idx };
  });
}
window.addEventListener('load', () => segSync());
window.addEventListener('resize', () => segSync());
document.fonts && document.fonts.ready.then(() => segSync());
function render(keepScroll) {
  const r = route();
  const v = VIEWS[r] || VIEWS.home;
  const y = window.scrollY;
  app.innerHTML = v();
  if (r !== lastRoute) { const p = app.querySelector('.page'); if (p) p.classList.add('enter'); lastRoute = r; }
  window.scrollTo(0, keepScroll ? y : 0);
  segSync();
  if (AFTER[r]) AFTER[r]();
}
window.addEventListener('hashchange', () => render());

function tabbar(on) {
  const t = (r, icon, name) => `<a href="#/${r}" class="tab${on === r ? ' on' : ''}">${ms(icon, on === r ? '' : 'o')}${name}</a>`;
  return `<nav class="tabbar">${t('home', 'home', '首页')}${t('stats', 'bar_chart', '统计')}<a href="#/add" class="tab-add" aria-label="记一笔">${ms('add')}</a>${t('goals', 'flag', '目标')}${t('me', 'person', '我的')}</nav>`;
}

/* ---------- 首页 ---------- */
function vHome() {
  const now = new Date(), h = now.getHours();
  const greet = h < 5 ? '夜深了' : h < 11 ? '早上好' : h < 13 ? '中午好' : h < 18 ? '下午好' : '晚上好';
  const tot = total();
  const ws = weekStart(now);
  const thisW = sumRange(+ws, +addDays(ws, 7));
  const lastW = sumRange(+addDays(ws, -7), +ws);
  const dw = thisW - lastW;
  const cmp = !thisW && !lastW ? '忍住一次就记一笔' : dw >= 0 ? '比上周多 ¥' + moneyS(dw) : '比上周少 ¥' + moneyS(-dw);
  const days = []; for (let i = 6; i >= 0; i--) { const d = addDays(now, -i); days.push(sumRange(+d, +addDays(d, 1))); }
  const max = Math.max(...days, 1);
  const st = streak();
  const gs = goalState();
  const cur = gs.find(o => !o.g.done);
  const recent = db.entries.slice().sort((a, b) => b.ts - a.ts).slice(0, 3);

  const goalCard = cur ? (() => {
    const col = GCOLORS[cur.g.color];
    return `<a href="#/goals" class="goal-mini">
      <span class="ico" style="width:44px;height:44px;background:${col[2]};color:${col[1]}">${ms(GICONS[cur.g.icon][1], '', 'font-size:24px')}</span>
      <div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:8px">
        <div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px"><span class="row-t" style="font-weight:600">${esc(cur.g.name)}</span><span class="num" style="font-size:14px;font-weight:700;color:${col[1]}">${Math.floor(cur.pct * 100)}%</span></div>
        <div class="prog"><div style="width:${(cur.pct * 100).toFixed(1)}%;background:${col[1]}"></div></div>
      </div>${ms('chevron_right', 'o', 'font-size:22px;color:#9CA3AF')}</a>`;
  })() : `<a href="#/goal-new" class="goal-mini">
      <span class="ico" style="width:44px;height:44px;background:#F1F2F4;color:#6B7280">${ms('flag', '', 'font-size:24px')}</span>
      <div style="flex:1;display:flex;flex-direction:column;gap:2px"><span style="font-size:15px;font-weight:600">设一个存钱目标</span><span class="row-s">忍住的钱会自动存进目标</span></div>${ms('chevron_right', 'o', 'font-size:22px;color:#9CA3AF')}</a>`;

  const totInt = money(tot, true), totDec = '.' + pad(Math.abs(Math.round(tot)) % 100);
  const bigSize = totInt.length > 8 ? 38 : totInt.length > 6 ? 44 : 50;
  return `<div class="page">
    <div class="top"><div style="display:flex;flex-direction:column;gap:2px"><span class="h-sub">${now.getMonth() + 1}月${now.getDate()}日 周${WD[now.getDay()]}</span><span class="h-title">${greet}</span></div>
      <a href="#/me" class="icon-btn" aria-label="我的" style="background:#111827;color:#fff;border:0;font-weight:700;font-size:15px">我</a></div>
    <div class="hero-wrap"><div class="hero">
      <div class="hero-h"><span class="hero-l">${ms('savings', '', 'font-size:18px')}累计守住</span><span class="chip-w">${st ? '连续 ' + st + ' 天' : '今天还没记'}</span></div>
      <div class="big"><span style="font-size:24px;opacity:.85">¥</span><span style="font-size:${bigSize}px">${totInt}</span><span style="font-size:24px;opacity:.6">${totDec}</span></div>
      <div class="hero-b">
        <div style="display:flex;flex-direction:column;gap:4px"><span style="font-size:12px;color:rgba(255,255,255,.75)">本周</span><span class="num" style="font-weight:700;font-size:20px">+¥${moneyS(thisW)}</span><span style="font-size:12px;color:rgba(255,255,255,.75)">${cmp}</span></div>
        <div class="spark" aria-label="近 7 天">${days.map((v, i) => `<div class="${i === 6 ? 'on' : ''}" style="height:${Math.max(6, v / max * 100)}%"></div>`).join('')}</div>
      </div>
    </div></div>
    ${goalCard}
    <div class="sec">
      <div class="sec-h"><span class="sec-t">刚刚忍住了？</span></div>
      <div class="quick">${quickCats().map(id => { const c = catOf(id); return `<button class="tile" data-a="quick" data-cat="${id}" aria-label="忍住了${c.name}" style="background:${c.bg};--c:${c.c}">
        ${ms(c.icon, '', 'font-size:26px')}<span class="tile-n">${c.name}</span></button>`; }).join('')}</div>
    </div>
    <div class="sec" style="gap:4px">
      <div class="sec-h" style="margin-bottom:6px"><span class="sec-t">最近</span>${db.entries.length ? '<a href="#/history" class="link">全部</a>' : ''}</div>
      ${recent.length ? `<div class="list">${recent.map(rowEntry).join('')}</div>` : `<div class="card empty">还没有记录。<br>下次忍住没买，点上面的卡片记一笔。</div>`}
    </div>
  </div>${tabbar('home')}`;
}
function rowEntry(e) {
  const c = catOf(e.cat);
  return `<button class="row" data-a="entry" data-id="${e.id}">
    <span class="ico" style="background:${c.bg};color:${c.c}">${ms(c.icon, '', 'font-size:22px')}</span>
    <div class="row-m"><span class="row-t">${esc(e.note || '没花在' + c.name + '上')}</span><span class="row-s">${relTime(e.ts)} · ${c.name}</span></div>
    <span class="amt-g">+${money(e.cents)}</span></button>`;
}

/* ---------- 记一笔 ---------- */
function vAdd() {
  const s = ui.add;
  return `<div class="page full" style="gap:18px">
    <div class="top"><button class="icon-btn" data-a="back" aria-label="关闭">${ms('close', 'o')}</button><span class="bar-title">${s.editId ? '修改记录' : '记一笔'}</span><span class="spacer"></span></div>
    <div class="amt-box"><span class="h-sub">这次忍住，省下</span>
      <div class="amt-big" id="amt"><span style="font-size:26px;color:#6B7280">¥</span><span id="amt-v" style="font-size:56px">${s.a}</span><span class="caret"></span></div></div>
    <div class="card" style="padding:16px 8px 12px;display:flex;flex-direction:column;gap:12px">
      <span style="font-size:14px;font-weight:700;padding-left:10px">原本想花在</span>
      <div class="cats" id="cats">${catsHtml()}</div>
    </div>
    <div style="display:flex;flex-direction:column;gap:10px">
      <label class="field">${ms('edit', 'o', 'font-size:20px;color:#9CA3AF')}<input id="note" maxlength="40" placeholder="写一句（可不填）" value="${esc(s.note)}" enterkeyhint="done"></label>
      <div class="chips" id="chips">${chipsHtml()}</div>
    </div>
    <div class="keys" style="margin-top:auto">${['1','2','3','4','5','6','7','8','9','.','0','del'].map(k => `<button class="key${k === '.' || k === 'del' ? ' plain' : ''}" data-a="key" data-k="${k}" aria-label="${k === 'del' ? '删除' : k}">${k === 'del' ? ms('backspace', 'o') : k}</button>`).join('')}</div>
    <button class="btn" data-a="save" id="save">${s.editId ? ms('check') + '保存修改' : ms('savings') + '存进存钱罐'}</button>
  </div>`;
}
function catsHtml() {
  return CATS.map((c, i) => { const on = i === ui.add.cat; return `<button class="cat${on ? ' on' : ''}" data-a="cat" data-i="${i}"><span class="ico" style="background:${on ? c.c : c.bg};color:${on ? '#fff' : c.c}">${ms(c.icon)}</span>${c.name}</button>`; }).join('');
}
function chipsHtml() {
  return NOTE_CHIPS.map(t => `<button class="chip${ui.add.note === t ? ' on' : ''}" data-a="chip" data-t="${esc(t)}">${esc(t)}</button>`).join('');
}
function pressKey(k) {
  let a = ui.add.a;
  if (k === 'del') a = a.length > 1 ? a.slice(0, -1) : '0';
  else if (k === '.') { if (!a.includes('.')) a += '.'; }
  else if (a === '0') a = k;
  else if (a.includes('.')) { if (a.split('.')[1].length < 2) a += k; }
  else if (a.length < 6) a += k;
  ui.add.a = a;
  const el = document.getElementById('amt-v');
  if (el) el.textContent = a;
}
let lastSaved = null;
function addEntry(cents, cat, note) {
  const before = new Set(db.goals.filter(g => g.done).map(g => g.id));
  const e = { id: uid(), cents, cat, note: (note || '').trim().slice(0, 40), ts: Date.now() };
  db.entries.push(e);
  persist();
  const gs = goalState();
  const doneNow = gs.find(o => o.g.done && !before.has(o.g.id));
  lastSaved = { id: e.id, doneId: doneNow ? doneNow.g.id : null, from: route() };
  showSaved(e, doneNow && doneNow.g, gs.find(o => !o.g.done));
}
const WAVE = (() => { let d = 'M-240 0 Q-220 -9 -200 0'; for (let x = -200; x < 560; x += 40) d += ` T${x + 40} 0`; return d + ' V400 H-240 Z'; })();
const BITS = [[-172,152,'star','#FFC83D',28,-12],[-150,192,'dot','#12A06F',10,0],[-143,138,'confetti','#7653D9',0,25],
  [-125,168,'favorite','#E4577F',22,-10],[-110,142,'diamond','#2F80D1',0,45],[-70,146,'auto_awesome','#12A06F',24,0],
  [-52,178,'confetti','#FFC83D',0,-30],[-34,150,'eco','#2BC48A',24,20],[-14,178,'dot','#E4577F',8,0],
  [6,150,'diamond','#FFC83D',0,45],[16,182,'confetti','#2F80D1',0,60],[-190,180,'auto_awesome','#FFC83D',18,0],[160,150,'dot','#7653D9',9,0]];
function bitsHtml() {
  return BITS.map(([a, r, k, c, sz, rot], i) => {
    const inner = k === 'dot' ? `<span style="width:${sz}px;height:${sz}px;border-radius:50%;background:${c}"></span>`
      : k === 'confetti' ? `<span style="width:6px;height:16px;border-radius:3px;background:${c}"></span>`
      : k === 'diamond' ? `<span style="width:11px;height:11px;border-radius:3px;background:${c}"></span>`
      : `<span class="ms" style="font-size:${sz}px;color:${c}">${k}</span>`;
    return `<span class="bit a-burst" style="--a:${a}deg;--r:${r}px;--rot:${rot}deg;animation-delay:${(i * 0.025).toFixed(3)}s">${inner}</span>`;
  }).join('');
}
function showSaved(e, doneGoal, cur) {
  const c = catOf(e.cat);
  const amt = moneyS(e.cents);
  const T = `<text x="120" y="238" text-anchor="middle" font-family="Material Symbols Rounded" font-size="240" style="font-variation-settings:'FILL' 1,'wght' 500,'opsz' 48;font-feature-settings:'liga'">savings</text>`;
  let goalHtml = '';
  if (doneGoal) goalHtml = `<span class="saved-goal">${ms('check_circle', '', 'font-size:18px')}「${esc(doneGoal.name)}」存够了！</span>`;
  else if (cur) {
    const col = GCOLORS[cur.g.color], p = Math.floor(cur.pct * 100);
    goalHtml = `<a href="#/goals" class="saved-gcard" data-a="saved-done"><span class="ico" style="width:34px;height:34px;border-radius:11px;background:${col[2]};color:${col[1]}">${ms(GICONS[cur.g.icon][1], '', 'font-size:20px')}</span>
      <div style="display:flex;flex-direction:column;gap:6px;width:170px"><div style="display:flex;justify-content:space-between;gap:8px;font-size:13px"><span class="row-t" style="font-size:13px;font-weight:600">${esc(cur.g.name)}</span><b class="num" style="color:${col[1]}">${p}%</b></div>
      <div class="prog" style="height:5px"><div style="width:${(cur.pct * 100).toFixed(1)}%;background:${col[1]}"></div></div></div></a>`;
  }
  const el = document.createElement('div');
  el.className = 'saved';
  el.innerHTML = `<div class="saved-in">
    <div class="stage" role="img" aria-label="小猪被装满，开心地晃了晃">
      <div class="p-halo a-halo"></div>
      ${bitsHtml()}
      <span class="p-plus a-plus">+¥${amt}</span>
      <div class="p-pig a-hop">
        <svg width="240" height="240" viewBox="0 0 240 240" aria-hidden="true">
          <defs><clipPath id="pigClip">${T}</clipPath>
          <linearGradient id="shineG" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
          <circle cx="159.5" cy="98" r="12" fill="#FFFFFF"/>
          ${T.replace('<text ', '<text fill="#DDF1E7" ')}
          <g clip-path="url(#pigClip)">
            <g class="a-rise"><g class="a-wave"><path d="${WAVE}" fill="#12A06F"/></g></g>
            <rect class="a-shine" x="0" y="-20" width="70" height="280" fill="url(#shineG)"/>
          </g>
        </svg>
      </div>
    </div>
    <div class="saved-t a-in">
      <span style="font-size:24px;font-weight:700">存进存钱罐了</span>
      <span style="font-size:15px;color:#6B7280">没花在${c.name}上的 <b class="num" style="color:#0F8A5F">¥${amt}</b></span>
      ${goalHtml}
    </div>
    <div class="saved-btns a-in">
      <button class="btn" data-a="saved-done">完成</button>
      <div style="display:flex;gap:10px">
        <button class="btn-line" data-a="saved-undo">${ms('undo', 'o')}撤销这笔</button>
        <button class="btn-line" data-a="saved-edit" style="color:#0F8A5F">${ms('edit', 'o')}改金额/备注</button>
      </div>
    </div></div>`;
  document.body.appendChild(el);
  if (navigator.vibrate) setTimeout(() => navigator.vibrate(18), 1500);
}

/* ---------- 点一条记录：详情 + 修改 / 删除 ---------- */
function entrySheet(e) {
  const c = catOf(e.cat), d = new Date(e.ts);
  const when = `${d.getMonth() + 1} 月 ${d.getDate()} 日 周${WD[d.getDay()]} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  const bg = document.createElement('div');
  bg.className = 'sheet-bg';
  bg.innerHTML = `<div class="qsheet" style="gap:18px">
    <span class="grab"></span>
    <div style="display:flex;align-items:center;gap:12px">
      <span class="ico" style="width:46px;height:46px;border-radius:15px;background:${c.bg};color:${c.c}">${ms(c.icon, '', 'font-size:26px')}</span>
      <div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:2px"><span class="row-t" style="font-size:17px;font-weight:700">${esc(e.note || '没花在' + c.name + '上')}</span><span class="row-s">${c.name} · ${when}</span></div>
      <button class="es-x" data-q="close" aria-label="关闭">${ms('close', 'o')}</button>
    </div>
    <div class="es-amt"><span class="h-sub">这次守住</span><span class="amt-big" style="color:var(--green-d)"><span style="font-size:24px">+¥</span><span style="font-size:48px">${money(e.cents)}</span></span></div>
    <div style="display:flex;gap:10px">
      <button class="es-btn" data-q="edit">${ms('edit', 'o')}修改</button>
      <button class="es-btn danger" data-q="del">${ms('delete', 'o')}<span>删除</span></button>
    </div>
  </div>`;
  const close = () => bg.remove();
  bg.addEventListener('click', ev => {
    if (ev.target === bg) return close();
    const b = ev.target.closest('[data-q]'); if (!b) return;
    const q = b.dataset.q;
    if (q === 'close') return close();
    if (q === 'edit') { close(); editEntry(e, route()); return; }
    if (q === 'del') {
      if (!b.classList.contains('arm')) { b.classList.add('arm'); b.querySelector('span:last-child').textContent = '再点一次删除'; return; }
      db.entries = db.entries.filter(x => x.id !== e.id); persist(); close(); render(true); toast('已删除');
    }
  });
  document.body.appendChild(bg);
}

/* ---------- 点快捷卡片：选金额并存入 ---------- */
function quickSheet(id) {
  const c = catOf(id);
  let a = '0';
  const bg = document.createElement('div');
  bg.className = 'sheet-bg';
  bg.innerHTML = `<div class="qsheet">
    <span class="grab"></span>
    <div style="display:flex;align-items:center;gap:12px">
      <span class="ico" style="width:46px;height:46px;border-radius:15px;background:${c.bg};color:${c.c}">${ms(c.icon, '', 'font-size:26px')}</span>
      <div style="flex:1;display:flex;flex-direction:column;gap:2px"><span style="font-size:17px;font-weight:700">忍住了${c.name}</span><span class="row-s">这次省下多少？</span></div>
      <button class="es-x" data-q="cancel" aria-label="关闭">${ms('close', 'o')}</button>
    </div>
    <div class="amt-big" style="justify-content:center;padding:6px 0 2px"><span style="font-size:26px;color:#6B7280">¥</span><span id="qs-v" style="font-size:56px">0</span><span class="caret"></span></div>
    <div class="keys">${['1','2','3','4','5','6','7','8','9','.','0','del'].map(k => `<button class="key${k === '.' || k === 'del' ? ' plain' : ''}" data-q="key" data-k="${k}" aria-label="${k === 'del' ? '删除' : k}">${k === 'del' ? ms('backspace', 'o') : k}</button>`).join('')}</div>
    <button class="btn" data-q="save" id="qs-save" disabled>${ms('savings')}存进存钱罐</button>
  </div>`;
  const close = () => bg.remove();
  const v = bg.querySelector('#qs-v'), sv = bg.querySelector('#qs-save');
  bg.addEventListener('click', ev => {
    if (ev.target === bg) return close();
    const b = ev.target.closest('[data-q]'); if (!b) return;
    const q = b.dataset.q;
    if (q === 'cancel') return close();
    if (q === 'key') {
      const k = b.dataset.k;
      if (k === 'del') a = a.length > 1 ? a.slice(0, -1) : '0';
      else if (k === '.') { if (!a.includes('.')) a += '.'; }
      else if (a === '0') a = k;
      else if (a.includes('.')) { if (a.split('.')[1].length < 2) a += k; }
      else if (a.length < 6) a += k;
      v.textContent = a; sv.disabled = !parseAmt(a);
      return;
    }
    if (q === 'save') {
      const cents = parseAmt(a);
      if (!cents) return;
      close(); addEntry(cents, id, '');
    }
  });
  document.body.appendChild(bg);
}

/* ---------- 统计 ---------- */
function periodInfo(p) {
  const now = new Date();
  if (p === 'week') {
    const s = weekStart(now), e = addDays(s, 7);
    const buckets = []; for (let i = 0; i < 7; i++) { const d = addDays(s, i); buckets.push({ a: +d, b: +addDays(d, 1), l: '周' + WD[d.getDay()], cur: dkey(d) === dkey(now), fut: d > now }); }
    return { title: '本周守住', s, e, prevS: addDays(s, -7), cmpL: '比上周同期', buckets };
  }
  if (p === 'year') {
    const s = new Date(now.getFullYear(), 0, 1), e = new Date(now.getFullYear() + 1, 0, 1);
    const buckets = []; for (let m = 0; m < 12; m++) { const a = new Date(now.getFullYear(), m, 1); buckets.push({ a: +a, b: +new Date(now.getFullYear(), m + 1, 1), l: String(m + 1), cur: m === now.getMonth(), fut: a > now }); }
    return { title: now.getFullYear() + ' 年守住', s, e, prevS: new Date(now.getFullYear() - 1, 0, 1), cmpL: '比去年同期', buckets };
  }
  const s = new Date(now.getFullYear(), now.getMonth(), 1), e = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  const buckets = [];
  for (let i = 0; i < 5; i++) {
    const a = addDays(s, i * 7); if (a >= e) break;
    const b = i === 4 ? e : addDays(s, i * 7 + 7);
    buckets.push({ a: +a, b: +(b > e ? e : b), l: '第' + (i + 1) + '周', cur: now >= a && now < b, fut: a > now });
  }
  return { title: (now.getMonth() + 1) + ' 月守住', s, e, prevS: new Date(now.getFullYear(), now.getMonth() - 1, 1), cmpL: '比上月同期', buckets };
}
function vStats() {
  const p = ui.stats.p, P = periodInfo(p), now = Date.now();
  const sum = sumRange(+P.s, +P.e);
  const prev = sumRange(+P.prevS, +P.prevS + (now - P.s));
  const cnt = inRange(+P.s, +P.e).length;
  const vals = P.buckets.map(b => sumRange(b.a, b.b));
  const max = Math.max(...vals, 1);
  const cols = `grid-template-columns:repeat(${P.buckets.length},minmax(0,1fr));gap:${P.buckets.length > 7 ? 8 : 16}px`;
  const diff = sum - prev;
  const badge = diff >= 0
    ? `<span class="badge" style="background:#E7F6EF;color:#0F8A5F">${ms('trending_up')}${P.cmpL} +¥${moneyS(diff)}</span>`
    : `<span class="badge" style="background:#F1F2F4;color:#6B7280">${ms('trending_down')}${P.cmpL} -¥${moneyS(-diff)}</span>`;

  const byCat = {};
  inRange(+P.s, +P.e).forEach(e => { const b = byCat[e.cat] || (byCat[e.cat] = { n: 0, c: 0 }); b.n++; b.c += e.cents; });
  const rank = Object.keys(byCat).map(k => ({ cat: catOf(k), ...byCat[k] })).sort((a, b) => b.c - a.c);
  const rmax = rank.length ? rank[0].c : 1;

  return `<div class="page">
    <div class="top"><span class="h-title">统计</span>
      <div class="seg">${[['week','周'],['month','月'],['year','年']].map(([k, l]) => `<button class="${p === k ? 'on' : ''}" data-a="period" data-p="${k}">${l}</button>`).join('')}</div></div>
    <div class="card" style="padding:20px 20px 16px;display:flex;flex-direction:column;gap:18px">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px">
        <div style="display:flex;flex-direction:column;gap:6px"><span class="h-sub">${P.title}</span>
          <div class="big"><span style="font-size:22px;color:#6B7280">¥</span><span style="font-size:46px">${moneyS(sum)}</span></div></div>
        <div style="display:flex;flex-direction:column;align-items:flex-end;gap:8px">${badge}<span class="mut2" style="font-size:12px">共 ${cnt} 次</span></div>
      </div>
      <div style="display:flex;flex-direction:column;gap:8px">
        <div class="bars" style="${cols}">${P.buckets.map((b, i) => `<div class="${b.cur ? 'on' : b.fut ? 'fut' : ''}" style="height:${b.fut ? 4 : Math.max(3, vals[i] / max * 100)}%">${b.cur && vals[i] ? `<span>¥${moneyS(vals[i])}</span>` : ''}</div>`).join('')}</div>
        <div class="bar-l" style="${cols}">${P.buckets.map(b => `<span class="${b.cur ? 'on' : ''}">${b.cur && p !== 'year' ? (p === 'week' ? '今天' : '本周') : b.l}</span>`).join('')}</div>
      </div>
    </div>
    <div class="card" style="padding:18px 18px 8px">
      <div class="sec-h"><span class="sec-t">忍住最多的</span><span class="mut2" style="font-size:12px">按金额</span></div>
      ${rank.length ? `<div style="display:flex;flex-direction:column;margin-top:8px">${rank.map(r => `<div class="rank">
        <span class="ico" style="width:42px;height:42px;background:${r.cat.bg};color:${r.cat.c}">${ms(r.cat.icon, '', 'font-size:22px')}</span>
        <div style="display:flex;flex-direction:column;gap:7px"><div style="display:flex;justify-content:space-between;font-size:15px;font-weight:500"><span>${r.cat.name}</span><span class="mut2" style="font-size:12px;font-weight:400">${r.n} 次</span></div>
        <div class="prog" style="background:#F1F2F4"><div style="width:${Math.max(4, r.c / rmax * 100)}%;background:${r.cat.c}"></div></div></div>
        <span class="num" style="font-weight:700;font-size:15px;text-align:right">¥${moneyS(r.c)}</span></div>`).join('')}</div>` : `<div class="empty">这段时间还没有记录</div>`}
    </div>
    ${insight()}
  </div>${tabbar('stats')}`;
}
function insight() {
  let text;
  if (db.entries.length < 5) {
    text = `再记 <b class="num">${5 - db.entries.length}</b> 次，这里会告诉你最容易在什么时候忍不住。`;
  } else {
    const m = {};
    db.entries.forEach(e => { const k = new Date(e.ts).getDay() + '|' + e.cat; const b = m[k] || (m[k] = { n: 0, c: 0 }); b.n++; b.c += e.cents; });
    const [k, b] = Object.entries(m).sort((x, y) => y[1].n - x[1].n || y[1].c - x[1].c)[0];
    const [wd, cat] = k.split('|');
    const c = catOf(cat);
    text = `周${WD[wd]}最容易${c.verb}（${b.n} 次）。提前准备一下，每次能守住约 <b class="num" style="color:#111827">¥${moneyS(Math.round(b.c / b.n))}</b>。`;
  }
  return `<div class="card" style="display:flex;align-items:center;gap:12px;padding:14px 16px;border-radius:20px">
    <span class="ico" style="width:38px;height:38px;border-radius:12px;background:#FDF4D9;color:#C98A00">${ms('lightbulb', '', 'font-size:22px')}</span>
    <span style="flex:1;font-size:14px;line-height:1.5;color:#374151">${text}</span></div>`;
}

/* ---------- 目标 ---------- */
function vGoals() {
  const gs = goalState();
  const cur = gs.find(o => !o.g.done);
  const others = gs.filter(o => o !== cur && !o.g.done);
  const done = gs.filter(o => o.g.done);
  let main = '';
  if (cur) {
    const g = cur.g, col = GCOLORS[g.color];
    const left = daysLeft(g.deadline), remain = g.cents - cur.saved;
    const R = 63, C = 2 * Math.PI * R;
    const mst = milestones(cur);
    const pct = cur.pct;
    const per = left > 0 ? Math.ceil(remain / left / 100) : 0;
    const tipTxt = left > 0
      ? `每天守住 <b class="num" style="color:#111827">¥${per.toLocaleString('en-US')}</b>，就能在 ${md(parseDay(g.deadline))}前存够`
      : `已过目标日，还差 <b class="num" style="color:#111827">¥${moneyS(remain)}</b>，加油`;
    const nextIdx = [0.25, 0.5, 0.75, 1].findIndex(p => pct < p);
    main = `<div class="card" style="padding:20px;display:flex;flex-direction:column;gap:20px">
      <div style="display:flex;align-items:center;gap:12px">
        <span class="ico" style="width:46px;height:46px;border-radius:15px;background:${col[2]};color:${col[1]}">${ms(GICONS[g.icon][1], '', 'font-size:26px')}</span>
        <div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:2px"><span class="row-t" style="font-size:17px;font-weight:700">${esc(g.name)}</span>
          <span style="display:flex;align-items:center;gap:4px;font-size:12px;color:#9CA3AF">${ms('event', 'o', 'font-size:15px')}${md(parseDay(g.deadline))} · ${left > 0 ? '还有 ' + left + ' 天' : left === 0 ? '就是今天' : '已过 ' + (-left) + ' 天'}</span></div>
        <button class="icon-btn" style="width:36px;height:36px;border:0;background:#F1F2F4;color:#6B7280" data-a="gmenu" data-id="${g.id}" aria-label="更多">${ms('more_horiz')}</button>
      </div>
      <div style="display:flex;align-items:center;gap:22px">
        <div class="ring"><svg width="148" height="148" viewBox="0 0 148 148" aria-hidden="true"><circle cx="74" cy="74" r="${R}" fill="none" stroke="#EEF0F3" stroke-width="12"/>${pct > 0 ? `<circle cx="74" cy="74" r="${R}" fill="none" stroke="${col[1]}" stroke-width="12" stroke-linecap="round" stroke-dasharray="${(C * pct).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 74 74)"/>` : ''}</svg>
          <div class="ring-c"><span class="num" style="font-weight:800;font-size:36px;letter-spacing:-1.2px;line-height:1">${Math.floor(pct * 100)}<span style="font-size:18px;color:#6B7280">%</span></span><span style="font-size:12px;color:#9CA3AF;margin-top:4px">已完成</span></div></div>
        <div style="flex:1;display:flex;flex-direction:column;gap:14px;min-width:0">
          <div style="display:flex;flex-direction:column;gap:2px"><span class="mut2" style="font-size:12px">已存</span><span class="num" style="font-weight:800;font-size:24px;letter-spacing:-.6px">¥${moneyS(cur.saved)}</span></div>
          <div style="height:1px;background:#EEF0F3"></div>
          <div style="display:flex;gap:16px">
            <div style="display:flex;flex-direction:column;gap:2px"><span class="mut2" style="font-size:12px">还差</span><span class="num" style="font-weight:700;font-size:16px;color:#374151">¥${moneyS(remain)}</span></div>
            <div style="display:flex;flex-direction:column;gap:2px"><span class="mut2" style="font-size:12px">目标</span><span class="num" style="font-weight:700;font-size:16px;color:#374151">¥${moneyS(g.cents)}</span></div>
          </div>
        </div>
      </div>
      <div style="display:flex;flex-direction:column;gap:8px">
        <div class="ms-dots">
          <div style="position:absolute;left:11px;right:11px;height:4px;border-radius:2px;background:#EEF0F3"></div>
          <div style="position:absolute;left:11px;width:calc((100% - 22px) * ${Math.min(1, pct).toFixed(3)});height:4px;border-radius:2px;background:${col[1]}"></div>
          <div style="position:relative;display:flex;justify-content:space-between;width:100%">${[0, 1, 2, 3].map(i => mst[i] ? `<span class="dot" style="background:${col[1]}">${ms('check')}</span>` : `<span class="dot" style="background:#fff;box-shadow:inset 0 0 0 3px ${i === nextIdx ? col[1] : '#E5E7EB'}"></span>`).join('')}</div>
        </div>
        <div style="display:flex;justify-content:space-between;font-size:11px;color:#9CA3AF">${[25, 50, 75, 100].map((p, i) => `<span style="width:72px;text-align:${i === 0 ? 'left' : i === 3 ? 'right' : 'center'};${i === nextIdx ? 'color:' + col[1] + ';font-weight:700' : ''}">${p}%${mst[i] ? ' · ' + mdShort(new Date(mst[i])) : i === nextIdx ? ' 下一站' : ''}</span>`).join('')}</div>
      </div>
      <div class="tip" style="background:${col[3]}">${ms('trending_up', '', 'color:' + col[1])}<span>${tipTxt}</span></div>
    </div>`;
  } else {
    main = `<div class="card empty" style="display:flex;flex-direction:column;align-items:center;gap:12px;padding:32px 20px">
      <span class="ico" style="width:56px;height:56px;border-radius:18px;background:#E7F6EF;color:#12A06F">${ms('flag', '', 'font-size:30px')}</span>
      <span style="font-size:16px;font-weight:600;color:#111827">${done.length ? '目标都达成了！' : '还没有目标'}</span>
      <span>给忍住的钱一个去处：旅行、新耳机、应急金…</span>
      <a href="#/goal-new" class="dark-pill" style="margin-top:6px">${ms('add')}新目标</a></div>`;
  }
  const row = o => {
    const g = o.g, col = GCOLORS[g.color];
    return `<button class="row" data-a="gmenu" data-id="${g.id}" style="gap:14px">
      <span class="ico" style="width:44px;height:44px;background:${col[2]};color:${col[1]}">${ms(GICONS[g.icon][1], '', 'font-size:24px')}</span>
      <div class="row-m" style="gap:7px">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><span class="row-t" style="font-weight:600">${esc(g.name)}</span>${g.done ? `<span class="badge" style="background:#E7F6EF;color:#0F8A5F;padding:2px 8px 2px 5px">${ms('check_circle', '', 'font-size:14px')}已达成</span>` : `<span class="num mut2" style="font-size:13px;font-weight:600;white-space:nowrap">¥${moneyS(o.saved)} / ¥${moneyS(g.cents)}</span>`}</div>
        <div class="prog"><div style="width:${(o.pct * 100).toFixed(1)}%;background:${g.done ? '#12A06F' : col[1]}"></div></div>
        <span class="row-s">${g.done ? '¥' + moneyS(g.cents) + ' · ' + md(new Date(g.done)) + '完成' : '排在「' + esc(cur ? cur.g.name : '') + '」之后'}</span>
      </div></button>`;
  };
  const rest = others.concat(done);
  return `<div class="page">
    <div class="top"><span class="h-title">我的目标</span>${db.goals.length ? `<a href="#/goal-new" class="dark-pill">${ms('add')}新目标</a>` : ''}</div>
    ${main}
    ${rest.length ? `<div class="sec" style="gap:4px"><div class="sec-h" style="margin-bottom:6px"><span class="sec-t">其他目标</span><span class="mut2" style="font-size:12px">按顺序存</span></div><div class="list">${rest.map(row).join('')}</div></div>` : ''}
  </div>${tabbar('goals')}`;
}
function goalMenu(id) {
  const gs = goalState();
  const o = gs.find(x => x.g.id === id); if (!o) return;
  const cur = gs.find(x => !x.g.done);
  const acts = [];
  if (!o.g.done && cur && cur.g.id !== id) acts.push(['设为当前目标', () => {
    const i = db.goals.indexOf(o.g), j = db.goals.indexOf(cur.g);
    db.goals.splice(i, 1); db.goals.splice(j, 0, o.g); persist(); render(true); toast('已设为当前目标');
  }]);
  acts.push(['删除目标', () => {
    if (!confirm('删除目标「' + o.g.name + '」？记过的钱不会丢。')) return;
    db.goals = db.goals.filter(g => g.id !== id); persist(); render(true);
  }, 'danger']);
  sheet(o.g.name, acts);
}
function sheet(title, acts) {
  const bg = document.createElement('div');
  bg.className = 'sheet-bg';
  bg.innerHTML = `<div class="sheet"><div class="sheet-h">${esc(title)}</div>${acts.map((a, i) => `<button data-i="${i}" class="${a[2] || ''}">${esc(a[0])}</button>`).join('')}<button class="cancel" data-i="x">取消</button></div>`;
  bg.addEventListener('click', ev => {
    const b = ev.target.closest('button');
    if (!b && ev.target !== bg) return;
    bg.remove();
    if (b && b.dataset.i !== 'x') acts[+b.dataset.i][1]();
  });
  document.body.appendChild(bg);
}

/* ---------- 新建目标 ---------- */
function gnewInit() {
  const used = db.goals.map(g => g.color);
  ui.gnew = { name: '', amt: '', dur: 1, date: dkey(addMonths(new Date(), 3)), icon: 0, color: GCOLORS.findIndex((_, i) => !used.includes(i)) };
  if (ui.gnew.color < 0) ui.gnew.color = 0;
}
function gDeadline() {
  const s = ui.gnew;
  return s.dur === 3 ? s.date : dkey(addMonths(new Date(), DURS[s.dur][1]));
}
function vGoalNew() {
  if (!ui.gnew) gnewInit();
  const s = ui.gnew, col = GCOLORS[s.color];
  return `<div class="page full" style="gap:18px">
    <div class="top"><button class="icon-btn" data-a="back" aria-label="关闭">${ms('close', 'o')}</button><span class="bar-title">新目标</span><span class="spacer"></span></div>
    <div class="card" style="padding:18px;display:flex;align-items:center;gap:16px" id="gprev">${gPreview()}</div>
    <div style="display:grid;grid-template-columns:minmax(0,1.4fr) minmax(0,1fr);gap:10px">
      <label class="lbl">想存钱买什么<input class="inp" id="g-name" maxlength="16" placeholder="比如：新耳机" value="${esc(s.name)}" enterkeyhint="next"></label>
      <label class="lbl">目标金额<input class="inp num" id="g-amt" inputmode="decimal" placeholder="¥0" value="${esc(s.amt)}" style="font-weight:700" enterkeyhint="done"></label>
    </div>
    <div style="display:flex;flex-direction:column;gap:8px"><span class="h-sub">多久存够</span>
      <div class="seg lg">${DURS.map((d, i) => `<button class="${s.dur === i ? 'on' : ''}" data-a="dur" data-i="${i}">${d[0]}</button>`).join('')}<button class="${s.dur === 3 ? 'on' : ''}" data-a="dur" data-i="3">${ms('calendar_month', 'o', 'font-size:17px')}选日期</button></div>
      ${s.dur === 3 ? `<input type="date" class="inp num" id="g-date" value="${s.date}" min="${dkey(addDays(new Date(), 1))}">` : ''}
    </div>
    <div class="card" style="padding:16px 16px 18px;display:flex;flex-direction:column;gap:12px">
      <span class="h-sub">图标</span>
      <div class="gicons">${GICONS.map((g, i) => `<button class="gicon" data-a="gicon" data-i="${i}" aria-label="${g[0]}" style="${i === s.icon ? `background:${col[2]};color:${col[1]};box-shadow:inset 0 0 0 2px ${col[1]}` : ''}">${ms(g[1])}</button>`).join('')}</div>
      <span class="h-sub" style="margin-top:6px">颜色</span>
      <div class="swatches">${GCOLORS.map((c, i) => `<button class="sw" data-a="gcolor" data-i="${i}" aria-label="${c[0]}" style="background:${c[1]};${i === s.color ? `box-shadow:0 0 0 3px #fff,0 0 0 5px ${c[1]}` : ''}">${i === s.color ? ms('check') : ''}</button>`).join('')}</div>
    </div>
    <button class="btn" data-a="gcreate" style="margin-top:auto">创建目标</button>
  </div>`;
}
function parseAmt(s) {
  const n = parseFloat(String(s).replace(/[^\d.]/g, ''));
  return isFinite(n) && n > 0 ? Math.round(n * 100) : 0;
}
function gPreview() {
  const s = ui.gnew, col = GCOLORS[s.color];
  const cents = parseAmt(s.amt);
  const dl = gDeadline(), left = daysLeft(dl);
  const per = cents && left > 0 ? Math.ceil(cents / left / 100) : 0;
  return `<div style="position:relative;width:92px;height:92px;flex:none">
      <svg width="92" height="92" viewBox="0 0 92 92" aria-hidden="true"><circle cx="46" cy="46" r="40" fill="none" stroke="#EEF0F3" stroke-width="8"/><circle cx="46" cy="46" r="40" fill="none" stroke="${col[1]}" stroke-width="8" stroke-linecap="round" stroke-dasharray="6 251.3" transform="rotate(-90 46 46)"/></svg>
      <span style="position:absolute;inset:20px;border-radius:17px;background:${col[2]};color:${col[1]};display:grid;place-items:center">${ms(GICONS[s.icon][1], '', 'font-size:28px')}</span></div>
    <div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:4px">
      <span class="mut2" style="font-size:12px">预览</span>
      <span class="row-t" style="font-size:18px;font-weight:700">${esc(s.name) || '<span class="mut2">目标名称</span>'}</span>
      <span class="num mut" style="font-size:14px;font-weight:600">¥0 / ¥${cents ? moneyS(cents) : '—'}</span>
      <span style="display:flex;align-items:center;gap:4px;font-size:12px;color:${col[1]};font-weight:600">${ms('trending_up', '', 'font-size:15px')}${per ? `每天守住约 ¥${per.toLocaleString('en-US')}，${md(parseDay(dl))}前存够` : `${md(parseDay(dl))}前存够`}</span></div>`;
}
function updPreview() { const el = document.getElementById('gprev'); if (el) el.innerHTML = gPreview(); }

/* ---------- 我的 / 记录 ---------- */
function vMe() {
  const gs = goalState();
  const first = db.entries.length ? new Date(Math.min(...db.entries.map(e => e.ts))) : null;
  const standalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  const item = (a, icon, bg, fg, t, s, extra) => `<button class="row" data-a="${a}"><span class="ico" style="background:${bg};color:${fg}">${ms(icon)}</span><div class="row-m"><span class="row-t">${t}</span>${s ? `<span class="row-s">${s}</span>` : ''}</div>${extra || ms('chevron_right', 'o', 'font-size:22px;color:#9CA3AF')}</button>`;
  return `<div class="page">
    <div class="top"><span class="h-title">我的</span></div>
    <div class="stat4">
      <div><span class="h-sub">累计守住</span><b>¥${moneyS(total())}</b></div>
      <div><span class="h-sub">记录次数</span><b>${db.entries.length}</b></div>
      <div><span class="h-sub">达成目标</span><b>${gs.filter(o => o.g.done).length}</b></div>
      <div><span class="h-sub">开始于</span><b style="font-size:18px">${first ? first.getFullYear() + '/' + (first.getMonth() + 1) + '/' + first.getDate() : '—'}</b></div>
    </div>
    ${standalone ? '' : `<div class="card" style="padding:16px;display:flex;gap:12px;align-items:flex-start">
      <span class="ico" style="width:36px;height:36px;border-radius:11px;background:#EAF1FB;color:#3B6FB6">${ms('ios_share', '', 'font-size:20px')}</span>
      <div style="display:flex;flex-direction:column;gap:4px;font-size:13px;color:#374151;line-height:1.5"><b style="font-size:15px;color:#111827">添加到主屏幕</b>在 Safari 里点底部的「分享」按钮，选「添加到主屏幕」，以后就能像 App 一样全屏打开，没网也能用。</div></div>`}
    <div class="card menu" style="padding:0">
      ${item('nav-history', 'history', '#F1F2F4', '#374151', '全部记录', db.entries.length + ' 条')}
      ${item('export', 'download', '#E7F6EF', '#0F8A5F', '导出备份', '存成一个文件，换手机时用')}
      ${item('import', 'upload', '#EAF1FB', '#3B6FB6', '导入备份', '会替换当前所有数据')}
      ${item('wipe', 'delete', '#FDECEC', '#DC2626', '<span style="color:#DC2626">清空所有数据</span>', '')}
    </div>
    <div style="text-align:center;font-size:12px;color:#9CA3AF;line-height:1.7">数据只保存在这台手机上，不会上传。<br>建议偶尔导出一份备份。</div>
    <input type="file" id="imp" accept="application/json,.json" hidden>
  </div>${tabbar('me')}`;
}
function vHistory() {
  const es = db.entries.slice().sort((a, b) => b.ts - a.ts);
  const groups = [];
  es.forEach(e => { const k = dkey(new Date(e.ts)); let g = groups[groups.length - 1]; if (!g || g.k !== k) groups.push(g = { k, d: new Date(e.ts), items: [], sum: 0 }); g.items.push(e); g.sum += e.cents; });
  const today = dkey(new Date()), yest = dkey(addDays(new Date(), -1));
  return `<div class="page">
    <div class="top"><button class="icon-btn" data-a="back" aria-label="返回">${ms('arrow_back', 'o')}</button><span class="bar-title">全部记录</span><span class="spacer"></span></div>
    ${groups.length ? groups.map(g => `<div class="sec" style="gap:6px"><div class="day-h"><span>${g.k === today ? '今天' : g.k === yest ? '昨天' : md(g.d) + ' 周' + WD[g.d.getDay()]}</span><span class="num" style="font-weight:700">+¥${moneyS(g.sum)}</span></div>
      <div class="card list" style="padding:2px 16px">${g.items.map(rowEntry).join('')}</div></div>`).join('') : '<div class="card empty">还没有记录</div>'}
    <div style="text-align:center;font-size:12px;color:#9CA3AF">点一条记录可以删除</div>
  </div>${tabbar('')}`;
}

async function doExport() {
  const name = '忍住备份-' + dkey(new Date()) + '.json';
  const blob = new Blob([JSON.stringify(db, null, 1)], { type: 'application/json' });
  try {
    const file = new File([blob], name, { type: 'application/json' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: name }); return; }
  } catch (e) { if (e && e.name === 'AbortError') return; }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
function doImport(file) {
  const r = new FileReader();
  r.onload = () => {
    try {
      const d = JSON.parse(r.result);
      if (!d || !Array.isArray(d.entries) || !Array.isArray(d.goals)) throw 0;
      const ok = d.entries.every(e => e && typeof e.cents === 'number' && typeof e.ts === 'number');
      if (!ok) throw 0;
      if (!confirm(`导入 ${d.entries.length} 条记录、${d.goals.length} 个目标，替换当前数据？`)) return;
      db = { v: 1, entries: d.entries, goals: d.goals }; persist(); render(); toast('导入完成');
    } catch (e) { toast('文件格式不对'); }
  };
  r.readAsText(file);
}

/* ---------- 事件 ---------- */
const VIEWS = { home: vHome, add: vAdd, stats: vStats, goals: vGoals, 'goal-new': vGoalNew, me: vMe, history: vHistory };
const AFTER = {
  add() {
    const n = document.getElementById('note');
    n.addEventListener('input', () => { ui.add.note = n.value; document.getElementById('chips').innerHTML = chipsHtml(); });
  },
  'goal-new'() {
    const nm = document.getElementById('g-name'), am = document.getElementById('g-amt'), dt = document.getElementById('g-date');
    nm.addEventListener('input', () => { ui.gnew.name = nm.value; updPreview(); });
    am.addEventListener('input', () => { ui.gnew.amt = am.value; updPreview(); });
    if (dt) dt.addEventListener('change', () => { if (dt.value) { ui.gnew.date = dt.value; updPreview(); } });
  },
  me() {
    const f = document.getElementById('imp');
    f.addEventListener('change', () => { if (f.files[0]) doImport(f.files[0]); f.value = ''; });
  }
};
function editEntry(e, ret) {
  ui.add = { a: amtStr(e.cents), cat: Math.max(0, CATS.findIndex(c => c.id === e.cat)), note: e.note || '', editId: e.id, ret };
  if (route() === 'add') render(); else go('add');
}
function back(fallback) { if (history.length > 1) history.back(); else go(fallback || 'home'); }

const ACT = {
  back() { back(); },
  quick(d) { quickSheet(d.cat); },
  cat(d) { ui.add.cat = +d.i; document.getElementById('cats').innerHTML = catsHtml(); },
  chip(d) { ui.add.note = ui.add.note === d.t ? '' : d.t; document.getElementById('note').value = ui.add.note; document.getElementById('chips').innerHTML = chipsHtml(); },
  key(d) { pressKey(d.k); },
  save() {
    const cents = parseAmt(ui.add.a);
    if (!cents) { const a = document.getElementById('amt'); a.classList.remove('shake'); void a.offsetWidth; a.classList.add('shake'); return; }
    const note = (document.getElementById('note') || {}).value || '';
    if (ui.add.editId) {
      const e = db.entries.find(x => x.id === ui.add.editId);
      const ret = ui.add.ret || 'home', catId = CATS[ui.add.cat].id;
      ui.add = { a: '0', cat: 0, note: '' };
      if (e) { e.cents = cents; e.cat = catId; e.note = note.trim().slice(0, 40); persist(); goalState(); toast('已修改'); }
      location.replace('#/' + ret);
      return;
    }
    addEntry(cents, CATS[ui.add.cat].id, note);
    ui.add = { a: '0', cat: ui.add.cat, note: '' };
  },
  'saved-done'(d, el) {
    el.closest('.saved').remove();
    lastSaved = null;
    const to = el.getAttribute('href') === '#/goals' ? 'goals' : 'home';
    if (route() === 'add') location.replace('#/' + to);
    else if (to === 'goals') go('goals'); else render(true);
  },
  'saved-undo'(d, el) {
    el.closest('.saved').remove();
    const ls = lastSaved; lastSaved = null;
    if (!ls) return;
    const e = db.entries.find(x => x.id === ls.id);
    db.entries = db.entries.filter(x => x.id !== ls.id);
    if (ls.doneId) { const g = db.goals.find(x => x.id === ls.doneId); if (g) g.done = null; }
    persist();
    if (route() === 'add' && e) { ui.add = { a: amtStr(e.cents), cat: Math.max(0, CATS.findIndex(c => c.id === e.cat)), note: e.note }; render(); }
    else render(true);
    toast('已撤销这笔');
  },
  'saved-edit'(d, el) {
    el.closest('.saved').remove();
    const ls = lastSaved; lastSaved = null;
    const e = ls && db.entries.find(x => x.id === ls.id); if (!e) return;
    editEntry(e, route() === 'add' ? 'home' : route());
  },
  entry(d) {
    const e = db.entries.find(x => x.id === d.id); if (!e) return;
    const c = catOf(e.cat);
    entrySheet(e);
  },
  period(d) { ui.stats.p = d.p; render(true); },
  gmenu(d) { goalMenu(d.id); },
  dur(d) { ui.gnew.dur = +d.i; render(true); },
  gicon(d) { ui.gnew.icon = +d.i; render(true); },
  gcolor(d) { ui.gnew.color = +d.i; render(true); },
  gcreate() {
    const s = ui.gnew, cents = parseAmt(s.amt);
    if (!s.name.trim()) { document.getElementById('g-name').focus(); toast('写一下想存钱买什么'); return; }
    if (!cents) { document.getElementById('g-amt').focus(); toast('填一个目标金额'); return; }
    if (daysLeft(gDeadline()) < 1) { toast('目标日要在今天之后'); return; }
    db.goals.push({ id: uid(), name: s.name.trim(), cents, icon: s.icon, color: s.color, deadline: gDeadline(), created: Date.now(), done: null });
    persist(); goalState(); ui.gnew = null;
    location.replace('#/goals');
  },
  'nav-history'() { go('history'); },
  export() { doExport(); },
  import() { document.getElementById('imp').click(); },
  wipe() {
    if (!db.entries.length && !db.goals.length) { toast('现在没有数据'); return; }
    if (!confirm('清空所有记录和目标？此操作无法撤销，建议先导出备份。')) return;
    if (!confirm('真的要清空吗？')) return;
    db = { v: 1, entries: [], goals: [] }; persist(); render(); toast('已清空');
  }
};
document.addEventListener('click', ev => {
  const el = ev.target.closest('[data-a]');
  if (!el) return;
  const f = ACT[el.dataset.a];
  if (f) { ev.preventDefault(); f(el.dataset, el); }
});
window.addEventListener('pageshow', e => { if (e.persisted) render(true); });
/* 跨天打开时刷新「今天」相关数字 */
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && !document.querySelector('.saved,.sheet-bg') && !['add', 'goal-new'].includes(route())) render(true); });
/* 新建目标页每次进入都重置 */
window.addEventListener('hashchange', () => {
  if (route() !== 'goal-new') ui.gnew = null;
  if (route() !== 'add' && ui.add.editId) ui.add = { a: '0', cat: 0, note: '' };
});

/* 物理键盘输入金额（桌面调试用） */
document.addEventListener('keydown', ev => {
  if (route() !== 'add' || ev.target.tagName === 'INPUT') return;
  if (/^[0-9.]$/.test(ev.key)) pressKey(ev.key);
  else if (ev.key === 'Backspace') pressKey('del');
  else if (ev.key === 'Enter') ACT.save();
});

render();

/* ---------- 离线 ---------- */
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}
