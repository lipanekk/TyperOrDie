{
const $ = (s, r = document) => r.querySelector(s);
const app = $('#app');
const trap = $('#trap');
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pick = a => a[Math.floor(Math.random() * a.length)];
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const isLetter = c => /\p{L}/u.test(c);
const pad2 = n => String(n).padStart(2, '0');
const levelImg = n => `img/level-${pad2(n)}.jpg`;
const SKULL_PATH = 'M12 2C6.6 2 3 5.7 3 10.3c0 2.6 1.2 4.5 3 5.6V19c0 .6.4 1 1 1h2v-2.2h2V20h2v-2.2h2V20h2c.6 0 1-.4 1-1v-3.1c1.8-1.1 3-3 3-5.6C21 5.7 17.4 2 12 2Zm-3.4 11.2a2.1 2.1 0 1 1 0-4.2 2.1 2.1 0 0 1 0 4.2Zm6.8 0a2.1 2.1 0 1 1 0-4.2 2.1 2.1 0 0 1 0 4.2Z';
const skulls = n => `<span class="sk" aria-label="${n} ze 3 lebek">${[1,2,3].map(i => `<svg viewBox="0 0 24 24" class="${i <= n ? 'on' : ''}"><path d="${SKULL_PATH}"/></svg>`).join('')}</span>`;
const FC = {pinky:'#a77ae6', ring:'#4f9be3', middle:'#3fc08a', index:'#eaa53b', thumb:'#9097a0'};
const fColor = f => FC[FINGERS[f].type];
const ORDER = ['lp','lr','lm','li','th','ri','rm','rr','rp'];
const HOME = {lp:'A', lr:'S', lm:'D', li:'F', ri:'J', rm:'K', rr:'L', rp:'Ů', th:'␣'};
const WORDS = [...new Set(CZ_WORDS)];

/* ---------- uložení ---------- */
const STORE_KEY = 'type-or-die-v1';
const store = {lessons:{}, free:{}, mute:false, lang:'cz', len:'mid'};
try { const s = JSON.parse(localStorage.getItem(STORE_KEY)); if (s && typeof s === 'object') Object.assign(store, s); } catch (e) {}
const save = () => { try { localStorage.setItem(STORE_KEY, JSON.stringify(store)); } catch (e) {} };

/* ---------- zvuk ---------- */
let ac = null;
function audio() {
  if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } }
  if (ac.state === 'suspended') ac.resume().catch(() => {});
  return ac;
}
function tone(freq, dur, type, vol, slide) {
  if (store.mute) return;
  const a = audio(); if (!a) return;
  try {
    const o = a.createOscillator(), g = a.createGain(), t = a.currentTime;
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur + 0.02);
  } catch (e) {}
}
const sClick = () => tone(1500 + Math.random() * 400, 0.025, 'square', 0.02);
const sErr = () => tone(150, 0.22, 'sawtooth', 0.1, 45);
const sWin = () => [392, 494, 587, 784].forEach((f, i) => setTimeout(() => tone(f, 0.28, 'triangle', 0.1), i * 110));
const muteBtn = $('#mute');
function paintMute() { muteBtn.textContent = store.mute ? 'Zvuk vyp.' : 'Zvuk zap.'; muteBtn.setAttribute('aria-pressed', String(store.mute)); }
muteBtn.addEventListener('click', () => { store.mute = !store.mute; save(); paintMute(); if (!store.mute) audio(); });
paintMute();

/* ---------- klávesnice a ruce ---------- */
const MODS = new Set(['tab','caps','ent','ent2','glb','ctl','opt','cmd','cmd2','opt2','arr','bksp','shl','shr']);
function keyLabel(k) {
  if (k.id === 'sp') return '';
  if (/^[a-z]$/.test(k.base)) return `<b>${k.base.toUpperCase()}</b>`;
  if (MODS.has(k.id)) return `<small>${esc(k.base)}</small>`;
  return `<s>${esc(k.shift)}</s><b>${esc(k.base)}</b>`;
}
function kbHTML(extra) {
  return `<div class="kb ${extra || ''}" id="kb">${ROWS.map(r => `<div class="row">${r.map(([id]) => {
    const k = KEYS[id];
    const cls = 'k' + (MODS.has(id) ? ' mod' : '') + (id === 'f' || id === 'j' ? ' bump' : '');
    return `<div class="${cls}" data-k="${id}" style="--w:${k.w};--fc:${fColor(k.f)}">${keyLabel(k)}</div>`;
  }).join('')}</div>`).join('')}</div>`;
}
function mark(cls, ids) {
  const kb = $('#kb'); if (!kb) return;
  kb.querySelectorAll('.' + cls).forEach(e => e.classList.remove(cls));
  for (const id of ids) { const e = kb.querySelector(`[data-k="${id}"]`); if (e) e.classList.add(cls); }
}

const HAND = [
  {t:'pinky', x:14, y:84, w:26, h:92},
  {t:'ring', x:46, y:50, w:28, h:126},
  {t:'middle', x:80, y:38, w:28, h:138},
  {t:'index', x:114, y:56, w:28, h:120}
];
const fid = (side, t) => t === 'thumb' ? 'th' : (side === 'L' ? 'l' : 'r') + t[0];
function handSVG(side, labels, active) {
  const mir = x => side === 'L' ? x : 215 - x;
  let s = `<svg viewBox="0 0 215 215" aria-hidden="true"><g${side === 'R' ? ' transform="translate(215 0) scale(-1 1)"' : ''}>`;
  s += `<rect class="palm" x="12" y="128" width="138" height="80" rx="36"/>`;
  for (const f of HAND) {
    const on = active.has(fid(side, f.t)) ? ' on' : '';
    s += `<rect class="fg${on}" x="${f.x}" y="${f.y}" width="${f.w}" height="${f.h}" rx="${f.w / 2}" style="--fc:${FC[f.t]}"/>`;
    s += `<circle class="tip${on}" cx="${f.x + f.w / 2}" cy="${f.y + f.w / 2}" r="${f.w / 2 - 5}" style="--fc:${FC[f.t]}"/>`;
  }
  const thOn = active.has('th') ? ' on' : '';
  s += `<g transform="rotate(55 140 192)"><rect class="fg${thOn}" x="127" y="110" width="26" height="86" rx="13" style="--fc:${FC.thumb}"/><circle class="tip${thOn}" cx="140" cy="123" r="8" style="--fc:${FC.thumb}"/></g></g>`;
  for (const f of HAND) {
    const id = fid(side, f.t);
    if (labels[id]) s += `<text x="${mir(f.x + f.w / 2)}" y="${f.y - 10}" class="${active.has(id) ? 'on' : ''}">${esc(labels[id])}</text>`;
  }
  if (labels.th) s += `<text x="${mir(196)}" y="132" class="${thOn.trim()}">${esc(labels.th)}</text>`;
  return s + '</svg>';
}
function paintHands(labels, active) {
  const l = $('#hl'), r = $('#hr');
  if (l) l.innerHTML = `<div class="hand">${handSVG('L', labels, active)}</div>`;
  if (r) r.innerHTML = `<div class="hand">${handSVG('R', labels, active)}</div>`;
}
const boardHTML = extra => `<section class="board"><div class="hand-l" id="hl"></div><div class="kbw">${kbHTML(extra)}</div><div class="hand-r" id="hr"></div></section>`;

/* ---------- lekce: znaky, prsty, generátor ---------- */
const disp = c => c === ' ' ? 'mezerník' : c.toUpperCase();
function keysOf(chars) {
  const out = new Set();
  for (const c of chars) {
    const st = stepsFor(c); if (!st) continue;
    for (const s of st) { out.add(s.key); if (s.shift) out.add(shiftKeyFor(s.key)); }
  }
  return out;
}
const lessonChars = l => l.n <= 3 ? l.pool : l.chars;
function allowedFor(l) { return (l.pool && l.n <= 3 ? l.pool : learnedUpTo(l.n)) + (l.extra || ''); }
function fingerRows(l) {
  const m = {};
  for (const c of lessonChars(l)) {
    const st = stepsFor(c); if (!st) continue;
    const k = st[st.length - 1].key;
    (m[KEYS[k].f] = m[KEYS[k].f] || []).push(disp(c));
  }
  if (l.n <= 3) m.th = ['mezerník'];
  if (l.n === 12) { m.lp = ['levý Shift', ...(m.lp || [])]; m.rp = ['pravý Shift', ...(m.rp || [])]; }
  return ORDER.filter(f => m[f]).map(f => [f, m[f]]);
}

function combo(letters, fresh) {
  let w = '';
  const len = rnd(2, 5);
  for (let i = 0; i < len; i++) w += (fresh.length && Math.random() < 0.45) ? pick(fresh) : pick(letters);
  return w;
}
function makeDrill(l) {
  const allowed = allowedFor(l);
  const set = new Set([...allowed].filter(isLetter));
  const letters = [...set].filter(c => !(l.extra || '').includes(c));
  const fresh = [...(l.chars || '')].filter(isLetter);
  const pool = WORDS.filter(w => [...w].every(c => set.has(c)));
  const freshPool = fresh.length ? pool.filter(w => [...w].some(c => fresh.includes(c))) : pool;
  const share = pool.length >= 40 ? 0.65 : pool.length >= 10 ? 0.35 : 0;
  const out = [];
  for (let i = 0; i < 24; i++) {
    let w;
    if (Math.random() < share) w = (freshPool.length >= 5 && Math.random() < 0.75) ? pick(freshPool) : pick(pool);
    else w = combo(letters, fresh);
    if (out.length && out[out.length - 1] === w) w = combo(letters, fresh);
    out.push(w);
  }
  const hasComma = allowed.includes(','), hasDot = allowed.includes('.');
  const marks = ['?', '!'].filter(c => allowed.includes(c));
  if (hasComma || hasDot) {
    for (let i = 0; i < out.length - 1; i++) {
      const r = Math.random();
      if (hasDot && r < 0.12) out[i] += '.';
      else if (marks.length && r < 0.18) out[i] += pick(marks);
      else if (hasComma && r < 0.3) out[i] += ',';
    }
    if (hasDot) out[out.length - 1] += '.';
  }
  if (l.caps) {
    /* Velké Č, Ř, Á… jdou jen přes mrtvou klávesu, to umí až lekce 14. */
    const canCap = w => l.n >= 14 || (stepsFor(w[0].toUpperCase()) || []).length === 1;
    const capPool = pool.filter(canCap);
    for (let i = 0; i < out.length; i++) {
      const first = i === 0 || /[.?!]$/.test(out[i - 1]);
      if (first && !canCap(out[i]) && capPool.length) {
        const tail = out[i].match(/[.,?!]$/);
        out[i] = pick(capPool) + (tail ? tail[0] : '');
      }
      if ((first || Math.random() < (l.n === 12 ? 0.3 : 0.12)) && canCap(out[i])) out[i] = out[i][0].toUpperCase() + out[i].slice(1);
    }
  }
  return out.join(' ');
}

/* ---------- psací engine ---------- */
let S = null, tick = 0;
function textHTML(chars) {
  let html = '', i = 0, word = '';
  for (const c of chars) {
    word += `<i${c === ' ' ? ' class="sp"' : ''}>${esc(c)}</i>`;
    i++;
    if (c === ' ') { html += `<span class="w">${word}</span>`; word = ''; }
  }
  if (word) html += `<span class="w">${word}</span>`;
  return html;
}
function startPlay(opts) {
  stopPlay();
  S = Object.assign({pos:0, errs:0, ok:0, t0:0, t1:0, bad:new Set(), twin:0, done:false, composing:false}, opts);
  S.chars = [...S.text];
  const tb = $('#tb');
  tb.innerHTML = textHTML(S.chars);
  tb.classList.toggle('short', S.chars.length < 140);
  S.spans = [...tb.querySelectorAll('i')];
  S.spans[0].classList.add('cur');
  tb.scrollTop = 0;
  $('#warn').hidden = true;
  showNext(); hud();
  tick = setInterval(hud, 250);
}
function stopPlay() { clearInterval(tick); S = null; trap.blur(); }
function focusTrap() {
  trap.value = '';
  try { trap.focus({preventScroll: true}); } catch (e) { trap.focus(); }
}
function setVeil(show) {
  const v = $('#veil'); if (!v) return;
  v.hidden = !show;
  if (show) v.setAttribute('data-enter', ''); else v.removeAttribute('data-enter');
}
function flush() {
  const v = trap.value;
  if (!v) return;
  trap.value = '';
  if (!S || S.done) return;
  for (const c of v) typeChar(c);
}
function typeChar(c) {
  if (c === '\n' || c === '\r' || c === '\t' || S.done) return;
  if (!S.t0) S.t0 = performance.now();
  const exp = S.chars[S.pos];
  const span = S.spans[S.pos];
  if (c === exp || (c === ' ' && exp === ' ')) {
    S.ok++;
    span.classList.remove('cur', 'bad', 'shake');
    span.classList.add(S.bad.has(S.pos) ? 'fix' : 'ok');
    S.pos++;
    sClick();
    if (S.pos >= S.chars.length) return finish();
    S.spans[S.pos].classList.add('cur');
    scrollCur();
  } else {
    S.errs++;
    S.bad.add(S.pos);
    span.classList.remove('shake'); void span.offsetWidth; span.classList.add('bad', 'shake');
    sErr();
    const fl = $('#flash'); fl.classList.add('on'); setTimeout(() => fl.classList.remove('on'), 60);
    if (QWERTY_TWIN[exp] === c && ++S.twin >= 2) warn('Vypadá to na anglickou klávesnici. Přepni na Češtinu: klávesa glóbus (vlevo dole) nebo Ctrl + mezerník.');
  }
  showNext(); hud();
}
function warn(t) { const w = $('#warn'); if (w) { w.textContent = t; w.hidden = !t; } }
function scrollCur() {
  const tb = $('#tb'), c = S && S.spans[S.pos];
  if (!tb || !c) return;
  const lh = c.offsetHeight || 40;
  tb.scrollTop = Math.max(0, c.offsetTop - 14 - lh);
}
function showNext() {
  const hint = $('#hint'); if (!S || !hint) return;
  const ch = S.chars[S.pos];
  const steps = ch == null ? null : stepsFor(ch);
  if (!steps) { mark('next', []); hint.innerHTML = ''; paintHands(HOME, new Set()); return; }
  const step = steps[S.composing && steps.length > 1 ? 1 : 0];
  const ids = [step.key];
  const active = new Set([KEYS[step.key].f]);
  if (step.shift) { const sh = shiftKeyFor(step.key); ids.push(sh); active.add(KEYS[sh].f); }
  mark('next', ids);
  const f = KEYS[step.key].f;
  const labels = Object.assign({}, HOME);
  labels[f] = step.key === 'sp' ? '␣' : (step.key === 'dead' ? (step.shift ? 'ˇ' : '´') : disp(KEYS[step.key].base));
  if (step.shift) labels[KEYS[shiftKeyFor(step.key)].f] = '⇧';
  paintHands(labels, active);
  const keyTxt = step.key === 'sp' ? 'mezerník' : step.key === 'dead' ? (step.shift ? 'Shift + ´ (háček)' : '´ (čárka)') : disp(KEYS[step.key].base);
  let h = `<b style="--fc:${fColor(f)}">${FINGERS[f].name}</b> <kbd style="--fc:${fColor(f)}">${esc(keyTxt)}</kbd>`;
  if (step.shift && step.key !== 'dead') h += `<span>+ Shift druhou rukou</span>`;
  if (steps.length > 1) h += S.composing ? `<span>→ ${esc(ch)}</span>` : `<span>potom ${esc(disp(KEYS[steps[1].key].base))} → ${esc(ch)}</span>`;
  hint.innerHTML = h;
}
function stats() {
  const end = S.done ? S.t1 : performance.now();
  const secs = S.t0 ? (end - S.t0) / 1000 : 0;
  const wpm = secs > 1.5 ? Math.round(S.ok / 5 / (secs / 60)) : 0;
  const acc = S.ok + S.errs ? Math.round(S.ok / (S.ok + S.errs) * 100) : 100;
  return {secs, wpm, acc};
}
const fmtTime = s => `${Math.floor(s / 60)}:${pad2(Math.floor(s % 60))}`;
function hud() {
  if (!S || !$('#sw')) return;
  const {secs, wpm, acc} = stats();
  $('#sw').textContent = wpm;
  $('#sa').textContent = acc + ' %';
  $('#st').textContent = fmtTime(secs);
  $('#pg').style.width = (S.pos / S.chars.length * 100) + '%';
}
function finish() {
  S.done = true; S.t1 = performance.now();
  clearInterval(tick); hud();
  mark('next', []);
  sWin();
  const r = stats();
  setTimeout(() => S && S.onDone(r), 350);
}

trap.addEventListener('input', e => { if ((S && S.composing) || e.isComposing) return; flush(); });
trap.addEventListener('compositionstart', () => { if (S) { S.composing = true; showNext(); } });
trap.addEventListener('compositionend', () => { if (S) S.composing = false; setTimeout(() => { flush(); if (S && !S.done) showNext(); }, 0); });
trap.addEventListener('blur', () => { if (S && !S.done) setVeil(true); });
trap.addEventListener('focus', () => setVeil(false));
document.addEventListener('keydown', e => {
  if (e.key && e.key.length === 1 && e.getModifierState && S && !S.done) {
    if (e.getModifierState('CapsLock')) warn('Máš zapnutý Caps Lock. Vypni ho.');
    else if ($('#warn').textContent.startsWith('Máš zapnutý')) warn('');
  }
  if (e.key === 'Enter' && document.activeElement !== trap) {
    const b = $('[data-enter]');
    if (b && !b.hidden) { e.preventDefault(); b.click(); }
  } else if (e.key === 'Enter' && S && S.done) {
    const b = $('.modal [data-enter]'); if (b) { e.preventDefault(); b.click(); }
  }
  if (e.key === 'Escape') { const b = $('#back') || $('.modal [data-esc]'); if (b) b.click(); }
});
addEventListener('resize', () => { if (S) scrollCur(); });

/* ---------- obrazovky ---------- */
function nextLessonN() {
  const l = LESSONS.find(l => !store.lessons[l.n]);
  return l ? l.n : null;
}
function home() {
  document.title = 'Type or Die';
  const nx = nextLessonN();
  const cta = nx ? `<a class="btn big" href="#lekce-${nx}">${nx === 1 ? 'Začít: Lekce 1' : `Pokračovat: Lekce ${nx}`}</a>` : `<a class="btn big" href="#volne-psani">Do arény: volné psaní</a>`;
  app.innerHTML = `
  <section class="hero"><img src="img/hero.jpg" alt="Kostlivé ruce píšou na rudě zářící klávesnici v kryptě">
    <div class="in">
      <h1>Type<br>or Die</h1>
      <p>Nauč se psát všemi deseti na iPadu. 14 lekcí, každá o patro hlouběji do podsvětí.</p>
      <div class="cta">${cta}<a class="btn ghost big" href="#volne-psani">Volné psaní</a></div>
    </div>
  </section>
  <section class="levels"><div class="wrap">
    <div class="sec-h"><h2>Sestup do podsvětí</h2><p>Hotovo ${Object.keys(store.lessons).length} ze 14 lekcí</p></div>
    <div class="grid">${LESSONS.map(l => {
      const best = store.lessons[l.n];
      const keys = lessonChars(l) ? [...lessonChars(l)].map(c => `<kbd style="--fc:${fColor(KEYS[stepsFor(c)[stepsFor(c).length - 1].key].f)}">${esc(disp(c))}</kbd>`).join('') : '';
      return `<a class="lvl${l.n === nx ? ' next' : ''}" href="#lekce-${l.n}">
        <img src="${levelImg(l.n)}" alt="${esc(l.place)}" loading="lazy">
        ${best ? skulls(best.s) : ''}
        <div class="meta"><span class="no">Lekce ${l.n} · ${esc(l.place)}</span><h3>${esc(l.title)}</h3><div class="keys">${l.n === 12 ? '<kbd>⇧ Shift</kbd>' : ''}${keys}</div></div>
      </a>`;
    }).join('')}</div>
  </div></section>
  <section class="arena"><img src="img/arena.jpg" alt="Podzemní aréna plná kostlivců" loading="lazy">
    <div class="in">
      <h2>Volné psaní</h2>
      <p>Opravdové texty česky nebo anglicky. Měř rychlost a přesnost a překonej svůj rekord.</p>
      <a class="btn big" href="#volne-psani">Do arény</a>
    </div>
  </section>`;
}

function intro(l) {
  document.title = `Lekce ${l.n}: ${l.title} · Type or Die`;
  const best = store.lessons[l.n];
  const rows = fingerRows(l);
  app.innerHTML = `
  <section class="intro">
    <div class="art"><img src="${levelImg(l.n)}" alt="${esc(l.place)}"><span>Úroveň ${l.n}: ${esc(l.place)}</span></div>
    <div>
      <p class="crumb">Lekce ${l.n} ze 14</p>
      <h1>${esc(l.title)}</h1>
      <p class="lead">${esc(l.intro)}</p>
      <p class="tip"><b>Tip:</b> ${esc(l.tip)}</p>
      <dl class="ft">${rows.map(([f, ks]) => `<dt style="--fc:${fColor(f)}">${FINGERS[f].name}</dt><dd>${ks.map(k => `<kbd style="--fc:${fColor(f)}">${esc(k)}</kbd>`).join('')}</dd>`).join('')}</dl>
      <div class="go">
        <button class="btn big" id="start" data-enter>Start <small>Enter</small></button>
        ${best ? `<span class="best">Nejlepší: ${skulls(best.s)} ${best.wpm} WPM, ${best.acc} %</span>` : ''}
      </div>
    </div>
  </section>
  ${boardHTML('lesson')}`;
  const learned = l.n <= 3 ? l.pool : learnedUpTo(l.n);
  mark('known', [...keysOf(learned), 'sp']);
  const fresh = keysOf(lessonChars(l));
  if (l.n === 12) { fresh.add('shl'); fresh.add('shr'); }
  if (l.n <= 3) fresh.add('sp');
  mark('new', [...fresh]);
  const labels = Object.assign({}, HOME), active = new Set();
  for (const [f, ks] of rows) {
    active.add(f);
    if (l.n > 3) labels[f] = ks.map(k => k.replace(/ Shift$/, '').replace(/^(levý|pravý)$/, '⇧')).join(' ');
  }
  paintHands(labels, active);
  $('#start').addEventListener('click', () => { audio(); playLesson(l); });
}

function playLesson(l) {
  document.title = `Lekce ${l.n} · Type or Die`;
  app.innerHTML = playHTML(`Lekce ${l.n}: ${esc(l.title)} <span>· ${esc(l.place)}</span>`) + boardHTML('');
  $('#back').addEventListener('click', () => intro(l));
  bindPlayArea();
  startPlay({text: makeDrill(l), onDone: r => lessonDone(l, r)});
  focusTrap();
  setVeil(document.activeElement !== trap);
}

function playHTML(title, extra) {
  return `<section class="play">
    <div class="hud">
      <button class="btn ghost sm" id="back" type="button">← Zpět</button>
      <h1>${title}</h1>${extra || ''}
      <div class="stat"><b id="sw">0</b><span>WPM</span></div>
      <div class="stat"><b id="sa">100 %</b><span>přesnost</span></div>
      <div class="stat"><b id="st">0:00</b><span>čas</span></div>
    </div>
    <div class="prog"><i id="pg"></i></div>
    <div class="tbw"><div class="tb" id="tb"></div><button class="veil" id="veil" type="button" hidden>Klepni sem a piš<small>nebo zmáčkni Enter</small></button></div>
    <p class="warn" id="warn" hidden></p>
    <p class="hint" id="hint"></p>
  </section>`;
}
function bindPlayArea() {
  $('#veil').addEventListener('click', () => { audio(); focusTrap(); });
  $('#tb').addEventListener('click', () => focusTrap());
  $('#kb').addEventListener('click', () => focusTrap());
}

function lessonDone(l, r) {
  const g = goalFor(l.n);
  const s = r.acc >= g.acc && r.wpm >= g.wpm ? 3 : r.acc >= 90 ? 2 : 1;
  const prev = store.lessons[l.n];
  store.lessons[l.n] = {s: Math.max(s, prev ? prev.s : 0), wpm: Math.max(r.wpm, prev ? prev.wpm : 0), acc: Math.max(r.acc, prev ? prev.acc : 0)};
  save();
  const title = s === 3 ? 'Přežito bez škrábnutí' : s === 2 ? 'Přežito' : 'Přežito jen tak tak';
  const next = LESSONS[l.n];
  showResult({
    title, skulls: s, r,
    goal: `Na 3 lebky potřebuješ <b>${g.acc} %</b> přesnost a <b>${g.wpm} WPM</b>. WPM = slova za minutu (slovo = 5 znaků).`,
    buttons: `<button class="btn ghost" id="again" type="button">Znovu <small>R</small></button>
      ${next ? `<a class="btn" href="#lekce-${next.n}" data-enter>Další: Lekce ${next.n} <small>Enter</small></a>` : `<a class="btn" href="#volne-psani" data-enter>Do arény <small>Enter</small></a>`}
      <a class="btn ghost" href="#" data-esc>Mapa</a>`,
    again: () => playLesson(l)
  });
}

function showResult(o) {
  trap.blur();
  const m = document.createElement('div');
  m.className = 'modal';
  m.innerHTML = `<div class="card" role="dialog" aria-modal="true" aria-label="Výsledek">
    <img src="img/survived.jpg" alt="Kostlivec slaví s klávesnicí nad hlavou">
    <div class="body">
      <h2>${esc(o.title)}</h2>
      ${o.skulls ? skulls(o.skulls) : ''}
      <dl class="stats">
        <div><dt>Rychlost</dt><dd>${o.r.wpm}</dd></div>
        <div><dt>Přesnost</dt><dd>${o.r.acc} %</dd></div>
        <div><dt>Chyby</dt><dd>${S ? S.errs : 0}</dd></div>
        <div><dt>Čas</dt><dd>${fmtTime(o.r.secs)}</dd></div>
      </dl>
      <p class="goal">${o.goal}</p>
      <div class="btns">${o.buttons}</div>
    </div></div>`;
  app.appendChild(m);
  const onKey = e => {
    if (!m.isConnected) return document.removeEventListener('keydown', onKey);
    if ((e.key === 'r' || e.key === 'R') && !e.metaKey && !e.ctrlKey) { e.preventDefault(); again(); }
  };
  const again = () => { document.removeEventListener('keydown', onKey); m.remove(); o.again(); };
  $('#again', m).addEventListener('click', again);
  document.addEventListener('keydown', onKey);
  const first = $('[data-enter]', m); if (first) first.focus({preventScroll: true});
}

/* ---------- volné psaní ---------- */
function freeText() {
  const list = store.lang === 'en' ? EN_TEXTS : CZ_TEXTS;
  let i = rnd(0, list.length - 1);
  if (i === store.lastText && list.length > 1) i = (i + 1) % list.length;
  store.lastText = i;
  const t = list[i];
  if (store.len === 'short') {
    const parts = t.split(/(?<=[.!?]) /);
    let s = '';
    for (const p of parts) { s += (s ? ' ' : '') + p; if (s.length >= 70) break; }
    return s;
  }
  if (store.len === 'long') {
    let j = rnd(0, list.length - 1);
    if (j === i) j = (j + 1) % list.length;
    return t + ' ' + list[j];
  }
  return t;
}
function free() {
  document.title = 'Volné psaní · Type or Die';
  const seg = (name, opts) => `<div class="seg" role="group" aria-label="${name}">${opts.map(([v, t, key]) => `<button type="button" data-${key}="${v}" aria-pressed="${store[key] === v}">${t}</button>`).join('')}</div>`;
  const ctrl = `<div class="ctrl">
        ${seg('Jazyk', [['cz', 'Čeština', 'lang'], ['en', 'English', 'lang']])}
        ${seg('Délka', [['short', 'Krátký', 'len'], ['mid', 'Střední', 'len'], ['long', 'Dlouhý', 'len']])}
        <button class="btn sm" id="newt" type="button">Nový text</button>
      </div>`;
  app.innerHTML = `<div class="freebg">
  ${playHTML(`Volné psaní <span id="rec">rekord ${store.free[store.lang] || 0} WPM</span>`, ctrl)}
  ${boardHTML('')}</div>`;
  $('#back').addEventListener('click', () => { location.hash = ''; });
  app.querySelectorAll('[data-lang],[data-len]').forEach(b => b.addEventListener('click', () => {
    if (b.dataset.lang) store.lang = b.dataset.lang; else store.len = b.dataset.len;
    save();
    app.querySelectorAll('[data-lang]').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.lang === store.lang)));
    app.querySelectorAll('[data-len]').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.len === store.len)));
    $('#rec').textContent = `rekord ${store.free[store.lang] || 0} WPM`;
    newFree(true);
  }));
  $('#newt').addEventListener('click', () => newFree(true));
  bindPlayArea();
  newFree(false);
}
function newFree(focus) {
  const lang = store.lang;
  startPlay({text: freeText(), onDone: r => {
    const prev = store.free[lang] || 0;
    const rec = r.wpm > prev;
    if (rec) { store.free[lang] = r.wpm; save(); $('#rec').textContent = `rekord ${r.wpm} WPM`; }
    showResult({
      title: rec ? 'Nový rekord' : 'Přežito', skulls: 0, r,
      goal: rec ? `Předchozí rekord byl <b>${prev} WPM</b>.` : `Tvůj rekord je <b>${prev} WPM</b>.`,
      buttons: `<button class="btn ghost" id="again" type="button">Znovu <small>R</small></button>
        <button class="btn" type="button" id="nextt" data-enter>Nový text <small>Enter</small></button>
        <a class="btn ghost" href="#" data-esc>Mapa</a>`,
      again: () => { const t = S ? S.text : freeText(); const done = S.onDone; startPlay({text: t, onDone: done}); focusTrap(); }
    });
    $('#nextt').addEventListener('click', () => { $('.modal').remove(); newFree(true); });
  }});
  if (focus) focusTrap();
  setVeil(document.activeElement !== trap);
}

/* ---------- routování ---------- */
function route() {
  stopPlay();
  const h = decodeURIComponent(location.hash.slice(1));
  const m = h.match(/^lekce-(\d+)$/);
  if (m && LESSONS[m[1] - 1]) intro(LESSONS[m[1] - 1]);
  else if (h === 'volne-psani') free();
  else home();
  window.scrollTo(0, 0);
}
addEventListener('hashchange', route);
route();
}
