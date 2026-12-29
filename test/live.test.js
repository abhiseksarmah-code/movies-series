const test = require('node:test'), assert = require('node:assert'), L = require('../live.js');
const make = (answers, keys = { tmdb: 'k', omdb: 'o' }) => { const asked = []; return [asked, L.create({ keys: () => keys, today: () => '2026-12-20', async get(u, o) { asked.push([new URL(u), o]); const a = answers(new URL(u)); if (a instanceof Error) throw a; return a; } })]; };
test('browsing asks for released titles with the chosen genre, language and service in India', async () => {
  const [asked, live] = make(u => u.pathname.endsWith('/watch/providers/movie') ? { results: [{ provider_id: 8, provider_name: 'Netflix' }, { provider_id: 1796, provider_name: 'Netflix basic with Ads' }, { provider_id: 119, provider_name: 'Amazon Prime Video' }] }
    : { total_pages: 900, total_results: 18000, results: [{ id: 1, title: 'A', release_date: '2020-01-01', original_language: 'hi', genre_ids: [80, 53], vote_average: 8, vote_count: 900, poster_path: '/a.jpg' }, { id: 2, title: 'Not out', release_date: '2027-05-01', genre_ids: [] }, { id: 3, title: 'No date', genre_ids: [] }] });
  const b = await live.browse({ type: 'movie', genre: 'crime', lang: 'Hindi', platform: 'Netflix', sort: 'popular', page: 1 }), q = asked.at(-1)[0].searchParams;
  assert.equal(q.get('with_genres'), '80'); assert.equal(q.get('with_original_language'), 'hi'); assert.equal(q.get('with_watch_providers'), '8|1796'); assert.equal(q.get('watch_region'), 'IN'); assert.equal(q.get('primary_release_date.lte'), '2026-12-20');
  assert.deepEqual(b.titles.map(t => t.title), ['A']); assert.equal(b.titles[0].id, 'tmdb-m-1'); assert.deepEqual(b.titles[0].tags, ['crime', 'thriller']); assert.equal(b.more, true);
});
test('without filters no country or language is asked for', async () => {
  const [asked, live] = make(() => ({ results: [], total_pages: 1 })); await live.browse({ type: 'series', sort: 'best', page: 2 }); const q = asked[0][0].searchParams;
  for (const k of ['watch_region', 'region', 'with_original_language', 'with_watch_providers', 'with_genres']) assert(!q.has(k), k);
});
test('series genres TMDB lacks are found by keyword', async () => {
  const [asked, live] = make(u => u.pathname.includes('keyword') ? { results: [{ id: 5, name: 'romance novel' }, { id: 9, name: 'romance' }] } : { results: [], total_pages: 0 });
  await live.browse({ type: 'series', genre: 'romance', sort: 'popular', page: 1 }); assert.equal(asked.at(-1)[0].searchParams.get('with_keywords'), '9');
});
test('details give Indian streaming homes first, then another country, with both scores', async () => {
  const film = p => ({ id: 1, imdb_id: 'tt1', overview: 'x', vote_average: 7, 'watch/providers': { results: p } }), omdb = { Response: 'True', imdbRating: '8.4', Poster: 'https://m.media-amazon.com/images/M/a.jpg', Ratings: [{ Source: 'Rotten Tomatoes', Value: '93%' }] };
  let where = { IN: { flatrate: [{ provider_name: 'Hotstar' }, { provider_name: 'Amazon Prime Video with Ads' }] }, US: { flatrate: [{ provider_name: 'Hulu' }] } };
  const [, live] = make(u => u.host.includes('omdb') ? omdb : film(where)), t = { type: 'movie', tmdb: 1, title: 'A' };
  let d = await live.details(t); assert.deepEqual([d.where, d.from, d.imdb, d.rt], [['JioHotstar', 'Prime Video'], '', 8.4, 93]);  assert.equal(d.art, 'https://m.media-amazon.com/images/M/a.jpg');
  where = { US: where.US }; d = await live.details(t); assert.deepEqual([d.where, d.from], [['Hulu'], 'US']);
});
test('a long TMDB token goes in a header, never in the address', async () => {
  const [asked, live] = make(() => ({}), { tmdb: 'x'.repeat(200) }); await live.test();
  assert(!asked[0][0].href.includes('xxx')); assert(asked[0][1].headers.Authorization.endsWith('xxx'));
});
test('sorting by date asks for it, and one year can be asked for alone', async () => {
  const [asked, live] = make(() => ({ results: [], total_pages: 1 }));
  await live.browse({ type: 'movie', sort: 'new', page: 1 }); await live.browse({ type: 'series', sort: 'old', page: 1 }); await live.browse({ type: 'series', sort: 'best', page: 1, inYear: 2025 });
  const q = asked.map(a => a[0].searchParams);
  assert.equal(q[0].get('sort_by'), 'primary_release_date.desc'); assert.equal(q[0].get('primary_release_date.lte'), '2026-12-20'); assert(+q[0].get('vote_count.gte') <= 10);
  assert.equal(q[1].get('sort_by'), 'first_air_date.asc'); assert.equal(q[2].get('first_air_date_year'), '2025');
});
test('a title whose release year differs by one is still found', async () => {
  const [, live] = make(u => u.searchParams.has('year') ? { results: [] } : { results: [{ id: 7, title: 'Peranbu', release_date: '2019-02-01' }, { id: 8, title: 'Peranbu', release_date: '1990-01-01' }] });
  assert.equal(await live.find({ type: 'movie', title: 'Peranbu', year: 2018 }), 7);
  const [, none] = make(u => ({ results: u.searchParams.has('year') ? [] : [{ id: 9, title: 'Other', release_date: '2001-01-01' }] }));
  assert.equal(await none.find({ type: 'movie', title: 'Peranbu', year: 2018 }), null);
});
test('details bring the cast, the director or creator, and TMDB suggestions', async () => {
  const [asked, live] = make(u => u.pathname.includes('/movie/') ? { id: 5, credits: { cast: [...'abcdefgh'].map(n => ({ name: n })), crew: [{ job: 'Director', name: 'D' }, { job: 'Writer', name: 'W' }] }, recommendations: { results: [{ id: 9, title: 'Nine', release_date: '2001-01-01', genre_ids: [18] }] } }
    : { id: 6, aggregate_credits: { cast: [{ name: 'S' }] }, created_by: [{ name: 'C' }] }, { tmdb: 'k' });
  const m = await live.details({ type: 'movie', tmdb: 5, title: 'Five', year: 2000 });
  assert.deepEqual(m.cast, ['a', 'b', 'c', 'd', 'e', 'f']); assert.deepEqual(m.by, ['D']); assert.deepEqual(m.recs.map(x => x.id), ['tmdb-m-9']);
  assert.match(asked.at(-1)[0].searchParams.get('append_to_response'), /credits/);
  const s = await live.details({ type: 'series', tmdb: 6, title: 'Six', year: 2000 });
  assert.deepEqual(s.cast, ['S']); assert.deepEqual(s.by, ['C']); assert.match(asked.at(-1)[0].searchParams.get('append_to_response'), /aggregate_credits/);
});
