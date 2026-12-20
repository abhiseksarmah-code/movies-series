// Combines two copies of the ratings (a phone, GitHub, the Claude version). For each title the newer change wins.
// A removed title is kept as a "gone" marker, so an older copy cannot bring it back.
(function (root) {
  const PEOPLE = ['abhi', 'atrayee'], STATUS = ['watched', 'next', 'skip', 'gone'], ID = /^[a-z0-9-]{1,120}$/;
  const num = (v, lo, hi) => { const n = typeof v === 'string' ? parseFloat(v) : v; return typeof n === 'number' && n >= lo && n <= hi ? n : null; };
  const str = (v, n) => typeof v === 'string' ? v.trim().slice(0, n) : '';
  const time = v => num(v, 0, 9e15) || 0;
  const words = (v, count, len) => Array.isArray(v) ? [...new Set(v.map(x => str(x, len)).filter(Boolean))].slice(0, count) : [];

  function entry(e, key) {
    if (!e || !PEOPLE.includes(e.person) || !ID.test(e.titleId) || !STATUS.includes(e.status) || key !== e.person + '__' + e.titleId) return null;
    const out = { person: e.person, titleId: e.titleId, title: str(e.title, 120), status: e.status, at: time(e.at), mod: time(e.mod) || time(e.at) };
    const s = num(e.stars, 1, 5);
    if (e.status === 'watched' && s) out.stars = Math.round(s);
    if (e.status === 'next') out.askAt = time(e.askAt) || out.at;
    return out;
  }
  function title(t, key) {
    if (!t || !ID.test(key) || !str(t.title, 120)) return null;
    const out = {
      title: str(t.title, 120), year: num(t.year, 1900, 2100), type: t.type === 'movie' ? 'movie' : 'series', lang: str(t.lang, 30), about: str(t.about, 160),
      tags: words(t.tags, 8, 30), imdb: num(t.imdb, 1, 10), rt: num(t.rt, 0, 100), where: words(t.where, 4, 30), imdbOk: !!t.imdbOk, rtOk: !!t.rtOk, at: time(t.at)
    };
    if (num(t.tmdb, 1, 1e9)) out.tmdb = t.tmdb;
    if (PEOPLE.includes(t.foundFor)) { out.foundFor = t.foundFor; out.why = str(t.why, 180); }
    if (time(t.checkedAt)) out.checkedAt = time(t.checkedAt);
    return out;
  }
  const check = (c, key) => c && ID.test(key) ? { imdb: num(c.imdb, 1, 10), rt: num(c.rt, 0, 100), where: words(c.where, 4, 30), at: time(c.at) } : null;

  const KINDS = { entries: [entry, 'mod'], titles: [title, 'at'], checks: [check, 'at'] };
  const empty = () => ({ entries: {}, titles: {}, checks: {} });
  // Everything read from outside goes through the checks above, so a damaged file cannot break the app.
  function tidy(d) {
    const out = empty();
    for (const k in KINDS) for (const id of Object.keys(d?.[k] || {}).sort()) { const v = KINDS[k][0](d[k][id], id); if (v) out[k][id] = v; }
    return out;
  }
  function merge(a, b) {
    const x = tidy(a), y = tidy(b), out = empty();
    for (const k in KINDS) for (const id of [...new Set([...Object.keys(x[k]), ...Object.keys(y[k])])].sort()) {
      const p = x[k][id], q = y[k][id], m = KINDS[k][1];
      out[k][id] = !p ? q : !q ? p : q[m] > p[m] ? q : p;
    }
    return out;
  }
  // What `to` is missing or holds an older copy of.
  function changes(from, to) {
    const x = tidy(from), y = tidy(to), out = [];
    for (const k in KINDS) for (const id in x[k]) if (JSON.stringify(x[k][id]) !== JSON.stringify(y[k][id])) out.push([k, id, x[k][id]]);
    return out;
  }
  const text = d => JSON.stringify(tidy(d), null, 1) + '\n';
  const api = { merge, changes, tidy, text, num, str, words };
  if (typeof module !== 'undefined') module.exports = api; else root.TT_MERGE = api;
})(this);
