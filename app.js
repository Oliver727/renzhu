'use strict';

/* ---------- 常量 ---------- */
const KEY = 'renzhu.v1';
const CATS = [
  { id: 'takeout', name: '外卖', icon: 'restaurant',     c: '#FF9500', bg: '#FFF2E0', amt: 35, verb: '想点外卖' },
  { id: 'tea',     name: '奶茶', icon: 'local_drink',    c: '#FF2D55', bg: '#FFE6EB', amt: 18, verb: '想买奶茶' },
  { id: 'coffee',  name: '咖啡', icon: 'local_cafe',     c: '#007AFF', bg: '#E0EFFF', amt: 25, verb: '想买咖啡' },
  { id: 'taxi',    name: '打车', icon: 'local_taxi',     c: '#FFB800', bg: '#FFF6E0', amt: 30, verb: '想打车' },
  { id: 'snack',   name: '零食', icon: 'cookie',         c: '#30B0C7', bg: '#E6F6F8', amt: 15, verb: '想买零食' },
  { id: 'shop',    name: '网购', icon: 'shopping_bag',   c: '#AF52DE', bg: '#F5EAFB', amt: 99, verb: '想网购' },
  { id: 'game',    name: '游戏', icon: 'sports_esports', c: '#5856D6', bg: '#EBEBFA', amt: 30, verb: '想充游戏' },
  { id: 'other',   name: '其他', icon: 'more_horiz',     c: '#8E8E93', bg: '#F2F2F7', amt: 20, verb: '想花钱' },
  /* 以下只在花费账本里出现 */
  { id: 'food',    name: '餐饮', icon: 'rice_bowl',         c: '#FF6B2C', bg: '#FFEDE4', amt: 40, sp: 1 },
  { id: 'grocery', name: '买菜', icon: 'grocery',           c: '#34C759', bg: '#E6F8EB', amt: 50, sp: 1 },
  { id: 'daily',   name: '日用', icon: 'household_supplies', c: '#00A3BF', bg: '#E0F5F8', amt: 30, sp: 1 },
  { id: 'transit', name: '交通', icon: 'directions_subway', c: '#0A84FF', bg: '#E0EFFF', amt: 5,  sp: 1 },
  { id: 'med',     name: '医疗', icon: 'medication',        c: '#FF3B30', bg: '#FFE8E6', amt: 50, sp: 1 },
  { id: 'cloth',   name: '服饰', icon: 'apparel',           c: '#BF5AF2', bg: '#F6EAFD', amt: 150, sp: 1 },
  { id: 'beauty',  name: '美妆', icon: 'face_retouching_natural', c: '#FF375F', bg: '#FFE6EC', amt: 100, sp: 1 },
  { id: 'bills',   name: '缴费', icon: 'receipt_long',      c: '#5E5CE6', bg: '#ECECFC', amt: 100, sp: 1 },
  { id: 'rent',    name: '住房', icon: 'home',              c: '#A2845E', bg: '#F4EFE8', amt: 1500, sp: 1 },
  { id: 'digital', name: '数码', icon: 'smartphone',        c: '#3A3A3C', bg: '#EDEDF0', amt: 300, sp: 1 },
  { id: 'fun',     name: '娱乐', icon: 'local_activity',    c: '#FF9F0A', bg: '#FFF3E0', amt: 60, sp: 1 },
  { id: 'sport',   name: '运动', icon: 'directions_run',    c: '#30D158', bg: '#E5F9EA', amt: 50, sp: 1 },
  { id: 'travel',  name: '旅行', icon: 'flight',            c: '#00C7BE', bg: '#E0F7F5', amt: 500, sp: 1 },
  { id: 'study',   name: '学习', icon: 'menu_book',         c: '#32ADE6', bg: '#E3F4FB', amt: 50, sp: 1 },
  { id: 'pet',     name: '宠物', icon: 'pets',              c: '#C69C6D', bg: '#F7F0E8', amt: 50, sp: 1 },
  { id: 'gift',    name: '人情', icon: 'redeem',            c: '#FF2D55', bg: '#FFE6EB', amt: 200, sp: 1 }
];
/* 花费账本的分类：常用的排前面，每页 8 个（两行），左右滑动翻页 */
const SPEND_ORDER = ['takeout', 'food', 'grocery', 'snack', 'tea', 'coffee', 'shop', 'daily',
  'taxi', 'transit', 'med', 'cloth', 'beauty', 'bills', 'rent', 'digital',
  'fun', 'game', 'sport', 'travel', 'study', 'pet', 'gift', 'other'];
const QUICK = ['takeout', 'tea', 'coffee', 'shop'];
const GICONS = [['旅行','flight'],['数码','smartphone'],['耳机','headphones'],['学习','school'],['礼物','redeem'],['应急','shield'],['家','home'],['出行','directions_car'],['游戏','sports_esports'],['其他','star']];
const GTPL = [['一次旅行', 0, 0, '机票、住宿、路上的吃喝'], ['新耳机', 2, 3, '想要很久的那一副'], ['新手机', 1, 2, '换掉用了好几年的旧手机'], ['应急金', 5, 1, '给自己留一笔安心钱']];
const GCOLORS = [['蓝','#2F80D1','#E8F2FC','#F2F7FD'],['绿','#12A06F','#E7F6EF','#F0FAF5'],['橙','#F2700F','#FFF0E6','#FFF7F1'],['紫','#7653D9','#F3EEFD','#F8F5FE'],['粉','#D8436E','#FCE8EE','#FDF3F6'],['金','#C98A00','#FDF4D9','#FEF9EB']];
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
/* 自绘 SVG 图标：目前只用于底部标签栏和目标旗子 */
const IC = {
  add: '<path d="M14 5v18M5 14h18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>',
  close: '<path d="M7.5 7.5l13 13M20.5 7.5l-13 13" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>',
  check: '<path d="M5.5 14.5l5.5 5.5L22.5 8" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>',
  chevron_right: '<path d="M11 5.5l8.5 8.5-8.5 8.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>',
  chevron_left: '<path d="M17 5.5L8.5 14l8.5 8.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>',
  arrow_back: '<path d="M12.5 6l-8 8 8 8M5 14h18.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>',
  arrow_upward: '<path d="M14 23.5V5M6.5 12.5L14 5l7.5 7.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>',
  arrow_downward: '<path d="M14 4.5V23M6.5 15.5L14 23l7.5-7.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>',
  trending_up: '<path d="M3.5 20.5l7-7 4.5 4.5 9-9M17.5 9h6.5v6.5" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>',
  trending_down: '<path d="M3.5 7.5l7 7 4.5-4.5 9 9M17.5 19h6.5v-6.5" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>',
  undo: '<path d="M9.5 6L4.5 11l5 5M4.5 11H17a6.5 6.5 0 0 1 0 13h-4" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>',
  more_horiz: '<circle cx="6.5" cy="14" r="2.4"/><circle cx="14" cy="14" r="2.4"/><circle cx="21.5" cy="14" r="2.4"/>',
  edit: '<path d="M19.4 4.3a2.5 2.5 0 0 1 3.5 0l.8.8a2.5 2.5 0 0 1 0 3.5L10.9 21.4l-5.6 1.3 1.3-5.6z"/>',
  delete: '<path d="M6.6 9.6h14.8l-1.2 13.1a2.5 2.5 0 0 1-2.5 2.3h-7.4a2.5 2.5 0 0 1-2.5-2.3z"/><rect x="4.2" y="5.6" width="19.6" height="2.6" rx="1.3"/><rect x="10.8" y="2.8" width="6.4" height="3.6" rx="1.4"/>',
  backspace: '<path d="M10.4 6.5h12a2.5 2.5 0 0 1 2.5 2.5v10a2.5 2.5 0 0 1-2.5 2.5h-12a2.5 2.5 0 0 1-1.9-.9l-4.6-5.5a1.6 1.6 0 0 1 0-2.1l4.6-5.6a2.5 2.5 0 0 1 1.9-.9zM13.5 10.5l7 7M20.5 10.5l-7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
  calendar_month: '<path d="M7 4.8h14a3.5 3.5 0 0 1 3.5 3.5v13.2A3.5 3.5 0 0 1 21 25H7a3.5 3.5 0 0 1-3.5-3.5V8.3A3.5 3.5 0 0 1 7 4.8zM6.1 11.4h15.8v9.9c0 .8-.6 1.4-1.4 1.4h-13c-.8 0-1.4-.6-1.4-1.4z" fill-rule="evenodd"/><rect x="8.2" y="2.4" width="2.3" height="4.6" rx="1.15"/><rect x="17.5" y="2.4" width="2.3" height="4.6" rx="1.15"/><rect x="8.3" y="13.6" width="2.6" height="2.4" rx="0.7"/><rect x="12.7" y="13.6" width="2.6" height="2.4" rx="0.7"/><rect x="17.1" y="13.6" width="2.6" height="2.4" rx="0.7"/><rect x="8.3" y="17.8" width="2.6" height="2.4" rx="0.7"/><rect x="12.7" y="17.8" width="2.6" height="2.4" rx="0.7"/>',
  event: '<path d="M7 4.8h14a3.5 3.5 0 0 1 3.5 3.5v13.2A3.5 3.5 0 0 1 21 25H7a3.5 3.5 0 0 1-3.5-3.5V8.3A3.5 3.5 0 0 1 7 4.8zM6.1 11.4h15.8v9.9c0 .8-.6 1.4-1.4 1.4h-13c-.8 0-1.4-.6-1.4-1.4z" fill-rule="evenodd"/><rect x="8.2" y="2.4" width="2.3" height="4.6" rx="1.15"/><rect x="17.5" y="2.4" width="2.3" height="4.6" rx="1.15"/><rect x="15.6" y="16.4" width="4.2" height="4" rx="1"/>',
  ios_share: '<path d="M14 3.5v13M9.5 8L14 3.5 18.5 8M9.5 11.5H8a2.5 2.5 0 0 0-2.5 2.5v8A2.5 2.5 0 0 0 8 24.5h12a2.5 2.5 0 0 0 2.5-2.5v-8a2.5 2.5 0 0 0-2.5-2.5h-1.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
  download: '<path d="M14 3.5v12.5M9.3 11.4L14 16.1l4.7-4.7M5 18v3a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-3" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>',
  upload: '<path d="M14 16V3.5M9.3 8.2L14 3.5l4.7 4.7M5 18v3a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-3" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>',
  history: '<path d="M5 14a9 9 0 1 0 2.7-6.4M4.6 3.9v4.4H9M14 8.8v5.4l3.6 2.2" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
  check_circle: '<path d="M14 2.5a11.5 11.5 0 1 1 0 23 11.5 11.5 0 0 1 0-23zM8.5 14.3l1.8-1.8 2.8 2.8 5.6-5.6 1.8 1.8-7.4 7.4z" fill-rule="evenodd"/>',
  home: '<path d="M14 3.4c.52 0 1.02.19 1.4.52l8.3 7.2c.5.43.8 1.06.8 1.72V22a2.6 2.6 0 0 1-2.6 2.6H17.2v-5.9a1.7 1.7 0 0 0-1.7-1.7h-3a1.7 1.7 0 0 0-1.7 1.7v5.9H6.1A2.6 2.6 0 0 1 3.5 22v-9.16c0-.66.29-1.29.8-1.72l8.3-7.2c.38-.33.88-.52 1.4-.52z"/>',
  bar_chart: '<rect x="3.6" y="15" width="5.4" height="10" rx="1.7"/><rect x="11.3" y="9.2" width="5.4" height="15.8" rx="1.7"/><rect x="19" y="3.6" width="5.4" height="21.4" rx="1.7"/>',
  budget: '<path d="M12.7 3.3v11.9h11.9A11.9 11.9 0 1 1 12.7 3.3z"/><path d="M15.3 2.4A10.6 10.6 0 0 1 25.6 12.7H15.3z"/>',
  flag: '<rect x="4.6" y="3.2" width="2.5" height="21.8" rx="1.25"/><path d="M8.4 5.1c2.6-1.4 5-1.3 7.4 0s4.6 1.4 7.2.2c.5-.23 1 .13 1 .66v9.3c0 .3-.17.57-.44.7-2.7 1.3-5.1 1.25-7.6-.05s-4.7-1.35-7.56.1V5.1z"/>',
  person: '<path d="M14 2.5a11.5 11.5 0 1 1 0 23 11.5 11.5 0 0 1 0-23zm0 4.3a4.3 4.3 0 1 0 0 8.6 4.3 4.3 0 0 0 0-8.6zm0 10.4c-3.6 0-6.6 1.7-8 4.2a11.4 11.4 0 0 0 16 0c-1.4-2.5-4.4-4.2-8-4.2z" fill-rule="evenodd"/>',
  savings: '<path d="M4 15.4a9 7.2 0 1 0 18 0a9 7.2 0 1 0-18 0zM16.6 13a1.15 1.15 0 1 0 2.3 0 1.15 1.15 0 1 0-2.3 0z" fill-rule="evenodd"/><path d="M7.3 10.3L6.8 5.6l4.4 2.6z"/><rect x="20.6" y="12.8" width="4" height="4.4" rx="1.5"/><rect x="7.4" y="19.8" width="3.2" height="4.8" rx="1.3"/><rect x="15.4" y="19.8" width="3.2" height="4.8" rx="1.3"/><circle cx="13" cy="4.6" r="2.3"/>',
  restaurant: '<path d="M7.4 3.5v6.2a2.8 2.8 0 0 0 5.6 0V3.5M10.2 3.5v20.8" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/><path d="M20 3.3c-2.5 1.2-3.8 4.5-3.8 8.7 0 1.5.7 2.3 2.1 2.5v9.7a1.45 1.45 0 0 0 2.9 0V4.5c0-.95-.5-1.5-1.2-1.2z"/>',
  local_cafe: '<path d="M4.5 9.2h14.6v6.3a6.3 6.3 0 0 1-6.3 6.3h-2a6.3 6.3 0 0 1-6.3-6.3z"/><path d="M19.2 10.8h1.4a3 3 0 0 1 0 6h-2" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/><rect x="3.5" y="22.8" width="19" height="2.4" rx="1.2"/><path d="M9 3.5v2.3M13.5 3.5v2.3" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>',
  local_drink: '<path d="M7.2 10.6h13.6l-1.5 12.4a2.4 2.4 0 0 1-2.4 2.1h-5.8a2.4 2.4 0 0 1-2.4-2.1z"/><rect x="5.6" y="7.6" width="16.8" height="2.9" rx="1.45"/><path d="M15.6 7.8l2.2-5" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>',
  local_taxi: '<path d="M6.6 8.2A2.8 2.8 0 0 1 9.2 6.5h9.6a2.8 2.8 0 0 1 2.6 1.7l1.9 4.6c1 .5 1.7 1.5 1.7 2.7v4.2a1.6 1.6 0 0 1-1.6 1.6h-.8v1.4a1.5 1.5 0 0 1-3 0v-1.4H8.4v1.4a1.5 1.5 0 0 1-3 0v-1.4h-.8A1.6 1.6 0 0 1 3 19.7v-4.2c0-1.2.7-2.2 1.7-2.7zM8.5 12.4h11l-1.3-3.1a1 1 0 0 0-.9-.6h-6.6a1 1 0 0 0-.9.6zM7.7 15.3a1.4 1.4 0 1 0 0 2.8 1.4 1.4 0 0 0 0-2.8zM20.3 15.3a1.4 1.4 0 1 0 0 2.8 1.4 1.4 0 0 0 0-2.8z" fill-rule="evenodd"/><rect x="11.4" y="2.6" width="5.2" height="2.6" rx="0.9"/>',
  directions_car: '<path d="M6.6 8.2A2.8 2.8 0 0 1 9.2 6.5h9.6a2.8 2.8 0 0 1 2.6 1.7l1.9 4.6c1 .5 1.7 1.5 1.7 2.7v4.2a1.6 1.6 0 0 1-1.6 1.6h-.8v1.4a1.5 1.5 0 0 1-3 0v-1.4H8.4v1.4a1.5 1.5 0 0 1-3 0v-1.4h-.8A1.6 1.6 0 0 1 3 19.7v-4.2c0-1.2.7-2.2 1.7-2.7zM8.5 12.4h11l-1.3-3.1a1 1 0 0 0-.9-.6h-6.6a1 1 0 0 0-.9.6zM7.7 15.3a1.4 1.4 0 1 0 0 2.8 1.4 1.4 0 0 0 0-2.8zM20.3 15.3a1.4 1.4 0 1 0 0 2.8 1.4 1.4 0 0 0 0-2.8z" fill-rule="evenodd"/>',
  cookie: '<path d="M14 3.4a10.6 10.6 0 1 0 10.5 9.3 3.1 3.1 0 0 1-3.7-3.4 3.1 3.1 0 0 1-3.5-3.7c-1-.15-2.1-2.2-3.3-2.2zM10.2 9.6a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zM9.4 16.4a1.3 1.3 0 1 0 0 2.6 1.3 1.3 0 0 0 0-2.6zM15.2 14.2a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zM17.8 19.2a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4z" fill-rule="evenodd"/>',
  shopping_bag: '<path d="M10 9.6V7.6a4 4 0 0 1 8 0v2" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/><path d="M5.8 10.4A1.9 1.9 0 0 1 7.7 8.8h12.6a1.9 1.9 0 0 1 1.9 1.6l1.6 12.2a2.3 2.3 0 0 1-2.3 2.6H6.5a2.3 2.3 0 0 1-2.3-2.6z"/>',
  sports_esports: '<path d="M8.6 7.6h10.8c3.3 0 5.5 2.6 6.1 6.5l.8 5.4c.3 2.1-1.2 3.9-3.3 3.9-1.2 0-2.2-.6-2.8-1.6l-1.3-2.1H9.1l-1.3 2.1c-.6 1-1.6 1.6-2.8 1.6-2.1 0-3.6-1.8-3.3-3.9l.8-5.4c.6-3.9 2.8-6.5 6.1-6.5zM7.6 11.3h1.7v1.8h1.8v1.7H9.3v1.8H7.6v-1.8H5.8v-1.7h1.8zM19.6 11.4a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4zM21.9 14.1a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4z" fill-rule="evenodd"/>',
  flight: '<path d="M14 2.8c.9 0 1.6.9 1.6 2.2v5.9l8.3 4.7c.4.2.6.6.6 1v1.6l-8.9-2.7v5l2.4 1.8v1.6L14 22.9l-4 1v-1.6l2.4-1.8v-5l-8.9 2.7v-1.6c0-.4.2-.8.6-1l8.3-4.7V5c0-1.3.7-2.2 1.6-2.2z"/>',
  smartphone: '<path d="M10.4 2.5h7.2a3.6 3.6 0 0 1 3.6 3.6v15.8a3.6 3.6 0 0 1-3.6 3.6h-7.2a3.6 3.6 0 0 1-3.6-3.6V6.1a3.6 3.6 0 0 1 3.6-3.6zM9 6.4v15.2c0 .9.6 1.5 1.5 1.5h7c.9 0 1.5-.6 1.5-1.5V6.4c0-.9-.6-1.5-1.5-1.5h-.7a1 1 0 0 1-1 .9h-3.6a1 1 0 0 1-1-.9h-.7C9.6 4.9 9 5.5 9 6.4z" fill-rule="evenodd"/>',
  headphones: '<path d="M5.2 17.5V14a8.8 8.8 0 0 1 17.6 0v3.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><rect x="3.4" y="15.2" width="6" height="9.6" rx="2.4"/><rect x="18.6" y="15.2" width="6" height="9.6" rx="2.4"/>',
  school: '<path d="M14 4.2l12.2 5.6L14 15.4 1.8 9.8z"/><path d="M6.8 13.2v5.2c0 2 3.2 3.8 7.2 3.8s7.2-1.8 7.2-3.8v-5.2L14 16.5z"/><path d="M24.2 10.6v6.6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
  redeem: '<rect x="5" y="13.2" width="8.1" height="11.6" rx="1.8"/><rect x="14.9" y="13.2" width="8.1" height="11.6" rx="1.8"/><rect x="3.4" y="8.6" width="9.7" height="3.8" rx="1.4"/><rect x="14.9" y="8.6" width="9.7" height="3.8" rx="1.4"/><path d="M14 8.6C12.6 5 8.4 3.6 7.7 6.1 7.1 8.4 10.6 8.9 14 8.6zM14 8.6c1.4-3.6 5.6-5 6.3-2.5.6 2.3-2.9 2.8-6.3 2.5z"/>',
  shield: '<path d="M14 2.8l9.2 3.6v6.9c0 5.7-3.9 9.8-9.2 11.9-5.3-2.1-9.2-6.2-9.2-11.9V6.4z"/>',
  star: '<path d="M14.00 3.20 L17.00 10.67 L25.03 11.22 L18.85 16.38 L20.82 24.18 L14.00 19.90 L7.18 24.18 L9.15 16.38 L2.97 11.22 L11.00 10.67Z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>',
  favorite: '<path d="M14 24.2S4.3 18.5 4.3 11.7A5.4 5.4 0 0 1 14 8.5a5.4 5.4 0 0 1 9.7 3.2c0 6.8-9.7 12.5-9.7 12.5z"/>',
  eco: '<path d="M23.6 4.4C12 4.4 4.8 9.4 4.8 17c0 1.6.3 3 .9 4.2C8.9 15.2 13.9 11.6 19 10c-4.6 2.4-8.9 6.5-11.8 12.5 1.5 1 3.3 1.6 5.3 1.6 7.7 0 11.1-7.9 11.1-19.7z"/>',
  lightbulb: '<path d="M14 2.8a7.6 7.6 0 0 1 4.7 13.6c-.9.7-1.4 1.6-1.4 2.6v.6h-6.6V19c0-1-.5-1.9-1.4-2.6A7.6 7.6 0 0 1 14 2.8z"/><rect x="10.7" y="21.2" width="6.6" height="1.9" rx="0.95"/><rect x="11.8" y="23.9" width="4.4" height="1.9" rx="0.95"/>',
  auto_awesome: '<path d="M11.5 4c.6 4.5 2.6 6.5 7.1 7.1-4.5.6-6.5 2.6-7.1 7.1-.6-4.5-2.6-6.5-7.1-7.1 4.5-.6 6.5-2.6 7.1-7.1zM21.2 2.8c.3 2 1.2 2.9 3.2 3.2-2 .3-2.9 1.2-3.2 3.2-.3-2-1.2-2.9-3.2-3.2 2-.3 2.9-1.2 3.2-3.2zM20.6 17.2c.3 2 1.2 2.9 3.2 3.2-2 .3-2.9 1.2-3.2 3.2-.3-2-1.2-2.9-3.2-3.2 2-.3 2.9-1.2 3.2-3.2z"/>',
  local_fire_department: '<path d="M14 2.8c.7 3.9 6.9 6.9 6.9 13.3A6.9 6.9 0 0 1 14 23.2a6.9 6.9 0 0 1-6.9-7c0-3 1.4-5.1 3.3-6.6.1 2.2 1 3.6 2.5 4-.6-3.8.1-7.7 1.1-10.8z"/>'
};
const ms = (name, cls, style) => `<span class="ms${cls ? ' ' + cls : ''}"${style ? ` style="${style}"` : ''}>${name}</span>`;
const catOf = id => CATS.find(c => c.id === id) || CATS.find(c => c.id === 'other');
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
/* 「花了」的记录只做记账：不算进累计节省、连续天数、目标和统计 */
const isSpend = e => e.type === 'spend';
const saves = () => db.entries.filter(e => !isSpend(e));
const total = () => saves().reduce((s, e) => s + e.cents, 0);
/* 两个账本：忍住（存下的钱）和花费（花掉的钱），右上角按钮切换。
   首页、统计、全部记录只看当前账本；连续天数、目标、「我的」始终只算忍住。 */
let MODE = localStorage.getItem('renzhu.mode') === 'spend' ? 'spend' : 'save';
const SP = () => MODE === 'spend';
const mine = () => db.entries.filter(e => isSpend(e) === SP());
const sumRange = (a, b) => mine().reduce((s, e) => (e.ts >= a && e.ts < b ? s + e.cents : s), 0);
const inRange = (a, b) => mine().filter(e => e.ts >= a && e.ts < b);
/* 每月预算（花费账本）：本月已花多少 */
const monthSpent = () => { const n = new Date(), s = +new Date(n.getFullYear(), n.getMonth(), 1); return db.entries.reduce((t, e) => (isSpend(e) && e.ts >= s ? t + e.cents : t), 0); };
function streak() {
  const days = new Set(saves().map(e => dkey(new Date(e.ts))));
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
  const es = saves().sort((a, b) => a.ts - b.ts);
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
    const animate = prev && prev.w && prev.idx !== idx && btns[prev.idx];
    if (!animate) ind.style.transition = 'none';     // 选项没变（比如点柱子导致重绘）：直接就位，不播放滑动
    ind.style.transform = `translateX(${x}px)`; ind.style.width = w + 'px';
    if (!animate) { ind.offsetWidth; ind.style.transition = ''; }
    segMem[key] = { x, w, idx };
  });
}
window.addEventListener('load', () => segSync());
window.addEventListener('resize', () => segSync());
document.fonts && document.fonts.ready.then(() => segSync());
/* 大标题滚出屏幕后，顶部出现苹果式的小标题栏（毛玻璃） */
const navBar = document.createElement('div'); navBar.className = 'navbar'; navBar.setAttribute('aria-hidden', 'true');
document.body.appendChild(navBar);
function navSync() {
  const t = app.querySelector('.h-title');
  if (!t) { navBar.classList.remove('show'); return; }
  if (navBar.textContent !== t.textContent) navBar.textContent = t.textContent;
  navBar.classList.toggle('show', t.getBoundingClientRect().bottom < navBar.offsetHeight);
}
window.addEventListener('scroll', navSync, { passive: true });
function render(keepScroll) {
  const r = route();
  const v = VIEWS[r] || VIEWS.home;
  const y = window.scrollY;
  document.body.classList.toggle('m-spend', SP());
  app.innerHTML = v();
  if (r !== lastRoute) {
    // 苹果式转场：标签之间瞬间切换；二级页从右边推入；记一笔从底部弹出；返回时轻淡入
    const TABS = ['home', 'stats', 'goals', 'me'], p = app.querySelector('.page');
    const kind = lastRoute == null ? '' : r === 'add' ? 'modal' : ['history', 'goal-new'].includes(r) ? 'push' : TABS.includes(lastRoute) ? '' : 'back';
    if (p && kind) p.classList.add('enter-' + kind);
    lastRoute = r;
  }
  window.scrollTo(0, keepScroll ? y : 0);
  segSync();
  navSync();
  if (AFTER[r]) AFTER[r]();
}
window.addEventListener('hashchange', () => render());

/* 标签栏图标：苹果式实心图标，选中与否只靠颜色区分 */
function tabbar(on) {
  const t = (r, name) => `<a href="#/${r}" class="tab${on === r ? ' on' : ''}"><svg viewBox="0 0 28 28" aria-hidden="true">${IC[{ home: 'home', stats: 'bar_chart', goals: SP() ? 'budget' : 'flag', me: 'person' }[r]]}</svg>${name}</a>`;
  return `<nav class="tabbar">${t('home', '首页')}${t('stats', '统计')}<a href="#/add" class="tab-add" aria-label="记一笔">${ms('add')}</a>${t('goals', SP() ? '预算' : '目标')}${t('me', '我的')}</nav>`;
}

/* ---------- 首页 ---------- */
function vHome() {
  const now = new Date(), h = now.getHours();
  const greet = h < 5 ? '夜深了' : h < 11 ? '早上好' : h < 13 ? '中午好' : h < 18 ? '下午好' : '晚上好';
  const sp = SP();
  const tot = mine().reduce((n, e) => n + e.cents, 0);
  const ws = weekStart(now);
  const thisW = sumRange(+ws, +addDays(ws, 7));
  const lastW = sumRange(+addDays(ws, -7), +ws);
  const sod = new Date(now).setHours(0, 0, 0, 0);
  const todayE = mine().filter(e => e.ts >= sod), todayS = todayE.reduce((n, e) => n + e.cents, 0);
  const dw = thisW - lastW;
  /* 一句话说明：只挑最有意义的那一件事，不重复大数字 */
  const line = sp ? (todayE.length ? `今天花了 ${todayE.length} 笔，共 <b>¥${moneyS(todayS)}</b>`
    : thisW ? `本周已花 <b>¥${moneyS(thisW)}</b>，今天还没记`
    : tot ? '这周还没记，花了钱就记一笔' : '花了钱，就记一笔')
    : todayE.length ? `今天忍住了 ${todayE.length} 次，省下 <b>¥${moneyS(todayS)}</b>`
    : thisW ? `本周已省 <b>¥${moneyS(thisW)}</b>，今天还没记`
    : tot ? '这周还没记，忍住一次就点下面' : '忍住一次，就记一笔';
  const cmpLine = thisW && lastW ? `${ms(dw >= 0 ? 'arrow_upward' : 'arrow_downward', '', 'font-size:14px')}本周比上周${dw >= 0 ? '多' : '少'} ¥${moneyS(Math.abs(dw))}` : '';
  const st = sp ? 0 : streak();
  const gs = goalState();
  const cur = gs.find(o => !o.g.done);
  const recent = mine().sort((a, b) => b.ts - a.ts).slice(0, 3);

  const budgetCard = (() => {
    const b = db.budget;
    if (!b) return `<button class="goal-mini" data-a="budget">
      <span class="g-ring" style="color:#98989D"><svg viewBox="0 0 50 50" width="50" height="50" aria-hidden="true"><circle cx="25" cy="25" r="21" fill="none" stroke="#E5E5EA" stroke-width="5"/></svg>${ms('add', '', 'font-size:24px')}</span>
      <div style="flex:1;display:flex;flex-direction:column;gap:2px;text-align:left"><span class="row-t" style="font-weight:600">设一个每月预算</span><span class="row-s">花费超过预算时会提醒你</span></div>${ms('chevron_right', 'o', 'font-size:22px;color:#C7C7CC')}</button>`;
    const m = monthSpent(), pct = m / b, over = m > b;
    const col = over ? '#FF3B30' : pct >= 0.8 ? '#FF9500' : '#12A06F', bg = over ? '#FFECEB' : pct >= 0.8 ? '#FFF4E5' : '#E7F6EF';
    const R = 21, C = 2 * Math.PI * R, pf = Math.min(1, pct);
    return `<a href="#/goals" class="goal-mini">
      <span class="g-ring" style="color:${col}">
        <svg viewBox="0 0 50 50" width="50" height="50"><circle cx="25" cy="25" r="${R}" fill="none" stroke="${bg}" stroke-width="5"/>${pf > 0 ? `<circle cx="25" cy="25" r="${R}" fill="none" stroke="${col}" stroke-width="5" stroke-linecap="round" stroke-dasharray="${(C * pf).toFixed(2)} ${C.toFixed(2)}" transform="rotate(-90 25 25)"/>` : ''}</svg>
        <span class="num" style="font-size:19px;font-weight:800;line-height:1">¥</span></span>
      <div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:2px;text-align:left"><span class="row-t" style="font-weight:600">${new Date().getMonth() + 1} 月预算</span><span class="row-s">${over ? `已花 ¥${moneyS(m)} · 超出 ¥${moneyS(m - b)}` : `已花 ¥${moneyS(m)} · 预算 ¥${moneyS(b)}`}</span></div>
      <span class="num" style="font-size:17px;font-weight:700;color:${col}">${Math.floor(pct * 100)}%</span>${ms('chevron_right', 'o', 'font-size:22px;color:#C7C7CC;margin-left:-6px')}</a>`;
  })();
  const goalCard = sp ? budgetCard : cur ? (() => {
    const col = GCOLORS[cur.g.color];
    const R = 21, C = 2 * Math.PI * R, pf = Math.min(1, cur.pct);
    return `<a href="#/goals" class="goal-mini">
      <span class="g-ring" style="color:${col[1]}">
        <svg viewBox="0 0 50 50" width="50" height="50"><circle cx="25" cy="25" r="${R}" fill="none" stroke="${col[2]}" stroke-width="5"/>${pf > 0 ? `<circle cx="25" cy="25" r="${R}" fill="none" stroke="${col[1]}" stroke-width="5" stroke-linecap="round" stroke-dasharray="${(C * pf).toFixed(2)} ${C.toFixed(2)}" transform="rotate(-90 25 25)"/>` : ''}</svg>
        ${ms(GICONS[cur.g.icon][1], '', 'font-size:20px')}</span>
      <div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:2px"><span class="row-t" style="font-weight:600">${esc(cur.g.name)}</span><span class="row-s">已存 ¥${moneyS(cur.saved)} · 目标 ¥${moneyS(cur.g.cents)}</span></div>
      <span class="num" style="font-size:17px;font-weight:700;color:${col[1]}">${Math.floor(cur.pct * 100)}%</span>${ms('chevron_right', 'o', 'font-size:22px;color:#C7C7CC;margin-left:-6px')}</a>`;
  })() : `<a href="#/goal-new" class="goal-mini">
      <span class="g-ring" style="color:#98989D"><svg viewBox="0 0 50 50" width="50" height="50" aria-hidden="true"><circle cx="25" cy="25" r="21" fill="none" stroke="#E5E5EA" stroke-width="5"/></svg>${ms('add', '', 'font-size:24px')}</span>
      <div style="flex:1;display:flex;flex-direction:column;gap:2px"><span class="row-t" style="font-weight:600">设一个存钱目标</span><span class="row-s">忍住的钱会自动存进目标</span></div>${ms('chevron_right', 'o', 'font-size:22px;color:#C7C7CC')}</a>`;

  const totInt = money(tot, true), totDec = '.' + pad(Math.abs(Math.round(tot)) % 100);
  const bigSize = totInt.length > 8 ? 42 : totInt.length > 6 ? 50 : 60;
  return `<div class="page">
    <div class="top home-top"><div style="display:flex;flex-direction:column;gap:2px"><span class="h-date">${now.getMonth() + 1}月${now.getDate()}日 星期${WD[now.getDay()]}</span><span class="h-title">${greet}</span></div>
      <button class="mode-btn" data-a="mode" aria-label="${sp ? '当前是花费账本，切换到忍住' : '当前是忍住账本，切换到花费'}">${ms('savings', '', 'font-size:24px')}</button>
</div>
    <a href="#/stats" class="hero-wrap" aria-label="查看统计"><div class="hero">
      <div class="hero-h"><span class="hero-l">${ms('savings', '', 'font-size:20px')}${sp ? '累计花费' : '累计节省'}</span>${`<span class="chip-w"${st ? '' : ' style="visibility:hidden" aria-hidden="true"'}>${ms('local_fire_department', '', 'font-size:14px')}连续 ${st || 1} 天</span>`}</div>
      <div class="big"><span class="big-c">¥</span><span id="hero-int" data-to="${tot}" style="font-size:${bigSize}px">${money(ui.homeShown == null ? tot : ui.homeShown, true)}</span><span class="big-d">${totDec}</span></div>
      <div class="hero-b"><span>${line}</span>${cmpLine ? `<span class="hero-cmp">${cmpLine}</span>` : ''}</div>
    </div></a>
    ${goalCard}
    <div class="sec">
      <div class="sec-h"><span class="sec-t">${sp ? '没忍住？' : '刚刚忍住了？'}</span></div>
      <div class="quick">${quickCats().map(id => { const c = catOf(id); return `<button class="tile" data-a="quick" data-cat="${id}" aria-label="${sp ? '花在' : '忍住了'}${c.name}" style="background:${c.bg};--c:${c.c}">
        ${ms(c.icon, '', 'font-size:26px')}<span class="tile-n">${c.name}</span></button>`; }).join('')}</div>
    </div>
    <div class="sec">
      <div class="sec-h"><span class="sec-t">最近</span>${recent.length ? `<a href="#/history" class="link">全部${ms('chevron_right', '', 'font-size:20px')}</a>` : ''}</div>
      ${recent.length ? `<div class="card list grp">${recent.slice(0, 3).map(rowEntry).join('')}</div>` : `<div class="card empty-st">${ms('savings', '', 'font-size:30px')}<b>还没有记录</b><span>${sp ? '花了钱，点上面的卡片记一笔' : '下次忍住没买，点上面的卡片记一笔'}</span></div>`}
    </div>
  </div>${tabbar('home')}`;
}
function rowEntry(e) {
  const c = catOf(e.cat);
  return `<div class="swp"><div class="swp-in"><button class="row" data-a="entry" data-id="${e.id}">
    <span class="ico" style="background:${c.bg};color:${c.c}">${ms(c.icon, '', 'font-size:22px')}</span>
    <div class="row-m"><span class="row-t">${esc(e.note || c.name)}</span><span class="row-s">${e.note ? c.name + ' · ' : ''}${relTime(e.ts)}</span></div>
    ${isSpend(e) ? `<span class="amt-s">−¥${money(e.cents)}</span>` : `<span class="amt-g">+¥${money(e.cents)}</span>`}</button></div></div>`;
}

/* ---------- 记一笔 ---------- */
function vAdd() {
  const s = ui.add, sp = addSp();
  return `<div class="page full" style="gap:18px">
    <div class="top"><button class="icon-btn" data-a="back" aria-label="关闭">${ms('close', 'o')}</button><span class="bar-title">${s.editId ? '修改记录' : sp ? '记一笔花费' : '记一笔'}</span><span class="spacer"></span></div>
    <div class="amt-box"><span class="h-sub">${sp ? '这次花了' : '这次忍住，省下'}</span>
      <div class="amt-big" id="amt"><span style="font-size:26px;color:#6E6E73">¥</span><span id="amt-v" style="font-size:56px">${s.a}</span><span class="caret"></span></div></div>
    <div class="card" style="padding:16px 8px 12px;display:flex;flex-direction:column;gap:12px">
      <span style="font-size:14px;font-weight:700;padding-left:10px">${sp ? '花在' : '原本想花在'}</span>
      <div class="${sp ? 'cats-sp' : 'cats'}" id="cats">${catsHtml()}</div>
    </div>
    <div style="display:flex;flex-direction:column;gap:10px">
      <label class="field">${ms('edit', 'o', 'font-size:20px;color:#98989D')}<input id="note" maxlength="40" placeholder="写一句（可不填）" value="${esc(s.note)}" enterkeyhint="done"></label>
    </div>
    <div class="keys" style="margin-top:auto">${['1','2','3','4','5','6','7','8','9','.','0','del'].map(k => `<button class="key${k === '.' || k === 'del' ? ' plain' : ''}" data-a="key" data-k="${k}" aria-label="${k === 'del' ? '删除' : k}">${k === 'del' ? ms('backspace', 'o') : k}</button>`).join('')}</div>
    <button class="btn" data-a="save" id="save">${s.editId ? ms('check') + '保存修改' : sp ? ms('check') + '记下这笔' : ms('savings') + '存进存钱罐'}</button>
  </div>`;
}
function addSp() { return ui.add.editId ? ui.add.t === 'spend' : SP(); }
function catBtn(c) {
  const i = CATS.indexOf(c), on = i === ui.add.cat;
  return `<button class="cat${on ? ' on' : ''}" data-a="cat" data-i="${i}" style="--c:${c.c};--bg:${c.bg}"><span class="ico">${ms(c.icon)}</span>${c.name}</button>`;
}
function catsHtml() {
  if (!addSp()) return CATS.filter(c => !c.sp).map(catBtn).join('');
  const all = SPEND_ORDER.map(catOf), pages = [];
  for (let i = 0; i < all.length; i += 8) pages.push(all.slice(i, i + 8));
  return `<div class="cat-pages" id="cat-pages">${pages.map(p => `<div class="cats">${p.map(catBtn).join('')}</div>`).join('')}</div>
    <div class="cat-dots" aria-hidden="true">${pages.map((_, i) => `<i${i ? '' : ' class="on"'}></i>`).join('')}</div>`;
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
/* 存进去之后：苹果 Apple Pay / Apple Cash 式的底部确认卡片
   卡片弹起 → 绿色圆圈弹出、白色对勾画出来 → 金额从 0 滚到本次金额 → 目标圆环从旧进度走到新进度（约 0.9 秒，只播一次） */
/* 新记一笔：全屏庆祝动画，和 App 图标呼应（绿色渐变 + 白色存钱罐）
   绿色从按钮处铺满 → 存钱罐弹出 → 金币翻转落进投币口 → 存钱罐弹一下 → 金额滚出来（约 1.5 秒，只播一次） */
// 关掉存入结果：底下页面先换好，再淡出 / 滑走
function svClose(x) {
  const o = x.closest('.saved'); if (!o || o.classList.contains('out')) return;
  o.classList.add('out');
  setTimeout(() => o.remove(), matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 280);
}
function svGoalHtml(e, doneGoal, cur) {
  const g = doneGoal || (cur && cur.g);
  if (!g) return '';
  const col = GCOLORS[g.color];
  const to = doneGoal ? 1 : Math.min(1, cur.pct);
  const savedNow = doneGoal ? g.cents : cur.saved;
  const from = Math.max(0, Math.min(to, (savedNow - e.cents) / (g.cents || 1)));
  const R = 19, C = 2 * Math.PI * R;
  return `<a href="#/goals" class="sv-goal" data-a="saved-done">
      <span class="g-ring" style="color:${col[1]};width:46px;height:46px">
        <svg viewBox="0 0 46 46" width="46" height="46"><circle cx="23" cy="23" r="${R}" fill="none" stroke="${col[2]}" stroke-width="5"/>
          <circle class="sv-arc" cx="23" cy="23" r="${R}" fill="none" stroke="${col[1]}" stroke-width="5" stroke-linecap="round" transform="rotate(-90 23 23)"
            stroke-dasharray="${C.toFixed(2)}" stroke-dashoffset="${(C * (1 - from)).toFixed(2)}" data-to="${(C * (1 - to)).toFixed(2)}" style="${from === 0 ? 'opacity:0' : ''}"/></svg>
        ${ms(GICONS[g.icon][1], '', 'font-size:19px')}</span>
      <div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:2px"><span class="row-t" style="font-weight:600">${doneGoal ? `「${esc(g.name)}」存够了` : esc(g.name)}</span>
        <span class="row-s">${doneGoal ? '目标完成，去看看下一个' : `已存 ¥${moneyS(savedNow)} · 目标 ¥${moneyS(g.cents)}`}</span></div>
      <b class="num" style="font-size:17px;color:${col[1]}">${Math.floor(to * 100)}%</b></a>`;
}
// 金额滚动 + 目标圆环推进
function svRun(el, cents, numAt, arcAt, dur = 550, inout = false) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const n = el.querySelector('#sv-n');
  if (reduce) n.textContent = moneyS(cents);
  else setTimeout(() => {
    const t0 = performance.now();
    const step = t => { const k = Math.min(1, (t - t0) / dur), q = inout ? (k < .5 ? 4 * k * k * k : 1 - Math.pow(2 - 2 * k, 3) / 2) : 1 - Math.pow(1 - k, 3);
      n.textContent = k < 1 ? moneyS(Math.round(cents * q / 100) * 100) : moneyS(cents);
      if (k < 1) requestAnimationFrame(step); else n.parentElement.classList.add('bump'); };
    requestAnimationFrame(step);
  }, numAt);
  const arc = el.querySelector('.sv-arc');
  if (arc) setTimeout(() => { arc.style.opacity = 1; arc.style.strokeDashoffset = arc.dataset.to; }, reduce ? 0 : arcAt);
}
// 小猪轮廓：Material Symbols Rounded「savings」（FILL 1 · wght 500）的矢量路径，不再用图标字体（iPhone 的 SVG 文字不认连字）
const PIG_D = 'M228.57-114.02q-24.62 0-46.09-16.24-21.46-16.23-28.44-39.65-25-85.52-41.3-147.62-16.3-62.1-26.01-109.21-9.7-47.1-13.71-83.42Q69-546.49 69-580q0-94.39 65.77-160.3 65.77-65.92 160.23-65.92h205.96q27.71-36 70.02-58 42.31-22 92.85-22 28.34 0 47.16 19.22 18.81 19.21 18.81 46.52 0 6.42-1.5 12.71-1.5 6.3-3.5 11.73-3.76 10.04-7.02 20.38-3.26 10.35-5.26 22.75l86.7 86.69h57.71q14.43 0 24.25 9.96 9.82 9.95 9.82 24.35v230.11q0 11.68-6.34 20.75-6.33 9.07-17.53 12.31l-91.45 29.82-52.64 176.16q-6.67 21.98-24.68 35.36-18 13.38-41.21 13.38H546.22q-26.83 0-46.65-17.51-19.81-17.5-21.72-42.49v-20h-77.13v20q-1.92 24.99-21.66 42.49-19.74 17.51-46.47 17.51H228.57ZM671.01-526q12.82-12.7 12.82-31.37t-12.79-31.37q-12.79-12.69-31.37-12.69-18.58 0-31.4 12.69-12.81 12.7-12.81 31.37T608.24-526q12.79 12.7 31.37 12.7 18.59 0 31.4-12.7Zm-184.23-85.15q14.06 0 23.52-9.51 9.46-9.52 9.46-23.49 0-13.98-9.46-23.36-9.46-9.38-23.52-9.38H344.85q-14.06 0-23.4 9.56-9.34 9.56-9.34 23.53t9.46 23.31q9.46 9.34 23.52 9.34h141.69Z';
// 存钱罐里的"空气"：平滑的波浪线以上部分，从下往上退出去
const AIR = (() => { let d = 'M-240 0'; for (let x = -240; x < 560; x += 120) d += ` C${x + 21.6} -9.6 ${x + 38.4} -9.6 ${x + 60} 0 C${x + 81.6} 9.6 ${x + 98.4} 9.6 ${x + 120} 0`; return d + ' V-400 H-240 Z'; })();
// 装满那一刻从小猪身上散开的小图标（原版配色和形状）
const BITS = [[-172,152,'star','#FFC83D',28,-12],[-150,192,'dot','#12A06F',10,0],[-143,138,'confetti','#7653D9',0,25],
  [-125,168,'favorite','#E4577F',22,-10],[-110,142,'diamond','#2F80D1',0,45],[-70,146,'auto_awesome','#12A06F',24,0],
  [-52,178,'confetti','#FFC83D',0,-30],[-34,150,'eco','#2BC48A',24,20],[-14,178,'dot','#E4577F',8,0],
  [6,150,'diamond','#FFC83D',0,45],[16,182,'confetti','#2F80D1',0,60],[-190,180,'auto_awesome','#FFC83D',18,0],[160,150,'dot','#7653D9',9,0]];
/* 花费时从小猪头上冒出来的「怒气」：漫画里的生气符号、冒的热气、发火的短线 */
const ANGER_D = 'M9 3.5v2.2a3.3 3.3 0 0 1-3.3 3.3H3.5M15 3.5v2.2a3.3 3.3 0 0 0 3.3 3.3h2.2M9 20.5v-2.2a3.3 3.3 0 0 0-3.3-3.3H3.5M15 20.5v-2.2a3.3 3.3 0 0 1 3.3-3.3h2.2';
const ANGER = [[-150,150,'anger','#FF3B30',40,-12],[-118,172,'puff','#FFB3AD',16,0],[-96,150,'dash','#FF3B30',0,-50],
  [-78,176,'anger','#FF453A',34,14],[-60,150,'puff','#FFC9C4',12,0],[-42,172,'dash','#FF9500',0,-20],
  [-24,150,'anger','#FF3B30',30,-6],[-172,182,'dash','#FF9500',0,70],[-134,196,'puff','#FFC9C4',11,0],
  [-8,182,'puff','#FFB3AD',14,0],[-104,196,'anger','#FF9500',26,20],[12,156,'dash','#FF3B30',0,10],[-190,160,'puff','#FFB3AD',10,0]];
function bitsHtml(list = BITS) {
  return list.map(([a, r, k, c, sz, rot], i) => {
    const inner = k === 'dot' ? `<span style="width:${sz}px;height:${sz}px;border-radius:50%;background:${c}"></span>`
      : k === 'confetti' ? `<span style="width:6px;height:16px;border-radius:3px;background:${c}"></span>`
      : k === 'diamond' ? `<span style="width:11px;height:11px;border-radius:3px;background:${c}"></span>`
      : k === 'anger' ? `<svg width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round" style="display:block"><path d="${ANGER_D}"/></svg>`
      : k === 'puff' ? `<span style="width:${sz}px;height:${sz}px;border-radius:50%;background:${c}"></span>`
      : k === 'dash' ? `<span style="width:4px;height:14px;border-radius:2px;background:${c}"></span>`
      : `<span class="ms" style="font-size:${sz}px;color:${c}">${k}</span>`;
    // 位置在这里算好：每一帧都是同样的 translate() rotate() scale()，iOS 不会把它当矩阵插值而转圈
    const rad = a * Math.PI / 180, R = Math.round(r * .85), at = d => `${(Math.cos(rad) * d).toFixed(1)}px,${(Math.sin(rad) * d).toFixed(1)}px`;
    return `<span class="pg-bit" style="--p0:${at(34)};--p1:${at(R + 14)};--p2:${at(R)};--rot:${rot}deg;animation-delay:${(1.12 + i * 0.02).toFixed(3)}s">${inner}</span>`;
  }).join('');
}
// 第一次存入：原版小猪被装满（只播一次）
function showSavedPig(e, doneGoal, cur) {
  const c = catOf(e.cat);
  const el = document.createElement('div');
  el.className = 'saved pig';
  el.innerHTML = `<div class="pg-in" role="dialog" aria-label="已存进存钱罐 ¥${moneyS(e.cents)}">
    <div class="pg-stage" aria-hidden="true">${bitsHtml()}
    <div class="pg-pig">
      <svg width="200" height="200" viewBox="0 0 240 240">
        <defs><clipPath id="pigClip"><path transform="translate(0 238) scale(.25)" d="${PIG_D}"/></clipPath>
          <linearGradient id="pigG" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#22B47D"/><stop offset="1" stop-color="#0E9163"/></linearGradient>
          <linearGradient id="shineG" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".5"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
        <circle cx="160" cy="98.7" r="12" fill="#fff"/>
        <path transform="translate(0 238) scale(.25)" d="${PIG_D}" fill="url(#pigG)"/>
        <g clip-path="url(#pigClip)">
          <g class="pg-rise"><g class="pg-wave"><path d="${AIR}" fill="#DDF1E7"/></g></g>
          <rect class="pg-shine" x="0" y="-20" width="70" height="280" fill="url(#shineG)"/>
        </g>
      </svg>
    </div>
</div>
    <div class="pg-amt num" style="color:#0F8A5F">+¥<span id="sv-n">0</span></div>
    <div class="pg-txt"><b>存进存钱罐了</b><span>没花在${c.name}上${e.note ? ' · ' + esc(e.note) : ''}</span></div>
    ${svGoalHtml(e, doneGoal, cur)}
    <div class="pg-btns">
      <button class="sv-done" data-a="saved-done">完成</button>
      <div class="sv-more">
        <button data-a="saved-undo">${ms('undo', 'o', 'font-size:18px')}撤销这笔</button>
        <button data-a="saved-edit">${ms('edit', 'o', 'font-size:18px')}修改</button>
      </div>
    </div>
  </div>`;
  document.body.appendChild(el);
  svRun(el, e.cents, 350, 1450, 800, true);
  if (navigator.vibrate) setTimeout(() => navigator.vibrate(15), 1150);
}
/* 记一笔花费：和存钱同一套动作，换成红色存钱罐——
   红色从下往上涨满（越涨越气）→ 小猪一顿 → 头上冒出怒气符号、热气和发火的短线（约 1.5 秒，只播一次） */
function spendAdd(cents, cat, note) {
  const m0 = monthSpent();
  const e = { id: uid(), cents, cat, note: (note || '').trim().slice(0, 40), ts: Date.now(), type: 'spend' };
  db.entries.push(e); persist();
  lastSaved = { id: e.id, from: route() };
  showSpent(e, m0);
}
function showSpent(e, m0) {
  const c = catOf(e.cat), b = db.budget, m1 = m0 + e.cents;
  let row = '';
  if (b) {
    const p0 = Math.min(1, m0 / b), p1 = Math.min(1, m1 / b), over = m1 > b;
    const col = over ? '#FF3B30' : m1 / b >= 0.8 ? '#FF9500' : '#12A06F', tr = over ? '#FFECEB' : m1 / b >= 0.8 ? '#FFF4E5' : '#E7F6EF';
    const R = 19, C = 2 * Math.PI * R;
    row = `<a href="#/goals" class="sv-goal" data-a="saved-done">
      <span class="g-ring" style="color:${col};width:46px;height:46px">
        <svg viewBox="0 0 46 46" width="46" height="46"><circle cx="23" cy="23" r="${R}" fill="none" stroke="${tr}" stroke-width="5"/>
          <circle class="sv-arc" cx="23" cy="23" r="${R}" fill="none" stroke="${col}" stroke-width="5" stroke-linecap="round" transform="rotate(-90 23 23)"
            stroke-dasharray="${C.toFixed(2)}" stroke-dashoffset="${(C * (1 - p0)).toFixed(2)}" data-to="${(C * (1 - p1)).toFixed(2)}" style="${p0 === 0 ? 'opacity:0' : ''}"/></svg>
        <span class="num" style="font-size:17px;font-weight:800;line-height:1">¥</span></span>
      <div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:2px"><span class="row-t" style="font-weight:600">${new Date().getMonth() + 1} 月预算</span>
        <span class="row-s">${over ? `已花 ¥${moneyS(m1)} · 超出 ¥${moneyS(m1 - b)}` : `已花 ¥${moneyS(m1)} · 还剩 ¥${moneyS(b - m1)}`}</span></div>
      <b class="num" style="font-size:17px;color:${col}">${Math.floor(m1 / b * 100)}%</b></a>`;
  }
  const el = document.createElement('div');
  el.className = 'saved pig spend';
  el.innerHTML = `<div class="pg-in" role="dialog" aria-label="记下花费 ¥${moneyS(e.cents)}">
    <div class="pg-stage" aria-hidden="true">${bitsHtml(ANGER)}
    <div class="pg-pig">
      <svg width="200" height="200" viewBox="0 0 240 240">
        <defs><clipPath id="pigClipS"><path transform="translate(0 238) scale(.25)" d="${PIG_D}"/></clipPath>
          <linearGradient id="pigR" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#FF5A4F"/><stop offset="1" stop-color="#E0281E"/></linearGradient></defs>
        <circle cx="160" cy="98.7" r="12" fill="#fff"/>
        <path transform="translate(0 238) scale(.25)" d="${PIG_D}" fill="url(#pigR)"/>
        <g clip-path="url(#pigClipS)">
          <g class="pg-rise"><g class="pg-wave"><path d="${AIR}" fill="#FFE3E1"/></g></g>
        </g>
      </svg>
    </div>
</div>
    <div class="pg-amt num" style="color:#E0281E">−¥<span id="sv-n">0</span></div>
    <div class="pg-txt"><b>记下这笔花费</b><span>花在${c.name}上${e.note ? ' · ' + esc(e.note) : ''}</span></div>
    ${row}
    <div class="pg-btns">
      <button class="sv-done" data-a="saved-done">完成</button>
      <div class="sv-more">
        <button data-a="saved-undo">${ms('undo', 'o', 'font-size:18px')}撤销这笔</button>
        <button data-a="saved-edit">${ms('edit', 'o', 'font-size:18px')}修改</button>
      </div>
    </div>
  </div>`;
  document.body.appendChild(el);
  svRun(el, e.cents, 350, 1450, 800, true);
  if (navigator.vibrate) setTimeout(() => navigator.vibrate(15), 1150);
}
function showSaved(e, doneGoal, cur, isEdit) {
  if (!isEdit) return showSavedPig(e, doneGoal, cur);
  const c = catOf(e.cat), sp = isSpend(e);
  const goalHtml = sp ? '' : svGoalHtml(e, doneGoal, cur);
  const el = document.createElement('div');
  el.className = 'saved';
  el.innerHTML = `<div class="sv-sheet" role="dialog" aria-label="${sp ? '已保存花费' : '已存进存钱罐'} ¥${moneyS(e.cents)}">
    <span class="grab"></span>
    <svg class="sv-check" viewBox="0 0 80 80" width="80" height="80" aria-hidden="true">
      <circle class="sv-dot" cx="40" cy="40" r="38" fill="${sp ? '#FF3B30' : '#12A06F'}"/>
      <path class="sv-tick" d="M24 41.5l10.5 10.5L57 29.5" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>
    <div class="sv-amt num"${sp ? ' style="color:#E0281E"' : ''}>${sp ? '−' : '+'}¥<span id="sv-n">0</span></div>
    <div class="sv-txt"><b>${isEdit ? '已保存修改' : '已存进存钱罐'}</b><span>${sp ? '花在' : '没花在'}${c.name}上${e.note ? ' · ' + esc(e.note) : ''}</span></div>
    ${goalHtml}
    <button class="sv-done" data-a="saved-done">完成</button>
    ${isEdit ? '' : `<div class="sv-more">
      <button data-a="saved-undo">${ms('undo', 'o', 'font-size:18px')}撤销这笔</button>
      <button data-a="saved-edit">${ms('edit', 'o', 'font-size:18px')}修改</button>
    </div>`}
  </div>`;
  el.addEventListener('click', ev => { if (ev.target === el) el.querySelector('.sv-done').click(); });
  document.body.appendChild(el);
  svRun(el, e.cents, 320, 550);
  if (navigator.vibrate) setTimeout(() => navigator.vibrate(12), 450);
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
      <span class="ico" style="width:46px;height:46px;border-radius:13px;background:${c.bg};color:${c.c}">${ms(c.icon, '', 'font-size:26px')}</span>
      <div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:2px"><span class="row-t" style="font-size:17px;font-weight:700">${esc(e.note || (isSpend(e) ? '花在' : '没花在') + c.name + '上')}</span><span class="row-s">${c.name} · ${when}</span></div>
      <button class="es-x" data-q="close" aria-label="关闭">${ms('close', 'o')}</button>
    </div>
    <div class="es-amt"><span class="h-sub">${isSpend(e) ? '这次花了' : '这次节省'}</span><span class="amt-big" style="color:${isSpend(e) ? '#E0281E' : '#0F8A5F'}"><span style="font-size:24px">${isSpend(e) ? '−¥' : '+¥'}</span><span style="font-size:48px">${money(e.cents)}</span></span></div>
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
      db.entries = db.entries.filter(x => x.id !== e.id); persist(); close(); render(true);
    }
  });
  document.body.appendChild(bg);
}

/* ---------- 点快捷卡片：选金额并存入 ---------- */
function quickSheet(id) {
  const c = catOf(id), sp = SP();
  let a = '0';
  const bg = document.createElement('div');
  bg.className = 'sheet-bg';
  bg.innerHTML = `<div class="qsheet">
    <span class="grab"></span>
    <div style="display:flex;align-items:center;gap:12px">
      <span class="ico" style="width:46px;height:46px;border-radius:13px;background:${c.bg};color:${c.c}">${ms(c.icon, '', 'font-size:26px')}</span>
      <div style="flex:1;display:flex;flex-direction:column;gap:2px"><span style="font-size:17px;font-weight:700">${sp ? '花在' + c.name : '忍住了' + c.name}</span><span class="row-s">${sp ? '这次花了多少？' : '这次省下多少？'}</span></div>
      <button class="es-x" data-q="cancel" aria-label="关闭">${ms('close', 'o')}</button>
    </div>
    <div class="amt-big" style="justify-content:center;padding:6px 0 2px"><span style="font-size:26px;color:#6E6E73">¥</span><span id="qs-v" style="font-size:56px">0</span><span class="caret"></span></div>
    <div class="keys">${['1','2','3','4','5','6','7','8','9','.','0','del'].map(k => `<button class="key${k === '.' || k === 'del' ? ' plain' : ''}" data-q="key" data-k="${k}" aria-label="${k === 'del' ? '删除' : k}">${k === 'del' ? ms('backspace', 'o') : k}</button>`).join('')}</div>
    <button class="btn" data-q="save" id="qs-save" disabled>${sp ? ms('check') + '记下这笔' : ms('savings') + '存进存钱罐'}</button>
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
      close(); sp ? spendAdd(cents, id, '') : addEntry(cents, id, '');
    }
  });
  document.body.appendChild(bg);
}

/* 预算图标：和底部「预算」标签同一个饼图 */
const yenIco = n => `<span class="num" style="font-size:${n}px;font-weight:800;line-height:1">¥</span>`;
const budIco = n => `<svg viewBox="0 0 28 28" width="${n}" height="${n}" fill="currentColor" aria-hidden="true">${IC.budget}</svg>`;
function budgetSheet(preset) {
  let a = preset ? String(preset / 100) : db.budget ? String(db.budget / 100) : '0', armed = false;
  const bg = document.createElement('div');
  bg.className = 'sheet-bg';
  bg.innerHTML = `<div class="qsheet">
    <span class="grab"></span>
    <div style="display:flex;align-items:center;gap:12px">
      <span class="ico" style="width:46px;height:46px;border-radius:13px;background:#FFECEB;color:#FF3B30">${yenIco(24)}</span>
      <div style="flex:1;display:flex;flex-direction:column;gap:2px"><span style="font-size:17px;font-weight:700">每月预算</span><span class="row-s">每月 1 日重新计算，超过时会提醒你</span></div>
      <button class="es-x" data-q="cancel" aria-label="关闭">${ms('close', 'o')}</button>
    </div>
    <div class="amt-big" style="justify-content:center;padding:6px 0 2px"><span style="font-size:26px;color:#6E6E73">¥</span><span id="bs-v" style="font-size:56px">${a}</span><span class="caret"></span></div>
    <div class="keys">${['1','2','3','4','5','6','7','8','9','.','0','del'].map(k => `<button class="key${k === '.' || k === 'del' ? ' plain' : ''}" data-q="key" data-k="${k}" aria-label="${k === 'del' ? '删除' : k}">${k === 'del' ? ms('backspace', 'o') : k}</button>`).join('')}</div>
    <button class="btn" data-q="save" id="bs-save" ${parseAmt(a) ? '' : 'disabled'}>${ms('check')}保存</button>
    ${db.budget ? `<button class="es-btn danger" data-q="del" id="bs-del">${ms('delete', 'o', 'font-size:20px')}<span>删除预算</span></button>` : ''}
  </div>`;
  const close = () => bg.remove();
  const v = bg.querySelector('#bs-v'), sv = bg.querySelector('#bs-save');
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
      else if (a.length < 7) a += k;
      v.textContent = a; sv.disabled = !parseAmt(a);
      return;
    }
    if (q === 'save') { const c = parseAmt(a); if (!c) return; db.budget = c; persist(); close(); render(true); return; }
    if (q === 'del') {
      if (!armed) { armed = true; b.classList.add('arm'); b.querySelector('span').textContent = '再点一次删除'; return; }
      delete db.budget; persist(); close(); render(true);
    }
  });
  document.body.appendChild(bg);
}

/* ---------- 预算（花费账本里的「目标」页） ---------- */
function vBudget() {
  const n = new Date(), b = db.budget;
  const mS = +new Date(n.getFullYear(), n.getMonth(), 1), mE = +new Date(n.getFullYear(), n.getMonth() + 1, 1);
  const dim = new Date(n.getFullYear(), n.getMonth() + 1, 0).getDate(), left = dim - n.getDate() + 1;
  const spent = monthSpent();
  const lastM = db.entries.reduce((t, e) => (isSpend(e) && e.ts >= +new Date(n.getFullYear(), n.getMonth() - 1, 1) && e.ts < mS ? t + e.cents : t), 0);
  // 本月花在哪
  const byCat = {};
  db.entries.forEach(e => { if (isSpend(e) && e.ts >= mS && e.ts < mE) { const o = byCat[e.cat] || (byCat[e.cat] = { n: 0, c: 0 }); o.n++; o.c += e.cents; } });
  const rank = Object.keys(byCat).map(k => ({ cat: catOf(k), ...byCat[k] })).sort((x, y) => y.c - x.c);
  const where = rank.length ? `<div class="sec"><div class="sec-h"><span class="sec-t">本月花在哪</span></div>
    <div class="card st-list">${rank.map(r => `<div class="st-row">
      <span class="ico" style="width:38px;height:38px;border-radius:11px;background:${r.cat.bg};color:${r.cat.c}">${ms(r.cat.icon, '', 'font-size:21px')}</span>
      <div class="st-m"><div class="st-mt"><span>${r.cat.name}<small class="st-n">${r.n} 次</small></span><span class="num">¥${moneyS(r.c)}</span></div>
        <div class="st-mb"><div class="st-track"><div style="width:${Math.max(3, r.c / rank[0].c * 100)}%;background:${r.cat.c}"></div></div></div></div>
    </div>`).join('')}</div></div>` : '';
  let main;
  if (b) {
    const pct = spent / b, over = spent > b, rem = b - spent;
    const col = over ? '#FF3B30' : pct >= 0.8 ? '#FF9500' : '#12A06F', tr = over ? '#FFECEB' : pct >= 0.8 ? '#FFF4E5' : '#E7F6EF';
    const R = 63, C = 2 * Math.PI * R, pf = Math.min(1, pct);
    const per = Math.floor(rem / left / 100);
    const tip = over ? `已经超出 <b class="num" style="color:#1D1D1F">¥${moneyS(-rem)}</b>，这个月剩下的日子尽量少花`
      : `剩下 ${left} 天，每天还能花 <b class="num" style="color:#1D1D1F">¥${per.toLocaleString('en-US')}</b>`;
    main = `<div class="card" style="padding:20px;display:flex;flex-direction:column;gap:20px">
      <div style="display:flex;align-items:center;gap:12px">
        <span class="ico" style="width:46px;height:46px;border-radius:13px;background:#FFECEB;color:#FF3B30">${yenIco(24)}</span>
        <div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:2px"><span class="row-t" style="font-size:17px;font-weight:700">${n.getMonth() + 1} 月预算</span>
          <span style="display:flex;align-items:center;gap:4px;font-size:12px;color:#98989D">${ms('event', 'o', 'font-size:15px')}${n.getMonth() + 1} 月 ${dim} 日结束 · 还有 ${left} 天</span></div>
        <button class="icon-btn" style="width:36px;height:36px;border:0;background:#F2F2F7;color:#6E6E73" data-a="budget" aria-label="修改预算">${ms('edit', 'o', 'font-size:20px')}</button>
      </div>
      <div style="display:flex;align-items:center;gap:22px">
        <div class="ring"><svg width="148" height="148" viewBox="0 0 148 148" aria-hidden="true"><circle cx="74" cy="74" r="${R}" fill="none" stroke="${tr}" stroke-width="12"/>${pf > 0 ? `<circle cx="74" cy="74" r="${R}" fill="none" stroke="${col}" stroke-width="12" stroke-linecap="round" stroke-dasharray="${(C * pf).toFixed(2)} ${C.toFixed(2)}" transform="rotate(-90 74 74)"/>` : ''}</svg>
          <div class="ring-c"><span class="num" style="font-weight:800;font-size:36px;letter-spacing:-1.2px;line-height:1;color:${over ? col : 'inherit'}">${Math.floor(pct * 100)}<span style="font-size:18px;color:#6E6E73">%</span></span><span style="font-size:12px;color:#98989D;margin-top:4px">已用</span></div></div>
        <div style="flex:1;display:flex;flex-direction:column;gap:14px;min-width:0">
          <div style="display:flex;flex-direction:column;gap:2px"><span class="mut2" style="font-size:12px">已花</span><span class="num" style="font-weight:800;font-size:24px;letter-spacing:-.6px">¥${moneyS(spent)}</span></div>
          <div style="height:1px;background:#E5E5EA"></div>
          <div style="display:flex;gap:16px">
            <div style="display:flex;flex-direction:column;gap:2px"><span class="mut2" style="font-size:12px">预算</span><span class="num" style="font-weight:700;font-size:15px">¥${moneyS(b)}</span></div>
            <div style="display:flex;flex-direction:column;gap:2px"><span class="mut2" style="font-size:12px">${over ? '超出' : '还剩'}</span><span class="num" style="font-weight:700;font-size:15px;color:${over ? col : 'inherit'}">¥${moneyS(Math.abs(rem))}</span></div>
          </div>
        </div>
      </div>
      <div class="tip" style="background:${over ? '#FFF5F4' : pct >= 0.8 ? '#FFF9F0' : '#F0FAF5'}">${ms(over ? 'trending_up' : 'trending_down', '', 'color:' + col)}<span>${tip}</span></div>
    </div>`;
  } else {
    const ref = lastM ? Math.ceil(lastM / 10000) * 10000 : 0;
    const presets = [
      ...(ref ? [['参考上月', ref, `上个月花了 ¥${moneyS(lastM)}`]] : []),
      ['省着点', 150000, '每天约 ¥50'], ['日常', 300000, '每天约 ¥100'], ['宽松', 500000, '每天约 ¥167']];
    main = `<div class="g-empty">
      <svg viewBox="0 0 28 28" width="56" height="56" fill="currentColor" aria-hidden="true">${IC.budget}</svg>
      <b>还没有预算</b>
      <p>给每个月的花费定一条线，<br>快超过时会提醒你。</p>
      <button class="g-cta" data-a="budget">${ms('add', '', 'font-size:20px')}设置预算</button>
    </div>
    <div class="sec"><div class="sec-h"><span class="sec-t">从这些开始</span></div>
      <div class="card ilist">${presets.map(([t, c, sub]) => `<button class="irow" data-a="budget" data-c="${c}">
        <span class="ico" style="width:36px;height:36px;border-radius:10px;background:#FFECEB;color:#FF3B30">${yenIco(19)}</span>
        <div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:1px"><span class="row-t">${t} · ¥${moneyS(c)}</span><span class="row-s">${sub}</span></div>
        ${ms('chevron_right', 'o', 'font-size:22px;color:#C7C7CC')}</button>`).join('')}</div></div>`;
  }
  return `<div class="page">
    <div class="top"><span class="h-title">预算</span></div>
    ${main}
    ${where}
  </div>${tabbar('goals')}`;
}

/* ---------- 统计 ---------- */
function periodInfo(p, off) {
  off = off || 0;
  const now = new Date(), cur = off === 0;
  if (p === 'week') {
    const s = addDays(weekStart(now), off * 7), e = addDays(s, 7);
    const buckets = []; for (let i = 0; i < 7; i++) { const d = addDays(s, i); buckets.push({ a: +d, b: +addDays(d, 1), l: '周' + WD[d.getDay()], cur: dkey(d) === dkey(now), fut: d > now }); }
    const title = cur ? '本周节省' : off === -1 ? '上周节省' : `${md(s)} – ${addDays(e, -1).getDate()} 日`;
    return { title, s, e, prevS: addDays(s, -7), cmpL: cur ? '比上周同期' : '比前一周', buckets, cur, back: '本周' };
  }
  if (p === 'year') {
    const y = now.getFullYear() + off;
    const s = new Date(y, 0, 1), e = new Date(y + 1, 0, 1);
    const buckets = []; for (let m = 0; m < 12; m++) { const a = new Date(y, m, 1); buckets.push({ a: +a, b: +new Date(y, m + 1, 1), l: String(m + 1), cur: cur && m === now.getMonth(), fut: a > now }); }
    return { title: y + ' 年节省', s, e, prevS: new Date(y - 1, 0, 1), cmpL: cur ? '比去年同期' : '比前一年', buckets, cur, back: '今年' };
  }
  const s = new Date(now.getFullYear(), now.getMonth() + off, 1), e = new Date(s.getFullYear(), s.getMonth() + 1, 1);
  const buckets = [];
  for (let i = 0; i < 5; i++) {
    const a = addDays(s, i * 7); if (a >= e) break;
    const b = i === 4 ? e : addDays(s, i * 7 + 7);
    buckets.push({ a: +a, b: +(b > e ? e : b), l: '第' + (i + 1) + '周', cur: now >= a && now < b, fut: a > now });
  }
  const title = (s.getFullYear() !== now.getFullYear() ? s.getFullYear() + ' 年 ' : '') + (s.getMonth() + 1) + ' 月节省';
  return { title, s, e, prevS: new Date(s.getFullYear(), s.getMonth() - 1, 1), cmpL: cur ? '比上月同期' : '比前一月', buckets, cur, back: '本月' };
}
/* 最早能翻到哪一期：第一条记录所在的那一期（至少能看上一期） */
function minOff(p) {
  if (!db.entries.length) return -1;
  const f = new Date(Math.min(...db.entries.map(e => e.ts))), n = new Date();
  let o;
  if (p === 'week') o = Math.round((weekStart(f) - weekStart(n)) / (7 * DAY));
  else if (p === 'year') o = f.getFullYear() - n.getFullYear();
  else o = (f.getFullYear() - n.getFullYear()) * 12 + f.getMonth() - n.getMonth();
  return Math.min(o, -1);
}
/* 统计页：参考「屏幕使用时间 / 健康」——摘要数字 + 按类别堆叠的柱状图（可点选）+ 分组排行 + 亮点卡片 */
function niceMax(v) {
  v = Math.max(v, 1000);
  const y = v / 100, p = Math.pow(10, Math.floor(Math.log10(y))), n = y / p;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * p * 100;
}
function bucketName(p, b) {
  const a = new Date(b.a);
  if (p === 'week') return md(a) + ' 周' + WD[a.getDay()];
  if (p === 'year') return a.getFullYear() + ' 年 ' + (a.getMonth() + 1) + ' 月';
  const e = new Date(b.b - 1);
  return (a.getMonth() + 1) + ' 月 ' + a.getDate() + '–' + e.getDate() + ' 日';
}
let ST = null;
function vStats() {
  const p = ui.stats.p, off = ui.stats.off || 0, P = periodInfo(p, off), now = Date.now();
  const B = P.buckets;
  if (SP()) P.title = P.title.replace('节省', '花费');
  let sel = ui.stats.sel;
  if (sel != null && (!B[sel] || B[sel].fut)) sel = ui.stats.sel = null;

  // 每个时段、每个类别的金额
  const cells = B.map(b => { const m = {}; inRange(b.a, b.b).forEach(e => { m[e.cat] = (m[e.cat] || 0) + e.cents; }); return m; });
  const vals = cells.map(m => Object.values(m).reduce((s, v) => s + v, 0));
  const totCat = {}; cells.forEach(m => Object.keys(m).forEach(k => { totCat[k] = (totCat[k] || 0) + m[k]; }));
  const order = Object.keys(totCat).sort((x, y) => totCat[y] - totCat[x]);
  const top = niceMax(Math.max(...vals, 1));
  const past = B.filter(b => !b.fut).length || 1;
  const sum = sumRange(+P.s, +P.e);
  const avg = Math.round(sum / past);

  // 摘要：未选中时显示整个时段；选中某根柱子时显示那一段
  const rangeTxt = p === 'week' ? `${md(P.s)} – ${md(addDays(P.e, -1))}` : p === 'month' ? `${P.s.getFullYear()} 年 ${P.s.getMonth() + 1} 月` : `${P.s.getFullYear()} 年`;
  const unit = p === 'year' ? '月均' : p === 'month' ? '周均' : '日均';
  let label, value, sub, cmp = '';
  if (sel != null) {
    label = bucketName(p, B[sel]);
    value = vals[sel];
    const n = inRange(B[sel].a, B[sel].b).length;
    sub = n ? `${SP() ? '花了' : '忍住'} ${n} 次` : '这段时间没有记录';
  } else {
    const prev = P.cur ? sumRange(+P.prevS, +P.prevS + (now - P.s)) : sumRange(+P.prevS, +P.s);
    const diff = sum - prev;
    label = P.title;
    value = sum;
    cmp = !sum && !prev ? '' : diff >= 0
      ? `<span class="st-cmp up">${ms('arrow_upward', '', 'font-size:15px')}${P.cmpL}多 ¥${moneyS(diff)}</span>`
      : `<span class="st-cmp">${ms('arrow_downward', '', 'font-size:15px')}${P.cmpL}少 ¥${moneyS(-diff)}</span>`;
    sub = rangeTxt;
  }

  // 给按住拖动用的数据
  const sumHtml = { label, sub };
  ST = { p, B, vals, sumHtml, names: B.map(b => bucketName(p, b)), counts: B.map(b => inRange(b.a, b.b).length) };
  const key = p + ':' + off, grow = ui.stats.key !== key;
  ui.stats.key = key;

  // 柱状图
  const cols = B.map((b, i) => {
    const segs = order.filter(k => cells[i][k]).map(k => `<i style="flex:${cells[i][k]} 1 0px;background:${catOf(k).c}"></i>`).join('');
    const frac = vals[i] / top, zero = !vals[i];
    const xl = p === 'week' ? WD[new Date(b.a).getDay()] : p === 'year' ? (new Date(b.a).getMonth() + 1) : new Date(b.a).getDate() + '日';
    return `<button class="st-col${sel === i ? ' on' : ''}${sel != null && sel !== i ? ' dim' : ''}${b.cur ? ' cur' : ''}" data-a="sbar" data-i="${i}" ${b.fut ? 'disabled' : ''} aria-label="${bucketName(p, b)} ¥${moneyS(vals[i])}">
      <span class="st-bar${zero ? ' zero' : ''}" style="--i:${i}${zero ? (b.fut ? ';visibility:hidden' : '') : `;height:max(4px, calc(var(--h) * ${frac.toFixed(4)} * 1px))`}">${segs}</span><span class="st-x">${xl}</span></button>`;
  }).join('');
  const avgLine = sum ? `<div class="st-avg" style="bottom:calc(var(--h) * ${(avg / top).toFixed(4)} * 1px + 24px)"><span aria-label="${unit} ¥${moneyS(Math.round(avg / 100) * 100)}">¥${moneyS(Math.round(avg / 100) * 100)}</span></div>` : '';
  const legend = order.length ? `<div class="st-legend">${order.slice(0, sum ? 4 : 5).map(k => `<span><i style="background:${catOf(k).c}"></i>${catOf(k).name}</span>`).join('')}${sum ? `<span class="st-lavg"><i></i>${unit}</span>` : ''}</div>` : '<div class="st-legend">这段时间没有记录</div>';

  // 排行：跟随选中的时段
  const rs = sel != null ? B[sel].a : +P.s, re = sel != null ? B[sel].b : +P.e;
  const byCat = {};
  inRange(rs, re).forEach(e => { const o = byCat[e.cat] || (byCat[e.cat] = { n: 0, c: 0 }); o.n++; o.c += e.cents; });
  const rank = Object.keys(byCat).map(k => ({ cat: catOf(k), ...byCat[k] })).sort((x, y) => y.c - x.c);
  const rmax = rank.length ? rank[0].c : 1;

  return `<div class="page">
    <div class="top"><span class="h-title">统计</span></div>
    <div class="seg lg st-seg">${[['week', '周'], ['month', '月'], ['year', '年']].map(([k, l]) => `<button class="${p === k ? 'on' : ''}" data-a="period" data-p="${k}">${l}</button>`).join('')}</div>
    <div class="card st-card">
      <div class="st-head">
        <div class="st-sum">
          <span class="st-l" id="st-l">${label}</span>
          <div class="big"><span style="font-size:24px;color:var(--mut)">¥</span><span id="st-num" style="font-size:44px" data-to="${value}">${moneyS(ui.stats.shown == null ? value : ui.stats.shown)}</span></div>
          <span class="st-s" id="st-s">${sub}</span>
          <span class="st-c" id="st-c">${cmp}</span>
        </div>
        <div class="st-nav">
          ${off < 0 ? `<button class="st-back" data-a="spage" data-d="0">${P.back}</button>` : ''}
          <button class="st-pg" data-a="spage" data-d="-1" ${off <= minOff(p) ? 'disabled' : ''} aria-label="上一期">${ms('chevron_left')}</button>
          <button class="st-pg" data-a="spage" data-d="1" ${off >= 0 ? 'disabled' : ''} aria-label="下一期">${ms('chevron_right')}</button>
        </div>
      </div>
      <div class="st-chart" style="--h:150">
        <div class="st-rule" id="st-rule"></div><div class="st-tip" id="st-tip"></div>
        <div class="st-grid">${[1, 0.5, 0].map(f => `<div style="bottom:calc(var(--h) * ${f} * 1px + 24px)"><span>${f ? '¥' + moneyS(top * f) : '0'}</span></div>`).join('')}</div>
        ${avgLine}
        <div class="st-cols${grow ? ' grow' : ''}${sel != null ? ' has-sel' : ''}" id="st-cols" style="grid-template-columns:repeat(${B.length},minmax(0,1fr))">${cols}</div>
      </div>
      ${legend}
    </div>
    <div class="sec">
      <div class="sec-h"><span class="sec-t">按类别</span>${sel != null ? `<span class="mut2" style="font-size:13px">${bucketName(p, B[sel])}</span>` : ''}</div>
      ${rank.length ? `<div class="card st-list">${rank.map(r => `<div class="st-row">
        <span class="ico" style="width:38px;height:38px;border-radius:11px;background:${r.cat.bg};color:${r.cat.c}">${ms(r.cat.icon, '', 'font-size:21px')}</span>
        <div class="st-m"><div class="st-mt"><span>${r.cat.name}<small class="st-n">${r.n} 次</small></span><span class="num">¥${moneyS(r.c)}</span></div>
          <div class="st-mb"><div class="st-track"><div style="width:${Math.max(3, r.c / rmax * 100)}%;background:${r.cat.c}"></div></div></div></div>
      </div>`).join('')}</div>` : `<div class="card empty">这段时间还没有记录</div>`}
    </div>
    ${insight()}
  </div>${tabbar('stats')}`;
}
function insight() {
  let title, text;
  const svs = mine();
  if (svs.length < 5) {
    title = '再记几次';
    text = `再记 <b class="num">${5 - svs.length}</b> 次，这里会告诉你最容易在什么时候忍不住。`;
  } else {
    const m = {};
    svs.forEach(e => { const k = new Date(e.ts).getDay() + '|' + e.cat; const b = m[k] || (m[k] = { n: 0, c: 0 }); b.n++; b.c += e.cents; });
    const [k, b] = Object.entries(m).sort((x, y) => y[1].n - x[1].n || y[1].c - x[1].c)[0];
    const [wd, cat] = k.split('|');
    const c = catOf(cat);
    title = SP() ? `周${WD[wd]}最常花在${c.name}` : `周${WD[wd]}最容易${c.verb}`;
    text = SP() ? `已经花了 ${b.n} 次，平均每次 <b class="num">¥${moneyS(Math.round(b.c / b.n))}</b>。` : `已经出现 ${b.n} 次。提前准备一下，每次能节省约 <b class="num">¥${moneyS(Math.round(b.c / b.n))}</b>。`;
  }
  return `<div class="card st-hl">
    <div class="st-hl-h">${ms('lightbulb', '', 'font-size:18px')}小发现</div>
    <div class="st-hl-t">${title}</div>
    <div class="st-hl-b">${text}</div></div>`;
}

/* ---------- 目标 ---------- */
function vGoals() {
  if (SP()) return vBudget();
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
      ? `每天节省 <b class="num" style="color:#1D1D1F">¥${per.toLocaleString('en-US')}</b>，就能在 ${md(parseDay(g.deadline))}前存够`
      : `已过目标日，还差 <b class="num" style="color:#1D1D1F">¥${moneyS(remain)}</b>，加油`;
    const nextIdx = [0.25, 0.5, 0.75, 1].findIndex(p => pct < p);
    main = `<div class="card" style="padding:20px;display:flex;flex-direction:column;gap:20px">
      <div style="display:flex;align-items:center;gap:12px">
        <span class="ico" style="width:46px;height:46px;border-radius:13px;background:${col[2]};color:${col[1]}">${ms(GICONS[g.icon][1], '', 'font-size:26px')}</span>
        <div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:2px"><span class="row-t" style="font-size:17px;font-weight:700">${esc(g.name)}</span>
          <span style="display:flex;align-items:center;gap:4px;font-size:12px;color:#98989D">${ms('event', 'o', 'font-size:15px')}${md(parseDay(g.deadline))} · ${left > 0 ? '还有 ' + left + ' 天' : left === 0 ? '就是今天' : '已过 ' + (-left) + ' 天'}</span></div>
        <button class="icon-btn" style="width:36px;height:36px;border:0;background:#F2F2F7;color:#6E6E73" data-a="gmenu" data-id="${g.id}" aria-label="更多">${ms('more_horiz')}</button>
      </div>
      <div style="display:flex;align-items:center;gap:22px">
        <div class="ring"><svg width="148" height="148" viewBox="0 0 148 148" aria-hidden="true"><circle cx="74" cy="74" r="${R}" fill="none" stroke="${col[2]}" stroke-width="12"/>${pct > 0 ? `<circle cx="74" cy="74" r="${R}" fill="none" stroke="${col[1]}" stroke-width="12" stroke-linecap="round" stroke-dasharray="${(C * pct).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 74 74)"/>` : ''}</svg>
          <div class="ring-c"><span class="num" style="font-weight:800;font-size:36px;letter-spacing:-1.2px;line-height:1">${Math.floor(pct * 100)}<span style="font-size:18px;color:#6E6E73">%</span></span><span style="font-size:12px;color:#98989D;margin-top:4px">已完成</span></div></div>
        <div style="flex:1;display:flex;flex-direction:column;gap:14px;min-width:0">
          <div style="display:flex;flex-direction:column;gap:2px"><span class="mut2" style="font-size:12px">已存</span><span class="num" style="font-weight:800;font-size:24px;letter-spacing:-.6px">¥${moneyS(cur.saved)}</span></div>
          <div style="height:1px;background:#E5E5EA"></div>
          <div style="display:flex;gap:16px">
            <div style="display:flex;flex-direction:column;gap:2px"><span class="mut2" style="font-size:12px">还差</span><span class="num" style="font-weight:700;font-size:16px;color:#3A3A3C">¥${moneyS(remain)}</span></div>
            <div style="display:flex;flex-direction:column;gap:2px"><span class="mut2" style="font-size:12px">目标</span><span class="num" style="font-weight:700;font-size:16px;color:#3A3A3C">¥${moneyS(g.cents)}</span></div>
          </div>
        </div>
      </div>
      <div style="display:flex;flex-direction:column;gap:8px">
        <div class="ms-dots">
          <div style="position:absolute;left:11px;right:11px;height:4px;border-radius:2px;background:#E5E5EA"></div>
          <div style="position:absolute;left:11px;width:calc((100% - 22px) * ${Math.min(1, pct).toFixed(3)});height:4px;border-radius:2px;background:${col[1]}"></div>
          <div style="position:relative;display:flex;justify-content:space-between;width:100%">${[0, 1, 2, 3].map(i => mst[i] ? `<span class="dot" style="background:${col[1]}">${ms('check')}</span>` : `<span class="dot" style="background:#fff;box-shadow:inset 0 0 0 3px ${i === nextIdx ? col[1] : '#D1D1D6'}"></span>`).join('')}</div>
        </div>
        <div style="display:flex;justify-content:space-between;font-size:11px;color:#98989D">${[25, 50, 75, 100].map((p, i) => `<span style="width:72px;text-align:${i === 0 ? 'left' : i === 3 ? 'right' : 'center'};${i === nextIdx ? 'color:' + col[1] + ';font-weight:700' : ''}">${p}%${mst[i] ? ' · ' + mdShort(new Date(mst[i])) : i === nextIdx ? ' 下一站' : ''}</span>`).join('')}</div>
      </div>
      <div class="tip" style="background:${col[3]}">${ms('trending_up', '', 'color:' + col[1])}<span>${tipTxt}</span></div>
    </div>`;
  } else {
    main = `<div class="g-empty">
      <svg viewBox="0 0 28 28" width="56" height="56" fill="currentColor" aria-hidden="true">${IC.flag}</svg>
      <b>${done.length ? '目标都达成了' : '还没有目标'}</b>
      <p>${done.length ? '再定一个新目标，继续把忍住的钱存起来。' : '给忍住的钱一个去处，<br>每次忍住都会自动存进目标。'}</p>
      <a href="#/goal-new" class="g-cta">${ms('add', '', 'font-size:20px')}新建目标</a>
    </div>
    <div class="sec"><div class="sec-h"><span class="sec-t">从这些开始</span></div>
      <div class="card ilist">${GTPL.map((t, i) => { const col = GCOLORS[t[2]]; return `<button class="irow" data-a="gtpl" data-i="${i}">
        <span class="ico" style="width:36px;height:36px;border-radius:10px;background:${col[2]};color:${col[1]}">${ms(GICONS[t[1]][1], '', 'font-size:21px')}</span>
        <div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:1px"><span class="row-t">${t[0]}</span><span class="row-s">${t[3]}</span></div>
        ${ms('chevron_right', 'o', 'font-size:22px;color:#C7C7CC')}</button>`; }).join('')}</div></div>`;
  }
  const row = o => {
    const g = o.g, col = GCOLORS[g.color];
    return `<button class="irow" data-a="gmenu" data-id="${g.id}" style="gap:14px">
      <span class="ico" style="width:42px;height:42px;background:${col[2]};color:${col[1]}">${ms(GICONS[g.icon][1], '', 'font-size:24px')}</span>
      <div class="row-m" style="gap:7px">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><span class="row-t" style="font-weight:600">${esc(g.name)}</span>${g.done ? `<span class="badge" style="background:#E7F6EF;color:#0F8A5F;padding:2px 8px 2px 5px">${ms('check_circle', '', 'font-size:14px')}已达成</span>` : `<span class="num mut2" style="font-size:13px;font-weight:600;white-space:nowrap">¥${moneyS(o.saved)} / ¥${moneyS(g.cents)}</span>`}</div>
        <div class="prog"><div style="width:${(o.pct * 100).toFixed(1)}%;background:${g.done ? '#12A06F' : col[1]}"></div></div>
        <span class="row-s">${g.done ? '¥' + moneyS(g.cents) + ' · ' + md(new Date(g.done)) + '完成' : '排在「' + esc(cur ? cur.g.name : '') + '」之后'}</span>
      </div></button>`;
  };
  const rest = others.concat(done);
  return `<div class="page">
    <div class="top"><span class="h-title">目标</span>${db.goals.length ? `<a href="#/goal-new" class="add-btn" aria-label="新建目标">${ms('add', '', 'font-size:22px')}</a>` : ''}</div>
    ${main}
    ${rest.length ? `<div class="sec"><div class="sec-h"><span class="sec-t">其他目标</span><span class="mut2" style="font-size:13px">按顺序存</span></div><div class="card ilist" style="--inset:72px">${rest.map(row).join('')}</div></div>` : ''}
  </div>${tabbar('goals')}`;
}
/* 点目标的「···」：和点一条记录的详情弹窗同一种样式（底部白色面板 + 把手 + 大按钮） */
function goalMenu(id) {
  const gs = goalState();
  const o = gs.find(x => x.g.id === id); if (!o) return;
  const g = o.g, col = GCOLORS[g.color], cur = gs.find(x => !x.g.done);
  const canCur = !g.done && cur && cur.g.id !== id;
  const bg = document.createElement('div');
  bg.className = 'sheet-bg';
  bg.innerHTML = `<div class="qsheet" style="gap:18px">
    <span class="grab"></span>
    <div style="display:flex;align-items:center;gap:12px">
      <span class="ico" style="width:46px;height:46px;border-radius:13px;background:${col[2]};color:${col[1]}">${ms(GICONS[g.icon][1], '', 'font-size:26px')}</span>
      <div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:2px"><span class="row-t" style="font-size:17px;font-weight:700">${esc(g.name)}</span><span class="row-s">${g.done ? '已经存够了' : md(parseDay(g.deadline)) + '前存够'}</span></div>
      <button class="es-x" data-q="close" aria-label="关闭">${ms('close', 'o')}</button>
    </div>
    <div class="es-amt"><span class="h-sub">已存 ${Math.floor(o.pct * 100)}%</span><span class="amt-big" style="color:${col[1]}"><span style="font-size:24px">¥</span><span style="font-size:48px">${moneyS(o.saved)}</span><span style="font-size:20px;color:var(--mut2);margin-left:6px">/ ¥${moneyS(g.cents)}</span></span></div>
    ${canCur ? `<button class="es-btn" data-q="cur">${ms('flag', 'o')}设为当前目标</button>` : ''}
    <div style="display:flex;gap:10px;${canCur ? 'margin-top:-8px' : ''}">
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
    if (q === 'cur') {
      const i = db.goals.indexOf(g), j = db.goals.indexOf(cur.g);
      db.goals.splice(i, 1); db.goals.splice(j, 0, g); persist(); close(); render(true); return;
    }
    if (q === 'edit') {
      close();
      ui.gnew = { editId: g.id, name: g.name, amt: String(g.cents / 100), dur: 3, date: g.deadline, icon: g.icon, color: g.color };
      go('goal-new'); return;
    }
    if (q === 'del') {
      if (!b.classList.contains('arm')) { b.classList.add('arm'); b.querySelector('span:last-child').textContent = '再点一次删除'; return; }
      db.goals = db.goals.filter(x => x.id !== id); persist(); close(); render(true);
    }
  });
  document.body.appendChild(bg);
}
/* 确认弹窗：同一种底部白色面板，标题 + 说明 + 红色确认按钮 + 取消 */
function sheet(title, acts, msg) {
  const bg = document.createElement('div');
  bg.className = 'sheet-bg';
  bg.innerHTML = `<div class="qsheet" style="gap:10px">
    <span class="grab"></span>
    <div class="cf-h"><b>${esc(title)}</b>${msg ? `<span>${esc(msg)}</span>` : ''}</div>
    ${acts.map((a, i) => `<button class="es-btn ${a[2] || ''}" data-i="${i}">${esc(a[0])}</button>`).join('')}
    <button class="es-btn" data-i="x">取消</button>
  </div>`;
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
    <div class="top"><button class="icon-btn" data-a="back" aria-label="关闭">${ms('close', 'o')}</button><span class="bar-title">${s.editId ? '修改目标' : '新目标'}</span><span class="spacer"></span></div>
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
    <button class="btn" data-a="gcreate" style="margin-top:auto">${s.editId ? '保存' : '创建目标'}</button>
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
  const eo = s.editId ? goalState().find(x => x.g.id === s.editId) : null, saved = eo ? Math.min(eo.saved, cents || eo.saved) : 0;
  const per = cents && left > 0 ? Math.ceil(Math.max(0, cents - saved) / left / 100) : 0;
  /* 和目标页的大圆环、首页目标卡的小圆环同一套：轨道用目标色的浅色，中间只放图标；0% 时只有轨道 */
  const C = 2 * Math.PI * 40, pf = cents && saved ? Math.min(1, saved / cents) : 0;
  return `<div class="g-ring" style="width:92px;height:92px;color:${col[1]}">
      <svg width="92" height="92" viewBox="0 0 92 92" aria-hidden="true"><circle cx="46" cy="46" r="40" fill="none" stroke="${col[2]}" stroke-width="9"/>${pf > 0 ? `<circle cx="46" cy="46" r="40" fill="none" stroke="${col[1]}" stroke-width="9" stroke-linecap="round" stroke-dasharray="${(C * pf).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 46 46)"/>` : ''}</svg>
      ${ms(GICONS[s.icon][1], '', 'font-size:34px')}</div>
    <div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:4px">
      <span class="mut2" style="font-size:12px">${s.editId ? '修改后' : '预览'}</span>
      <span class="row-t" style="font-size:18px;font-weight:700">${esc(s.name) || '<span class="mut2">目标名称</span>'}</span>
      <span class="num mut" style="font-size:14px;font-weight:600">¥${moneyS(saved)} / ¥${cents ? moneyS(cents) : '—'}</span>
      <span style="display:flex;align-items:center;gap:4px;font-size:12px;color:${col[1]};font-weight:600">${ms('trending_up', '', 'font-size:15px')}${per ? `每天节省约 ¥${per.toLocaleString('en-US')}，${md(parseDay(dl))}前存够` : `${md(parseDay(dl))}前存够`}</span></div>`;
}
function updPreview() { const el = document.getElementById('gprev'); if (el) el.innerHTML = gPreview(); }

/* ---------- 我的 / 记录 ---------- */
/* 「我的」顶部卡片：账本名 + 第几天 → 大号累计金额 → 最近 14 天每天的金额条 → 三个等宽小格子 */
function meCard(sp, gs) {
  const list = sp ? mine() : saves(), sum = list.reduce((t, e) => t + e.cents, 0);
  const first = list.length ? new Date(Math.min(...list.map(e => e.ts))) : null;
  const today = sod(new Date()).getTime();
  const days = first ? Math.round((today - sod(first).getTime()) / 864e5) + 1 : 0;
  const vals = Array.from({ length: 14 }, (_, i) => {
    const d0 = today - (13 - i) * 864e5, d1 = d0 + 864e5;   // 按自然日算（夏令时差 1 小时也落在同一天）
    return list.reduce((t, e) => t + (e.ts >= d0 && e.ts < d1 ? e.cents : 0), 0);
  });
  const top = Math.max(...vals), active = vals.filter(Boolean).length;
  const bars = vals.map((v, i) => `<i class="${v ? '' : 'z'}${i === 13 ? ' t' : ''}"${v ? ` style="height:${Math.max(12, Math.round(v / top * 100))}%"` : ''}></i>`).join('');
  const tile = (t, v, u, extra = '') => `<div class="me-tile"${extra}><span>${t}</span><b class="num">${v}${u ? `<small>${u}</small>` : ''}</b></div>`;
  const b = db.budget, left = b ? b - monthSpent() : 0;
  const tiles = sp
    ? tile('花费次数', list.length, '笔') + tile('本月花费', '¥' + moneyS(monthSpent()), '')
      + (b ? tile(left >= 0 ? '预算剩余' : '超出预算', '¥' + moneyS(Math.abs(left)), '', left < 0 ? ' style="--tc:#E0281E"' : '')
           : `<button class="me-tile" data-a="budget"><span>每月预算</span><b style="font-size:16px;font-weight:600">去设置</b></button>`)
    : tile('忍住次数', list.length, '次') + tile('平均每次', '¥' + moneyS(list.length ? Math.round(sum / list.length) : 0), '')
      + tile('达成目标', gs.filter(o => o.g.done).length, '个');
  return `<div class="card me-card">
      <div class="me-top">
        <span class="me-ico">${ms('savings')}</span>
        <div class="me-tt"><b>账本</b><span>${first ? `第 ${days} 天 · ${first.getMonth() + 1} 月 ${first.getDate()} 日开始` : '记下第一笔，从今天开始'}</span></div>
      </div>
      <div class="me-hero">
        <span>${sp ? '累计花费' : '累计节省'}</span>
        <b class="num${sum ? '' : ' zero'}"><small>¥</small>${money(sum, true)}<small>.${pad(sum % 100)}</small></b>
      </div>
      <div class="me-spark" role="img" aria-label="${active ? `最近 14 天有 ${active} 天有记录` : '最近 14 天没有记录'}">${bars}</div>
      <div class="me-spark-x"><span>14 天前</span><span>${active ? `${active} 天有记录` : ''}</span><span>今天</span></div>
      <div class="me-tiles">${tiles}</div>
    </div>`;
}
function vMe() {
  const gs = goalState(), sp = SP();
  const standalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  // 参照 iOS「设置」：实心彩色小方块图标 + 白色符号，右侧灰色数值 + 箭头
  const item = (a, icon, bg, t, val) => `<button class="irow" data-a="${a}"><span class="sico" style="background:${bg}">${ms(icon)}</span><span class="irow-t">${t}</span>${val ? `<span class="irow-v num">${val}</span>` : ''}${ms('chevron_right', 'o', 'font-size:22px;color:#C7C7CC;margin-left:-4px')}</button>`;
  return `<div class="page">
    <div class="top"><span class="h-title">我的</span></div>
    ${meCard(sp, gs)}
    ${standalone ? '' : `<div class="sec"><div class="card ilist"><div class="irow" style="align-items:flex-start;cursor:default">
      <span class="sico" style="background:#007AFF">${ms('ios_share')}</span>
      <div style="display:flex;flex-direction:column;gap:3px;min-width:0"><span class="irow-t" style="font-weight:600">添加到主屏幕</span><span style="font-size:14px;line-height:1.45;color:var(--mut)">在 Safari 里点「分享」，选「添加到主屏幕」。之后能像 App 一样全屏打开，没网也能用。</span></div></div></div></div>`}
    <div class="sec">
      <div class="card ilist" style="--inset:58px">
        ${item('nav-history', 'history', '#8E8E93', '全部记录', db.entries.length + ' 条')}
        ${item('export', 'download', '#34C759', '导出备份')}
        ${item('import', 'upload', '#007AFF', '导入备份')}
      </div>
      <p class="sec-foot">数据只保存在这台手机上，不会上传。建议偶尔导出一份备份；导入会替换当前所有数据。</p>
    </div>
    <div class="sec"><div class="card ilist"><button class="irow irow-danger" data-a="wipe">清空所有数据</button></div></div>
    <input type="file" id="imp" accept="application/json,.json" hidden>
  </div>${tabbar('me')}`;
}
function vHistory() {
  const es = mine().sort((a, b) => b.ts - a.ts), sg = SP() ? '−' : '+';
  const groups = [];
  es.forEach(e => { const k = dkey(new Date(e.ts)); let g = groups[groups.length - 1]; if (!g || g.k !== k) groups.push(g = { k, d: new Date(e.ts), items: [], sum: 0 }); g.items.push(e); if (isSpend(e)) g.out = (g.out || 0) + e.cents; else g.sum += e.cents; });
  const today = dkey(new Date()), yest = dkey(addDays(new Date(), -1));
  return `<div class="page">
    <div class="top"><button class="icon-btn" data-a="back" aria-label="返回">${ms('arrow_back', 'o')}</button><span class="bar-title">${SP() ? '全部花费' : '全部记录'}</span><span class="spacer"></span></div>
    ${groups.length ? groups.map(g => `<div class="sec" style="gap:6px"><div class="day-h"><span>${g.k === today ? '今天' : g.k === yest ? '昨天' : md(g.d) + ' 周' + WD[g.d.getDay()]}</span><span class="num" style="font-weight:700">${sg}¥${moneyS(g.sum + (g.out || 0))}</span></div>
      <div class="card list grp">${g.items.map(rowEntry).join('')}</div></div>`).join('') : '<div class="card empty">还没有记录</div>'}
    <div style="text-align:center;font-size:12px;color:#98989D">点一条记录可以修改或删除</div>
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
      sheet(`导入 ${d.entries.length} 条记录、${d.goals.length} 个目标`, [['替换当前数据', () => {
        db = { v: 1, entries: d.entries, goals: d.goals }; if (+d.budget > 0) db.budget = Math.round(+d.budget); persist(); render(); toast('导入完成');
      }, 'danger']], '现在的记录和目标会被替换掉。');
    } catch (e) { toast('文件格式不对'); }
  };
  r.readAsText(file);
}

/* ---------- 事件 ---------- */
const VIEWS = { home: vHome, add: vAdd, stats: vStats, goals: vGoals, 'goal-new': vGoalNew, me: vMe, history: vHistory };
/* 数字滚动：从上次显示的值滚到新值 */
function rollNum(el, from, to, dur) {
  if (el._raf) cancelAnimationFrame(el._raf);
  if (from === to || matchMedia('(prefers-reduced-motion: reduce)').matches) { el.textContent = moneyS(to); return; }
  const t0 = performance.now();
  const step = t => {
    const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
    el.textContent = k < 1 ? moneyS(Math.round((from + (to - from) * e) / 100) * 100) : moneyS(to);
    if (k < 1) el._raf = requestAnimationFrame(step);
  };
  el._raf = requestAnimationFrame(step);
}
/* 统计图手势：轻点 = 选中/取消；左右快速滑 = 翻到上一期/下一期；按住再拖 = 逐根查看数值 */
let stSuppress = false;
function statsGestures() {
  const box = document.getElementById('st-cols'); if (!box || !ST) return;
  const tip = document.getElementById('st-tip'), rule = document.getElementById('st-rule');
  const L = document.getElementById('st-l'), N = document.getElementById('st-num'), S = document.getElementById('st-s'), C = document.getElementById('st-c');
  const cols = [...box.querySelectorAll('.st-col')];
  const lastPast = ST.B.reduce((m, b, i) => (b.fut ? m : i), 0);
  const idxAt = x => { const r = box.getBoundingClientRect(); return Math.max(0, Math.min(lastPast, Math.floor((x - r.left) / (r.width / cols.length)))); };
  let st = null, cur = -1;
  const show = i => {
    if (i === cur) return; cur = i;
    cols.forEach((c, k) => { c.classList.toggle('dim', k !== i); c.classList.toggle('on', k === i); });
    const c = cols[i], cr = c.getBoundingClientRect(), br = box.parentElement.getBoundingClientRect();
    const cx = cr.left + cr.width / 2 - br.left;
    rule.style.left = cx + 'px'; rule.classList.add('show');
    tip.innerHTML = `<b class="num">¥${moneyS(ST.vals[i])}</b><span>${ST.names[i]}</span>`;
    tip.classList.add('show');
    const tw = tip.offsetWidth, maxL = br.width - tw;
    tip.style.left = Math.max(0, Math.min(maxL, cx - tw / 2)) + 'px';
    L.textContent = ST.names[i]; N.textContent = moneyS(ST.vals[i]);
    S.textContent = ST.counts[i] ? `忍住 ${ST.counts[i]} 次` : '这段时间没有记录'; C.textContent = '';
    if (navigator.vibrate) navigator.vibrate(4);
  };
  const end = commit => {
    rule.classList.remove('show'); tip.classList.remove('show');
    if (commit && cur >= 0) { ui.stats.sel = cur; ui.stats.shown = ST.vals[cur]; render(true); }
    cur = -1;
  };
  box.addEventListener('pointerdown', ev => {
    if (ev.button > 0) return;
    st = { x: ev.clientX, y: ev.clientY, t: performance.now(), mode: null, id: ev.pointerId };
    st.hold = setTimeout(() => { if (st && !st.mode) { st.mode = 'scrub'; box.setPointerCapture(st.id); show(idxAt(st.x)); } }, 180);
  });
  box.addEventListener('pointermove', ev => {
    if (!st) return;
    const dx = ev.clientX - st.x, dy = ev.clientY - st.y;
    if (st.mode === 'scrub') { ev.preventDefault(); show(idxAt(ev.clientX)); return; }
    if (!st.mode && Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(dy)) { st.mode = 'swipe'; clearTimeout(st.hold); }
    else if (!st.mode && Math.abs(dy) > 10) { clearTimeout(st.hold); st = null; }
  });
  const up = ev => {
    if (!st) return;
    clearTimeout(st.hold);
    const dx = ev.clientX - st.x;
    if (st.mode === 'scrub') { stSuppress = true; end(true); }
    else if (st.mode === 'swipe') {
      stSuppress = true;
      if (Math.abs(dx) > 40) ACT.spage({ d: dx < 0 ? '1' : '-1' });
    }
    st = null;
    setTimeout(() => { stSuppress = false; }, 0);
  };
  box.addEventListener('pointerup', up);
  box.addEventListener('pointercancel', () => { if (st) clearTimeout(st.hold); if (st && st.mode === 'scrub') end(false); st = null; });
}
const AFTER = {
  add() {
    const n = document.getElementById('note');
    n.addEventListener('input', () => { ui.add.note = n.value; });
    const pg = document.getElementById('cat-pages'); if (!pg) return;
    const dots = [...document.querySelectorAll('.cat-dots i')];
    const page = Math.max(0, [...pg.children].findIndex(p => p.querySelector('.cat.on')));
    const sync = k => dots.forEach((d, i) => d.classList.toggle('on', i === k));
    pg.addEventListener('scroll', () => sync(Math.round(pg.scrollLeft / (pg.clientWidth || 1))), { passive: true });
    sync(page);
    if (page) requestAnimationFrame(() => { pg.scrollLeft = page * pg.clientWidth; });
  },
  home() {
    const n = document.getElementById('hero-int'); if (!n) return;
    const to = +n.dataset.to, from = ui.homeShown == null ? to : ui.homeShown;
    ui.homeShown = to;
    if (n._raf) cancelAnimationFrame(n._raf);
    if (from === to || matchMedia('(prefers-reduced-motion: reduce)').matches) { n.textContent = money(to, true); return; }
    const t0 = performance.now();
    const step = t => {
      const k = Math.min(1, (t - t0) / 650), e = 1 - Math.pow(1 - k, 3);
      n.textContent = money(k < 1 ? Math.round((from + (to - from) * e) / 100) * 100 : to, true);
      if (k < 1) n._raf = requestAnimationFrame(step);
    };
    n._raf = requestAnimationFrame(step);
  },
  stats() {
    const n = document.getElementById('st-num');
    if (n) { const to = +n.dataset.to, from = ui.stats.shown == null ? to : ui.stats.shown; rollNum(n, from, to, 450); ui.stats.shown = to; }
    statsGestures();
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
  ui.add = { a: amtStr(e.cents), cat: Math.max(0, CATS.findIndex(c => c.id === e.cat)), note: e.note || '', editId: e.id, ret, t: isSpend(e) ? 'spend' : 'save' };
  if (route() === 'add') { render(); const p = app.querySelector('.page'); if (p) p.classList.add('enter-modal'); }
  else go('add');
}
function back(fallback) { if (history.length > 1) history.back(); else go(fallback || 'home'); }

const ACT = {
  back() { back(); },
  quick(d) { quickSheet(d.cat); },
  cat(d) {
    ui.add.cat = +d.i;
    document.querySelectorAll('#cats .cat').forEach(b => b.classList.toggle('on', +b.dataset.i === ui.add.cat));
  },
  key(d) { pressKey(d.k); },
  budget(d) { budgetSheet(d && d.c ? +d.c : 0); },
  mode() { MODE = SP() ? 'save' : 'spend'; if (CATS[ui.add.cat] && CATS[ui.add.cat].sp) ui.add.cat = 0; localStorage.setItem('renzhu.mode', MODE); ui.homeShown = null; render(true); },
  save() {
    const cents = parseAmt(ui.add.a);
    if (!cents) { const a = document.getElementById('amt'); a.classList.remove('shake'); void a.offsetWidth; a.classList.add('shake'); return; }
    const note = (document.getElementById('note') || {}).value || '';
    const spend = addSp();
    if (ui.add.editId) {
      const e = db.entries.find(x => x.id === ui.add.editId);
      const ret = ui.add.ret || 'home', catId = CATS[ui.add.cat].id;
      ui.add = { a: '0', cat: 0, note: '' };
      if (!e) { location.replace('#/' + ret); return; }
      e.cents = cents; e.cat = catId; e.note = note.trim().slice(0, 40);
      if (spend) e.type = 'spend'; else delete e.type;
      persist(); goalState();
      lastSaved = { id: e.id, edit: true, ret };
      showSaved(e, null, null, true);
      return;
    }
    if (spend) {   // 花费：红色存钱罐动画
      spendAdd(cents, CATS[ui.add.cat].id, note);
      ui.add = { a: '0', cat: ui.add.cat, note: '' };
      return;
    }
    addEntry(cents, CATS[ui.add.cat].id, note);
    ui.add = { a: '0', cat: ui.add.cat, note: '' };
  },
  'saved-done'(d, el) {
    svClose(el);
    const ls = lastSaved; lastSaved = null;
    const to = el.getAttribute('href') === '#/goals' ? 'goals' : (ls && ls.edit && ls.ret) || 'home';
    if (route() === 'add') location.replace('#/' + to);
    else if (to === 'goals') go('goals'); else render(true);
  },
  'saved-undo'(d, el) {
    svClose(el);
    const ls = lastSaved; lastSaved = null;
    if (!ls) return;
    const e = db.entries.find(x => x.id === ls.id);
    db.entries = db.entries.filter(x => x.id !== ls.id);
    if (ls.doneId) { const g = db.goals.find(x => x.id === ls.doneId); if (g) g.done = null; }
    persist();
    if (route() === 'add' && e) { ui.add = { a: amtStr(e.cents), cat: Math.max(0, CATS.findIndex(c => c.id === e.cat)), note: e.note }; render(); }
    else render(true);
  },
  'saved-edit'(d, el) {
    svClose(el);
    const ls = lastSaved; lastSaved = null;
    const e = ls && db.entries.find(x => x.id === ls.id); if (!e) return;
    editEntry(e, route() === 'add' ? 'home' : route());
  },
  entry(d) {
    const e = db.entries.find(x => x.id === d.id); if (!e) return;
    const c = catOf(e.cat);
    entrySheet(e);
  },
  period(d) { ui.stats.p = d.p; ui.stats.off = 0; ui.stats.sel = null; render(true); },
  sbar(d) { if (stSuppress) return; ui.stats.sel = ui.stats.sel === +d.i ? null : +d.i; render(true); },
  spage(d) {
    const p = ui.stats.p, o = ui.stats.off || 0;
    const n = d.d === '0' ? 0 : Math.max(minOff(p), Math.min(0, o + +d.d));
    if (n === o) return;
    ui.stats.off = n; ui.stats.sel = null; render(true);
  },
  gmenu(d) { goalMenu(d.id); },
  gtpl(d) { const t = GTPL[+d.i]; gnewInit(); Object.assign(ui.gnew, { name: t[0], icon: t[1], color: t[2] }); go('goal-new'); },
  dur(d) { ui.gnew.dur = +d.i; render(true); },
  gicon(d) { ui.gnew.icon = +d.i; render(true); },
  gcolor(d) { ui.gnew.color = +d.i; render(true); },
  gcreate() {
    const s = ui.gnew, cents = parseAmt(s.amt);
    if (!s.name.trim()) { document.getElementById('g-name').focus(); toast('写一下想存钱买什么'); return; }
    if (!cents) { document.getElementById('g-amt').focus(); toast('填一个目标金额'); return; }
    if (daysLeft(gDeadline()) < 1) { toast('目标日要在今天之后'); return; }
    const eg = s.editId && db.goals.find(g => g.id === s.editId);
    if (eg) {
      if (eg.done && cents > eg.cents) eg.done = null;   // 目标金额调高了：重新开始存
      Object.assign(eg, { name: s.name.trim(), cents, icon: s.icon, color: s.color, deadline: gDeadline() });
    } else db.goals.push({ id: uid(), name: s.name.trim(), cents, icon: s.icon, color: s.color, deadline: gDeadline(), created: Date.now(), done: null });
    persist(); goalState(); ui.gnew = null;
    location.replace('#/goals');
  },
  'nav-history'() { go('history'); },
  export() { doExport(); },
  import() { document.getElementById('imp').click(); },
  wipe() {
    if (!db.entries.length && !db.goals.length) { toast('现在没有数据'); return; }
    sheet('清空所有记录和目标？', [['清空所有数据', () => {
      db = { v: 1, entries: [], goals: [] }; persist(); render();
    }, 'danger']], '清空后无法恢复，建议先导出一份备份。');
  }
};
/* iOS Safari 默认不触发 :active 按下样式，注册一个空的 touchstart 才会生效 */
document.addEventListener('touchstart', () => {}, { passive: true });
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

/* 输入框里按键盘的「完成 / 下一项」：iOS 默认没反应，这里手动收起键盘或跳到下一格 */
document.addEventListener('keydown', ev => {
  const t = ev.target;
  if (ev.key !== 'Enter' || ev.isComposing || t.tagName !== 'INPUT') return;
  ev.preventDefault();
  if (t.id === 'g-name') { const n = document.getElementById('g-amt'); if (n) { n.focus(); return; } }
  t.blur();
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
