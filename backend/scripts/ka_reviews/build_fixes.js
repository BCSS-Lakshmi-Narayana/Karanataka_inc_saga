#!/usr/bin/env node
// Build labels_fix.json from the apply logs: re-apply only posts whose engine
// stance meaningfully differs from the reviewer's.
//  • reviewer said unrelated/neutral but engine took a side → re-apply with no
//    target and neutral tone/mood, so the post lands as non-sided.
//  • reviewer said pro/anti but engine did not agree → re-apply unchanged (the
//    roster now has the Union government, which fixes most of these).
//  • neutral vs unrelated, and reviewer-neutral posts the engine scored as
//    positive coverage of a leader, are left as written.
const fs = require('fs');
const path = require('path');
const dir = __dirname;
const labels = new Map();
for (const f of fs.readdirSync(dir).filter((f) => /^labels_0\d\.json$/.test(f))) {
    for (const L of JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'))) labels.set(L.id, L);
}
const SIDED = ['pro_target', 'pro_target_indirect', 'anti_target', 'anti_target_indirect'];
const out = [];
const counts = { neutralise: 0, reapply: 0, kept: 0 };
for (const f of fs.readdirSync(dir).filter((f) => /^apply_0\d\.log$/.test(f))) {
    for (const line of fs.readFileSync(path.join(dir, f), 'utf8').split('\n')) {
        const m = line.match(/^ {2}≠ (content|grievance) ([0-9a-f-]+): expected (\w+), engine (\w+)/);
        if (!m) continue;
        const [, , id, exp, eng] = m;
        const L = labels.get(id);
        if (!L) continue;
        if ((exp === 'unrelated' || exp === 'neutral') && SIDED.includes(eng)) {
            if (exp === 'neutral' && L.tone === 'positive' && eng.startsWith('pro')) { counts.kept += 1; continue; }
            out.push({ ...L, tgt: null, tone: 'neutral', gen: 'neutral', emo: 'neutral', praised: [], criticised: [] });
            counts.neutralise += 1;
        } else if (exp === 'pro' || exp === 'anti') {
            out.push(L);
            counts.reapply += 1;
        } else counts.kept += 1;
    }
}
fs.writeFileSync(path.join(dir, 'labels_fix.json'), JSON.stringify(out, null, 1));
console.log(`labels_fix.json: ${out.length} posts (${JSON.stringify(counts)})`);
