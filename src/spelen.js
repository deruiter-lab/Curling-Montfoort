// ---------- startscherm ----------
document.querySelectorAll('.choice').forEach(b => b.onclick = () => { S.role = b.dataset.role; save(); renderNav(); go(S.role === 'speler' ? 'snel' : 'opzet'); });

// ---------- regels in 1 minuut ----------
{
  const box = $('#qcards'), cards = [...box.children];
  const dots = () => { const i = Math.round(box.scrollLeft / (cards[0].offsetWidth + 12)); $('#q-dots').innerHTML = cards.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join(''); return i; };
  box.addEventListener('scroll', () => requestAnimationFrame(dots), { passive: true });
  setTimeout(() => window.cmSwooshWatch(box));
  const to = d => { const i = Math.max(0, Math.min(cards.length - 1, dots() + d)); box.scrollTo({ left: cards[i].offsetLeft - box.offsetLeft - (box.clientWidth - cards[i].offsetWidth) / 2, behavior: 'smooth' }); };
  $('#q-prev').onclick = () => { window.cmSwooshNow(box, 'prev'); to(-1); }; $('#q-next').onclick = () => { window.cmSwooshNow(box, 'next'); to(1); };
  dots();
}

const SPK = '<svg class="spk" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9h3l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/></svg>', STP = '<svg class="spk" viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor"/></svg>';
const lbl = (icon, t) => icon + '<span>' + t + '</span>';

// ---------- welkom voorlezen op het openingsscherm ----------
{
  const btn = $('#welkom-luister'), a = new Audio('audio/start-welkom.mp3'); a.preload = 'none';
  const set = on => { btn.classList.toggle('on', on); btn.innerHTML = on ? lbl(STP, 'Stop') : lbl(SPK, 'Luister'); };
  btn.onclick = e => { e.stopPropagation(); if (!a.paused) { a.pause(); a.currentTime = 0; set(false); } else { a.play().then(() => set(true)).catch(() => set(false)); } };
  a.addEventListener('ended', () => set(false));
  window.addEventListener('hashchange', () => { if (!a.paused) { a.pause(); a.currentTime = 0; set(false); } });
}

// ---------- voorlezen door de spelleider (Azure-stem Fenna) ----------
{
  // fragment -> kaartje (index in #qcards); ingesproken versie 2 (4-12-2026)
  const SEG = [['0-intro', 0], ['1-doel', 0], ['2-veilig', 1], ['3-schuiven', 2], ['4-omenom', 3], ['5-dichtstbij', 4], ['6-tellen', 5], ['7-afsluiting', 5]];
  const SPEAK = new Set([1, 2, 3, 4, 5, 6]); // fragmenten die over één kaartje gaan
  const box = $('#qcards'), cards = [...box.children], allBtn = $('#q-all');
  const audio = new Audio(); audio.preload = 'none';
  let seq = null, cur = -1;
  // eigen animatie: smooth scrollTo met scroll-snap werkt niet op elke telefoon (o.a. iPhone)
  let anim = 0;
  const center = i => {
    const goal = Math.max(0, Math.min(box.scrollWidth - box.clientWidth, cards[i].offsetLeft - box.offsetLeft - (box.clientWidth - cards[i].offsetWidth) / 2));
    const from = box.scrollLeft, t0 = performance.now(), dur = 550, id = ++anim;
    if (Math.abs(goal - from) < 2) return;
    box.style.scrollSnapType = 'none';
    const step = now => {
      if (id !== anim) return;
      const k = Math.min(1, (now - t0) / dur), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      box.scrollLeft = from + (goal - from) * e;
      if (k < 1) requestAnimationFrame(step); else { box.scrollLeft = goal; setTimeout(() => { if (id === anim) box.style.scrollSnapType = ''; }, 80); }
    };
    requestAnimationFrame(step);
  };
  const mark = () => {
    cards.forEach((c, k) => c.classList.toggle('speaking', SPEAK.has(cur) && k === SEG[cur][1]));
    document.querySelectorAll('.qc .listen').forEach(b => { const on = +b.dataset.seg === cur && !audio.paused; b.classList.toggle('on', on); b.innerHTML = on ? lbl(STP, 'Stop') : lbl(SPK, 'Luister'); });
    allBtn.innerHTML = seq ? lbl(STP, 'Stop met uitleggen') : lbl(SPK, 'Laat de spelleider het uitleggen'); allBtn.classList.toggle('on', !!seq);
  };
  const stop = () => { audio.pause(); seq = null; cur = -1; mark(); };
  const play = i => {
    cur = i; audio.src = 'audio/snelstart-' + SEG[i][0] + '.mp3';
    center(SEG[i][1]);
    audio.play().catch(e => { if (cur === i && e.name !== 'AbortError') stop(); }); mark(); // afgebroken door een volgende Luister-knop: niet stoppen
  };
  audio.addEventListener('playing', mark);
  audio.addEventListener('ended', () => { if (seq && cur < SEG.length - 1) setTimeout(() => seq && play(cur + 1), 450); else stop(); });
  allBtn.onclick = () => { if (seq) return stop(); seq = true; play(0); };
  document.querySelectorAll('.qc .listen').forEach(b => b.onclick = () => { const i = +b.dataset.seg; if (cur === i && !audio.paused) return stop(); seq = null; play(i); });
  // alleen echt zelf swipen stopt het meeschuiven, een tikje niet
  box.addEventListener('touchmove', () => { if (seq) { seq = null; anim++; box.style.scrollSnapType = ''; mark(); } }, { passive: true });
  window.addEventListener('hashchange', () => { if (view() !== 'snel') stop(); });
}

// ---------- rode knoppen in de snelstart even breed: de langste tekst bepaalt ----------
{
  const fit = () => {
    const bs = [...document.querySelectorAll('#v-snel .snelbtn')];
    if (!bs.length || !bs[0].offsetParent) return;
    bs.forEach(b => b.style.width = '');
    const w = Math.max(...bs.map(b => b.getBoundingClientRect().width));
    bs.forEach(b => b.style.width = Math.ceil(w) + 'px');
  };
  window.addEventListener('hashchange', () => setTimeout(fit));
  window.addEventListener('resize', fit);
  document.fonts && document.fonts.ready.then(fit);
  setTimeout(fit, 50);
}

// ---------- scorehulp ----------
let step = { s: 'who' }, flash = '', tick = 0, pose = 'scorebord';
const H = () => { S.hulp = S.hulp || { cur: 'vrij', games: {}, dur: 20 }; return S.hulp; };
const hg = k => { const h = H(); return h.games[k] = h.games[k] || { b: [], acc: 0, since: null }; };
const CN = { g: 'Geel', r: 'Rood' };

// eerste beurt: altijd geel, tenzij de winnaar van de toss rood laat beginnen (st.toss = 'r')
function calcBeurten(bs, eerste) {
  let g = 0, r = 0, starter = eerste === 'r' ? 'r' : 'g';
  const log = bs.map(b => {
    let to = null, pts = 0, next = starter;
    if (b.t === 'win') { to = b.c; pts = b.n + 1; next = b.c; }
    else if (b.t === 'roller') { to = b.c === 'g' ? 'r' : 'g'; pts = b.s === 4 ? 4 : 2; next = b.c; }
    if (to === 'g') g += pts; if (to === 'r') r += pts;
    const e = { ...b, starter, to, pts }; starter = next; return e;
  });
  return { g, r, starter, log };
}
function gameList() {
  const pl = S.plan; if (!pl) return [];
  return pl.slots.flatMap((sl, i) => sl.map(g => ({ g, i }))).filter(({ g }) => pl.mode === 'hussel' || resolved(pl, g).geel != null);
}
function sideNames(k) {
  const pl = S.plan;
  if (k === 'vrij' || !pl) return { g: 'Geel', r: 'Rood', gs: '', rs: '' };
  const g = pl.slots.flat().find(x => 'g' + x.id === k); if (!g) return { g: 'Geel', r: 'Rood', gs: '', rs: '' };
  if (pl.mode === 'hussel') return { g: 'Team geel', r: 'Team rood', gs: g.geel.map(p => pl.players[p]).join(', '), rs: g.rood.map(p => pl.players[p]).join(', ') };
  const rr = resolved(pl, g); if (rr.geel == null) return { g: 'Geel', r: 'Rood', gs: '', rs: '' }; return { g: pl.teams[rr.geel].name, r: pl.teams[rr.rood].name, gs: '', rs: '' };
}
const curGame = () => { const k = H().cur; return k === 'vrij' || !S.plan ? null : (gameList().find(({ g }) => 'g' + g.id === k) || {}).g || null; };
const durOf = k => k === 'vrij' || !S.plan ? H().dur : S.plan.v.dur;
const mmss = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const left = (st, k = H().cur) => durOf(k) * 60000 - (st.acc + (st.since ? Date.now() - st.since : 0));
// laatste beurt is na het verstrijken van de tijd ingevoerd: wedstrijd klaar
const klaar = st => st.b.length > 0 && !!st.b[st.b.length - 1].na && left(st) <= 0;

// signaal als de tijd om is: drie tonen en (op Android) trillen, op elk scherm van de app
function signaal() {
  try { const a = audio(), t = a.currentTime + .05;
    [0, .45, .9].forEach((d, i) => { const o = a.createOscillator(), g = a.createGain(); o.type = 'triangle'; o.frequency.value = i === 2 ? 1175 : 880;
      const len = i === 2 ? .7 : .3; g.gain.setValueAtTime(.0001, t + d); g.gain.exponentialRampToValueAtTime(.6, t + d + .02); g.gain.exponentialRampToValueAtTime(.0001, t + d + len);
      o.connect(g).connect(a.destination); o.start(t + d); o.stop(t + d + len + .05); }); } catch (err) {}
  try { navigator.vibrate && navigator.vibrate([300, 150, 300, 150, 600]); } catch (err) {}
}
let toastT = 0;
function toast(t) { const e = $('#toast'); e.textContent = t; e.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { e.hidden = true; }, 10000); }
// let op alle lopende klokken (twee banen tegelijk), ook als een ander scherm open staat
function bewaakKlok() {
  if (!S.hulp) return; let loopt = false;
  for (const [k, st] of Object.entries(S.hulp.games)) {
    if (!st.since) continue;
    const ms = left(st, k); if (ms > 0) { loopt = true; continue; }
    if (st.om) continue;
    st.om = true; save();
    if (ms < -60000) continue; // app was lang dicht: geen signaal achteraf
    signaal();
    if (!(view() === 'score' && H().cur === k)) { const n = sideNames(k); toast(`De tijd is om: ${n.g} – ${n.r}. Maak de beurt nog af.`); }
  }
  schermAan(loopt);
}
// scherm niet laten uitvallen zolang er een klok loopt (anders geen signaal)
let wl = null, wlBezig = false;
async function schermAan(aan) {
  if (!aan) { if (wl) { wl.release().catch(() => {}); wl = null; } return; }
  if (wl || wlBezig || !navigator.wakeLock || document.visibilityState !== 'visible') return;
  wlBezig = true;
  try { const l = await navigator.wakeLock.request('screen'); wl = l; l.addEventListener('release', () => { if (wl === l) wl = null; }); } catch (err) {}
  wlBezig = false;
}

function renderScore() {
  const h = H();
  if (h.cur !== 'vrij' && !curGame()) h.cur = 'vrij';
  const k = h.cur, st = hg(k), nm = sideNames(k), c = calcBeurten(st.b, st.toss), game = curGame();
  const games = gameList();
  const picker = games.length ? `<select class="picker" id="pick" aria-label="Wedstrijd kiezen"><option value="vrij">Vrij spelen (zonder schema)</option>${games.map(({ g, i }) => {
    const n = sideNames('g' + g.id); return `<option value="g${g.id}" ${k === 'g' + g.id ? 'selected' : ''}>${done(g) ? '✓ ' : ''}${S.plan.mode === 'hussel' ? 'Speelronde' : 'Ronde'} ${i + 1} · ${oneLane(S.plan) ? '' : laneName(g.lane) + ' · '}${esc(n.g)} – ${esc(n.r)}</option>`; }).join('')}</select>` : '';
  let ask = '';
  if (step.s === 'who') ask = `<h3>${klaar(st) ? 'Toch nog een beurt gespeeld? Wie ligt het dichtst bij?' : `Beurt ${st.b.length + 1}: wie ligt het dichtst bij?`}</h3><div class="opts">
      <button class="g" data-a="win-g"><span class="mini g"></span>${esc(nm.g)}</button><button class="r" data-a="win-r"><span class="mini r"></span>${esc(nm.r)}</button>
      <button data-a="zero">Nulscore<small>niemand, of even ver</small></button><button data-a="roller">Roller<small>steen rolde of kantelde</small></button></div>`;
  else if (step.s === 'n') ask = `<h3>Hoeveel ${step.c === 'g' ? 'gele' : 'rode'} stenen liggen op rij het dichtst bij?</h3><div class="opts">${[1, 2, 3, 4].map(n => `<button class="${step.c}" data-a="n-${n}">${n} ${n === 1 ? 'steen' : 'stenen'}<small>${n + 1} punten</small></button>`).join('')}</div><div class="actions"><button data-a="back">‹ Terug</button></div>`;
  else if (step.s === 'rc') ask = `<h3>Wie gooide de roller?</h3><div class="opts"><button class="g" data-a="rc-g"><span class="mini g"></span>${esc(nm.g)}</button><button class="r" data-a="rc-r"><span class="mini r"></span>${esc(nm.r)}</button></div><div class="actions"><button data-a="back">‹ Terug</button></div>`;
  else if (step.s === 'rs') ask = `<h3>Met welke steen van ${esc(nm[step.c])}?</h3><div class="opts"><button data-a="rs-1">1e, 2e of 3e steen<small>tegenpartij 2 punten</small></button><button data-a="rs-4">4e (laatste) steen<small>tegenpartij 4 punten</small></button></div><div class="actions"><button data-a="back">‹ Terug</button></div>`;
  const ms = left(st), over = ms <= 0, af = klaar(st), inSchema = !!game && done(game) && game.sg === c.g && game.sr === c.r;
  const slot = !af ? '' : !game ? `De tijd is om. Eindstand: ${c.g} – ${c.r}.` : inSchema ? 'De tijd is om en de uitslag staat in het schema.' : 'De tijd is om. Zet de uitslag in het schema.';
  $('#t-score').innerHTML = `<div class="card"><h2>Scorehulp</h2>${picker}
    <div class="board">
      <div class="tm g"><div class="who"><span class="mini g"></span><span>${esc(nm.g)}${nm.gs ? `<small>${esc(nm.gs)}</small>` : ''}</span></div><div class="pts">${c.g}</div></div>
      <div class="tm r"><div class="who"><span class="mini r"></span><span>${esc(nm.r)}${nm.rs ? `<small>${esc(nm.rs)}</small>` : ''}</span></div><div class="pts">${c.r}</div></div>
    </div>
    <div class="coach"><img id="coachimg" src="img/${over && !flash ? 'horloge' : pose}.webp" alt=""><div class="bubble">${flash || (af ? slot : over ? 'De tijd is om! Maak deze beurt nog af.' : st.b.length ? 'Tik na elke beurt wie het dichtst bij lag. Ik tel mee.' : 'Speel de eerste beurt. Daarna tik je hieronder wie het dichtst bij lag, en ik tel mee.')}</div></div>
    <div class="next" style="margin-top:10px">${af ? `Wedstrijd afgelopen: ${c.g} – ${c.r}` : `<span class="mini ${c.starter}"></span>${esc(nm[c.starter])} begint beurt ${st.b.length + 1}`}</div>
    ${st.b.length || af ? '' : `<div class="tosskeuze"><p id="tossuitleg"><b>Zonder toss begint altijd geel.</b> Toss gespeeld? Dan kiest de winnaar wie begint. Welk team begint?</p><button type="button" class="tosslink" data-toss><span>Zo werkt de toss ›</span></button><div class="opts" role="group" aria-labelledby="tossuitleg">${['g', 'r'].map(x => `<button data-a="toss-${x}" class="${c.starter === x ? 'on' : ''}" aria-pressed="${c.starter === x}"><span class="mini ${x}"></span><span>${esc(nm[x])}</span></button>`).join('')}</div></div>`}
    <div class="timer ${over ? 'over' : ''}"><span class="clock" id="clock">${mmss(ms)}</span>
      ${st.since || st.acc ? `<button data-a="tstart">${st.since ? 'Pauze' : 'Verder'}</button><button data-a="treset">Reset</button>` : `${game ? '' : '<button class="sq" data-a="dmin" aria-label="Minuut minder">−</button><button class="sq" data-a="dplus" aria-label="Minuut meer">+</button>'}<button data-a="tstart">Start tijd</button>`}
      <span class="tmsg" id="tmsg">${af ? 'Tijd om.' : over ? 'Tijd om: maak deze beurt nog af.' : ''}</span></div>
    <div class="ask">${ask}</div>
    ${st.b.length ? `<h3 style="margin-top:16px">Beurten</h3><ul class="log">${c.log.map((e, i) => `<li><span>${i + 1}. ${e.t === 'zero' ? 'Nulscore' : e.t === 'roller' ? `Roller ${esc(nm[e.c])}` : `${esc(nm[e.c])}, ${e.n} op rij`}</span><span>${e.to ? `${esc(nm[e.to])} +${e.pts}` : '0'}</span></li>`).reverse().join('')}</ul>
      <div class="actions"><button data-a="undo">Laatste beurt ongedaan maken</button></div>` : ''}
    ${game ? `<div class="actions"><button class="primary" data-a="save" ${st.b.length ? '' : 'disabled'}>Uitslag in schema zetten (${c.g} – ${c.r})</button><a class="btn" href="#schema">Naar schema</a></div>${done(game) ? `<p class="hint">In het schema staat nu ${game.sg} – ${game.sr}.</p>` : ''}` : `<div class="actions"><button data-a="new" ${st.b.length ? '' : 'disabled'}>Nieuwe wedstrijd</button></div>`}
  </div>`;
  const pk = $('#pick'); if (pk) pk.onchange = () => { H().cur = pk.value; freshHulp(); save(); renderScore(); };
  $('#t-score').querySelectorAll('[data-a]').forEach(b => b.onclick = () => act(b.dataset.a));
  clearInterval(tick);
  if (st.since) tick = setInterval(() => {
    if (view() !== 'score') return clearInterval(tick);
    const m = left(st), cl = $('#clock'); if (!cl) return;
    cl.textContent = mmss(m);
    if (m <= 0 && !cl.parentNode.classList.contains('over')) { flash = ''; renderScore(); }
  }, 500);
}

function act(a) {
  const h = H(), st = hg(h.cur), nm = sideNames(h.cur);
  const add = b => {
    if (left(st) <= 0) b.na = true;
    st.b.push(b); const c = calcBeurten(st.b, st.toss), e = c.log[c.log.length - 1];
    flash = e.t === 'win' ? `Mooi! ${esc(nm[e.to])} krijgt ${e.pts} punten en begint de volgende beurt.` : e.t === 'roller' ? `Roller van ${esc(nm[e.c])}! ${esc(nm[e.to])} krijgt ${e.pts} punten. ${esc(nm[e.c])} begint.` : 'Nulscore: niemand krijgt punten. Hetzelfde team begint opnieuw.';
    if (b.na) { // tijd om en beurt afgemaakt: geen volgende beurt, maar afronden
      const eind = curGame() ? 'De tijd is om: zet de uitslag in het schema.' : `De tijd is om. Eindstand: ${c.g} – ${c.r}.`;
      flash = e.t === 'win' ? `Mooi! ${esc(nm[e.to])} krijgt ${e.pts} punten. ${eind}` : e.t === 'roller' ? `Roller van ${esc(nm[e.c])}! ${esc(nm[e.to])} krijgt ${e.pts} punten. ${eind}` : `Nulscore: niemand krijgt punten. ${eind}`;
    }
    pose = e.t === 'win' ? 'juicht' : e.t === 'roller' ? 'stop' : 'schouders';
    step = { s: 'who' }; save();
  };
  if (a.startsWith('win-')) step = { s: 'n', c: a[4] };
  else if (a.startsWith('n-')) add({ t: 'win', c: step.c, n: +a.slice(2) });
  else if (a === 'zero') add({ t: 'zero' });
  else if (a === 'roller') step = { s: 'rc' };
  else if (a.startsWith('rc-')) step = { s: 'rs', c: a[3] };
  else if (a.startsWith('rs-')) add({ t: 'roller', c: step.c, s: +a.slice(3) });
  else if (a === 'back') step = { s: 'who' };
  else if (a.startsWith('toss-')) { if (a[5] === 'r') st.toss = 'r'; else delete st.toss; save(); }
  else if (a === 'undo') { st.b.pop(); flash = 'Laatste beurt is weggehaald.'; pose = 'denkt'; step = { s: 'who' }; save(); }
  else if (a === 'tstart') { if (st.since) { st.acc += Date.now() - st.since; st.since = null; } else st.since = Date.now(); save(); }
  else if (a === 'treset') { st.acc = 0; st.since = null; st.om = false; st.b.forEach(b => delete b.na); save(); }
  else if (a === 'dmin') { h.dur = Math.max(5, h.dur - 1); save(); }
  else if (a === 'dplus') { h.dur = Math.min(60, h.dur + 1); save(); }
  else if (a === 'new') { h.games.vrij = { b: [], acc: 0, since: null }; flash = ''; pose = 'scorebord'; save(); }
  else if (a === 'save') { const g = curGame(), c = calcBeurten(st.b, st.toss); g.sg = c.g; g.sr = c.r; flash = 'Uitslag staat in het schema.'; pose = 'juicht'; save(); renderNav(); }
  renderScore();
}
