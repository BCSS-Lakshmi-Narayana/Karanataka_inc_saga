/**
 * hashtagSignals
 * ─────────────────────────────────────────────────────────────────────────────
 * Two small jobs, both about hashtags, both deliberately conservative.
 *
 *   1. segmentHashtags()  — split compound hashtags so the existing alias scan
 *                           can see the entity glued inside them.
 *   2. STANCE_HASHTAGS    — the curated few that carry a DIRECTION, not just a
 *                           name.
 *
 * ── 1. WHY SEGMENTATION, AND WHY SO LITTLE OF IT ──
 * The alias scan already catches many hashtags, because it is a substring match:
 * `#DKShivakumar` and `#CongressKarnataka` already contain the aliases
 * "shivakumar" and "congress". Multi-word aliases ("dk shivakumar") need the
 * space that segmentation below restores.
 *
 * What fails is a SHORT alias glued to a preceding word. Aliases of 4 characters
 * or fewer require a non-word boundary (so "inc" does not match "including"), and
 * in `#KarnatakaRejectsBJP` the "bjp" is preceded by "s" — no boundary, no match.
 * Splitting on case transitions turns it into "Karnataka Rejects BJP" and the
 * existing rule works.
 *
 * So this adds ONE narrow capability. It does not attempt general word
 * segmentation of `#savemekedatu` — that needs a dictionary, and guessing
 * word boundaries invents entities that were never mentioned.
 *
 * ── 2. WHY A CURATED LIST FOR STANCE ──
 * `#ATMSarkara` names no leader at all, yet it is the BJP's standing attack on
 * the Congress government ("the government is an ATM for Delhi"). The direction
 * lives in the campaign phrase, which cannot be derived from a roster of names.
 *
 * These cannot be generated, only listed, so the list is short and explicit.
 * Anything not on it contributes an entity mention and nothing more.
 *
 * ── THE GUARDS ──
 * • Capped. A stuffed post (one real example carried 12 hashtags) would otherwise
 *   look like it is about everyone.
 * • Advisory only. These signals are exposed on the context for the prompt and
 *   for review; they never overrule what the sentence itself says. A hashtag can
 *   ADD an entity, never outrank the body text.
 */

/**
 * Hashtags carrying a direction, not just a name. `target` is a roster key
 * (politicalData.js ids: 'inc', 'bjp', 'jds', 'dk-shivakumar', 'siddaramaiah').
 * Keys are lower-case; Kannada keys are kept as written (toLowerCase leaves
 * them unchanged).
 *
 * THE CLIENT IS THE RULING CONGRESS. "Support" on 'inc' is pro-client; "attack"
 * on 'inc' is anti-client; "attack" on 'bjp'/'jds' is pro-client in effect.
 *
 * Direction traps, read before adding tags:
 * • #PayCM and #40PercentSarkara were CONGRESS campaigns (2022–23) against the
 *   BJP government of Basavaraj Bommai. They attack the BJP, not us — even
 *   though the BJP now tries to turn the "commission" line back on Congress.
 * • Scheme tags (#GruhaLakshmi, #AnnaBhagya …) are mostly government publicity,
 *   but beneficiaries and the BJP also use them to complain about delayed
 *   instalments. They are filed as support and stay advisory; the body decides.
 * • #MUDAScam / #SiddaramaiahResign attack Siddaramaiah, who is still OUR camp
 *   (former CM, MLA Varuna) — an attack on him is an attack on the client.
 * • #HoneyTrap tags around the March 2025 K. N. Rajanna episode were largely
 *   an intra-Congress embarrassment pushed by the BJP; filed as attack on 'inc'.
 *
 * Compiled Nov 2026 from the campaign record (2022–2026); extend as new
 * campaign tags appear, with an example post URL in the research notes.
 */
const STANCE_HASHTAGS = {
    // ── attacks on the client / government (anti-INC) ──
    atmsarkara: { target: 'inc', direction: 'attack' },
    atmsarkar: { target: 'inc', direction: 'attack' },
    congressatmsarkara: { target: 'inc', direction: 'attack' },
    'ಎಟಿಎಂ_ಸರ್ಕಾರ': { target: 'inc', direction: 'attack' },
    congressfailskarnataka: { target: 'inc', direction: 'attack' },
    // ASHA workers' honorarium / Health Minister U. T. Khader remarks row (Nov 2026) — aimed at the state government.
    ashaprotest: { target: 'state_government', direction: 'attack' },
    congressfailedkarnataka: { target: 'inc', direction: 'attack' },
    congresslootskarnataka: { target: 'inc', direction: 'attack' },
    fakeguarantees: { target: 'inc', direction: 'attack' },
    guaranteefraud: { target: 'inc', direction: 'attack' },
    janaakrosha: { target: 'inc', direction: 'attack' },
    janaakroshayatre: { target: 'inc', direction: 'attack' },
    valmikiscam: { target: 'inc', direction: 'attack' },
    valmikicorporationscam: { target: 'inc', direction: 'attack' },
    honeytrap: { target: 'inc', direction: 'attack' },
    honeytrapscandal: { target: 'inc', direction: 'attack' },
    mudascam: { target: 'siddaramaiah', direction: 'attack' },
    mudasite: { target: 'siddaramaiah', direction: 'attack' },
    siddaramaiahresign: { target: 'siddaramaiah', direction: 'attack' },
    dksresign: { target: 'dk-shivakumar', direction: 'attack' },

    // ── support for the client / government (pro-INC) ──
    congressguarantees: { target: 'inc', direction: 'support' },
    congressguarantee: { target: 'inc', direction: 'support' },
    fiveguarantees: { target: 'inc', direction: 'support' },
    '5guarantees': { target: 'inc', direction: 'support' },
    guaranteeschemes: { target: 'inc', direction: 'support' },
    karnatakamodel: { target: 'inc', direction: 'support' },
    gruhajyothi: { target: 'inc', direction: 'support' },
    gruhalakshmi: { target: 'inc', direction: 'support' },
    shaktischeme: { target: 'inc', direction: 'support' },
    shaktiyojane: { target: 'inc', direction: 'support' },
    annabhagya: { target: 'inc', direction: 'support' },
    yuvanidhi: { target: 'inc', direction: 'support' },
    'ಗೃಹಜ್ಯೋತಿ': { target: 'inc', direction: 'support' },
    'ಗೃಹಲಕ್ಷ್ಮಿ': { target: 'inc', direction: 'support' },
    'ಶಕ್ತಿ_ಯೋಜನೆ': { target: 'inc', direction: 'support' },
    'ಅನ್ನಭಾಗ್ಯ': { target: 'inc', direction: 'support' },
    'ಯುವನಿಧಿ': { target: 'inc', direction: 'support' },
    'ಗ್ಯಾರಂಟಿ_ಯೋಜನೆಗಳು': { target: 'inc', direction: 'support' },
    nyayyatra: { target: 'inc', direction: 'support' },
    bharatjodoyatra: { target: 'inc', direction: 'support' },

    // ── attacks on the opposition (pro-client in effect) ──
    paycm: { target: 'bjp', direction: 'attack' },
    '40percentsarkara': { target: 'bjp', direction: 'attack' },
    '40percentsarkar': { target: 'bjp', direction: 'attack' },
    mytaxmyright: { target: 'bjp', direction: 'attack' },
    votechor: { target: 'bjp', direction: 'attack' },
    votechori: { target: 'bjp', direction: 'attack' },
    mgnregabachaosangram: { target: 'bjp', direction: 'attack' },

    // ── support for the opposition (rival campaign tags) ──
    doubleenginesarkara: { target: 'bjp', direction: 'support' },
    viksitbharat: { target: 'bjp', direction: 'support' },
    pancharatna: { target: 'jds', direction: 'support' },
    pancharatnayatre: { target: 'jds', direction: 'support' },
};

/** Hard ceiling on hashtags considered, defeating hashtag-stuffing. */
const MAX_HASHTAGS = parseInt(process.env.MAX_HASHTAGS_CONSIDERED || '12', 10);

/**
 * Every hashtag in the post, `#` stripped, in order, capped.
 *
 * CASE IS PRESERVED. Segmentation splits on case transitions, so lowercasing
 * here would destroy the only boundary "#KarnatakaRejectsBJP" has and silently reduce this
 * module to a no-op. Callers that need a lookup key lowercase at the point of
 * use; de-duplication is case-insensitive so "#BJP" and "#bjp" count once.
 */
const extractHashtags = (text) => {
    const out = [];
    const seen = new Set();
    // \p{L}\p{M}\p{N} keeps Kannada and Devanagari tags whole — Indic vowel signs are
    // separate combining marks and \w alone would cut a tag in half.
    const rx = /#([\p{L}\p{M}\p{N}_]{2,60})/gu;
    let m;
    while ((m = rx.exec(String(text || ''))) !== null) {
        const tag = m[1];
        const key = tag.toLowerCase();
        if (seen.has(key)) continue;
        seen.add(key);
        out.push(tag);
        if (out.length >= MAX_HASHTAGS) break;
    }
    return out;
};

/**
 * Split compound hashtags on case transitions and separators, and return the
 * pieces as spaced text for the alias scan to read.
 *
 * `#KarnatakaRejectsBJP` → "Karnataka Rejects BJP" → the short alias "bjp" now has a word boundary.
 *
 * Returns '' when nothing splits, so callers can skip a second scan entirely.
 */
const segmentHashtags = (text) => {
    const pieces = [];
    for (const tag of extractHashtags(text)) {
        const split = String(tag)
            // camelCase / PascalCase boundaries, both directions, so "KarnatakaRejectsBJP"
            // and "BJPKarnataka" both break correctly.
            .replace(/([a-z\d])([A-Z])/g, '$1 $2')
            .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')
            .replace(/[_\-.]+/g, ' ')
            .trim();
        // Only worth adding when it actually changed — otherwise the plain scan
        // has already seen this exact string.
        if (split && split !== tag) pieces.push(split);
    }
    return pieces.join(' ');
};

/**
 * Curated stance hashtags present in the text.
 * @returns {Array<{tag, target, direction}>}
 */
const findStanceHashtags = (text) => {
    const out = [];
    for (const tag of extractHashtags(text)) {
        const hit = STANCE_HASHTAGS[tag.toLowerCase()];
        if (hit) out.push({ tag, target: hit.target, direction: hit.direction });
    }
    return out;
};

module.exports = {
    STANCE_HASHTAGS,
    MAX_HASHTAGS,
    extractHashtags,
    segmentHashtags,
    findStanceHashtags,
};
