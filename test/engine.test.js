const test = require('node:test'), assert = require('node:assert');
const { TITLES } = require('../titles.js');
const E = require('../engine.js');
const id = n => { const t = TITLES.find(x => x.title === n); assert(t, 'missing ' + n); return t.id; };
const w = (n, stars) => ({ titleId: id(n), status: 'watched', stars });
const names = r => r.map(x => x.title.title);

test('the starter list is well formed', () => {
  assert.equal(new Set(TITLES.map(t => t.id)).size, TITLES.length);
  for (const t of TITLES) {
    assert(t.year > 1990 && t.year < 2027, t.title);
    assert(t.imdb > 5 && t.imdb < 10, t.title);
    assert(t.rt === null || (t.rt > 40 && t.rt <= 100), t.title);
    assert(t.tags.length >= 3 && t.about && t.lang, t.title);
    assert(/^[a-z0-9-]+$/.test(t.id), t.id);
    if (t.rtOk) assert(t.rt, t.title);
  }
});
test('different ratings give different picks', () => {
  const crime = E.recommend(TITLES, [w('Breaking Bad', 5), w('Paatal Lok', 5), w('The Wire', 4)]);
  const warm = E.recommend(TITLES, [w('Ted Lasso', 5), w('Panchayat', 5), w('Crash Landing on You', 4)]);
  const share = (r, tag) => r.filter(x => x.title.tags.includes(tag)).length / r.length;
  assert(share(crime, 'crime') > 0.6, names(crime).join());
  assert(share(warm, 'warm') > 0.5, names(warm).join());
  assert(names(crime).filter(n => names(warm).includes(n)).length < 5);
});
test('a low rating pushes similar titles down', () => {
  const base = [w('Breaking Bad', 4), w('Ted Lasso', 4)];
  const rank = es => names(E.recommend(TITLES, es, { limit: 200 })).indexOf('The Sopranos');
  assert(rank([...base, w('Peaky Blinders', 1), w('Mirzapur', 1)]) > rank([...base, w('Peaky Blinders', 5), w('Mirzapur', 5)]));
});
test('rated, saved and skipped titles are not suggested again', () => {
  const es = [w('Dark', 5), { titleId: id('Severance'), status: 'next' }, { titleId: id('Silo'), status: 'skip' }];
  const r = names(E.recommend(TITLES, es, { limit: 300 }));
  for (const n of ['Dark', 'Severance', 'Silo']) assert(!r.includes(n));
});
test('type and service filters hold, and reasons point at a liked title', () => {
  const r = E.recommend(TITLES, [w('Dark', 5), w('Veep', 1)], { type: 'movie', services: ['Netflix'] });
  assert(r.length && r.every(x => x.title.type === 'movie' && x.title.where.includes('Netflix')));
  E.recommend(TITLES, [w('Dark', 5), w('Veep', 1)]).forEach(x => x.because && assert.equal(x.because.title, 'Dark'));
});
test('it asks about a saved title only once the time has come, and about missing stars', () => {
  const es = [{ titleId: 'a', status: 'next', askAt: 10 }, { titleId: 'b', status: 'next', askAt: 99 }, { titleId: 'c', status: 'watched' }, { titleId: 'd', status: 'watched', stars: 4 }];
  assert.deepEqual(E.toAsk(es, 50).map(e => e.titleId), ['a', 'c']);
});
test('no history still gives picks', () => assert.equal(E.recommend(TITLES, []).length, 13));
test('genre filter takes any chosen genre and combines with the service filter', () => {
  const r = E.recommend(TITLES, [w('Dark', 5)], { genres: ['horror', 'romance'], services: ['Netflix'], limit: 99 });
  assert(r.length > 5 && r.every(x => x.title.tags.some(t => t === 'horror' || t === 'romance') && x.title.where.includes('Netflix')));
  assert(r.some(x => x.title.tags.includes('horror')) && r.some(x => x.title.tags.includes('romance')));
});
test('together leaves out what either has seen or refused, and keeps what both would like', () => {
  const a = [w('Breaking Bad', 5), w('Mindhunter', 5), w('Bridgerton', 1)], b = [w('Derry Girls', 5), w('The Family Man', 5), { titleId: id('Dark'), status: 'skip' }, { titleId: id('Farzi'), status: 'next' }];
  const r = E.together(TITLES, [a, b], { limit: 200 }), n = names(r);
  for (const x of ['Breaking Bad', 'Derry Girls', 'Dark']) assert(!n.includes(x));
  assert(n.includes('Farzi')); assert(!names(E.together(TITLES, [[...a, { titleId: id('Farzi'), status: 'next' }], b], { limit: 200 })).includes('Farzi'));
  assert(n.slice(0, 15).filter(x => TITLES.find(t => t.title === x).tags.includes('romance')).length <= 3, n.slice(0, 15).join());
  assert.equal(r[0].becauses.length, 2);
});
test('a strong dislike by one person sinks a title for both', () => {
  const likes = [w('Crash Landing on You', 5), w('One Day', 5), w('Nobody Wants This', 5)], hates = [w('Crash Landing on You', 1), w('One Day', 1), w('Breaking Bad', 5)];
  const at = ls => names(E.together(TITLES, ls, { limit: 200 })).indexOf('Outlander');
  assert(at([likes, hates]) > at([likes, likes]) + 10);
});
test('language filter', () => {
  const r = E.recommend(TITLES, [w('Dark', 5)], { lang: 'Korean', genres: ['romance'], limit: 50 });
  assert(r.length >= 2 && r.every(x => x.title.lang === 'Korean' && x.title.tags.includes('romance')));
});
test('the list runs from highest match to lowest, and the percentage agrees with the order', () => {
  for (const r of [E.recommend(TITLES, [w('Dark', 5), w('Ted Lasso', 2), w('Panchayat', 4)], { limit: 200 }), E.together(TITLES, [[w('Dark', 5)], [w('Queen', 5)]], { limit: 200 })])
    r.forEach((x, i) => { if (i) { assert(r[i - 1].score >= x.score); assert(r[i - 1].match >= x.match); } assert(x.match > 0 && x.match < 100); });
});
test('a new rating moves the list', () => {
  const es = [w('Dark', 5), w('Silo', 4), w('Severance', 5)], at = (l, n) => names(E.recommend(TITLES, l, { limit: 200 })).indexOf(n);
  assert(at([...es, w('Queen', 5), w('Panchayat', 5)], 'Zindagi Na Milegi Dobara') < at(es, 'Zindagi Na Milegi Dobara') - 20);
});
test('genre shares add up, follow the stars, and drop what is disliked', () => {
  const G = { Crime: ['crime'], Romance: ['romance'], Comedy: ['comedy'], Drama: ['drama'], Thriller: ['thriller'] };
  const r = E.lean(TITLES, [w('Breaking Bad', 5), w('Mindhunter', 4), w('Bridgerton', 1), w('Nobody Wants This', 2), { titleId: id('Veep'), status: 'next' }], G);
  assert(Math.abs(r.reduce((n, x) => n + x.share, 0) - 1) < 1e-9);
  assert(!r.some(x => ['Romance', 'Comedy'].includes(x.name))); assert(['Crime', 'Thriller'].includes(r[0].name), JSON.stringify(r));
  assert.deepEqual(E.lean(TITLES, [], G), []); assert.deepEqual(E.lean(TITLES, [w('Veep', 1)], G), []);
});
test('similar titles share genres, moods and language, and skip what is left out', () => {
  const T = (id, tags, lang = 'Hindi', more = {}) => ({ id, title: id, type: 'movie', lang, tags, where: [], imdb: 7, ...more });
  const list = [T('a', ['crime', 'thriller', 'dark']), T('b', ['crime', 'thriller', 'dark']), T('c', ['crime', 'dark'], 'Korean'), T('d', ['romance', 'feel-good']), T('e', ['crime', 'thriller'], 'Hindi', { live: true })];
  const r = E.similar(list, list[0], 3).map(t => t.id);
  assert.deepEqual(r.slice(0, 2).sort(), ['b', 'e']); assert(!r.includes('d')); assert(!r.includes('a')); // e only has genres, and they match
  assert(!E.similar(list, list[0], 5, new Set(['b'])).some(t => t.id === 'b'));
});
