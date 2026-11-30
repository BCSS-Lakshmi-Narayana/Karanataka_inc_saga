/**
 * Karnataka Political Watch — branding and media catalogue for the client: the Indian National
 * Congress government of Karnataka (Chief Minister D. K. Shivakumar, since
 * 3 June 2026; KPCC president B. K. Hariprasad, since 3 June 2026).
 *
 * ── THE PRODUCT NAME AND THE CLIENT NAME ARE SEPARATE ───────────────
 * Karnataka Political Watch is the platform. The Karnataka Congress is who this instance watches
 * over. The title bar, splash, navbar and login masthead say Karnataka Political Watch alone; the
 * party appears one level down, as the subject of the monitoring.
 *
 * The client GOVERNS: government accounts (CMO, DIPR) are its own voice.
 * Siddaramaiah (former CM, MLA Varuna) is our own camp, not a rival.
 *
 * ── IMAGES ARE LOCAL, NOT REMOTE ────────────────────────────────────
 * Every image below is a path under /public, supplied with the deployment.
 * Nothing here reaches out to a third-party host on page load.
 *
 * FILES TO DROP INTO /public (until then the UI shows a neutral placeholder,
 * it does not break):
 *   /cm-portrait.jpg        — D. K. Shivakumar
 *   /leader-portrait-2.jpg  — G. Parameshwara
 *   /party-logo.png         — INC hand symbol, navbar and og:image
 *   /party-flag.jpg         — INC flag, decorative
 *   /state-1.jpg … /state-4.jpg — Karnataka imagery for the login collage
 *   /party-logos/{inc,bjp,jds,aap,krpp,sdpi,ind}.png — marks for PARTY_DIRECTORY
 *
 * Re-branding for another client means editing this file, public/index.html,
 * and the data files in src/data — no page code needs to change.
 */

/* ─── App / client identity ─────────────────────────────────────── */
export const BRAND = {
  appName: 'Karnataka Political Watch',
  appShortName: 'KA Political Watch',
  /** What the name stands for — used wherever there is room to expand it. */
  appFullName: 'Social Analytics, Network Knowledge & Engagement Trends',
  tagline: 'Social Analytics, Network Knowledge & Engagement Trends',
  partyName: 'Indian National Congress',
  partyShort: 'INC',
  partyUnit: 'Karnataka Congress',
  stateName: 'Karnataka',
  leaderName: 'D. K. Shivakumar',
  leaderTitle: 'Chief Minister of Karnataka',
  constituencyCount: 224,
  lokSabhaCount: 28,
};

/* ─── Portraits of the client leadership ─────────────────────────── */
export const PARTY_PORTRAITS = [
  {
    id: 'portrait-primary',
    src: '/cm-portrait.jpg',
    alt: 'D. K. Shivakumar — Chief Minister of Karnataka',
    caption: 'Chief Minister · Karnataka',
  },
  {
    // id kept as 'portrait-party-president': StateMap maps it to the secondary
    // client target (bsk_son = Siddaramaiah in this deployment).
    id: 'portrait-party-president',
    src: '/leader-portrait-2.jpg',
    alt: 'Siddaramaiah — former Chief Minister of Karnataka',
    caption: 'Former Chief Minister · Varuna',
  },
];

/* The "hero" image used across the app (login, header, dashboard avatar). */
export const PARTY_HERO = PARTY_PORTRAITS[0];

/* ─── Karnataka imagery ─────────────────────────────────────────── */
export const STATE_GALLERY = [
  { id: 'ka-vidhana-soudha', src: '/state-1.jpg', alt: 'Vidhana Soudha, Bengaluru',           caption: 'Vidhana Soudha · Bengaluru' },
  { id: 'ka-mysore-palace',  src: '/state-2.jpg', alt: 'Mysore Palace',                       caption: 'Mysore Palace · Mysuru' },
  { id: 'ka-hampi',          src: '/state-3.jpg', alt: 'Hampi, a UNESCO World Heritage site', caption: 'Hampi · Vijayanagara' },
  { id: 'ka-jog-falls',      src: '/state-4.jpg', alt: 'Jog Falls on the Sharavathi river',   caption: 'Jog Falls · Shivamogga' },
];

/* ─── Party visual marks ─────────────────────────────────────────── */
export const PARTY_MARK = {
  flag: '/party-flag.jpg',
  logo: '/party-logo.png',
};

/* ─── Parties in the Karnataka contest ───────────────────────────────
 * Colours match src/config/partyColors.js. `side` is relative to the client:
 * 'ours' for the ruling Congress, 'opposition' for everyone else (the JD(S)
 * has been the BJP's NDA partner since 2023).
 */
export const PARTY_DIRECTORY = [
  { code: 'INC',   id: 'inc',  name: 'Indian National Congress',         short: 'Congress', side: 'ours',       color: '#0EA5E9', logo: '/party-logos/inc.png',  symbol: 'Hand',                       x: '@INCKarnataka' },
  { code: 'BJP',   id: 'bjp',  name: 'Bharatiya Janata Party',           short: 'BJP',      side: 'opposition', color: '#F97316', logo: '/party-logos/bjp.png',  symbol: 'Lotus',                      x: '@BJP4Karnataka' },
  { code: 'JD(S)', id: 'jds',  name: 'Janata Dal (Secular)',             short: 'JD(S)',    side: 'opposition', color: '#15803D', logo: '/party-logos/jds.png',  symbol: 'Lady farmer carrying paddy', x: '@JanataDal_S' },
  { code: 'AAP',   id: 'aap',  name: 'Aam Aadmi Party',                  short: 'AAP',      side: 'opposition', color: '#4F46E5', logo: '/party-logos/aap.png',  symbol: 'Broom',                      x: '' },
  { code: 'KRPP',  id: 'krpp', name: 'Kalyana Rajya Pragathi Paksha',    short: 'KRPP',     side: 'opposition', color: '#DB2777', logo: '/party-logos/krpp.png', symbol: 'Football',                   x: '', note: 'G. Janardhana Reddy; merged into the BJP in March 2024' },
  { code: 'SDPI',  id: 'sdpi', name: 'Social Democratic Party of India', short: 'SDPI',     side: 'opposition', color: '#0F766E', logo: '/party-logos/sdpi.png', symbol: '',                           x: '' },
  { code: 'IND',   id: 'ind',  name: 'Independent',                      short: 'IND',      side: 'opposition', color: '#64748B', logo: '/party-logos/ind.png',  symbol: '',                           x: '' },
];

/* ─── Local fallback served from /public ─────────────────────────── */
export const LOCAL_FALLBACK = '/cm-portrait.jpg';
export const LOCAL_LOGO = '/party-logo.png';

/* ─── Key constituencies for the client ──────────────────────────────
 * District names match backend/src/data/state_voter_profiles.json (Ramanagara
 * district was renamed Bengaluru South in 2025).
 */
export const KEY_CONSTITUENCIES = [
  { name: 'Kanakapura',      district: 'Bengaluru South' },      // CM D. K. Shivakumar
  { name: 'Varuna',          district: 'Mysuru' },          // Siddaramaiah (former CM, INC)
  { name: 'Koratagere',      district: 'Tumakuru' },        // Deputy CM G. Parameshwara
  { name: 'Chittapur',       district: 'Kalaburagi' },      // Home Minister Priyank Kharge
  { name: 'Padmanabhanagar', district: 'Bengaluru Urban' }, // LoP R. Ashoka (BJP)
  { name: 'Shikaripura',     district: 'Shivamogga' },      // BJP state president B. Y. Vijayendra
  { name: 'Channapatna',     district: 'Bengaluru South' },      // Kumaraswamy family turf; INC since the 2024 by-poll
];

/* ─── Talking points the government champions (AI summary / dashboard) */
export const FOCUS_TOPICS = [
  'Five guarantees — Gruha Jyothi, Gruha Lakshmi, Shakti, Anna Bhagya, Yuva Nidhi',
  'Karnataka Model of welfare and development',
  'Greater Bengaluru governance and infrastructure',
  'Mekedatu project and Cauvery water',
  'Upper Bhadra and irrigation projects',
  'Investment, IT/BT and industry',
  'Jobs, recruitment and Yuva Nidhi',
  'Kannada pride and a fair share of central tax devolution',
  'Law and order and the Home department',
  'Social justice — caste survey and internal reservation',
];
