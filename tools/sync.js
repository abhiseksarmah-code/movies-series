// Morning sync between ratings.json and the Claude version's database. Run by a scheduled Claude task:
//   node tools/sync.js <file with the database's documents> <file to write the database changes to>
// The first file is {"entries":[{id,data,version}], "titles":[...], "checks":[...]}.
// It updates ratings.json and writes the operations that bring the database up to date.
const fs = require('fs'), path = require('path'), M = require('../merge.js');
const [dump, opsFile] = process.argv.slice(2), file = path.join(__dirname, '..', 'ratings.json');
const raw = JSON.parse(fs.readFileSync(dump, 'utf8')), db = {}, version = {};
for (const k of ['entries', 'titles', 'checks']) {
  if (!Array.isArray(raw[k])) throw new Error(`"${k}" is missing from ${dump}: read all three collections first`);
  db[k] = {};
  for (const d of raw[k]) { db[k][d.id] = d.data; version[k + '/' + d.id] = d.version; }
}
const repo = JSON.parse(fs.readFileSync(file, 'utf8')), all = M.merge(repo, db);
const toRepo = M.changes(all, repo), toDb = M.changes(all, db);
if (toRepo.length) fs.writeFileSync(file, M.text(all));
fs.writeFileSync(opsFile, JSON.stringify(toDb.map(([k, id, data]) => ({ op: 'set', path: k + '/' + id, data, ...(version[k + '/' + id] ? { ifVersion: version[k + '/' + id] } : {}) })), null, 1));
console.log(`ratings.json: ${toRepo.length} changed. Database: ${toDb.length} to write. Total: ${Object.values(all.entries).filter(e => e.status !== 'gone').length} titles.`);
