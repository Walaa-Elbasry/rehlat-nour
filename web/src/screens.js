'use strict';
const A = window.A = {};
const yrs = a => (a >= 3 && a <= 10) ? 'سنين' : 'سنة';
const G = (p, b, g) => (p && p.gender === 'g') ? g : b;
const PRAISE = p => pick([G(p, 'أحسنت! 🎉', 'أحسنتِ! 🎉'), 'ما شاء الله! 🌟', G(p, 'برافو عليك! 👏', 'برافو عليكي! 👏'), G(p, 'إجابة بطل! 🏆', 'إجابة بطلة! 🏆'), 'الله ينوّر! ✨']);
const ENCOURAGE = p => pick(['ولا يهمك، بنتعلّم سوا 💪', 'قرّبت جدًا! 🌱', G(p, 'المرة الجاية هتجيبها! 😊', 'المرة الجاية هتجيبيها! 😊')]);

/* ================= البداية ================= */
function boot() {
  load();
  const p = P();
  applyTheme(p);
  if (!DB.profiles.length) return welcome();
  if (!p) return pickKid();
  if (!p.placed) return placementIntro();
  home('map');
}
function welcome() {
  applyTheme(null); setBack(null);
  render(`<div class="hero">${nour('happy', 150)}<div class="logo">رحلة نور</div>
  <div class="say" style="max-width:360px">السلام عليكم! 👋 أنا «نور»، وهكون معاكم في رحلة نتعرّف فيها على الأنبياء والصحابة، ونتعلّم ديننا ونحفظ القرآن… وكمان نتحدّى بعض! 🏆</div>
  <button class="btn" style="max-width:360px" onclick="A.addKid()">يلا نبدأ الرحلة ✨</button></div>`);
}
function pickKid() {
  applyTheme(null); setBack(null); QA.stop(); Speech.stop();
  render(`<div class="pad"><div class="nourrow mt">${nour('happy', 70)}<div class="say grow">مين هيلعب دلوقتي؟ 😊</div></div>
  <div class="kids mt2">${DB.profiles.map(p => `<button class="card kid" onclick="A.useKid('${p.id}')">${avatarSVG(p.av, p.gender, 84)}<b>${esc(p.name)}</b><small>${STAGES[stageOf(p)].icon} ${STAGES[stageOf(p)].name} · ⭐ ${AR(p.xp)}</small></button>`).join('')}
  <button class="card kid" onclick="A.addKid()"><span style="font-size:58px;line-height:84px">➕</span><b>طفل جديد</b><small>أخ أو أخت</small></button></div>
  <button class="btn ghost mt2" onclick="A.parentGate()">🔒 منطقة الأهل</button></div>`);
}
A.useKid = id => { DB.active = id; save(); boot(); };

/* ================= إضافة طفل ================= */
let OB = null;
A.addKid = () => { OB = { name: '', gender: null, d: '', m: '', y: '', av: { skin: 0, style: 0, color: 0 } }; obName(); };
function obFrame(n, title, inner, back) {
  setBack(back);
  render(`<div class="top"><button class="iconbtn" onclick="goBack()">→</button><div class="prog"><i style="width:${n * 25}%"></i></div></div>
  <div class="pad"><div class="nourrow">${nour('calm', 64)}<div class="say grow">${title}</div></div><div class="mt2">${inner}</div></div>`);
}
function obName() {
  obFrame(1, 'إيه اسم البطل أو البطلة؟ ✍️', `<input id="nm" maxlength="20" placeholder="الاسم" value="${esc(OB.name)}"><button class="btn mt2" id="go">التالي ←</button>`, () => DB.profiles.length ? pickKid() : welcome());
  const i = $('#nm'); i.focus();
  const go = () => { const v = i.value.trim(); if (!v) { toast('اكتب الاسم الأول 😊'); return; } OB.name = v; obGender(); };
  $('#go').onclick = go; i.onkeydown = e => { if (e.key === 'Enter') go(); };
}
function obGender() {
  obFrame(2, `أهلًا يا ${esc(OB.name)}! ولد ولا بنت؟`, `<div class="tiles">
   <button class="tile ${OB.gender === 'b' ? 'sel' : ''}" onclick="A.obG('b')">${avatarSVG({ skin: 0, style: 0, color: 0 }, 'b', 96)}ولد</button>
   <button class="tile ${OB.gender === 'g' ? 'sel' : ''}" onclick="A.obG('g')">${avatarSVG({ skin: 0, style: 0, color: 1 }, 'g', 96)}بنت</button></div>`, obName);
}
A.obG = g => { OB.gender = g; OB.av.color = g === 'g' ? 1 : 0; sfx('tap'); obBirth(); };
function obBirth() {
  const y0 = new Date().getFullYear();
  const yrs = []; for (let y = y0 - 3; y >= y0 - 14; y--) yrs.push(y);
  const months = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  obFrame(3, `تاريخ ميلاد ${esc(OB.name)} إيه؟ 🎂<br><small class="muted">على حسبه هيتغيّر شكل الرحلة والأسئلة</small>`, `
   <div class="row"><select id="bd"><option value="">اليوم</option>${Array.from({ length: 31 }, (_, i) => `<option ${+OB.d === i + 1 ? 'selected' : ''} value="${i + 1}">${AR(i + 1)}</option>`).join('')}</select>
   <select id="bm"><option value="">الشهر</option>${months.map((m, i) => `<option ${+OB.m === i + 1 ? 'selected' : ''} value="${i + 1}">${m}</option>`).join('')}</select>
   <select id="by"><option value="">السنة</option>${yrs.map(y => `<option ${+OB.y === y ? 'selected' : ''} value="${y}">${AR(y)}</option>`).join('')}</select></div>
   <div id="agep" class="mt"></div><button class="btn mt2" id="go" disabled>التالي ←</button>`, obGender);
  const upd = () => {
    OB.d = $('#bd').value; OB.m = $('#bm').value; OB.y = $('#by').value;
    const ok = OB.d && OB.m && OB.y; $('#go').disabled = !ok;
    if (!ok) { $('#agep').innerHTML = ''; return; }
    const b = `${OB.y}-${String(OB.m).padStart(2, '0')}-${String(OB.d).padStart(2, '0')}`; const a = ageOf(b); const st = STAGES[a <= 6 ? 1 : a <= 9 ? 2 : 3];
    $('#agep').innerHTML = `<div class="card center"><b>${AR(Math.max(a, 0))} ${yrs(a)}</b> ← مرحلة <b>${st.icon} ${st.name}</b>${a < 4 ? '<div class="muted" style="font-size:.85em">الرحلة معمولة من ٤ لـ ١٢ سنة، وهنبدأ بأسهل مرحلة 🌱</div>' : a > 12 ? '<div class="muted" style="font-size:.85em">هيبدأ في مرحلة الأبطال 🏆</div>' : ''}</div>`;
  };
  ['#bd', '#bm', '#by'].forEach(s => $(s).onchange = upd); upd();
  $('#go').onclick = () => obAvatar();
}
function obAvatar() {
  const g = OB.gender, combos = [];
  for (let style = 0; style < 2; style++) for (let skin = 0; skin < 3; skin++) combos.push({ style, skin });
  obFrame(4, 'اختار شكلك في الرحلة 😎', `<div class="center">${avatarSVG(OB.av, g, 120)}</div>
   <div class="tiles three mt">${combos.map((c, i) => `<button class="tile ${OB.av.style === c.style && OB.av.skin === c.skin ? 'sel' : ''}" onclick="A.obAv(${c.style},${c.skin})">${avatarSVG(Object.assign({}, OB.av, c), g, 64)}</button>`).join('')}</div>
   <div class="row mt" style="justify-content:center">${COLORS.map((c, i) => `<button onclick="A.obCol(${i})" style="width:38px;height:38px;border-radius:50%;background:${c};border:4px solid ${OB.av.color === i ? 'var(--ink)' : 'transparent'}"></button>`).join('')}</div>
   <button class="btn mt2" onclick="A.obDone()">يلا بينا! 🚀</button>`, obBirth);
}
A.obAv = (style, skin) => { OB.av.style = style; OB.av.skin = skin; sfx('tap'); obAvatar(); };
A.obCol = i => { OB.av.color = i; sfx('tap'); obAvatar(); };
A.obDone = () => {
  const birth = `${OB.y}-${String(OB.m).padStart(2, '0')}-${String(OB.d).padStart(2, '0')}`;
  const p = newProfile({ name: OB.name, gender: OB.gender, birth, av: OB.av });
  DB.profiles.push(p); DB.active = p.id; save(); OB = null; placementIntro();
};

/* ================= اختبار تحديد المستوى ================= */
function placementIntro() {
  const p = P(); applyTheme(p); setBack(() => pickKid());
  render(`<div class="hero">${nour('wow', 130)}<div class="say" style="max-width:360px">يا ${esc(p.name)} 👋 يلا نلعب لعبة صغيرة أعرف منها ${G(p, 'إنت', 'إنتي')} ${G(p, 'تعرف', 'تعرفي')} إيه.<br>دي مش امتحان، دي لعبة! 😊</div>
  <button class="btn" style="max-width:360px" onclick="A.placeRun()">يلا نلعب 🎮</button>
  <button class="btn ghost" style="max-width:360px" onclick="A.placeSkip()">نبدأ من الأول من غير لعبة</button></div>`);
}
A.placeSkip = () => placementCuriosity({ correct: 0, total: 1, skipped: true });
A.placeRun = () => {
  const p = P(), st = stageOf(p), plan = { 1: [1, 1, 1, 2, 2], 2: [1, 1, 2, 2, 3, 3], 3: [1, 2, 2, 3, 3, 3] }[st];
  const used = new Set(), qs = [];
  const ls = shuffle(allLessons());
  plan.forEach(d => {
    for (const x of ls) { if (used.has(x.l.id)) continue; const c = x.l.qs.filter(q => q.d === d && !q.ord); if (c.length) { used.add(x.l.id); qs.push(prepQ(pick(c))); break; } }
  });
  quizRun({ qs, mode: 'place', xpPer: 0, title: 'لعبة تحديد المستوى', onDone: S => placementCuriosity(S), onExit: () => placementIntro() });
};
let PL = null;
function placementCuriosity(S) {
  const p = P(); PL = { S };
  setBack(() => placementIntro());
  render(`<div class="pad"><div class="nourrow mt">${nour('happy', 70)}<div class="say grow">${S.skipped ? 'تمام!' : G(p, 'شاطر', 'شاطرة') + ' يا ' + esc(p.name) + '! 🌟'} ${G(p, 'تحب', 'تحبي')} نبدأ الرحلة بإيه؟</div></div>
  <div class="tiles mt2">${ALL_WORLDS().map(w => `<button class="tile" style="border-color:${w.color}" onclick="A.placeFav('${w.id}')"><span class="em">${w.icon}</span>${w.short}</button>`).join('')}</div></div>`);
}
A.placeFav = wid => {
  const p = P(); p.fav = wid; p.lastWorld = wid; sfx('tap');
  const opts = [['none', 'لسه هبدأ 🌱'], ['fatiha', 'الفاتحة'], ['short', 'الفاتحة والمعوذتين والإخلاص'], ['duha', 'لحد سورة الضحى'], ['amma', 'جزء عمّ كله'], ['tabarak', 'جزء عمّ وتبارك']];
  setBack(() => placementCuriosity(PL.S));
  render(`<div class="pad"><div class="nourrow mt">${nour('calm', 70)}<div class="say grow">${G(p, 'حافظ', 'حافظة')} لحد فين في القرآن؟ 📖<br><small class="muted">(ممكن بابا أو ماما يساعدوا في الإجابة)</small></div></div>
  <div class="opts mt2">${opts.map(([k, t]) => `<button class="opt" onclick="A.placeQuran('${k}')">${t}</button>`).join('')}</div></div>`);
};
A.placeQuran = k => {
  const p = P(), o = CONTENT.quranOrder;
  const upto = { none: 0, fatiha: 1, short: 4, duha: o.indexOf(93) + 1, amma: o.indexOf(78) + 1, tabarak: o.indexOf(67) + 1 }[k];
  o.slice(0, upto).forEach(s => { p.quran[s] = Object.assign(p.quran[s] || { segs: [] }, { prior: true }); });
  const S = PL.S, r = S.skipped ? 0 : S.correct / Math.max(1, S.total);
  p.skill = r >= .8 ? 3 : r >= .45 ? 2 : 1;
  const un = p.skill === 3 ? 3 : p.skill === 2 ? 2 : 1;
  CONTENT.worlds.forEach(w => p.unlock[w.id] = un);
  p.placed = true; save(); sfx('win'); confetti();
  const st = ST(p);
  setBack(null);
  render(`<div class="res">${nour('wow', 130)}<h2>${G(p, 'جاهز', 'جاهزة')} للرحلة يا ${esc(p.name)}! 🎉</h2>
  <div class="stats"><div class="stat"><b>${st.icon}</b><small>مرحلة ${st.name}</small></div><div class="stat"><b>${['', '🥉', '🥈', '🥇'][p.skill]}</b><small>مستوى ${SKILL_NAMES[p.skill]}</small></div></div>
  <div class="say">${S.skipped ? 'هنبدأ من أول خطوة.' : `جاوبت ${AR(S.correct)} من ${AR(S.total)}.`} وكل ما ${G(p, 'تتقدّم', 'تتقدّمي')} الأسئلة هتبقى أقوى 💪${un > 1 ? `<br>فتحتلك أول ${AR(un)} دروس في كل عالم 🔓` : ''}</div>
  <button class="btn" onclick="home('map')">يلا على الخريطة 🗺️</button></div>`);
};

/* ================= محرك الأسئلة ================= */
function quizRun(cfg) {
  const S = { i: 0, correct: 0, total: cfg.qs.length, wrong: [] };
  const exit = () => confirmBox('عايز تخرج؟ هيضيع التقدّم بتاع المرة دي', () => { QA.stop(); Speech.stop(); cfg.onExit ? cfg.onExit() : home(); });
  const next = () => {
    if (S.i >= cfg.qs.length) { QA.stop(); Speech.stop(); return cfg.onDone(S); }
    const head = `<div class="qtop"><button class="iconbtn" onclick="goBack()">✕</button><div class="prog"><i style="width:${S.i / cfg.qs.length * 100}%"></i></div><span class="chip">${AR(S.i + 1)}/${AR(cfg.qs.length)}</span></div>`;
    askOne(cfg.qs[S.i], { header: head, timer: cfg.timer || 0, xp: cfg.xpPer, mode: cfg.mode, onAnswer: ok => { if (ok) S.correct++; else S.wrong.push(cfg.qs[S.i]); S.i++; next(); } });
    setBack(exit);
  };
  next();
}
function askOne(q, o) {
  const p = o.p || P(), st = stageOf(p);
  applyTheme(p); CUR.q = q;
  let locked = false, tmr = null, t0 = Date.now();
  const isQ = q.kind === 'qnext' || q.kind === 'qcomplete' || q.kind === 'qorder';
  let qhtml, body = '';
  if (q.kind === 'qnext') qhtml = `<div class="muted" style="font-size:.85em">إيه الآية اللي بعد دي؟ <small>(سورة ${QURAN[q.s].n})</small></div><div class="quran">${esc(q.ayah)}</div>`;
  else if (q.kind === 'qcomplete') qhtml = `<div class="muted" style="font-size:.85em">كمّل الآية <small>(سورة ${QURAN[q.s].n})</small></div><div class="quran">${esc(q.head)} …</div>`;
  else if (q.kind === 'qorder') qhtml = `<div>رتّب الآيات بالترتيب الصحيح 🧩</div><div class="muted" style="font-size:.8em">سورة ${QURAN[q.s].n} — ${G(p, 'دوس', 'دوسي')} على ▶️ ${G(p, 'وإسمع', 'وإسمعي')} كل آية</div>`;
  else qhtml = esc(q.text);
  if (q.kind === 'mcq' || q.kind === 'qnext' || q.kind === 'qcomplete') {
    const pics = q.kind === 'mcq' && st === 1 && q.opts.every(x => x.e);
    body = `<div class="opts ${pics ? 'pics' : ''}">${q.opts.map((x, i) => `<button class="opt" data-i="${i}">${x.e ? `<span class="em">${x.e}</span>` : ''}<span class="${isQ ? 'quran sm' : ''}">${esc(x.t)}</span></button>`).join('')}</div>`;
  } else if (q.kind === 'tf') {
    body = `<div class="tf"><button class="opt" data-v="1"><span class="em">✅</span>صح</button><button class="opt" data-v="0"><span class="em">❌</span>غلط</button></div>`;
  } else {
    q._ord = q._ord || shuffle(q.items.map((t, i) => ({ t, i })));
    body = `<div class="ordans" id="oa"></div><div class="opts" id="ol">${q._ord.map((x, k) => `<button class="ordchip" data-k="${k}"><span class="${isQ ? 'quran sm' : ''}">${esc(isQ ? x.t.t : x.t)}</span>${isQ ? `<span class="play" data-pl="${k}">▶️</span>` : ''}</button>`).join('')}</div>
    <div class="row mt"><button class="btn ghost small" id="oclr">مسح ↺</button><button class="btn grow" id="ochk" disabled>تأكيد ✔️</button></div>`;
  }
  const spk = isQ ? (q.kind !== 'qorder' ? `<button class="iconbtn" id="spk">🔊</button>` : '') : (Speech.ok() ? `<button class="iconbtn" id="spk">🔊</button>` : '');
  render(`${o.header || ''}${o.timer ? '<div class="timer"><i id="tbar"></i></div>' : ''}<div class="qbox"><div class="qtext"><div class="t">${qhtml}</div>${spk}</div>${body}</div>`);
  const speakQ = () => {
    if (q.kind === 'qnext' || q.kind === 'qcomplete') return playOne(q.s, q.a);
    let t = q.text; if (q.kind === 'mcq') t += ' ؟ ' + q.opts.map((x, i) => x.t).join(' ، أو ، '); if (q.kind === 'tf') t += ' ، صح ولا غلط؟';
    Speech.say(t);
  };
  if ($('#spk')) $('#spk').onclick = speakQ;
  if (st === 1 && DB.settings.speak && !isQ && o.mode !== 'speed') setTimeout(speakQ, 300);
  if (o.timer) {
    const dur = o.timer * 1000;
    tmr = setInterval(() => { const left = dur - (Date.now() - t0); const b = $('#tbar'); if (b) b.style.width = Math.max(0, left / dur * 100) + '%'; if (left <= 0) { clearInterval(tmr); finish(false, null, true); } }, 100);
  }
  function finish(ok, el, timeout) {
    if (locked) return; locked = true; clearInterval(tmr); Speech.stop();
    const tLeft = o.timer ? Math.max(0, o.timer - (Date.now() - t0) / 1000) : 0;
    sfx(ok ? 'ok' : 'no');
    if (ok && o.xp && el) xpFly(o.xp, el);
    if (o.mode === 'speed') { setTimeout(() => o.onAnswer(ok, tLeft), ok ? 250 : 550); return; }
    let right = '';
    if (!ok) {
      if (q.kind === 'tf') right = 'الإجابة الصحيحة: ' + (q.ans ? 'صح ✅' : 'غلط ❌');
      else if (q.kind === 'ord') right = 'الترتيب الصحيح: ' + q.items.map((t, i) => AR(i + 1) + '. ' + t).join(' ← ');
      else if (q.kind === 'qorder') right = 'ولا يهمك، ' + G(p, 'اسمع', 'اسمعي') + ' المقطع تاني وهتحفظه 🎧';
      else right = (isQ ? '' : 'الإجابة الصحيحة: ') + (isQ ? '' : q.opts.find(x => x.ok).t);
    }
    const fb = document.createElement('div');
    fb.className = 'fb ' + (ok ? 'ok' : 'no');
    fb.innerHTML = `<div class="in"><h3>${nourSVG(ok ? 'wow' : 'hug', 34)} ${ok ? PRAISE(p) : (timeout ? 'الوقت خلص! ⏰' : ENCOURAGE(p))}</h3>${right ? `<p>${esc(right)}</p>` : '<p></p>'}<button class="btn">تابع ←</button></div>`;
    document.body.appendChild(fb);
    fb.querySelector('.btn').onclick = () => { fb.remove(); o.onAnswer(ok, tLeft); };
  }
  CUR.cleanup = () => { clearInterval(tmr); document.querySelectorAll('.fb').forEach(x => x.remove()); };
  // ربط الأزرار
  APP().querySelectorAll('.opt[data-i]').forEach(b => b.onclick = () => {
    if (locked) return; const x = q.opts[+b.dataset.i];
    APP().querySelectorAll('.opt[data-i]').forEach(e => { const y = q.opts[+e.dataset.i]; if (y.ok) e.classList.add('ok'); else if (e !== b) e.classList.add('dim'); });
    if (!x.ok) b.classList.add('no');
    finish(x.ok, b);
  });
  APP().querySelectorAll('.opt[data-v]').forEach(b => b.onclick = () => {
    if (locked) return; const v = b.dataset.v === '1', ok = v === q.ans;
    b.classList.add(ok ? 'ok' : 'no'); if (!ok) APP().querySelector(`.opt[data-v="${q.ans ? 1 : 0}"]`).classList.add('ok');
    finish(ok, b);
  });
  if (q.kind === 'ord' || q.kind === 'qorder') {
    const chosen = [];
    const draw = () => {
      $('#oa').innerHTML = chosen.map((k, n) => `<div class="ordchip"><span class="n">${AR(n + 1)}</span><span class="${isQ ? 'quran sm' : ''}">${esc(isQ ? q._ord[k].t.t : q._ord[k].t)}</span></div>`).join('');
      APP().querySelectorAll('#ol .ordchip').forEach(b => b.classList.toggle('used', chosen.includes(+b.dataset.k)));
      $('#ochk').disabled = chosen.length !== q._ord.length;
    };
    APP().querySelectorAll('#ol .ordchip').forEach(b => b.onclick = e => {
      if (locked) return;
      if (e.target.dataset.pl !== undefined) { const it = q._ord[+e.target.dataset.pl].t; playOne(it.s, it.a); return; }
      sfx('tap'); chosen.push(+b.dataset.k); draw();
    });
    $('#oclr').onclick = () => { if (!locked) { chosen.length = 0; draw(); } };
    $('#ochk').onclick = () => { const ok = chosen.every((k, n) => q._ord[k].i === n); finish(ok, $('#ochk')); };
  }
}
function navBar(tab) {
  const it = [['map', '🗺️', 'الرحلة'], ['chal', '⚔️', 'التحديات'], ['board', '🏆', 'الدوري'], ['me', '😊', 'أنا']];
  return `<nav class="nav"><div class="in">${it.map(([k, e, t]) => `<button class="${k === tab ? 'on' : ''}" onclick="home('${k}')"><span>${e}</span>${t}</button>`).join('')}</div></nav>`;
}

/* ================= الشاشة الرئيسية ================= */
function home(tab) {
  if (CUR.cleanup) { CUR.cleanup(); CUR.cleanup = null; }
  document.querySelectorAll('.fb').forEach(x => x.remove());
  const p = P(); if (!p) return pickKid();
  applyTheme(p); QA.stop(); Speech.stop();
  tab = tab || CUR.tab || 'map'; CUR.tab = tab;
  setBack(tab === 'map' ? null : () => home('map'));
  const st = ST(p), gp = Math.min(100, Math.round(todayXP(p) / st.goal * 100));
  const hud = `<div class="hud"><div class="me" onclick="home('me')">${avatarSVG(p.av, p.gender, 42)}<b>${esc(p.name)}</b></div><span class="chip">🔥 ${AR(streakNow(p))}</span><span class="chip">⭐ ${AR(p.xp)}</span><div class="ring" style="--p:${gp}" onclick="A.goalInfo()"><i>${gp >= 100 ? '✅' : '🎯'}</i></div></div>`;
  const body = tab === 'map' ? mapView(p) : tab === 'chal' ? chalView(p) : tab === 'board' ? boardView(p) : meView(p);
  render(hud + body + navBar(tab));
  if (tab === 'map') { const c = document.querySelector('.node.cur'); if (c) setTimeout(() => c.scrollIntoView({ block: 'center', behavior: 'smooth' }), 150); }
}
A.goalInfo = () => { const p = P(), st = ST(p); modal(`<div class="center">${nour('happy', 70)}<h3 class="mt">🎯 هدف النهارده</h3><p>${AR(todayXP(p))} من ${AR(st.goal)} نجمة</p><div class="prog"><i style="width:${Math.min(100, todayXP(p) / st.goal * 100)}%"></i></div><p class="muted">كل يوم ${G(p, 'تجمع', 'تجمعي')} فيه نجوم، الشعلة 🔥 بتكبر!</p><button class="btn" onclick="closeModal()">تمام</button></div>`); };
const ZIG = [0, 62, 96, 62, 0, -62, -96, -62];
function mapView(p) {
  const wid = p.lastWorld || p.fav || 'anbiya';
  const tabs = `<div class="worlds">${ALL_WORLDS().map(w => `<button class="wtab ${w.id === wid ? 'on' : ''}" style="--wc:${w.color}" onclick="A.world('${w.id}')">${w.icon} ${w.short}</button>`).join('')}</div>`;
  let banner, path = '';
  if (wid === 'quran') {
    const o = CONTENT.quranOrder, done = o.filter(s => surahDone(p, s)).length;
    banner = wBanner(QWORLD, done, o.length);
    let curFound = false, k = 0;
    CONTENT.quranParts.forEach(pt => {
      path += `<div class="part"><span>${pt.title}</span></div>`;
      o.filter(s => s <= Math.max(pt.from, pt.to) && s >= Math.min(pt.from, pt.to)).forEach(s => {
        const idx = o.indexOf(s), d = surahDone(p, s), un = surahUnlocked(p, idx), cur = !d && un && !curFound; if (cur) curFound = true;
        const q = p.quran[s] || {};
        path += node({ x: ZIG[k++ % 8], color: QWORLD.color, icon: d ? (q.prior && !q.done ? '🌟' : '📖') : un ? '📖' : '🔒', label: 'سورة ' + QURAN[s].n, stars: d ? (q.done ? '⭐⭐⭐' : '✔️') : '', lock: !un, cur, act: `A.openSurah(${s})` });
      });
    });
  } else {
    const w = WORLD(wid), done = w.lessons.filter(l => lessonDone(p, l.id)).length;
    banner = wBanner(w, done, w.lessons.length);
    let curFound = false;
    w.lessons.forEach((l, i) => {
      const d = lessonDone(p, l.id), un = lessonUnlocked(p, w, i), cur = !d && un && !curFound; if (cur) curFound = true;
      const s = d ? p.lessons[l.id].stars : 0;
      path += node({ x: ZIG[i % 8], color: w.color, icon: un ? l.icon : '🔒', label: l.title, stars: d ? '⭐'.repeat(s) + '☆'.repeat(3 - s) : '', lock: !un, cur, act: `A.openLesson('${w.id}',${i})` });
    });
    if (curFound === false) path += `<div class="center mt2">${nour('wow', 80)}<div class="say" style="display:inline-block">${G(p, 'خلّصت', 'خلّصتي')} العالم ده كله! 🏆</div></div>`;
  }
  const tip = p.daily !== dkey() ? 'عندك تحدي يومي مستنيك في «التحديات» 📅' : pick(['كمّل رحلتك، أنا معاك! ✨', 'كل درس بيقرّبك من وسام جديد 🏅', 'جرّب تحدي إخواتك في «التحديات» ⚔️']);
  return `${tabs}${banner}<div class="nourrow pad" style="padding-bottom:0">${nour('happy', 56)}<div class="say grow" style="font-size:.88em">${tip}</div></div><div class="path">${path}</div>`;
}
function wBanner(w, done, total) { return `<div class="wbanner" style="background:linear-gradient(135deg,${w.color},color-mix(in srgb,${w.color} 60%,#000))"><span class="em">${w.icon}</span><div class="grow"><b>${w.title}</b><div style="font-size:.85em">${AR(done)} من ${AR(total)}</div><div class="bar"><i style="width:${done / total * 100}%"></i></div></div></div>`; }
function node(n) { return `<div class="node ${n.lock ? 'lock' : ''} ${n.cur ? 'cur' : ''}" style="--nc:${n.color};transform:translateX(${n.x}px)">${n.cur ? '<span class="here">يلا! ✨</span>' : ''}<button class="dot" onclick="${n.act}">${n.icon}</button><div class="stars">${n.stars}</div><div class="lbl">${esc(n.label)}</div></div>`; }
A.world = wid => { const p = P(); p.lastWorld = wid; save(); sfx('tap'); home('map'); };

/* ================= الدرس: قصة ← عبرة ← أسئلة ← نتيجة ================= */
A.openLesson = (wid, i) => {
  const p = P(), w = WORLD(wid);
  if (!lessonUnlocked(p, w, i)) { toast('🔒 ' + G(p, 'خلّص', 'خلّصي') + ' الدرس اللي قبله الأول'); sfx('no'); return; }
  sfx('tap'); lessonStory(w, i, 0);
};
function lessonScenes(p, l) { const st = stageOf(p); return l.scenes.filter(s => st === 1 ? s.k : (!s.x || st === 3)); }
function lessonStory(w, i, k) {
  const p = P(), st = stageOf(p), l = w.lessons[i], scenes = lessonScenes(p, l);
  if (k >= scenes.length) return lessonMoral(w, i);
  const sc = scenes[k], txt = st === 1 ? sc.k : sc.t;
  render(`<div class="scene" style="--g1:${l.bg[0]};--g2:${l.bg[1]}"><div class="qtop"><button class="iconbtn" onclick="goBack()">✕</button><div class="grow title" style="color:#fff;text-shadow:0 2px 0 rgba(0,0,0,.25)">${esc(l.title)}</div>${Speech.ok() ? '<button class="iconbtn" id="spk">🔊</button>' : ''}</div>
  <div class="art"><span>${sc.e}</span></div><div class="dots">${scenes.map((_, j) => `<i class="${j === k ? 'on' : ''}"></i>`).join('')}</div>
  <div class="txt">${storyHTML(txt)}</div>
  <div class="foot">${k > 0 ? '<button class="btn ghost" style="width:auto" id="prv">→</button>' : ''}<button class="btn" id="nx">${k === scenes.length - 1 ? 'العبرة 💡' : 'التالي ←'}</button></div></div>`);
  if ($('#spk')) $('#spk').onclick = () => Speech.say(txt);
  $('#nx').onclick = () => { sfx('tap'); lessonStory(w, i, k + 1); };
  if (k > 0) $('#prv').onclick = () => lessonStory(w, i, k - 1);
  if (st === 1 && DB.settings.speak) setTimeout(() => Speech.say(txt), 350);
  setBack(() => confirmBox('عايز تخرج من القصة؟', () => { Speech.stop(); home('map'); }));
}
function lessonMoral(w, i) {
  const p = P(), st = stageOf(p), l = w.lessons[i], m = st === 1 ? l.moral.k : l.moral.t;
  render(`<div class="res">${nour('happy', 120)}<h2>العبرة 💡</h2><div class="say">${esc(m)}</div>
  <button class="btn" id="go">يلا نختبر نفسنا 🎯</button><button class="btn ghost" id="bk">ارجع للقصة 📖</button></div>`);
  if (st === 1 && DB.settings.speak) setTimeout(() => Speech.say(m), 300);
  $('#go').onclick = () => lessonQuiz(w, i);
  $('#bk').onclick = () => lessonStory(w, i, 0);
  setBack(() => lessonStory(w, i, lessonScenes(p, l).length - 1));
}
function lessonQuiz(w, i) {
  const p = P(), st = stageOf(p), l = w.lessons[i];
  const qs = pickQs(l, STAGES[st].q, st, p.skill);
  quizRun({ qs, timer: st === 3 && DB.settings.timer ? STAGES[3].timer : 0, xpPer: 10, mode: 'lesson', onDone: S => lessonResult(w, i, S), onExit: () => home('map') });
}
function lessonResult(w, i, S) {
  const p = P(), l = w.lessons[i], r = S.correct / S.total, pass = r >= .5;
  const stars = r >= .9 ? 3 : r >= .7 ? 2 : pass ? 1 : 0;
  let xp = S.correct * 10 + (r === 1 ? 20 : 0), lvlUp = false, lvlDown = false;
  if (pass) {
    const L = p.lessons[l.id] = p.lessons[l.id] || { stars: 0, count: 0 };
    L.stars = Math.max(L.stars, stars); L.count++;
  }
  if (r >= .85) { p.skillPts = (p.skillPts || 0) + 1; p.downPts = 0; if (p.skillPts >= 2 && p.skill < 3) { p.skill++; p.skillPts = 0; lvlUp = true; } }
  else if (r < .4) { p.downPts = (p.downPts || 0) + 1; p.skillPts = 0; if (p.downPts >= 2 && p.skill > 1) { p.skill--; p.downPts = 0; lvlDown = true; } }
  addXP(p, xp); const nb = checkBadges(p); save();
  setBack(() => home('map'));
  if (pass) { sfx('win'); confetti(stars * 25); }
  const fact = (l.fact && stageOf(p) >= 1) ? `<button class="btn ghost" id="fct">🔍 هل تعلم؟ ${p.lessons[l.id] && p.lessons[l.id].fact ? '' : '(+٥ ⭐)'}</button>` : '';
  render(`<div class="res">${nour(pass ? 'wow' : 'hug', 120)}
  <h2>${pass ? (r === 1 ? 'ولا غلطة! 🏆' : PRAISE(p)) : 'قرّبت! يلا نحاول تاني 💪'}</h2>
  <div class="bigstars">${[1, 2, 3].map(n => `<i class="${n <= stars ? '' : 'off'}" style="animation-delay:${n * .15}s">⭐</i>`).join('')}</div>
  <div class="stats"><div class="stat"><b>${AR(S.correct)}/${AR(S.total)}</b><small>إجابات صح</small></div><div class="stat"><b>+${AR(xp)}</b><small>نجوم</small></div><div class="stat"><b>🔥${AR(streakNow(p))}</b><small>أيام</small></div></div>
  ${lvlUp ? `<div class="note center">🚀 ${G(p, 'إنت', 'إنتي')} ${G(p, 'شاطر', 'شاطرة')} جدًا! الأسئلة هتبقى أقوى شوية — مستوى ${SKILL_NAMES[p.skill]}</div>` : ''}
  ${lvlDown ? `<div class="note center">😊 هنسهّل الأسئلة شوية لحد ما ${G(p, 'تتمكّن', 'تتمكّني')}</div>` : ''}
  ${fact}
  ${pass ? '<button class="btn" id="cont">كمّل الرحلة ←</button>' : '<button class="btn" id="again">حاول تاني 🔁</button><button class="btn ghost" id="story">ارجع للقصة 📖</button>'}
  </div>`);
  if ($('#fct')) $('#fct').onclick = () => showFact(l);
  if ($('#cont')) $('#cont').onclick = () => home('map');
  if ($('#again')) $('#again').onclick = () => lessonQuiz(w, i);
  if ($('#story')) $('#story').onclick = () => lessonStory(w, i, 0);
  announceBadges(nb);
}
function showFact(l) {
  const p = P(); const L = p.lessons[l.id] = p.lessons[l.id] || { stars: 0, count: 0 };
  modal(`<div class="center">${nour('wow', 80)}<h3 class="mt">🔍 هل تعلم؟</h3><div class="say mt" style="text-align:right">${esc(l.fact)}</div>
  <div class="row mt2">${Speech.ok() ? '<button class="btn ghost small" id="fs">🔊</button>' : ''}<button class="btn grow" id="fo">${L.fact ? 'تمام 👍' : 'عرفت معلومة جديدة! +٥ ⭐'}</button></div></div>`);
  if ($('#fs')) $('#fs').onclick = () => Speech.say(l.fact);
  if (stageOf(p) === 1 && DB.settings.speak) setTimeout(() => Speech.say(l.fact), 300);
  $('#fo').onclick = () => { if (!L.fact) { L.fact = true; p.facts++; addXP(p, 5); const nb = checkBadges(p); save(); xpFly(5, $('#fo')); sfx('ok'); announceBadges(nb); const f = $('#fct'); if (f) f.textContent = '🔍 هل تعلم؟'; } closeModal(); };
}

/* ================= حفظ القرآن ================= */
function segsOf(s, p) {
  const n = QURAN[s].a.length, c = ST(p).chunk;
  if (n <= c + 2) return [[1, n]];
  const r = []; for (let i = 1; i <= n; i += c) r.push([i, Math.min(n, i + c - 1)]);
  const last = r[r.length - 1]; if (r.length > 1 && last[1] - last[0] + 1 <= 2) { r.pop(); r[r.length - 1][1] = n; }
  return r;
}
A.openSurah = s => {
  const p = P(), idx = CONTENT.quranOrder.indexOf(s);
  if (!surahUnlocked(p, idx)) { toast('🔒 ' + G(p, 'احفظ', 'احفظي') + ' السورة اللي قبلها الأول'); sfx('no'); return; }
  sfx('tap'); surahView(s);
};
function surahView(s) {
  const p = P(), Q = QURAN[s], segs = segsOf(s, p), q = p.quran[s] || { segs: [] };
  QA.stop(); setBack(() => home('map'));
  const status = q.done ? '<span class="chip" style="border-color:var(--ok)">⭐ ' + G(p, 'حافظها', 'حافظاها') + '</span>' : q.prior ? '<span class="chip">🌟 ' + G(p, 'حافظها', 'حافظاها') + ' من قبل</span>' : '';
  render(`<div class="top"><button class="iconbtn" onclick="goBack()">→</button><div class="grow title">سورة ${Q.n}</div>${status}</div>
  <div class="pad"><div class="card center"><div class="quran" style="font-size:1.4em">سُورَةُ ${Q.n}</div><div class="muted">${AR(Q.a.length)} ${Q.a.length > 10 ? 'آية' : 'آيات'} · ${segs.length > 1 ? AR(segs.length) + ' مقاطع' : 'مقطع واحد'}</div>
  <button class="btn ghost mt" onclick="A.listen(${s},-1)">🎧 اسمع السورة كلها</button></div>
  ${q.prior && !q.done ? `<div class="note mt">🌟 ${G(p, 'إنت', 'إنتي')} ${G(p, 'حافظ', 'حافظة')} السورة دي من قبل. لو ${G(p, 'حبيت', 'حبيتي')} ${G(p, 'تراجعها', 'تراجعيها')} وتاخد نجومها ${G(p, 'اختبر', 'اختبري')} نفسك في المقاطع 👇</div>` : ''}
  <h3 class="mt2">المقاطع</h3><div class="mt">${segs.map((g, i) => `<div class="seg ${q.segs[i] ? 'done' : ''}"><span class="n">${q.segs[i] ? '✓' : AR(i + 1)}</span><div class="grow"><b>الآيات ${AR(g[0])}${g[1] > g[0] ? ' – ' + AR(g[1]) : ''}</b></div><button class="btn small ghost" onclick="A.listen(${s},${i})">🎧</button><button class="btn small" onclick="A.test(${s},${i})">🎯</button></div>`).join('')}</div>
  <div class="note mt">🎧 = ${G(p, 'اسمع', 'اسمعي')} ${G(p, 'وردّد', 'ورددي')} ورا الشيخ · 🎯 = ${G(p, 'اختبر', 'اختبري')} حفظك</div></div>`);
}
function ayahsHTML(s, from, to, hide, withBasm) {
  const Q = QURAN[s]; let h = '';
  if (withBasm) h += `<div class="ay quran" data-k="b">${esc(QURAN[1].a[0])}</div>`;
  for (let a = from; a <= to; a++) h += `<div class="ay quran sm ${hide ? 'hide' : ''}" data-k="${a}">${Q.a[a - 1].split(' ').map(w => `<span class="w">${esc(w)}</span>`).join(' ')} <span class="aynum">﴿${AR(a)}﴾</span></div>`;
  return h;
}
let LS = null;
A.listen = (s, si) => {
  const p = P(), segs = segsOf(s, p), n = QURAN[s].a.length;
  const [from, to] = si < 0 ? [1, n] : segs[si];
  const basm = from === 1 && s !== 1 && s !== 9;
  LS = { s, si, from, to, basm, hide: false, rep: si < 0 ? 1 : DB.settings.repeat };
  QA.stop(); setBack(() => { QA.stop(); surahView(s); });
  render(`<div class="top"><button class="iconbtn" onclick="goBack()">→</button><div class="grow title">سورة ${QURAN[s].n} ${si >= 0 ? '· المقطع ' + AR(si + 1) : ''}</div></div>
  <div class="pad"><div class="player"><button class="play" id="pl">▶️</button></div>
  <div class="seg-ctl">${si >= 0 ? `<span class="muted" style="font-size:.85em">تكرار كل آية:</span>${[1, 3, 5].map(r => `<button class="pill ${LS.rep === r ? 'on' : ''}" data-r="${r}">${AR(r)}×</button>`).join('')}` : ''}<button class="pill" id="hd">🙈 ${G(p, 'خبّي', 'خبّي')} الآيات</button></div>
  <div class="ayahs mt" id="ays">${ayahsHTML(s, from, to, false, basm)}</div>
  <div class="note mt">💡 ${G(p, 'اسمع', 'اسمعي')} الآية ${G(p, 'وردّدها', 'ورددها')} بصوت عالي مع الشيخ. ولما ${G(p, 'تحس', 'تحسي')} إنك ${G(p, 'حفظتها', 'حفظتيها')} ${G(p, 'خبّي', 'خبّي')} الآيات ${G(p, 'وسمّع', 'وسمّعي')} لنفسك.</div>
  ${si >= 0 ? `<button class="btn mt2" onclick="A.test(${s},${si})">🎯 ${G(p, 'اختبرني', 'اختبريني')}</button>` : ''}</div>`);
  const btn = $('#pl');
  const hl = k => { APP().querySelectorAll('.ay').forEach(e => e.classList.toggle('on', e.dataset.k === String(k))); const e = APP().querySelector(`.ay[data-k="${k}"]`); if (e) e.scrollIntoView({ block: 'center', behavior: 'smooth' }); };
  btn.onclick = () => {
    if (QA.playing) { QA.stop(); btn.textContent = '▶️'; return; }
    const list = []; if (LS.basm) list.push({ s: 1, a: 1, b: true }); for (let a = from; a <= to; a++) list.push({ s, a });
    btn.textContent = '⏸️';
    QA.play(list, LS.rep, (i, it) => hl(it.b ? 'b' : it.a), () => { btn.textContent = '▶️'; hl(-1); });
  };
  APP().querySelectorAll('.pill[data-r]').forEach(b => b.onclick = () => { LS.rep = +b.dataset.r; DB.settings.repeat = LS.rep; save(); QA.rep = LS.rep; APP().querySelectorAll('.pill[data-r]').forEach(x => x.classList.toggle('on', x === b)); });
  $('#hd').onclick = () => { LS.hide = !LS.hide; $('#hd').classList.toggle('on', LS.hide); APP().querySelectorAll('.ay[data-k]:not([data-k="b"])').forEach(e => e.classList.toggle('hide', LS.hide)); };
};
/* توليد أسئلة الحفظ من نص المصحف نفسه */
function quranQs(s, from, to, st, rnd = Math.random) {
  const T = QURAN[s].a, txt = i => T[i - 1], o = CONTENT.quranOrder, idx = o.indexOf(s);
  const uniq = i => T.filter(x => x === txt(i)).length === 1;
  const pool = () => { let r = T.map((t, i) => ({ s, a: i + 1, t })); [o[idx - 1], o[idx + 1], o[idx + 2]].forEach(n => { if (n && r.length < 12) r = r.concat(QURAN[n].a.map((t, i) => ({ s: n, a: i + 1, t }))); }); return shuffle(r, rnd); };
  const distinct = (cands, exclude, k) => { const seen = new Set(exclude), out = []; for (const c of cands) { if (!seen.has(c)) { seen.add(c); out.push(c); } if (out.length === k) break; } return out; };
  const n = to - from + 1;
  const mkOrder = k => {
    k = Math.min(k, n); if (k < 2) return null;
    for (let tr = 0; tr < 8; tr++) { const st0 = from + Math.floor(rnd() * (n - k + 1)); const items = []; for (let a = st0; a < st0 + k; a++) items.push({ s, a, t: txt(a) }); if (new Set(items.map(x => x.t)).size === k) return { kind: 'qorder', s, items }; }
    return null;
  };
  const mkNext = () => {
    const c = []; for (let i = from; i < to; i++) if (uniq(i) && txt(i + 1) !== txt(i)) c.push(i);
    if (!c.length) return null; const i = pick(c, rnd), right = txt(i + 1);
    const d = distinct(pool().map(x => x.t), [right, txt(i)], 2); if (d.length < 2) return null;
    return { kind: 'qnext', s, a: i, ayah: txt(i), opts: shuffle([{ t: right, ok: true }].concat(d.map(t => ({ t }))), rnd) };
  };
  const tail = t => { const w = t.split(' '); return w.slice(Math.ceil(w.length / 2)).join(' '); };
  const mkComplete = () => {
    const c = []; for (let i = from; i <= to; i++) if (uniq(i) && txt(i).split(' ').length >= 4) c.push(i);
    if (!c.length) return null; const i = pick(c, rnd), w = txt(i).split(' '), k = Math.ceil(w.length / 2), right = w.slice(k).join(' ');
    const d = distinct(pool().filter(x => x.t.split(' ').length >= 3).map(x => tail(x.t)), [right], 2); if (d.length < 2) return null;
    return { kind: 'qcomplete', s, a: i, head: w.slice(0, k).join(' '), opts: shuffle([{ t: right, ok: true }].concat(d.map(t => ({ t }))), rnd) };
  };
  const plan = { 1: ['o3', 'o3'], 2: ['n', 'n', 'c', 'c', 'o4'], 3: ['n', 'n', 'c', 'c', 'c', 'o5'] }[st];
  const out = [];
  plan.forEach(k => { const q = k[0] === 'o' ? mkOrder(+k[1]) : k === 'n' ? (mkNext() || mkComplete()) : (mkComplete() || mkNext()); if (q && !out.some(x => x.kind === q.kind && x.a === q.a && q.kind !== 'qorder')) out.push(q); });
  return out;
}
A.test = (s, si) => {
  const p = P(), st = stageOf(p), seg = segsOf(s, p)[si];
  QA.stop();
  const qs = quranQs(s, seg[0], seg[1], st);
  const after = ok => ok ? (st === 1 ? selfCheck(s, si) : segPassed(s, si)) : segFailed(s, si);
  if (!qs.length) return selfCheck(s, si);
  quizRun({ qs, xpPer: 10, mode: 'quran', onExit: () => surahView(s), onDone: S => { addXP(P(), S.correct * 5); save(); after(S.correct / S.total >= .7); } });
};
function selfCheck(s, si) {
  const p = P(), seg = segsOf(s, p)[si];
  setBack(() => surahView(s));
  render(`<div class="pad">${nour('happy', 90)}<div class="say mt">${G(p, 'سمّع', 'سمّعي')} المقطع ده لبابا أو ماما من غير ما ${G(p, 'تبص', 'تبصي')} 🎤</div>
  <div class="ayahs mt">${ayahsHTML(s, seg[0], seg[1], true, false)}</div>
  <button class="btn mt2" id="ok">✅ سمّعته صح</button><button class="btn ghost mt" id="no">🎧 لسه، ${G(p, 'هسمع', 'هسمع')} تاني</button></div>`);
  $('#ok').onclick = () => segPassed(s, si);
  $('#no').onclick = () => A.listen(s, si);
}
function segFailed(s, si) {
  const p = P(); setBack(() => surahView(s));
  render(`<div class="res">${nour('hug', 110)}<h2>قرّبت جدًا! 💪</h2><div class="say">${G(p, 'اسمع', 'اسمعي')} المقطع كام مرة كمان ${G(p, 'وردّد', 'ورددي')} مع الشيخ، وبعدين ${G(p, 'جرّب', 'جرّبي')} تاني.</div>
  <button class="btn" onclick="A.listen(${s},${si})">🎧 اسمع تاني</button><button class="btn ghost" onclick="A.test(${s},${si})">🎯 جرّب تاني</button></div>`);
}
function segPassed(s, si) {
  const p = P(), segs = segsOf(s, p), q = p.quran[s] = p.quran[s] || { segs: [] };
  q.segs[si] = true; sfx('ok');
  const all = segs.every((_, i) => q.segs[i]);
  let xp = 10, nb = [];
  if (all && !q.done) { q.done = true; xp += Math.min(80, 20 + QURAN[s].a.length * 2); }
  addXP(p, xp); nb = checkBadges(p); save();
  setBack(() => surahView(s));
  if (all) { sfx('win'); confetti(90); }
  const nextIdx = CONTENT.quranOrder.indexOf(s) + 1, nxt = CONTENT.quranOrder[nextIdx];
  render(`<div class="res">${nour('wow', 120)}<h2>${all ? `ما شاء الله! ${G(p, 'حفظت', 'حفظتي')} سورة ${QURAN[s].n} 🎉` : `${G(p, 'حفظت', 'حفظتي')} المقطع ${AR(si + 1)} 👏`}</h2>
  ${all ? '<div class="bigstars"><i>⭐</i><i style="animation-delay:.15s">⭐</i><i style="animation-delay:.3s">⭐</i></div>' : ''}
  <div class="stats"><div class="stat"><b>+${AR(xp)}</b><small>نجوم</small></div><div class="stat"><b>${AR(segs.filter((_, i) => q.segs[i]).length)}/${AR(segs.length)}</b><small>مقاطع</small></div></div>
  ${all ? `<div class="note">💡 ${G(p, 'راجع', 'راجعي')} السورة كل يوم شوية عشان ما ${G(p, 'تنساهاش', 'تنسيهاش')}، وفي «التحديات» فيه مراجعة للحفظ.</div>` : ''}
  ${!all ? `<button class="btn" onclick="A.listen(${s},${si + 1})">المقطع اللي بعده ←</button>` : nxt ? `<button class="btn" onclick="A.openSurah(${nxt})">السورة اللي بعدها: ${QURAN[nxt].n} ←</button>` : ''}
  <button class="btn ghost" onclick="home('map')">الخريطة 🗺️</button></div>`);
  announceBadges(nb);
}

/* ================= التحديات ================= */
function chalView(p) {
  const st = ST(p), mem = CONTENT.quranOrder.filter(s => surahDone(p, s));
  const card = (bg, em, t, d, tag, act) => `<button class="chal" style="background:${bg}" onclick="${act}"><span class="em">${em}</span><div><h3>${t}</h3><p>${d}</p></div><span class="tag">${tag}</span></button>`;
  return `<div class="pad"><div class="nourrow">${nour('wow', 64)}<div class="say grow">${G(p, 'جاهز', 'جاهزة')} للتحدي؟ ⚔️</div></div><div class="mt2">
  ${card('linear-gradient(135deg,#F97316,#EA580C)', '📅', 'التحدي اليومي', 'أسئلة جديدة كل يوم من اللي ' + G(p, 'اتعلّمته', 'اتعلّمتيه'), p.daily === dkey() ? '✅ خلص' : '+٣٠ ⭐', 'A.daily()')}
  ${card('linear-gradient(135deg,#8B5CF6,#6D28D9)', '⚡', 'مسابقة السرعة', AR(st.speed) + ' ثانية… ' + G(p, 'جاوب', 'جاوبي') + ' على أكبر عدد!', 'أحسن: ' + AR(p.speedBest), 'A.speed()')}
  ${card('linear-gradient(135deg,#10B981,#047857)', '👫', 'تحدي الإخوات', 'من ٢ لـ ٤ لاعبين على نفس الموبايل، وكل واحد أسئلته على قد سنّه', '⚔️', 'A.sib()')}
  ${mem.length ? card('linear-gradient(135deg,#0EA5E9,#0369A1)', '📖', 'مراجعة الحفظ', 'أسئلة من السور اللي ' + G(p, 'حفظتها', 'حفظتيها'), AR(mem.length) + ' سورة', 'A.qreview()') : ''}
  </div></div>`;
}
function simpleResult({ mood = 'wow', title, stats = [], note = '', buttons }) {
  render(`<div class="res">${nour(mood, 120)}<h2>${title}</h2><div class="stats">${stats.map(([b, s]) => `<div class="stat"><b>${b}</b><small>${s}</small></div>`).join('')}</div>${note}${buttons}</div>`);
}
A.daily = () => {
  const p = P();
  if (p.daily === dkey()) { toast('✅ ' + G(p, 'خلّصت', 'خلّصتي') + ' تحدي النهارده، ' + G(p, 'استنى', 'استني') + ' بكرة!'); return; }
  const rnd = seeded(p.id + dkey()), st = stageOf(p);
  const qs = bankFor(p, rnd).slice(0, 5).map(q => prepQ(q, rnd));
  const mem = CONTENT.quranOrder.filter(s => surahDone(p, s));
  if (mem.length) { const s = pick(mem, rnd); const q = quranQs(s, 1, QURAN[s].a.length, Math.max(2, st), rnd).find(x => x.kind !== 'qorder'); if (q && st > 1) qs.push(q); else { const o = quranQs(s, 1, QURAN[s].a.length, 1, rnd)[0]; if (o) qs.push(o); } }
  quizRun({
    qs, timer: { 1: 0, 2: 25, 3: 20 }[st], xpPer: 10, mode: 'daily', onExit: () => home('chal'), onDone: S => {
      const p = P(); p.daily = dkey(); p.dailyCount++; const xp = S.correct * 10 + 30; addXP(p, xp); const nb = checkBadges(p); save(); sfx('win'); confetti(60);
      setBack(() => home('chal'));
      simpleResult({ title: 'خلّصت تحدي النهارده! 📅'.replace('خلّصت', G(p, 'خلّصت', 'خلّصتي')), stats: [[AR(S.correct) + '/' + AR(S.total), 'صح'], ['+' + AR(xp), 'نجوم'], ['🔥' + AR(streakNow(p)), 'أيام']], note: `<div class="say">${G(p, 'تعالى', 'تعالي')} بكرة عشان تحدي جديد والشعلة 🔥 تفضل شغّالة!</div>`, buttons: `<button class="btn" onclick="home('chal')">تمام 👍</button>` });
      announceBadges(nb);
    }
  });
};
A.speed = () => {
  const p = P(), st = ST(p);
  setBack(() => home('chal'));
  render(`<div class="res">${nour('wow', 120)}<h2>⚡ مسابقة السرعة</h2><div class="say">عندك <b>${AR(st.speed)} ثانية</b>! ${G(p, 'جاوب', 'جاوبي')} على أكبر عدد من الأسئلة.<br>أحسن نتيجة ليك: ${AR(p.speedBest)}</div><button class="btn" onclick="A.speedGo()">ابدأ! 🏁</button><button class="btn ghost" onclick="home('chal')">رجوع</button></div>`);
};
A.speedGo = () => {
  const p = P(), st = ST(p), bank = bankFor(p, Math.random, false);
  let i = 0, score = 0, ended = false; const end = Date.now() + st.speed * 1000;
  const gt = setInterval(() => { const l = Math.max(0, Math.ceil((end - Date.now()) / 1000)); const e = $('#gt'); if (e) e.textContent = '⏱️ ' + AR(l); if (l <= 0) finish(); }, 200);
  const finish = () => {
    if (ended) return; ended = true; clearInterval(gt); Speech.stop();
    const p = P(), best = score > p.speedBest; if (best) p.speedBest = score; const xp = score * 3; addXP(p, xp); const nb = checkBadges(p); save(); sfx('win'); if (best) confetti();
    setBack(() => home('chal'));
    simpleResult({ title: best ? 'رقم قياسي جديد! 🏆' : 'خلص الوقت! ⏰', stats: [[AR(score), 'إجابة صح'], ['+' + AR(xp), 'نجوم'], [AR(p.speedBest), 'أحسن نتيجة']], buttons: `<button class="btn" onclick="A.speedGo()">مرة كمان 🔁</button><button class="btn ghost" onclick="home('chal')">رجوع</button>` });
    announceBadges(nb);
  };
  const next = () => {
    if (ended) return;
    if (i >= bank.length) i = 0;
    const q = prepQ(bank[i++]);
    askOne(q, { header: `<div class="qtop"><button class="iconbtn" onclick="goBack()">✕</button><div class="grow title" id="gt">⏱️</div><span class="chip">✅ ${AR(score)}</span></div>`, mode: 'speed', xp: 0, onAnswer: ok => { if (ok) score++; next(); } });
  };
  setBack(() => { finish(); });
  next();
};
A.qreview = () => {
  const p = P(), st = stageOf(p), mem = shuffle(CONTENT.quranOrder.filter(s => surahDone(p, s)));
  const qs = []; mem.slice(0, 6).forEach(s => { const q = quranQs(s, 1, QURAN[s].a.length, st)[0]; if (q) qs.push(q); });
  if (!qs.length) { toast('مفيش أسئلة متاحة لسه'); return; }
  quizRun({ qs: qs.slice(0, 5), xpPer: 10, mode: 'review', onExit: () => home('chal'), onDone: S => { const p = P(), xp = S.correct * 8; addXP(p, xp); save(); setBack(() => home('chal')); simpleResult({ title: 'مراجعة ممتازة! 📖', stats: [[AR(S.correct) + '/' + AR(S.total), 'صح'], ['+' + AR(xp), 'نجوم']], buttons: `<button class="btn" onclick="home('chal')">تمام 👍</button>` }); } });
};
/* ---------- تحدي الإخوات ---------- */
let SB = null;
A.sib = () => {
  if (DB.profiles.length < 2) { modal(`<div class="center">${nour('calm', 70)}<h3 class="mt">التحدي محتاج لاعبين اتنين على الأقل 👫</h3><p class="muted">ضيفوا أخ أو أخت أو صاحب، وكل واحد هيجاوب أسئلة على قد سنّه.</p><button class="btn" onclick="closeModal();A.addKid()">➕ ضيف طفل</button></div>`); return; }
  SB = { sel: DB.profiles.slice(0, 4).map(p => p.id), rounds: 3 }; sibSetup();
};
function sibSetup() {
  setBack(() => home('chal'));
  render(`<div class="top"><button class="iconbtn" onclick="goBack()">→</button><div class="grow title">👫 تحدي الإخوات</div></div><div class="pad">
  <h3>مين هيلعب؟</h3><div class="tiles three mt">${DB.profiles.map(p => `<button class="tile ${SB.sel.includes(p.id) ? 'sel' : ''}" onclick="A.sibT('${p.id}')">${avatarSVG(p.av, p.gender, 56)}<span style="font-size:.85em">${esc(p.name)}</span></button>`).join('')}</div>
  <h3 class="mt2">كام سؤال لكل لاعب؟</h3><div class="row mt">${[3, 5, 7].map(r => `<button class="pill ${SB.rounds === r ? 'on' : ''}" onclick="A.sibR(${r})">${AR(r)}</button>`).join('')}</div>
  <div class="note mt">كل لاعب بيجاوب أسئلة على قد سنّه ومستواه، والأسرع بياخد نقط زيادة ⚡</div>
  <button class="btn mt2" ${SB.sel.length < 2 ? 'disabled' : ''} onclick="A.sibGo()">يلا نبدأ! ⚔️</button></div>`);
}
A.sibT = id => { const i = SB.sel.indexOf(id); if (i >= 0) SB.sel.splice(i, 1); else if (SB.sel.length < 4) SB.sel.push(id); else toast('أقصى حاجة ٤ لاعبين'); sibSetup(); };
A.sibR = r => { SB.rounds = r; sibSetup(); };
A.sibGo = () => {
  const pl = SB.sel.map(id => DB.profiles.find(p => p.id === id));
  SB.players = pl.map(p => ({ p, pts: 0, ok: 0, qs: bankFor(p, Math.random, false).slice(0, SB.rounds).map(q => prepQ(q)) }));
  SB.turn = 0; sibTurn();
};
function sibTurn() {
  const n = SB.players.length, r = Math.floor(SB.turn / n);
  if (r >= SB.rounds) return sibEnd();
  const pl = SB.players[SB.turn % n]; applyTheme(pl.p);
  setBack(() => confirmBox('عايزين تخرجوا من التحدي؟', () => { applyTheme(P()); home('chal'); }));
  render(`<div class="turn">${avatarSVG(pl.p.av, pl.p.gender, 130)}<h2>دور ${esc(pl.p.name)}! 📱</h2><div class="say">${G(pl.p, 'خد', 'خدي')} الموبايل ${G(pl.p, 'وجاوب', 'وجاوبي')} بسرعة ⚡<br><small class="muted">سؤال ${AR(r + 1)} من ${AR(SB.rounds)}</small></div>
  <div class="vs">${SB.players.map(x => `<div class="p">${avatarSVG(x.p.av, x.p.gender, 40)}<span style="font-size:.8em">${AR(x.pts)}</span></div>`).join('')}</div>
  <button class="btn" onclick="A.sibAsk()">${G(pl.p, 'أنا جاهز!', 'أنا جاهزة!')} 🚀</button></div>`);
}
A.sibAsk = () => {
  const n = SB.players.length, r = Math.floor(SB.turn / n), pl = SB.players[SB.turn % n], q = pl.qs[r];
  if (!q) { SB.turn++; return sibTurn(); }
  const head = `<div class="qtop">${avatarSVG(pl.p.av, pl.p.gender, 40)}<div class="grow title">${esc(pl.p.name)}</div><span class="chip">⭐ ${AR(pl.pts)}</span></div>`;
  askOne(q, { p: pl.p, header: head, timer: STAGES[stageOf(pl.p)].sib, xp: 10, mode: 'sib', onAnswer: (ok, tl) => { if (ok) { pl.ok++; pl.pts += 10 + Math.ceil(tl / 3); } SB.turn++; sibTurn(); } });
};
function sibEnd() {
  const ranked = SB.players.slice().sort((a, b) => b.pts - a.pts), win = ranked[0];
  const tie = ranked[1] && ranked[1].pts === win.pts;
  let nb = [];
  SB.players.forEach(x => { addXP(x.p, x.ok * 5 + (x === win && !tie ? 15 : 0)); if (x === win && !tie) x.p.sibWins++; nb = nb.concat(x.p.id === DB.active ? checkBadges(x.p) : (checkBadges(x.p), [])); });
  save(); applyTheme(P()); sfx('win'); confetti(100);
  setBack(() => home('chal'));
  const h = [130, 95, 70, 55], col = ['#F59E0B', '#94A3B8', '#B45309', '#64748B'];
  render(`<div class="res">${nour('wow', 100)}<h2>${tie ? 'تعادل! كلكم أبطال 🤝' : `${esc(win.p.name)} ${G(win.p, 'كسب', 'كسبت')} التحدي! 🏆`}</h2>
  <div class="podium">${ranked.map((x, i) => `<div class="col">${avatarSVG(x.p.av, x.p.gender, 48)}<span style="font-size:.8em">${esc(x.p.name)}</span><div class="bar" style="height:${h[i]}px;background:${col[i]}">${['🥇', '🥈', '🥉', '4'][i]}</div><span>${AR(x.pts)}</span></div>`).join('')}</div>
  <div class="say">كل واحد خد نجوم على إجاباته الصح ⭐</div>
  <button class="btn" onclick="A.sibGo()">تحدي تاني 🔁</button><button class="btn ghost" onclick="home('chal')">رجوع</button></div>`);
  announceBadges(nb);
}

/* ================= الدوري ================= */
function boardView(p) {
  const kids = DB.profiles.slice().sort((a, b) => weekXP(b) - weekXP(a));
  return `<div class="pad"><h2>🏆 دوري الأسبوع</h2><p class="muted" style="margin:4px 0 14px">النجوم اللي اتجمعت من يوم الأحد. الأسبوع الجاي بيبدأ من الصفر!</p>
  ${kids.map((k, i) => `<div class="lb ${k.id === p.id ? 'me' : ''}"><span class="rk">${['🥇', '🥈', '🥉'][i] || AR(i + 1)}</span>${avatarSVG(k.av, k.gender, 44)}<div class="grow"><b>${esc(k.name)}</b><div class="muted" style="font-size:.8em">${STAGES[stageOf(k)].icon} ${STAGES[stageOf(k)].name} · 🔥 ${AR(streakNow(k))}</div></div><b>⭐ ${AR(weekXP(k))}</b></div>`).join('')}
  <button class="btn ghost mt" onclick="A.addKid()">➕ ضيف أخ أو أخت</button>
  <div class="card mt2"><h3>🌍 أصحاب من موبايلات تانية</h3><p class="muted" style="margin:6px 0 0">قريبًا: هتقدر ${G(p, 'تضيف', 'تضيفي')} أصحابك بكود صغير، ${G(p, 'وتشوف', 'وتشوفي')} تقدّمهم، وتتنافسوا في دوري واحد 🔜</p></div></div>`;
}
/* ================= صفحتي ================= */
function meView(p) {
  const st = ST(p), a = ageOf(p.birth);
  return `<div class="pad center">${avatarSVG(p.av, p.gender, 120)}<h2>${esc(p.name)}</h2>
  <div class="row wrap mt" style="justify-content:center"><span class="chip">${st.icon} مرحلة ${st.name}</span><span class="chip">🎂 ${AR(a)} ${yrs(a)}</span><span class="chip">${['', '🥉', '🥈', '🥇'][p.skill]} ${SKILL_NAMES[p.skill]}</span></div>
  <div class="stats mt2"><div class="stat"><b>⭐${AR(p.xp)}</b><small>نجوم</small></div><div class="stat"><b>🔥${AR(streakNow(p))}</b><small>أيام</small></div></div>
  <div class="stats mt"><div class="stat"><b>${AR(doneLessons(p))}</b><small>درس</small></div><div class="stat"><b>${AR(memCount(p, false))}</b><small>سورة محفوظة</small></div><div class="stat"><b>${AR(p.facts)}</b><small>معلومة 🔍</small></div></div>
  <h3 class="mt2" style="text-align:right">🏅 الأوسمة (${AR(Object.keys(p.badges).length)}/${AR(BADGES.length)})</h3>
  <div class="badges mt">${BADGES.map(b => `<div class="badge ${p.badges[b.id] ? '' : 'off'}"><span class="em">${b.icon}</span>${b.name}</div>`).join('')}</div>
  <button class="btn ghost mt2" onclick="pickKid()">👥 تبديل الطفل</button>
  <button class="btn ghost mt" onclick="A.parentGate()">🔒 منطقة الأهل</button></div>`;
}

/* ================= منطقة الأهل ================= */
A.parentGate = () => {
  const a = 6 + Math.floor(Math.random() * 4), b = 6 + Math.floor(Math.random() * 4);
  modal(`<div class="center"><h3>🔒 منطقة الأهل</h3><p class="muted">حل المسألة دي عشان ندخل:</p><div style="font-size:2em;font-weight:800">${AR(a)} × ${AR(b)} = ؟</div>
  <input id="pg" inputmode="numeric" style="text-align:center;font-size:1.4em" class="mt"><button class="btn mt" id="pgo">دخول</button></div>`);
  const i = $('#pg'); i.focus();
  const go = () => { const v = i.value.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)); if (+v === a * b) { closeModal(); parentArea(); } else { sfx('no'); i.value = ''; toast('الإجابة مش صح'); } };
  $('#pgo').onclick = go; i.onkeydown = e => { if (e.key === 'Enter') go(); };
};
function parentArea() {
  applyTheme(null); const S = DB.settings;
  setBack(() => { DB.profiles.length ? (P() ? home('me') : pickKid()) : welcome(); });
  const sw = (k, t, d) => `<div class="list-item"><div class="grow"><b>${t}</b>${d ? `<div class="muted" style="font-size:.8em">${d}</div>` : ''}</div><button class="switch ${S[k] ? 'on' : ''}" onclick="A.set('${k}')"></button></div>`;
  render(`<div class="top"><button class="iconbtn" onclick="goBack()">→</button><div class="grow title">🔒 منطقة الأهل</div></div><div class="pad">
  <h3>الأطفال</h3><div class="mt">${DB.profiles.map(p => `<div class="list-item">${avatarSVG(p.av, p.gender, 44)}<div class="grow"><b>${esc(p.name)}</b><div class="muted" style="font-size:.8em">${AR(ageOf(p.birth))} ${yrs(ageOf(p.birth))} · ${STAGES[stageOf(p)].name} · مستوى ${SKILL_NAMES[p.skill]} · ${AR(doneLessons(p))} درس · ${AR(memCount(p, false))} سورة</div></div><button class="btn small ghost" onclick="A.editKid('${p.id}')">✏️</button></div>`).join('')}</div>
  <button class="btn ghost mt" onclick="A.addKid()">➕ إضافة طفل</button>
  <h3 class="mt2">الإعدادات</h3>
  <div class="list-item"><div class="grow"><b>الشيخ القارئ</b></div><select id="rc" style="width:auto">${CONTENT.reciters.map(r => `<option value="${r.id}" ${S.reciter === r.id ? 'selected' : ''}>${r.name}</option>`).join('')}</select></div>
  ${sw('speak', 'قراءة القصص بالصوت للبراعم', 'نور بيقرأ القصة والأسئلة لأطفال ٤–٦ سنين')}
  ${sw('sfx', 'المؤثرات الصوتية')}
  ${sw('timer', 'العدّاد في دروس الأبطال', 'وقت محدد لكل سؤال لأطفال ١٠–١٢ سنة')}
  <h3 class="mt2">عن التطبيق</h3>
  <div class="note mt">📖 نص القرآن الكريم بالرسم العثماني (مصحف المدينة برواية حفص) من موسوعة القرآن الكريم QuranEnc، والتلاوة من شبكة islamic.network (EveryAyah) وبتحتاج إنترنت.<br>📝 القصص والأسئلة مكتوبة من القرآن والسنة الصحيحة بأسلوب مبسّط، ويُفضّل مراجعتها مع شيخ متخصص.<br>🔊 القراءة الآلية بتقرأ القصص بس، أما القرآن فدايمًا بصوت القارئ.</div>
  <div class="card mt"><b>🌍 الأونلاين والأصحاب</b><p class="muted" style="margin:4px 0 0;font-size:.9em">المرحلة الجاية: ربط التطبيق بسيرفر (Firebase) عشان الأطفال يضيفوا أصحابهم من موبايلات تانية ويتنافسوا. لحد دلوقتي كل البيانات محفوظة على الموبايل ده بس.</p></div>
  <div class="center muted mt2" style="font-size:.8em">رحلة نور · النسخة ١.٠</div></div>`);
  $('#rc').onchange = e => { S.reciter = e.target.value; save(); toast('تمام ✅'); playOne(1, 1); };
}
A.set = k => { DB.settings[k] = !DB.settings[k]; save(); parentArea(); };
A.editKid = id => {
  const p = DB.profiles.find(x => x.id === id);
  modal(`<h3>✏️ ${esc(p.name)}</h3><label class="muted">الاسم</label><input id="en" value="${esc(p.name)}" maxlength="20"><label class="muted mt" style="display:block">تاريخ الميلاد</label><input id="eb" type="date" value="${p.birth}" style="direction:ltr">
  <div class="tiles mt"><button class="tile ${p.gender === 'b' ? 'sel' : ''}" id="egb">ولد</button><button class="tile ${p.gender === 'g' ? 'sel' : ''}" id="egg">بنت</button></div>
  <button class="btn mt" id="es">حفظ</button><button class="btn ghost mt" id="ep">🔁 إعادة لعبة تحديد المستوى</button><button class="btn ghost mt" id="ed" style="color:var(--bad)">🗑️ مسح الطفل</button>`);
  let g = p.gender; $('#egb').onclick = () => { g = 'b'; $('#egb').classList.add('sel'); $('#egg').classList.remove('sel'); }; $('#egg').onclick = () => { g = 'g'; $('#egg').classList.add('sel'); $('#egb').classList.remove('sel'); };
  $('#es').onclick = () => { const n = $('#en').value.trim(), b = $('#eb').value; if (!n || !b) { toast('كمّل البيانات'); return; } p.name = n; p.birth = b; p.gender = g; save(); closeModal(); parentArea(); toast('اتحفظ ✅'); };
  $('#ep').onclick = () => { p.placed = false; DB.active = p.id; save(); closeModal(); placementIntro(); };
  $('#ed').onclick = () => { closeModal(); confirmBox(`متأكد إنك عايز تمسح ${p.name} وكل تقدّمه؟`, () => { DB.profiles = DB.profiles.filter(x => x.id !== id); if (DB.active === id) DB.active = DB.profiles[0] ? DB.profiles[0].id : null; save(); DB.profiles.length ? parentArea() : welcome(); }, 'امسح', 'لأ'); };
};

window.addEventListener('load', boot);
