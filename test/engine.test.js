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
