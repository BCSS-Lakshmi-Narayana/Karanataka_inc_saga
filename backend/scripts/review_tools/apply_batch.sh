#!/usr/bin/env bash
# Apply one reviewed batch: drop 'unrelated' (deleted later), validate, then write through the normal pipeline.
# Usage: apply_batch.sh NN
set -u
N="$1"
D="${REVIEW_DIR:?set REVIEW_DIR to the folder holding labels_NN.json}"
cd "/c/Users/LakshmiNarayana/goasaga/karnataka saga/backend" || exit 1
node -e "
const fs=require('fs');const L=JSON.parse(fs.readFileSync(process.argv[1],'utf8'));
const keep=L.filter(x=>x.stance!=='unrelated'&&x.st!=='unrelated');
fs.writeFileSync(process.argv[2],JSON.stringify(keep));
console.log('batch $N: '+L.length+' labels, '+(L.length-keep.length)+' unrelated held back, '+keep.length+' to apply');
" "$D/labels_$N.json" "$D/apply_$N.json"
node scripts/ka_apply_review.js --file "$D/apply_$N.json" 2>&1 | grep -v "MONGOOSE\|trace-warn\|Connected" | tail -15
if node scripts/ka_apply_review.js --file "$D/apply_$N.json" >/dev/null 2>&1; then
  node scripts/ka_apply_review.js --file "$D/apply_$N.json" --apply > "$D/apply_full_$N.log" 2>&1
  grep "written: " "$D/apply_full_$N.log"
else
  echo "batch $N INVALID - not applied"
fi
