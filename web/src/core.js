'use strict';
/* ================= أدوات عامة ================= */
const $ = s => document.querySelector(s);
const APP = () => document.getElementById('app');
const AR = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function shuffle(a, rnd = Math.random) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function seeded(seed) { let h = 2166136261 >>> 0; for (const c of String(seed)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return () => { h = (h + 0x6D2B79F5) | 0; let t = h; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const pick = (a, rnd = Math.random) => a[Math.floor(rnd() * a.length)];
function dkey(d = new Date()) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function yesterday() { const d = new Date(); d.setDate(d.getDate() - 1); return dkey(d); }
function weekKey() { const d = new Date(); d.setDate(d.getDate() - d.getDay()); return dkey(d); } // الأسبوع يبدأ الأحد
let CUR = { back: null };
function render(html) { if (CUR.cleanup) { try { CUR.cleanup(); } catch (e) { } CUR.cleanup = null; } document.querySelectorAll('.fb').forEach(x => x.remove()); APP().innerHTML = html; window.scrollTo(0, 0); }
function setBack(fn) { CUR.back = fn; }
window.goBack = function () { if (document.querySelector('.modal')) { closeModal(); return true; } if (CUR.back) { CUR.back(); return true; } return false; };

/* ================= التخزين ================= */
const KEY = 'rehlat-nour-v1'; // نفس المفتاح القديم عشان تقدّم الأطفال ما يضيعش
let DB = null, MEM = null;
function migrate(p) {
  p = Object.assign({ dialect: 'eg', reminder: { on: false, time: '17:00' }, plan: null, expert: {}, planDays: 0, downPts: 0 }, p);
  if (!p.reminder) p.reminder = { on: false, time: '17:00' };
  return p;
}
function load() {
  try { DB = JSON.parse(localStorage.getItem(KEY)); } catch (e) { DB = MEM; }
  if (!DB) DB = { profiles: [], active: null, settings: {} };
  DB.settings = Object.assign({ reciter: 'ar.husary', repeat: 3, sfx: true, speak: true, timer: true }, DB.settings || {});
  DB.profiles = (DB.profiles || []).map(migrate);
}
function save() { MEM = DB; try { localStorage.setItem(KEY, JSON.stringify(DB)); } catch (e) { } Cloud.push(); try { syncReminders(); } catch (e) { } }
const P = () => DB.profiles.find(p => p.id === DB.active);
function newProfile(o) {
  return migrate(Object.assign({
    id: 'k' + Date.now().toString(36) + Math.floor(Math.random() * 1e4), name: '', birth: '', gender: 'b', av: { skin: 0, style: 0, color: 0 },
    skill: 1, skillPts: 0, xp: 0, week: { key: weekKey(), xp: 0 }, streak: { n: 0, last: null }, days: {},
    lessons: {}, quran: {}, unlock: {}, fav: 'anbiya', badges: {}, facts: 0, speedBest: 0, daily: null, dailyCount: 0, sibWins: 0, placed: false, lastWorld: null
  }, o));
}

/* ================= «أونلاين» — جاهز لـ Firebase في المرحلة الجاية ================= */
const Cloud = {
  enabled: false,           // يتفعّل لما نربط مشروع Firebase
  push() { /* هنا هيترفع ملخص تقدم الطفل (اسم + نقاط الأسبوع + الأوسمة) */ },
  friends() { return []; }  // هنا هترجع قائمة الأصحاب من الموبايلات التانية
};

/* ================= العمر والمرحلة والمستوى ================= */
function ageOf(b) { if (!b) return 7; const d = new Date(b + 'T00:00:00'), n = new Date(); let a = n.getFullYear() - d.getFullYear(); const m = n.getMonth() - d.getMonth(); if (m < 0 || (m === 0 && n.getDate() < d.getDate())) a--; return a; }
/* q = عدد الأسئلة لكل مستوى [-, مبتدئ, متوسط, متقدم]، rep = تكرار الآية، words = كلمات الورد اليومي */
const STAGES = {
  1: { name: 'البراعم', icon: '🌱', cls: 's1', q: [0, 3, 4, 5], goal: 30, chunk: 3, sib: 30, speed: 90, rep: 5, words: 8, style: 'اسمع واضغط على الصورة: جمل قصيرة، ونور بيقرأ كل حاجة بصوته.' },
  2: { name: 'المستكشفين', icon: '🧭', cls: 's2', q: [0, 5, 6, 7], goal: 50, chunk: 5, sib: 20, speed: 60, rep: 3, words: 20, style: 'حكاية فيها حوار، وفي نصها سؤال «تفتكر حصل إيه؟».' },
  3: { name: 'الأبطال', icon: '🏆', cls: 's3', q: [0, 6, 7, 8], goal: 70, chunk: 6, sib: 15, speed: 60, rep: 3, words: 38, style: 'قراءة بالفصحى البسيطة، وتفاصيل وآيات، وأسئلة ترتيب ووقت.' }
};
function stageOf(p) { const a = ageOf(p.birth); return a <= 6 ? 1 : a <= 9 ? 2 : 3; }
const ST = p => STAGES[stageOf(p)];
const SKILL_NAMES = { 1: 'مبتدئ', 2: 'متوسط', 3: 'متقدم' };
const LEVEL_INFO = {
  1: { icon: '🌱', t: 'بيبدأ بدروس تمهيدية، والقصص أقصر، والأسئلة أقل وأسهل (والصغيرين بياخدوا اختيارين بس).' },
  2: { icon: '⭐', t: 'القصص كاملة، والأسئلة متوسطة.' },
  3: { icon: '🚀', t: 'معلومة زيادة 💎 في كل قصة، وأسئلة أصعب وبوقت، و«تحدي الخبير» ⚡ بعد كل ٣ دروس.' }
};
/* لهجة الكلام: من ٤ لـ ٩ بلهجة الطفل، ومن ١٠ لـ ١٢ فصحى بسيطة */
function vd(p) { return stageOf(p) < 3 ? (DIALECTS[p.dialect] ? p.dialect : 'eg') : 'fu'; }
function applyTheme(p) { document.body.className = p ? ST(p).cls : 's1'; }

/* ================= عبارات نور (فصحى للأبطال) ================= */
const FU = {
  name: 'فصحى', PH: {
    praise: [['أحسنت! 🎉', 'أحسنتِ! 🎉'], ['رائع! 🌟', 'رائع! 🌟'], ['إجابة بطل! 🏆', 'إجابة بطلة! 🏆'], ['ما شاء الله! 💛', 'ما شاء الله! 💛'], ['ممتاز! ✨', 'ممتاز! ✨']],
    enc: [['لا بأس، نتعلّم معًا 💪', 'لا بأس، نتعلّم معًا 💪'], ['اقتربت كثيرًا! 🌱', 'اقتربتِ كثيرًا! 🌱'], ['ستنجح في المرة القادمة! 😊', 'ستنجحين في المرة القادمة! 😊']],
    timeout: [['انتهى الوقت! ⏰', 'انتهى الوقت! ⏰']], story: [['هيا نقرأ القصة! 📖', 'هيا نقرأ القصة! 📖']],
    quiz: [['هيا نختبر معلوماتك! 🎯', 'هيا نختبر معلوماتك! 🎯']], pqok: [['صحيح! 👀', 'صحيح! 👀']], pqno: [['لنرَ ماذا حدث 👀', 'لنرَ ماذا حدث 👀']],
    done: [['أتممت الدرس! 🎉', 'أتممتِ الدرس! 🎉']], again: [['هيا نحاول مرة أخرى 💪', 'هيا نحاول مرة أخرى 💪']],
    turn: [['دورك! أجب بسرعة ⚡', 'دورك! أجيبي بسرعة ⚡']], wird: [['حفظت وِرد اليوم! 📖', 'حفظتِ وِرد اليوم! 📖']],
    listen: [['استمع وردّد خلف الشيخ 🎧', 'استمعي ورددي خلف الشيخ 🎧']],
    tips: [['أكمل رحلتك، أنا معك! ✨', 'أكملي رحلتك، أنا معكِ! ✨'], ['كل درس يقرّبك من وسام جديد 🏅', 'كل درس يقرّبكِ من وسام جديد 🏅'], ['تحدَّ إخوتك في «التحديات» ⚔️', 'تحدَّي إخوتك في «التحديات» ⚔️']],
    daily: [['تحدي اليوم في انتظارك 📅', 'تحدي اليوم في انتظاركِ 📅']],
    rem: [['يا {n}، تحدّي اليوم في انتظارك! هل تستطيع كسر رقمك القياسي؟ ⚡', 'يا {n}، تحدّي اليوم في انتظاركِ! هل تستطيعين كسر رقمكِ القياسي؟ ⚡'], ['يا {n}، لا تدع شعلتك 🔥 تنطفئ، دقائق قليلة تكفي', 'يا {n}، لا تدعي شعلتكِ 🔥 تنطفئ، دقائق قليلة تكفي'], ['يا {n}، معلومة جديدة تنتظرك اليوم 🔍', 'يا {n}، معلومة جديدة تنتظركِ اليوم 🔍']],
    remWird: 'وِرد اليوم: سورة {s} 📖'
  }
};
const TFASK = 'صح ولا غلط؟';
function phb(p) { const d = p ? vd(p) : 'eg'; return d === 'fu' ? FU.PH : DIALECTS[d].PH; }
function ph(p, k, i) { const arr = phb(p)[k]; if (!arr) return ''; const pair = i == null ? pick(arr) : arr[i % arr.length]; return Array.isArray(pair) ? pair[p && p.gender === 'g' ? 1 : 0] : pair; }
/* بيقول العبارة بصوت نور (للأطفال من ٤ لـ ٩ بس) ويرجّع النص */
function phSay(p, k) { const t = ph(p, k); if (p && DB.settings.speak && stageOf(p) < 3) Voice.say([t], vd(p)); return t; }

/* ================= المحتوى والمسار ================= */
const WORLD = id => CONTENT.worlds.find(w => w.id === id);
const QWORLD = { id: 'quran', title: 'حفظ القرآن الكريم', short: 'القرآن', icon: '📖', color: '#8B5CF6', color2: '#DDD6FE' };
const ALL_WORLDS = () => CONTENT.worlds.concat([QWORLD]);
function allLessons() { const r = []; CONTENT.worlds.forEach(w => w.lessons.forEach((l, i) => r.push({ w, l, i }))); return r; }
function lessonDone(p, id) { return !!(p.lessons[id] && p.lessons[id].stars); }
/* المسار بيختلف حسب المستوى: المبتدئ بيبدأ بدروس تمهيدية، والمتقدم بياخد «تحدي الخبير» بعد كل ٣ دروس */
function worldItems(p, w) {
  const items = [];
  w.lessons.forEach((l, i) => { if (l.intro && p.skill > 1) return; items.push({ type: 'lesson', l, i }); });
  if (p.skill < 3) return items;
  const out = []; let c = 0, grp = [];
  items.forEach(it => { out.push(it); if (it.l.intro) return; c++; grp.push(it.l); if (c % 3 === 0) { out.push({ type: 'expert', key: w.id + '_' + (c / 3), after: grp.slice(), n: c / 3 }); grp = []; } });
  return out;
}
function itemDone(p, it) { return it.type === 'lesson' ? lessonDone(p, it.l.id) : !!(p.expert && p.expert[it.key]); }
function itemUnlocked(p, w, items, k) {
  const it = items[k];
  if (it.type === 'expert') return it.after.every(l => lessonDone(p, l.id));
  const before = items.slice(0, k).filter(x => x.type === 'lesson');
  if (!before.length) return true;
  if (before.length < (p.unlock[w.id] || 1)) return true;
  return lessonDone(p, before[before.length - 1].l.id);
}
function lessonUnlocked(p, w, i) { const items = worldItems(p, w); const k = items.findIndex(x => x.type === 'lesson' && x.i === i); return k < 0 ? false : itemUnlocked(p, w, items, k); }
function doneLessons(p) { return Object.values(p.lessons).filter(x => x.stars).length; }
function worldDone(p, wid) { const w = WORLD(wid); return w.lessons.filter(l => !l.intro).every(l => lessonDone(p, l.id)); }
function surahDone(p, s) { const q = p.quran[s]; return !!(q && (q.done || q.prior)); }
function memCount(p, own) { return Object.values(p.quran).filter(q => own ? q.done : (q.done || q.prior)).length; }
function partDone(p, i) { const pt = CONTENT.quranParts[i]; return CONTENT.quranOrder.filter(s => s <= Math.max(pt.from, pt.to) && s >= Math.min(pt.from, pt.to)).every(s => surahDone(p, s)); }

/* ================= الأسئلة ================= */
/* سؤال باللهجة: ترتيب الاختيارات ثابت لكل سؤال (عشان الصوت المتسجّل يطابق الشاشة) */
function prepDQ(qa, st, lv, d) {
  if (qa[1] === 'tf') return { kind: 'tf', text: qa[2], ans: qa[3], d, lv: qa[0], vparts: [qa[2], TFASK] };
  let idx = qa[2].map((_, i) => i);
  if (st === 1 && lv === 1) idx = idx.slice(0, 2);
  idx = shuffle(idx, seeded(qa[1] + '#' + idx.length));
  const opts = idx.map(i => ({ t: qa[2][i], e: qa[3] ? qa[3][i] : null, ok: i === 0 }));
  return { kind: 'mcq', text: qa[1], opts, d, lv: qa[0], vparts: [qa[1]].concat(opts.map(o => o.t)) };
}
function prepPQ(pq) { const idx = shuffle(pq[2].map((_, i) => i), seeded(pq[1] + '#pq')); const opts = idx.map(i => ({ t: pq[2][i], ok: i === 0 })); return { at: pq[0], text: pq[1], opts, vparts: [pq[1]].concat(opts.map(o => o.t)) }; }
/* سؤال فصحى (للأبطال) */
function prepQ(q, rnd = Math.random) {
  if (q.tf !== undefined) return { kind: 'tf', text: q.tf, ans: q.a, d: 'fu', lv: q.d, vparts: [q.tf, 'صواب أم خطأ؟'] };
  if (q.ord) return { kind: 'ord', text: 'رتّب الأحداث بالترتيب الصحيح', items: q.ord, d: 'fu', lv: 3 };
  const idx = shuffle(q.o.map((_, i) => i), rnd);
  const opts = idx.map(i => ({ t: q.o[i], e: q.e ? q.e[i] : null, ok: i === 0 }));
  return { kind: 'mcq', text: q.q, opts, d: 'fu', lv: q.d, vparts: [q.q].concat(opts.map(o => o.t)) };
}
function pickN(pool, n, lv, rnd) {
  pool = shuffle(pool, rnd);
  if (lv === 3) pool.sort((a, b) => b._d - a._d); else if (lv === 1) pool.sort((a, b) => a._d - b._d);
  return shuffle(pool.slice(0, n), rnd);
}
/* الحزمة الكاملة لدرس: المشاهد والعبرة والأسئلة على قد سن الطفل ولهجته ومستواه */
function lessonPack(p, l, rnd = Math.random) {
  const st = stageOf(p), lv = p.skill || 1, d = vd(p);
  const L = st < 3 && DIALECTS[d] && DIALECTS[d].L[l.id] && DIALECTS[d].L[l.id][st];
  if (L) {
    const scenes = L.sc.map((s, oi) => ({ e: s[0], t: s[1], lv: s[2] || 1, oi })).filter(s => s.lv <= lv);
    if (lv === 3 && L.f) scenes.push({ e: '💎', t: L.f, bonus: true, oi: 99 });
    const maxD = st === 1 ? (lv === 1 ? 1 : 2) : (lv === 1 ? 2 : 3);
    const pool = L.q.filter(q => q[0] <= maxD).map(q => Object.assign({ _d: q[0], _q: q }));
    const qs = pickN(pool, STAGES[st].q[lv], lv, rnd).map(x => prepDQ(x._q, st, lv, d));
    return { st, lv, d, scenes, moral: L.m, fact: L.f, pq: st === 2 && L.pq ? prepPQ(L.pq) : null, qs, timer: st === 2 && lv === 3 && DB.settings.timer ? 30 : 0, opts: st === 1 && lv === 1 ? 2 : 3 };
  }
  const scenes = l.scenes.filter(s => !s.x || lv >= 2).map((s, oi) => ({ e: s.e, t: s.t, oi }));
  if (lv === 3 && l.fact) scenes.push({ e: '💎', t: l.fact, bonus: true, oi: 99 });
  const okq = q => !(q.d === 1 && q.q) && (lv === 1 ? !q.ord : true);
  const pool = l.qs.filter(okq).map(q => ({ _d: q.ord ? 3 : (q.tf !== undefined ? 1.5 : q.d), _q: q }));
  let qs = pickN(pool, STAGES[3].q[lv], lv, rnd).map(x => prepQ(x._q, rnd));
  qs.sort((a, b) => (a.kind === 'ord') - (b.kind === 'ord'));
  return { st: 3, lv, d: 'fu', scenes, moral: l.moral.t, fact: l.fact, pq: null, qs, timer: DB.settings.timer ? ({ 1: 0, 2: 25, 3: 18 })[lv] : 0, opts: 3 };
}
function bankFor(p, rnd = Math.random, preferDone = true) {
  const inPath = x => !x.l.intro || p.skill === 1;
  let ls = allLessons().filter(x => inPath(x) && lessonDone(p, x.l.id));
  if (!preferDone || ls.length < 2) ls = allLessons().filter(x => inPath(x) && (lessonDone(p, x.l.id) || lessonUnlocked(p, x.w, x.i)));
  const qs = [];
  ls.forEach(x => lessonPack(p, x.l, rnd).qs.forEach(q => { if (q.kind !== 'ord') qs.push(q); }));
  return shuffle(qs, rnd);
}

/* ================= النقاط والأيام والأوسمة ================= */
const BADGES = [
  { id: 'first', icon: '🎈', name: 'أول درس', test: p => doneLessons(p) >= 1 },
  { id: 'five', icon: '📚', name: 'خمس دروس', test: p => doneLessons(p) >= 5 },
  { id: 'w_anbiya', icon: '🌟', name: 'صديق الأنبياء', test: p => worldDone(p, 'anbiya') },
  { id: 'w_sahaba', icon: '🛡️', name: 'رفيق الصحابة', test: p => worldDone(p, 'sahaba') },
  { id: 'w_arkan', icon: '🕌', name: 'حارس الأركان', test: p => worldDone(p, 'arkan') },
  { id: 'surah1', icon: '📖', name: 'أول سورة', test: p => memCount(p, true) >= 1 },
  { id: 'surah10', icon: '📗', name: 'عشر سور', test: p => memCount(p, false) >= 10 },
  { id: 'amma', icon: '👑', name: 'حافظ جزء عمّ', test: p => partDone(p, 1) },
  { id: 'plan1', icon: '📅', name: 'أول ورد', test: p => p.planDays >= 1 },
  { id: 'wird7', icon: '🌙', name: 'سبع أوراد', test: p => p.planDays >= 7 },
  { id: 'streak3', icon: '🔥', name: 'تلات أيام ورا بعض', test: p => p.streak.n >= 3 },
  { id: 'streak7', icon: '🌋', name: 'أسبوع كامل', test: p => p.streak.n >= 7 },
  { id: 'speed10', icon: '⚡', name: 'البرق', test: p => p.speedBest >= 10 },
  { id: 'daily5', icon: '🗓️', name: 'خمس تحديات يومية', test: p => p.dailyCount >= 5 },
  { id: 'sibwin', icon: '🏅', name: 'بطل التحدي', test: p => p.sibWins >= 1 },
  { id: 'curious', icon: '🔍', name: 'الفضولي', test: p => p.facts >= 5 },
  { id: 'expert', icon: '🧠', name: 'خبير', test: p => Object.keys(p.expert || {}).length >= 1 },
  { id: 'lvl3', icon: '🚀', name: 'مستوى متقدم', test: p => p.skill >= 3 }
];
function weekXP(p) { return p.week && p.week.key === weekKey() ? p.week.xp : 0; }
function streakNow(p) { return (p.streak.last === dkey() || p.streak.last === yesterday()) ? p.streak.n : 0; }
function todayXP(p) { return p.days[dkey()] || 0; }
function addXP(p, n) {
  if (!n) return;
  const t = dkey();
  p.xp += n;
  if (!p.week || p.week.key !== weekKey()) p.week = { key: weekKey(), xp: 0 };
  p.week.xp += n;
  p.days[t] = (p.days[t] || 0) + n;
  const ks = Object.keys(p.days).sort(); while (ks.length > 60) delete p.days[ks.shift()];
  if (p.streak.last !== t) { p.streak.n = p.streak.last === yesterday() ? p.streak.n + 1 : 1; p.streak.last = t; }
}
function checkBadges(p) {
  const got = [];
  BADGES.forEach(b => { if (!p.badges[b.id] && b.test(p)) { p.badges[b.id] = dkey(); got.push(b); } });
  return got;
}
function announceBadges(list) { list.forEach((b, i) => setTimeout(() => { toast(`${b.icon} وسام جديد: ${b.name}!`); sfx('win'); }, 600 + i * 1600)); }

/* ================= الشخصيات (SVG) ================= */
const SKINS = ['#FFDDBA', '#E9B98F', '#B9825A'];
const COLORS = ['#60A5FA', '#F472B6', '#34D399', '#FBBF24', '#A78BFA', '#FB7185'];
const HAIRS = ['#3B2618', '#5B3A1E', '#1F1A17'];
function avatarSVG(av, g, size = 64) {
  av = av || {}; const skin = SKINS[av.skin || 0], col = COLORS[av.color || 0], hair = HAIRS[(av.skin || 0) % 3];
  let back = '', front = '';
  if (g === 'g') {
    if (av.style === 1) { // حجاب
      back = `<path d="M50 14c-22 0-34 16-34 36 0 10 3 22 8 30h52c5-8 8-20 8-30 0-20-12-36-34-36z" fill="${col}"/>`;
      front = `<path d="M26 44c2-16 12-24 24-24s22 8 24 24c-4-8-12-12-24-12s-20 4-24 12z" fill="${col}"/>`;
    } else { // شعر طويل وتوكة
      back = `<path d="M22 48c0-22 12-32 28-32s28 10 28 32v30H22z" fill="${hair}"/>`;
      front = `<path d="M28 44c3-14 12-20 22-20s19 6 22 20c-6-6-14-9-22-9s-16 3-22 9z" fill="${hair}"/><circle cx="72" cy="30" r="6" fill="${col}"/><circle cx="72" cy="30" r="2.5" fill="#fff"/>`;
    }
  } else {
    if (av.style === 1) { // طاقية
      front = `<path d="M28 38c2-12 11-18 22-18s20 6 22 18z" fill="#fff" stroke="#E5E7EB" stroke-width="2"/><path d="M30 33h40" stroke="${col}" stroke-width="3" stroke-dasharray="4 3"/>`;
    } else { // شعر قصير
      front = `<path d="M27 46c-1-16 9-26 23-26s24 10 23 26c-3-8-9-11-14-12-6 4-17 6-32 12z" fill="${hair}"/>`;
    }
  }
  return `<svg width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="49" fill="${col}" opacity=".22"/>${back}
  <path d="M24 100c2-14 13-22 26-22s24 8 26 22z" fill="${col}"/>
  <circle cx="50" cy="50" r="24" fill="${skin}"/>${front}
  <circle cx="41" cy="52" r="3.2" fill="#2B2340"/><circle cx="59" cy="52" r="3.2" fill="#2B2340"/>
  <circle cx="42.2" cy="50.8" r="1" fill="#fff"/><circle cx="60.2" cy="50.8" r="1" fill="#fff"/>
  <circle cx="35" cy="59" r="4" fill="#FB7185" opacity=".35"/><circle cx="65" cy="59" r="4" fill="#FB7185" opacity=".35"/>
  <path d="M43 61q7 6 14 0" stroke="#2B2340" stroke-width="2.6" fill="none" stroke-linecap="round"/></svg>`;
}
function nourSVG(mood = 'happy', size = 110) {
  const eyes = {
    happy: '<path d="M44 80q5-6 10 0M66 80q5-6 10 0" stroke="#3B2A12" stroke-width="3.4" fill="none" stroke-linecap="round"/>',
    wow: '<circle cx="49" cy="79" r="5" fill="#3B2A12"/><circle cx="71" cy="79" r="5" fill="#3B2A12"/><circle cx="50.5" cy="77.5" r="1.8" fill="#fff"/><circle cx="72.5" cy="77.5" r="1.8" fill="#fff"/>',
    calm: '<circle cx="49" cy="79" r="3.6" fill="#3B2A12"/><circle cx="71" cy="79" r="3.6" fill="#3B2A12"/><circle cx="50" cy="78" r="1.2" fill="#fff"/><circle cx="72" cy="78" r="1.2" fill="#fff"/>',
    hug: '<path d="M44 78q5 4 10 0M66 78q5 4 10 0" stroke="#3B2A12" stroke-width="3.2" fill="none" stroke-linecap="round"/>'
  }[mood] || '';
  const mouth = mood === 'wow' ? '<ellipse cx="60" cy="93" rx="5" ry="6" fill="#3B2A12"/>' : mood === 'hug' ? '<path d="M53 92q7 4 14 0" stroke="#3B2A12" stroke-width="3" fill="none" stroke-linecap="round"/>' : '<path d="M51 90q9 10 18 0" stroke="#3B2A12" stroke-width="3.2" fill="#E8564A" stroke-linecap="round"/>';
  return `<svg width="${size}" height="${size * 1.25}" viewBox="0 0 120 150" aria-hidden="true">
  <defs><radialGradient id="ng" cx="50%" cy="55%" r="60%"><stop offset="0" stop-color="#FFF8D6"/><stop offset=".7" stop-color="#FFE08A"/><stop offset="1" stop-color="#FFC94A"/></radialGradient></defs>
  <circle class="glow" cx="60" cy="80" r="56" fill="#FFD966" opacity=".35"/>
  <circle cx="60" cy="10" r="6" fill="none" stroke="#B45309" stroke-width="4"/>
  <path d="M34 42 L60 16 L86 42 Z" fill="#F59E0B" stroke="#B45309" stroke-width="3" stroke-linejoin="round"/>
  <rect x="30" y="40" width="60" height="8" rx="4" fill="#D97706"/>
  <path d="M30 48 h60 l6 14 v44 l-6 14 h-60 l-6-14 v-44 z" fill="#F59E0B" stroke="#B45309" stroke-width="3" stroke-linejoin="round"/>
  <path d="M36 54 h48 l4 10 v38 l-4 10 h-48 l-4-10 v-38 z" fill="url(#ng)"/>
  <path d="M60 48v6M60 112v8" stroke="#B45309" stroke-width="3"/>
  ${eyes}${mouth}
  <circle cx="42" cy="90" r="5" fill="#FB7185" opacity=".45"/><circle cx="78" cy="90" r="5" fill="#FB7185" opacity=".45"/>
  <path d="M38 120 h44 l-6 12 h-32 z" fill="#D97706" stroke="#B45309" stroke-width="3" stroke-linejoin="round"/>
  <path d="M20 66l3 6 6 1-5 4 2 6-6-3-5 3 1-6-4-4 6-1z" fill="#FDE047"/><path d="M100 40l2 4 4 1-3 3 1 4-4-2-4 2 1-4-3-3 4-1z" fill="#FDE047"/>
  </svg>`;
}
const nour = (mood, size, bob = true) => `<span class="nour ${bob ? 'bob' : ''}">${nourSVG(mood, size)}</span>`;

/* ================= أصوات ومؤثرات ================= */
let AC = null;
function sfx(kind) {
  if (!DB.settings.sfx) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    const seq = { ok: [[660, .09], [990, .14]], no: [[220, .18], [180, .2]], tap: [[520, .04]], win: [[523, .1], [659, .1], [784, .1], [1046, .22]], tick: [[880, .03]] }[kind] || [];
    let t = AC.currentTime;
    seq.forEach(([f, d]) => { const o = AC.createOscillator(), g = AC.createGain(); o.type = kind === 'no' ? 'sawtooth' : 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.25, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(AC.destination); o.start(t); o.stop(t + d + .02); t += d * .9; });
  } catch (e) { }
}
function confetti(n = 70) {
  const cs = ['#F59E0B', '#22C55E', '#3B82F6', '#EC4899', '#A855F7', '#EF4444', '#14B8A6'];
  for (let i = 0; i < n; i++) { const d = document.createElement('i'); d.className = 'confetti'; d.style.left = Math.random() * 100 + 'vw'; d.style.background = pick(cs); d.style.animationDuration = (1.6 + Math.random() * 1.6) + 's'; d.style.animationDelay = Math.random() * .4 + 's'; d.style.borderRadius = Math.random() > .5 ? '50%' : '2px'; document.body.appendChild(d); setTimeout(() => d.remove(), 3600); }
}
function toast(msg, ms = 2200) { const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; document.body.appendChild(t); setTimeout(() => t.remove(), ms); }
function xpFly(n, el) { const r = el ? el.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 2, width: 0 }; const d = document.createElement('div'); d.className = 'xpfly'; d.textContent = '+' + AR(n) + ' ⭐'; d.style.left = (r.left + r.width / 2 - 30) + 'px'; d.style.top = (r.top - 10) + 'px'; document.body.appendChild(d); setTimeout(() => d.remove(), 1000); }
function modal(html) { closeModal(); const m = document.createElement('div'); m.className = 'modal'; m.innerHTML = `<div class="sheet">${html}</div>`; m.addEventListener('click', e => { if (e.target === m) closeModal(); }); document.body.appendChild(m); }
function closeModal() { document.querySelectorAll('.modal').forEach(m => m.remove()); }
function confirmBox(msg, yes, okText = 'أيوه', noText = 'لأ') {
  modal(`<div class="center">${nour('calm', 70)}<h3 class="mt">${esc(msg)}</h3><div class="row mt2"><button class="btn ghost" onclick="closeModal()">${noText}</button><button class="btn" id="cfy">${okText}</button></div></div>`);
  $('#cfy').onclick = () => { closeModal(); yes(); };
}

/* ================= صوت نور =================
   كل جملة ليها ملف صوت اسمه ثابت: voice/<اللهجة>/<بصمة الجملة>.mp3
   الملفات بتتولد في GitHub (أصوات Microsoft بطبقة طفولية) أو بتتسجل بصوت حقيقي بنفس الاسم.
   لو الملف مش موجود: صوت الموبايل بطبقة عالية. والقرآن دايمًا بصوت القارئ، عمره ما بيتقري آليًا. */
function fnv(s) { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); } return (h >>> 0).toString(36); }
function cleanForSpeech(t) { return String(t).replace(/⟦\d+:\d+⟧/g, '').replace(/﴿[^﴾]*﴾/g, ' ').replace(/ﷺ/g, ' صلى الله عليه وسلم ').replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}\u{200D}\u{20E3}]/gu, '').replace(/\s+/g, ' ').trim(); }
const VLANG = { eg: 'ar-EG', sy: 'ar-SY', kw: 'ar-KW', fu: 'ar-SA' };
const Voice = {
  el: null, seq: 0,
  key(d, parts) { return d + '_' + fnv(parts.join('|')); },
  say(parts, d) {
    if (!Array.isArray(parts)) parts = [parts];
    parts = parts.map(cleanForSpeech).filter(Boolean);
    if (!parts.length) return;
    this.stop(); QA.stop();
    d = d || 'fu';
    const my = ++this.seq; let fell = false;
    const fallback = () => { if (fell || my !== this.seq) return; fell = true; this.tts(parts.join('، '), d); };
    if (d === 'fu') return fallback();
    try {
      if (!this.el) this.el = new Audio();
      this.el.onerror = fallback;
      this.el.src = 'voice/' + d + '/' + this.key(d, parts) + '.mp3';
      const pr = this.el.play(); if (pr && pr.catch) pr.catch(fallback);
    } catch (e) { fallback(); }
  },
  tts(t, d) {
    const pitch = d === 'fu' ? 1.15 : 1.5, lang = VLANG[d] || 'ar';
    try {
      if (window.Android && Android.speak2) { Android.speak2(t, pitch, lang); return; }
      if (window.Android && Android.speak) { Android.speak(t); return; }
      if (window.speechSynthesis) {
        speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = lang; u.rate = .92; u.pitch = Math.min(2, pitch);
        const vs = speechSynthesis.getVoices(); const v = vs.find(v => v.lang === lang) || vs.find(v => /^ar/i.test(v.lang)); if (v) u.voice = v; speechSynthesis.speak(u);
      }
    } catch (e) { }
  },
  stop() {
    this.seq++;
    try { if (this.el) { this.el.onerror = null; this.el.pause(); } } catch (e) { }
    try { if (window.Android && Android.stopSpeak) Android.stopSpeak(); else if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) { }
  }
};
const Speech = { ok: () => true, say: t => Voice.say([t], 'fu'), stop: () => Voice.stop() };

/* ================= تشغيل التلاوة ================= */
function gnum(s, a) { return QOFF[s - 1] + a; }
const QA = {
  el: null, list: [], i: 0, rep: 1, n: 0, onAyah: null, onEnd: null, br: 128, playing: false,
  url(s, a, br) { return `https://cdn.islamic.network/quran/audio/${br}/${DB.settings.reciter}/${gnum(s, a)}.mp3`; },
  play(list, rep, onAyah, onEnd) {
    Speech.stop(); this.stop(); this.list = list; this.i = 0; this.rep = rep || 1; this.n = 0; this.onAyah = onAyah; this.onEnd = onEnd; this.playing = true; this._go();
  },
  _go() {
    if (!this.playing) return;
    if (this.i >= this.list.length) { this.playing = false; this.onEnd && this.onEnd(); return; }
    const it = this.list[this.i]; this.onAyah && this.onAyah(this.i, it);
    if (!this.el) { this.el = new Audio(); this.el.addEventListener('ended', () => this._next()); this.el.addEventListener('error', () => this._err()); }
    this.br = 128; this.el.src = this.url(it.s, it.a, this.br); const pr = this.el.play(); if (pr && pr.catch) pr.catch(() => { });
  },
  _next() { this.n++; if (this.n < this.rep) { this.el.currentTime = 0; this.el.play(); return; } this.n = 0; this.i++; this._go(); },
  _err() { if (this.br === 128) { this.br = 64; const it = this.list[this.i]; this.el.src = this.url(it.s, it.a, 64); this.el.play().catch(() => { }); return; } this.playing = false; toast('مش قادر أشغّل التلاوة 📶 اتأكدوا من الإنترنت'); this.onEnd && this.onEnd(true); },
  stop() { this.playing = false; if (this.el) { try { this.el.pause(); } catch (e) { } } }
};
function playOne(s, a) { QA.play([{ s, a }], 1); }

/* نص القصة: نهرّب النص ونلوّن آيات القرآن ونخليها تتسمع بصوت القارئ */
function storyHTML(t) {
  return esc(t).replace(/⟦(\d+):(\d+)⟧﴿([^﴾]*)﴾/g, (m, s, a, q) => `<span class="qr" onclick="playOne(${s},${a})">﴿${q}﴾</span>`);
}
function plainStory(t) { return String(t).replace(/⟦\d+:\d+⟧/g, ''); }

/* ================= قائمة كل الجمل اللي ليها صوت (بتستخدمها أداة توليد الأصوات) ================= */
function voiceLines() {
  const out = new Map();
  const add = (d, parts) => { parts = parts.map(cleanForSpeech).filter(Boolean); if (!parts.length) return; const key = Voice.key(d, parts); if (!out.has(key)) out.set(key, { d, key, voice: DIALECTS[d].voice, lang: DIALECTS[d].lang, parts }); };
  Object.keys(DIALECTS).forEach(d => {
    const D = DIALECTS[d];
    ['praise', 'enc', 'timeout', 'story', 'quiz', 'pqok', 'pqno', 'done', 'again', 'turn', 'wird', 'listen'].forEach(k => (D.PH[k] || []).forEach(pair => pair.forEach(t => add(d, [t]))));
    Object.keys(D.L).forEach(id => [1, 2].forEach(st => {
      const L = D.L[id][st]; if (!L) return;
      L.sc.forEach(s => add(d, [s[1]])); add(d, [L.m]); if (L.f) add(d, [L.f]);
      if (L.pq) add(d, prepPQ(L.pq).vparts);
      L.q.forEach(q => { add(d, prepDQ(q, st, 2, d).vparts); if (st === 1) add(d, prepDQ(q, 1, 1, d).vparts); });
    }));
  });
  return Array.from(out.values());
}

/* ================= التذكير اليومي ================= */
let LAST_REM = '';
function lastActive(p) { const ks = Object.keys(p.days || {}).sort(); return ks.length ? ks[ks.length - 1] : ''; }
function reminderMsgs(p) {
  const st = stageOf(p), g = p.gender === 'g' ? 1 : 0, P_ = phb(p);
  const list = (st < 3 ? P_.rem[st] : P_.rem).map(x => x[g].replace('{n}', p.name));
  if (p.plan && QURAN[p.plan.s]) list.push(P_.remWird.replace('{s}', QURAN[p.plan.s].n) + ' — ' + p.name);
  return list;
}
function syncReminders() {
  if (!(window.Android && Android.setReminders)) return;
  const pl = DB.profiles.filter(p => p.reminder && p.reminder.on).map(p => ({ id: p.id, name: p.name, time: p.reminder.time, active: lastActive(p), msgs: reminderMsgs(p) }));
  const js = JSON.stringify(pl); if (js === LAST_REM) return; LAST_REM = js;
  try { Android.setReminders(js); } catch (e) { }
}
function askNotify() { try { if (window.Android && Android.askNotify) Android.askNotify(); } catch (e) { } }
function fmtTime(t) { const [h, m] = (t || '17:00').split(':').map(Number); const hh = h % 12 || 12; return AR(hh) + ':' + AR(String(m).padStart(2, '0')) + (h < 12 ? ' ص' : ' م'); }

/* ================= خطة الحفظ الذكية ================= */
const MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
function wcount(s, a) { return QURAN[s].a[a - 1].split(' ').length; }
const PACE = { slow: { n: 'هادي', icon: '🐢', f: .7 }, normal: { n: 'عادي', icon: '🙂', f: 1 }, fast: { n: 'سريع', icon: '🚀', f: 1.5 } };
/* الورد اليومي بيتحسب بالكلمات مش بعدد الآيات، لأن الآيات أطوالها مختلفة */
function planPortions(p, s, from, to, pace) {
  const target = ST(p).words * ({ 1: .75, 2: 1, 3: 1.3 })[p.skill || 1] * PACE[pace || 'normal'].f;
  const out = []; let start = from, words = 0;
  for (let a = from; a <= to; a++) { const w = wcount(s, a); if (a > start && words + w > target * 1.2) { out.push([start, a - 1]); start = a; words = 0; } words += w; }
  out.push([start, to]);
  if (out.length > 1) { const last = out[out.length - 1]; let lw = 0; for (let a = last[0]; a <= last[1]; a++) lw += wcount(s, a); if (lw < target * .35) { out.pop(); out[out.length - 1][1] = to; } }
  return out;
}
/* كل كام يوم حفظ فيه يوم مراجعة، وفي الآخر تحدي للسورة كلها */
function planSteps(portions, st) {
  const every = st === 1 ? 2 : 3, steps = [];
  portions.forEach((_, i) => { steps.push({ t: 'new', k: i }); if ((i + 1) % every === 0 && i < portions.length - 1) steps.push({ t: 'rev', k: i }); });
  if (portions.length > 1) steps.push({ t: 'final' });
  return steps;
}
function makePlan(p, s, from, to, pace) { const portions = planPortions(p, s, from, to, pace); return { s, from, to, pace, portions, steps: planSteps(portions, stageOf(p)), i: 0, last: null, start: dkey() }; }
function dayAfter(n) { const d = new Date(); d.setDate(d.getDate() + n); return d; }
function fmtDate(d) { return AR(d.getDate()) + ' ' + MONTHS[d.getMonth()]; }
function rangeTxt(f, t) { return f === t ? 'الآية ' + AR(f) : 'الآيات ' + AR(f) + ' – ' + AR(t); }
