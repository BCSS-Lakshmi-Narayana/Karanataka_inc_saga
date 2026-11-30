/**
 * Deployment profile — the state-specific facts every LLM prompt and log line
 * needs, in one place. Who is in which camp lives in politicalData.js; this file
 * only phrases it. Re-deploying for another state means editing politicalData.js,
 * the location/data files, and the constants at the top of this file.
 */

const { OUR_PARTY, ALLY_PARTIES, OPPOSITION_PARTIES, CABINET_MINISTERS } = require('./politicalData');

const APP_NAME = 'Karnataka Political Watch';
const STATE_NAME = 'Karnataka';
const COUNTRY = 'India';
/** The state's name in Kannada script, as local posts write it. */
const STATE_NAME_NATIVE = 'ಕರ್ನಾಟಕ';

/** How posts in this state are written — fed to prompts that read raw text. */
const LANGUAGES_DESCRIPTION =
    'Kannada (Kannada script, U+0C80–0CFF — not Telugu), very often romanised Kannada/Kanglish ' +
    '(e.g. "sarkara", "guarantee yojane", "DKS saheb", "namma Bengaluru", "beku", "illa"), English from officials, ' +
    'Bengaluru users and national media, Hindi/Urdu in parts of Bengaluru and Kalyana-Karnataka, Marathi near Belagavi, ' +
    'and Tulu/Konkani in coastal Dakshina Kannada and Udupi';

const CHIEF_MINISTER = CABINET_MINISTERS.find((l) => /chief minister/i.test(l.role || '') && !/deputy/i.test(l.role || ''));

const CLIENT_DESCRIPTION =
    `the ${OUR_PARTY.name} government of ${STATE_NAME}` +
    (CHIEF_MINISTER ? ` led by Chief Minister ${CHIEF_MINISTER.name}` : '');

const partyLabel = (p) => {
    const aka = (p.aliases || []).filter((a) => a !== p.name && a !== p.full_name).slice(0, 2).join('/');
    return `${p.name}${aka ? ` (${aka})` : ''}`;
};

const namedLeaders = (leaders, n) => (leaders || [])
    .filter((l) => !l.derived)
    .map((l) => l.shortName || l.name)
    .slice(0, n);

/** "INC (Congress)" plus any allies — the governing camp in one line. */
const OUR_CAMP_SUMMARY = [
    partyLabel(OUR_PARTY),
    ...ALLY_PARTIES.map(partyLabel),
].join(', ');

/** Leaders of the governing camp most often named in posts. */
const OUR_CAMP_LEADERS = namedLeaders(CABINET_MINISTERS, 6);

/** "BJP (BJP Karnataka) — R Ashoka, ...; JD(S) — ..." */
const OPPOSITION_SUMMARY = OPPOSITION_PARTIES
    .map((p) => {
        const leaders = namedLeaders(p.leaders, 3).join(', ');
        return `${partyLabel(p)}${leaders ? ` — ${leaders}` : ''}`;
    })
    .join('; ');

module.exports = {
    APP_NAME,
    STATE_NAME,
    STATE_NAME_NATIVE,
    COUNTRY,
    LANGUAGES_DESCRIPTION,
    CHIEF_MINISTER,
    CLIENT_DESCRIPTION,
    OUR_CAMP_SUMMARY,
    OUR_CAMP_LEADERS,
    OPPOSITION_SUMMARY,
};
