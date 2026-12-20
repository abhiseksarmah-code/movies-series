// How Two Tickets learns. No network, no dependencies.
// Every rating pushes the weight of that title's tags, language and type up (4-5 stars) or down (1-2 stars).
// Each unseen title is scored on how well it lines up with those weights, plus a little for being well reviewed.
(function (root) {
  const STAR = { 1: -1, 2: -0.55, 3: 0.12, 4: 0.65, 5: 1 };
  const SKIP = -0.35, SAVED = 0.25;

  const feats = t => [...new Set(t.tags || [])].map(x => [x, 1])
    .concat(t.lang ? [['lang:' + t.lang, 0.6]] : [], [['type:' + t.type, 0.35]]);

  function idf(titles) {
    const n = {};
    titles.forEach(t => feats(t).forEach(([f]) => { n[f] = (n[f] || 0) + 1; }));
    const out = {};
    for (const f in n) out[f] = Math.log(1 + titles.length / n[f]);
    return out;
  }
  function vec(t, w) {
    const v = {}; let s = 0;
    feats(t).forEach(([f, k]) => { v[f] = k * (w[f] || 1); s += v[f] ** 2; });
    s = Math.sqrt(s) || 1;
    for (const f in v) v[f] /= s;
    return v;
  }
  const dot = (a, b) => { let s = 0; for (const f in a) if (b[f]) s += a[f] * b[f]; return s; };
  const pull = e => e.status === 'watched' ? (STAR[e.stars] ?? 0) : e.status === 'skip' ? SKIP : e.status === 'next' ? SAVED : 0;

  function quality(t) {
    const a = t.imdb ? (t.imdb - 6) / 3.5 : null, b = t.rt ? (t.rt - 50) / 50 : null;
    const q = a != null && b != null ? 0.65 * a + 0.35 * b : a ?? b ?? 0.4;
    return Math.max(0, Math.min(1, q));
  }

  // entries: [{titleId, status: 'watched'|'next'|'skip', stars}]
  function learn(titles, entries) {
    const w = idf(titles), byId = new Map(titles.map(t => [t.id, t]));
    const seeds = [], taste = {};
    entries.forEach(e => {
      const t = byId.get(e.titleId), p = pull(e);
      if (!t || !p) return;
      const v = vec(t, w);
      seeds.push({ t, e, p, v });
      for (const f in v) taste[f] = (taste[f] || 0) + p * v[f];
    });
    let n = 0; for (const f in taste) n += taste[f] ** 2;
    n = Math.sqrt(n) || 1;
    for (const f in taste) taste[f] /= n;
    return { w, seeds, taste, rated: entries.filter(e => e.status === 'watched' && e.stars).length };
  }

  // Any of the chosen genres, and any of the chosen services.
  const matches = (t, { genres, services }) => (!genres?.length || t.tags.some(x => genres.includes(x)))
    && (!services?.length || t.where.some(x => services.includes(x)));

  function recommend(titles, entries, opts = {}) {
    const m = learn(titles, entries), done = new Set(entries.map(e => e.titleId));
    // The fewer ratings there are, the more the reviews count.
    const trust = m.seeds.length / (m.seeds.length + 2);
    let pool = titles.filter(t => !done.has(t.id) && (!opts.type || t.type === opts.type)
      && matches(t, opts))
      .map(t => {
        const v = vec(t, m.w), fit = dot(v, m.taste);
        let near = 0, because = null;
        m.seeds.forEach(s => {
          const k = dot(v, s.v) * s.p;
          if (s.p >= 0.6 && k > near) { near = k; because = s; }
        });
        const worst = Math.min(0, ...m.seeds.map(s => dot(v, s.v) * s.p));
        const score = trust * (0.55 * fit + 0.45 * near + 0.35 * worst) + (1 - 0.6 * trust) * 0.5 * quality(t)
          + (opts.boost?.(t) || 0);
        return { t, v, score, fit, because: because && near > 0.12 ? because : null };
      }).sort((a, b) => b.score - a.score || a.t.title.localeCompare(b.t.title));
    // Pick one at a time, marking down titles too close to what is already on the list.
    const out = [], limit = opts.limit || 13;
    while (out.length < limit && pool.length) {
      let best = 0, bestScore = -Infinity;
      pool.slice(0, 30).forEach((c, i) => {
        const same = out.length ? Math.max(...out.slice(-12).map(o => dot(c.v, o.v))) : 0;
        const s = c.score - 0.22 * same;
        if (s > bestScore) { bestScore = s; best = i; }
      });
      out.push(pool.splice(best, 1)[0]);
    }
    return out.map(({ t, score, because }) => ({
      title: t, score, because: because && {
        title: because.t.title, stars: because.e.stars,
        shared: (t.tags || []).filter(x => because.t.tags.includes(x)).sort((a, b) => (m.taste[b] || 0) - (m.taste[a] || 0)).slice(0, 3)
      }
    }));
  }

  // The tags pulling hardest in each direction, for the "what it has learned" panel.
  function tasteSummary(titles, entries, n = 6) {
    const { taste } = learn(titles, entries.filter(e => e.status === 'watched' || e.status === 'skip'));
    const rows = Object.entries(taste).filter(([f]) => !f.startsWith('type:'))
      .map(([f, v]) => ({ name: f.replace('lang:', ''), v })).sort((a, b) => b.v - a.v);
    const max = Math.max(0.001, ...rows.map(r => Math.abs(r.v)));
    const scale = r => ({ name: r.name, pct: Math.round(Math.abs(r.v) / max * 100) });
    return { likes: rows.filter(r => r.v > 0.03).slice(0, n).map(scale), avoids: rows.filter(r => r.v < -0.03).reverse().slice(0, 3).map(scale) };
  }

  // Is it time to ask "did you watch it?"
  const ASK_AFTER = { movie: 3 * 3600e3, series: 48 * 3600e3 };
  const toAsk = (entries, now) => entries.filter(e => (e.status === 'next' && e.askAt && e.askAt <= now) || (e.status === 'watched' && !e.stars));

  const api = { recommend, matches, tasteSummary, toAsk, ASK_AFTER, quality };
  if (typeof module !== 'undefined') module.exports = api; else root.TT_ENGINE = api;
})(this);
