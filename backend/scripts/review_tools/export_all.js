// Export EVERY mention and every profile/event post (alerts) with its current labels, for a full re-review.
// Usage (cwd = backend): node export_all.js <outdir> [batchSize]
require(process.cwd() + '/node_modules/dotenv').config({ path: process.cwd() + '/.env' });
const m = require(process.cwd() + '/node_modules/mongoose');
const fs = require('fs'); const path = require('path');
const OUT = process.argv[2]; const BATCH = Number(process.argv[3] || 120);
const clip = (s, n) => { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n) + '…' : s; };
(async () => {
  await m.connect(process.env.MONGODB_URI, { dbName: process.env.DB_NAME });
  const db = m.connection.db;
  const items = [];
  const G = await db.collection('grievances').find({ is_active: { $ne: false } }).project({ id: 1, 'content.text': 1, 'content.full_text': 1, 'posted_by.handle': 1, post_date: 1, 'analysis.political_stance': 1, 'analysis.topic': 1, 'analysis.english_translation': 1, 'context.in_reply_to.content.text': 1 }).sort({ post_date: -1 }).toArray();
  for (const g of G) items.push({ kind: 'grievance', id: g.id, author: g.posted_by?.handle, date: g.post_date, text: clip(g.content?.full_text || g.content?.text, 1000), t: clip(g.analysis?.english_translation, 500) || undefined, reply_to: clip(g.context?.in_reply_to?.content?.text, 250) || undefined, cur_stance: g.analysis?.political_stance, cur_topic: g.analysis?.topic });
  const ANs = await db.collection('analyses').find({}).project({ content_id: 1, 'llm_analysis.political_stance': 1, 'llm_analysis.campaign_topic': 1, 'llm_analysis.grievance_type': 1 }).toArray();
  const AL = await db.collection('alerts').find({}).project({ content_id: 1, campaign_topic: 1, 'llm_analysis.political_stance': 1 }).toArray();
  const label = {}; for (const a of ANs) label[a.content_id] = { st: a.llm_analysis?.political_stance, tp: a.llm_analysis?.campaign_topic || a.llm_analysis?.grievance_type };
  for (const a of AL) label[a.content_id] = { st: a.llm_analysis?.political_stance || label[a.content_id]?.st, tp: a.campaign_topic || label[a.content_id]?.tp };
  const ids = Object.keys(label);
  const C = await db.collection('contents').find({ id: { $in: ids } }).project({ id: 1, text: 1, scraped_content: 1, author_handle: 1, published_at: 1, event_ids: 1 }).toArray();
  for (const c of C) items.push({ kind: 'content', id: c.id, author: c.author_handle, date: c.published_at, event: (c.event_ids || []).length ? 'yes' : undefined, text: clip(`${c.text || ''} ${c.scraped_content || ''}`, 1000), cur_stance: label[c.id]?.st, cur_topic: label[c.id]?.tp });
  fs.mkdirSync(OUT, { recursive: true });
  let n = 0; for (let i = 0; i < items.length; i += BATCH) { n += 1; fs.writeFileSync(path.join(OUT, `all_${String(n).padStart(2, '0')}.json`), JSON.stringify(items.slice(i, i + BATCH), null, 1)); }
  console.log(`mentions ${G.length} | profile/event posts ${C.length} (alerts ${AL.length}, analyses ${ANs.length}) | ${items.length} items → ${n} batches of ${BATCH}`);
  process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });
