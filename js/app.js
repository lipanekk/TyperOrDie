{
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const app = $('#app');
const trap = $('#trap');
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pick = a => a[Math.floor(Math.random() * a.length)];
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const isLetter = c => /\p{L}/u.test(c);
const pad2 = n => String(n).padStart(2, '0');
const levelImg = n => `img/level-${pad2(n)}.jpg`;
const SKULL_PATH = 'M12 2C6.6 2 3 5.7 3 10.3c0 2.6 1.2 4.5 3 5.6V19c0 .6.4 1 1 1h2v-2.2h2V20h2v-2.2h2V20h2c.6 0 1-.4 1-1v-3.1c1.8-1.1 3-3 3-5.6C21 5.7 17.4 2 12 2Zm-3.4 11.2a2.1 2.1 0 1 1 0-4.2 2.1 2.1 0 0 1 0 4.2Zm6.8 0a2.1 2.1 0 1 1 0-4.2 2.1 2.1 0 0 1 0 4.2Z';
const skulls = n => `<span class="sk" role="img" aria-label="${n} of 3 skulls">${[1,2,3].map(i => `<svg viewBox="0 0 24 24" class="${i <= n ? 'on' : ''}"><path d="${SKULL_PATH}"/></svg>`).join('')}</span>`;
const ORDER = ['lp','lr','lm','li','th','ri','rm','rr','rp'];
const HOME = {lp:'A', lr:'S', lm:'D', li:'F', ri:'J', rm:'K', rr:'L', rp:'Ů', th:'␣'};
const WORDS = {cz: [...new Set(CZ_WORDS)], en: [...new Set(EN_WORDS)]};
const FWORDS = [10, 25, 50, 100], FTIME = [15, 30, 60, 120];
const LANG_NAME = {cz: 'Czech', en: 'English'};
/* chart colours, checked for colour blindness on the dark card surface */
const C_WPM = '#c98a14', C_RAW = '#5b93d8', C_ERR = '#e93c50', C_SURF = '#1b1113';

/* ---------- saved progress ---------- */
const SITE_NAME = 'Type Arcade'; /* name of the whole site (homepage) */
const STORE_KEY = 'type-or-die-v1';
const store = {lessons:{}, free:{}, code:{}, cmode:'copy', mute:false, lang:'cz', fmode:'words', fwords:25, ftime:30};
try { const s = JSON.parse(localStorage.getItem(STORE_KEY)); if (s && typeof s === 'object') Object.assign(store, s); } catch (e) {}
if (!LANG_NAME[store.lang]) store.lang = 'cz';
if (store.fmode !== 'time') store.fmode = 'words';
if (!FWORDS.includes(store.fwords)) store.fwords = 25;
if (!FTIME.includes(store.ftime)) store.ftime = 30;
if (!store.free || typeof store.free !== 'object') store.free = {};
if (!store.code || typeof store.code !== 'object') store.code = {};
if (store.cmode !== 'memory') store.cmode = 'copy';
const save = () => { try { localStorage.setItem(STORE_KEY, JSON.stringify(store)); } catch (e) {} };

/* ---------- sound ---------- */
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
function paintMute() { muteBtn.textContent = store.mute ? 'Sound off' : 'Sound on'; muteBtn.setAttribute('aria-pressed', String(store.mute)); }
muteBtn.addEventListener('click', () => { store.mute = !store.mute; save(); paintMute(); if (!store.mute) audio(); });
paintMute();

/* ---------- text language (one switch for lessons and free typing) ---------- */
let onLang = null;
function paintLang() { $$('[data-lang]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === store.lang))); }
document.addEventListener('mousedown', e => { if (e.target.closest('[data-keep]') && S && !S.done) e.preventDefault(); });
document.addEventListener('click', e => {
  const b = e.target.closest('[data-lang]');
  if (!b || b.dataset.lang === store.lang) return;
  store.lang = b.dataset.lang; save(); paintLang();
  if (onLang) onLang();
});
paintLang();

/* ---------- keyboard ---------- */
const MODS = new Set(['tab','caps','ent','ent2','glb','ctl','opt','cmd','cmd2','opt2','arr','bksp','shl','shr']);
function keyLabel(k) {
  if (k.id === 'sp') return '';
  if (/^[a-z]$/.test(k.base)) return `<b>${k.base.toUpperCase()}</b>`;
  if (MODS.has(k.id)) return `<small>${esc(k.base)}</small>`;
  return `<s>${esc(k.shift)}</s><b>${esc(k.base)}</b>`;
}
function kbHTML(extra) {
  return `<div class="kb ${extra || ''}" id="kb" aria-hidden="true">${ROWS.map(r => `<div class="row">${r.map(([id]) => {
    const k = KEYS[id];
    const cls = 'k' + (MODS.has(id) ? ' mod' : '') + (id === 'f' || id === 'j' ? ' bump' : '') + (id === 'sp' ? ' space' : '');
    return `<div class="${cls}" data-k="${id}" style="--w:${k.w}">${keyLabel(k)}</div>`;
  }).join('')}</div>`).join('')}</div>`;
}
function mark(cls, ids) {
  const kb = $('#kb'); if (!kb) return;
  $$('.' + cls, kb).forEach(e => e.classList.remove(cls));
  for (const id of ids) { const e = $(`[data-k="${id}"]`, kb); if (e) e.classList.add(cls); }
}
/* next key: yellow, with a bubble above it that names the finger */
function markNext(ids) {
  const kb = $('#kb'); if (!kb) return;
  $$('.next', kb).forEach(e => { e.classList.remove('next'); e.removeAttribute('data-tip'); });
  for (const id of ids) {
    const e = $(`[data-k="${id}"]`, kb);
    if (e) { e.classList.add('next'); e.dataset.tip = FINGERS[KEYS[id].f].short; }
  }
}

/* ---------- hands: one picture of a left hand, mirrored for the right ---------- */
/* fingertip centres in % of img/hand.png (left hand) */
const HAND_TIPS = {pinky:[4.5, 24.5], ring:[26, 9.5], middle:[46.5, 4], index:[72, 13], thumb:[93.5, 54.5]};
const fid = (side, t) => t === 'thumb' ? 'th' : (side === 'L' ? 'l' : 'r') + t[0];
function handHTML(side) {
  return `<div class="hand ${side === 'L' ? 'left' : 'right'}" aria-hidden="true"><img src="img/${document.body.classList.contains('code-theme') ? 'hand-normal' : 'hand'}.png" alt="" draggable="false">${Object.entries(HAND_TIPS).map(([t, [x, y]]) => {
    const f = fid(side, t);
    return `<span class="dot" data-f="${f}" style="left:${side === 'L' ? x : 100 - x}%;top:${y}%">${esc(HOME[f])}</span>`;
  }).join('')}</div>`;
}
function paintHands(labels, active) {
  $$('.hand .dot').forEach(d => {
    const f = d.dataset.f;
    d.textContent = labels[f] || '';
    d.classList.toggle('on', active.has(f));
  });
}
const boardHTML = extra => `<section class="board"><div class="hand-l">${handHTML('L')}</div><div class="kbw">${kbHTML(extra)}</div><div class="hand-r">${handHTML('R')}</div></section>`;

/* ---------- lessons: characters, fingers, drill generator ---------- */
const disp = c => c === ' ' ? 'Space' : c.toUpperCase();
function keysOf(chars) {
  const out = new Set();
  for (const c of chars) {
    const st = stepsFor(c); if (!st) continue;
    for (const s of st) { out.add(s.key); if (s.shift) out.add(shiftKeyFor(s.key)); if (s.opt) out.add(optKeyFor(s.key)); }
  }
  return out;
}
const lessonChars = l => l.n <= 3 ? l.pool : l.chars;
const lessonLang = l => l.czOnly ? 'cz' : store.lang;
function allowedFor(l) { return (l.pool && l.n <= 3 ? l.pool : learnedUpTo(l.n)) + (l.extra || ''); }
function fingerRows(l) {
  const m = {};
  for (const c of lessonChars(l)) {
    const st = stepsFor(c); if (!st) continue;
    const k = st[st.length - 1].key;
    (m[KEYS[k].f] = m[KEYS[k].f] || []).push(disp(c));
  }
  if (l.n <= 3) m.th = ['Space'];
  if (l.n === 12) { m.lp = ['Left Shift', ...(m.lp || [])]; m.rp = ['Right Shift', ...(m.rp || [])]; }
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
  const pool = WORDS[lessonLang(l)].filter(w => [...w].every(c => set.has(c)));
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
    /* Capital Č, Ř, Á… need the dead key, which only lesson 14 teaches. */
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

/* ---------- typing engine ---------- */
let S = null, tick = 0;
function textHTML(chars) {
  let html = '', word = '';
  for (const c of chars) {
    word += `<i${c === ' ' ? ' class="sp"' : ''}>${esc(c)}</i>`;
    if (c === ' ') { html += `<span class="w">${word}</span>`; word = ''; }
  }
  if (word) html += `<span class="w">${word}</span>`;
  return html;
}
/* kód: každý znak je <i>, řádky jsou <div>; od explAt dál je věta s vysvětlením */
function codeHTML(chars, explAt) {
  let html = '<div class="ln">';
  chars.forEach((c, i) => {
    if (i === explAt) html += '</div><p class="xl">What it does</p><div class="ln expl">';
    if (c === '\n') html += '<i class="nl">⏎</i></div><div class="ln">';
    else html += `<i${c === ' ' ? ' class="sp"' : ''}>${esc(c)}</i>`;
  });
  return html + '</div>';
}
/* opts: text, onDone(result), limit (seconds, time mode), more() (more text for time mode) */
function startPlay(opts) {
  stopPlay();
  $$('.modal').forEach(m => m.remove());
  S = Object.assign({pos:0, errs:0, ok:0, t0:0, t1:0, bad:new Set(), twin:0, done:false, composing:false, log:[]}, opts);
  S.chars = [...S.text];
  const tb = $('#tb');
  tb.innerHTML = S.code ? codeHTML(S.chars, S.explAt == null ? -1 : S.explAt) : textHTML(S.chars);
  tb.classList.toggle('code', !!S.code);
  tb.classList.toggle('short', !!S.code || (!S.limit && S.chars.length < 140));
  S.spans = [...tb.querySelectorAll('i')];
  S.spans[0].classList.add('cur');
  tb.scrollTop = 0;
  warn('');
  showNext(); hud();
  tick = setInterval(hud, S.limit ? 100 : 250);
}
function stopPlay() { clearInterval(tick); S = null; trap.blur(); }
function moreText() {
  const add = [...S.more()];
  $('#tb').insertAdjacentHTML('beforeend', textHTML(add));
  S.chars.push(...add);
  S.spans = [...$('#tb').querySelectorAll('i')];
}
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
const elapsed = () => S.t0 ? (performance.now() - S.t0) / 1000 : 0;
function typeChar(c) {
  if (c === '\r') c = '\n';
  if (c === '\t' || (c === '\n' && !S.code) || S.done) return;
  if (!S.t0) S.t0 = performance.now();
  if (S.limit && elapsed() >= S.limit) return finish();
  const exp = S.chars[S.pos];
  const span = S.spans[S.pos];
  const t = performance.now() - S.t0;
  if (c === exp) {
    S.ok++;
    S.log.push({t, ok:true, ch:exp});
    span.classList.remove('cur', 'bad', 'shake');
    span.classList.add(S.bad.has(S.pos) ? 'fix' : 'ok');
    S.pos++;
    sClick();
    /* auto-indent: after Enter the leading spaces of the next code line are filled in for you */
    if (S.code && exp === '\n') while (S.chars[S.pos] === ' ') { S.spans[S.pos].classList.add('ok'); S.pos++; }
    if (S.limit && S.chars.length - S.pos < 200) moreText();
    if (S.pos >= S.chars.length) return finish();
    S.spans[S.pos].classList.add('cur');
    scrollCur();
  } else {
    S.errs++;
    S.log.push({t, ok:false, ch:exp});
    S.bad.add(S.pos);
    span.classList.remove('shake'); void span.offsetWidth; span.classList.add('bad', 'shake');
    sErr();
    const fl = $('#flash'); fl.classList.add('on'); setTimeout(() => fl.classList.remove('on'), 60);
    if (QWERTY_TWIN[exp] === c && ++S.twin >= 2) warn('Looks like the English keyboard layout is on. Switch to Czech: globe key (bottom left) or Ctrl + Space.');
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
const deadName = shift => shift ? 'ˇ' : '´';
function showNext() {
  const hint = $('#hint'); if (!S || !hint) return;
  const ch = S.chars[S.pos];
  const steps = ch == null ? null : stepsFor(ch);
  if (!steps) { markNext([]); hint.innerHTML = ''; paintHands(HOME, new Set()); return; }
  const step = steps[S.composing && steps.length > 1 ? 1 : 0];
  const ids = [step.key];
  const f = KEYS[step.key].f;
  const active = new Set([f]);
  let sh = null, modLabel = '⇧', modName = 'Shift';
  if (step.shift) sh = shiftKeyFor(step.key);
  else if (step.opt) { sh = optKeyFor(step.key); modLabel = '⌥'; modName = 'Option'; }
  if (sh) { ids.push(sh); active.add(KEYS[sh].f); }
  markNext(ids);
  const labels = Object.assign({}, HOME);
  labels[f] = step.key === 'sp' ? '␣' : step.key === 'dead' ? deadName(step.shift) : disp(KEYS[step.key].base);
  if (sh) labels[KEYS[sh].f] = modLabel;
  paintHands(labels, active);
  /* words only where it is not obvious: Shift and two-step letters */
  let h = '';
  if (steps.length > 1) {
    const d = steps[0], letter = steps[1];
    const letterTxt = `<kbd>${esc(disp(KEYS[letter.key].base))}</kbd>${letter.shift ? ' with Shift' : ''}`;
    h = S.composing
      ? `<span>Now ${letterTxt}</span><span class="to">→ ${esc(ch)}</span>`
      : `<span>First <kbd>${deadName(d.shift)}</kbd>${d.shift ? ' (Shift + ´)' : ''}, then ${letterTxt}</span><span class="to">→ ${esc(ch)}</span>`;
  } else if (sh) {
    h = `<span>Hold <kbd>${modLabel} ${modName}</kbd> with your ${FINGERS[KEYS[sh].f].name.toLowerCase()}</span>${step.opt ? `<span class="to">→ ${esc(ch)}</span>` : ''}`;
  }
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
  if (S.limit && S.t0 && !S.done && elapsed() >= S.limit) return finish();
  const {secs, wpm, acc} = stats();
  $('#sw').textContent = wpm;
  $('#sa').textContent = acc + '%';
  $('#st').textContent = S.limit ? fmtTime(Math.ceil(Math.max(0, S.limit - secs))) : fmtTime(secs);
  $('#pg').style.width = (S.limit ? Math.min(1, secs / S.limit) : S.pos / S.chars.length) * 100 + '%';
}
function finish() {
  if (S.done) return;
  S.done = true;
  S.t1 = S.limit ? Math.min(performance.now(), S.t0 + S.limit * 1000) : performance.now();
  clearInterval(tick); hud();
  markNext([]);
  $('#hint').innerHTML = '';
  sWin();
  const r = Object.assign(stats(), {errs: S.errs, log: S.log.slice()});
  const s = S;
  setTimeout(() => { if (S === s) s.onDone(r); }, 350);
}

trap.addEventListener('input', e => { if ((S && S.composing) || e.isComposing) return; flush(); });
trap.addEventListener('compositionstart', () => { if (S) { S.composing = true; showNext(); } });
trap.addEventListener('compositionend', () => { if (S) S.composing = false; setTimeout(() => { flush(); if (S && !S.done) showNext(); }, 0); });
trap.addEventListener('blur', () => { if (S && !S.done) setVeil(true); });
trap.addEventListener('focus', () => setVeil(false));
document.addEventListener('keydown', e => {
  if (e.key && e.key.length === 1 && e.getModifierState && S && !S.done) {
    if (e.getModifierState('CapsLock')) warn('Caps Lock is on. Turn it off.');
    else if (($('#warn') || {}).textContent === 'Caps Lock is on. Turn it off.') warn('');
  }
  if (e.key === 'Enter' && document.activeElement !== trap) {
    const b = $('.modal [data-enter]') || $('[data-enter]');
    if (b && !b.hidden && !e.target.closest('button,a,summary')) { e.preventDefault(); b.click(); }
  } else if (e.key === 'Enter' && S && S.done) {
    const b = $('.modal [data-enter]'); if (b) { e.preventDefault(); b.click(); }
  }
  if (e.key === 'Escape') { const b = $('.modal [data-esc]') || $('#back'); if (b) b.click(); }
});
addEventListener('resize', () => { if (S) scrollCur(); });

/* ---------- result chart ---------- */
/* One point per second: running WPM, raw speed over the last 3 s, errors in that second. */
function chartData(log, D) {
  const n = Math.max(1, Math.ceil(D - 1e-6));
  const okB = new Array(n).fill(0), allB = new Array(n).fill(0), errB = new Array(n).fill(0);
  for (const k of log) {
    const b = Math.min(n - 1, Math.max(0, Math.floor(k.t / 1000)));
    allB[b]++;
    if (k.ok) okB[b]++; else errB[b]++;
  }
  const pts = [];
  let cum = 0;
  for (let i = 1; i <= n; i++) {
    const x = Math.min(i, D);
    cum += okB[i - 1];
    const w0 = Math.max(0, i - 3);
    let win = 0;
    for (let b = w0; b < i; b++) win += allB[b];
    const span = Math.max(0.5, x - w0);
    pts.push({x, sec: i, wpm: Math.round(cum / 5 / (Math.max(0.5, x) / 60)), raw: Math.round(win / 5 / (span / 60)), err: errB[i - 1]});
  }
  return pts;
}
function niceStep(range, maxTicks, steps) {
  for (const s of steps) if (range / s <= maxTicks) return s;
  return steps[steps.length - 1];
}
function drawChart(box, r) {
  const pts = chartData(r.log, r.secs);
  const D = Math.max(r.secs, 1);
  const top = Math.max(20, ...pts.map(p => Math.max(p.wpm, p.raw)));
  const yStep = niceStep(top, 4, [5, 10, 20, 25, 50, 100]);
  const yMax = Math.ceil(top / yStep) * yStep;
  box.innerHTML = `
    <div class="legend">
      <span><i class="ln" style="background:${C_WPM}"></i>WPM</span>
      <span><i class="ln" style="background:${C_RAW}"></i>Raw speed</span>
      <span><i class="pt" style="background:${C_ERR}"></i>Error</span>
    </div>
    <div class="plot"><svg role="img" aria-label="WPM over time, ${pts.length} seconds"></svg><div class="ctip" hidden></div></div>
    <details><summary>Show as table</summary><div class="tw"><table>
      <thead><tr><th>Second</th><th>WPM</th><th>Raw</th><th>Errors</th></tr></thead>
      <tbody>${pts.map(p => `<tr><td>${p.sec}</td><td>${p.wpm}</td><td>${p.raw}</td><td>${p.err}</td></tr>`).join('')}</tbody>
    </table></div></details>`;
  const plot = $('.plot', box), svg = $('svg', plot), tip = $('.ctip', plot);
  let geo = null;
  function render() {
    const W = plot.clientWidth, H = plot.clientHeight;
    if (!W || !H) return;
    const ml = 34, mr = 10, mt = 10, mb = 22, pw = W - ml - mr, ph = H - mt - mb;
    const X = x => ml + x / D * pw, Y = y => mt + ph - y / yMax * ph;
    geo = {X, Y, ml, pw, mt, ph};
    const xStep = niceStep(D, Math.max(2, Math.floor(pw / 64)), [1, 2, 5, 10, 15, 30, 60, 120, 300]);
    let g = '';
    for (let y = 0; y <= yMax; y += yStep) {
      g += `<line class="${y ? 'gl' : 'base'}" x1="${ml}" x2="${ml + pw}" y1="${Y(y)}" y2="${Y(y)}"/>`;
      g += `<text class="ax" x="${ml - 6}" y="${Y(y) + 4}" text-anchor="end">${y}</text>`;
    }
    for (let x = 0; x <= D + 1e-6; x += xStep) g += `<text class="ax" x="${X(x)}" y="${H - 6}" text-anchor="middle">${x}s</text>`;
    const path = key => pts.map((p, i) => `${i ? 'L' : 'M'}${X(p.x).toFixed(1)} ${Y(p[key]).toFixed(1)}`).join('');
    const single = pts.length === 1;
    g += single ? `<circle cx="${X(pts[0].x)}" cy="${Y(pts[0].raw)}" r="4" fill="${C_RAW}"/>` : `<path d="${path('raw')}" stroke="${C_RAW}" class="ln"/>`;
    g += single ? `<circle cx="${X(pts[0].x)}" cy="${Y(pts[0].wpm)}" r="4" fill="${C_WPM}"/>` : `<path d="${path('wpm')}" stroke="${C_WPM}" class="ln"/>`;
    for (const p of pts) if (p.err) g += `<circle class="err" cx="${X(p.x)}" cy="${Y(p.wpm)}" r="${p.err > 1 ? 5 : 4}" fill="${C_ERR}" stroke="${C_SURF}"/>`;
    g += `<g class="hov" visibility="hidden"><line class="cross" y1="${mt}" y2="${mt + ph}"/><circle class="hw" r="5" fill="${C_WPM}" stroke="${C_SURF}"/><circle class="hr" r="5" fill="${C_RAW}" stroke="${C_SURF}"/></g>`;
    g += `<rect class="hit" x="${ml}" y="0" width="${pw}" height="${H}"/>`;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.innerHTML = g;
  }
  function hover(e) {
    if (!geo) return;
    const rect = svg.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const xv = (sx - geo.ml) / geo.pw * D;
    let p = pts[0];
    for (const q of pts) if (Math.abs(q.x - xv) < Math.abs(p.x - xv)) p = q;
    const hv = $('.hov', svg); if (!hv) return;
    hv.setAttribute('visibility', 'visible');
    const cx = geo.X(p.x);
    $('.cross', hv).setAttribute('x1', cx); $('.cross', hv).setAttribute('x2', cx);
    $('.hw', hv).setAttribute('cx', cx); $('.hw', hv).setAttribute('cy', geo.Y(p.wpm));
    $('.hr', hv).setAttribute('cx', cx); $('.hr', hv).setAttribute('cy', geo.Y(p.raw));
    tip.innerHTML = `<b>${p.sec} s</b><span><i style="background:${C_WPM}"></i>WPM ${p.wpm}</span><span><i style="background:${C_RAW}"></i>Raw ${p.raw}</span><span><i class="e" style="background:${C_ERR}"></i>Errors ${p.err}</span>`;
    tip.hidden = false;
    const tw = tip.offsetWidth;
    tip.style.left = Math.max(0, Math.min(rect.width - tw, cx + (cx > rect.width / 2 ? -tw - 12 : 12))) + 'px';
  }
  function leave() { const hv = $('.hov', svg); if (hv) hv.setAttribute('visibility', 'hidden'); tip.hidden = true; }
  svg.addEventListener('pointermove', hover);
  svg.addEventListener('pointerdown', hover);
  svg.addEventListener('pointerleave', leave);
  if (window.ResizeObserver) new ResizeObserver(render).observe(plot);
  render();
}
function missedHTML(log) {
  const c = {};
  for (const k of log) if (!k.ok) c[k.ch] = (c[k.ch] || 0) + 1;
  const top = Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, 3);
  if (!top.length) return '<b>Most missed:</b> nothing. Clean run.';
  return '<b>Most missed:</b> ' + top.map(([ch, n]) => `<span class="mk"><kbd>${esc(ch === ' ' ? 'Space' : ch)}</kbd> ×${n}</span>`).join('');
}

/* ---------- screens ---------- */
function nextLessonN() {
  const l = LESSONS.find(l => !store.lessons[l.n]);
  return l ? l.n : null;
}
/* the new homepage: two big buttons */
function launcher() {
  document.title = SITE_NAME;
  const done = Object.keys(store.lessons).length, cdone = Object.keys(store.code).length;
  app.innerHTML = `<section class="launch"><div class="pair">
    <a class="mode" href="#lessons"><img src="img/hero.jpg" alt="Skeleton hands typing on a keyboard that glows red in a crypt">
      <div class="in"><h1>Type<br>or Die</h1><p>Learn to touch type. 14 lessons and free typing.</p><span class="btn big">Play</span><small>${done} of 14 lessons done</small></div></a>
    <a class="mode code" href="#code"><img src="img/arena.jpg" alt="An underground arena full of skeletons">
      <div class="in"><h1>Type<br>the Code</h1><p>Copy short Python programs and what they do.</p><span class="btn big">Play</span><small>${cdone} of ${CODE_TASKS.length} tasks done</small></div></a>
  </div></section>`;
}
function home() {
  document.title = 'Type or Die';
  const nx = nextLessonN();
  const cta = nx ? `<a class="btn big" href="#lesson-${nx}">${nx === 1 ? 'Start: Lesson 1' : `Continue: Lesson ${nx}`}</a>` : `<a class="btn big" href="#free">Enter the arena</a>`;
  app.innerHTML = `
  <section class="hero"><img src="img/hero.jpg" alt="Skeleton hands typing on a keyboard that glows red in a crypt">
    <div class="in">
      <h1>Type<br>or Die</h1>
      <p>Learn to touch type on your iPad. 14 lessons, each one a level deeper into the underworld.</p>
      <div class="cta">${cta}<a class="btn ghost big" href="#free">Free typing</a></div>
    </div>
  </section>
  <section class="levels"><div class="wrap">
    <div class="sec-h"><h2>Descend into the underworld</h2><p>${Object.keys(store.lessons).length} of 14 lessons done</p></div>
    <div class="grid">${LESSONS.map(l => {
      const best = store.lessons[l.n];
      const keys = lessonChars(l) ? [...lessonChars(l)].map(c => `<kbd>${esc(disp(c))}</kbd>`).join('') : '';
      return `<a class="lvl${l.n === nx ? ' next' : ''}" href="#lesson-${l.n}">
        <img src="${levelImg(l.n)}" alt="${esc(l.place)}" loading="lazy">
        ${best ? skulls(best.s) : ''}
        <div class="meta"><span class="no">Lesson ${l.n} · ${esc(l.place)}</span><h3>${esc(l.title)}</h3><div class="keys">${l.n === 12 ? '<kbd>⇧ Shift</kbd>' : ''}${keys}</div></div>
      </a>`;
    }).join('')}</div>
  </div></section>
  <section class="arena"><img src="img/arena.jpg" alt="An underground arena full of skeletons" loading="lazy">
    <div class="in">
      <h2>Free typing</h2>
      <p>Real texts in Czech or English. Race a word count or the clock, then see your run on a chart.</p>
      <a class="btn big" href="#free">Enter the arena</a>
    </div>
  </section>`;
}

function intro(l) {
  document.title = `Lesson ${l.n}: ${l.title} · Type or Die`;
  onLang = () => intro(l);
  const best = store.lessons[l.n];
  const rows = fingerRows(l);
  app.innerHTML = `
  <section class="intro">
    <div class="art"><img src="${levelImg(l.n)}" alt="${esc(l.place)}"><span>Level ${l.n}: ${esc(l.place)}</span></div>
    <div>
      <p class="crumb">Lesson ${l.n} of 14 · ${LANG_NAME[lessonLang(l)]} words${l.czOnly && store.lang === 'en' ? ' (Czech letters)' : ''}</p>
      <h1>${esc(l.title)}</h1>
      <p class="lead">${esc(l.intro)}</p>
      <p class="tip"><b>Tip:</b> ${esc(l.tip)}</p>
      <dl class="ft">${rows.map(([f, ks]) => `<dt>${FINGERS[f].name}</dt><dd>${ks.map(k => `<kbd>${esc(k)}</kbd>`).join('')}</dd>`).join('')}</dl>
      <div class="go">
        <button class="btn big" id="start" data-enter>Start <small>Enter</small></button>
        ${best ? `<span class="best">Best: ${skulls(best.s)} ${best.wpm} WPM, ${best.acc}%</span>` : ''}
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
    if (l.n > 3) labels[f] = ks.map(k => /Shift$/.test(k) ? '⇧' : k).join(' ');
  }
  paintHands(labels, active);
  $('#start').addEventListener('click', () => { audio(); playLesson(l); });
}

function playLesson(l) {
  document.title = `Lesson ${l.n} · Type or Die`;
  onLang = () => playLesson(l);
  app.innerHTML = playHTML(`Lesson ${l.n}: ${esc(l.title)} <span>· ${esc(l.place)}</span>`) + boardHTML('');
  $('#back').addEventListener('click', () => intro(l));
  bindPlayArea();
  startPlay({text: makeDrill(l), onDone: r => lessonDone(l, r)});
  focusTrap();
  setVeil(document.activeElement !== trap);
}

function playHTML(title, extra, timeMode) {
  return `<section class="play">
    <div class="hud">
      <button class="btn ghost sm" id="back" type="button">← Back</button>
      <h1>${title}</h1>${extra || ''}
      <div class="stats-row">
        <div class="stat"><b id="sw">0</b><span>WPM</span></div>
        <div class="stat"><b id="sa">100%</b><span>accuracy</span></div>
        <div class="stat"><b id="st">0:00</b><span id="stl">${timeMode ? 'time left' : 'time'}</span></div>
      </div>
    </div>
    <div class="prog"><i id="pg"></i></div>
    <div class="tbw"><div class="tb" id="tb"></div><button class="veil" id="veil" type="button" hidden>Tap here and type<small>or press Enter</small></button></div>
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
  const title = s === 3 ? 'Survived without a scratch' : s === 2 ? 'Survived' : 'Barely survived';
  const next = LESSONS[l.n];
  showResult({
    title, skulls: s, r,
    goal: `3 skulls need <b>${g.acc}%</b> accuracy and <b>${g.wpm} WPM</b> (words per minute, 1 word = 5 characters).`,
    buttons: `<button class="btn ghost" id="again" type="button">Again <small>R</small></button>
      ${next ? `<a class="btn" href="#lesson-${next.n}" data-enter>Next: Lesson ${next.n} <small>Enter</small></a>` : `<a class="btn" href="#free" data-enter>Enter the arena <small>Enter</small></a>`}
      <a class="btn ghost" href="#lessons" data-esc>Map</a>`,
    again: () => playLesson(l)
  });
}

function showResult(o) {
  trap.blur();
  const r = o.r;
  const m = document.createElement('div');
  m.className = 'modal';
  m.innerHTML = `<div class="card" role="dialog" aria-modal="true" aria-labelledby="rt">
    <div class="rhead">
      <img src="img/survived.jpg" alt="A skeleton cheering with a keyboard over its head">
      <div><div class="rt"><h2 id="rt">${esc(o.title)}</h2>${o.skulls ? skulls(o.skulls) : ''}</div><p class="goal">${o.goal}</p></div>
    </div>
    <dl class="stats">
      <div><dt>WPM</dt><dd>${r.wpm}</dd></div>
      <div><dt>Accuracy</dt><dd>${r.acc}%</dd></div>
      <div><dt>Errors</dt><dd>${r.errs}</dd></div>
      <div><dt>Time</dt><dd>${fmtTime(r.secs)}</dd></div>
    </dl>
    <div class="chart"></div>
    <p class="missed">${missedHTML(r.log)}</p>
    <div class="btns">${o.buttons}</div>
  </div>`;
  app.appendChild(m);
  drawChart($('.chart', m), r);
  const onKey = e => {
    if (!m.isConnected) return document.removeEventListener('keydown', onKey);
    if ((e.key === 'r' || e.key === 'R') && !e.metaKey && !e.ctrlKey) { e.preventDefault(); again(); }
  };
  const again = () => { document.removeEventListener('keydown', onKey); m.remove(); o.again(); };
  $('#again', m).addEventListener('click', again);
  document.addEventListener('keydown', onKey);
  const first = $('[data-enter]', m); if (first) first.focus({preventScroll: true});
}

/* ---------- free typing ---------- */
let lastText = -1;
function randText() {
  const list = store.lang === 'en' ? EN_TEXTS : CZ_TEXTS;
  let i = rnd(0, list.length - 1);
  if (i === lastText && list.length > 1) i = (i + 1) % list.length;
  lastText = i;
  return list[i];
}
function wordsText(n) {
  const words = [];
  while (words.length < n) words.push(...randText().trim().split(/\s+/));
  /* stop at a sentence end if one is just before the cut, so the text does not end with a stray "We." */
  let end = n;
  for (let i = n - 1; i >= Math.ceil(n * 0.7); i--) if (/[.!?]$/.test(words[i])) { if (n - 1 - i <= 3) end = i + 1; break; }
  let s = words.slice(0, end).join(' ').replace(/[,;:–-]+$/, '');
  if (!/[.!?]$/.test(s)) s += '.';
  return s;
}
const timeChunk = () => randText().trim() + ' ';
const fsize = () => store.fmode === 'time' ? store.ftime : store.fwords;
const recKey = () => `${store.lang}:${store.fmode}:${fsize()}`;
const modeName = () => store.fmode === 'time' ? `${store.ftime} s` : `${store.fwords} words`;
function seg(label, key, opts, cur) {
  return `<div class="seg" role="group" aria-label="${label}">${opts.map(([v, t]) => `<button type="button" data-keep data-${key}="${v}" aria-pressed="${String(v) === String(cur)}">${t}</button>`).join('')}</div>`;
}
function sizeSeg() {
  return store.fmode === 'time'
    ? seg('Seconds', 'size', FTIME.map(v => [v, v + 's']), store.ftime)
    : seg('Words', 'size', FWORDS.map(v => [v, String(v)]), store.fwords);
}
function paintRec() { const e = $('#rec'); if (e) e.textContent = `best ${store.free[recKey()] || 0} WPM · ${modeName()}`; }
function free() {
  document.title = 'Free typing · Type or Die';
  const ctrl = `<div class="ctrl">
      ${seg('Text language', 'lang', [['cz', 'CZ'], ['en', 'EN']], store.lang)}
      ${seg('Mode', 'fmode', [['words', 'Words'], ['time', 'Time']], store.fmode)}
      <span id="sizes">${sizeSeg()}</span>
      <button class="btn ghost sm" id="newt" type="button" data-keep>↻ New</button>
    </div>`;
  app.innerHTML = `<div class="freebg">
  ${playHTML(`Free typing <span id="rec"></span>`, ctrl, store.fmode === 'time')}
  ${boardHTML('')}</div>`;
  $('#back').addEventListener('click', () => { location.hash = 'lessons'; });
  const ctrlEl = $('.ctrl');
  ctrlEl.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.fmode) {
      store.fmode = b.dataset.fmode;
      $$('[data-fmode]', ctrlEl).forEach(x => x.setAttribute('aria-pressed', String(x.dataset.fmode === store.fmode)));
      $('#sizes').innerHTML = sizeSeg();
    } else if (b.dataset.size) {
      if (store.fmode === 'time') store.ftime = +b.dataset.size; else store.fwords = +b.dataset.size;
      $$('[data-size]', ctrlEl).forEach(x => x.setAttribute('aria-pressed', String(x.dataset.size === b.dataset.size)));
    } else if (b.id !== 'newt') return;
    save();
    newFree(true);
  });
  onLang = () => newFree(true);
  bindPlayArea();
  newFree(false);
}
function newFree(focus) {
  paintRec();
  $('#stl').textContent = store.fmode === 'time' ? 'time left' : 'time';
  const timed = store.fmode === 'time';
  const run = {
    text: timed ? timeChunk() + timeChunk() : wordsText(store.fwords),
    limit: timed ? store.ftime : 0,
    more: timeChunk
  };
  const key = recKey(), lang = store.lang, mode = modeName();
  run.onDone = r => {
    const prev = store.free[key] || 0;
    const rec = r.wpm > prev;
    if (rec) { store.free[key] = r.wpm; save(); paintRec(); }
    showResult({
      title: rec ? 'New record' : 'Survived', skulls: 0, r,
      goal: `${mode} · ${LANG_NAME[lang]}. ${rec ? (prev ? `Old record: <b>${prev} WPM</b>.` : 'Your first record here.') : `Your record: <b>${prev} WPM</b>.`}`,
      buttons: `<button class="btn ghost" id="again" type="button">Again <small>R</small></button>
        <button class="btn" type="button" id="nextt" data-enter>New text <small>Enter</small></button>
        <a class="btn ghost" href="#lessons" data-esc>Map</a>`,
      again: () => { startPlay(Object.assign({}, run)); focusTrap(); }
    });
    $('#nextt').addEventListener('click', () => newFree(true));
  };
  startPlay(Object.assign({}, run));
  if (focus) focusTrap();
  setVeil(document.activeElement !== trap);
}

/* ---------- Type the Code ---------- */
const SPECIAL = /[^a-zA-Z0-9 \n]/g;
const codeMode = () => store.cmode;
function codeChars(t) { return [...new Set((t.code.match(SPECIAL) || []))]; }
function codeList() {
  document.title = 'Type the Code · Type or Die';
  onLang = codeList;
  app.innerHTML = `<section class="levels"><div class="wrap">
    <div class="sec-h"><h2>Type the Code</h2><p>${Object.keys(store.code).length} of ${CODE_TASKS.length} tasks done · Python</p></div>
    <p class="lead cl">Copy a short program and a sentence about what it does. Press Enter at the end of a line, the indent comes for free. Characters like <kbd>[</kbd> <kbd>{</kbd> <kbd>#</kbd> <kbd>'</kbd> need <kbd>⌥ Option</kbd>.</p>
    <div class="ctrl">${seg('Mode', 'cmode', [['copy', 'Copy'], ['memory', 'From memory']], store.cmode)}<span class="note" id="cnote"></span></div>
    <div class="grid cgrid">${CODE_TASKS.map((t, i) => {
      const best = store.code[i + 1];
      return `<a class="lvl ctask" href="#code-${i + 1}">${best ? skulls(best.s) : ''}
        <div class="meta"><span class="no">Task ${i + 1}</span><pre>${esc(t.code)}</pre><div class="keys">${codeChars(t).map(c => `<kbd>${esc(c)}</kbd>`).join('')}</div></div></a>`;
    }).join('')}</div></div></section>`;
  const note = () => { $('#cnote').textContent = store.cmode === 'memory' ? 'You type the code, then write what it does yourself.' : 'You type the code and the sentence.'; };
  note();
  $('.ctrl').addEventListener('click', e => {
    const b = e.target.closest('[data-cmode]'); if (!b) return;
    store.cmode = b.dataset.cmode; save(); note();
    $$('[data-cmode]').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.cmode === store.cmode)));
  });
}
function playCode(i) {
  const t = CODE_TASKS[i - 1];
  document.title = `Task ${i} · Type the Code`;
  onLang = () => playCode(i);
  const expl = store.lang === 'en' ? t.en : t.cz;
  const memory = store.cmode === 'memory';
  const ctrl = `<div class="ctrl">${seg('Mode', 'cmode', [['copy', 'Copy'], ['memory', 'From memory']], store.cmode)}</div>`;
  app.innerHTML = playHTML(`Task ${i} <span>· Python</span>`, ctrl) + boardHTML('');
  $('#back').addEventListener('click', () => { location.hash = 'code'; });
  $('.ctrl').addEventListener('click', e => {
    const b = e.target.closest('[data-cmode]'); if (!b) return;
    store.cmode = b.dataset.cmode; save(); playCode(i);
  });
  bindPlayArea();
  const text = memory ? t.code : t.code + '\n' + expl;
  startPlay({code: true, text, explAt: memory ? null : t.code.length + 1, onDone: r => codeDone(i, t, expl, r, memory)});
  focusTrap();
  setVeil(document.activeElement !== trap);
}
function codeDone(i, t, expl, r, memory) {
  const finishUp = () => {
    const s = r.acc >= 97 ? 3 : r.acc >= 90 ? 2 : 1;
    const prev = store.code[i];
    store.code[i] = {s: Math.max(s, prev ? prev.s : 0), wpm: Math.max(r.wpm, prev ? prev.wpm : 0), acc: Math.max(r.acc, prev ? prev.acc : 0)};
    save();
    const next = CODE_TASKS[i];
    showResult({
      title: s === 3 ? 'Clean code' : s === 2 ? 'It runs' : 'Bugs everywhere', skulls: s, r,
      goal: `3 skulls need <b>97%</b> accuracy. ${memory ? 'Speed and accuracy count the code only.' : 'Speed and accuracy count the code and the sentence.'}`,
      buttons: `<button class="btn ghost" id="again" type="button">Again <small>R</small></button>
        ${next ? `<a class="btn" href="#code-${i + 1}" data-enter>Next: Task ${i + 1} <small>Enter</small></a>` : `<a class="btn" href="#code" data-enter>All tasks <small>Enter</small></a>`}
        <a class="btn ghost" href="#code" data-esc>Tasks</a>`,
      again: () => playCode(i)
    });
  };
  if (!memory) return finishUp();
  /* from memory: write your own sentence, then compare with the model one */
  trap.blur();
  const m = document.createElement('div');
  m.className = 'modal';
  m.innerHTML = `<div class="card" role="dialog" aria-modal="true" aria-labelledby="xt">
    <h2 id="xt">What does this code do?</h2>
    <pre class="cpre">${esc(t.code)}</pre>
    <textarea id="mine" rows="3" placeholder="Write it in your own words" autocomplete="off" spellcheck="false"></textarea>
    <div class="btns"><button class="btn" id="chk" type="button">Check</button></div>
  </div>`;
  app.appendChild(m);
  $('#mine', m).focus();
  $('#chk', m).addEventListener('click', () => {
    const mine = $('#mine', m).value.trim();
    $('.card', m).innerHTML = `<h2>Compare</h2>
      <pre class="cpre">${esc(t.code)}</pre>
      <p class="cmp"><b>You wrote</b>${esc(mine || '(nothing)')}</p>
      <p class="cmp"><b>Model answer</b>${esc(expl)}</p>
      <div class="btns"><button class="btn" id="go" type="button" data-enter>Continue <small>Enter</small></button></div>`;
    $('#go', m).addEventListener('click', () => { m.remove(); finishUp(); });
    $('#go', m).focus();
  });
}

/* ---------- keyboard test for the Option characters (#keytest) ---------- */
let keyOff = null;
function keytest() {
  document.title = 'Key test · Type or Die';
  app.innerHTML = `<section class="levels"><div class="wrap kt">
    <h2>Key test</h2>
    <p class="lead cl">Hold <kbd>⌥ Option</kbd> (and Shift if needed) and press a key. This shows what your keyboard really types, so we can fix the table in <code>js/layout.js</code> (OPTION_CHARS).</p>
    <div class="ktbox" id="ktlist"><p>Press a key…</p></div></div></section>`;
  const list = [];
  const on = e => {
    if (['Alt', 'Shift', 'Control', 'Meta'].includes(e.key)) return;
    e.preventDefault();
    list.unshift(`${e.altKey ? '⌥ ' : ''}${e.shiftKey ? '⇧ ' : ''}${e.code}  →  ${e.key}`);
    $('#ktlist').innerHTML = list.slice(0, 14).map(x => `<p>${esc(x)}</p>`).join('');
  };
  document.addEventListener('keydown', on);
  keyOff = () => document.removeEventListener('keydown', on);
}

/* ---------- routing ---------- */
function route() {
  stopPlay();
  onLang = null;
  if (keyOff) { keyOff(); keyOff = null; }
  /* Type the Code has its own look (terminal / editor), Type or Die keeps the horror arcade */
  const isCode = /^(code|keytest)/.test(decodeURIComponent(location.hash.slice(1)));
  document.body.classList.toggle('code-theme', isCode);
  const logo = $('.logo');
  logo.textContent = isCode ? 'Type the Code' : (/^(lessons|lesson-|lekce-|free|volne)/.test(decodeURIComponent(location.hash.slice(1))) ? 'Type or Die' : SITE_NAME);
  logo.setAttribute('href', '#' + (isCode ? 'code' : /^(lessons|lesson-|lekce-|free|volne)/.test(decodeURIComponent(location.hash.slice(1))) ? 'lessons' : ''));
  const h = decodeURIComponent(location.hash.slice(1));
  const m = h.match(/^(?:lesson|lekce)-(\d+)$/);
  if (m && LESSONS[m[1] - 1]) intro(LESSONS[m[1] - 1]);
  else if (h === 'free' || h === 'volne-psani') free();
  else if (h === 'lessons') home();
  else if (h === 'code') codeList();
  else if (/^code-\d+$/.test(h) && CODE_TASKS[+h.slice(5) - 1]) playCode(+h.slice(5));
  else if (h === 'keytest') keytest();
  else launcher();
  window.scrollTo(0, 0);
}
addEventListener('hashchange', route);
route();
}
