// Two Tickets: the page itself. titles.js holds the starter list, engine.js does the learning.
(() => {
  const { TITLES, makeId } = TT_DATA, { recommend, tasteSummary, toAsk, ASK_AFTER } = TT_ENGINE;
  const PEOPLE = { abhi: 'Abhi', atrayee: 'Atrayee' };
  const SERVICES = ['Netflix', 'Prime Video', 'OSN+', 'Disney+', 'Apple TV', 'STARZPLAY', 'SonyLIV'];
  const TAGS = [...new Set(TITLES.flatMap(t => t.tags))];
  const $ = id => document.getElementById(id);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.8 6 6.5.8-4.8 4.5 1.3 6.5L12 17.3l-5.8 3.3 1.3-6.5L2.7 9.6l6.5-.8z"/></svg>';

  const ui = { person: 'abhi', kind: '', open: new Set(), shuffle: 0, all: false, busy: {} };
  const data = { entries: new Map(), titles: new Map(), checks: new Map(), settings: new Map() };
  let ready = false, store = null, sample = null, canSearch = false;
  try { const p = localStorage.getItem('tt-person'); if (PEOPLE[p]) ui.person = p; } catch {}

  /* ---------- saving: shared database inside Claude, this browser otherwise ---------- */
  function localStore() {
    const KEY = 'two-tickets';
    let all = {};
    try { all = JSON.parse(localStorage.getItem(KEY)) || {}; } catch {}
    for (const c in data) Object.entries(all[c] || {}).forEach(([k, v]) => data[c].set(k, v));
    const save = () => { const o = {}; for (const c in data) o[c] = Object.fromEntries(data[c]); localStorage.setItem(KEY, JSON.stringify(o)); };
    return {
      async put(c, id, v) { data[c].set(id, v); save(); render(); },
      async del(c, id) { data[c].delete(id); save(); render(); }
    };
  }
  function sharedStore(db) {
    const heard = new Set();
    const timer = setTimeout(() => notice('Your list is taking a while to load. It will appear as soon as the connection is back.'), 10000);
    for (const c in data) db.collection(c).onSnapshot(snap => {
      data[c] = new Map(snap.docs.map(d => [d.id, d.data()]));
      if (!snap.metadata.fromCache) heard.add(c);
      if (heard.size === Object.keys(data).length) { clearTimeout(timer); if (!ready) { ready = true; notice(''); } }
      if (ready) render();
    }, () => { clearTimeout(timer); notice('Your list could not be loaded. Close the page and open it again.'); });
    return { put: (c, id, v) => db.doc(c + '/' + id).set(v), del: (c, id) => db.doc(c + '/' + id).delete() };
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
      notice(window.claude?.use ? 'Sign in to Claude to share this list. For now, ratings are kept in this browser only.' : 'Ratings are kept in this browser only. Open the Claude version to share them between two phones.');
      render();
    }
  }
  async function startClaude() {
    sample = window.claude?.use ? await claude.use('sample').catch(() => null) : null;
    if (!sample) return;
    canSearch = !!(await sample.limits().catch(() => null))?.webSearch;
    if (ready) render();
  }

  /* ---------- reading ---------- */
  function catalogue() {
    const all = new Map(TITLES.map(t => [t.id, t]));
    data.titles.forEach((t, id) => { if (t?.title) all.set(id, { where: [], tags: [], ...t, id }); });
    data.checks.forEach((c, id) => { const t = all.get(id); if (t) all.set(id, { ...t, imdb: c.imdb ?? t.imdb, rt: c.rt ?? t.rt, where: c.where?.length ? c.where : t.where, imdbOk: c.imdb != null || t.imdbOk, rtOk: c.rt != null || t.rtOk, checkedAt: c.at }); });
    return [...all.values()];
  }
  const entriesOf = p => [...data.entries.values()].filter(e => e.person === p);
  const keyOf = (p, id) => p + '__' + id;
  const services = () => data.settings.get('home')?.services || [];
  const other = () => ui.person === 'abhi' ? 'atrayee' : 'abhi';
  const me = () => PEOPLE[ui.person];

  function picksFor(p, list, kind) {
    const es = entriesOf(p), opts = { services: services(), boost: t => t.foundFor === p ? 0.12 : 0 };
    if (kind) return recommend(list, es, { ...opts, type: kind });
    // "Everything" always mixes the two, whatever the history leans towards.
    return [...recommend(list, es, { ...opts, type: 'series', limit: 7 }), ...recommend(list, es, { ...opts, type: 'movie', limit: 6 })].sort((a, b) => b.score - a.score);
  }

  /* ---------- drawing ---------- */
  const stars = (id, title, on = 0, small = '') => `<span class="stars ${small}" role="group" aria-label="Your rating for ${esc(title)}">${[1, 2, 3, 4, 5].map(n =>
    `<button type="button" data-act="rate" data-id="${esc(id)}" data-n="${n}" class="${n <= on ? 'on' : ''}" aria-label="${n} out of 5" ${n === on ? 'aria-pressed="true"' : ''}>${STAR}</button>`).join('')}</span>`;
  const tagName = x => x === 'scifi' ? 'sci-fi' : x === 'spy' ? 'spies' : x;
  const kindName = t => t.type === 'movie' ? 'Movie' : 'Series';
  const meta = t => [t.year, kindName(t), t.lang].filter(Boolean).join(', ');
  const day = ms => new Date(ms).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  const find = (site, t) => site + encodeURIComponent(t.title);

  function score(t, v, ok, unit, label, url) {
    return `<a href="${esc(url)}" target="_blank" rel="noopener">${v != null && !ok ? '<small>about</small>' : ''}<b class="${v == null ? 'none' : ''}">${v == null ? 'Not listed' : (unit ? Math.round(v) + unit : Number(v).toFixed(1))}</b><span>${label}</span></a>`;
  }
  function ticket(r, lead, alsoFits) {
    const t = r.title, b = r.because, busy = ui.busy[t.id];
    const why = t.foundFor === ui.person && t.why ? esc(t.why)
      : b ? `Because you gave ${esc(b.title)} ${b.stars} out of 5${b.shared.length ? ': ' + esc(b.shared.map(tagName).join(', ')) : ''}` : '';
    return `<article class="ticket ${lead ? 'lead' : ''}"><div class="main">
      <p class="meta">${esc(meta(t))}</p><h3>${esc(t.title)}</h3><p class="about">${esc(t.about)}</p>
      <p class="where">${t.where?.length ? esc(t.where.join(', ')) : 'Moves between services'} <span>in the UAE, <a href="${esc(find('https://www.justwatch.com/ae/search?q=', t))}" target="_blank" rel="noopener" style="color:inherit">see all options</a></span></p>
      ${why ? `<p class="why">${why}</p>` : ''}${alsoFits ? `<p class="why">Also a good fit for ${PEOPLE[other()]}</p>` : ''}
      ${ui.open.has(t.id) ? `<div class="row"><b>How was it?</b>${stars(t.id, t.title)}<button class="plain" data-act="close" data-id="${esc(t.id)}">Cancel</button></div>`
        : `<div class="row"><button class="btn go" data-act="next" data-id="${esc(t.id)}">Watch next</button><button class="btn" data-act="open" data-id="${esc(t.id)}">Seen it</button><button class="plain" data-act="skip" data-id="${esc(t.id)}">Not for me</button></div>`}
      </div><div class="stub">${score(t, t.imdb, t.imdbOk, '', 'IMDb', find('https://www.imdb.com/find/?q=', t))}${score(t, t.rt, t.rtOk, '%', 'Rotten Tomatoes', find('https://www.rottentomatoes.com/search?search=', t))}
      ${sample && canSearch ? `<button class="plain" data-act="check" data-id="${esc(t.id)}" ${busy ? 'disabled' : ''}>${busy ? 'Checking…' : 'Check ratings'}</button>` : ''}${t.checkedAt ? `<small>Checked ${esc(day(t.checkedAt))}</small>` : ''}</div></article>`;
  }
  // Well-known titles of different kinds, so the first few taps say a lot.
  const STARTERS = ['Breaking Bad', '3 Idiots', 'Stranger Things', 'Panchayat', 'Inception', 'Crash Landing on You', 'Game of Thrones', 'Zindagi Na Milegi Dobara', 'Ted Lasso', 'Sacred Games', 'Bridgerton', 'Interstellar', 'Mirzapur', 'Squid Game', 'Queen', 'The Dark Knight', 'Coco', 'The Family Man', 'Dark', 'Dangal', 'Parasite', 'Peaky Blinders', 'Kuch Kuch Hota Hai', 'Black Mirror', 'Andhadhun', 'Succession', 'Fleabag', 'Scam 1992', 'Chernobyl', 'Heartstopper', 'Glass Onion', 'Made in Heaven', 'Delhi Crime', 'Severance', 'Sex Education', 'The Bear'];

  function render() {
    if (!ready) return;
    const hadFocus = $('panel').contains(document.activeElement), p = ui.person, list = catalogue(), byId = new Map(list.map(t => [t.id, t]));
    const es = entriesOf(p), rated = es.filter(e => e.status === 'watched' && e.stars), now = Date.now();
    document.body.dataset.person = p;
    document.querySelectorAll('[role=tab]').forEach(b => { const on = b.dataset.person === p; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; });
    $('panel').setAttribute('aria-labelledby', 'tab-' + p);

    const ask = toAsk(es, now).filter(e => byId.has(e.titleId)).slice(0, 2);
    $('ask').hidden = !ask.length;
    $('ask').innerHTML = ask.map(e => { const t = byId.get(e.titleId); return `<div class="ask"><div><h2>Did you watch ${esc(t.title)}?</h2><p>Rate it out of 5 to mark it as watched. The picks below will adjust.</p></div><div class="row">${stars(t.id, t.title)}${e.status === 'next' ? `<button class="btn" data-act="later" data-id="${esc(t.id)}">Not yet</button>` : ''}<button class="plain" data-act="drop" data-id="${esc(t.id)}">Remove</button></div></div>`; }).join('');

    const picks = picksFor(p, list, ui.kind), oth = entriesOf(other()).filter(e => e.stars).length >= 3
      ? new Set(recommend(list, entriesOf(other()), { limit: 30 }).map(r => r.title.id)) : new Set();
    $('picks-h').textContent = `Picks for ${me()}`;
    $('picks-p').textContent = rated.length >= 3 ? `Built from ${rated.length} ratings. Each new one re-sorts this list.`
      : `These are well-reviewed starting points. Rate ${rated.length ? 3 - rated.length + ' more' : 'three'} that you have seen and they become yours.`;
    $('picks').innerHTML = picks.length ? picks.map((r, i) => ticket(r, i === 0, oth.has(r.title.id))).join('')
      : '<p class="wait">Nothing left on this list with those filters. Try another service, or find new picks below.</p>';
    document.querySelectorAll('#kind button').forEach(b => b.setAttribute('aria-pressed', b.dataset.kind === ui.kind));
    const mine = services();
    $('services').innerHTML = SERVICES.map(s => `<button data-act="service" data-id="${esc(s)}" aria-pressed="${mine.includes(s)}">${esc(s)}</button>`).join('');
    $('svc-sum').textContent = mine.length ? 'Only showing ' + mine.join(', ') : 'Only show what we subscribe to';

    $('find').hidden = !sample;
    $('find-p').textContent = rated.length ? `Claude reads ${me()}’s ratings${canSearch ? ', searches the web' : ''} and adds six that are not on this list. It uses your Claude allowance and takes a minute or two.`
      : 'Rate at least one title first, so Claude has something to go on.';
    $('find-btn').disabled = !rated.length || !!ui.busy.find;
    $('find-btn').textContent = ui.busy.find ? 'Looking…' : 'Find six new picks';

    const next = es.filter(e => e.status === 'next' && byId.has(e.titleId)).sort((a, b) => a.at - b.at);
    $('next-s').hidden = !next.length;
    $('next').innerHTML = next.map(e => { const t = byId.get(e.titleId); return `<li><div><b>${esc(t.title)}</b><br>${esc(meta(t))}${t.where?.length ? ', ' + esc(t.where.join(', ')) : ''}</div><div class="end">${stars(t.id, t.title, 0, 'small')}<button class="plain" data-act="drop" data-id="${esc(t.id)}">Remove</button></div></li>`; }).join('');

    // Until there is something to learn from, rating comes first on the page.
    const cold = rated.length < 3, rs = $('rate-s');
    if (cold !== (rs.nextElementSibling === $('picks-s'))) cold ? $('picks-s').before(rs) : $('next-s').after(rs);
    $('rate-p').textContent = 'Tap the stars for anything you know, or type any other title. Low ratings teach it as much as high ones.';
    const has = new Set(es.map(e => e.titleId));
    const start = [...STARTERS.map(n => list.find(t => t.title === n)), ...list].filter((t, i, a) => t && !has.has(t.id) && a.indexOf(t) === i);
    const from = start.length ? (ui.shuffle * 6) % start.length : 0;
    $('rate').innerHTML = start.slice(from, from + 6).map(t => `<li><div><b>${esc(t.title)}</b><br>${esc(meta(t))}</div><div class="end">${stars(t.id, t.title, 0, 'small')}</div></li>`).join('');
    const opts = list.map(t => `<option value="${esc(t.title)}">`).join('');
    if ($('known').dataset.n !== String(list.length)) { $('known').innerHTML = opts; $('known').dataset.n = list.length; }

    const seen = es.filter(e => e.status === 'watched').sort((a, b) => b.at - a.at), sum = tasteSummary(list, es);
    $('learn-s').hidden = !seen.length;
    $('taste').innerHTML = sum.likes.map(r => `<dt>${esc(tagName(r.name))}</dt><dd><i style="width:${r.pct}%"></i></dd>`).join('')
      + sum.avoids.map(r => `<dt>less ${esc(tagName(r.name))}</dt><dd class="no"><i style="width:${r.pct}%"></i></dd>`).join('');
    const row = e => { const t = byId.get(e.titleId) || { title: e.title || e.titleId }; return `<li><div><b>${esc(t.title)}</b><br>${esc(day(e.at))}</div><div class="end">${stars(e.titleId, t.title, e.stars || 0, 'small')}<button class="plain" data-act="drop" data-id="${esc(e.titleId)}">Remove</button></div></li>`; };
    $('history').innerHTML = (ui.all ? seen : seen.slice(0, 6)).map(row).join('');
    $('more').hidden = seen.length <= 6; $('more').textContent = ui.all ? 'Show fewer' : `Show all ${seen.length}`;
    $('foot').textContent = `Ratings marked “about” are from memory and were not looked up; the rest came from published lists read in December 2026. Streaming homes are for the UAE and can change. ${sample && canSearch ? 'Check ratings looks up all three for a title.' : 'Tap a rating to see the live one.'}`;
    if (hadFocus && document.activeElement === document.body) $('picks-h').focus({ preventScroll: true });
  }

  /* ---------- actions ---------- */
  function notice(text) { $('notice').textContent = text; $('notice').hidden = !text; }
  let toastTimer, undo;
  function toast(text, back) {
    undo = back; const el = $('toast'); el.firstChild.textContent = text; el.lastChild.hidden = !back; el.hidden = false;
    clearTimeout(toastTimer); toastTimer = setTimeout(() => { el.hidden = true; }, 7000);
  }
  async function setEntry(id, patch, text, p = ui.person) {
    const key = keyOf(p, id), before = data.entries.get(key), t = catalogue().find(x => x.id === id);
    const ok = await save(() => patch ? store.put('entries', key, { person: p, titleId: id, title: t?.title || before?.title || id, at: Date.now(), ...patch }) : store.del('entries', key));
    if (ok && text) toast(text, () => save(() => before ? store.put('entries', key, { ...before }) : store.del('entries', key)));
    return ok;
  }
  const titleOf = id => catalogue().find(t => t.id === id);
  const acts = {
    async rate(id, n) {
      const t = titleOf(id), before = data.entries.get(keyOf(ui.person, id));
      ui.open.delete(id);
      await setEntry(id, { status: 'watched', stars: n, at: before?.status === 'watched' ? before.at : Date.now() }, `${t?.title || 'It'} is marked as watched, ${n} out of 5. Picks updated.`);
    },
    next(id) { const t = titleOf(id); return setEntry(id, { status: 'next', askAt: Date.now() + ASK_AFTER[t.type] }, `Saved. You will be asked how ${t.title} was.`); },
    skip(id) { return setEntry(id, { status: 'skip' }, `${titleOf(id).title} is hidden, with less like it.`); },
    later(id) { return setEntry(id, { ...data.entries.get(keyOf(ui.person, id)), askAt: Date.now() + 24 * 3600e3 }, 'You will be asked again tomorrow.'); },
    drop(id) { return setEntry(id, null, 'Removed.'); },
    open(id) { ui.open.add(id); render(); }, close(id) { ui.open.delete(id); render(); },
    service(s) { const on = services(), v = on.includes(s) ? on.filter(x => x !== s) : [...on, s]; return save(() => store.put('settings', 'home', { services: v })); },
    check
  };
  document.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.person) return pickPerson(b.dataset.person);
    if (b.dataset.kind != null) { ui.kind = b.dataset.kind; return render(); }
    if (b.dataset.act && ready) {
      if (b.closest('#add')) return addTitle(+b.dataset.n);
      acts[b.dataset.act](b.dataset.id, +b.dataset.n);
    }
  });
  function pickPerson(p) { ui.person = p; ui.open.clear(); ui.all = false; try { localStorage.setItem('tt-person', p); } catch {} document.body.dataset.person = p; render(); }
  document.querySelector('[role=tablist]').addEventListener('keydown', e => {
    if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
    pickPerson(other()); $('tab-' + ui.person).focus();
  });
  $('toast').lastChild.onclick = () => { $('toast').hidden = true; undo?.(); };
  $('shuffle').onclick = () => { ui.shuffle++; render(); };
  $('more').onclick = () => { ui.all = !ui.all; render(); };
  $('find-btn').onclick = findNew;
  $('add').onsubmit = e => e.preventDefault();
  $('add-stars').innerHTML = stars('', 'this title').replace(/^<span[^>]*>|<\/span>$/g, '');

  /* ---------- asking Claude ---------- */
  const SHAPE = `{"title": string, "year": number, "type": "movie" or "series", "lang": original language in English, "tags": 4 to 7 strings, only from the list, "about": one plain sentence under 100 characters in your own words, "imdb": number or null, "rt": Rotten Tomatoes critics percentage or null, "where": array of streaming services that carry it in the United Arab Emirates, using these names when they apply: ${SERVICES.join(', ')}}`;
  const num = (v, lo, hi) => { const n = typeof v === 'string' ? parseFloat(v) : v; return typeof n === 'number' && n >= lo && n <= hi ? n : null; };
  const str = (v, n) => typeof v === 'string' ? v.trim().slice(0, n) : '';
  const places = v => Array.isArray(v) ? v.map(x => str(x, 30)).filter(Boolean).slice(0, 4) : [];
  function clean(raw) {
    const title = str(raw?.title, 120), year = num(raw?.year, 1900, 2100);
    if (!title || !year) return null;
    return {
      title, year, type: raw.type === 'movie' ? 'movie' : 'series', lang: str(raw.lang, 30), about: str(raw.about, 160),
      tags: Array.isArray(raw.tags) ? [...new Set(raw.tags.map(x => str(x, 30).toLowerCase()))].filter(x => TAGS.includes(x)).slice(0, 8) : [],
      imdb: num(raw.imdb, 1, 10), rt: num(raw.rt, 0, 100), where: places(raw.where), imdbOk: canSearch, rtOk: canSearch, ...(canSearch ? { checkedAt: Date.now() } : {})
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
    const no = es.filter(e => e.status === 'skip').map(line).filter(Boolean).slice(-40), svc = services();
    ui.busy.find = true; render();
    try {
      const out = await sample.json(`Recommend six titles for one viewer to watch next, based on their own ratings out of 5.

Their ratings:
${rated.join('\n')}
${no.length ? '\nThey turned these down:\n' + no.join('\n') : ''}

Rules:
- Work out what the high ratings share and what the low ratings share. Suggest titles that fit, including at least two from the last two years and one less obvious choice.
- ${ui.kind ? 'All six must be ' + (ui.kind === 'movie' ? 'movies.' : 'series.') : 'Mix movies and series.'}
- The viewer lives in the United Arab Emirates. Each title must be out already and streamable there${svc.length ? ', on one of: ' + svc.join(', ') : ''}.
- ${canSearch ? 'Search the web for each title to confirm its current IMDb rating, Rotten Tomatoes critics score and UAE streaming service. Use null for a rating you could not find. Never guess.' : 'Use null for any rating you are not sure of.'}
- Do not suggest any of these: ${list.map(t => t.title).join('; ')}.

Tags to choose from: ${TAGS.join(', ')}.

Reply with only a JSON array of six objects shaped like ${SHAPE}, each with one more field "why": one sentence under 120 characters that speaks to the viewer as "you" and names a title they rated.`, opts());
      const found = (Array.isArray(out) ? out : []).map(r => [clean(r), str(r?.why, 180)]).filter(([t]) => t && !known(t)).slice(0, 6);
      let n = 0;
      for (const [t, why] of found) if (await save(() => store.put('titles', makeId(t.title, t.year), { ...t, why, foundFor: p, at: Date.now() }))) n++;
      toast(n ? `${n} new ${n === 1 ? 'pick' : 'picks'} added for ${PEOPLE[p]}.` : 'Nothing new came back this time. Rate a few more and try again.');
    } catch (e) { toast(claudeError(e)); }
    ui.busy.find = false; render();
  }

  async function check(id) {
    const t = titleOf(id); ui.busy[id] = true; render();
    try {
      const r = await sample.json(`Search the web for the ${t.type} "${t.title}" (${t.year}). Find its current IMDb rating, its Rotten Tomatoes critics score and which streaming services carry it in the United Arab Emirates. Use null or an empty array for anything you could not confirm. Never guess.
Reply with only JSON: {"imdb": number or null, "rt": number or null, "where": array of service names, using these when they apply: ${SERVICES.join(', ')}}`, opts());
      const c = { imdb: num(r?.imdb, 1, 10), rt: num(r?.rt, 0, 100), where: places(r?.where) };
      if (c.imdb == null && c.rt == null && !c.where.length) toast(`Nothing could be confirmed for ${t.title}.`);
      else if (await save(() => store.put('checks', id, { ...c, at: Date.now() }))) toast(`${t.title} is up to date.`);
    } catch (e) { toast(claudeError(e)); }
    delete ui.busy[id]; render();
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
      } else return toast('That one is not on the list. Adding new titles needs Claude, so open this page in Claude.');
      t = known(got);
      if (!t) { const id = makeId(got.title, got.year); if (!await save(() => store.put('titles', id, { ...got, at: Date.now() }))) return; t = { id, title: got.title, ...got }; }
    }
    if ($('q').value.trim() === q) $('q').value = '';
    await setEntry(t.id, { status: 'watched', stars: n, title: t.title }, `${t.title} (${t.year}) is marked as watched, ${n} out of 5.`, p);
  }

  /* ---------- start ---------- */
  addEventListener('claude:export', e => { if (ready) e.detail.setRows('#picks', picksFor(ui.person, catalogue(), ui.kind).map(r => ({ For: me(), Title: r.title.title, Year: r.title.year, Type: kindName(r.title), 'Stream in UAE': r.title.where.join(', '), IMDb: r.title.imdb ?? '', 'Rotten Tomatoes': r.title.rt ?? '' }))); });
  const hot = window.claude?.hot;
  hot?.snapshot?.(() => ({ person: ui.person, kind: ui.kind, q: $('q').value }));
  const boot = d => { if (PEOPLE[d?.person]) ui.person = d.person; if (d?.kind) ui.kind = d.kind; if (d?.q) $('q').value = d.q; document.body.dataset.person = ui.person; start(); startClaude(); };
  hot?.ready ? hot.ready(boot) : boot(hot?.data);
  // Coming back to the page is when "did you watch it?" matters.
  document.addEventListener('visibilitychange', () => { if (!document.hidden) render(); });
})();
