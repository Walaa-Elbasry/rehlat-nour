'use strict';
const A = window.A = {};
const yrs = a => (a >= 3 && a <= 10) ? 'سنين' : 'سنة';
const G = (p, b, g) => (p && p.gender === 'g') ? g : b;
const APP_NAME = 'نور الحياة';

/* ================= البداية ================= */
function boot() {
  load();
  const p = P();
  applyTheme(p);
  syncReminders();
  if (!DB.profiles.length) return welcome();
  if (!p) return pickKid();
  if (!p.placed) return placementIntro();
  home('map');
}
function welcome() {
  applyTheme(null); setBack(null);
  render(`<div class="hero">${nour('happy', 150)}<div class="logo">${APP_NAME}</div>
  <div class="say" style="max-width:360px">السلام عليكم! 👋 أنا «نور»، وهكون معاكم في رحلة نتعرّف فيها على الأنبياء والصحابة، ونتعلّم ديننا ونحفظ القرآن… وكمان نتحدّى بعض! 🏆</div>
  <button class="btn" style="max-width:360px" onclick="A.addKid()">يلا نبدأ الرحلة ✨</button></div>`);
}
function pickKid() {
  applyTheme(null); setBack(null); QA.stop(); Voice.stop();
  render(`<div class="pad"><div class="nourrow mt">${nour('happy', 70)}<div class="say grow">مين هيلعب دلوقتي؟ 😊</div></div>
  <div class="kids mt2">${DB.profiles.map(p => `<button class="card kid" onclick="A.useKid('${p.id}')">${avatarSVG(p.av, p.gender, 84)}<b>${esc(p.name)}</b><small>${STAGES[stageOf(p)].icon} ${STAGES[stageOf(p)].name} · ⭐ ${AR(p.xp)}</small></button>`).join('')}
  <button class="card kid" onclick="A.addKid()"><span style="font-size:58px;line-height:84px">➕</span><b>طفل جديد</b><small>أخ أو أخت</small></button></div>
  <button class="btn ghost mt2" onclick="A.parentGate()">🔒 منطقة الأهل</button></div>`);
}
A.useKid = id => { DB.active = id; save(); boot(); };

/* ================= إضافة طفل (٦ خطوات) ================= */
let OB = null;
A.addKid = () => { OB = { name: '', gender: null, d: '', m: '', y: '', dialect: 'eg', av: { skin: 0, style: 0, color: 0 }, rem: '17:00' }; obName(); };
function obAge() { if (!(OB.d && OB.m && OB.y)) return null; return ageOf(`${OB.y}-${String(OB.m).padStart(2, '0')}-${String(OB.d).padStart(2, '0')}`); }
function obFrame(n, title, inner, back) {
  setBack(back);
  render(`<div class="top"><button class="iconbtn" onclick="goBack()">→</button><div class="prog"><i style="width:${n / 6 * 100}%"></i></div></div>
  <div class="pad"><div class="nourrow">${nour('calm', 64)}<div class="say grow">${title}</div></div><div class="mt2">${inner}</div></div>`);
}
function obName() {
  obFrame(1, 'إيه اسم البطل أو البطلة؟ ✍️', `<input id="nm" maxlength="20" placeholder="الاسم" value="${esc(OB.name)}"><button class="btn mt2" id="go">التالي ←</button>`, () => DB.profiles.length ? pickKid() : welcome());
  const i = $('#nm'); i.focus();
  const go = () => { const v = i.value.trim(); if (!v) { toast('اكتبوا الاسم الأول 😊'); return; } OB.name = v; obGender(); };
  $('#go').onclick = go; i.onkeydown = e => { if (e.key === 'Enter') go(); };
}
function obGender() {
  obFrame(2, `أهلًا يا ${esc(OB.name)}! ولد ولا بنت؟`, `<div class="tiles">
   <button class="tile ${OB.gender === 'b' ? 'sel' : ''}" onclick="A.obG('b')">${avatarSVG({ skin: 0, style: 0, color: 0 }, 'b', 96)}ولد</button>
   <button class="tile ${OB.gender === 'g' ? 'sel' : ''}" onclick="A.obG('g')">${avatarSVG({ skin: 0, style: 0, color: 1 }, 'g', 96)}بنت</button></div>`, obName);
}
A.obG = g => { OB.gender = g; OB.av.color = g === 'g' ? 1 : 0; sfx('tap'); obBirth(); };
function obBirth() {
  const y0 = new Date().getFullYear(), yl = []; for (let y = y0 - 3; y >= y0 - 14; y--) yl.push(y);
  obFrame(3, `تاريخ ميلاد ${esc(OB.name)} إيه؟ 🎂<br><small class="muted">على حسبه بيتغيّر أسلوب التعليم والقصص والأسئلة</small>`, `
   <div class="row"><select id="bd"><option value="">اليوم</option>${Array.from({ length: 31 }, (_, i) => `<option ${+OB.d === i + 1 ? 'selected' : ''} value="${i + 1}">${AR(i + 1)}</option>`).join('')}</select>
   <select id="bm"><option value="">الشهر</option>${MONTHS.map((m, i) => `<option ${+OB.m === i + 1 ? 'selected' : ''} value="${i + 1}">${m}</option>`).join('')}</select>
   <select id="by"><option value="">السنة</option>${yl.map(y => `<option ${+OB.y === y ? 'selected' : ''} value="${y}">${AR(y)}</option>`).join('')}</select></div>
   <div id="agep" class="mt"></div><button class="btn mt2" id="go" disabled>التالي ←</button>`, obGender);
  const upd = () => {
    OB.d = $('#bd').value; OB.m = $('#bm').value; OB.y = $('#by').value;
    const a = obAge(); $('#go').disabled = a === null;
    if (a === null) { $('#agep').innerHTML = ''; return; }
    const st = STAGES[a <= 6 ? 1 : a <= 9 ? 2 : 3];
    $('#agep').innerHTML = `<div class="card"><div class="center"><b>${AR(Math.max(a, 0))} ${yrs(a)}</b> ← مرحلة <b>${st.icon} ${st.name}</b></div><div class="muted mt" style="font-size:.85em">أسلوب التعليم: ${st.style}</div>${a < 4 ? '<div class="muted" style="font-size:.85em">التطبيق معمول من ٤ لـ ١٢ سنة، وهنبدأ بأسهل مرحلة 🌱</div>' : ''}</div>`;
  };
  ['#bd', '#bm', '#by'].forEach(s => $(s).onchange = upd); upd();
  $('#go').onclick = () => obDialect();
}
function obDialect() {
  const a = obAge(), note = a >= 10 ? `<div class="note mt">💡 ${esc(OB.name)} عنده ${AR(a)} ${yrs(a)}، فالقصص هتبقى بالفصحى البسيطة. اللهجة بتفرق من ٤ لـ ٩ سنين، ولو كبر هتتغيّر لوحدها.</div>` : '';
  obFrame(4, 'نور يتكلم بأنهي لهجة؟ 🗣️<br><small class="muted">القصص والأسئلة وصوت نور هيبقوا باللهجة دي (من ٤ لـ ٩ سنين)</small>',
    `<div class="opts">${Object.keys(DIALECTS).map(k => `<button class="opt ${OB.dialect === k ? 'ok' : ''}" onclick="A.obD('${k}')"><span class="em">${DIALECTS[k].flag}</span><span class="grow"><b>${DIALECTS[k].name}</b><br><small class="muted">${esc(DIALECTS[k].PH.story[0][0])}</small></span><span class="play" data-hear="${k}">🔊</span></button>`).join('')}</div>${note}
    <button class="btn mt2" onclick="obAvatar()">التالي ←</button>`, obBirth);
  APP().querySelectorAll('[data-hear]').forEach(b => b.onclick = e => { e.stopPropagation(); const k = b.dataset.hear; Voice.say([DIALECTS[k].PH.story[0][0]], k); });
}
A.obD = k => { OB.dialect = k; sfx('tap'); Voice.say([DIALECTS[k].PH.story[0][0]], k); obDialect(); };
function obAvatar() {
  const g = OB.gender, combos = [];
  for (let style = 0; style < 2; style++) for (let skin = 0; skin < 3; skin++) combos.push({ style, skin });
  obFrame(5, 'اختار شكلك في الرحلة 😎', `<div class="center">${avatarSVG(OB.av, g, 120)}</div>
   <div class="tiles three mt">${combos.map(c => `<button class="tile ${OB.av.style === c.style && OB.av.skin === c.skin ? 'sel' : ''}" onclick="A.obAv(${c.style},${c.skin})">${avatarSVG(Object.assign({}, OB.av, c), g, 64)}</button>`).join('')}</div>
   <div class="row mt" style="justify-content:center">${COLORS.map((c, i) => `<button onclick="A.obCol(${i})" style="width:38px;height:38px;border-radius:50%;background:${c};border:4px solid ${OB.av.color === i ? 'var(--ink)' : 'transparent'}"></button>`).join('')}</div>
   <button class="btn mt2" onclick="obReminder()">التالي ←</button>`, obDialect);
}
A.obAv = (style, skin) => { OB.av.style = style; OB.av.skin = skin; sfx('tap'); obAvatar(); };
A.obCol = i => { OB.av.color = i; sfx('tap'); obAvatar(); };
const REM_TIMES = [['16:00', 'بعد المدرسة'], ['17:30', 'العصرية'], ['19:00', 'بعد المغرب'], ['20:00', 'قبل النوم']];
function obReminder() {
  obFrame(6, `نفكّر ${esc(OB.name)} يراجع إمتى كل يوم؟ ⏰<br><small class="muted">هيوصله إشعار برسالة تشجيع على قد سنه</small>`,
    `<div class="tiles">${REM_TIMES.map(([t, n]) => `<button class="tile ${OB.rem === t ? 'sel' : ''}" onclick="A.obR('${t}')"><span class="em">⏰</span>${fmtTime(t)}<small class="muted">${n}</small></button>`).join('')}</div>
    <button class="opt mt ${OB.rem === '' ? 'ok' : ''}" onclick="A.obR('')">🔕 من غير تذكير</button>
    <button class="btn mt2" onclick="A.obDone()">يلا بينا! 🚀</button>`, obAvatar);
}
A.obR = t => { OB.rem = t; sfx('tap'); obReminder(); };
A.obDone = () => {
  const birth = `${OB.y}-${String(OB.m).padStart(2, '0')}-${String(OB.d).padStart(2, '0')}`;
  const p = newProfile({ name: OB.name, gender: OB.gender, birth, av: OB.av, dialect: OB.dialect, reminder: { on: !!OB.rem, time: OB.rem || '17:00' } });
  DB.profiles.push(p); DB.active = p.id; save(); if (OB.rem) askNotify(); OB = null; placementIntro();
};

/* ================= لعبة تحديد المستوى ================= */
function placementIntro() {
  const p = P(); applyTheme(p); setBack(() => pickKid());
  render(`<div class="hero">${nour('wow', 130)}<div class="say" style="max-width:360px">يا ${esc(p.name)} 👋 يلا نلعب لعبة صغيرة نعرف منها ${G(p, 'إنت', 'إنتي')} ${G(p, 'تعرف', 'تعرفي')} إيه.<br>دي مش امتحان، دي لعبة! 😊<br><small class="muted">ونتيجتها بتحدد شكل الرحلة: طول القصص، وصعوبة الأسئلة، والدروس اللي هتظهر.</small></div>
  <button class="btn" style="max-width:360px" onclick="A.placeRun()">يلا نلعب 🎮</button>
  <button class="btn ghost" style="max-width:360px" onclick="A.placeSkip()">نبدأ من الأول من غير لعبة</button></div>`);
}
A.placeSkip = () => placementCuriosity({ correct: 0, total: 1, skipped: true });
A.placeRun = () => {
  const p = P(), st = stageOf(p), plan = { 1: [1, 1, 1, 2, 2], 2: [1, 1, 2, 2, 3, 3], 3: [2, 2, 2, 3, 3, 3] }[st];
  const used = new Set(), qs = [], d = vd(p), ls = shuffle(allLessons().filter(x => !x.l.intro));
  plan.forEach(lvq => {
    for (const x of ls) {
      if (used.has(x.l.id)) continue;
      let q = null;
      if (st < 3) { const L = DIALECTS[d].L[x.l.id][st]; const c = L.q.filter(q => q[0] === lvq); if (c.length) q = prepDQ(pick(c), st, 2, d); }
      else { const c = x.l.qs.filter(q => q.d === lvq && !q.ord && !(q.d === 1 && q.q)); if (c.length) q = prepQ(pick(c)); }
      if (q) { used.add(x.l.id); qs.push(q); break; }
    }
  });
  quizRun({ qs, mode: 'place', xpPer: 0, onDone: S => placementCuriosity(S), onExit: () => placementIntro() });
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
  const st = ST(p), L = LEVEL_INFO[p.skill];
  setBack(null);
  render(`<div class="res">${nour('wow', 120)}<h2>${G(p, 'جاهز', 'جاهزة')} للرحلة يا ${esc(p.name)}! 🎉</h2>
  <div class="stats"><div class="stat"><b>${st.icon}</b><small>مرحلة ${st.name}</small></div><div class="stat"><b>${L.icon}</b><small>مستوى ${SKILL_NAMES[p.skill]}</small></div></div>
  <div class="card" style="text-align:right"><b>إزاي هتبقى رحلتك؟</b>
   <div class="list-item">🎂 <span class="grow" style="font-size:.9em">${st.style}</span></div>
   <div class="list-item">${L.icon} <span class="grow" style="font-size:.9em">${L.t}</span></div>
   ${un > 1 ? `<div class="list-item">🔓 <span class="grow" style="font-size:.9em">فتحنا أول ${AR(un)} دروس في كل عالم.</span></div>` : ''}
   <div class="list-item" style="border:0">📈 <span class="grow" style="font-size:.9em">ولما ${G(p, 'تجاوب', 'تجاوبي')} كويس، المستوى بيعلى لوحده.</span></div></div>
  <button class="btn" onclick="home('map')">يلا على الخريطة 🗺️</button></div>`);
};

/* ================= محرك الأسئلة ================= */
function quizRun(cfg) {
  const S = { i: 0, correct: 0, total: cfg.qs.length, wrong: [] };
  const exit = () => confirmBox('تخرج من هنا؟ التقدّم بتاع المرة دي هيضيع', () => { QA.stop(); Voice.stop(); cfg.onExit ? cfg.onExit() : home(); });
  const next = () => {
    if (S.i >= cfg.qs.length) { QA.stop(); Voice.stop(); return cfg.onDone(S); }
    const head = `<div class="qtop"><button class="iconbtn" onclick="goBack()">✕</button><div class="prog"><i style="width:${S.i / cfg.qs.length * 100}%"></i></div><span class="chip">${AR(S.i + 1)}/${AR(cfg.qs.length)}</span></div>`;
    askOne(cfg.qs[S.i], { header: head, timer: cfg.timer || 0, xp: cfg.xpPer, mode: cfg.mode, onAnswer: ok => { if (ok) S.correct++; else S.wrong.push(cfg.qs[S.i]); S.i++; next(); } });
    setBack(exit);
  };
  next();
}
function askOne(q, o) {
  const p = o.p || P(), st = stageOf(p);
  applyTheme(p); CUR.q = q;
  let locked = false, tmr = null; const t0 = Date.now();
  const isQ = q.kind === 'qnext' || q.kind === 'qcomplete' || q.kind === 'qorder';
  let qhtml, body = '';
  if (q.kind === 'qnext') qhtml = `<div class="muted" style="font-size:.85em">إيه الآية اللي بعد دي؟ <small>(سورة ${QURAN[q.s].n})</small></div><div class="quran">${esc(q.ayah)}</div>`;
  else if (q.kind === 'qcomplete') qhtml = `<div class="muted" style="font-size:.85em">كمّل الآية <small>(سورة ${QURAN[q.s].n})</small></div><div class="quran">${esc(q.head)} …</div>`;
  else if (q.kind === 'qorder') qhtml = `<div>رتّب الآيات بالترتيب الصحيح 🧩</div><div class="muted" style="font-size:.8em">سورة ${QURAN[q.s].n} — اضغط ▶️ عشان تسمع كل آية</div>`;
  else qhtml = esc(q.text);
  if (q.kind === 'mcq' || q.kind === 'qnext' || q.kind === 'qcomplete') {
    const pics = q.kind === 'mcq' && st === 1 && q.opts.every(x => x.e);
    body = `<div class="opts ${pics ? 'pics' : ''}" ${pics && q.opts.length === 2 ? 'style="grid-template-columns:1fr 1fr"' : ''}>${q.opts.map((x, i) => `<button class="opt" data-i="${i}">${x.e ? `<span class="em">${x.e}</span>` : ''}<span class="${isQ ? 'quran sm' : ''}">${esc(x.t)}</span></button>`).join('')}</div>`;
  } else if (q.kind === 'tf') {
    body = `<div class="tf"><button class="opt" data-v="1"><span class="em">✅</span>صح</button><button class="opt" data-v="0"><span class="em">❌</span>غلط</button></div>`;
  } else {
    q._ord = q._ord || shuffle(q.items.map((t, i) => ({ t, i })));
    body = `<div class="ordans" id="oa"></div><div class="opts" id="ol">${q._ord.map((x, k) => `<button class="ordchip" data-k="${k}"><span class="${isQ ? 'quran sm' : ''}">${esc(isQ ? x.t.t : x.t)}</span>${isQ ? `<span class="play" data-pl="${k}">▶️</span>` : ''}</button>`).join('')}</div>
    <div class="row mt"><button class="btn ghost small" id="oclr">مسح ↺</button><button class="btn grow" id="ochk" disabled>تأكيد ✔️</button></div>`;
  }
  const spk = q.kind === 'qorder' || q.kind === 'ord' ? '' : `<button class="iconbtn" id="spk">🔊</button>`;
  render(`${o.header || ''}${o.timer ? '<div class="timer"><i id="tbar"></i></div>' : ''}<div class="qbox"><div class="qtext"><div class="t">${qhtml}</div>${spk}</div>${body}</div>`);
  const speakQ = () => { if (q.kind === 'qnext' || q.kind === 'qcomplete') return playOne(q.s, q.a); Voice.say(q.vparts || [q.text], q.d || vd(p)); };
  if ($('#spk')) $('#spk').onclick = speakQ;
  if (st === 1 && DB.settings.speak && !isQ && o.mode !== 'speed' && q.kind !== 'ord') setTimeout(() => { if (!locked) speakQ(); }, 300);
  if (o.timer) {
    const dur = o.timer * 1000;
    tmr = setInterval(() => { const left = dur - (Date.now() - t0); const b = $('#tbar'); if (b) b.style.width = Math.max(0, left / dur * 100) + '%'; if (left <= 0) { clearInterval(tmr); finish(false, null, true); } }, 100);
  }
  function finish(ok, el, timeout) {
    if (locked) return; locked = true; clearInterval(tmr); Voice.stop();
    const tLeft = o.timer ? Math.max(0, o.timer - (Date.now() - t0) / 1000) : 0;
    sfx(ok ? 'ok' : 'no');
    if (ok && o.xp && el) xpFly(o.xp, el);
    if (o.mode === 'speed') { setTimeout(() => o.onAnswer(ok, tLeft), ok ? 250 : 550); return; }
    let right = '';
    if (!ok) {
      if (q.kind === 'tf') right = 'الإجابة الصحيحة: ' + (q.ans ? 'صح ✅' : 'غلط ❌');
      else if (q.kind === 'ord') right = 'الترتيب الصحيح: ' + q.items.map((t, i) => AR(i + 1) + '. ' + t).join(' ← ');
      else if (q.kind === 'qorder') right = 'اسمع المقطع تاني وهتحفظه 🎧';
      else if (!isQ) right = 'الإجابة الصحيحة: ' + q.opts.find(x => x.ok).t;
    }
    const msg = phSay(p, ok ? 'praise' : timeout ? 'timeout' : 'enc');
    const fb = document.createElement('div');
    fb.className = 'fb ' + (ok ? 'ok' : 'no');
    fb.innerHTML = `<div class="in"><h3>${nourSVG(ok ? 'wow' : 'hug', 34)} ${esc(msg)}</h3><p>${esc(right)}</p><button class="btn">تابع ←</button></div>`;
    document.body.appendChild(fb);
    fb.querySelector('.btn').onclick = () => { fb.remove(); Voice.stop(); o.onAnswer(ok, tLeft); };
  }
  CUR.cleanup = () => { clearInterval(tmr); document.querySelectorAll('.fb').forEach(x => x.remove()); };
  APP().querySelectorAll('.opt[data-i]').forEach(b => b.onclick = () => {
    if (locked) return; const x = q.opts[+b.dataset.i];
    APP().querySelectorAll('.opt[data-i]').forEach(e => { const y = q.opts[+e.dataset.i]; if (y.ok) e.classList.add('ok'); else if (e !== b) e.classList.add('dim'); });
    if (!x.ok) b.classList.add('no');
    finish(x.ok, b);
  });
  APP().querySelectorAll('.opt[data-v]').forEach(b => b.onclick = () => {
    if (locked) return; const ok = (b.dataset.v === '1') === q.ans;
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
    $('#ochk').onclick = () => finish(chosen.every((k, n) => q._ord[k].i === n), $('#ochk'));
  }
}
function navBar(tab) {
  const it = [['map', '🗺️', 'الرحلة'], ['chal', '⚔️', 'التحديات'], ['board', '🏆', 'الدوري'], ['me', '😊', 'أنا']];
  return `<nav class="nav"><div class="in">${it.map(([k, e, t]) => `<button class="${k === tab ? 'on' : ''}" onclick="home('${k}')"><span>${e}</span>${t}</button>`).join('')}</div></nav>`;
}
function simpleResult({ mood = 'wow', title, stats = [], note = '', buttons }) {
  render(`<div class="res">${nour(mood, 120)}<h2>${title}</h2><div class="stats">${stats.map(([b, s]) => `<div class="stat"><b>${b}</b><small>${s}</small></div>`).join('')}</div>${note}${buttons}</div>`);
}

/* ================= الشاشة الرئيسية ================= */
function home(tab) {
  const p = P(); if (!p) return pickKid();
  applyTheme(p); QA.stop(); Voice.stop();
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
  const tip = p.daily !== dkey() ? ph(p, 'daily') : ph(p, 'tips');
  const tipRow = `<div class="nourrow pad" style="padding-bottom:0">${nour('happy', 56)}<div class="say grow" style="font-size:.88em">${esc(tip)}</div></div>`;
  if (wid === 'quran') return tabs + quranHome(p);
  const w = WORLD(wid), items = worldItems(p, w), lessons = items.filter(x => x.type === 'lesson');
  const done = lessons.filter(x => lessonDone(p, x.l.id)).length;
  let path = '', curFound = false, k = 0;
  items.forEach((it, idx) => {
    const d = itemDone(p, it), un = itemUnlocked(p, w, items, idx);
    if (it.type === 'expert') {
      const s = d ? p.expert[it.key] : 0;
      path += node({ x: ZIG[k++ % 8], color: '#8B5CF6', icon: un ? '⚡' : '🔒', label: 'تحدي الخبير', stars: d ? '⭐'.repeat(s) + '☆'.repeat(3 - s) : '', lock: !un, cur: false, act: `A.openExpert('${w.id}','${it.key}')` });
      return;
    }
    const cur = !d && un && !curFound; if (cur) curFound = true;
    const s = d ? p.lessons[it.l.id].stars : 0;
    path += node({ x: ZIG[k++ % 8], color: it.l.intro ? '#F472B6' : w.color, icon: un ? it.l.icon : '🔒', label: it.l.title, stars: d ? '⭐'.repeat(s) + '☆'.repeat(3 - s) : (it.l.intro ? 'تمهيدي' : ''), lock: !un, cur, act: `A.openLesson('${w.id}',${it.i})` });
  });
  if (!curFound) path += `<div class="center mt2">${nour('wow', 80)}<div class="say" style="display:inline-block">${G(p, 'خلّصت', 'خلّصتي')} العالم ده كله! 🏆</div></div>`;
  return `${tabs}${wBanner(w, done, lessons.length)}<div class="center muted" style="font-size:.78em;margin-top:6px">${LEVEL_INFO[p.skill].icon} مسار ${SKILL_NAMES[p.skill]} · ${ST(p).icon} ${ST(p).name}</div>${tipRow}<div class="path">${path}</div>`;
}
function wBanner(w, done, total) { return `<div class="wbanner" style="background:linear-gradient(135deg,${w.color},color-mix(in srgb,${w.color} 60%,#000))"><span class="em">${w.icon}</span><div class="grow"><b>${w.title}</b><div style="font-size:.85em">${AR(done)} من ${AR(total)}</div><div class="bar"><i style="width:${total ? done / total * 100 : 0}%"></i></div></div></div>`; }
function node(n) { return `<div class="node ${n.lock ? 'lock' : ''} ${n.cur ? 'cur' : ''}" style="--nc:${n.color};transform:translateX(${n.x}px)">${n.cur ? '<span class="here">يلا! ✨</span>' : ''}<button class="dot" onclick="${n.act}">${n.icon}</button><div class="stars">${n.stars}</div><div class="lbl">${esc(n.label)}</div></div>`; }
A.world = wid => { const p = P(); p.lastWorld = wid; save(); sfx('tap'); home('map'); };

/* ================= الدرس: حكاية ← عبرة ← أسئلة ← نتيجة ================= */
let LS = null;
A.openLesson = (wid, i) => {
  const p = P(), w = WORLD(wid);
  if (!lessonUnlocked(p, w, i)) { toast('🔒 ' + G(p, 'خلّص', 'خلّصي') + ' الدرس اللي قبله الأول'); sfx('no'); return; }
  sfx('tap'); LS = { w, i, pack: lessonPack(p, w.lessons[i]), pqDone: false }; lessonStory(0);
};
function lessonStory(k) {
  const p = P(), { w, i, pack } = LS, l = w.lessons[i], sc = pack.scenes;
  if (k >= sc.length) return lessonMoral();
  const s = sc[k], last = k === sc.length - 1;
  render(`<div class="scene" style="--g1:${l.bg[0]};--g2:${l.bg[1]}"><div class="qtop"><button class="iconbtn" onclick="goBack()">✕</button><div class="grow title" style="color:#fff;text-shadow:0 2px 0 rgba(0,0,0,.25)">${esc(l.title)}</div><button class="iconbtn" id="spk">🔊</button></div>
  <div class="art"><span>${s.e}</span></div><div class="dots">${sc.map((_, j) => `<i class="${j === k ? 'on' : ''}"></i>`).join('')}</div>
  <div class="txt">${s.bonus ? '<div class="chip" style="margin-bottom:8px">💎 معلومة زيادة ليك</div><br>' : ''}${storyHTML(s.t)}</div>
  <div class="foot">${k > 0 ? '<button class="btn ghost" style="width:auto" id="prv">→</button>' : ''}<button class="btn" id="nx">${last ? 'العبرة 💡' : 'التالي ←'}</button></div></div>`);
  const say = () => Voice.say([s.t], pack.d);
  $('#spk').onclick = say;
  $('#nx').onclick = () => {
    sfx('tap');
    const pq = pack.pq;
    if (pq && !LS.pqDone && s.oi <= pq.at && (last || sc[k + 1].oi > pq.at)) return lessonPQ(k + 1);
    lessonStory(k + 1);
  };
  if (k > 0) $('#prv').onclick = () => lessonStory(k - 1);
  if (pack.st < 3 && DB.settings.speak) setTimeout(say, 350);
  setBack(() => confirmBox('تخرج من القصة؟', () => { Voice.stop(); home('map'); }));
}
/* سؤال «تفتكر حصل إيه؟» في نص الحكاية (٧–٩ سنين) */
function lessonPQ(nextK) {
  const p = P(), pq = LS.pack.pq, l = LS.w.lessons[LS.i];
  render(`<div class="scene" style="--g1:${l.bg[0]};--g2:${l.bg[1]}"><div class="qtop"><button class="iconbtn" onclick="goBack()">✕</button><div class="grow title" style="color:#fff">🤔</div><button class="iconbtn" id="spk">🔊</button></div>
  <div class="art">${nour('wow', 110)}</div><div class="txt"><b>${esc(pq.text)}</b><div class="opts mt">${pq.opts.map((o, i) => `<button class="opt" data-i="${i}">${esc(o.t)}</button>`).join('')}</div></div><div class="foot"></div></div>`);
  const say = () => Voice.say(pq.vparts, LS.pack.d);
  $('#spk').onclick = say; if (DB.settings.speak) setTimeout(say, 300);
  APP().querySelectorAll('.opt[data-i]').forEach(b => b.onclick = () => {
    if (LS.pqDone) return; LS.pqDone = true;
    const ok = pq.opts[+b.dataset.i].ok; b.classList.add(ok ? 'ok' : 'no'); if (!ok) APP().querySelector(`.opt[data-i="${pq.opts.findIndex(o => o.ok)}"]`).classList.add('ok');
    sfx(ok ? 'ok' : 'tap'); if (ok) { addXP(p, 5); xpFly(5, b); }
    const msg = phSay(p, ok ? 'pqok' : 'pqno');
    APP().querySelector('.foot').innerHTML = `<button class="btn" id="nx">${esc(msg)}</button>`;
    $('#nx').onclick = () => lessonStory(nextK);
  });
  setBack(() => lessonStory(nextK - 1));
}
function lessonMoral() {
  const p = P(), m = LS.pack.moral;
  render(`<div class="res">${nour('happy', 120)}<h2>العبرة 💡</h2><div class="say">${esc(m)}</div>
  <button class="btn" id="go">${esc(ph(p, 'quiz'))}</button><button class="btn ghost" id="bk">ارجع للقصة 📖</button></div>`);
  if (LS.pack.st < 3 && DB.settings.speak) setTimeout(() => Voice.say([m], LS.pack.d), 300);
  $('#go').onclick = () => lessonQuiz();
  $('#bk').onclick = () => { LS.pqDone = false; lessonStory(0); };
  setBack(() => lessonStory(LS.pack.scenes.length - 1));
}
function lessonQuiz() {
  const p = P(); LS.pack = Object.assign(lessonPack(p, LS.w.lessons[LS.i]), { scenes: LS.pack.scenes, pq: LS.pack.pq });
  quizRun({ qs: LS.pack.qs, timer: LS.pack.timer, xpPer: 10, mode: 'lesson', onDone: S => lessonResult(S), onExit: () => home('map') });
}
function lessonResult(S) {
  const p = P(), l = LS.w.lessons[LS.i], r = S.correct / S.total, pass = r >= .5;
  const stars = r >= .9 ? 3 : r >= .7 ? 2 : pass ? 1 : 0;
  const xp = S.correct * 10 + (r === 1 ? 20 : 0); let lvlUp = false, lvlDown = false;
  if (pass) { const L = p.lessons[l.id] = p.lessons[l.id] || { stars: 0, count: 0 }; L.stars = Math.max(L.stars, stars); L.count++; }
  if (r >= .85) { p.skillPts = (p.skillPts || 0) + 1; p.downPts = 0; if (p.skillPts >= 2 && p.skill < 3) { p.skill++; p.skillPts = 0; lvlUp = true; } }
  else if (r < .4) { p.downPts = (p.downPts || 0) + 1; p.skillPts = 0; if (p.downPts >= 2 && p.skill > 1) { p.skill--; p.downPts = 0; lvlDown = true; } }
  addXP(p, xp); const nb = checkBadges(p); save();
  setBack(() => home('map'));
  if (pass) { sfx('win'); confetti(stars * 25); }
  const title = phSay(p, pass ? 'done' : 'again');
  const L = p.lessons[l.id];
  render(`<div class="res">${nour(pass ? 'wow' : 'hug', 120)}
  <h2>${r === 1 ? 'ولا غلطة! 🏆' : esc(title)}</h2>
  <div class="bigstars">${[1, 2, 3].map(n => `<i class="${n <= stars ? '' : 'off'}" style="animation-delay:${n * .15}s">⭐</i>`).join('')}</div>
  <div class="stats"><div class="stat"><b>${AR(S.correct)}/${AR(S.total)}</b><small>إجابات صح</small></div><div class="stat"><b>+${AR(xp)}</b><small>نجوم</small></div><div class="stat"><b>🔥${AR(streakNow(p))}</b><small>أيام</small></div></div>
  ${lvlUp ? `<div class="note center">🚀 مستواك علي! من النهارده: ${LEVEL_INFO[p.skill].t}</div>` : ''}
  ${lvlDown ? `<div class="note center">😊 هنسهّلها شوية: ${LEVEL_INFO[p.skill].t}</div>` : ''}
  ${LS.pack.fact && !LS.pack.scenes.some(s => s.bonus) ? `<button class="btn ghost" id="fct">🔍 هل تعلم؟ ${L && L.fact ? '' : '(+٥ ⭐)'}</button>` : ''}
  ${pass ? '<button class="btn" id="cont">كمّل الرحلة ←</button>' : '<button class="btn" id="again">حاول تاني 🔁</button><button class="btn ghost" id="story">ارجع للقصة 📖</button>'}
  </div>`);
  if ($('#fct')) $('#fct').onclick = () => showFact(l, LS.pack);
  if ($('#cont')) $('#cont').onclick = () => home('map');
  if ($('#again')) $('#again').onclick = () => lessonQuiz();
  if ($('#story')) $('#story').onclick = () => { LS.pqDone = false; lessonStory(0); };
  announceBadges(nb);
}
function showFact(l, pack) {
  const p = P(); const L = p.lessons[l.id] = p.lessons[l.id] || { stars: 0, count: 0 };
  modal(`<div class="center">${nour('wow', 80)}<h3 class="mt">🔍 هل تعلم؟</h3><div class="say mt" style="text-align:right">${esc(pack.fact)}</div>
  <div class="row mt2"><button class="btn ghost small" id="fs">🔊</button><button class="btn grow" id="fo">${L.fact ? 'تمام 👍' : 'عرفت معلومة جديدة! +٥ ⭐'}</button></div></div>`);
  $('#fs').onclick = () => Voice.say([pack.fact], pack.d);
  if (pack.st < 3 && DB.settings.speak) setTimeout(() => Voice.say([pack.fact], pack.d), 300);
  $('#fo').onclick = () => { if (!L.fact) { L.fact = true; p.facts++; addXP(p, 5); const nb = checkBadges(p); save(); xpFly(5, $('#fo')); sfx('ok'); announceBadges(nb); const f = $('#fct'); if (f) f.textContent = '🔍 هل تعلم؟'; } closeModal(); };
}
/* تحدي الخبير: أصعب أسئلة من آخر ٣ دروس (للمتقدمين بس) */
A.openExpert = (wid, key) => {
  const p = P(), w = WORLD(wid), it = worldItems(p, w).find(x => x.key === key);
  if (!it || !it.after.every(l => lessonDone(p, l.id))) { toast('🔒 ' + G(p, 'خلّص', 'خلّصي') + ' الـ٣ دروس اللي قبله الأول'); sfx('no'); return; }
  const st = stageOf(p), qs = [];
  it.after.forEach(l => { const pk = lessonPack(Object.assign({}, p, { skill: 3 }), l); qs.push(...pk.qs.filter(q => q.kind !== 'ord').sort((a, b) => b.lv - a.lv).slice(0, 2)); });
  render(`<div class="res">${nour('wow', 120)}<h2>⚡ تحدي الخبير</h2><div class="say">أصعب أسئلة من آخر ٣ دروس${st > 1 ? '، وبوقت!' : '!'}<br>جاهز${G(p, '', 'ة')}؟</div><button class="btn" id="go">يلا! 🚀</button><button class="btn ghost" onclick="home('map')">بعدين</button></div>`);
  setBack(() => home('map'));
  $('#go').onclick = () => quizRun({ qs: shuffle(qs), timer: { 1: 0, 2: 25, 3: 15 }[st], xpPer: 10, mode: 'expert', onExit: () => home('map'), onDone: S => {
    const r = S.correct / S.total, stars = r >= .9 ? 3 : r >= .7 ? 2 : r >= .5 ? 1 : 0;
    if (stars) p.expert[key] = Math.max(p.expert[key] || 0, stars);
    const xp = S.correct * 5 + (stars ? 40 : 0); addXP(p, xp); const nb = checkBadges(p); save(); if (stars) { sfx('win'); confetti(80); }
    setBack(() => home('map'));
    simpleResult({ mood: stars ? 'wow' : 'hug', title: stars ? 'خبير حقيقي! 🧠' : esc(phSay(p, 'again')), stats: [[AR(S.correct) + '/' + AR(S.total), 'صح'], ['+' + AR(xp), 'نجوم'], ['⭐'.repeat(stars) || '—', 'نجوم التحدي']], buttons: `<button class="btn" onclick="home('map')">الخريطة 🗺️</button>${stars < 3 ? `<button class="btn ghost" onclick="A.openExpert('${wid}','${key}')">حاول تاني 🔁</button>` : ''}` });
    announceBadges(nb);
  } });
};

/* ================= القرآن: مكتبة السور + خطة الحفظ الذكية ================= */
function quranHome(p) {
  let h = wBanner(QWORLD, memCount(p, false), CONTENT.quranOrder.length);
  const pl = p.plan;
  if (pl && QURAN[pl.s]) {
    const done = pl.i >= pl.steps.length, today = pl.last === dkey();
    h += `<div class="card mt" style="margin:14px"><div class="row"><span style="font-size:2em">📅</span><div class="grow"><b>خطتي: سورة ${QURAN[pl.s].n}</b><div class="muted" style="font-size:.85em">${rangeTxt(pl.from, pl.to)} · اليوم ${AR(Math.min(pl.i + 1, pl.steps.length))} من ${AR(pl.steps.length)}</div></div></div>
    <div class="prog mt"><i style="width:${pl.i / pl.steps.length * 100}%"></i></div>
    ${done ? '<button class="btn mt" onclick="A.library()">🎉 خلّصت الخطة! اختار سورة جديدة</button>' : today ? `<div class="note mt">✅ ${G(p, 'خلّصت', 'خلّصتي')} ورد النهارده. نكمّل بكرة إن شاء الله!</div><button class="btn ghost mt" onclick="A.planToday(true)">عايز${G(p, '', 'ة')} ${G(p, 'أكمّل', 'أكمّل')} النهارده؟</button>` : '<button class="btn mt" onclick="A.planToday()">▶️ ورد النهارده</button>'}</div>`;
  } else {
    h += `<div class="nourrow pad">${nour('happy', 56)}<div class="say grow" style="font-size:.9em">${G(p, 'اختار', 'اختاري')} السورة اللي ${G(p, 'عايز', 'عايزة')} ${G(p, 'تحفظها', 'تحفظيها')}، وأنا أعملّك خطة كل يوم على قد سنك 📅</div></div>`;
  }
  h += `<div class="pad" style="padding-top:0"><button class="btn" onclick="A.library()">📚 مكتبة السور</button>`;
  const mem = CONTENT.quranOrder.filter(s => surahDone(p, s));
  if (mem.length) h += `<h3 class="mt2">⭐ سوري المحفوظة (${AR(mem.length)})</h3><div class="row wrap mt">${mem.map(s => `<button class="chip" onclick="surahView(${s})">${QURAN[s].n}</button>`).join('')}</div>`;
  return h + '</div>';
}
A.library = () => {
  const p = P(); QA.stop(); setBack(() => home('map'));
  const est = s => { const n = makePlan(p, s, 1, QURAN[s].a.length, 'normal').steps.length; return n <= 1 ? 'يوم واحد' : '≈ ' + AR(n) + ' ' + (n <= 10 ? 'أيام' : 'يوم'); };
  render(`<div class="top"><button class="iconbtn" onclick="goBack()">→</button><div class="grow title">📚 مكتبة السور</div></div><div class="pad">
  <div class="note">كل السور مفتوحة 🔓 ${G(p, 'اختار', 'اختاري')} أي سورة، والمدة المكتوبة محسوبة على قد سنك ومستواك.</div>
  ${CONTENT.quranLib.map(g => `<h3 class="mt2">${g.icon} ${g.title}</h3><div class="mt">${g.list.map(s => {
    const q = p.quran[s] || {}, inPlan = p.plan && p.plan.s === s;
    const tag = q.done ? '<span class="chip" style="border-color:var(--ok)">⭐ محفوظة</span>' : q.prior ? '<span class="chip">🌟 من قبل</span>' : inPlan ? '<span class="chip" style="border-color:var(--pri)">📅 في خطتي</span>' : `<small class="muted">${est(s)}</small>`;
    return `<button class="seg" style="width:100%;text-align:right" onclick="surahView(${s})"><span class="n" style="font-size:.8em">${AR(QURAN[s].a.length)}</span><div class="grow"><b>سورة ${QURAN[s].n}</b></div>${tag}</button>`;
  }).join('')}</div>`).join('')}</div>`);
};
function segsOf(s, p) {
  const n = QURAN[s].a.length, c = ST(p).chunk;
  if (n <= c + 2) return [[1, n]];
  const r = []; for (let i = 1; i <= n; i += c) r.push([i, Math.min(n, i + c - 1)]);
  const last = r[r.length - 1]; if (r.length > 1 && last[1] - last[0] + 1 <= 2) { r.pop(); r[r.length - 1][1] = n; }
  return r;
}
A.openSurah = s => surahView(s);
function surahView(s) {
  const p = P(), Q = QURAN[s], segs = segsOf(s, p), q = p.quran[s] || { segs: [] }, pl = p.plan;
  QA.stop(); setBack(() => A.library());
  const status = q.done ? '<span class="chip" style="border-color:var(--ok)">⭐ محفوظة</span>' : q.prior ? '<span class="chip">🌟 محفوظة من قبل</span>' : '';
  const planBox = pl && pl.s === s ? `<div class="note mt">📅 دي سورة خطتك: اليوم ${AR(Math.min(pl.i + 1, pl.steps.length))} من ${AR(pl.steps.length)}</div><button class="btn mt" onclick="A.planToday()">▶️ ورد النهارده</button>` : `<button class="btn mt" onclick="A.planSetup(${s})">📅 اعمل خطة حفظ للسورة دي</button>`;
  render(`<div class="top"><button class="iconbtn" onclick="goBack()">→</button><div class="grow title">سورة ${Q.n}</div>${status}</div>
  <div class="pad"><div class="card center"><div class="quran" style="font-size:1.4em">سُورَةُ ${Q.n}</div><div class="muted">${AR(Q.a.length)} ${Q.a.length > 10 ? 'آية' : 'آيات'}</div>
  ${planBox}<button class="btn ghost mt" onclick="A.listen(${s},-1)">🎧 اسمع السورة كلها</button></div>
  <h3 class="mt2">تدريب حر على المقاطع</h3><div class="mt">${segs.map((g, i) => `<div class="seg ${q.segs && q.segs[i] ? 'done' : ''}"><span class="n">${q.segs && q.segs[i] ? '✓' : AR(i + 1)}</span><div class="grow"><b>${rangeTxt(g[0], g[1])}</b></div><button class="btn small ghost" onclick="A.listen(${s},${i})">🎧</button><button class="btn small" onclick="A.test(${s},${i})">🎯</button></div>`).join('')}</div>
  <div class="note mt">🎧 = ${esc(ph(p, 'listen'))} · 🎯 = اختبار الحفظ</div></div>`);
}
function ayahsHTML(s, from, to, hide, withBasm) {
  const Q = QURAN[s]; let h = '';
  if (withBasm) h += `<div class="ay quran" data-k="b">${esc(QURAN[1].a[0])}</div>`;
  for (let a = from; a <= to; a++) h += `<div class="ay quran sm ${hide ? 'hide' : ''}" data-k="${a}">${Q.a[a - 1].split(' ').map(w => `<span class="w">${esc(w)}</span>`).join(' ')} <span class="aynum">﴿${AR(a)}﴾</span></div>`;
  return h;
}
/* شاشة الاستماع والترديد (مستخدمة في التدريب الحر وفي ورد الخطة) */
function listenRange(s, from, to, o) {
  const p = P(), basm = from === 1 && s !== 1 && s !== 9;
  let rep = o.rep || DB.settings.repeat, hide = false;
  QA.stop(); setBack(() => { QA.stop(); o.back(); });
  render(`<div class="top"><button class="iconbtn" onclick="goBack()">→</button><div class="grow title">${esc(o.title)}</div></div>
  <div class="pad">${o.intro || ''}<div class="player"><button class="play" id="pl">▶️</button></div>
  <div class="seg-ctl"><span class="muted" style="font-size:.85em">تكرار كل آية:</span>${[1, 3, 5].map(r => `<button class="pill ${rep === r ? 'on' : ''}" data-r="${r}">${AR(r)}×</button>`).join('')}<button class="pill" id="hd">🙈 خبّي الآيات</button></div>
  <div class="ayahs mt" id="ays">${ayahsHTML(s, from, to, false, basm)}</div>
  <div class="note mt">💡 ${esc(ph(p, 'listen'))}. ولما ${G(p, 'تحس', 'تحسي')} إنك ${G(p, 'حفظتها', 'حفظتيها')}، خبّي الآيات وسمّع لنفسك.</div>
  ${o.onTest ? `<button class="btn mt2" id="tst">🎯 ${esc(o.testLabel || 'اختبرني')}</button>` : ''}</div>`);
  const btn = $('#pl');
  const hl = k => { APP().querySelectorAll('.ay').forEach(e => e.classList.toggle('on', e.dataset.k === String(k))); const e = APP().querySelector(`.ay[data-k="${k}"]`); if (e) e.scrollIntoView({ block: 'center', behavior: 'smooth' }); };
  btn.onclick = () => {
    if (QA.playing) { QA.stop(); btn.textContent = '▶️'; return; }
    const list = []; if (basm) list.push({ s: 1, a: 1, b: true }); for (let a = from; a <= to; a++) list.push({ s, a });
    btn.textContent = '⏸️';
    QA.play(list, rep, (i, it) => hl(it.b ? 'b' : it.a), () => { btn.textContent = '▶️'; hl(-1); });
  };
  APP().querySelectorAll('.pill[data-r]').forEach(b => b.onclick = () => { rep = +b.dataset.r; DB.settings.repeat = rep; save(); QA.rep = rep; APP().querySelectorAll('.pill[data-r]').forEach(x => x.classList.toggle('on', x === b)); });
  $('#hd').onclick = () => { hide = !hide; $('#hd').classList.toggle('on', hide); APP().querySelectorAll('.ay[data-k]:not([data-k="b"])').forEach(e => e.classList.toggle('hide', hide)); };
  if (o.onTest) $('#tst').onclick = () => { QA.stop(); o.onTest(); };
}
/* اختبار الحفظ لمدى من الآيات، والصغيرين بيسمّعوا لبابا أو ماما في الآخر */
function testRange(s, from, to, o) {
  const p = P(), st = stageOf(p), qs = quranQs(s, from, to, st);
  QA.stop();
  const pass = () => st === 1 ? selfCheck(s, from, to, o) : o.onPass();
  if (!qs.length) return selfCheck(s, from, to, o);
  quizRun({ qs, xpPer: 10, mode: 'quran', onExit: o.back, onDone: S => { addXP(P(), S.correct * 5); save(); (S.correct / S.total >= (o.need || .7)) ? pass() : qFailed(s, from, to, o); } });
}
function selfCheck(s, from, to, o) {
  const p = P(); setBack(o.back);
  render(`<div class="pad">${nour('happy', 90)}<div class="say mt">${G(p, 'سمّع', 'سمّعي')} الآيات دي لبابا أو ماما من غير ما ${G(p, 'تبص', 'تبصي')} 🎤</div>
  <div class="ayahs mt">${ayahsHTML(s, from, to, true, false)}</div>
  <button class="btn mt2" id="ok">✅ سمّعتها صح</button><button class="btn ghost mt" id="no">🎧 لسه، هسمع تاني</button></div>`);
  $('#ok').onclick = () => o.onPass();
  $('#no').onclick = () => o.relisten();
}
function qFailed(s, from, to, o) {
  const p = P(); setBack(o.back);
  render(`<div class="res">${nour('hug', 110)}<h2>${esc(phSay(p, 'enc'))}</h2><div class="say">${G(p, 'اسمع', 'اسمعي')} الآيات كام مرة كمان ${G(p, 'وردّد', 'ورددي')} مع الشيخ، وبعدين ${G(p, 'جرّب', 'جرّبي')} تاني.</div>
  <button class="btn" id="l">🎧 اسمع تاني</button><button class="btn ghost" id="t">🎯 جرّب تاني</button></div>`);
  $('#l').onclick = () => o.relisten(); $('#t').onclick = () => testRange(s, from, to, o);
}
/* التدريب الحر على المقاطع */
A.listen = (s, si) => {
  const p = P(), n = QURAN[s].a.length, [from, to] = si < 0 ? [1, n] : segsOf(s, p)[si];
  listenRange(s, from, to, { title: `سورة ${QURAN[s].n}${si >= 0 ? ' · المقطع ' + AR(si + 1) : ''}`, rep: si < 0 ? 1 : DB.settings.repeat, back: () => surahView(s), onTest: si >= 0 ? () => A.test(s, si) : null });
};
A.test = (s, si) => {
  const p = P(), seg = segsOf(s, p)[si];
  testRange(s, seg[0], seg[1], { back: () => surahView(s), relisten: () => A.listen(s, si), onPass: () => segPassed(s, si) });
};
function segPassed(s, si) {
  const p = P(), segs = segsOf(s, p), q = p.quran[s] = p.quran[s] || { segs: [] };
  q.segs = q.segs || []; q.segs[si] = true; sfx('ok');
  const all = segs.every((_, i) => q.segs[i]);
  let xp = 10; if (all && !q.done) { q.done = true; xp += Math.min(80, 20 + QURAN[s].a.length * 2); }
  addXP(p, xp); const nb = checkBadges(p); save();
  setBack(() => surahView(s)); if (all) { sfx('win'); confetti(90); }
  simpleResult({ title: all ? `ما شاء الله! ${G(p, 'حفظت', 'حفظتي')} سورة ${QURAN[s].n} 🎉` : `${G(p, 'حفظت', 'حفظتي')} المقطع ${AR(si + 1)} 👏`, stats: [['+' + AR(xp), 'نجوم'], [AR(segs.filter((_, i) => q.segs[i]).length) + '/' + AR(segs.length), 'مقاطع']],
    buttons: (!all ? `<button class="btn" onclick="A.listen(${s},${si + 1})">المقطع اللي بعده ←</button>` : '') + `<button class="btn ghost" onclick="surahView(${s})">رجوع للسورة</button>` });
  announceBadges(nb);
}
/* ---- خطة الحفظ ---- */
let PS = null;
A.planSetup = s => { const p = P(); PS = { s, pace: p.skill === 1 ? 'slow' : 'normal', range: 'all' }; planSetupView(); };
function planRange() { const n = QURAN[PS.s].a.length; return PS.range === 'first10' ? [1, Math.min(10, n)] : PS.range === 'last10' ? [Math.max(1, n - 9), n] : [1, n]; }
function planSetupView() {
  const p = P(), s = PS.s, n = QURAN[s].a.length, [from, to] = planRange(), pl = makePlan(p, s, from, to, PS.pace), st = ST(p);
  const per = Math.round((to - from + 1) / pl.portions.length * 10) / 10, revs = pl.steps.filter(x => x.t === 'rev').length;
  const endD = dayAfter(pl.steps.length - 1);
  const label = st => st.t === 'new' ? `📖 ${rangeTxt(pl.portions[st.k][0], pl.portions[st.k][1])}` : st.t === 'rev' ? '🔁 مراجعة اللي فات' : '🏁 التحدي الأخير: السورة كلها';
  setBack(() => surahView(s));
  render(`<div class="top"><button class="iconbtn" onclick="goBack()">→</button><div class="grow title">📅 خطة حفظ سورة ${QURAN[s].n}</div></div><div class="pad">
  <div class="nourrow">${nour('wow', 64)}<div class="say grow" style="font-size:.9em">عملتلك خطة على قد سنك (${st.icon} ${st.name}) ومستواك (${SKILL_NAMES[p.skill]}). ${G(p, 'تقدر', 'تقدري')} ${G(p, 'تغيّر', 'تغيّري')} السرعة 👇</div></div>
  ${n > 30 ? `<h3 class="mt2">هتحفظ إيه؟</h3><div class="row wrap mt">${[['all', 'السورة كلها'], ['first10', 'أول ١٠ آيات'], ['last10', 'آخر ١٠ آيات']].map(([k, t]) => `<button class="pill ${PS.range === k ? 'on' : ''}" onclick="A.psR('${k}')">${t}</button>`).join('')}</div>${s === 18 ? '<div class="muted mt" style="font-size:.8em">🌟 حفظ أول ١٠ آيات من سورة الكهف ليه فضل كبير في السنة.</div>' : ''}` : ''}
  <h3 class="mt2">السرعة</h3><div class="row mt">${Object.keys(PACE).map(k => `<button class="pill ${PS.pace === k ? 'on' : ''}" onclick="A.psP('${k}')">${PACE[k].icon} ${PACE[k].n}</button>`).join('')}</div>
  <div class="stats mt2"><div class="stat"><b>${AR(per)}</b><small>آية كل يوم تقريبًا</small></div><div class="stat"><b>${AR(pl.steps.length)}</b><small>يوم</small></div><div class="stat"><b>${AR(revs)}</b><small>يوم مراجعة</small></div></div>
  <div class="note mt">🏁 لو ${G(p, 'مشيت', 'مشيتي')} كل يوم هتخلص يوم <b>${fmtDate(endD)}</b> إن شاء الله.</div>
  <h3 class="mt2">الأيام</h3><div class="mt">${pl.steps.slice(0, 8).map((x, i) => `<div class="list-item"><span class="chip">${AR(i + 1)}</span><span class="grow" style="font-size:.9em">${label(x)}</span></div>`).join('')}${pl.steps.length > 8 ? `<div class="muted center mt">… و${AR(pl.steps.length - 8)} يوم كمان</div>` : ''}</div>
  <button class="btn mt2" onclick="A.planStart()">ابدأ الخطة ✨</button></div>`);
}
A.psR = k => { PS.range = k; planSetupView(); };
A.psP = k => { PS.pace = k; planSetupView(); };
A.planStart = () => {
  const p = P(), [from, to] = planRange();
  const go = () => { p.plan = makePlan(p, PS.s, from, to, PS.pace); save(); sfx('win'); confetti(40); A.planToday(); };
  if (p.plan && p.plan.s !== PS.s && p.plan.i < p.plan.steps.length) confirmBox(`عندك خطة لسورة ${QURAN[p.plan.s].n}. نبدّلها بالخطة الجديدة؟`, go, 'أيوه بدّل', 'لأ');
  else go();
};
A.planToday = force => {
  const p = P(), pl = p.plan; if (!pl) return A.library();
  if (pl.i >= pl.steps.length) return home('map');
  if (pl.last === dkey() && !force) return home('map');
  const st = pl.steps[pl.i], s = pl.s, dayN = AR(pl.i + 1);
  let f, t, title, intro;
  if (st.t === 'new') { [f, t] = pl.portions[st.k]; title = `اليوم ${dayN}: ورد جديد`; intro = `<div class="note">📖 ورد النهارده: سورة ${QURAN[s].n} — ${rangeTxt(f, t)}</div>`; }
  else if (st.t === 'rev') { f = pl.from; t = pl.portions[st.k][1]; title = `اليوم ${dayN}: يوم مراجعة 🔁`; intro = `<div class="note">🔁 النهارده ما فيش حفظ جديد، هنراجع اللي ${G(p, 'حفظته', 'حفظتيه')}: ${rangeTxt(f, t)}</div>`; }
  else { f = pl.from; t = pl.to; title = `اليوم ${dayN}: التحدي الأخير 🏁`; intro = `<div class="note">🏁 هنختبر ${rangeTxt(f, t)} كلها، ولو عدّيت ${G(p, 'تبقى', 'تبقي')} ${G(p, 'حفظت', 'حفظتي')} الجزء ده من السورة!</div>`; }
  const o = { title, intro, rep: st.t === 'new' ? ST(p).rep : 1, testLabel: st.t === 'new' ? ph(p, 'quiz') : 'يلا نختبر', back: () => home('map') };
  o.onTest = () => testRange(s, f, t, { need: st.t === 'rev' ? .6 : .7, back: () => home('map'), relisten: () => A.planToday(true), onPass: () => planStepDone() });
  listenRange(s, f, t, o);
};
function planStepDone() {
  const p = P(), pl = p.plan, st = pl.steps[pl.i];
  pl.i++; pl.last = dkey(); p.planDays = (p.planDays || 0) + 1;
  let xp = 15, fin = pl.i >= pl.steps.length;
  if (fin || (pl.steps.length === 1)) {
    xp += 40; const q = p.quran[pl.s] = p.quran[pl.s] || { segs: [] };
    if (pl.from === 1 && pl.to === QURAN[pl.s].a.length) q.done = true; else q.part = [pl.from, pl.to];
  }
  addXP(p, xp); const nb = checkBadges(p); save(); sfx('win'); confetti(fin ? 100 : 40);
  setBack(() => home('map'));
  const nx = !fin ? pl.steps[pl.i] : null;
  const nxt = nx ? (nx.t === 'new' ? rangeTxt(pl.portions[nx.k][0], pl.portions[nx.k][1]) : nx.t === 'rev' ? 'يوم مراجعة 🔁' : 'التحدي الأخير 🏁') : '';
  simpleResult({ title: fin ? `ما شاء الله! ${G(p, 'خلّصت', 'خلّصتي')} خطة سورة ${QURAN[pl.s].n} 🎉` : esc(phSay(p, 'wird')), stats: [['+' + AR(xp), 'نجوم'], [AR(pl.i) + '/' + AR(pl.steps.length), 'أيام الخطة'], ['🔥' + AR(streakNow(p)), 'أيام']],
    note: nx ? `<div class="note">📅 بكرة: ${nxt}</div>` : `<div class="note">💡 ${G(p, 'راجع', 'راجعي')} السورة كل كام يوم عشان ما ${G(p, 'تنساهاش', 'تنسيهاش')}، وفيه «مراجعة الحفظ» في التحديات.</div>`,
    buttons: `<button class="btn" onclick="home('map')">تمام 👍</button>${fin ? '<button class="btn ghost" onclick="A.library()">📚 سورة جديدة</button>' : ''}` });
  announceBadges(nb);
}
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

/* ================= التحديات ================= */
function chalView(p) {
  const st = ST(p), mem = CONTENT.quranOrder.filter(s => surahDone(p, s));
  const card = (bg, em, t, d, tag, act) => `<button class="chal" style="background:${bg}" onclick="${act}"><span class="em">${em}</span><div><h3>${t}</h3><p>${d}</p></div><span class="tag">${tag}</span></button>`;
  return `<div class="pad"><div class="nourrow">${nour('wow', 64)}<div class="say grow">${G(p, 'جاهز', 'جاهزة')} للتحدي؟ ⚔️</div></div><div class="mt2">
  ${card('linear-gradient(135deg,#F97316,#EA580C)', '📅', 'التحدي اليومي', 'أسئلة جديدة كل يوم من اللي ' + G(p, 'اتعلّمته', 'اتعلّمتيه'), p.daily === dkey() ? '✅ خلص' : '+٣٠ ⭐', 'A.daily()')}
  ${card('linear-gradient(135deg,#8B5CF6,#6D28D9)', '⚡', 'مسابقة السرعة', AR(st.speed) + ' ثانية… جاوب على أكبر عدد!', 'أحسن: ' + AR(p.speedBest), 'A.speed()')}
  ${card('linear-gradient(135deg,#10B981,#047857)', '👫', 'تحدي الإخوات', 'من ٢ لـ ٤ لاعبين على نفس الموبايل، وكل واحد أسئلته على قد سنّه ولهجته', '⚔️', 'A.sib()')}
  ${mem.length ? card('linear-gradient(135deg,#0EA5E9,#0369A1)', '📖', 'مراجعة الحفظ', 'أسئلة من السور اللي ' + G(p, 'حفظتها', 'حفظتيها'), AR(mem.length) + ' سورة', 'A.qreview()') : ''}
  </div></div>`;
}
A.daily = () => {
  const p = P();
  if (p.daily === dkey()) { toast('✅ ' + G(p, 'خلّصت', 'خلّصتي') + ' تحدي النهارده، استنى بكرة!'); return; }
  const rnd = seeded(p.id + dkey()), st = stageOf(p);
  const qs = bankFor(p, rnd).slice(0, 5);
  const mem = CONTENT.quranOrder.filter(s => surahDone(p, s));
  if (mem.length) { const s = pick(mem, rnd); const q = quranQs(s, 1, QURAN[s].a.length, st, rnd)[0]; if (q) qs.push(q); }
  quizRun({ qs, timer: { 1: 0, 2: 25, 3: 20 }[st], xpPer: 10, mode: 'daily', onExit: () => home('chal'), onDone: S => {
    const p = P(); p.daily = dkey(); p.dailyCount++; const xp = S.correct * 10 + 30; addXP(p, xp); const nb = checkBadges(p); save(); sfx('win'); confetti(60);
    setBack(() => home('chal'));
    simpleResult({ title: G(p, 'خلّصت', 'خلّصتي') + ' تحدي النهارده! 📅', stats: [[AR(S.correct) + '/' + AR(S.total), 'صح'], ['+' + AR(xp), 'نجوم'], ['🔥' + AR(streakNow(p)), 'أيام']], note: `<div class="say">${G(p, 'تعالى', 'تعالي')} بكرة عشان تحدي جديد والشعلة 🔥 تفضل منوّرة!</div>`, buttons: `<button class="btn" onclick="home('chal')">تمام 👍</button>` });
    announceBadges(nb);
  } });
};
A.speed = () => {
  const p = P(), st = ST(p);
  setBack(() => home('chal'));
  render(`<div class="res">${nour('wow', 120)}<h2>⚡ مسابقة السرعة</h2><div class="say">عندك <b>${AR(st.speed)} ثانية</b>! جاوب على أكبر عدد من الأسئلة.<br>أحسن نتيجة: ${AR(p.speedBest)}</div><button class="btn" onclick="A.speedGo()">ابدأ! 🏁</button><button class="btn ghost" onclick="home('chal')">رجوع</button></div>`);
};
A.speedGo = () => {
  const p = P(), st = ST(p), bank = bankFor(p, Math.random, false);
  let i = 0, score = 0, ended = false; const end = Date.now() + st.speed * 1000;
  const gt = setInterval(() => { const l = Math.max(0, Math.ceil((end - Date.now()) / 1000)); const e = $('#gt'); if (e) e.textContent = '⏱️ ' + AR(l); if (l <= 0) finish(); }, 200);
  const finish = () => {
    if (ended) return; ended = true; clearInterval(gt); Voice.stop();
    const p = P(), best = score > p.speedBest; if (best) p.speedBest = score; const xp = score * 3; addXP(p, xp); const nb = checkBadges(p); save(); sfx('win'); if (best) confetti();
    setBack(() => home('chal'));
    simpleResult({ title: best ? 'رقم قياسي جديد! 🏆' : 'خلص الوقت! ⏰', stats: [[AR(score), 'إجابة صح'], ['+' + AR(xp), 'نجوم'], [AR(p.speedBest), 'أحسن نتيجة']], buttons: `<button class="btn" onclick="A.speedGo()">مرة كمان 🔁</button><button class="btn ghost" onclick="home('chal')">رجوع</button>` });
    announceBadges(nb);
  };
  const next = () => {
    if (ended) return; if (i >= bank.length) i = 0;
    askOne(bank[i++], { header: `<div class="qtop"><button class="iconbtn" onclick="goBack()">✕</button><div class="grow title" id="gt">⏱️</div><span class="chip">✅ ${AR(score)}</span></div>`, mode: 'speed', xp: 0, onAnswer: ok => { if (ok) score++; next(); } });
  };
  setBack(() => finish());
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
  if (DB.profiles.length < 2) { modal(`<div class="center">${nour('calm', 70)}<h3 class="mt">التحدي محتاج لاعبين اتنين على الأقل 👫</h3><p class="muted">ضيفوا أخ أو أخت، وكل واحد هيجاوب أسئلة على قد سنّه.</p><button class="btn" onclick="closeModal();A.addKid()">➕ ضيف طفل</button></div>`); return; }
  SB = { sel: DB.profiles.slice(0, 4).map(p => p.id), rounds: 3 }; sibSetup();
};
function sibSetup() {
  setBack(() => home('chal'));
  render(`<div class="top"><button class="iconbtn" onclick="goBack()">→</button><div class="grow title">👫 تحدي الإخوات</div></div><div class="pad">
  <h3>مين هيلعب؟</h3><div class="tiles three mt">${DB.profiles.map(p => `<button class="tile ${SB.sel.includes(p.id) ? 'sel' : ''}" onclick="A.sibT('${p.id}')">${avatarSVG(p.av, p.gender, 56)}<span style="font-size:.85em">${esc(p.name)}</span></button>`).join('')}</div>
  <h3 class="mt2">كام سؤال لكل لاعب؟</h3><div class="row mt">${[3, 5, 7].map(r => `<button class="pill ${SB.rounds === r ? 'on' : ''}" onclick="A.sibR(${r})">${AR(r)}</button>`).join('')}</div>
  <div class="note mt">كل لاعب بيجاوب أسئلة على قد سنّه ومستواه ولهجته، والأسرع بياخد نقط زيادة ⚡</div>
  <button class="btn mt2" ${SB.sel.length < 2 ? 'disabled' : ''} onclick="A.sibGo()">يلا نبدأ! ⚔️</button></div>`);
}
A.sibT = id => { const i = SB.sel.indexOf(id); if (i >= 0) SB.sel.splice(i, 1); else if (SB.sel.length < 4) SB.sel.push(id); else toast('أقصى حاجة ٤ لاعبين'); sibSetup(); };
A.sibR = r => { SB.rounds = r; sibSetup(); };
A.sibGo = () => {
  SB.players = SB.sel.map(id => DB.profiles.find(p => p.id === id)).map(p => ({ p, pts: 0, ok: 0, qs: bankFor(p, Math.random, false).slice(0, SB.rounds) }));
  SB.turn = 0; sibTurn();
};
function sibTurn() {
  const n = SB.players.length, r = Math.floor(SB.turn / n);
  if (r >= SB.rounds) return sibEnd();
  const pl = SB.players[SB.turn % n]; applyTheme(pl.p);
  setBack(() => confirmBox('تخرجوا من التحدي؟', () => { applyTheme(P()); home('chal'); }));
  render(`<div class="turn">${avatarSVG(pl.p.av, pl.p.gender, 130)}<h2>${esc(pl.p.name)} 📱</h2><div class="say">${esc(phSay(pl.p, 'turn'))}<br><small class="muted">سؤال ${AR(r + 1)} من ${AR(SB.rounds)}</small></div>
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
  const ranked = SB.players.slice().sort((a, b) => b.pts - a.pts), win = ranked[0], tie = ranked[1] && ranked[1].pts === win.pts;
  let nb = [];
  SB.players.forEach(x => { addXP(x.p, x.ok * 5 + (x === win && !tie ? 15 : 0)); if (x === win && !tie) x.p.sibWins++; const b = checkBadges(x.p); if (x.p.id === DB.active) nb = b; });
  save(); applyTheme(P()); sfx('win'); confetti(100);
  setBack(() => home('chal'));
  const h = [130, 95, 70, 55], col = ['#F59E0B', '#94A3B8', '#B45309', '#64748B'];
  render(`<div class="res">${nour('wow', 100)}<h2>${tie ? 'تعادل! كلكم أبطال 🤝' : `${esc(win.p.name)} ${G(win.p, 'كسب', 'كسبت')} التحدي! 🏆`}</h2>
  <div class="podium">${ranked.map((x, i) => `<div class="col">${avatarSVG(x.p.av, x.p.gender, 48)}<span style="font-size:.8em">${esc(x.p.name)}</span><div class="bar" style="height:${h[i]}px;background:${col[i]}">${['🥇', '🥈', '🥉', '4'][i]}</div><span>${AR(x.pts)}</span></div>`).join('')}</div>
  <div class="say">كل واحد خد نجوم على إجاباته الصح ⭐</div>
  <button class="btn" onclick="A.sibGo()">تحدي تاني 🔁</button><button class="btn ghost" onclick="home('chal')">رجوع</button></div>`);
  announceBadges(nb);
}

/* ================= الدوري وصفحتي ================= */
function boardView(p) {
  const kids = DB.profiles.slice().sort((a, b) => weekXP(b) - weekXP(a));
  return `<div class="pad"><h2>🏆 دوري الأسبوع</h2><p class="muted" style="margin:4px 0 14px">النجوم اللي اتجمعت من يوم الأحد. الأسبوع الجاي بيبدأ من الصفر!</p>
  ${kids.map((k, i) => `<div class="lb ${k.id === p.id ? 'me' : ''}"><span class="rk">${['🥇', '🥈', '🥉'][i] || AR(i + 1)}</span>${avatarSVG(k.av, k.gender, 44)}<div class="grow"><b>${esc(k.name)}</b><div class="muted" style="font-size:.8em">${STAGES[stageOf(k)].icon} ${STAGES[stageOf(k)].name} · 🔥 ${AR(streakNow(k))}</div></div><b>⭐ ${AR(weekXP(k))}</b></div>`).join('')}
  <button class="btn ghost mt" onclick="A.addKid()">➕ ضيف أخ أو أخت</button>
  <div class="card mt2"><h3>🌍 أصحاب من موبايلات تانية</h3><p class="muted" style="margin:6px 0 0">قريبًا: هتضيفوا أصحابكم بكود صغير، وتشوفوا تقدّمهم، وتتنافسوا في دوري واحد 🔜</p></div></div>`;
}
function meView(p) {
  const st = ST(p), a = ageOf(p.birth), dn = vd(p) === 'fu' ? 'فصحى بسيطة' : DIALECTS[p.dialect].flag + ' ' + DIALECTS[p.dialect].name;
  return `<div class="pad center">${avatarSVG(p.av, p.gender, 120)}<h2>${esc(p.name)}</h2>
  <div class="row wrap mt" style="justify-content:center"><span class="chip">${st.icon} مرحلة ${st.name}</span><span class="chip">🎂 ${AR(a)} ${yrs(a)}</span><span class="chip">${LEVEL_INFO[p.skill].icon} ${SKILL_NAMES[p.skill]}</span><span class="chip">🗣️ ${dn}</span></div>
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
  modal(`<div class="center"><h3>🔒 منطقة الأهل</h3><p class="muted">حلّوا المسألة دي عشان تدخلوا:</p><div style="font-size:2em;font-weight:800">${AR(a)} × ${AR(b)} = ؟</div>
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
  <h3>الأطفال</h3><div class="mt">${DB.profiles.map(p => `<div class="card mt"><div class="row">${avatarSVG(p.av, p.gender, 44)}<div class="grow"><b>${esc(p.name)}</b><div class="muted" style="font-size:.8em">${AR(ageOf(p.birth))} ${yrs(ageOf(p.birth))} · ${STAGES[stageOf(p)].name} · ${vd(p) === 'fu' ? 'فصحى' : DIALECTS[p.dialect].name} · ${AR(doneLessons(p))} درس · ${AR(memCount(p, false))} سورة</div></div><button class="btn small ghost" onclick="A.editKid('${p.id}')">✏️</button></div>
    <div class="list-item" style="border:0;padding-bottom:0">${LEVEL_INFO[p.skill].icon} <span class="grow" style="font-size:.82em"><b>مسار ${SKILL_NAMES[p.skill]}:</b> ${LEVEL_INFO[p.skill].t}</span></div>
    <div class="list-item" style="border:0;padding-bottom:0">⏰ <span class="grow" style="font-size:.85em">${p.reminder.on ? 'تذكير يومي الساعة ' + fmtTime(p.reminder.time) : 'من غير تذكير'}</span><button class="btn small ghost" onclick="A.remKid('${p.id}')">تغيير</button></div></div>`).join('')}</div>
  <button class="btn ghost mt" onclick="A.addKid()">➕ إضافة طفل</button>
  <h3 class="mt2">الإعدادات</h3>
  <div class="list-item"><div class="grow"><b>الشيخ القارئ</b></div><select id="rc" style="width:auto">${CONTENT.reciters.map(r => `<option value="${r.id}" ${S.reciter === r.id ? 'selected' : ''}>${r.name}</option>`).join('')}</select></div>
  ${sw('speak', 'صوت نور بيقرأ الحكايات', 'للأطفال من ٤ لـ ٩ سنين، باللهجة اللي اخترتوها')}
  ${sw('sfx', 'المؤثرات الصوتية')}
  ${sw('timer', 'العدّاد في الأسئلة', 'للمستوى المتقدم ومن ١٠ سنين')}
  <h3 class="mt2">عن التطبيق</h3>
  <div class="note mt">📖 نص القرآن الكريم بالرسم العثماني (مصحف المدينة، رواية حفص) من موسوعة القرآن الكريم QuranEnc، والتلاوة من islamic.network ومحتاجة إنترنت.<br>📝 القصص مكتوبة من القرآن والسنة الصحيحة، بالمصري والسوري والكويتي للأطفال من ٤ لـ ٩، وبالفصحى البسيطة من ١٠ لـ ١٢. يُفضّل تراجعوها مع شيخ متخصص.<br>🔊 صوت نور بيقرأ القصص بس، والقرآن دايمًا بصوت القارئ.</div>
  <div class="card mt"><b>🌍 الأونلاين والأصحاب</b><p class="muted" style="margin:4px 0 0;font-size:.9em">المرحلة الجاية: ربط التطبيق بسيرفر (Firebase) عشان الأطفال يضيفوا أصحابهم من موبايلات تانية. لحد دلوقتي كل البيانات على الموبايل ده بس.</p></div>
  <div class="center muted mt2" style="font-size:.8em">${APP_NAME} · النسخة ٢٫٠</div></div>`);
  $('#rc').onchange = e => { S.reciter = e.target.value; save(); toast('تمام ✅'); playOne(1, 1); };
}
A.set = k => { DB.settings[k] = !DB.settings[k]; save(); parentArea(); };
A.remKid = id => {
  const p = DB.profiles.find(x => x.id === id);
  modal(`<h3>⏰ تذكير ${esc(p.name)}</h3><div class="list-item"><div class="grow"><b>تذكير يومي</b></div><button class="switch ${p.reminder.on ? 'on' : ''}" id="ron"></button></div>
  <label class="muted mt" style="display:block">المعاد</label><input id="rt" type="time" value="${p.reminder.time}" style="direction:ltr">
  <div class="note mt">💬 مثال للرسالة: ${esc(reminderMsgs(p)[0])}<br><small class="muted">والإشعار مش هيوصل لو ${esc(p.name)} دخل التطبيق النهارده.</small></div>
  <button class="btn mt" id="rs">حفظ</button>`);
  let on = p.reminder.on; $('#ron').onclick = () => { on = !on; $('#ron').classList.toggle('on', on); };
  $('#rs').onclick = () => { p.reminder = { on, time: $('#rt').value || '17:00' }; save(); if (on) askNotify(); closeModal(); parentArea(); toast(on ? 'التذكير اتظبط ✅' : 'التذكير اتقفل'); };
};
A.editKid = id => {
  const p = DB.profiles.find(x => x.id === id);
  modal(`<h3>✏️ ${esc(p.name)}</h3><label class="muted">الاسم</label><input id="en" value="${esc(p.name)}" maxlength="20"><label class="muted mt" style="display:block">تاريخ الميلاد</label><input id="eb" type="date" value="${p.birth}" style="direction:ltr">
  <div class="tiles mt"><button class="tile ${p.gender === 'b' ? 'sel' : ''}" id="egb">ولد</button><button class="tile ${p.gender === 'g' ? 'sel' : ''}" id="egg">بنت</button></div>
  <label class="muted mt" style="display:block">اللهجة (من ٤ لـ ٩ سنين)</label><select id="edl">${Object.keys(DIALECTS).map(k => `<option value="${k}" ${p.dialect === k ? 'selected' : ''}>${DIALECTS[k].flag} ${DIALECTS[k].name}</option>`).join('')}</select>
  <button class="btn mt" id="es">حفظ</button><button class="btn ghost mt" id="ep">🔁 إعادة لعبة تحديد المستوى</button><button class="btn ghost mt" id="ed" style="color:var(--bad)">🗑️ مسح الطفل</button>`);
  let g = p.gender; $('#egb').onclick = () => { g = 'b'; $('#egb').classList.add('sel'); $('#egg').classList.remove('sel'); }; $('#egg').onclick = () => { g = 'g'; $('#egg').classList.add('sel'); $('#egb').classList.remove('sel'); };
  $('#es').onclick = () => { const n = $('#en').value.trim(), b = $('#eb').value; if (!n || !b) { toast('كمّلوا البيانات'); return; } p.name = n; p.birth = b; p.gender = g; p.dialect = $('#edl').value; save(); closeModal(); parentArea(); toast('اتحفظ ✅'); };
  $('#ep').onclick = () => { p.placed = false; DB.active = p.id; save(); closeModal(); placementIntro(); };
  $('#ed').onclick = () => { closeModal(); confirmBox(`متأكدين إنكم عايزين تمسحوا ${p.name} وكل تقدّمه؟`, () => { DB.profiles = DB.profiles.filter(x => x.id !== id); if (DB.active === id) DB.active = DB.profiles[0] ? DB.profiles[0].id : null; save(); DB.profiles.length ? parentArea() : welcome(); }, 'امسح', 'لأ'); };
};

if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('load', boot);
