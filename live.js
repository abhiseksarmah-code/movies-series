// The whole catalogue, searched live from the phone.
// TMDB supplies titles, covers, descriptions and where they stream (India first). OMDb supplies the IMDb and Rotten Tomatoes scores.
// Both need a free key that stays on the phone. Nothing fetched here is published: only what somebody rates or saves is kept.
(function (root) {
  const COUNTRY = 'IN', API = 'https://api.themoviedb.org/3', IMG = 'https://image.tmdb.org/t/p/w342';
  // TMDB's genre numbers, for movies and for series, against this app's tags.
  const TAG = {
    28: ['action'], 12: ['action'], 16: ['animation'], 35: ['comedy'], 80: ['crime'], 18: ['drama'], 10751: ['family'], 14: ['fantasy'], 36: ['history'], 27: ['horror'],
    10402: ['music'], 9648: ['mystery'], 10749: ['romance'], 878: ['scifi'], 53: ['thriller'], 10752: ['war'], 99: ['documentary'], 37: ['western'],
    10759: ['action'], 10765: ['scifi', 'fantasy'], 10768: ['war', 'politics'], 10762: ['family'], 10764: ['reality'], 10766: ['drama', 'romance'], 10767: ['talk']
  };
  const MOVIE = { action: 28, animation: 16, comedy: 35, crime: 80, drama: 18, family: 10751, fantasy: 14, history: 36, horror: 27, music: 10402, mystery: 9648, romance: 10749, scifi: 878, thriller: 53, war: 10752 };
  const SERIES = { action: 10759, animation: 16, comedy: 35, crime: 80, drama: 18, family: 10751, fantasy: 10765, mystery: 9648, scifi: 10765, war: 10768 }; // the rest are found by keyword
  const LANG = {
    en: 'English', hi: 'Hindi', bn: 'Bengali', as: 'Assamese', ta: 'Tamil', te: 'Telugu', ml: 'Malayalam', kn: 'Kannada', mr: 'Marathi', pa: 'Punjabi', gu: 'Gujarati', or: 'Odia', ur: 'Urdu', ne: 'Nepali', si: 'Sinhala',
    ko: 'Korean', ja: 'Japanese', zh: 'Chinese', cn: 'Cantonese', th: 'Thai', id: 'Indonesian', tl: 'Tagalog', vi: 'Vietnamese', es: 'Spanish', fr: 'French', de: 'German', it: 'Italian', pt: 'Portuguese', nl: 'Dutch', da: 'Danish', sv: 'Swedish', no: 'Norwegian',
    fi: 'Finnish', is: 'Icelandic', pl: 'Polish', cs: 'Czech', hu: 'Hungarian', ro: 'Romanian', el: 'Greek', ru: 'Russian', uk: 'Ukrainian', tr: 'Turkish', ar: 'Arabic', fa: 'Persian', he: 'Hebrew'
  };
  const CODE = Object.fromEntries(Object.entries(LANG).map(([k, v]) => [v, k]));
  // How many people must have rated a title before it counts. Lower for languages with fewer raters.
  const enough = code => code === 'en' ? 150 : ['hi', 'ko', 'ja', 'es', 'fr'].includes(code) ? 25 : code ? 5 : 80;
  const SERVICE = [[/netflix/i, 'Netflix'], [/amazon prime|prime video/i, 'Prime Video'], [/hotstar|disney|hbo/i, 'JioHotstar'], [/apple tv/i, 'Apple TV'], [/sony ?liv/i, 'SonyLIV'], [/zee ?5/i, 'ZEE5'], [/lionsgate/i, 'Lionsgate Play'], [/sun ?nxt/i, 'Sun NXT'], [/hoichoi/i, 'Hoichoi'], [/^aha/i, 'aha'], [/crunchyroll/i, 'Crunchyroll'], [/mubi/i, 'MUBI'], [/discovery/i, 'discovery+'], [/manorama/i, 'ManoramaMAX'], [/mx player/i, 'MX Player']];
  const PLATFORMS = SERVICE.map(s => s[1]);
  const service = n => SERVICE.find(([r]) => r.test(n))?.[1] || n;
  const year = d => +(d || '').slice(0, 4) || null;

  // keys() gives {tmdb, omdb}. get(url, options) fetches JSON and throws {status} when refused.
  function create({ keys, get, today = () => new Date().toISOString().slice(0, 10) }) {
    let running = 0; const waiting = [], words = new Map(), providers = {};
    // At most six questions at a time, which keeps well inside TMDB's limits.
    const turn = async f => { if (running >= 6) await new Promise(r => waiting.push(r)); running++; try { return await f(); } finally { running--; waiting.shift()?.(); } };
    function tmdb(path, q = {}) {
      const key = keys().tmdb, long = key.length > 60; // the long "read access token" goes in a header, the short key in the address
      const u = new URL(API + path); Object.entries({ language: 'en-US', ...q, ...(long ? {} : { api_key: key }) }).forEach(([k, v]) => v != null && v !== '' && u.searchParams.set(k, v));
      return turn(() => get(u.href, long ? { headers: { Authorization: 'Bearer ' + key } } : undefined));
    }
    function title(r, type) {
      const name = r.title || r.name, when = r.release_date || r.first_air_date;
      if (!name || !when || when > today() || r.adult) return null; // released titles only
      return {
        id: `tmdb-${type === 'movie' ? 'm' : 's'}-${r.id}`, tmdb: r.id, title: name, year: year(when), date: when, type, lang: LANG[r.original_language] || '', about: r.overview || '', live: true,
        tags: [...new Set((r.genre_ids || (r.genres || []).map(g => g.id)).flatMap(g => TAG[g] || []))], score: r.vote_average || null, votes: r.vote_count || 0,
        poster: r.poster_path ? IMG + r.poster_path : null, imdb: null, rt: null, where: []
      };
    }
    const list = (r, type) => (r.results || []).map(x => title(x, type)).filter(Boolean);
    const kind = type => type === 'movie' ? 'movie' : 'tv';

    async function find(t) { // a starter title's number on TMDB
      const r = await tmdb('/search/' + kind(t.type), { query: t.title, [t.type === 'movie' ? 'year' : 'first_air_date_year']: t.year });
      const same = x => (x.title || x.name || '').toLowerCase() === t.title.toLowerCase();
      if (r.results?.length) return r.results.find(same)?.id || r.results[0].id;
      // Festival and home release years differ: try again without the year, keeping to a year either side.
      const all = (await tmdb('/search/' + kind(t.type), { query: t.title })).results || [], near = x => Math.abs((year(x.release_date || x.first_air_date) || 0) - t.year) <= 1;
      return all.find(x => same(x) && near(x))?.id || all.find(near)?.id || null;
    }
    const like = async (t, page = 1) => list(await tmdb(`/${kind(t.type)}/${t.tmdb}/recommendations`, { page }), t.type);

    async function keyword(w) {
      if (!words.has(w)) words.set(w, tmdb('/search/keyword', { query: w, language: '' }).then(r => (r.results || []).find(x => x.name.toLowerCase() === w)?.id || null));
      return words.get(w);
    }
    async function platform(name, type) { // every TMDB number that stands for this service in India
      providers[type] ??= tmdb('/watch/providers/' + kind(type), { watch_region: COUNTRY }).then(r => r.results || []);
      return (await providers[type]).filter(p => service(p.provider_name) === name).map(p => p.provider_id).join('|');
    }
    // One page of everything TMDB has for these filters.
    // sort: 'popular', 'best', 'new' (latest release first) or 'old'. inYear keeps to one year.
    async function browse({ type, genre, lang, platform: on, sort, page, inYear }) {
      const day = type === 'movie' ? 'primary_release_date' : 'first_air_date';
      const code = CODE[lang], q = { page, include_adult: false, sort_by: { best: 'vote_average.desc', new: day + '.desc', old: day + '.asc' }[sort] || 'popularity.desc',
        // Something released last week has few votes, so the bar is low when sorting by date.
        'vote_count.gte': sort === 'new' || inYear >= +today().slice(0, 4) - 1 ? (code && enough(code) <= 5 ? 2 : 10) : enough(code) * (sort === 'best' && !code ? 5 : 1), with_original_language: code };
      q[day + '.lte'] = today();
      if (inYear) q[type === 'movie' ? 'primary_release_year' : 'first_air_date_year'] = inYear;
      if (genre) {
        const g = (type === 'movie' ? MOVIE : SERIES)[genre];
        if (g) q.with_genres = g; else { const k = await keyword(genre); if (!k) return { titles: [], more: false }; q.with_keywords = k; }
      }
      if (on) { const p = await platform(on, type); if (!p) return { titles: [], more: false }; q.with_watch_providers = p; q.watch_region = COUNTRY; }
      const r = await tmdb('/discover/' + kind(type), q);
      return { titles: list(r, type), more: page < Math.min(r.total_pages || 0, 500), total: r.total_results || 0 };
    }
    async function search(text) {
      const r = await tmdb('/search/multi', { query: text, include_adult: false });
      return (r.results || []).filter(x => ['movie', 'tv'].includes(x.media_type)).map(x => title(x, x.media_type === 'movie' ? 'movie' : 'series')).filter(Boolean).slice(0, 8);
    }
    // Streaming homes and scores for one title, asked for when its ticket is shown.
    async function details(t) {
      const id = t.tmdb || await find(t); if (!id) return null;
      const d = await tmdb(`/${kind(t.type)}/${id}`, { append_to_response: `external_ids,watch/providers,recommendations,${t.type === 'movie' ? 'credits' : 'aggregate_credits'}` }), all = d['watch/providers']?.results || {};
      const names = c => [...new Set([...(all[c]?.flatrate || []), ...(all[c]?.free || []), ...(all[c]?.ads || [])].map(p => service(p.provider_name)))].slice(0, 3);
      let where = names(COUNTRY), from = '';
      if (!where.length) for (const c of ['US', 'GB', 'AE', ...Object.keys(all)]) if (names(c).length) { where = names(c); from = c; break; } // not in India: say where it is
      const out = { tmdb: id, where, from, poster: d.poster_path ? IMG + d.poster_path : null, score: d.vote_average || null, date: d.release_date || d.first_air_date || '', about: d.overview || '', at: Date.now() };
      // The leading cast, and who directed it (a movie) or created it (a series).
      const credits = d.credits || d.aggregate_credits || {};
      out.cast = (credits.cast || []).slice(0, 6).map(c => c.name).filter(Boolean);
      out.by = (t.type === 'movie' ? (credits.crew || d.credits?.crew || []).filter(c => c.job === 'Director') : d.created_by || []).map(c => c.name).filter(Boolean).slice(0, 2);
      out.recs = list(d.recommendations || {}, t.type).slice(0, 12); // titles TMDB says go with this one
      const imdb = d.imdb_id || d.external_ids?.imdb_id, key = keys().omdb;
      if (imdb) out.tt = imdb;
      if (imdb && key) {
        const o = await get(`https://www.omdbapi.com/?i=${encodeURIComponent(imdb)}&apikey=${encodeURIComponent(key)}`).catch(() => null);
        if (o) out.tried = true;
        if (o?.Response === 'True') {
          out.art = /^https:\/\/[a-z-]+\.media-(amazon|imdb)\.com\//.test(o.Poster) ? o.Poster : null; // a second cover, for networks that block TMDB's pictures
          out.imdb = parseFloat(o.imdbRating) || null; out.scored = true;
          out.rt = parseInt((o.Ratings || []).find(r => r.Source === 'Rotten Tomatoes')?.Value, 10) || null;
        }
      }
      return out;
    }
    const test = () => tmdb('/configuration');
    return { find, like, browse, search, details, test };
  }
  const api = { create, PLATFORMS, LANGUAGES: Object.values(LANG) };
  if (typeof module !== 'undefined') module.exports = api; else root.TT_LIVE = api;
})(this);
