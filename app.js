// Two Tickets: the page itself. titles.js is the starter list, engine.js does the learning,
// merge.js combines copies of the ratings, covers.js finds the pictures.
(() => {
  const { TITLES, makeId } = TT_DATA, { RARE } = TT_RARE, { recommend, together, matches, tasteSummary, lean, toAsk, ASK_AFTER, similar } = TT_ENGINE;
  const { merge, changes, tidy, text, num, str, words } = TT_MERGE, { COVERS, findCover, servers } = TT_COVERS, { PLATFORMS, LANGUAGES } = TT_LIVE;
  const PEOPLE = { abhi: 'Abhi', atrayee: 'Atrayee' }, TABS = ['abhi', 'atrayee', 'both', 'rare'], PAGE = 15;
  const SERVICES = ['Netflix', 'Prime Video', 'JioHotstar', 'Apple TV', 'SonyLIV', 'ZEE5'];
  const GENRES = { Action: ['action'], Animation: ['animation'], Comedy: ['comedy'], Crime: ['crime'], Drama: ['drama'], Family: ['family'], Fantasy: ['fantasy'], History: ['history'], Horror: ['horror'], Music: ['music', 'musical'], Mystery: ['mystery'], Romance: ['romance'], 'Sci-fi': ['scifi'], Sport: ['sport'], Thriller: ['thriller'], War: ['war'] };
  const SORTS = { rated: 'Highest rated first, titles with no ratings yet last', new: 'Latest release first', year: 'Newest year first, best match within it', old: 'Oldest first' };
  const REPO = 'abhiseksarmah-code/movies-series', FILE = 'ratings.json';
  const TAGS = [...new Set(TITLES.flatMap(t => t.tags))];
  const IN_APP = location.hostname === 'appassets.androidplatform.net'; // the Android app serves the page from here
  const phone = window.TwoTicketsApp;                                   // what the Android app offers the page
  const PICTURES = !window.claude;                                      // Claude's page blocks pictures from other sites
  const $ = id => document.getElementById(id);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.8 6 6.5.8-4.8 4.5 1.3 6.5L12 17.3l-5.8 3.3 1.3-6.5L2.7 9.6l6.5-.8z"/></svg>';
  const keep = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };

  const ui = { person: 'abhi', kind: '', genre: '', service: '', lang: '', sort: '', page: 0, shuffle: 0, busy: {} };
  const data = { entries: new Map(), titles: new Map(), checks: new Map() };
  let ready = false, store = null, sample = null, canSearch = false;
  try { const p = localStorage.getItem('tt-person'); if (TABS.includes(p)) ui.person = p; } catch {}
  // Watch Together and Rare Finds are for the two of them; Rare Finds keeps to the researched list in rare.js.
  const rare = () => ui.person === 'rare', both = () => ui.person === 'both' || rare(), who = () => both() ? ['abhi', 'atrayee'] : [ui.person];
  const RARE_IDS = new Set(RARE.map(t => t.id));
  // Filters belong to a person on this device.
  function loadFilters() {
    const f = keep.get('tt-filters-' + ui.person) || {};
    ui.genre = f.genre ?? f.genres?.[0] ?? ''; ui.service = f.service ?? f.services?.[0] ?? ''; ui.kind = ui.person === 'both' ? 'movie' : f.kind || ''; // Watch Together is for movies
    ui.lang = f.lang || ''; ui.sort = SORTS[f.sort] ? f.sort : ''; ui.page = 0;
    if (!GENRES[ui.genre]) ui.genre = '';
  }
  loadFilters();

  /* ---------- saving: shared database inside Claude, this device otherwise ---------- */
  const snapshot = () => { const o = {}; for (const c in data) o[c] = Object.fromEntries(data[c]); return o; };
  function localStore() {
    // The Android app writes to the phone at once. localStorage waits a few seconds, and closing the app in that time would lose a rating.
    const KEY = 'two-tickets', read = () => phone ? phone.load() : localStorage.getItem(KEY);
    const write = s => { if (!phone) localStorage.setItem(KEY, s); else if (!phone.save(s)) throw new Error('not saved'); };
    const fill = d => { const t = tidy(d); for (const c in data) data[c] = new Map(Object.entries(t[c])); };
    let old = {}; try { old = JSON.parse(read()) || {}; } catch {}
    fill(old);
    return {
      async put(c, id, v) { data[c].set(id, v); stale(); write(JSON.stringify(snapshot())); render(); syncSoon(); },
      all(d) { fill(d); stale(); write(JSON.stringify(snapshot())); render(); }
    };
  }
  function sharedStore(db) {
    const heard = new Set();
    const timer = setTimeout(() => notice('Your list is taking a while to load. It will appear when the connection is back.'), 10000);
    for (const c in data) db.collection(c).onSnapshot(snap => {
      data[c] = new Map(snap.docs.map(d => [d.id, d.data()])); stale();
      if (!snap.metadata.fromCache) heard.add(c);
      if (heard.size === Object.keys(data).length) { clearTimeout(timer); if (!ready) { ready = true; notice(''); } }
      if (ready) render();
    }, () => { clearTimeout(timer); notice('Your list could not be loaded. Close the page and open it again.'); });
    return { put: (c, id, v) => db.doc(c + '/' + id).set(v) };
  }
  async function save(fn) {
    try { await fn(); return true; } catch (e) {
      toast(e?.code === 'invalid_argument' ? 'Not saved. Ask the owner to give you edit access from Share.'
        : e?.code === 'quota_exceeded' ? 'Not saved. The list is full.' : 'Not saved. Check your connection and try again.');
      return false;
    }
  }
  async function start() {
    const db = window.claude?.use ? await claude.use('db').catch(() => null) : null;
    if (db) store = sharedStore(db);
    else {
      store = localStore(); ready = true;
      if (!IN_APP) notice('Ratings are kept in this browser only.');
      render();
      // The ratings packed in the app, so a new install has them even without a connection.
      if (IN_APP) await fetch(FILE).then(r => r.json()).then(d => { const all = merge(snapshot(), d); if (changes(all, snapshot()).length) store.all(all); }).catch(() => {});
      sync();
    }
  }
  async function startClaude() {
    sample = window.claude?.use ? await claude.use('sample').catch(() => null) : null;
    if (!sample) return;
    canSearch = !!(await sample.limits().catch(() => null))?.webSearch;
    if (ready) render();
  }

  /* ---------- GitHub: every phone reads ratings.json, and a phone with a key also writes it ---------- */
  const API = `https://api.github.com/repos/${REPO}/contents/${FILE}`;
  const state = { busy: false, again: false, text: '', timer: 0 };
  const key = () => phone?.getKey?.() || '';
  async function readGitHub(token) {
    if (!token) {
      const r = await fetch(`https://raw.githubusercontent.com/${REPO}/main/${FILE}?t=${Date.now()}`, { cache: 'no-store' });
      if (!r.ok) throw { status: r.status };
      return { data: await r.json() };
    }
    const r = await fetch(`${API}?ref=main&t=${Date.now()}`, { cache: 'no-store', headers: { Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json' } });
    if (!r.ok) throw { status: r.status };
    const j = await r.json();
    return { sha: j.sha, data: JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(j.content.replace(/\s/g, '')), c => c.charCodeAt(0)))) };
  }
  async function writeGitHub(token, sha, body) {
    const r = await fetch(API, {
      method: 'PUT', headers: { Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json' },
      body: JSON.stringify({ message: 'Save ratings from a phone', branch: 'main', sha, content: btoa(String.fromCharCode(...new TextEncoder().encode(body))) })
    });
    if (!r.ok) throw { status: r.status };
  }
  async function sync() {
    if (!IN_APP || !ready) return;
    if (state.busy) { state.again = true; return; }
    state.busy = true; state.ok = state.needsKey = false; clearTimeout(state.timer);
    const token = key();
    try {
      for (let turn = 0; ; turn++) {
        const there = await readGitHub(token), all = merge(snapshot(), there.data);
        if (changes(all, snapshot()).length) store.all(all);
        const waiting = changes(all, there.data);
        if (!waiting.length) { state.text = 'Up to date with GitHub.'; state.ok = true; break; }
        if (!token) { const n = waiting.filter(w => w[0] === 'entries').length; state.text = `${n} ${n === 1 ? 'change' : 'changes'} on this phone ${n === 1 ? 'is' : 'are'} not on GitHub yet. Add a key below to save them.`; state.needsKey = true; break; }
        try { await writeGitHub(token, there.sha, text(all)); state.text = 'Saved to GitHub.'; state.ok = true; break; } catch (e) { if (![409, 422].includes(e?.status) || turn > 2) throw e; } // the other phone got there first: read again
      }
    } catch (e) {
      state.needsKey = [401, 403, 404].includes(e?.status) && !!token;
      state.text = e?.status === 401 ? 'GitHub did not accept the key. Make a new one.' : [403, 404].includes(e?.status) && token ? 'This key cannot write to the repository. It needs Contents: Read and write.'
        : e?.status ? 'GitHub did not answer. Trying again next time you open the app.' : 'No connection. Ratings are safe on this phone and sync later.';
    }
    state.busy = false; renderSync();
    if (state.again) { state.again = false; syncSoon(); }
  }
  function syncSoon() { if (IN_APP) { clearTimeout(state.timer); state.timer = setTimeout(sync, 2500); } }

  /* ---------- reading ---------- */
  // Everything known so far: the starter list, titles somebody added, and whatever the live search has brought in.
  let cat = null, rankDirty = true;
  const found2 = new Map(), facts = new Map(Object.entries(keep.get('tt-facts') || {}));
  const stale = (reorder = true) => { cat = null; rankDirty = true; if (reorder) ui.order = null; };
  const nameKey = t => t.type + ':' + t.title.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  function build() {
    const all = new Map(TITLES.map(t => [t.id, t])), names = new Map();
    RARE.forEach(t => all.set(t.id, all.has(t.id) ? { ...all.get(t.id), rare: true, acclaim: t.acclaim } : t)); // a few are in the starter list too
    data.titles.forEach((t, id) => { if (t?.title) all.set(id, { where: [], tags: [], ...t, id }); });
    data.checks.forEach((c, id) => { const t = all.get(id); if (t) all.set(id, { ...t, imdb: c.imdb ?? t.imdb, rt: c.rt ?? t.rt, where: c.where?.length ? c.where : t.where, imdbOk: c.imdb != null || t.imdbOk, rtOk: c.rt != null || t.rtOk, checkedAt: c.at }); });
    all.forEach(t => { const k = nameKey(t); names.set(k, [...(names.get(k) || []), t]); });
    const twin = t => names.get(nameKey(t))?.find(x => x.tmdb === t.tmdb || !x.year || !t.year || Math.abs(x.year - t.year) <= 1);
    const same = new Map(); // a live title that is already here under another id
    found2.forEach((t, id) => { if (all.has(id)) return; const x = twin(t); if (x) { same.set(id, x.id); all.set(x.id, { ...x, tmdb: t.tmdb, poster: t.poster, date: t.date, score: t.score, votes: t.votes }); } else all.set(id, t); });
    facts.forEach((f, id) => { const t = all.get(id); if (t) all.set(id, { ...t, tmdb: f.tmdb, tt: f.tt, date: f.date || t.date, poster: f.poster || t.poster, art: f.art, about: t.live ? f.about || t.about : t.about, where: f.where, from: f.from,
      ...(f.scored ? { imdb: f.imdb ?? t.imdb, rt: f.rt ?? t.rt, imdbOk: f.imdb != null || t.imdbOk, rtOk: f.rt != null || t.rtOk } : {}), score: f.score || t.score }); });
    cat = { list: [...all.values()], all, same };
  }
  const world = () => { if (!cat) build(); return cat; };
  const catalogue = () => world().list;
  const entriesOf = p => [...data.entries.values()].filter(e => e.person === p && e.status !== 'gone');
  const keyOf = (p, id) => p + '__' + id;
  const other = () => ui.person === 'abhi' ? 'atrayee' : 'abhi';
  const titleOf = id => world().all.get(id);
  const filters = () => ({ genres: GENRES[ui.genre] || [], services: ui.service ? [ui.service] : [], lang: ui.lang });

  // IMDb (or TMDB, from 20 votes) and Rotten Tomatoes on one 100-point scale, averaged. null: no ratings yet.
  function rating(t) {
    const v = [t.imdb != null ? t.imdb * 10 : t.score && t.votes >= 20 ? t.score * 10 : null, t.rt].filter(x => x != null);
    return v.length ? v.reduce((a, b) => a + b) / v.length : null;
  }
  // The whole list, highest match first.
  function ranked(list) {
    if (rare()) list = list.filter(t => RARE_IDS.has(t.id));
    const opts = { ...filters(), type: ui.kind, limit: 2000, boost: t => (t.foundFor === ui.person ? 0.12 : 0) + Math.min(0.32, 0.14 * who().reduce((n, p) => n + (liked[p].get(t.id) || 0), 0) / who().length) };
    const r = both() ? together(list, who().map(entriesOf), opts) : recommend(list, entriesOf(ui.person), opts);
    const when = x => x.title.date || (x.title.year || 0) + '-00', by = (a, b) => a < b ? -1 : a > b ? 1 : 0; // sorting is stable, so equal dates stay in match order
    if (ui.sort === 'new') r.sort((a, b) => by(when(b), when(a)));
    if (ui.sort === 'old') r.sort((a, b) => by(when(a), when(b)));
    if (ui.sort === 'year') r.sort((a, b) => (b.title.year || 0) - (a.title.year || 0));
    if (ui.sort === 'rated') r.sort((a, b) => (rating(b.title) ?? -1) - (rating(a.title) ?? -1)); // unrated ones keep their match order at the end
    return r;
  }

  /* ---------- the live search ---------- */
  // Titles that TMDB says go with the ones a person rated highly, with a weight for how strongly.
  const liked = { abhi: new Map(), atrayee: new Map() }, runs = new Map();
  const keys = () => ({ tmdb: phone?.getSecret?.('tmdb') || '', omdb: phone?.getSecret?.('omdb') || '' });
  const live = TT_LIVE.create({
    keys, today: () => { const d = new Date(); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, '0')).join('-'); },
    async get(u, o) {
      for (let n = 0; ; n++) {
        const r = await fetch(u, o);
        if (r.status === 429 && n < 3) { await new Promise(f => setTimeout(f, 1000 * (+r.headers.get('retry-after') || 2))); continue; }
        if (!r.ok) throw { status: r.status };
        return r.json();
      }
    }
  });
  const runKey = () => JSON.stringify([ui.person, ui.kind, ui.genre, ui.lang, ui.service, ui.sort === 'rated' ? '' : ui.sort]);
  const run = () => { const k = runKey(); if (!runs.has(k)) runs.set(k, { page: 0, more: true, busy: false, total: 0 }); return runs.get(k); };
  function bring(titles, on) {
    for (const t of titles) { const old = found2.get(t.id); found2.set(t.id, { ...t, where: [...new Set([...(old?.where || []), ...(on ? [on] : [])])] }); }
  }
  // What TMDB says goes with each favourite. Every highly rated title is followed up once.
  const followed = new Set();
  const favourites = () => who().flatMap(p => entriesOf(p).filter(e => e.stars >= 4).sort((a, b) => b.stars - a.stars || b.at - a.at).slice(0, 14).map(e => [p, e, [p, e.titleId, e.stars].join()])).filter(f => !followed.has(f[2]));
  async function follow() {
    const todo = favourites(); if (!todo.length || !keys().tmdb) return;
    todo.forEach(f => followed.add(f[2]));
    const add = [];
    await Promise.allSettled(todo.map(async ([p, e]) => {
      const t = titleOf(e.titleId); if (!t) return;
      const id = t.tmdb || ids[t.id] || (ids[t.id] = await live.find(t)); if (!id) return;
      const got = await live.like({ type: t.type, tmdb: id }); bring(got);
      got.forEach((g, i) => add.push([p, g.id, (e.stars - 3) / 2 * (1 - i / 40)]));
    }));
    keep.set('tt-ids', ids); stale(false); build();
    add.forEach(([p, id, w]) => { const to = cat.same.get(id) || id; liked[p].set(to, (liked[p].get(to) || 0) + w); });
    if (!ui.page) ui.order = null;
  }
  // Page after page of everything that fits the filters, as far as somebody cares to go.
  async function explore() {
    if (!keys().tmdb || !ready) return;
    const x = run(); if (x.busy || !x.more) return;
    x.busy = true; x.error = ''; status();
    try { await search(x); } catch { x.error = 'The search stopped. Showing what is on this phone.'; } finally { x.busy = false; }
    stale(false);
    render();
  }
  async function search(x) {
    const first = !x.page, people = who(), types = ui.kind ? [ui.kind] : ['movie', 'series'], on = ui.service, sort = ui.sort === 'rated' ? '' : ui.sort; // highest rated sorts what the best-match search brings
    const want = { genre: GENRES[ui.genre]?.[0], lang: ui.lang, platform: on }, jobs = [], following = first ? follow() : null;
    let more = false, total = 0;
    const ask = (type, q) => jobs.push(live.browse({ type, ...want, ...q }).then(b => { bring(b.titles, on); return b; }));
    if (sort === 'new' || sort === 'old') for (const type of types) for (let n = 1; n <= 3; n++) ask(type, { sort, page: x.page + n });
    else if (sort === 'year') { // a year at a time, back from this one
      x.year = (x.year || new Date().getFullYear() + 1) - 1;
      for (const type of types) for (const by of ['popular', 'best']) ask(type, { sort: by, page: 1, inYear: x.year });
    } else {
      for (const type of types) for (const by of ['popular', 'best']) for (let n = 1; n <= 2; n++) ask(type, { sort: by, page: x.page + n });
      // Their favourite genres and languages get a search of their own, so strong matches are not left for later pages.
      if (first && !ui.genre && !ui.lang && !on) for (const p of people) {
        const likes = tasteSummary(catalogue(), entriesOf(p), 8).likes.map(l => l.name).filter(l => LANGUAGES.includes(l) || Object.values(GENRES).some(g => g[0] === l)).slice(0, 4);
        for (const l of likes) for (const type of types) ask(type, { sort: 'best', page: 1, ...(LANGUAGES.includes(l) ? { lang: l } : { genre: l }) });
      }
    }
    const main = types.length * (sort === 'year' ? 2 : sort ? 3 : 4), done = await Promise.allSettled(jobs), bad = done.find(d => d.status === 'rejected')?.reason;
    await following;
    if (done.every(d => d.status === 'rejected')) { x.error = [401, 403].includes(bad?.status) ? 'TMDB did not accept the key. Check it under Setup.' : 'Could not reach TMDB. Showing what is on this phone.'; return; }
    more = sort === 'year' ? x.year > 1920 : done.slice(0, main).some(d => d.value?.more);
    total = types.reduce((n, type, i) => n + (done[i * main / types.length].value?.total || 0), 0);
    x.page += sort && sort !== 'year' ? 3 : 2; x.more = more; if (sort !== 'year') x.total = total || x.total;
    if (first && !ui.page) ui.order = null;
  }
  const ids = keep.get('tt-ids') || {};
  function status() {
    const x = run(), on = !!keys().tmdb;
    const best = SORTS[ui.sort] || (match.size ? 'Best match first' : '');
    $('live').textContent = rare() ? (best || 'Best match first') + '.' : x.error || (x.busy && !x.page ? 'Searching every movie and series…' : on && x.total ? `${best || 'Picked'} from ${x.total.toLocaleString('en')} titles.` : best && best + '.'); 
    $('setup').hidden = !IN_APP || on;
  }
  // Streaming home, scores and full description, fetched as tickets come into view and kept for a week.
  const asking = new Set();
  async function learnMore(t) {
    if (!keys().tmdb || asking.has(t.id)) return;
    const f = facts.get(t.id); if (f && f.cast && f.at > Date.now() - 7 * 864e5 && (f.tried || !keys().omdb || !f.tt)) return; // older lookups had no cast
    asking.add(t.id);
    const d = await live.details(t).catch(() => null);
    if (d) {
      const recs = d.recs || []; delete d.recs; bring(recs); d.similar = recs.map(x => x.id); // the titles themselves are not kept, only which they are
      facts.delete(t.id); facts.set(t.id, d); while (facts.size > 900) facts.delete(facts.keys().next().value);
      clearTimeout(learnMore.t); learnMore.t = setTimeout(() => keep.set('tt-facts', Object.fromEntries(facts)), 800);
      cat = null; const now = titleOf(t.id), el = document.querySelector(`.ticket[data-ticket="${CSS.escape(t.id)}"]`);
      if (now && el && !el.contains(document.activeElement)) el.outerHTML = card(now);
      if (now && $('info').open && $('info').dataset.id === t.id) info(t.id);
    }
    asking.delete(t.id);
  }

  /* ---------- covers ---------- */
  const found = keep.get('tt-covers-2') || {}, broken = new Set(), queue = new Set(), tried = new Set();
  const pics = servers(keep.get('tt-blocked') || {});
  let looking = false;
  // Best picture first. A server that does not answer on this network is passed over.
  const coverOf = t => pics.pick([t.poster, COVERS[t.id], t.art, found[t.id]?.url]);
  function cover(t) {
    if (!PICTURES) return '';
    const u = coverOf(t);
    if (!u && navigator.onLine && !tried.has(t.id) && !(found[t.id]?.at > Date.now() - 7 * 864e5)) { queue.add(t.id); lookNext(); }
    if (u && !pics.proven(u)) { clearTimeout(cover.t); cover.t = setTimeout(slow, 7000); }
    return `<span class="cover" data-cover="${esc(t.id)}"><span>${esc(t.title)}</span>${u ? `<img src="${esc(u)}" alt="" referrerpolicy="no-referrer">` : ''}</span>`;
  }
  const redraw = el => { const t = titleOf(el.dataset.cover); if (t) el.outerHTML = cover(t); };
  async function lookNext() {
    if (looking || !queue.size) return;
    looking = true;
    const id = [...queue][0], t = titleOf(id); queue.delete(id);
    if (t) {
      tried.add(id);
      try {
        const url = await findCover(t, async u => { const r = await fetch(u); if (!r.ok) throw r.status; return r.json(); });
        found[id] = { url, at: Date.now() }; keep.set('tt-covers-2', found);
        if (url) document.querySelectorAll(`[data-cover="${CSS.escape(id)}"]`).forEach(el => { if (!el.querySelector('img')) redraw(el); });
      } catch {} // asked again after Sync, or the next time the app opens
    }
    looking = false; lookNext();
  }
  // A picture that does not load makes way for the next source. Once a server proves blocked, every cover from it moves on.
  function gone(img) {
    const u = img.src, blocked = pics.failed(u), el = img.closest('[data-cover]'); if (el) redraw(el);
    if (blocked) {
      keep.set('tt-blocked', pics.remember());
      document.querySelectorAll('[data-cover] img').forEach(i => { if (pics.hostOf(i.src) === pics.hostOf(u) && !i.naturalWidth) redraw(i.closest('[data-cover]')); });
    }
    renderPics();
  }
  // The next page's covers, fetched while this one is being read.
  const fetched = new Set();
  function ahead() {
    if (PICTURES && navigator.onLine) picks.slice((ui.page + 1) * PAGE, (ui.page + 2) * PAGE).forEach(r => {
      const u = coverOf(titleOf(r.title.id) || r.title);
      if (u && pics.proven(u) && !fetched.has(u)) { fetched.add(u); const i = new Image(); i.referrerPolicy = 'no-referrer'; i.src = u; }
    });
  }
  // Some networks leave a blocked picture hanging without an error.
  function slow() { if (navigator.onLine) [...document.querySelectorAll('[data-cover] img')].filter(i => !i.complete && !pics.proven(i.src)).forEach(i => { if (i.isConnected) gone(i); }); }
  function retryCovers() { pics.retry(); broken.clear(); tried.clear(); keep.set('tt-blocked', {}); Object.keys(found).forEach(id => { if (!found[id].url) delete found[id]; }); if (ready) render(); }
  const SERVERS = { 'image.tmdb.org': 'TMDB', 'upload.wikimedia.org': 'Wikipedia', 'static.tvmaze.com': 'TVmaze', 'm.media-amazon.com': 'IMDb' };
  function renderPics() {
    const l = pics.list(), names = f => l.filter(f).map(x => SERVERS[x.host] || x.host).join(', '), ok = names(x => x.ok), bad = names(x => x.blocked);
    $('pics').textContent = [ok && `Covers are loading from ${ok}.`, bad && `${bad} pictures are not reaching this phone${ok ? ', so covers come from elsewhere' : ''}. Tap Sync to try again.`].filter(Boolean).join(' ');
  }
  document.addEventListener('load', e => { if (e.target.closest?.('[data-cover]')) { const first = !pics.proven(e.target.src); pics.loaded(e.target.src); if (first) { keep.set('tt-blocked', pics.remember()); renderPics(); } } }, true);
  document.addEventListener('error', e => {
    if (e.target.dataset?.logo) { const n = e.target.dataset.logo; broken.add(n); document.querySelectorAll(`[data-logo="${n}"]`).forEach(x => x.replaceWith(n)); return; }
    if (e.target.tagName !== 'IMG' || !e.target.closest('[data-cover]')) return;
    if (navigator.onLine) gone(e.target); else e.target.remove(); // offline: the title stands in, and the picture is asked for again later
  }, true);

  /* ---------- drawing ---------- */
  const stars = (id, title, on = 0) => `<span class="stars" role="group" aria-label="Your rating for ${esc(title)}">${[1, 2, 3, 4, 5].map(n =>
    `<button type="button" data-act="rate" data-id="${esc(id)}" data-n="${n}" class="${n <= on ? 'on' : ''}" aria-label="${n} out of 5" ${n === on ? 'aria-pressed="true"' : ''}>${STAR}</button>`).join('')}</span>`;
  const meta = t => [['new', 'old'].includes(ui.sort) && t.date ? new Date(t.date + 'T12:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : t.year, t.type === 'movie' ? 'Movie' : 'Series', t.lang].filter(Boolean).join(' · ');
  const day = ms => new Date(ms).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  // The two logos load from Wikimedia Commons. Where they cannot, the name stands in.
  const LOGOS = { IMDb: 'https://upload.wikimedia.org/wikipedia/commons/6/69/IMDB_Logo_2016.svg', 'Rotten Tomatoes': 'https://upload.wikimedia.org/wikipedia/commons/5/5b/Rotten_Tomatoes.svg' };
  const score = (v, unit, name) => v == null ? '' : `<span>${PICTURES && LOGOS[name] && !broken.has(name) ? `<img class="logo" data-logo="${name}" src="${LOGOS[name]}" alt="${name}" referrerpolicy="no-referrer">` : name}<b>${unit ? Math.round(v) + unit : Number(v).toFixed(1)}</b></span>`;
  const stub = t => `<div class="stub">${t.imdb == null && t.score == null && t.rt == null ? '<span class="unrated">Not rated yet</span>' : ''}${t.imdb == null ? score(t.score, '', 'TMDB') : score(t.imdb, '', 'IMDb')}${score(t.rt, '%', 'Rotten Tomatoes')}</div>`;
  const genres = t => Object.keys(GENRES).filter(g => GENRES[g].some(x => (t.tags || []).includes(x)));
  const where = t => t.where?.length ? esc(t.where.join(', ') + (t.from ? ` (${t.from})` : '')) : 'Streaming varies';
  const badge = t => match.has(t.id) ? `<span class="match">${match.get(t.id)}% match</span>` : '';
  const card = t => `<article class="ticket" data-ticket="${esc(t.id)}">${PICTURES ? `<button class="open" data-act="info" data-id="${esc(t.id)}" tabindex="-1" aria-label="About ${esc(t.title)}">${cover(t)}${badge(t)}</button>` : ''}
    <div class="main"><h3><button class="name" data-act="info" data-id="${esc(t.id)}">${esc(t.title)}</button></h3>${t.about ? `<p class="about">${esc(t.about)}</p>` : ''}<p class="dim">${esc(meta(t))}</p><p class="dim">${esc(genres(t).slice(0, 3).join(', '))}</p>${t.acclaim ? `<p class="acclaim">${esc(t.acclaim)}</p>` : ''}<p class="on">${where(t)}${PICTURES ? '' : badge(t)}</p>
    <p class="acts"><button class="btn go" data-act="seen" data-id="${esc(t.id)}">Seen it</button><button class="btn" data-act="next" data-id="${esc(t.id)}">Watch next</button></p></div>${stub(t)}</article>`;
  const row = (t, end) => `<li><span><b>${esc(t.title)}</b><small>${esc(meta(t))}</small></span>${end}</li>`;
  const tagName = x => x === 'scifi' ? 'sci-fi' : x === 'spy' ? 'spies' : x;
  // Well-known titles of different kinds, so the first few ratings say a lot.
  const STARTERS = ['Breaking Bad', '3 Idiots', 'Stranger Things', 'Panchayat', 'Inception', 'Crash Landing on You', 'Game of Thrones', 'Zindagi Na Milegi Dobara', 'Ted Lasso', 'Sacred Games', 'Bridgerton', 'Interstellar', 'Mirzapur', 'Squid Game', 'Queen', 'The Dark Knight', 'Coco', 'The Family Man', 'Dark', 'Dangal', 'Parasite', 'Peaky Blinders', 'Kuch Kuch Hota Hai', 'Black Mirror', 'Andhadhun', 'Succession', 'Fleabag', 'Scam 1992', 'Chernobyl', 'Heartstopper', 'Glass Onion', 'Made in Heaven', 'Delhi Crime', 'Severance', 'Sex Education', 'The Bear'];
  const options = (el, first, list, value) => {
    const html = `<option value="">${first}</option>` + list.map(x => `<option ${x === value ? 'selected' : ''}>${esc(x)}</option>`).join('');
    if (el.dataset.was !== html) { el.innerHTML = html; el.dataset.was = html; }
    el.value = value;
  };

  let picks = [], match = new Map(), wasCold = null;
  function render() {
    if ($('look').open) drawLook();
    if (!ready) return;
    const hadFocus = $('panel').contains(document.activeElement), p = ui.person, list = catalogue(), byId = world().all;
    const two = both(), [ea, eb] = [entriesOf('abhi'), entriesOf('atrayee')];
    // Watching together: what both have saved. Otherwise one person's own list.
    const es = two ? ea.filter(e => e.status === 'next' && eb.some(x => x.titleId === e.titleId && x.status === 'next')) : entriesOf(p);
    const rated = es.filter(e => e.status === 'watched' && e.stars), has = new Set(es.map(e => e.titleId));
    document.body.dataset.person = p; phone?.bar?.(getComputedStyle(document.body).backgroundColor.match(/\d+/g).slice(0, 3).join());
    document.querySelectorAll('[role=tab]').forEach(b => { const on = b.dataset.person === p; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; });
    $('panel').setAttribute('aria-labelledby', 'tab-' + p);

    const ask = toAsk(es, Date.now()).filter(e => byId.has(e.titleId))[0];
    $('ask').hidden = !ask;
    if (ask) {
      const t = byId.get(ask.titleId);
      $('ask').innerHTML = `<p><b>${ask.status === 'next' ? 'Did you watch' : 'How was'} ${esc(t.title)}?</b></p>${two ? `<button class="btn go" data-act="seen" data-id="${esc(t.id)}">Yes, rate it</button>` : stars(t.id, t.title)}<p class="acts">${ask.status === 'next' ? `<button class="link" data-act="later" data-id="${esc(t.id)}">Not yet</button>` : ''}<button class="link" data-act="drop" data-id="${esc(t.id)}">Remove</button></p>`;
    }

    const thin = two ? who().filter(x => entriesOf(x).filter(e => e.stars).length < 3).map(x => PEOPLE[x]) : [];
    $('hint').hidden = !two; $('hint').textContent = rare() ? `${RARE.length} titles critics loved that never went mainstream, in ${new Set(RARE.map(t => t.lang)).size} languages. ${thin.length ? 'Rate a few more each to sort them for you both.' : 'Ones neither of you has seen, best fit for you both first.'}`
      : thin.length === 2 ? 'Rate at least three titles each, and this list will fit you both.'
      : thin.length ? `${thin[0]} has few ratings so far, so these lean on the other’s taste.` : 'Movies neither of you has seen, picked from both your ratings.';
    if (rankDirty || !picks.length) {
      picks = ranked(list); rankDirty = false;
      // A new rating re-sorts everything. When the search merely brings in more titles, the pages already turned stay put
      // and the rest is sorted by match.
      if (ui.order) { const at = new Map(ui.order.slice(0, (ui.page + 1) * PAGE).map((id, i) => [id, i])); picks = picks.map((r, i) => [at.get(r.title.id) ?? 1e6 + i, r]).sort((a, b) => a[0] - b[0]).map(x => x[1]); }
      ui.order = picks.map(r => r.title.id);
      match = new Map(two || rated.length >= 3 ? picks.map(r => [r.title.id, r.match]) : []); // a percentage means little before that
    }
    const x = run(), liveOn = !!keys().tmdb && !rare(); // Rare Finds is a fixed list: no live search, but covers and scores still load
    const pages = Math.max(1, Math.ceil(picks.length / PAGE)), growing = liveOn && x.more && !x.error; if (!growing) ui.page = Math.min(ui.page, pages - 1);
    const shown = picks.slice(ui.page * PAGE, (ui.page + 1) * PAGE).map(r => titleOf(r.title.id) || r.title);
    $('picks').innerHTML = shown.map(card).join('') || `<p class="dim">${growing ? 'Searching…' : 'Nothing matches. Try another filter.'}</p>`;
    shown.forEach(learnMore); status(); clearTimeout(ahead.t); ahead.t = setTimeout(ahead, 1500);
    if (liveOn && (!x.page || picks.length < (ui.page + 2) * PAGE)) setTimeout(explore);
    else if (liveOn && x.page && favourites().length) setTimeout(() => follow().then(render));
    $('sort').value = ui.sort; $('kind').value = ui.kind; $('kind').hidden = ui.person === 'both';
    options($('genre'), 'Genre', Object.keys(GENRES), ui.genre);
    options($('lang'), 'Language', (liveOn ? LANGUAGES : [...new Set((rare() ? RARE : list).map(t => t.lang).filter(Boolean))]).slice().sort(), ui.lang);
    options($('service'), 'Platform', liveOn ? PLATFORMS : [...new Set([...SERVICES, ...TITLES.flatMap(t => t.where)])], ui.service);
    $('pager').hidden = pages < 2 && !growing;
    $('prev').disabled = !ui.page; $('next-page').disabled = ui.page >= pages - 1 && !growing;
    $('page-no').textContent = growing ? `Page ${ui.page + 1}` : `${ui.page + 1} of ${pages}`;
    $('find').hidden = !sample || two; $('find').disabled = !rated.length || !!ui.busy.find;
    $('find').textContent = ui.busy.find ? 'Looking…' : 'Find new picks with Claude';

    const next = es.filter(e => e.status === 'next' && byId.has(e.titleId)).sort((a, b) => a.at - b.at);
    $('next-d').hidden = !next.length; $('next-d').firstElementChild.textContent = `Watching next (${next.length})`;
    $('next').innerHTML = next.map(e => { const t = byId.get(e.titleId); return row(t, `<span class="end">${two ? `<button class="btn" data-act="seen" data-id="${esc(t.id)}">Seen it</button>` : stars(t.id, t.title)}<button class="x" data-act="drop" data-id="${esc(t.id)}" aria-label="Remove ${esc(t.title)}">×</button></span>`); }).join('');

    // Until there is something to learn from, rating comes first and stands open.
    const cold = !two && rated.length < 3, d = $('rate-d'); d.hidden = two;
    if (cold !== wasCold) { wasCold = cold; d.open = cold; cold ? $('picks-s').before(d) : $('picks-s').after(d); }
    $('rate-p').textContent = cold ? `Rate ${rated.length ? 3 - rated.length + ' more' : 'three'} to get picks made for you.` : 'The more you rate, the better the picks.';
    const start = [...STARTERS.map(n => TITLES.find(t => t.title === n)), ...TITLES].filter((t, i, a) => t && !has.has(t.id) && a.indexOf(t) === i);
    const from = start.length ? (ui.shuffle * 5) % start.length : 0;
    $('rate').innerHTML = start.slice(from, from + 5).map(t => row(t, stars(t.id, t.title))).join('');
    if (!$('known').dataset.n) suggest([]);

    const seen = es.filter(e => e.status === 'watched').sort((a, b) => b.at - a.at), sum = tasteSummary(list, es, 4);
    $('seen-d').hidden = !seen.length; $('seen-d').firstElementChild.textContent = `${PEOPLE[p] ? PEOPLE[p] + '’s' : 'Your'} ratings (${seen.length})`;
    $('taste').textContent = sum.likes.length ? `Leans towards ${sum.likes.map(r => tagName(r.name)).join(', ')}${sum.avoids.length ? `. Away from ${sum.avoids.map(r => tagName(r.name)).join(', ')}` : ''}.` : '';
    $('history').innerHTML = seen.map(e => row(byId.get(e.titleId) || { title: e.title || e.titleId }, `<span class="end">${stars(e.titleId, e.title, e.stars || 0)}<button class="x" data-act="drop" data-id="${esc(e.titleId)}" aria-label="Remove ${esc(e.title)}">×</button></span>`)).join('');
    pies(list); renderSync();
    if (hadFocus && document.activeElement === document.body) $('panel').focus({ preventScroll: true });
  }
  /* ---------- what each person is inclined to ---------- */
  function pies(list) {
    const all = Object.fromEntries(['abhi', 'atrayee'].map(p => [p, lean(list, entriesOf(p), GENRES)]));
    // Each chart names that person's eight strongest genres. The ones they share come first, so they get the same colour in both.
    const top = p => all[p].slice(0, 8).map(r => r.name), shared = top('abhi').filter(g => top('atrayee').includes(g));
    const order = p => [...shared, ...top(p).filter(g => !shared.includes(g))];
    $('lean').innerHTML = who().map(p => {
      const n = entriesOf(p).filter(e => e.stars).length, name = PEOPLE[p], slots = order(p);
      if (n < 3 || !all[p].length) return `<div class="pie"><h2>${name}’s genres</h2><p class="dim">${n < 3 ? `The chart appears after three ratings. ${name} has ${n}.` : 'No clear favourites yet. Rate something you liked.'}</p></div>`;
      const named = all[p].filter(r => slots.includes(r.name) && r.share >= 0.02), rest = 1 - named.reduce((s, r) => s + r.share, 0);
      const parts = named.map(r => ({ ...r, slot: slots.indexOf(r.name) + 1 })); if (rest > 0.004) parts.push({ name: 'Other', share: rest, slot: 0 });
      // Percentages that add up to 100.
      const whole = parts.map(x => Math.floor(x.share * 100)); parts.map((x, i) => [x.share * 100 - whole[i], i]).sort((a, b) => b[0] - a[0]).slice(0, 100 - whole.reduce((a, b) => a + b, 0)).forEach(([, i]) => whole[i]++);
      parts.forEach((x, i) => { x.pct = whole[i]; });
      let at = 0; const point = f => { const a = 2 * Math.PI * f - Math.PI / 2; return (50 + 48 * Math.cos(a)).toFixed(2) + ' ' + (50 + 48 * Math.sin(a)).toFixed(2); };
      const slices = [...parts].sort((a, b) => (a.slot || 99) - (b.slot || 99)).map(x => { // neighbours follow the palette's order, which keeps them easy to tell apart
        const from = at, to = at += x.share;
        return parts.length === 1 ? `<circle cx="50" cy="50" r="48" class="g${x.slot}" data-g="${esc(x.name)}"/>` : `<path class="g${x.slot}" data-g="${esc(x.name)}" d="M50 50L${point(from)}A48 48 0 ${x.share > 0.5 ? 1 : 0} 1 ${point(to)}Z"/>`;
      }).join('');
      return `<div class="pie"><h2>${name}’s genres</h2><p class="dim">From ${n} ratings. Higher stars count for more.</p>
        <div class="plot"><svg viewBox="0 0 100 100" role="img" aria-label="Pie chart: ${esc(parts.map(x => `${x.name} ${x.pct}%`).join(', '))}">${slices}</svg>
        <ul>${parts.map(x => `<li data-g="${esc(x.name)}"><i class="g${x.slot}"></i><span>${esc(x.name)}</span><b>${x.pct}%</b></li>`).join('')}</ul></div></div>`;
    }).join('');
  }
  // Pointing at or tapping a slice picks out its line, and the other way round.
  for (const ev of ['pointerover', 'click']) $('lean').addEventListener(ev, e => {
    const g = e.target.closest('[data-g]')?.dataset.g, box = e.target.closest('.pie');
    $('lean').querySelectorAll('.pie').forEach(p => { p.classList.toggle('picked', p === box && !!g); p.querySelectorAll('[data-g]').forEach(x => x.classList.toggle('now', p === box && x.dataset.g === g)); });
  });
  $('lean').addEventListener('pointerleave', () => $('lean').querySelectorAll('.picked,.now').forEach(x => x.classList.remove('picked', 'now')));

  function renderSync() {
    $('sync-d').hidden = $('sync-top').hidden = !IN_APP;
    $('sync-text').textContent = state.text || 'Checking…';
    document.querySelectorAll('#keys [data-key]').forEach(d => { const on = hasKey(d.dataset.key); d.querySelector('.on-key').hidden = !on; d.querySelector('.off-key').hidden = on; });
    status();
  }
  // Five titles like this one that they have not watched or turned down: TMDB's suggestions first, then the closest in the catalogue.
  const asked = new Set();
  function alike(t) {
    const done = new Set(who().flatMap(p => entriesOf(p).filter(e => e.status !== 'next').map(e => e.titleId))), w = world();
    const ids = facts.get(t.id)?.similar || [], fromTmdb = ids.map(id => titleOf(w.same.get(id) || id)).filter(Boolean);
    if (ids.length > fromTmdb.length && keys().tmdb && navigator.onLine && !asked.has(t.id)) { // brought in during an earlier visit: ask TMDB again
      asked.add(t.id); const n = facts.get(t.id)?.tmdb || t.tmdb;
      if (n) live.like({ type: t.type, tmdb: n }).then(r => { bring(r.slice(0, 12)); cat = null; if ($('info').open && $('info').dataset.id === t.id) info(t.id); }).catch(() => {});
    }
    const out = [], seen = new Set([t.id]);
    for (const x of [...fromTmdb, ...similar(catalogue(), t, 12, done)]) if (out.length < 5 && !seen.has(x.id) && !done.has(x.id)) { seen.add(x.id); out.push(x); }
    return out;
  }
  function info(id) {
    const r = picks.find(x => x.title.id === id), t = titleOf(id) || r?.title, b = r?.because, p = ui.person;
    const q = encodeURIComponent(t.title), links = [['IMDb', t.tt ? 'https://www.imdb.com/title/' + t.tt + '/' : 'https://www.imdb.com/find/?q=' + q], ['Rotten Tomatoes', 'https://www.rottentomatoes.com/search?search=' + q], ['Where to watch', 'https://www.justwatch.com/in/search?q=' + q]];
    $('info').dataset.id = id; learnMore(t);
    const reason = (x, name) => x ? `${name ? name + ' gave' : 'Picked because you gave'} ${x.title} ${x.stars} out of 5.` : '';
    const why = both() ? who().map((x, i) => reason(r?.becauses?.[i], PEOPLE[x])).filter(Boolean).join(' ') : t.foundFor === p && t.why ? t.why : reason(b);
    const also = !both() && entriesOf(other()).filter(e => e.stars).length >= 3 && recommend(catalogue(), entriesOf(other()), { limit: 30 }).some(x => x.title.id === id);
    const guess = [t.imdb != null && !t.imdbOk && 'IMDb', t.rt != null && !t.rtOk && 'Rotten Tomatoes'].filter(Boolean).join(' and ');
    const f = facts.get(t.id) || {}, cast = f.cast || [], by = f.by || [], more = alike(t);
    const people = cast.length || by.length ? `<p class="dim">${cast.length ? `<b>Cast</b> ${esc(cast.join(', '))}` : ''}${cast.length && by.length ? '<br>' : ''}${by.length ? `<b>${t.type === 'movie' ? 'Directed by' : 'Created by'}</b> ${esc(by.join(', '))}` : ''}</p>`
      : IN_APP && !keys().tmdb ? '<p class="dim">Add the free TMDB key under Setup to see the cast.</p>' : '';
    const sim = more.length ? `<div class="similar"><p><b>If you like this</b></p><ul>${more.map(x => `<li>${PICTURES ? `<button class="open" data-act="info" data-id="${esc(x.id)}" tabindex="-1" aria-hidden="true">${cover(x)}</button>` : ''}<div><button class="name" data-act="info" data-id="${esc(x.id)}">${esc(x.title)}</button><p class="dim">${esc([x.year, x.type === 'movie' ? 'Movie' : 'Series', x.lang, x.imdb != null ? 'IMDb ' + x.imdb.toFixed(1) : x.score ? 'TMDB ' + x.score.toFixed(1) : ''].filter(Boolean).join(' · '))}</p></div></li>`).join('')}</ul></div>` : '';
    $('info-body').innerHTML = `<div class="ticket">${cover(t)}<div class="main"><h2>${esc(t.title)}</h2><p class="dim">${esc(meta(t))}</p><p class="dim">${esc(genres(t).join(', '))}</p><p class="on">${where(t)}</p></div>${stub(t)}</div>
      <div class="full">${t.about ? `<p>${esc(t.about)}</p>` : ''}${people}${t.acclaim ? `<p class="dim">Rare find: ${esc(t.acclaim)}.</p>` : ''}${why ? `<p class="dim">${esc(why)}</p>` : ''}${also ? `<p class="dim">${PEOPLE[other()]} may like it too.</p>` : ''}
      ${guess ? `<p class="dim">The ${guess} rating is approximate. Open the link for the live one.</p>` : ''}
      <p class="acts">${links.map(([n, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${n}</a>`).join('')}</p>
      <p class="acts"><button class="btn" data-act="skip" data-id="${esc(id)}">Not for ${both() ? 'us' : 'me'}</button>${sample && canSearch ? `<button class="btn" data-act="check" data-id="${esc(id)}" ${ui.busy[id] ? 'disabled' : ''}>${ui.busy[id] ? 'Checking…' : 'Check ratings'}</button>` : ''}<button class="btn" data-close>Close</button></p>${sim}</div>`;
    if (!$('info').open) $('info').showModal();
    if ($('info').dataset.shown !== id) { $('info').dataset.shown = id; $('info').scrollTop = 0; }
  }

  /* ---------- actions ---------- */
  function notice(s) { $('notice').textContent = s; $('notice').hidden = !s; }
  let toastTimer, undo;
  function toast(s, back) {
    undo = back; const el = $('toast'); el.firstChild.textContent = s; el.lastChild.hidden = !back; el.hidden = false;
    clearTimeout(toastTimer); toastTimer = setTimeout(() => { el.hidden = true; }, 6000);
  }
  // at: when it was watched or saved. mod: when this line last changed, which decides between two phones.
  // edit(entry before, person) gives each person's new line, or null to leave theirs alone. One Undo covers them all.
  async function setEntry(id, edit, said, people = who()) {
    const t = titleOf(id), undoing = [];
    if (t?.live && !data.titles.has(id) && !await save(() => store.put('titles', id, { title: t.title, year: t.year, type: t.type, lang: t.lang, about: (t.about || '').slice(0, 160), tags: t.tags.slice(0, 8), imdb: t.imdb, rt: t.rt, where: [], imdbOk: !!t.imdbOk, rtOk: !!t.rtOk, tmdb: t.tmdb, at: Date.now() }))) return false;
    for (const p of people) {
      const k = keyOf(p, id), before = data.entries.get(k), patch = typeof edit === 'function' ? edit(before, p) : edit;
      if (!patch) continue;
      const line = v => ({ person: p, titleId: id, title: t?.title || before?.title || id, at: Date.now(), ...v, mod: Date.now() });
      if (!await save(() => store.put('entries', k, line(patch)))) return false;
      undoing.push(() => store.put('entries', k, before ? { ...before, mod: Date.now() } : line({ status: 'gone' })));
    }
    if (said) toast(said, () => save(async () => { for (const f of undoing) await f(); }));
    return true;
  }
  const watched = n => before => ({ status: 'watched', ...(n ? { stars: n } : {}), at: before?.status === 'watched' ? before.at : Date.now() });
  const acts = {
    info,
    async rate(id, n) { $('seen').close(); await setEntry(id, watched(n), `${titleOf(id)?.title || 'It'} is marked as watched, ${n} out of 5.`); },
    next(id) { const t = titleOf(id); $('info').close(); return setEntry(id, { status: 'next', askAt: Date.now() + ASK_AFTER[t.type] }, `${t.title} is saved for ${both() ? 'both of you' : 'next'}.`); },
    skip(id) { $('info').close(); return setEntry(id, { status: 'skip' }, `${titleOf(id).title} is hidden.`); },
    later(id) { return setEntry(id, before => ({ ...before, askAt: Date.now() + 24 * 3600e3 }), 'You will be asked again tomorrow.'); },
    drop(id) { return setEntry(id, { status: 'gone' }, 'Removed.'); },
    seen(id) {
      const t = titleOf(id), given = {};
      $('seen-h').textContent = `How was ${t.title}?`;
      $('seen-stars').innerHTML = both() ? who().map(p => `<div data-for="${p}"><p>${PEOPLE[p]}</p>${stars(id, t.title)}</div>`).join('') : stars(id, t.title);
      $('seen-stars').onclick = !both() ? null : e => { // two people, two rows: keep the stars until Save
        const b = e.target.closest('button'); if (!b) return; e.stopPropagation();
        const box = b.closest('[data-for]'); given[box.dataset.for] = +b.dataset.n;
        box.querySelectorAll('button').forEach(x => { x.classList.toggle('on', +x.dataset.n <= given[box.dataset.for]); x.toggleAttribute('aria-pressed', false); });
        b.setAttribute('aria-pressed', 'true'); $('seen-save').disabled = false;
      };
      $('seen-save').hidden = !both(); $('seen-save').disabled = true; $('seen-later').hidden = both();
      $('seen-save').onclick = () => { $('seen').close(); setEntry(id, (before, p) => watched(given[p] || (before?.status === 'watched' ? before.stars : 0))(before), `${t.title} is marked as watched for both of you.`); };
      $('seen-later').onclick = () => { $('seen').close(); setEntry(id, watched(), `${t.title} is marked as watched.`); };
      $('seen').showModal();
    },
    check
  };
  document.addEventListener('click', e => {
    if (e.target.nodeName === 'DIALOG') return e.target.close(); // a tap outside the box
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.close != null) return b.closest('dialog').close();
    if (b.dataset.person) return pickPerson(b.dataset.person);
    if (b.dataset.act && ready) {
      if (b.closest('#add')) return addTitle(+b.dataset.n);
      acts[b.dataset.act](b.dataset.id, +b.dataset.n);
    }
  });
  function pickPerson(p) { ui.person = p; loadFilters(); ui.order = null; stale(); wasCold = null; try { localStorage.setItem('tt-person', p); } catch {} render(); }
  document.querySelector('[role=tablist]').addEventListener('keydown', e => {
    const by = { ArrowLeft: TABS.length - 1, ArrowRight: 1 }[e.key]; if (!by) return;
    pickPerson(TABS[(TABS.indexOf(ui.person) + by) % TABS.length]); $('tab-' + ui.person).focus();
  });
  for (const f of ['kind', 'genre', 'lang', 'service', 'sort']) $(f).onchange = e => { ui[f] = e.target.value; ui.page = 0; ui.order = null; stale(); keep.set('tt-filters-' + ui.person, { kind: ui.kind, genre: ui.genre, lang: ui.lang, service: ui.service, sort: ui.sort }); render(); };
  const turn = by => { ui.page += by; render(); $('picks-s').scrollIntoView(); };
  $('prev').onclick = () => turn(-1); $('next-page').onclick = () => turn(1);
  $('toast').lastChild.onclick = () => { $('toast').hidden = true; undo?.(); };
  $('shuffle').onclick = () => { ui.shuffle++; render(); };
  $('find').onclick = findNew;
  $('add').onsubmit = e => e.preventDefault();
  $('add-stars').innerHTML = stars('', 'this title').replace(/^<span[^>]*>|<\/span>$/g, '');
  // The three keys. Each stays on this phone.
  const hasKey = k => k === 'github' ? !!key() : !!keys()[k];
  async function setKey(k, v) {
    if (k === 'github') { phone.setKey(v); state.text = v ? 'Checking the key…' : ''; renderSync(); return sync(); }
    phone.setSecret(k, v); renderSync();
    if (k === 'tmdb') { runs.clear(); ui.page = 0; ui.order = null; stale(); }
    if (v && k === 'tmdb') try { await live.test(); toast('Every movie and series is now included.'); $('sync-d').open = false; scrollTo(0, 0); } catch (e) { toast(e?.status === 401 ? 'TMDB did not accept that key.' : 'Saved, but TMDB could not be reached.'); if (e?.status === 401) { phone.setSecret(k, ''); renderSync(); } }
    if (v && k === 'omdb') toast('Saved. Scores fill in as you browse.');
    render();
  }
  $('keys').onclick = e => {
    const b = e.target.closest('button'); if (!b) return; const k = b.closest('[data-key]').dataset.key;
    if (b.dataset.do === 'remove') return setKey(k, '');
    const box = b.closest('[data-key]').querySelector('input'), v = box.value.trim(); if (!v) return box.focus(); box.value = ''; setKey(k, v);
  };
  $('setup-go').onclick = () => { $('sync-d').open = true; $('sync-d').scrollIntoView(); };
  // Sync at the top: everything on this phone and everything on GitHub, both people, right now.
  $('sync-top').onclick = async () => {
    if (state.busy) return;
    $('sync-top').disabled = true; $('sync-top').textContent = 'Syncing…';
    retryCovers();
    await sync();
    $('sync-top').disabled = false; $('sync-top').textContent = 'Sync';
    const n = p => entriesOf(p).filter(e => e.stars).length;
    if (state.ok) toast(`${state.text} ${PEOPLE.abhi}: ${n('abhi')} ratings. ${PEOPLE.atrayee}: ${n('atrayee')}.`);
    else { toast(state.text); if (state.needsKey) { $('sync-d').open = true; $('sync-d').scrollIntoView(); } }
  };

  /* ---------- asking Claude ---------- */
  const SHAPE = `{"title": string, "year": number, "type": "movie" or "series", "lang": original language in English, "tags": 4 to 7 strings, only from the list, "about": one plain sentence under 100 characters in your own words, "imdb": number or null, "rt": Rotten Tomatoes critics percentage or null, "where": array of streaming services that carry it, going by India where possible, using these names when they apply: ${SERVICES.join(', ')}}`;
  function clean(raw) {
    const title = str(raw?.title, 120), year = num(raw?.year, 1900, 2100);
    if (!title || !year) return null;
    return {
      title, year, type: raw.type === 'movie' ? 'movie' : 'series', lang: str(raw.lang, 30), about: str(raw.about, 160),
      tags: words(raw.tags, 20, 30).map(x => x.toLowerCase()).filter(x => TAGS.includes(x)).slice(0, 8),
      imdb: num(raw.imdb, 1, 10), rt: num(raw.rt, 0, 100), where: words(raw.where, 4, 30), imdbOk: canSearch, rtOk: canSearch, ...(canSearch ? { checkedAt: Date.now() } : {})
    };
  }
  const opts = () => ({ cache: false, ...(canSearch ? { webSearch: true } : {}) });
  function claudeError(e) {
    if (['not_granted', 'sampling_disabled', 'not_declared', 'capability_disabled', 'capability_removed'].includes(e?.code)) { sample = null; return 'Claude is switched off for this page. Everything else still works.'; }
    return e?.code === 'rate_limited' ? 'Claude is busy or your limit is reached. Try again later.' : e?.code === 'session_expired' ? 'Sign in to Claude again, then retry.' : 'Claude could not finish that. Try again.';
  }
  const known = raw => catalogue().find(t => t.title.toLowerCase() === raw.title.toLowerCase() && Math.abs(t.year - raw.year) <= 1);

  async function findNew() {
    const p = ui.person, list = catalogue(), byId = new Map(list.map(t => [t.id, t])), es = entriesOf(p);
    const line = e => { const t = byId.get(e.titleId); return t && `${t.title} (${t.year}, ${t.type})`; };
    const rated = es.filter(e => e.stars).sort((a, b) => b.stars - a.stars).slice(0, 80).map(e => `${line(e)}: ${e.stars}/5`);
    const no = es.filter(e => e.status === 'skip').map(line).filter(Boolean).slice(-40);
    ui.busy.find = true; render(); toast('Claude is looking. This takes a minute or two.');
    try {
      const out = await sample.json(`Recommend six titles for one viewer to watch next, based on their own ratings out of 5.

Their ratings:
${rated.join('\n')}
${no.length ? '\nThey turned these down:\n' + no.join('\n') : ''}

Rules:
- Work out what the high ratings share and what the low ratings share. Suggest titles that fit, including at least two from the last two years and one less obvious choice.
${ui.genre ? `- Every title must be ${ui.genre}.\n` : ''}${ui.lang ? `- The original language must be ${ui.lang}.\n` : ''}- ${ui.kind ? 'All six must be ' + (ui.kind === 'movie' ? 'movies.' : 'series.') : 'Mix movies and series.'}
- Titles can come from any country and any service, as long as they are already released${ui.service ? '. They must stream on ' + ui.service : ''}.
- ${canSearch ? 'Search the web for each title to confirm its current IMDb rating, Rotten Tomatoes critics score and where it streams, going by India where possible. Use null for a rating you could not find. Never guess.' : 'Use null for any rating you are not sure of.'}
- Do not suggest any of these: ${list.map(t => t.title).join('; ')}.

Tags to choose from: ${TAGS.join(', ')}.

Reply with only a JSON array of six objects shaped like ${SHAPE}, each with one more field "why": one sentence under 120 characters that speaks to the viewer as "you" and names a title they rated.`, opts());
      const got = (Array.isArray(out) ? out : []).map(r => [clean(r), str(r?.why, 180)]).filter(([t]) => t && !known(t)).slice(0, 6);
      let n = 0;
      for (const [t, why] of got) if (await save(() => store.put('titles', makeId(t.title, t.year), { ...t, why, foundFor: p, at: Date.now() }))) n++;
      toast(n ? `${n} new ${n === 1 ? 'pick' : 'picks'} added for ${PEOPLE[p]}.` : 'Nothing new came back this time. Rate a few more and try again.');
    } catch (e) { toast(claudeError(e)); }
    ui.busy.find = false; render();
  }

  async function check(id) {
    const t = titleOf(id); ui.busy[id] = true; info(id);
    try {
      const r = await sample.json(`Search the web for the ${t.type} "${t.title}"${t.year ? ` (${t.year})` : ''}. Find its current IMDb rating, its Rotten Tomatoes critics score and which streaming services carry it, going by India where possible. Use null or an empty array for anything you could not confirm. Never guess.
Reply with only JSON: {"imdb": number or null, "rt": number or null, "where": array of service names, using these when they apply: ${SERVICES.join(', ')}}`, opts());
      const c = { imdb: num(r?.imdb, 1, 10), rt: num(r?.rt, 0, 100), where: words(r?.where, 4, 30) };
      if (c.imdb == null && c.rt == null && !c.where.length) toast(`Nothing could be confirmed for ${t.title}.`);
      else if (await save(() => store.put('checks', id, { ...c, at: Date.now() }))) toast(`${t.title} is up to date.`);
    } catch (e) { toast(claudeError(e)); }
    delete ui.busy[id]; render(); if ($('info').open) info(id);
  }

  // Without Claude, the person says what a new title is.
  function describe(title) {
    return new Promise(done => {
      const d = $('tell'); let out = null;
      $('tell-h').textContent = title;
      $('tell-genre').innerHTML = '<option value="">Choose one</option>' + Object.keys(GENRES).map(g => `<option>${esc(g)}</option>`).join('');
      $('tell-ok').disabled = true; $('tell-genre').onchange = e => { $('tell-ok').disabled = !e.target.value; };
      $('tell-ok').onclick = () => { out = { title, year: null, type: $('tell-type').value, lang: '', about: '', tags: [GENRES[$('tell-genre').value][0]], imdb: null, rt: null, where: [] }; d.close(); };
      d.onclose = () => done(out);
      d.showModal();
    });
  }
  let hits = [];
  function suggest(list) {
    hits = list; $('known').dataset.n = 1;
    $('known').innerHTML = [...list.map(t => `${t.title} (${t.year})`), ...(list.length ? [] : TITLES.map(t => t.title))].map(v => `<option value="${esc(v)}">`).join('');
  }
  $('q').oninput = () => {
    clearTimeout(suggest.t); const q = $('q').value.trim();
    if (q.length < 2 || !keys().tmdb || hits.some(t => `${t.title} (${t.year})` === q)) return;
    suggest.t = setTimeout(async () => { const got = await live.search(q).catch(() => []); if ($('q').value.trim() === q && got.length) suggest(got); }, 350);
  };
  /* ---------- search at the top ---------- */
  // Titles on the phone first, then TMDB's answer. Each result can be marked seen (with stars) or saved for next.
  let lookHits = [], lookFor = '';
  const norm = s => (s || '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  function lookLocal(q) {
    const n = norm(q), seen = new Set();
    return catalogue().map(t => { const x = norm(t.title); return { t, s: x === n ? 3 : x.startsWith(n) ? 2 : x.includes(n) ? 1 : 0 }; })
      .filter(r => r.s && !seen.has(r.t.id) && seen.add(r.t.id)).sort((a, b) => b.s - a.s || (b.t.year || 0) - (a.t.year || 0)).slice(0, 8).map(r => r.t);
  }
  function stateOf(t) {
    return who().map(p => { const e = entriesOf(p).find(x => x.titleId === t.id); if (!e) return '';
      const s = e.status === 'watched' ? `watched${e.stars ? `, ${e.stars} out of 5` : ''}` : e.status === 'next' ? 'in Watch next' : e.status === 'skip' ? 'hidden' : '';
      return s && (both() ? `${PEOPLE[p]}: ${s}` : s[0].toUpperCase() + s.slice(1)); }).filter(Boolean).join(' · ');
  }
  function drawLook() {
    const q = $('look-q').value.trim(), w = world(), seen = new Set();
    const list = [...lookLocal(q), ...lookHits.map(t => titleOf(w.same.get(t.id) || t.id) || t)].filter(t => t && !seen.has(t.id) && seen.add(t.id)).slice(0, 10);
    $('look-for').textContent = `Adds to ${both() ? 'both your lists' : PEOPLE[ui.person] + "'s list"}.`;
    $('look-list').innerHTML = q.length < 2 ? '' : list.map(t => `<li>${PICTURES ? `<button class="open" data-act="info" data-id="${esc(t.id)}" tabindex="-1" aria-hidden="true">${cover(t)}</button>` : ''}<div><button class="name" data-act="info" data-id="${esc(t.id)}">${esc(t.title)}</button><p class="dim">${esc([t.year, t.type === 'movie' ? 'Movie' : 'Series', t.lang].filter(Boolean).join(' · '))}</p>${stateOf(t) ? `<p class="state">${esc(stateOf(t))}</p>` : ''}<p class="acts"><button class="btn go" data-act="seen" data-id="${esc(t.id)}">Seen it</button><button class="btn" data-act="next" data-id="${esc(t.id)}">Watch next</button></p></div></li>`).join('');
    $('look-note').textContent = q.length < 2 ? (keys().tmdb ? 'Type at least two letters.' : IN_APP ? 'Searching the titles on this phone. Add the free TMDB key under Setup to search every movie and series.' : 'Searching the titles in the app.')
      : ui.busy.look ? 'Searching…' : list.length ? '' : `Nothing called ${q} found${keys().tmdb ? '' : ' among the titles here'}.`;
  }
  $('look-top').onclick = () => { $('look-q').value = ''; lookHits = []; lookFor = ''; drawLook(); $('look').showModal(); $('look-q').focus(); };
  $('look-q').oninput = () => {
    clearTimeout(drawLook.t); const q = $('look-q').value.trim();
    if (q.length < 2 || !keys().tmdb) { lookHits = []; return drawLook(); }
    ui.busy.look = true; drawLook();
    drawLook.t = setTimeout(async () => {
      const got = await live.search(q).catch(() => null);
      if ($('look-q').value.trim() !== q) return;
      ui.busy.look = false; lookFor = q;
      if (got) { bring(got); stale(false); lookHits = got; } else lookHits = [];
      drawLook(); if (!got) $('look-note').textContent = 'Could not reach TMDB. Showing titles on this phone.';
    }, 350);
  };
  $('look-q').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); $('look-q').blur(); } };

  async function addTitle(n) {
    const q = $('q').value.trim(), p = ui.person;
    if (!q) { $('q').focus(); return toast('Type a title first, then tap the stars.'); }
    if (ui.busy.add) return;
    let t = hits.find(x => `${x.title} (${x.year})` === q);
    if (!t && keys().tmdb) { ui.busy.add = true; const got = await live.search(q).catch(() => []); ui.busy.add = false; t = got.find(x => x.title.toLowerCase() === q.toLowerCase()) || got[0]; }
    if (t) { bring([t]); stale(); t = titleOf(world().same.get(t.id) || t.id); }
    t ||= catalogue().find(x => x.title.toLowerCase() === q.toLowerCase());
    if (!t) {
      let got = null;
      if (sample) {
        ui.busy.add = true; toast(`Looking up ${q}…`);
        try { got = clean(await sample.json(`A viewer says they have watched "${q}". Identify the movie or series they most likely mean${canSearch ? ', searching the web if needed for its ratings and where it streams' : ''}. If nothing matches, reply null.
Tags to choose from: ${TAGS.join(', ')}.
Reply with only JSON shaped like ${SHAPE}, or null.`, opts())); } catch (e) { toast(claudeError(e)); ui.busy.add = false; return; }
        ui.busy.add = false;
        if (!got) return toast(`No movie or series called ${q} was found. Check the spelling.`);
      } else if (!(got = await describe(q))) return;
      t = known(got);
      if (!t) { const id = makeId(got.title, got.year); if (!await save(() => store.put('titles', id, { ...got, at: Date.now() }))) return; t = { id, ...got }; }
    }
    if ($('q').value.trim() === q) $('q').value = '';
    await setEntry(t.id, { status: 'watched', stars: n, title: t.title }, `${t.title}${t.year ? ` (${t.year})` : ''} is marked as watched, ${n} out of 5.`, [p]);
  }

  /* ---------- the Android app ---------- */
  // Back closes an open box first, otherwise the app closes.
  window.ttBack = () => { const d = [...document.querySelectorAll('dialog[open]')].pop(); d?.close(); return !!d; }; // the top one first
  window.ttUpdate = v => { $('update').hidden = false; $('update').firstElementChild.textContent = `Version ${v} is ready.`; $('check-update').disabled = false; $('check-update').textContent = 'Check for updates'; scrollTo(0, 0); };
  window.ttNoUpdate = ok => { $('check-update').disabled = false; $('check-update').textContent = 'Check for updates'; toast(ok ? 'You have the latest version.' : 'Could not check. Try again when you are online.'); };
  $('update-go').onclick = () => { $('update-go').disabled = true; setTimeout(() => { $('update-go').disabled = false; }, 4000); phone.update(); };
  if (phone?.checkUpdate) {
    $('app-version').hidden = false; $('version').textContent = 'Version ' + phone.version();
    $('check-update').onclick = () => { $('check-update').disabled = true; $('check-update').textContent = 'Checking…'; phone.checkUpdate(); };
  }

  /* ---------- start ---------- */
  addEventListener('claude:export', e => { if (ready) e.detail.setRows('#picks', picks.map(r => ({ For: PEOPLE[ui.person] || 'Both', Title: r.title.title, Year: r.title.year, Type: r.title.type, 'Streams on': r.title.where.join(', '), IMDb: r.title.imdb ?? '', 'Rotten Tomatoes': r.title.rt ?? '' }))); });
  const hot = window.claude?.hot;
  hot?.snapshot?.(() => ({ person: ui.person, page: ui.page, q: $('q').value }));
  const boot = d => { if (TABS.includes(d?.person)) { ui.person = d.person; loadFilters(); } if (d?.page) ui.page = d.page; if (d?.q) $('q').value = d.q; $('covers-by').hidden = !PICTURES; start(); startClaude(); };
  hot?.ready ? hot.ready(boot) : boot(hot?.data);
  // Coming back is when "did you watch it?" matters, and when the other phone may have news.
  document.addEventListener('visibilitychange', () => { if (!document.hidden) render(); sync(); });
  addEventListener('online', () => { retryCovers(); sync(); });
})();
