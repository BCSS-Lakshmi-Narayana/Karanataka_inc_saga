#!/usr/bin/env node
/**
 * Builds the three map layers in frontend/public:
 *   state_ac.geojson        224 assembly constituencies (post-2008 delimitation)
 *   state_districts.geojson 31 districts (Vijayanagara included)
 *   state_outline.geojson   state outline
 *
 * Source: HindustanTimesLabs/shapefiles karnataka_AC.json (MIT), 225
 * features keyed by AC_NO (AC_NO 0 is a 9 km² unnamed sliver in Bengaluru and
 * is dropped). The file's DIST_NAME is the 2008 frame (Yadgir under Gulbarga,
 * Ramanagara and Chikkaballapura under their parents, no Vijayanagara) and is
 * not used: every AC takes its current district from AC_DISTRICT below, and
 * its spelling, Lok Sabha seat and reservation from
 * backend/src/data/state_voter_profiles.json when that file holds the 224
 * Karnataka seats, else from the cleaned source attributes.
 *
 * Districts are the ACs dissolved by current district, so AC and district
 * edges always nest. Vijayanagara (carved from Ballari, 2021) = ACs 88, 89,
 * 90, 96, 104; an AC that straddles a later district line is drawn wholly in
 * the district named here, so those edges are approximate.
 *
 * Requires network access, d3-geo, and mapshaper (npx, or MAPSHAPER_BIN):
 *   node frontend/scripts/build_state_geojson.js
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const https = require('https');
const { execFileSync } = require('child_process');
const { geoArea } = require('d3-geo');

const STATE = 'Karnataka';
const N_AC = 224;
const SRC_URL = 'https://raw.githubusercontent.com/HindustanTimesLabs/shapefiles/master/state_ut/karnataka/assembly/karnataka_AC.json';
const PUBLIC = path.join(__dirname, '..', 'public');
const PROFILES = (() => {
  try {
    const p = require('../../backend/src/data/state_voter_profiles.json');
    return Array.isArray(p) && p.length === N_AC ? p : [];
  } catch { return []; }
})();

/** Current district of each AC (31 districts; names as in backend/src/data/state_geo.json). */
const RANGES = [
  [1, 18, 'Belagavi'], [19, 25, 'Bagalkote'], [26, 33, 'Vijayapura'], [34, 35, 'Kalaburagi'],
  [36, 39, 'Yadgir'], [40, 46, 'Kalaburagi'], [47, 52, 'Bidar'], [53, 59, 'Raichur'], [60, 64, 'Koppal'],
  [65, 68, 'Gadag'], [69, 75, 'Dharwad'], [76, 81, 'Uttara Kannada'], [82, 87, 'Haveri'],
  [88, 90, 'Vijayanagara'], [91, 95, 'Ballari'], [96, 96, 'Vijayanagara'], [97, 102, 'Chitradurga'],
  [103, 103, 'Davanagere'], [104, 104, 'Vijayanagara'], [105, 110, 'Davanagere'], [111, 117, 'Shivamogga'],
  [118, 122, 'Udupi'], [123, 127, 'Chikkamagaluru'], [128, 138, 'Tumakuru'], [139, 143, 'Chikkaballapura'],
  [144, 149, 'Kolar'], [150, 177, 'Bengaluru Urban'], [178, 181, 'Bengaluru Rural'],
  [182, 185, 'Bengaluru South'], [186, 192, 'Mandya'], [193, 199, 'Hassan'], [200, 207, 'Dakshina Kannada'],
  [208, 209, 'Kodagu'], [210, 220, 'Mysuru'], [221, 224, 'Chamarajanagar'],
];
const AC_DISTRICT = {};
for (const [a, b, d] of RANGES) for (let n = a; n <= b; n++) AC_DISTRICT[n] = d;

/** Source spellings that differ from the ECI roll (spacing, punctuation, truncation). */
const AC_NAME_FIX = {
  13: 'Belgaum Rural', 43: 'Gulbarga Rural', 72: 'Hubli-Dharwad-East', 73: 'Hubli-Dharwad-Central',
  74: 'Hubli-Dharwad-West', 88: 'Hadagali', 89: 'Hagaribommanahalli', 146: 'Kolar Gold Field',
  151: 'K.R. Pura', 161: 'C.V. Raman Nagar', 172: 'B.T.M. Layout', 213: 'Heggadadevankote', 220: 'T. Narasipur',
};
/** Reservations the source name omits (Karnataka has 36 SC + 15 ST seats). */
const RESERVED_FIX = { 174: 'SC' };

const download = (url) => new Promise((resolve, reject) => {
  https.get(url, (res) => {
    if (res.statusCode !== 200) return reject(new Error(`HTTP ${res.statusCode} for ${url}`));
    let body = '';
    res.setEncoding('utf8');
    res.on('data', (c) => { body += c; });
    res.on('end', () => resolve(body));
  }).on('error', reject);
});

const titleCase = (s) => s.toLowerCase().replace(/(^|[\s\-.(])([a-z])/g, (m, a, b) => a + b.toUpperCase());
const RESERVED_RX = /\s*\((SC|ST)\)?\s*$/i;
const splitReserved = (s) => {
  const m = String(s || '').trim().match(RESERVED_RX);
  return { name: String(s || '').replace(RESERVED_RX, '').trim(), reserved: m ? m[1].toUpperCase() : null };
};

const toMultiPolygon = (geom) => {
  if (geom.type !== 'GeometryCollection') return geom;
  const polys = [];
  for (const g of geom.geometries) {
    if (g.type === 'Polygon') polys.push(g.coordinates);
    else if (g.type === 'MultiPolygon') polys.push(...g.coordinates);
  }
  return { type: 'MultiPolygon', coordinates: polys };
};

/** d3-geo reads rings with the opposite winding as "the globe minus the shape". */
const fixWinding = (fc) => {
  const reverse = (poly) => poly.map((ring) => ring.slice().reverse());
  for (const f of fc.features) {
    if (geoArea(f) <= 2 * Math.PI) continue;
    if (f.geometry.type === 'Polygon') f.geometry.coordinates = reverse(f.geometry.coordinates);
    else if (f.geometry.type === 'MultiPolygon') f.geometry.coordinates = f.geometry.coordinates.map(reverse);
  }
  return fc;
};

(async () => {
  const src = process.env.AC_SRC_FILE
    ? JSON.parse(fs.readFileSync(process.env.AC_SRC_FILE, 'utf8'))
    : JSON.parse(await download(SRC_URL));
  const byNo = new Map(PROFILES.map((p) => [p.ac_number, p]));

  const features = src.features
    .filter((f) => Number(f.properties.AC_NO) > 0)
    .map((f) => {
      const no = Number(f.properties.AC_NO);
      const p = byNo.get(no);
      const ac = splitReserved(f.properties.AC_NAME);
      const pc = splitReserved(f.properties.PC_NAME);
      if (!AC_DISTRICT[no]) throw new Error(`No district for AC ${no}`);
      return {
        type: 'Feature',
        properties: {
          AC_NO: no,
          AC_NAME: p ? titleCase(splitReserved(p.constituency).name) : (AC_NAME_FIX[no] || ac.name),
          DIST_NAME: (p && p.district) || AC_DISTRICT[no],
          PC_NAME: (p && p.lok_sabha) || titleCase(pc.name),
          ST_NAME: STATE,
          RESERVED: p ? (p.reserved_category || null) : (RESERVED_FIX[no] || ac.reserved),
        },
        geometry: toMultiPolygon(f.geometry),
      };
    })
    .sort((a, b) => a.properties.AC_NO - b.properties.AC_NO);
  if (features.length !== N_AC) throw new Error(`Expected ${N_AC} ACs, got ${features.length}`);
  const nRes = (r) => features.filter((f) => f.properties.RESERVED === r).length;
  if (nRes('SC') !== 36 || nRes('ST') !== 15) throw new Error(`Expected 36 SC + 15 ST seats, got ${nRes('SC')} + ${nRes('ST')}`);

  const acPath = path.join(PUBLIC, 'state_ac.geojson');
  fs.writeFileSync(acPath, JSON.stringify(fixWinding({ type: 'FeatureCollection', features })));

  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'stategeo-'));
  const bin = process.env.MAPSHAPER_BIN || (process.platform === 'win32' ? 'npx.cmd' : 'npx');
  const pre = process.env.MAPSHAPER_BIN ? [] : ['-y', 'mapshaper@0.6'];
  // Windows needs a shell for .cmd shims, and the shell splits unquoted paths
  // on spaces (the repo folder contains one), so quote them there.
  const q = (a) => (process.platform === 'win32' && /\s/.test(a) ? `"${a}"` : a);
  const run = (args) => execFileSync(q(bin), [...pre, ...args.map(q)], { stdio: 'inherit', shell: process.platform === 'win32' });
  run([acPath, '-dissolve', 'DIST_NAME', 'copy-fields=ST_NAME', '-o', path.join(tmp, 'd.geojson'), 'format=geojson']);
  run([acPath, '-dissolve', 'copy-fields=ST_NAME', '-o', path.join(tmp, 's.geojson'), 'format=geojson']);

  for (const [from, to] of [['d.geojson', 'state_districts.geojson'], ['s.geojson', 'state_outline.geojson']]) {
    const fc = fixWinding(JSON.parse(fs.readFileSync(path.join(tmp, from), 'utf8')));
    fc.features.forEach((f) => { f.properties = { ST_NAME: STATE, ...(f.properties.DIST_NAME ? { DIST_NAME: f.properties.DIST_NAME } : {}) }; });
    fs.writeFileSync(path.join(PUBLIC, to), JSON.stringify(fc));
  }
  const R = 6371.0088;
  const d = JSON.parse(fs.readFileSync(path.join(PUBLIC, 'state_districts.geojson'), 'utf8'));
  console.log(`${d.features.length} districts:`, d.features.map((f) => `${f.properties.DIST_NAME} ${Math.round(geoArea(f) * R * R)} km²`).join(', '));
})().catch((err) => { console.error(err); process.exit(1); });
