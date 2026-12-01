# Hand-review tools (Karnataka)

Every post shown in the app is labelled by a human reading it, not by the model.
A review round writes ONE verdict per post into every field a page reads
(stance, sentiment copies, risk, issue), so no page can disagree with another.

All commands run with cwd = `backend/`. Review folders (queues, labels) should
live OUTSIDE `backend/` (they contain scraped posts) — e.g. a temp folder.

## Baseline
Counts after the full review of 1 Dec 2026: `../reports/karnataka_counts_2026-12-01.json`
(1,713 mentions, 378 alerts, 594 articles, all hand-reviewed).

## Reviewing new content (the usual round)
1. Export only posts not yet hand-reviewed:
   `node scripts/ka_review_queue.js --batch 100` → `scripts/ka_reviews/queue_NN.json`
2. Reviewers label each queue file following `NEW_POSTS_GUIDE.md`
   (full label format: tgt / tone / gen / emo / topic / gt / st / stance / t / why).
3. Apply each batch through the normal pipeline (builds analysis, alerts, entities):
   `REVIEW_DIR=<labels folder> bash scripts/review_tools/apply_batch.sh NN`
4. Force the reviewed verdict into every field and list unrelated posts:
   `node scripts/review_tools/force_fast.js <labels folder> --apply`
5. After confirming the unrelated list, delete them (full backup first):
   `node scripts/review_tools/delete_unrelated.js <labels folder>/unrelated_pending.json`
6. Save counts: `node scripts/review_tools/counts_snapshot.js`

## Full re-review of everything
`node scripts/review_tools/export_all.js <folder> 130` → `all_NN.json` with current labels;
reviewers follow `REVIEW_GUIDE.md` (output: kind / id / stance / topic / why), then steps 4–6.

## Rules that keep the numbers consistent (see the guides)
- Headline relaying a claim/attack → the stance of that claim; facts only → neutral.
- Bare FIR / court report → neutral. Our leaders' own work posts → pro_target;
  opposition leaders' own event posts → anti_target_indirect.
- Greetings, birthday wishes, tributes, religious posts, other states, same-name people → unrelated (deleted).
