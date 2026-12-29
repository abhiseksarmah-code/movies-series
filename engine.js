// How Two Tickets learns. No network, no dependencies.
// Every rating pushes the weight of that title's tags, language and type up (4-5 stars) or down (1-2 stars).
// Each unseen title is scored on how well it lines up with those weights, plus a little for being well reviewed.
(function (root) {
  const STAR = { 1: -1, 2: -0.55, 3: 0.12, 4: 0.65, 5: 1 };
  const SKIP = -0.35, SAVED = 0.25;

  // Titles from the live search only carry genres, while the starter list also has moods and themes.
  // They are compared on genres alone, so neither kind has a head start.
  const GENRE = new Set(['action', 'animation', 'comedy', 'crime', 'drama', 'family', 'fantasy', 'history', 'horror', 'music', 'mystery', 'romance', 'scifi', 'sport', 'thriller', 'war', 'documentary', 'western', 'reality', 'politics', 'talk']);
  const coarse = t => ({ ...t, tags: (t.tags || []).filter(x => GENRE.has(x)) });

  // The type counts for next to nothing: rating more series than movies is not the same as preferring them.
  const feats = t => [...new Set(t.tags || [])].map(x => [x, 1])
    .concat(t.lang ? [['lang:' + t.lang, 0.6]] : [], [['type:' + t.type, 0.05]]);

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
    // A TMDB score from few people is pulled towards the middle.
    const s = t.imdb || (t.score ? (t.score * t.votes + 6.3 * 150) / ((t.votes || 0) + 150) : null);
    const a = s ? (s - 6) / 3.5 : null, b = t.rt ? (t.rt - 50) / 50 : null;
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

  // Any of the chosen genres, any of the chosen services, and the chosen language.
  const matches = (t, { genres, services, lang }) => (!lang || t.lang === lang) && (!genres?.length || t.tags.some(x => genres.includes(x)))
    && (!services?.length || t.where.some(x => services.includes(x)));

  // How well a title fits one person, and which of their ratings says so.
  function scorer(titles, entries) {
    const fine = scorerOn(titles, entries), wide = titles.some(t => t.live) ? scorerOn(titles.map(coarse), entries, coarse) : null;
    return t => t.live ? wide(t) : fine(t);
  }
  function scorerOn(titles, entries, view = t => t) {
    const m = learn(titles, entries);
    // The fewer ratings there are, the more the reviews count.
    const trust = m.seeds.length / (m.seeds.length + 2);
    return t => {
      const v = vec(view(t), m.w), fit = dot(v, m.taste);
      let near = 0, because = null, worst = 0;
      m.seeds.forEach(s => {
        const k = dot(v, s.v) * s.p;
        if (s.p >= 0.6 && k > near) { near = k; because = s; }
        if (k < worst) worst = k;
      });
      const score = trust * (0.55 * fit + 0.45 * near + 0.35 * worst) + (1 - 0.6 * trust) * 0.5 * quality(t);
      return { t, v, score, because: because && near > 0.12 ? { title: because.t.title, stars: because.e.stars } : null };
    };
  }
  // Highest match first, whatever the type.
  const byMatch = (pool, limit) => pool.sort((a, b) => b.score - a.score || a.t.title.localeCompare(b.t.title)).slice(0, limit);
  // The same score as a percentage, so the number on a ticket always agrees with its place in the list.
  const percent = score => Math.max(1, Math.min(99, Math.round(100 / (1 + Math.exp(-5 * (score - 0.36))))));
  const allowed = opts => t => (!opts.type || t.type === opts.type) && matches(t, opts);

  function recommend(titles, entries, opts = {}) {
    const done = new Set(entries.map(e => e.titleId)), score = scorer(titles, entries);
    const pool = titles.filter(t => !done.has(t.id)).filter(allowed(opts)).map(t => { const r = score(t); r.score += opts.boost?.(t) || 0; return r; });
    return byMatch(pool, opts.limit || 13).map(({ t, score, because }) => ({ title: t, score, match: percent(score), because }));
  }

  // For two people: half the average of their scores, half the lower one, so a title one of them would dislike drops.
  // Anything either has watched or turned down is left out. A title one of them already saved gets a push.
  function together(titles, lists, opts = {}) {
    const out = new Set(), saved = new Map(), scores = lists.map(es => scorer(titles, es));
    lists.forEach(es => es.forEach(e => e.status === 'next' ? saved.set(e.titleId, (saved.get(e.titleId) || 0) + 1) : out.add(e.titleId)));
    saved.forEach((n, id) => { if (n === lists.length) out.add(id); }); // both saved it: it is already on the list of what to watch
    const pool = titles.filter(t => !out.has(t.id)).filter(allowed(opts)).map(t => {
      const r = scores.map(f => f(t)), s = r.map(x => x.score);
      return { t, v: r[0].v, score: (opts.boost?.(t) || 0) + 0.5 * s.reduce((a, b) => a + b) / s.length + 0.5 * Math.min(...s) + (saved.has(t.id) ? 0.1 : 0), becauses: r.map(x => x.because) };
    });
    return byMatch(pool, opts.limit || 13).map(({ t, score, becauses }) => ({ title: t, score, match: percent(score), becauses }));
  }

  // The titles most like this one: the same genres, moods and language count most, then reviews.
  // Titles from the live search only have genres, so those are compared on genres alone.
  function similar(titles, t, n = 5, skip = new Set()) {
    const w = idf(titles), full = vec(t, w), rough = vec(coarse(t), w);
    return titles.filter(x => x.id !== t.id && !skip.has(x.id))
      .map(x => ({ x, s: (x.live || t.live ? dot(rough, vec(coarse(x), w)) : dot(full, vec(x, w))) + 0.12 * quality(x) }))
      .sort((a, b) => b.s - a.s || a.x.title.localeCompare(b.x.title)).slice(0, n).map(r => r.x);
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

  // What share of a person's liking goes to each genre. A title's stars are split evenly over its genres,
  // low ratings and refusals count against, and genres that end up at or below zero drop out.
  // genres: {name: [tags]}
  function lean(titles, entries, genres) {
    const byId = new Map(titles.map(t => [t.id, t])), sum = {};
    entries.forEach(e => {
      const t = byId.get(e.titleId), p = e.status === 'next' ? 0 : pull(e); if (!t || !p) return;
      const mine = Object.keys(genres).filter(g => genres[g].some(x => (t.tags || []).includes(x)));
      mine.forEach(g => { sum[g] = (sum[g] || 0) + p / mine.length; });
    });
    const rows = Object.entries(sum).filter(([, v]) => v > 0.001).sort((a, b) => b[1] - a[1]), all = rows.reduce((n, r) => n + r[1], 0);
    return rows.map(([name, v]) => ({ name, share: v / all }));
  }

  // Is it time to ask "did you watch it?"
  const ASK_AFTER = { movie: 3 * 3600e3, series: 48 * 3600e3 };
  const toAsk = (entries, now) => entries.filter(e => (e.status === 'next' && e.askAt && e.askAt <= now) || (e.status === 'watched' && !e.stars));

  const api = { recommend, together, matches, similar, tasteSummary, lean, toAsk, ASK_AFTER, quality };
  if (typeof module !== 'undefined') module.exports = api; else root.TT_ENGINE = api;
})(this);
