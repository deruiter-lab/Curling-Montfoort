// Rekenkern Curling Montfoort toernooi
const CM = (() => {
  const UITLEG = 5, MIND = 10, HARDMIN = 9, MAXD = 25, MAXP = 40;
  const DEFAULT_N = p => p <= 10 ? 2 : p <= 13 ? 3 : p <= 18 ? 4 : p <= 22 ? 5 : p <= 27 ? 6 : 8;

  function timing(T, rounds, fixedW) {
    const per = (T - UITLEG) / rounds;
    const ws = fixedW ? [fixedW] : [5, 4, 3, 2];
    for (const w of ws) {
      const d = Math.floor(per - w);
      if (d >= MIND) return d > MAXD ? { dur: MAXD, w, over: true } : { dur: d, w, over: false };
    }
    const w = ws[ws.length - 1], d = Math.floor(per - w);
    return d >= HARDMIN ? { dur: d, w, over: false } : null;
  }

  function sizes(P, N) {
    const b = Math.floor(P / N), r = P % N;
    return Array.from({ length: N }, (_, i) => b + (i < r ? 1 : 0));
  }
  function validN(P, N) {
    const s = sizes(P, N);
    if (s.some(x => x < 2 || x > 5)) return false;
    const fives = s.filter(x => x === 5).length;
    return !(N > 2 && N !== 8 && fives > N / 2);
  }

  // alle paren, k keer (bij herhaling thuis/uit gewisseld)
  function pairs(ids, k) {
    const out = [];
    for (let rep = 0; rep < k; rep++)
      for (let i = 0; i < ids.length; i++)
        for (let j = i + 1; j < ids.length; j++)
          out.push({ a: rep % 2 ? ids[j] : ids[i], b: rep % 2 ? ids[i] : ids[j], rep });
    return out;
  }

  // cirkelmethode: rondes waarin elk team hooguit 1x speelt (bij oneven aantal rust er 1)
  function circle(ids, k) {
    const t = ids.slice(); if (t.length % 2) t.push(null);
    const n = t.length, rounds = [];
    for (let rep = 0; rep < k; rep++) {
      const a = t.slice();
      for (let r = 0; r < n - 1; r++) {
        const rd = [];
        for (let i = 0; i < n / 2; i++) {
          const x = a[i], y = a[n - 1 - i];
          if (x === null || y === null) continue;
          const flip = (r + rep) % 2 === 1;
          rd.push({ a: flip ? y : x, b: flip ? x : y, rep });
        }
        rounds.push(rd);
        a.splice(1, 0, a.pop());
      }
    }
    return rounds;
  }
  function schedule(ids, k, L) {
    if (Math.floor(ids.length / 2) <= L) return circle(ids, k);
    return pack(pairs(ids, k), L);
  }

  // verdeel wedstrijden over tijdsloten met max L tegelijk; rust zo eerlijk mogelijk
  function pack(matches, L) {
    let rem = matches.map((m, i) => ({ ...m, idx: i }));
    const last = {}, played = {}, slots = [];
    const sc = (m, s) => {
      const minRep = Math.min(...rem.map(x => x.rep));
      const w = t => s - (last[t] ?? -2);
      return Math.min(w(m.a), 4) + Math.min(w(m.b), 4) - 0.3 * ((played[m.a] || 0) + (played[m.b] || 0))
        - 100 * (m.rep - minRep) - m.idx * 1e-4;
    };
    while (rem.length) {
      const s = slots.length;
      let best = null, bs = -Infinity;
      for (let i = 0; i < rem.length; i++) {
        const si = sc(rem[i], s);
        if (L === 1 || rem.length === 1) { if (si > bs) { bs = si; best = [rem[i]]; } continue; }
        let paired = false;
        for (let j = i + 1; j < rem.length; j++) {
          const x = rem[i], y = rem[j];
          if (x.a === y.a || x.a === y.b || x.b === y.a || x.b === y.b) continue;
          paired = true;
          const v = si + sc(y, s) + 50;
          if (v > bs) { bs = v; best = [x, y]; }
        }
        if (!paired && si > bs) { bs = si; best = [rem[i]]; }
      }
      for (const m of best) { last[m.a] = last[m.b] = s; played[m.a] = (played[m.a] || 0) + 1; played[m.b] = (played[m.b] || 0) + 1; }
      slots.push(best);
      rem = rem.filter(m => !best.includes(m));
    }
    return slots;
  }

  // kleuren: geel naar team dat het minst geel had
  function colour(slots) {
    const g = {}, r = {};
    for (const sl of slots) for (const m of sl) {
      const ga = g[m.a] || 0, gb = g[m.b] || 0;
      let geel = m.a, rood = m.b;
      if (gb < ga || (gb === ga && (r[m.b] || 0) > (r[m.a] || 0))) { geel = m.b; rood = m.a; }
      g[geel] = (g[geel] || 0) + 1; r[rood] = (r[rood] || 0) + 1;
      m.geel = geel; m.rood = rood;
    }
    // bijschaven: niemand meer dan 1 keer vaker geel dan rood (of andersom)
    const ms = slots.flat(), d = t => (g[t] || 0) - (r[t] || 0), ids = [...new Set(ms.flatMap(m => [m.a, m.b]))];
    for (let guard = 0; guard < 200; guard++) {
      const hi = ids.find(t => d(t) >= 2), from = hi ?? ids.find(t => d(t) <= -2);
      if (from === undefined) break;
      const up = hi !== undefined, seen = { [from]: null }, queue = [from]; let end;
      while (queue.length && end === undefined) {
        const t = queue.shift();
        for (const m of ms) {
          const a = up ? m.geel : m.rood, b = up ? m.rood : m.geel;
          if (a !== t || b in seen) continue;
          seen[b] = m; queue.push(b);
          if (up ? d(b) < 0 : d(b) > 0) { end = b; break; }
        }
      }
      if (end === undefined) break;
      for (let t = end; seen[t]; ) {
        const m = seen[t], prev = up ? m.geel : m.rood;
        g[m.geel]--; r[m.rood]--; [m.geel, m.rood] = [m.rood, m.geel]; g[m.geel] = (g[m.geel] || 0) + 1; r[m.rood] = (r[m.rood] || 0) + 1;
        t = prev;
      }
    }
    return slots;
  }

  const LANES = ['blauw', 'rood'];

  // ---------- varianten ----------
  function variants(P, L, T) {
    const out = [];
    if (P < 4) return out;
    for (let N = 2; N <= 8; N++) {
      if (N === 7 || !validN(P, N)) continue; // 7 teams vervalt (besluit): 28-31 spelers worden 8 teams
      const sz = sizes(P, N), ids = [...Array(N).keys()];
      const lanesUsed = Math.min(L, Math.floor(N / 2));
      // iedereen tegen iedereen, 1-3 keer
      for (let k = (N === 2 ? 2 : 1); k <= 3; k++) {
        const slots = schedule(ids, k, lanesUsed);
        const t = timing(T, slots.length);
        if (!t) continue;
        out.push({ kind: 'rr', N, k, sizes: sz, rounds: slots.length, ...t, games: k * (N - 1), lanesUsed });
      }
      // poules (alleen 2 banen, even aantal teams, min 6)
      if (L === 2 && N % 2 === 0 && N >= 6) {
        const p = N / 2, pg = p * (p - 1) / 2;
        for (const fin of [true, false]) {
          const rounds = pg + (fin ? Math.ceil(p / 2) : 0);
          const t = timing(T, rounds);
          if (!t) continue;
          out.push({ kind: 'poule', N, fin, sizes: sz, rounds, ...t, games: (p - 1) + (fin ? 1 : 0), lanesUsed: 2 });
        }
      }
      // husselvorm
      if (N <= 4) {
        const g = Math.min(L, Math.floor(N / 2));
        const playShare = sizes(P, N).slice(0, 2 * g).reduce((a, b) => a + b, 0) / P;
        for (let R = 2; R <= 12; R++) {
          const t = timing(T, R, 5);
          if (!t) continue;
          out.push({ kind: 'hussel', N, sizes: sz, rounds: R, ...t, games: R * playShare, lanesUsed: g, playShare });
        }
      }
    }
    for (const v of out) {
      v.netto = Math.round(v.games * v.dur);
      let s = v.netto;
      if (v.over) s -= 1000;
      if (v.dur < MIND) s *= 0.9;
      if (v.N === DEFAULT_N(P)) s += 3;
      if (v.kind === 'hussel') s += v.N === 2 ? 2000 : -1000;
      if (v.kind === 'poule' && v.fin) s += 1;
      v.score = s;
      v.label = label(v);
    }
    out.sort((a, b) => b.score - a.score);
    // dubbele varianten (zelfde soort + N) inkorten tot beste
    const seen = new Set(), res = [];
    for (const v of out) {
      const key = v.kind + v.N + (v.kind === 'poule' ? v.fin : '');
      if (seen.has(key)) continue;
      seen.add(key); res.push(v);
    }
    const ok = res.filter(v => !v.over);
    return (ok.length ? ok : res);
  }

  function label(v) {
    if (v.kind === 'rr') return v.N === 2 ? `${v.k}× tegen elkaar` : v.k === 1 ? 'Iedereen tegen iedereen' : `${v.k}× iedereen tegen iedereen`;
    if (v.kind === 'poule') return v.fin ? 'Poule per baan + finales' : 'Poule per baan';
    return 'Husselvorm';
  }

  // ---------- schema bouwen ----------
  function shuffle(a, rnd = Math.random) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  function makeTeams(players, N, rnd) {
    const sz = sizes(players.length, N), sh = shuffle(players.map((_, i) => i), rnd);
    let k = 0;
    return sz.map((s, i) => ({ name: `Team ${i + 1}`, players: sh.slice(k, k += s) }));
  }

  function build(v, players, rnd = Math.random) {
    let id = 0;
    const g = (lane, geel, rood, extra = {}) => ({ id: id++, lane, geel, rood, sg: null, sr: null, ...extra });
    if (v.kind === 'rr') {
      const ids = [...Array(v.N).keys()];
      const slots = colour(schedule(ids, v.k, v.lanesUsed));
      return { mode: 'team', teams: makeTeams(players, v.N, rnd), slots: slots.map(sl => sl.map((m, i) => g(LANES[i], m.geel, m.rood, { phase: 'rr' }))) };
    }
    if (v.kind === 'poule') {
      const p = v.N / 2, A = [...Array(p).keys()], B = A.map(x => x + p);
      const sa = colour(schedule(A, 1, 1)), sb = colour(schedule(B, 1, 1));
      const slots = sa.map((sl, i) => [g('blauw', sl[0].geel, sl[0].rood, { phase: 'poule', poule: 0 }), g('rood', sb[i][0].geel, sb[i][0].rood, { phase: 'poule', poule: 1 })]);
      if (v.fin) {
        const ranks = [...Array(p).keys()].map(i => p - i);
        for (let i = 0; i < ranks.length; i += 2)
          slots.push(ranks.slice(i, i + 2).map((r, j) => g(LANES[j], null, null, { phase: 'final', rank: r })));
      }
      const teams = makeTeams(players, v.N, rnd);
      teams.forEach((t, i) => t.poule = i < p ? 0 : 1);
      return { mode: 'team', teams, slots };
    }
    // husselvorm
    const P = players.length, sz = sizes(P, v.N), gpr = v.lanesUsed;
    const played = Array(P).fill(0), mate = {};
    const key = (a, b) => a < b ? a + '-' + b : b + '-' + a;
    const slots = [];
    for (let r = 0; r < v.rounds; r++) {
      const order = shuffle([...Array(P).keys()], rnd).sort((a, b) => played[a] - played[b]);
      const tsz = sz.slice(0, 2 * gpr), n = tsz.reduce((a, b) => a + b, 0);
      const playing = order.slice(0, n);
      let best = null, bc = Infinity;
      for (let t = 0; t < 400; t++) {
        const sh = shuffle(playing, rnd); let k = 0;
        const teams = tsz.map(s => sh.slice(k, k += s));
        let c = 0;
        for (const tm of teams) for (let i = 0; i < tm.length; i++) for (let j = i + 1; j < tm.length; j++) c += (mate[key(tm[i], tm[j])] || 0) ** 2;
        if (c < bc) { bc = c; best = teams; if (!c) break; }
      }
      for (const tm of best) { for (const p of tm) played[p]++; for (let i = 0; i < tm.length; i++) for (let j = i + 1; j < tm.length; j++) mate[key(tm[i], tm[j])] = (mate[key(tm[i], tm[j])] || 0) + 1; }
      const sl = [];
      for (let i = 0; i < gpr; i++) sl.push(g(LANES[i], best[2 * i], best[2 * i + 1], { phase: 'hussel' }));
      slots.push(sl);
    }
    return { mode: 'hussel', teams: [], slots };
  }

  // ---------- stand ----------
  // matches: [{a:[ids], b:[ids], sa, sb}] ; ids = team- of spelernummers
  function standings(ids, matches, h2h = true) {
    const st = {};
    for (const i of ids) st[i] = { id: i, gs: 0, w: 0, d: 0, l: 0, pts: 0, voor: 0, tegen: 0 };
    for (const m of matches) {
      if (m.sa == null || m.sb == null) continue;
      const res = [[m.a, m.sa, m.sb], [m.b, m.sb, m.sa]];
      for (const [side, f, a] of res) for (const i of side) {
        const s = st[i]; if (!s) continue;
        s.gs++; s.voor += f; s.tegen += a;
        if (f > a) { s.w++; s.pts += 3; } else if (f === a) { s.d++; s.pts += 1; } else s.l++;
      }
    }
    const list = Object.values(st);
    for (const s of list) s.saldo = s.voor - s.tegen;
    const base = (x, y) => y.pts - x.pts || y.saldo - x.saldo || y.voor - x.voor;
    list.sort(base);
    if (!h2h) for (let k = 1; k < list.length; k++) if (list[k].gs && base(list[k - 1], list[k]) === 0) list[k].tie = true;
    if (h2h) {
      // onderling resultaat binnen groepen die op alle drie gelijk staan
      let i = 0;
      while (i < list.length) {
        let j = i + 1;
        while (j < list.length && base(list[i], list[j]) === 0) j++;
        if (j - i > 1) {
          const grp = list.slice(i, j), set = new Set(grp.map(s => s.id));
          const sub = standings([...set], matches.filter(m => set.has(m.a[0]) && set.has(m.b[0])), false);
          const pos = Object.fromEntries(sub.map((s, k) => [s.id, k]));
          const subBase = Object.fromEntries(sub.map(s => [s.id, s]));
          grp.sort((x, y) => base(subBase[x.id], subBase[y.id]));
          list.splice(i, j - i, ...grp);
          // markeer echte gelijke stand (ook onderling gelijk)
          for (let k = i + 1; k < j; k++) if (base(subBase[list[k - 1].id], subBase[list[k].id]) === 0) list[k].tie = true;
          void pos;
        }
        i = j;
      }
    }
    return list;
  }

  return { timing, sizes, validN, variants, build, standings, pack, pairs, schedule, DEFAULT_N, UITLEG, MAXP };
})();
if (typeof module !== 'undefined') module.exports = CM;
