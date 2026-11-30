/**
 * KARNATAKA LOCATION DATABASE — geo detection layer.
 *
 * Built from data/state_geo.json (31 districts incl. Vijayanagara (2021) and
 * Bengaluru South (ex-Ramanagara, renamed 2025), each with its legacy
 * spellings and Kannada / Hindi names; taluks; towns with Kannada aliases;
 * Bengaluru localities and other salient places) and data/state_mlas.json
 * (the 224 assembly constituencies).
 *
 * Everything state-specific is read from those two files, except the short
 * ANCHORS and AMBIGUOUS_NAMES lists below.
 */

const GEO = require('../data/state_geo.json');
const MLAS = require('../data/state_mlas.json');

const STATE_NAME = 'Karnataka';

const lower = (s) => String(s || '').toLowerCase().trim();
const stripReserved = (s) => String(s || '').replace(/\s*\((?:sc|st)\)\s*/i, '').trim();

/**
 * Every spelling of every district → its canonical name. Posts and geo-tags
 * use legacy names ("Gulbarga" for Kalaburagi, "Bellary", "Ramanagara" for
 * Bengaluru South), "<name> district", or the Kannada / Hindi name.
 */
const DISTRICT_VARIANTS = (() => {
    const map = {};
    for (const d of GEO.districts) {
        const names = [d.name, d.kannada, d.hindi, ...(d.aliases || [])].filter(Boolean);
        for (const n of names) {
            map[lower(n)] = d.name;
            if (/[a-z]/i.test(n)) map[`${lower(n)} district`] = d.name;
            else if (/[ಀ-೿]/.test(n)) map[`${lower(n)} ಜಿಲ್ಲೆ`] = d.name;
            else map[`${lower(n)} जिला`] = d.name;
        }
    }
    return map;
})();

const DISTRICTS = Object.keys(DISTRICT_VARIANTS);

/** Normalised key (lower-case alphanumerics, Kannada / Devanagari kept) of a district spelling. */
const districtKey = (v) => String(v || '').toLowerCase().replace(/[\s.\-',/()]/g, '');

/** Variant key → canonical key, e.g. "gulbarga" → "kalaburagi", "ramanagara" → "bengalurusouth". */
const DISTRICT_KEY_ALIASES = Object.fromEntries(
    Object.entries(DISTRICT_VARIANTS)
        .map(([variant, canonical]) => [districtKey(variant), districtKey(canonical)])
        .filter(([from, to]) => from !== to),
);

/** Canonical key → display name. */
const DISTRICT_DISPLAY = Object.fromEntries(GEO.districts.map((d) => [districtKey(d.name), d.name]));

/** Any district spelling → its canonical display name ('' when unknown). */
const canonicalDistrict = (v) => DISTRICT_VARIANTS[lower(v)] || DISTRICT_DISPLAY[districtKey(v)] || '';

const TALUKAS = GEO.talukas.map((t) => lower(t.name));

const CONSTITUENCIES = MLAS.map((m) => lower(stripReserved(m.constituency)));

const CITIES_AND_VILLAGES = [
    ...GEO.towns.flatMap((t) => [t.name, ...(t.aliases || [])]).map(lower),
    ...GEO.villages_and_localities.flatMap((v) => [v.name, ...(v.aliases || [])]).map(lower),
    // State references
    'karnataka', 'karnatak', 'state of karnataka', 'govt of karnataka', 'government of karnataka',
    'karnataka state', 'namma karnataka',
    'ಕರ್ನಾಟಕ', 'ಕರ್ನಾಟಕ ರಾಜ್ಯ', 'ಕರ್ನಾಟಕ ಸರ್ಕಾರ', 'कर्नाटक',
];

const ALL_LOCATIONS = new Set();

const addToSet = (arr) => {
    for (const item of arr) {
        const l = lower(item);
        if (l) ALL_LOCATIONS.add(l);
        const clean = l.replace(/[^\p{L}\p{M}\p{N}\s]/gu, ' ').replace(/\s+/g, ' ').trim();
        if (clean) ALL_LOCATIONS.add(clean);
    }
};

addToSet(DISTRICTS);
addToSet(TALUKAS);
addToSet(CONSTITUENCIES);
addToSet(CITIES_AND_VILLAGES);

/** Words that identify a Karnataka location even inside a longer label.
 * Latin anchors must be whole words. Only names that are unambiguous across
 * India are anchors (Bijapur, Hassan, Sagar, Belur and Khanapur are not: they
 * are also places in Chhattisgarh, MP, West Bengal or Maharashtra, or common
 * personal names). */
const ANCHORS = ['karnataka', 'bengaluru', 'bangalore', 'mysuru', 'mysore', 'mangaluru', 'mangalore', 'hubballi', 'hubli',
    'dharwad', 'belagavi', 'belgaum', 'kalaburagi', 'gulbarga', 'vijayapura', 'shivamogga', 'shimoga', 'ballari', 'bellary',
    'tumakuru', 'tumkur', 'davanagere', 'davangere', 'chikkamagaluru', 'chikmagalur', 'udupi', 'kodagu', 'coorg', 'madikeri',
    'mandya', 'chamarajanagar', 'chikkaballapura', 'chitradurga', 'haveri', 'gadag', 'bagalkote', 'bagalkot', 'raichur',
    'koppal', 'yadgir', 'bidar', 'hosapete', 'hospet', 'ramanagara', 'kanakapura', 'channapatna', 'karwar',
    'dakshina kannada', 'uttara kannada', 'vidhana soudha',
    'ಕರ್ನಾಟಕ', 'ಬೆಂಗಳೂರು', 'ಮೈಸೂರು', 'ಮಂಗಳೂರು', 'ಹುಬ್ಬಳ್ಳಿ', 'ಧಾರವಾಡ', 'ಬೆಳಗಾವಿ', 'ಕಲಬುರಗಿ', 'ವಿಜಯಪುರ', 'ಶಿವಮೊಗ್ಗ',
    'ಬಳ್ಳಾರಿ', 'ತುಮಕೂರು', 'ದಾವಣಗೆರೆ', 'ಉಡುಪಿ', 'ಮಂಡ್ಯ', 'ರಾಯಚೂರು', 'ಬೀದರ್', 'ರಾಮನಗರ', 'ಕನಕಪುರ',
    'कर्नाटक', 'बेंगलुरु', 'बैंगलोर', 'मैसूर', 'मैसूरु', 'मंगलुरु'];
const ANCHOR_RX = new RegExp(
    `(?<![a-z])(${ANCHORS.filter((a) => /[a-z]/.test(a)).join('|')})(?![a-z])`,
);
const NATIVE_ANCHORS = ANCHORS.filter((a) => !/[a-z]/.test(a));
// A Kannada / Devanagari anchor must not run on into a longer word: a
// following letter or combining mark (vowel sign, virama) continues it.
const NATIVE_WORD_CH = /[\p{L}\p{M}]/u;

/** Karnataka place names shared with other states or with common words
 * (Bijapur CG, Hassan and Varuna as personal names, Sagar MP, Belur WB,
 * Khanapur MH/TG, Vijayanagar / Jayanagar / Gandhi Nagar / Shivajinagar
 * localities elsewhere). They count only when the label also names Karnataka. */
const AMBIGUOUS_NAMES = new Set(['bijapur', 'hassan', 'sagar', 'belur', 'khanapur', 'varuna', 'harihar', 'chintamani',
    'bhadravati', 'puttur', 'mudhol', 'indi', 'sira', 'ron', 'alur', 'koppa', 'vijayanagar', 'vijay nagar', 'jayanagar',
    'gandhi nagar', 'shivajinagar', 'shanti nagar', 'malur', 'aland', 'sedam', 'shahapur',
    'बीजापुर', 'सागर', 'हासन']);

// Kannada inflects by replacing the final vowel (ಮೈಸೂರು → ಮೈಸೂರಿನಲ್ಲಿ), so a
// Kannada anchor also matches as its stem followed by any case suffix.
const kannadaStem = (a) => (/[\u0C80-\u0CFF]/.test(a) ? a.replace(/[\u0CBE-\u0CCD]$/, '') : null);
const hasNativeAnchor = (l) => NATIVE_ANCHORS.some((a) => {
    const stem = kannadaStem(a);
    const suffixOk = Boolean(stem) && [...stem].length >= 4;
    const needle = suffixOk ? stem : a;
    let i = l.indexOf(needle);
    while (i >= 0) {
        const before = l[i - 1];
        const after = l[i + needle.length];
        const startOk = before === undefined || !NATIVE_WORD_CH.test(before);
        if (startOk && (suffixOk || after === undefined || !NATIVE_WORD_CH.test(after))) return true;
        i = l.indexOf(needle, i + 1);
    }
    return false;
});

/**
 * True when a location name belongs to Karnataka. Used to keep dashboards
 * and filters to in-state places when geo-tagging also picks up other states.
 */
const isStateLocation = (name) => {
    if (!name || typeof name !== 'string') return false;
    const l = lower(name);
    const clean = l.replace(/[^\p{L}\p{M}\p{N}\s]/gu, ' ').replace(/\s+/g, ' ').trim();
    if (!AMBIGUOUS_NAMES.has(clean) && (ALL_LOCATIONS.has(l) || ALL_LOCATIONS.has(clean))) return true;
    return ANCHOR_RX.test(l) || hasNativeAnchor(l);
};

/**
 * isStateLocation, plus any exact canonical seat or district name. For values
 * the pipeline itself resolved (detected_location.constituency / district):
 * those are in-state by construction, so an ambiguous-but-real name such as
 * HASSAN, SAGAR or KHANAPUR must still count. Free text (search queries, raw
 * geo-tags) keeps the strict isStateLocation.
 */
const CANONICAL_SEATS = new Set(CONSTITUENCIES);
const isKnownStateLocation = (name) => {
    if (!name || typeof name !== 'string') return false;
    return isStateLocation(name)
        || CANONICAL_SEATS.has(lower(stripReserved(name)))
        || Boolean(DISTRICT_DISPLAY[districtKey(name)]);
};

const STATE_CENTROID = { lat: GEO.centroid.lat, lng: GEO.centroid.lng };
const STATE_BBOX = GEO.bbox;

module.exports = {
    STATE_NAME,
    DISTRICTS,
    DISTRICT_VARIANTS,
    DISTRICT_KEY_ALIASES,
    DISTRICT_DISPLAY,
    districtKey,
    canonicalDistrict,
    TALUKAS,
    CONSTITUENCIES,
    CITIES_AND_VILLAGES,
    ALL_LOCATIONS,
    STATE_CENTROID,
    STATE_BBOX,
    isStateLocation,
    isKnownStateLocation,
};
