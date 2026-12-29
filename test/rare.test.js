const test = require('node:test'), assert = require('node:assert'), { RARE } = require('../rare.js'), { TITLES } = require('../titles.js'), E = require('../engine.js');
test('every rare find is complete, once, with tags the app knows', () => {
  const known = new Set([...TITLES.flatMap(t => t.tags), 'documentary']);
  assert(RARE.length >= 150); assert.equal(new Set(RARE.map(t => t.id)).size, RARE.length);
  for (const t of RARE) { assert(t.title && t.year > 1900 && t.lang && t.about && t.acclaim, t.title); t.tags.forEach(g => assert(known.has(g), t.title + ': ' + g)); }
});
test('Rare Finds leaves out what either of them has watched', () => {
  const lists = [[{ titleId: RARE[0].id, status: 'watched', stars: 5 }], [{ titleId: RARE[1].id, status: 'skip' }]];
  const ids = E.together(RARE, lists, { limit: 500 }).map(r => r.title.id);
  assert(!ids.includes(RARE[0].id) && !ids.includes(RARE[1].id)); assert.equal(ids.length, RARE.length - 2);
});
