// Two Tickets: the page itself. titles.js is the starter list, engine.js does the learning,
// merge.js combines copies of the ratings, covers.js finds the pictures.
(() => {
  const { TITLES, makeId } = TT_DATA, { recommend, together, matches, tasteSummary, toAsk, ASK_AFTER } = TT_ENGINE;
  const { merge, changes, tidy, text, num, str, words } = TT_MERGE, { COVERS, findCover } = TT_COVERS;
  const PEOPLE = { abhi: 'Abhi', atrayee: 'Atrayee' }, TABS = ['abhi', 'atrayee', 'both'], PAGE = 15;
  const SERVICES = ['Netflix', 'Prime Video', 'OSN+', 'Disney+', 'Apple TV', 'STARZPLAY', 'SonyLIV'];
  const GENRES = { Action: ['action'], Animation: ['animation'], Comedy: ['comedy'], Crime: ['crime'], Drama: ['drama'], Family: ['family'], Fantasy: ['fantasy'], History: ['history'], Horror: ['horror'], Music: ['music', 'musical'], Mystery: ['mystery'], Romance: ['romance'], 'Sci-fi': ['scifi'], Sport: ['sport'], Thriller: ['thriller'], War: ['war'] };
  const REPO = 'abhiseksarmah-code/movies-series', FILE = 'ratings.json';
  const TAGS = [...new Set(TITLES.flatMap(t => t.tags))];
  const IN_APP = location.hostname === 'appassets.androidplatform.net'; // the Android app serves the page from here
  const phone = window.TwoTicketsApp;                                   // what the Android app offers the page
  const PICTURES = !window.claude;                                      // Claude's page blocks pictures from other sites
  const $ = id => document.getElementById(id);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.8 6 6.5.8-4.8 4.5 1.3 6.5L12 17.3l-5.8 3.3 1.3-6.5L2.7 9.6l6.5-.8z"/></svg>';
  const keep = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };

  const ui = { person: 'abhi', kind: '', genre: '', service: '', lang: '', page: 0, shuffle: 0, busy: {} };
  const data = { entries: new Map(), titles: new Map(), checks: new Map() };
  let ready = false, store = null, sample = null, canSearch = false;
  try { const p = localStorage.getItem('tt-person'); if (TABS.includes(p)) ui.person = p; } catch {}
  const both = () => ui.person === 'both', who = () => both() ? ['abhi', 'atrayee'] : [ui.person];
  // Filters belong to a person on this device.
  function loadFilters() {
    const f = keep.get('tt-filters-' + ui.person) || {};
    ui.genre = f.genre ?? f.genres?.[0] ?? ''; ui.service = f.service ?? f.services?.[0] ?? ''; ui.kind = ui.person === 'both' ? 'movie' : f.kind || ''; // Watch Together is for movies
    ui.lang = f.lang || ''; ui.page = 0;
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
      async put(c, id, v) { data[c].set(id, v); write(JSON.stringify(snapshot())); render(); syncSoon(); },
      all(d) { fill(d); write(JSON.stringify(snapshot())); render(); }
    };
  }
  function sharedStore(db) {
    const heard = new Set();
    const timer = setTimeout(() => notice('Your list is taking a while to load. It will appear when the connection is back.'), 10000);
    for (const c in data) db.collection(c).onSnapshot(snap => {
      data[c] = new Map(snap.docs.map(d => [d.id, d.data()]));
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
  function catalogue() {
    const all = new Map(TITLES.map(t => [t.id, t]));
    data.titles.forEach((t, id) => { if (t?.title) all.set(id, { where: [], tags: [], ...t, id }); });
    data.checks.forEach((c, id) => { const t = all.get(id); if (t) all.set(id, { ...t, imdb: c.imdb ?? t.imdb, rt: c.rt ?? t.rt, where: c.where?.length ? c.where : t.where, imdbOk: c.imdb != null || t.imdbOk, rtOk: c.rt != null || t.rtOk, checkedAt: c.at }); });
    return [...all.values()];
  }
  const entriesOf = p => [...data.entries.values()].filter(e => e.person === p && e.status !== 'gone');
  const keyOf = (p, id) => p + '__' + id;
  const other = () => ui.person === 'abhi' ? 'atrayee' : 'abhi';
  const titleOf = id => catalogue().find(t => t.id === id);
  const filters = () => ({ genres: GENRES[ui.genre] || [], services: ui.service ? [ui.service] : [], lang: ui.lang });

  // The whole ranked list. With movies and series mixed, each page gets a share of both.
  function ranked(list) {
    const opts = { ...filters(), limit: 999, boost: t => t.foundFor === ui.person ? 0.12 : 0 };
    const get = type => both() ? together(list, who().map(entriesOf), { ...opts, type }) : recommend(list, entriesOf(ui.person), { ...opts, type });
    if (ui.kind) return get(ui.kind);
    const s = get('series'), m = get('movie'), out = [];
    while (s.length || m.length) {
      const a = s.splice(0, Math.max(8, PAGE - m.length)), b = m.splice(0, PAGE - a.length);
      out.push(...[...a, ...b].sort((x, y) => y.score - x.score));
    }
    return out;
  }

  /* ---------- covers ---------- */
  const found = keep.get('tt-covers') || {}, broken = new Set(), queue = new Set();
  let looking = false;
  const coverOf = t => broken.has(t.id) ? null : COVERS[t.id] || (found[t.id]?.url ?? null);
  function cover(t) {
    if (!PICTURES) return '';
    const u = coverOf(t);
    if (!u && !broken.has(t.id) && !(found[t.id]?.at > Date.now() - 7 * 864e5)) { queue.add(t.id); lookNext(); }
    return `<span class="cover" data-cover="${esc(t.id)}"><span>${esc(t.title)}</span>${u ? `<img src="${esc(u)}" alt="" referrerpolicy="no-referrer">` : ''}</span>`;
  }
  async function lookNext() {
    if (looking || !queue.size) return;
    looking = true;
    const id = [...queue][0], t = titleOf(id); queue.delete(id);
    if (t) {
      const url = await findCover(t, async u => { const r = await fetch(u); if (!r.ok) throw r.status; return r.json(); });
      if (url || navigator.onLine) { found[id] = { url, at: Date.now() }; keep.set('tt-covers', found); }
      if (url) document.querySelectorAll(`[data-cover="${id}"]`).forEach(el => { el.outerHTML = cover(t); });
    }
    looking = false; lookNext();
  }
  document.addEventListener('error', e => { // a picture that does not load leaves the title in its place
    if (e.target.dataset?.logo) { const n = e.target.dataset.logo; broken.add(n); document.querySelectorAll(`[data-logo="${n}"]`).forEach(x => x.replaceWith(n)); return; }
    const el = e.target.closest?.('[data-cover]'); if (!el) return;
    broken.add(el.dataset.cover); const t = titleOf(el.dataset.cover); if (t) el.outerHTML = cover(t);
  }, true);

  /* ---------- drawing ---------- */
  const stars = (id, title, on = 0) => `<span class="stars" role="group" aria-label="Your rating for ${esc(title)}">${[1, 2, 3, 4, 5].map(n =>
    `<button type="button" data-act="rate" data-id="${esc(id)}" data-n="${n}" class="${n <= on ? 'on' : ''}" aria-label="${n} out of 5" ${n === on ? 'aria-pressed="true"' : ''}>${STAR}</button>`).join('')}</span>`;
  const meta = t => [t.year, t.type === 'movie' ? 'Movie' : 'Series', t.lang].filter(Boolean).join(' · ');
  const day = ms => new Date(ms).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  // The two logos load from Wikimedia Commons. Where they cannot, the name stands in.
  const LOGOS = { IMDb: 'https://upload.wikimedia.org/wikipedia/commons/6/69/IMDB_Logo_2016.svg', 'Rotten Tomatoes': 'https://upload.wikimedia.org/wikipedia/commons/5/5b/Rotten_Tomatoes.svg' };
  const score = (v, unit, name) => v == null ? '' : `<span>${PICTURES && !broken.has(name) ? `<img class="logo" data-logo="${name}" src="${LOGOS[name]}" alt="${name}" referrerpolicy="no-referrer">` : name}<b>${unit ? Math.round(v) + unit : Number(v).toFixed(1)}</b></span>`;
  const stub = t => `<div class="stub">${score(t.imdb, '', 'IMDb')}${score(t.rt, '%', 'Rotten Tomatoes')}</div>`;
  const genres = t => Object.keys(GENRES).filter(g => GENRES[g].some(x => (t.tags || []).includes(x)));
  const where = t => t.where?.length ? esc(t.where.join(', ')) : 'Streaming varies';
  const card = t => `<article class="ticket">${PICTURES ? `<button class="open" data-act="info" data-id="${esc(t.id)}" aria-hidden="true" tabindex="-1">${cover(t)}</button>` : ''}
    <div class="main"><h3><button class="name" data-act="info" data-id="${esc(t.id)}">${esc(t.title)}</button></h3>${t.about ? `<p class="about">${esc(t.about)}</p>` : ''}<p class="dim">${esc(meta(t))}</p><p class="dim">${esc(genres(t).slice(0, 3).join(', '))}</p><p class="on">${where(t)}</p>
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

  let picks = [], wasCold = null;
  function render() {
    if (!ready) return;
    const hadFocus = $('panel').contains(document.activeElement), p = ui.person, list = catalogue(), byId = new Map(list.map(t => [t.id, t]));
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
    $('hint').hidden = !two; $('hint').textContent = thin.length === 2 ? 'Rate at least three titles each, and this list will fit you both.'
      : thin.length ? `${thin[0]} has few ratings so far, so these lean on the other’s taste.` : 'Movies neither of you has seen, picked from both your ratings.';
    picks = ranked(list);
    const pages = Math.max(1, Math.ceil(picks.length / PAGE)); ui.page = Math.min(ui.page, pages - 1);
    $('picks').innerHTML = picks.slice(ui.page * PAGE, (ui.page + 1) * PAGE).map(r => card(r.title)).join('') || '<p class="dim">Nothing matches. Try another filter.</p>';
    $('kind').value = ui.kind; $('kind').hidden = two;
    options($('genre'), 'Genre', Object.keys(GENRES), ui.genre);
    options($('lang'), 'Language', [...new Set(list.map(t => t.lang).filter(Boolean))].sort(), ui.lang);
    options($('service'), 'Platform', [...new Set([...SERVICES, ...list.flatMap(t => t.where || [])])], ui.service);
    $('pager').hidden = pages < 2;
    $('prev').disabled = !ui.page; $('next-page').disabled = ui.page >= pages - 1;
    $('page-no').textContent = `${ui.page + 1} of ${pages}`;
    $('find').hidden = !sample || two; $('find').disabled = !rated.length || !!ui.busy.find;
    $('find').textContent = ui.busy.find ? 'Looking…' : 'Find new picks with Claude';

    const next = es.filter(e => e.status === 'next' && byId.has(e.titleId)).sort((a, b) => a.at - b.at);
    $('next-d').hidden = !next.length; $('next-d').firstElementChild.textContent = `Watching next (${next.length})`;
    $('next').innerHTML = next.map(e => { const t = byId.get(e.titleId); return row(t, `<span class="end">${two ? `<button class="btn" data-act="seen" data-id="${esc(t.id)}">Seen it</button>` : stars(t.id, t.title)}<button class="x" data-act="drop" data-id="${esc(t.id)}" aria-label="Remove ${esc(t.title)}">×</button></span>`); }).join('');

    // Until there is something to learn from, rating comes first and stands open.
    const cold = !two && rated.length < 3, d = $('rate-d'); d.hidden = two;
    if (cold !== wasCold) { wasCold = cold; d.open = cold; cold ? $('picks-s').before(d) : $('picks-s').after(d); }
    $('rate-p').textContent = cold ? `Rate ${rated.length ? 3 - rated.length + ' more' : 'three'} to get picks made for you.` : 'The more you rate, the better the picks.';
    const start = [...STARTERS.map(n => list.find(t => t.title === n)), ...list].filter((t, i, a) => t && !has.has(t.id) && a.indexOf(t) === i);
    const from = start.length ? (ui.shuffle * 5) % start.length : 0;
    $('rate').innerHTML = start.slice(from, from + 5).map(t => row(t, stars(t.id, t.title))).join('');
    if ($('known').dataset.n !== String(list.length)) { $('known').innerHTML = list.map(t => `<option value="${esc(t.title)}">`).join(''); $('known').dataset.n = list.length; }

    const seen = es.filter(e => e.status === 'watched').sort((a, b) => b.at - a.at), sum = tasteSummary(list, es, 4);
    $('seen-d').hidden = !seen.length; $('seen-d').firstElementChild.textContent = `${PEOPLE[p] || 'Your'}’s ratings (${seen.length})`;
    $('taste').textContent = sum.likes.length ? `Leans towards ${sum.likes.map(r => tagName(r.name)).join(', ')}${sum.avoids.length ? `. Away from ${sum.avoids.map(r => tagName(r.name)).join(', ')}` : ''}.` : '';
    $('history').innerHTML = seen.map(e => row(byId.get(e.titleId) || { title: e.title || e.titleId }, `<span class="end">${stars(e.titleId, e.title, e.stars || 0)}<button class="x" data-act="drop" data-id="${esc(e.titleId)}" aria-label="Remove ${esc(e.title)}">×</button></span>`)).join('');
    renderSync();
    if (hadFocus && document.activeElement === document.body) $('panel').focus({ preventScroll: true });
  }
  function renderSync() {
    $('sync-d').hidden = $('sync-top').hidden = !IN_APP;
    $('sync-text').textContent = state.text || 'Checking…';
    $('key-on').hidden = !key(); $('key-off').hidden = !!key();
  }
  function info(id) {
    const r = picks.find(x => x.title.id === id), t = r?.title || titleOf(id), b = r?.because, p = ui.person;
    const links = [['IMDb', 'https://www.imdb.com/find/?q='], ['Rotten Tomatoes', 'https://www.rottentomatoes.com/search?search='], ['Where to watch', 'https://www.justwatch.com/ae/search?q=']];
    const reason = (x, name) => x ? `${name ? name + ' gave' : 'Picked because you gave'} ${x.title} ${x.stars} out of 5.` : '';
    const why = both() ? who().map((x, i) => reason(r?.becauses?.[i], PEOPLE[x])).filter(Boolean).join(' ') : t.foundFor === p && t.why ? t.why : reason(b);
    const also = !both() && entriesOf(other()).filter(e => e.stars).length >= 3 && recommend(catalogue(), entriesOf(other()), { limit: 30 }).some(x => x.title.id === id);
    const guess = [t.imdb != null && !t.imdbOk && 'IMDb', t.rt != null && !t.rtOk && 'Rotten Tomatoes'].filter(Boolean).join(' and ');
    $('info-body').innerHTML = `<div class="ticket">${cover(t)}<div class="main"><h2>${esc(t.title)}</h2><p class="dim">${esc(meta(t))}</p><p class="dim">${esc(genres(t).join(', '))}</p><p class="on">${where(t)}</p></div>${stub(t)}</div>
      <div class="full">${t.about ? `<p>${esc(t.about)}</p>` : ''}${why ? `<p class="dim">${esc(why)}</p>` : ''}${also ? `<p class="dim">${PEOPLE[other()]} may like it too.</p>` : ''}
      ${guess ? `<p class="dim">The ${guess} rating is approximate. Open the link for the live one.</p>` : ''}
      <p class="acts">${links.map(([n, u]) => `<a href="${esc(u + encodeURIComponent(t.title))}" target="_blank" rel="noopener">${n}</a>`).join('')}</p>
      <p class="acts"><button class="btn" data-act="skip" data-id="${esc(id)}">Not for ${both() ? 'us' : 'me'}</button>${sample && canSearch ? `<button class="btn" data-act="check" data-id="${esc(id)}" ${ui.busy[id] ? 'disabled' : ''}>${ui.busy[id] ? 'Checking…' : 'Check ratings'}</button>` : ''}<button class="btn" data-close>Close</button></p></div>`;
    if (!$('info').open) $('info').showModal();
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
  function pickPerson(p) { ui.person = p; loadFilters(); wasCold = null; try { localStorage.setItem('tt-person', p); } catch {} render(); }
  document.querySelector('[role=tablist]').addEventListener('keydown', e => {
    const by = { ArrowLeft: 2, ArrowRight: 1 }[e.key]; if (!by) return;
    pickPerson(TABS[(TABS.indexOf(ui.person) + by) % 3]); $('tab-' + ui.person).focus();
  });
  for (const f of ['kind', 'genre', 'lang', 'service']) $(f).onchange = e => { ui[f] = e.target.value; ui.page = 0; keep.set('tt-filters-' + ui.person, { kind: ui.kind, genre: ui.genre, lang: ui.lang, service: ui.service }); render(); };
  const turn = by => { ui.page += by; render(); $('picks-s').scrollIntoView(); };
  $('prev').onclick = () => turn(-1); $('next-page').onclick = () => turn(1);
  $('toast').lastChild.onclick = () => { $('toast').hidden = true; undo?.(); };
  $('shuffle').onclick = () => { ui.shuffle++; render(); };
  $('find').onclick = findNew;
  $('add').onsubmit = e => e.preventDefault();
  $('add-stars').innerHTML = stars('', 'this title').replace(/^<span[^>]*>|<\/span>$/g, '');
  $('key-save').onclick = () => { const v = $('key').value.trim(); if (!v) return $('key').focus(); phone.setKey(v); $('key').value = ''; state.text = 'Checking the key…'; renderSync(); sync(); };
  $('key-drop').onclick = () => { phone.setKey(''); renderSync(); sync(); };
  // Sync at the top: everything on this phone and everything on GitHub, both people, right now.
  $('sync-top').onclick = async () => {
    if (state.busy) return;
    $('sync-top').disabled = true; $('sync-top').textContent = 'Syncing…';
    await sync();
    $('sync-top').disabled = false; $('sync-top').textContent = 'Sync';
    const n = p => entriesOf(p).filter(e => e.stars).length;
    if (state.ok) toast(`${state.text} ${PEOPLE.abhi}: ${n('abhi')} ratings. ${PEOPLE.atrayee}: ${n('atrayee')}.`);
    else { toast(state.text); if (state.needsKey) { $('sync-d').open = true; $('sync-d').scrollIntoView(); } }
  };

  /* ---------- asking Claude ---------- */
  const SHAPE = `{"title": string, "year": number, "type": "movie" or "series", "lang": original language in English, "tags": 4 to 7 strings, only from the list, "about": one plain sentence under 100 characters in your own words, "imdb": number or null, "rt": Rotten Tomatoes critics percentage or null, "where": array of streaming services that carry it in the United Arab Emirates, using these names when they apply: ${SERVICES.join(', ')}}`;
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
- The viewer lives in the United Arab Emirates. Each title must be out already and streamable there${ui.service ? ' on ' + ui.service : ''}.
- ${canSearch ? 'Search the web for each title to confirm its current IMDb rating, Rotten Tomatoes critics score and UAE streaming service. Use null for a rating you could not find. Never guess.' : 'Use null for any rating you are not sure of.'}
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
      const r = await sample.json(`Search the web for the ${t.type} "${t.title}"${t.year ? ` (${t.year})` : ''}. Find its current IMDb rating, its Rotten Tomatoes critics score and which streaming services carry it in the United Arab Emirates. Use null or an empty array for anything you could not confirm. Never guess.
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
  async function addTitle(n) {
    const q = $('q').value.trim(), p = ui.person;
    if (!q) { $('q').focus(); return toast('Type a title first, then tap the stars.'); }
    if (ui.busy.add) return;
    let t = catalogue().find(x => x.title.toLowerCase() === q.toLowerCase());
    if (!t) {
      let got = null;
      if (sample) {
        ui.busy.add = true; toast(`Looking up ${q}…`);
        try { got = clean(await sample.json(`A viewer says they have watched "${q}". Identify the movie or series they most likely mean${canSearch ? ', searching the web if needed for its ratings and UAE streaming service' : ''}. If nothing matches, reply null.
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
  window.ttBack = () => { const d = document.querySelector('dialog[open]'); d?.close(); return !!d; };
  window.ttUpdate = v => { $('update').hidden = false; $('update').firstElementChild.textContent = `Version ${v} is ready.`; $('check-update').disabled = false; $('check-update').textContent = 'Check for updates'; scrollTo(0, 0); };
  window.ttNoUpdate = ok => { $('check-update').disabled = false; $('check-update').textContent = 'Check for updates'; toast(ok ? 'You have the latest version.' : 'Could not check. Try again when you are online.'); };
  $('update-go').onclick = () => { $('update-go').disabled = true; setTimeout(() => { $('update-go').disabled = false; }, 4000); phone.update(); };
  if (phone?.checkUpdate) {
    $('app-version').hidden = false; $('version').textContent = 'Version ' + phone.version();
    $('check-update').onclick = () => { $('check-update').disabled = true; $('check-update').textContent = 'Checking…'; phone.checkUpdate(); };
  }

  /* ---------- start ---------- */
  addEventListener('claude:export', e => { if (ready) e.detail.setRows('#picks', picks.map(r => ({ For: PEOPLE[ui.person] || 'Both', Title: r.title.title, Year: r.title.year, Type: r.title.type, 'Stream in UAE': r.title.where.join(', '), IMDb: r.title.imdb ?? '', 'Rotten Tomatoes': r.title.rt ?? '' }))); });
  const hot = window.claude?.hot;
  hot?.snapshot?.(() => ({ person: ui.person, page: ui.page, q: $('q').value }));
  const boot = d => { if (TABS.includes(d?.person)) { ui.person = d.person; loadFilters(); } if (d?.page) ui.page = d.page; if (d?.q) $('q').value = d.q; $('covers-by').hidden = !PICTURES; start(); startClaude(); };
  hot?.ready ? hot.ready(boot) : boot(hot?.data);
  // Coming back is when "did you watch it?" matters, and when the other phone may have news.
  document.addEventListener('visibilitychange', () => { if (!document.hidden) render(); sync(); });
  addEventListener('online', sync);
})();
