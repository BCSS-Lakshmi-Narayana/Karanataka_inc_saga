/**
 * districtLocator
 * ─────────────────────────────────────────────────────────────────────
 * Last, coarsest placement tier: a post that names no assembly seat but does
 * name an in-state district or town ("Mysuru", "ಮಂಡ್ಯ ಜಿಲ್ಲೆ", "Hosapete") is
 * placed at DISTRICT level — `district` + `city` set, `constituency` left
 * empty. Guessing a seat for it would put the post on one MLA's dashboard at
 * random (a capital-city post on one of its four seats); leaving it unplaced
 * would drop it off the district map entirely.
 *
 * Built from the state geo file (districts with Kannada / Hindi names and aliases,
 * towns with aliases). Pure and offline.
 */

const fs = require('fs');
const path = require('path');
const { STATE_NAME, STATE_NAME_NATIVE } = require('../config/deployment');

const GEO = (() => {
    for (const f of ['state_geo.json', 'goa_geo.json']) {
        const p = path.join(__dirname, '../data', f);
        if (fs.existsSync(p)) return JSON.parse(fs.readFileSync(p, 'utf8'));
    }
    return { districts: [], towns: [] };
})();

// Town names that are also common places in other states, or personal names
// and common words. They only count when the post also names the state itself.
// Every spelling of such a place (its Hindi name included) is ambiguous.
// "Bengaluru South" is also the Lok Sabha seat and a Bengaluru Urban taluk, not
// only the renamed Ramanagara district, so it needs the state named too.
const AMBIGUOUS = new Set(['bijapur', 'बीजापुर', 'sagar', 'सागर', 'belur', 'khanapur', 'varuna',
    'harihar', 'chintamani', 'bhadravati', 'puttur', 'mudhol', 'malur', 'aland', 'sedam', 'shahapur', 'kampli',
    'vijayanagar', 'jayanagar', 'shivajinagar', 'gandhi nagar', 'kodihalli']);
// Ambiguous as a token only: the place's other spellings (Ramanagara, ರಾಮನಗರ, ಹಾಸನ) still place a post.
const AMBIGUOUS_TOKENS = new Set(['hassan', 'हासन', 'bengaluru south', 'bangalore south', 'ಬೆಂಗಳೂರು ದಕ್ಷಿಣ', 'बेंगलुरु दक्षिण']);

const lc = (s) => String(s || '').toLowerCase().normalize('NFC');

const NEEDLES = (() => {
    const out = [];
    const add = (token, district, city, ambiguous, town = false) => {
        const t = lc(token).trim();
        if (!t || (/^[a-z .'-]+$/.test(t) && t.replace(/[^a-z]/g, '').length < 4)) return;
        const amb = ambiguous || AMBIGUOUS.has(t) || AMBIGUOUS_TOKENS.has(t);
        out.push({ token: t, district, city, ambiguous: amb, town });
        // Kannada inflects by replacing the final vowel (ಮೈಸೂರು → ಮೈಸೂರಿನಲ್ಲಿ), so a
        // Kannada name also matches as a stem followed by a case suffix. Stems
        // under 4 code points (ಇಂಡ- would hit ಇಂಡಿಯಾ) keep the whole-word rule.
        const stem = t.replace(/[\u0CBE-\u0CCD]$/, '');
        if (/^[\u0C80-\u0CFF\s]+$/.test(t) && [...stem].length >= 4) {
          out.push({ token: stem, district, city, ambiguous: amb, town, suffixOk: true });
        }
    };
    for (const d of GEO.districts || []) {
        const amb = AMBIGUOUS.has(lc(d.name));
        for (const n of [d.name, d.kannada, d.hindi, ...(d.aliases || [])]) add(n, d.name, d.hq || d.name, amb);
    }
    for (const t of GEO.towns || []) {
        if (!t.district) continue;
        const amb = AMBIGUOUS.has(lc(t.name));
        for (const n of [t.name, ...(t.aliases || [])]) add(n, t.district, t.name, amb, true);
    }
    // Named localities (Whitefield, Doddalahalli …) place a post in their district too.
    for (const v of GEO.villages_and_localities || []) {
        if (!v.district) continue;
        const amb = AMBIGUOUS.has(lc(v.name));
        for (const n of [v.name, ...(v.aliases || [])]) add(n, v.district, v.name, amb, true);
    }
    return out.sort((a, b) => b.token.length - a.token.length);
})();

// A letter or combining mark (Kannada / Devanagari vowel signs included)
// continues a word: 'Gadag' must not match inside 'Gadagi', nor 'ಗದಗ' inside 'ಗದಗಿನ'.
const WORD_CH = /[\p{L}\p{M}\p{N}]/u;
const VILLAGE_PREFIX_RX = /(ಗ್ರಾಮ|ग्राम|गांव|गाँव|village|gram)\s*$/i;
const STATE_RX = new RegExp([STATE_NAME, STATE_NAME_NATIVE].filter(Boolean).map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'i');

/**
 * → { district, city, matched_token } or null.
 */
const locateDistrict = (text) => {
    const hay = lc(text);
    if (!hay.trim()) return null;
    const namesState = STATE_RX.test(String(text));
    for (const n of NEEDLES) {
        if (n.ambiguous && !namesState) continue;
        let i = hay.indexOf(n.token);
        while (i >= 0) {
            const before = hay[i - 1];
            const after = hay[i + n.token.length];
            // "ग्राम कुम्हारी" is a village that shares a town's name, not the town.
            const village = n.town && VILLAGE_PREFIX_RX.test(hay.slice(Math.max(0, i - 12), i));
            if (!village && (before === undefined || !WORD_CH.test(before)) && (n.suffixOk || after === undefined || !WORD_CH.test(after))) {
                return { district: n.district, city: n.city, matched_token: n.token };
            }
            i = hay.indexOf(n.token, i + 1);
        }
    }
    return null;
};

module.exports = { locateDistrict };
