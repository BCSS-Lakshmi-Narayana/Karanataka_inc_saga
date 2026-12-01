// Delete the posts the full review marked unrelated (user confirmed), plus alerts still labelled 'unrelated'.
// Full documents are backed up first. Usage (cwd = backend): node delete_unrelated.js <unrelated_pending.json>
require(process.cwd() + '/node_modules/dotenv').config({ path: process.cwd() + '/.env' });
const m = require(process.cwd() + '/node_modules/mongoose');
const fs = require('fs'); const path = require('path');
(async () => {
  const U = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
  await m.connect(process.env.MONGODB_URI, { dbName: process.env.DB_NAME });
  const db = m.connection.db;
  const unrelAlerts = await db.collection('alerts').find({ 'llm_analysis.political_stance': 'unrelated' }).project({ content_id: 1 }).toArray();
  const contentIds = [...new Set([...U.contents, ...unrelAlerts.map((a) => a.content_id).filter(Boolean)])];
  const backup = {
    grievances: await db.collection('grievances').find({ id: { $in: U.grievances } }).toArray(),
    contents: await db.collection('contents').find({ id: { $in: contentIds } }).toArray(),
    alerts: await db.collection('alerts').find({ content_id: { $in: contentIds } }).toArray(),
    analyses: await db.collection('analyses').find({ content_id: { $in: contentIds } }).toArray(),
  };
  const f = path.join(process.cwd(), '..', 'backups', `unrelated_deleted_${new Date().toISOString().replace(/[:.]/g, '-')}.json`);
  fs.writeFileSync(f, JSON.stringify(backup));
  console.log('backup', f, Object.fromEntries(Object.entries(backup).map(([k, v]) => [k, v.length])));
  console.log('deleted mentions', (await db.collection('grievances').deleteMany({ id: { $in: U.grievances } })).deletedCount);
  console.log('deleted alerts', (await db.collection('alerts').deleteMany({ content_id: { $in: contentIds } })).deletedCount);
  console.log('deleted analyses', (await db.collection('analyses').deleteMany({ content_id: { $in: contentIds } })).deletedCount);
  console.log('deleted posts', (await db.collection('contents').deleteMany({ id: { $in: contentIds } })).deletedCount);
  process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });
