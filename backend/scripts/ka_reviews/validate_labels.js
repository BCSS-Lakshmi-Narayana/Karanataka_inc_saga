#!/usr/bin/env node
// Offline check of a labels file against its queue file (no database).
//   node validate_labels.js labels_03.json queue_03.json
const fs = require('fs');
const [lf, qf] = process.argv.slice(2);
const labels = JSON.parse(fs.readFileSync(lf, 'utf8'));
const queue = JSON.parse(fs.readFileSync(qf, 'utf8'));
const E = {
    tone: ['positive', 'negative', 'neutral'],
    emo: ['anger', 'joy', 'fear', 'sadness', 'frustration', 'hope', 'pride', 'sarcasm', 'concern', 'neutral'],
    topic: ['Water Supply', 'Electricity', 'Sanitation & Waste', 'Roads & Transport', 'Health Services', 'Education', 'Housing & Land',
        'Pensions & Welfare', 'Employment & Jobs', 'Agriculture & Farmers', 'Law & Order', 'Corruption', 'Environment',
        'Governance & Administration', 'Elections & Politics', 'None'],
    gt: ['Political Criticism', 'Hate Speech', 'Public Complaint', 'Corruption Complaint', 'Government Praise', 'Traffic Complaint',
        'Public Nuisance', 'Road & Infrastructure', 'Law & Order', 'Normal'],
    st: ['pro', 'anti', 'neutral', 'unrelated'],
    risk: ['low', 'medium', 'high'],
    cat: ['Communal_Violence', 'Hate_Speech', 'Hate_Speech_Threat', 'Hate_Speech_Threat_Extremist', 'Harassment', 'Abusive', 'Sexual_Harassment',
        'Sexual_Violence', 'Sexual', 'threat', 'threat_incitement', 'Misinformation', 'Communal_Content', 'Normal'],
    dept: ['Roads & Buildings', 'Municipal & Sanitation', 'Water Supply', 'Electricity', 'Health & Medical', 'Education', 'Police & Law Order',
        'Revenue', 'Agriculture', 'Welfare & Pensions', 'Employment & Skill Development', 'Transport & RTA', 'Forest & Environment', 'General Administration'],
};
const q = new Map(queue.map((x) => [x.id, x]));
const seen = new Set();
const errs = [];
for (const [i, L] of labels.entries()) {
    const e = [];
    const item = q.get(L.id);
    if (!item) e.push('id not in queue');
    else if (item.kind !== L.kind) e.push(`kind should be ${item.kind}`);
    if (seen.has(L.id)) e.push('duplicate id'); seen.add(L.id);
    if (!E.tone.includes(L.tone)) e.push(`tone=${L.tone}`);
    if (!E.tone.includes(L.gen)) e.push(`gen=${L.gen}`);
    for (const k of ['emo', 'topic', 'gt', 'st']) if (!E[k].includes(L[k])) e.push(`${k}=${L[k]}`);
    for (const k of ['risk', 'cat', 'dept']) if (L[k] != null && !E[k].includes(L[k])) e.push(`${k}=${L[k]}`);
    if (!L.why || String(L.why).length < 8) e.push('why missing');
    if (L.tgt == null && L.tone !== 'neutral') e.push('tgt null but tone not neutral');
    if (L.tgt != null && L.tone === 'neutral' && ['pro', 'anti'].includes(L.st)) e.push('neutral tone cannot give pro/anti');
    if (item && /[ऀ-෿]/.test(item.text || '') && !L.t) e.push('Indic text needs t (English translation)');
    if (e.length) errs.push(`#${i} ${L.id}: ${e.join(', ')}`);
}
const missing = queue.filter((x) => !seen.has(x.id)).map((x) => x.id);
const tally = labels.reduce((o, L) => { o[L.st] = (o[L.st] || 0) + 1; return o; }, {});
console.log(`${lf}: ${labels.length} labels for ${queue.length} queue items | missing ${missing.length} | errors ${errs.length} | stance ${JSON.stringify(tally)}`);
errs.slice(0, 40).forEach((x) => console.log('  ✗', x));
missing.slice(0, 20).forEach((x) => console.log('  missing', x));
process.exit(errs.length || missing.length ? 1 : 0);
