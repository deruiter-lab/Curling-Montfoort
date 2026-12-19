{
// ---------- Telling: geanimeerde voorbeelden ----------
const R = 100, SR = 18, NS = 'http://www.w3.org/2000/svg';
const Y = (x, y) => ({ c: 'g', x, y }), Rd = (x, y) => ({ c: 'r', x, y });
// stenen per voorbeeld in werpvolgorde (geel, rood, geel, ...)
const SC = [
  { t: 'Geel ligt het dichtst bij: 2 punten', s: [Y(70, 60), Rd(95, -10), Y(-100, 70), Rd(-40, 30), Y(-80, -95), Rd(30, -112), Y(14, -10), Rd(110, 40)] },
  { t: 'Drie rode stenen op rij: 4 punten', s: [Y(55, 40), Rd(-20, 85), Y(78, -58), Rd(-45, -25), Y(100, 90), Rd(30, -20), Y(-104, -10), Rd(-8, 12)] },
  { t: 'Geel onderbreekt de reeks: rood 2 punten', s: [Y(-30, -30), Rd(-60, 20), Y(10, -70), Rd(85, -30), Y(-75, 72), Rd(-20, 115), Y(105, 60), Rd(20, 25)] },
  { t: 'Vier gele stenen op rij: maximaal 5 punten', s: [Y(-14, 46), Rd(68, -48), Y(30, -32), Rd(-55, -50), Y(-36, -12), Rd(75, 55), Y(3, 4), Rd(-104, 0)] },
  { t: 'Steen op de rand: telt hij mee?', s: [Y(50, 60), Rd(-30, 85), Y(-104, -30), Rd(110, -60), Y(0, -95), Rd(-99, 25), Y(-90, -95), Rd(60, 105)], edge: true },
  { t: 'Precies even ver: nulscore', s: [Y(0, 70), Rd(0, -70), Y(100, 80), Rd(-100, -80), Y(-105, 60), Rd(105, -50), Y(30, 0), Rd(-30, 0)] },
  { t: 'Geen steen in de cirkel: nulscore', s: [Y(0, -118), Rd(104, -20), Y(-104, 30), Rd(-95, -82), Y(96, 86), Rd(42, 112), Y(-62, 106), Rd(82, -96)] },
  { t: 'Probeer het zelf: gooi de stenen', s: [], free: true }
];
let cur = 0, raf = 0, pos = [];
const box = document.getElementById('sccards');
box.innerHTML = SC.map((sc, i) => `<div class="qc sc" data-i="${i}"><div class="sc-title">${sc.t}</div><div class="ice"><svg class="hs" viewBox="-130 -135 260 290" role="img" aria-label="House met stenen"></svg></div><div class="result" aria-live="polite"></div>${sc.free ? '<div class="sc-ctrl"><button class="sc-go" type="button"></button></div>' : ''}</div>`).join('');
const cards = [...box.children], svgs = cards.map(c => c.querySelector('svg')), ress = cards.map(c => c.querySelector('.result'));
let svg = svgs[0];
const el = (n, a, p) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); (p || svg).appendChild(e); return e; };

function score(st) {
  const v = st.map((s, i) => ({ ...s, i, d: Math.hypot(s.x, s.y) })).filter(s => s.d <= R).sort((a, b) => a.d - b.d);
  if (!v.length) return { zero: 'geen', v };
  if (v.length > 1 && v[0].c !== v[1].c && Math.abs(v[0].d - v[1].d) < 1) return { zero: 'gelijk', v };
  let n = 1; while (n < v.length && v[n].c === v[0].c) n++;
  return { c: v[0].c, n, pts: n + 1, v };
}
const nm = c => c === 'g' ? '<b class="g">Geel</b>' : '<b class="r">Rood</b>';
const NXT = t => `<span class="nxt"><b>Volgende beurt:</b> ${t}.</span>`;
function resultText(r, sc) {
  if (r.zero === 'geen') return 'Geen enkele steen ligt voor meer dan de helft in de cirkel. <b>Nulscore</b>: niemand krijgt punten.' + NXT('hetzelfde team begint opnieuw');
  if (r.zero) return 'De dichtstbijzijnde gele en rode steen liggen precies even ver van het midden. <b>Nulscore</b>: niemand krijgt punten.' + NXT('hetzelfde team begint opnieuw');
  const parts = r.n === 1 ? 'alleen de winnende steen' : ['2', ...Array(r.n - 1).fill('1')].join(' + ');
  let t = `${nm(r.c)} wint de beurt: <b>${r.pts} punten</b> (${parts}).`;
  if (sc.edge) t = 'De gele steen bovenaan telt mee, de rode links niet. ' + `${nm(r.c)} wint de beurt: <b>${r.pts} punten</b>.`;
  return t + NXT(`${r.c === 'g' ? 'geel' : 'rood'} begint`);
}

// kunststof baan: lichte glans, vaste krasjes, rode zijranden, doorlopende middenlijn en T-lijn
const SCR = Array.from({ length: 26 }, (_, i) => { const r = n => ((Math.sin(i * 12.9898 + n * 78.233) * 43758.5453) % 1 + 1) % 1; const x = -118 + r(1) * 236, y = -130 + r(2) * 280, l = 8 + r(3) * 26, a = (r(4) - .5) * .5; return [x, y, x + Math.sin(a) * l, y + Math.cos(a) * l]; });
function drawHouse() {
  svg.innerHTML = '';
  el('rect', { x: -130, y: -135, width: 260, height: 290, fill: '#26345f' });
  el('rect', { x: -122, y: -135, width: 244, height: 290, fill: 'url(#cm-lane)' });
  SCR.forEach(([x1, y1, x2, y2]) => el('line', { x1, y1, x2, y2, stroke: '#9fb3cc', 'stroke-width': .5, opacity: .5 }));
  [[R, '#0A4A9E'], [72, '#fff'], [48, '#E41B23'], [18, '#fff']].forEach(([r, f]) => el('circle', { r, fill: f, opacity: .85 }));
  el('line', { x1: 0, y1: -135, x2: 0, y2: 155, stroke: '#0B1C4D', 'stroke-width': 1, opacity: .5 });
  el('line', { x1: -122, y1: 0, x2: 122, y2: 0, stroke: '#0B1C4D', 'stroke-width': 1, opacity: .5 });
  el('rect', { x: -122, y: -135, width: 244, height: 290, fill: 'url(#cm-gloss)' });
  el('rect', { x: -130, y: -135, width: 8, height: 290, fill: '#E41B23' });
  el('rect', { x: 122, y: -135, width: 8, height: 290, fill: '#E41B23' });
}
// steen van bovenaf: graniet, gekleurde kap met handvat, schaduw; s.rot = draaiing van het handvat
function stone(s, i, cls = '') {
  const rot = s.rot ?? (i * 67 + 20) % 360;
  const g = el('g', { class: 'stone ' + cls, transform: `translate(${s.x} ${s.y}) rotate(${rot})`, 'data-i': i, filter: 'url(#cm-sh)' });
  el('use', { href: s.c === 'g' ? '#st-g' : '#st-r' }, g);
  return g;
}
function drawStones(st, showMeasure) {
  drawHouse();
  const r = score(st);
  const valid = new Set(r.v.map(s => s.i));
  if (showMeasure && r.v.length) {
    const cnt = r.zero ? 0 : r.n;
    r.v.forEach((s, k) => {
      if (k > cnt + 0 && !r.zero) return;
      const counted = k < cnt, breaker = !r.zero && k === cnt;
      if (r.zero === 'gelijk' && k > 1) return;
      el('line', { x1: 0, y1: 0, x2: s.x, y2: s.y, stroke: counted ? (s.c === 'g' ? '#b08400' : '#E41B23') : '#4a5066', 'stroke-width': counted ? 2.2 : 1.4, 'stroke-dasharray': counted ? '' : '4 3' });
      void breaker;
    });
  }
  if (showMeasure && !r.zero) r.v.slice(0, r.n).forEach(s => el('circle', { class: 'glow', cx: s.x, cy: s.y, r: SR + 4, fill: 'none', stroke: s.c === 'g' ? '#F2B705' : '#E41B23', 'stroke-width': 4 }));
  const isFree = svg === svgs[SC.findIndex(x => x.free)];
  st.forEach((s, i) => stone(s, i, (isFree ? 'drag ' : '') + (showMeasure && !valid.has(i) ? 'out' : '')));
  if (isFree) { liveBadges(st); return r; }
  if (showMeasure && !r.zero) r.v.slice(0, r.n + 1).forEach((s, k) => {
    const lx = s.x + (s.x >= 0 ? 22 : -22), ly = s.y - 20;
    el('circle', { cx: lx, cy: ly, r: 7, fill: k < r.n ? '#001A5E' : '#fff', stroke: '#001A5E', 'stroke-width': 1.2 });
    const t = el('text', { x: lx, y: ly, class: 'lbl', fill: k < r.n ? '#fff' : '#001A5E' }); t.textContent = k < r.n ? (k === 0 ? '2' : '+1') : '×';
  });
  return r;
}

// voorbeelden 1-7: direct de eindstand met telling. Laatste kaart: zelf gooien, steen voor steen.
const dot = c => `<span class="sdot ${c}"></span>`;
const fi = SC.findIndex(s => s.free);
let free = [];          // gegooide stenen op de laatste kaart
function nowText(st) {
  const r = score(st);
  if (r.zero === 'geen') return 'Nog geen steen telt mee.';
  if (r.zero) return 'Geel en rood liggen nu precies even ver van het midden.';
  return `${nm(r.c)} ligt nu het dichtst bij het midden.`;
}
// willekeurige landingsplek: soms in het huis, soms ernaast
const BX = 104, BY0 = -117, BY1 = 137;
const clampB = q => { q.x = Math.max(-BX, Math.min(BX, q.x)); q.y = Math.max(BY0, Math.min(BY1, q.y)); return q; };
function landing() {
  const a = Math.random() * Math.PI * 2, d = Math.sqrt(Math.random()) * 125;
  return clampB({ x: Math.round(Math.cos(a) * d), y: Math.round(Math.sin(a) * d) });
}
function badge(s) {
  const ok = Math.hypot(s.x, s.y) <= R, bx = s.x + 15, by = s.y - 15;
  el('circle', { cx: bx, cy: by, r: 6.5, fill: ok ? '#2E7D32' : '#fff', stroke: ok ? '#fff' : '#9aa1b5', 'stroke-width': 1.2 });
  const t = el('text', { x: bx, y: by, class: 'lbl', fill: ok ? '#fff' : '#6b7186' }); t.textContent = ok ? '✓' : '×';
}
// puntenbolletje linksboven bij een steen: +2 voor de winnende steen, +1 voor elke volgende op rij
function ptsBadge(s, txt) {
  const bx = s.x - 15, by = s.y - 15;
  el('circle', { cx: bx, cy: by, r: 7.5, fill: '#001A5E', stroke: '#fff', 'stroke-width': 1.2 });
  const t = el('text', { x: bx, y: by, class: 'lbl', fill: '#fff' }); t.textContent = txt;
}
function liveBadges(st) {
  st.forEach(badge);
  const r = score(st);
  if (!r.zero) r.v.slice(0, r.n).forEach((s, k) => ptsBadge(s, k === 0 ? '+2' : '+1'));
}
function drawFree(anim) {
  svg = svgs[fi];
  if (free.length === 8 && !anim) { ress[fi].innerHTML = resultText(drawStones(free, true), {}) + ' <span class="hint2">Sleep een steen om te zien wat er verandert.</span>'; }
  else {
    drawHouse();
    free.forEach((s, k) => stone(s, k, 'drag' + (Math.hypot(s.x, s.y) <= R ? '' : ' out')));
    liveBadges(free);
    if (anim) stone(anim, free.length);
    const n = free.length, last = free[n - 1];
    ress[fi].innerHTML = n === 0 ? 'Een lege baan. Gooi de stenen één voor één, om en om: geel begint.'
      : `Steen ${n} van 8 ${dot(last.c)} ${Math.hypot(last.x, last.y) <= R ? '<b class="ok">telt mee</b>: hij ligt voor meer dan de helft in de cirkel.' : '<b class="no">telt niet mee</b>: hij ligt niet voor meer dan de helft in de cirkel.'} ${nowText(free)}`;
  }
  const go = cards[fi].querySelector('.sc-go'), n = free.length;
  go.innerHTML = n < 8 ? `${dot(n % 2 ? 'r' : 'g')} Gooi steen ${n + 1} van 8` : '↻ Opnieuw';
}
function throwFree() {
  cancelAnimationFrame(raf);
  if (free.length >= 8) { free = []; return drawFree(); }
  const c = free.length % 2 ? 'r' : 'g', p = landing();
  const dir = Math.random() < .5 ? -1 : 1, rot0 = Math.round(Math.random() * 180);
  const S = { x: p.x - dir * 4, y: 150 }, len = Math.hypot(p.x - S.x, p.y - S.y);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { free.push({ c, ...p, rot: rot0 }); return drawFree(); }
  // recht aanschuiven (hooguit een paar pixels curl); alleen het handvat draait mee
  const at = e => ({ c, x: S.x + (p.x - S.x) * e, y: S.y + (p.y - S.y) * e, rot: rot0 + dir * 110 * e });
  const t0 = performance.now(), DUR = 900;
  let push = null; // { j, from, to, t0 }
  const step = now => {
    let q = Math.min(1, (now - t0) / DUR), e = 1 - (1 - q) ** 3, cur = at(e);
    if (!push) {
      const j = free.findIndex(s => Math.hypot(s.x - cur.x, s.y - cur.y) < 2 * SR);
      if (j >= 0) {
        // botsing: de gegooide steen stopt, de geraakte steen schuift door
        const o = free[j], d = Math.hypot(o.x - cur.x, o.y - cur.y) || 1, n = { x: (o.x - cur.x) / d, y: (o.y - cur.y) / d };
        cur = { ...cur, x: o.x - n.x * 2 * SR, y: o.y - n.y * 2 * SR };
        const D = Math.max(18, Math.min(90, (1 - e) * len * .75 + 12));
        const to = clampB({ x: o.x + n.x * D, y: o.y + n.y * D });
        for (let k = 0; k < 20; k++) { const hit = free.find((s, m) => m !== j && Math.hypot(s.x - to.x, s.y - to.y) < 2 * SR); if (!hit) break; to.x += n.x * 6; to.y += n.y * 6; clampB(to); }
        push = { j, from: { x: o.x, y: o.y }, to, t0: now, stop: cur };
      }
    }
    if (push) {
      const k = Math.min(1, (now - push.t0) / 450), f = 1 - (1 - k) ** 3, o = free[push.j];
      o.x = push.from.x + (push.to.x - push.from.x) * f; o.y = push.from.y + (push.to.y - push.from.y) * f;
      drawFree(push.stop);
      if (k < 1) raf = requestAnimationFrame(step); else { free.push(push.stop); drawFree(); }
      return;
    }
    drawFree(cur);
    if (q < 1) raf = requestAnimationFrame(step); else { free.push(cur); drawFree(); }
  };
  raf = requestAnimationFrame(step);
}
function render(i) {
  if (i === fi) return drawFree();
  svg = svgs[i]; ress[i].innerHTML = resultText(drawStones(SC[i].s, true), SC[i]);
}
cards[fi].querySelector('.sc-go').onclick = throwFree;

// slepen op de laatste kaart: gegooide stenen kun je verschuiven, de telling loopt mee
let drag = null;
const fsvg = svgs[fi];
const pt = e => { const m = fsvg.getScreenCTM().inverse(), p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m); return { x: Math.max(-120, Math.min(120, p.x)), y: Math.max(-125, Math.min(142, p.y)) }; };
fsvg.parentNode.classList.add('nodrag');
fsvg.addEventListener('pointerdown', e => {
  const g = e.target.closest('.stone'); if (!g || g.dataset.i == null || +g.dataset.i >= free.length) return;
  drag = +g.dataset.i; fsvg.setPointerCapture(e.pointerId); e.preventDefault();
});
fsvg.addEventListener('pointermove', e => {
  if (drag == null) return;
  const p = pt(e); free[drag].x = p.x; free[drag].y = p.y; drawFree();
});
const end = () => { drag = null; };
fsvg.addEventListener('pointerup', end); fsvg.addEventListener('pointercancel', end);

// swipen tussen voorbeelden, zoals de snelstart-kaartjes
const active = () => Math.max(0, Math.min(cards.length - 1, Math.round(box.scrollLeft / (cards[0].offsetWidth + 12))));
let st = 0;
box.addEventListener('scroll', () => { clearTimeout(st); st = setTimeout(() => { cur = active(); document.getElementById('sc-dots').innerHTML = SC.map((_, k) => `<i class="${k === cur ? 'on' : ''}"></i>`).join(''); }, 140); }, { passive: true });
window.cmSwooshWatch && window.cmSwooshWatch(box);
const goTo = i => box.scrollTo({ left: cards[i].offsetLeft - box.offsetLeft - (box.clientWidth - cards[i].offsetWidth) / 2, behavior: 'smooth' });
document.getElementById('sc-prev').onclick = () => { window.cmSwooshNow(box, 'prev'); goTo(Math.max(0, active() - 1)); };
document.getElementById('sc-next').onclick = () => { window.cmSwooshNow(box, 'next'); goTo(Math.min(cards.length - 1, active() + 1)); };

// werpen: schuiven vs roller
document.getElementById('th-play').onclick = () => {
  const box = document.querySelector('.throws');
  box.classList.remove('play'); void box.offsetWidth; box.classList.add('play');
};

// inhoudsbalk: markeer het onderdeel dat in beeld is
{ const links = [...document.querySelectorAll('.toc.steps a')], secs = links.map(a => document.getElementById(a.dataset.s));
  // aangetikt onderdeel blijft gemarkeerd tot de gebruiker zelf scrolt; onderaan de pagina is altijd het laatste onderdeel aan de beurt
  let pinned = null;
  const mark = () => {
    if (!secs[0].offsetParent) return;
    let cur = secs[0];
    for (const s of secs) if (s.getBoundingClientRect().top < 140) cur = s;
    if (window.scrollY > 0 && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40) cur = secs[secs.length - 1];
    if (pinned) cur = pinned;
    links.forEach(a => a.classList.toggle('cur', a.dataset.s === cur.id));
  };
  links.forEach((a, i) => a.addEventListener('click', () => { pinned = secs[i]; mark(); }));
  const free = e => { if (!e.target.closest || !e.target.closest('.toc.steps')) pinned = null; };
  ['wheel', 'touchmove', 'mousedown', 'keydown'].forEach(t => window.addEventListener(t, free, { passive: true }));
  window.addEventListener('scroll', () => requestAnimationFrame(mark), { passive: true });
  window.addEventListener('hashchange', () => { if (!/^#r-/.test(location.hash)) pinned = null; setTimeout(mark, 30); }); mark(); }

// werp-animaties starten vanzelf zodra ze in beeld komen
{ const tb = document.querySelector('.throws'); let done = false;
  new IntersectionObserver(es => { if (!done && es.some(x => x.isIntersecting)) { done = true; tb.classList.add('play'); } }, { threshold: .4 }).observe(tb); }

SC.forEach((_, i) => render(i));
document.getElementById('sc-dots').innerHTML = SC.map((_, k) => `<i class="${k === 0 ? 'on' : ''}"></i>`).join('');
}
