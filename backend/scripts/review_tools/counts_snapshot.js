// Save a dated snapshot of the reviewed totals: mentions and alerts by stance / issue / platform, events, articles.
// Usage (cwd = backend): node counts_snapshot.js   → writes ../reports/karnataka_counts_<date>.json and prints a summary
require(process.cwd() + '/node_modules/dotenv').config({ path: process.cwd() + '/.env' });
const m = require(process.cwd() + '/node_modules/mongoose');
const fs = require('fs'); const path = require('path');
const SIDE = { pro_target: 'supportive', pro_target_indirect: 'supportive', anti_target: 'opposing', anti_target_indirect: 'opposing', neutral: 'neutral' };
(async () => {
  await m.connect(process.env.MONGODB_URI, { dbName: process.env.DB_NAME });
  const db = m.connection.db;
  const grp = async (col, match, key) => Object.fromEntries((await db.collection(col).aggregate([{ $match: match }, { $group: { _id: key, n: { $sum: 1 } } }, { $sort: { n: -1 } }]).toArray()).map((x) => [x._id ?? 'none', x.n]));
  const fold = (o) => Object.entries(o).reduce((a, [k, v]) => { const s = SIDE[k] || k; a[s] = (a[s] || 0) + v; return a; }, {});
  const gm = { is_active: { $ne: false } };
  const mentionsStance = await grp('grievances', gm, '$analysis.political_stance');
  const alertsStance = await grp('alerts', {}, '$llm_analysis.political_stance');
  const events = await db.collection('events').find({}).project({ id: 1, name: 1, status: 1 }).toArray();
  for (const e of events) e.posts = await db.collection('contents').countDocuments({ event_ids: e.id });
  const snap = {
    taken_at: new Date().toISOString(),
    database: process.env.DB_NAME,
    mentions: { total: await db.collection('grievances').countDocuments(gm), by_side: fold(mentionsStance), by_stance: mentionsStance,
      by_issue: await grp('grievances', gm, '$analysis.topic'), by_platform: await grp('grievances', gm, '$platform'),
      hand_reviewed: await db.collection('grievances').countDocuments({ ...gm, manual_review: { $exists: true } }) },
    alerts: { total: await db.collection('alerts').countDocuments({}), by_side: fold(alertsStance), by_stance: alertsStance,
      by_risk: await grp('alerts', {}, '$risk_level'), by_issue: await grp('alerts', {}, '$campaign_topic'), by_status: await grp('alerts', {}, '$status') },
    profile_posts: await db.collection('contents').countDocuments({}),
    articles: { total: await db.collection('newsarticles').countDocuments({}), by_side: fold(await grp('newsarticles', {}, '$political_stance')) },
    events: events.map((e) => ({ name: e.name, status: e.status, posts: e.posts })),
  };
  const dir = path.join(process.cwd(), '..', 'reports'); fs.mkdirSync(dir, { recursive: true });
  const f = path.join(dir, `karnataka_counts_${snap.taken_at.slice(0, 10)}.json`);
  fs.writeFileSync(f, JSON.stringify(snap, null, 2));
  console.log('saved', f);
  console.log(`MENTIONS ${snap.mentions.total} (hand-reviewed ${snap.mentions.hand_reviewed}) ${JSON.stringify(snap.mentions.by_side)}`);
  console.log(`ALERTS ${snap.alerts.total} ${JSON.stringify(snap.alerts.by_side)} risk ${JSON.stringify(snap.alerts.by_risk)}`);
  console.log(`ARTICLES ${snap.articles.total} ${JSON.stringify(snap.articles.by_side)} | PROFILE POSTS ${snap.profile_posts}`);
  for (const e of snap.events) console.log(`EVENT ${e.name} [${e.status}] posts ${e.posts}`);
  process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });
