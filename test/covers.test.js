const test = require('node:test'), assert = require('node:assert'), { servers, findCover } = require('../covers.js');
const T = n => `https://image.tmdb.org/${n}.jpg`, A = n => `https://m.media-amazon.com/${n}.jpg`;
test('a server whose pictures never load is passed over, and the next source used', () => {
  const s = servers();
  assert.equal(s.pick([T(1), A(1)]), T(1)); assert.equal(s.failed(T(1)), false); assert.equal(s.pick([T(1), A(1)]), A(1));
  assert.equal(s.pick([T(2), A(2)]), T(2)); assert.equal(s.failed(T(2)), true); assert.equal(s.pick([T(3), A(3)]), A(3));
  s.loaded(A(1)); assert.deepEqual(Object.keys(s.remember()), ['image.tmdb.org']);
  assert.equal(servers(s.remember()).pick([T(4), A(4)]), A(4)); // known from the start next time
  s.retry(); assert.equal(s.pick([T(1), A(1)]), T(1));
});
test('one missing picture does not condemn a server that works', () => {
  const s = servers(); s.loaded(T(1)); s.failed(T(2)); s.failed(T(3)); assert.equal(s.pick([T(4)]), T(4)); assert.equal(s.pick([T(2), null, undefined]), null);
});
test('a lost connection is not remembered as a block, and a block is forgotten after a day', () => {
  const s = servers(); s.failed(T(1)); s.failed(T(2)); assert.deepEqual(s.remember(), {});
  assert.equal(servers({ 'image.tmdb.org': 0 }, () => 9e7).pick([T(1)]), T(1));
});
test('no answer is not the same as no cover', async () => {
  const t = { title: 'X', year: 2020, type: 'movie' };
  assert.equal(await findCover(t, async () => ({})), null); await assert.rejects(findCover(t, async () => { throw 429; }));
});
