const test = require('node:test'), assert = require('node:assert'), M = require('../merge.js');
const e = (person, titleId, status, mod, more) => ({ [person + '__' + titleId]: { person, titleId, title: titleId, status, at: 1, mod, ...more } });
test('both sides are kept and the newer change wins', () => {
  const a = { entries: { ...e('abhi', 'dark-2017', 'watched', 5, { stars: 3 }), ...e('abhi', 'silo-2023', 'next', 2, { askAt: 9 }) } };
  const b = { entries: { ...e('abhi', 'dark-2017', 'watched', 8, { stars: 5 }), ...e('atrayee', 'dark-2017', 'skip', 1) } };
  for (const m of [M.merge(a, b), M.merge(b, a)]) {
    assert.equal(Object.keys(m.entries).length, 3); assert.equal(m.entries['abhi__dark-2017'].stars, 5);
    assert.deepEqual(M.changes(m, m), []);
  }
});
test('a removed title stays removed against an older copy, and comes back when rated later', () => {
  const old = { entries: e('abhi', 'dark-2017', 'watched', 5, { stars: 3 }) }, gone = { entries: e('abhi', 'dark-2017', 'gone', 6) };
  assert.equal(M.merge(old, gone).entries['abhi__dark-2017'].status, 'gone');
  assert.equal(M.merge(gone, { entries: e('abhi', 'dark-2017', 'watched', 7, { stars: 4 }) }).entries['abhi__dark-2017'].stars, 4);
});
test('ratings saved before syncing existed still count', () => {
  const m = M.tidy({ entries: { 'abhi__dark-2017': { person: 'abhi', titleId: 'dark-2017', status: 'watched', stars: 5, at: 42 } } });
  assert.equal(m.entries['abhi__dark-2017'].mod, 42);
});
test('damaged or foreign rows are dropped', () => {
  const m = M.tidy({ entries: { x: { person: 'abhi', titleId: 'dark-2017', status: 'watched' }, 'bob__a': { person: 'bob', titleId: 'a', status: 'next' }, 'abhi__<b>': { person: 'abhi', titleId: '<b>', status: 'next' } }, titles: { 'a b': { title: 'x' }, ok: { title: '' } }, checks: null });
  assert.deepEqual(m, { entries: {}, titles: {}, checks: {} });
  assert.deepEqual(M.tidy(null), { entries: {}, titles: {}, checks: {} });
});
test('ratings.json is valid', () => {
  const t = require('fs').readFileSync(__dirname + '/../ratings.json', 'utf8');
  assert.equal(t, M.text(JSON.parse(t)));
});
