/**
 * seed_state_keywords_and_fetch.js
 * ─────────────────────────────────────────────────────────────────────
 * One-shot bootstrap of the Keyword collection for the Karnataka deployment
 * (client: INC government): leaders, parties, verified handles, campaign
 * hashtags and the issues Karnataka political posts revolve around (guarantee
 * schemes, MUDA, caste census, Bengaluru civic issues, Cauvery/Mekedatu) — for
 * both camps, so BJP / JD(S) attacks on the government are caught too.
 * English, romanised Kannada, Kannada script and a few Hindi forms. Idempotent — re-running is safe.
 *
 * Monitored ACCOUNTS are seeded separately: `npm run seed:sources`.
 *
 * With --fetch, runs grievanceService.fetchKeywordGrievances for an
 * immediate pull instead of waiting for the scheduler.
 *
 *   node backend/scripts/seed_state_keywords_and_fetch.js
 *   node backend/scripts/seed_state_keywords_and_fetch.js --fetch
 *   node backend/scripts/seed_state_keywords_and_fetch.js --fetch --platform x
 */

require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });
const mongoose = require('mongoose');

const Keyword = require('../src/models/Keyword');

const RUN_FETCH = process.argv.includes('--fetch');
const platformArgIdx = process.argv.indexOf('--platform');
const PLATFORM = platformArgIdx >= 0 ? process.argv[platformArgIdx + 1] : null;

const KEYWORDS = [
    // Client leadership and cabinet (full names / unambiguous forms only — bare
    // surnames such as "Gowda", "Reddy" or "Patil" are shared by millions)
    'D K Shivakumar', 'DK Shivakumar', 'D.K. Shivakumar', 'CM DKS', 'CM Shivakumar',
    'Karnataka CM', 'Shivakumar sarkara', 'Siddaramaiah', 'G Parameshwara', 'DCM Parameshwara',
    'Priyank Kharge', 'Krishna Byre Gowda', 'M B Patil', 'Satish Jarkiholi', 'K J George',
    'Ramalinga Reddy', 'Zameer Ahmed Khan', 'Santosh Lad', 'Eshwar Khandre', 'Byrathi Suresh',
    'Madhu Bangarappa', 'Yathindra Siddaramaiah', 'N Chaluvarayaswamy', 'D K Suresh',
    'Randeep Surjewala', 'Kharge Karnataka',

    // Parties
    'Karnataka Congress', 'KPCC', 'Congress Karnataka', 'BJP Karnataka', 'Karnataka BJP',
    'JDS Karnataka', 'JD(S)', 'Janata Dal Secular', 'BJP JDS alliance', 'NDA Karnataka',

    // Opposition leaders (so attacks on the government are caught)
    'R Ashoka', 'B Y Vijayendra', 'BY Vijayendra', 'Vijayendra', 'B S Yediyurappa', 'Yediyurappa',
    'H D Kumaraswamy', 'HD Kumaraswamy', 'HDK Karnataka', 'H D Deve Gowda', 'Deve Gowda', 'Nikhil Kumaraswamy',
    'C T Ravi', 'Chalavadi Narayanaswamy', 'Ashwath Narayan', 'Pralhad Joshi', 'Shobha Karandlaje',
    'Basanagouda Patil Yatnal',

    // Verified handles
    '@DKShivakumar', '@siddaramaiah', '@CMofKarnataka', '@INCKarnataka', '@PriyankKharge',
    '@KarnatakaVarthe', '@BJP4Karnataka', '@JanataDal_S', '@hd_kumaraswamy', '@H_D_Devegowda',
    '@RAshokaBJP', '@BYVijayendra', '@DgpKarnataka', '@BlrCityPolice',

    // Campaign hashtags
    '#GuaranteeSchemes', '#KarnatakaGuarantees', '#CongressGuarantee', '#NammaKarnataka',
    '#ಕರ್ನಾಟಕ', '#ಗ್ಯಾರಂಟಿ', '#MUDAScam', '#ATMSarkara',

    // Issues — English / romanised Kannada
    'guarantee schemes', 'guarantee yojane', 'five guarantees', 'Gruha Lakshmi', 'Gruha Jyothi',
    'Shakti scheme', 'free bus travel', 'Anna Bhagya', 'Yuva Nidhi', 'guarantee funds',
    'MUDA scam', 'MUDA case', 'Valmiki Corporation scam', 'Valmiki nigama', 'caste census Karnataka',
    'Kantharaj report', 'internal reservation', 'Mekedatu', 'Cauvery water', 'Mahadayi',
    'Upper Bhadra', 'Bengaluru potholes', 'Bengaluru traffic', 'Bengaluru floods', 'Greater Bengaluru Authority',
    'GBA elections', 'BBMP', 'tunnel road Bengaluru', 'Namma Metro fare hike', 'Bengaluru stampede',
    'Chinnaswamy stampede', 'garbage Bengaluru', 'price hike Karnataka', 'milk price hike', 'Nandini milk',
    'bus fare hike', 'electricity tariff Karnataka', 'fuel price Karnataka', 'farmer suicide Karnataka',
    'drought Karnataka', 'sugarcane price', 'crop loss compensation', 'Hindi imposition Karnataka', 'Kannada first',
    'Kannada signboards', 'hate speech bill', 'Dharmasthala case', 'Karnataka assembly', 'Karnataka government',
    'Vidhana Soudha', 'Karnataka High Court', 'Karnataka cabinet reshuffle', 'power sharing Karnataka',
    'CM change Karnataka', 'ED raid Karnataka', 'Lokayukta Karnataka', 'tax devolution Karnataka',
    'Karnataka Rajyotsava',

    // Issues — Kannada script
    'ಡಿ.ಕೆ. ಶಿವಕುಮಾರ್', 'ಡಿಕೆ ಶಿವಕುಮಾರ್', 'ಡಿಕೆಶಿ', 'ಸಿಎಂ ಶಿವಕುಮಾರ್', 'ಸಿದ್ದರಾಮಯ್ಯ', 'ಜಿ. ಪರಮೇಶ್ವರ್',
    'ಮುಖ್ಯಮಂತ್ರಿ ಡಿ.ಕೆ. ಶಿವಕುಮಾರ್', 'ಕರ್ನಾಟಕ ಸರ್ಕಾರ', 'ರಾಜ್ಯ ಸರ್ಕಾರ', 'ಕಾಂಗ್ರೆಸ್', 'ಕಾಂಗ್ರೆಸ್ ಸರ್ಕಾರ', 'ಬಿಜೆಪಿ',
    'ಜೆಡಿಎಸ್', 'ಆರ್. ಅಶೋಕ್', 'ವಿಜಯೇಂದ್ರ', 'ಯಡಿಯೂರಪ್ಪ', 'ಎಚ್.ಡಿ. ಕುಮಾರಸ್ವಾಮಿ', 'ದೇವೇಗೌಡ',
    'ಗ್ಯಾರಂಟಿ', 'ಗ್ಯಾರಂಟಿ ಯೋಜನೆ', 'ಗೃಹಲಕ್ಷ್ಮಿ', 'ಗೃಹಜ್ಯೋತಿ', 'ಶಕ್ತಿ ಯೋಜನೆ', 'ಅನ್ನಭಾಗ್ಯ', 'ಯುವನಿಧಿ',
    'ಮುಡಾ', 'ಮುಡಾ ಹಗರಣ', 'ವಾಲ್ಮೀಕಿ ನಿಗಮ', 'ಜಾತಿ ಗಣತಿ', 'ಒಳ ಮೀಸಲಾತಿ', 'ಮೇಕೆದಾಟು', 'ಕಾವೇರಿ ನೀರು',
    'ಮಹದಾಯಿ', 'ಬೆಲೆ ಏರಿಕೆ', 'ಹಾಲಿನ ದರ', 'ಬಸ್ ದರ', 'ವಿದ್ಯುತ್ ದರ', 'ರೈತರ ಆತ್ಮಹತ್ಯೆ', 'ಬರಗಾಲ',
    'ರಸ್ತೆ ಗುಂಡಿ', 'ಭ್ರಷ್ಟಾಚಾರ', 'ವಿಧಾನಸೌಧ', 'ವಿಧಾನಸಭೆ', 'ಕನ್ನಡ ರಾಜ್ಯೋತ್ಸವ',
    'ಹಿಂದಿ ಹೇರಿಕೆ',

    // Hindi forms used in national/Hindi press and by Bengaluru's Hindi speakers
    'डी के शिवकुमार', 'सिद्धारमैया', 'कर्नाटक सरकार', 'कर्नाटक कांग्रेस', 'कर्नाटक भाजपा', 'कुमारस्वामी',
];

// The ONLY keywords that get seeded: the lean active set in
// src/data/active_keywords.json (~75 terms). Every active keyword is a paid
// search on every fetch cycle. The lists in this file (and
// src/data/tracking_keywords.json) are the RESERVE — not seeded; move a term
// into active_keywords.json, or add it in the UI, to switch it on.
const ACTIVE_KEYWORDS = Object.values(require('../src/data/active_keywords.json').groups).flat();

const languageOf = (kw) => {
    if (kw.startsWith('@') || kw.startsWith('#')) return 'all';
    if (/[\u0C80-\u0CFF]/.test(kw)) return 'kn';
    return /[\u0900-\u097F]/.test(kw) ? 'hi' : 'en';
};

async function upsertKeywords() {
    let added = 0, reactivated = 0, kept = 0;
    for (const raw of ACTIVE_KEYWORDS) {
        const kw = String(raw).trim();
        if (!kw) continue;
        let kind = 'keyword';
        if (kw.startsWith('@')) kind = 'handle';
        else if (kw.startsWith('#')) kind = 'hashtag';

        const existing = await Keyword.findOne({
            keyword: { $regex: new RegExp(`^${kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') },
            kind,
            constituency: null,
        });
        if (existing) {
            if (!existing.is_active) {
                existing.is_active = true;
                await existing.save();
                reactivated += 1;
            } else {
                kept += 1;
            }
            continue;
        }
        await Keyword.create({
            keyword: kw,
            kind,
            category: 'other',
            language: languageOf(kw),
            is_party_wide: true,
            constituency: null,
            is_active: true,
            owner_user_id: 'system_seed',
            weight: 75,
        });
        added += 1;
    }
    return { added, reactivated, kept };
}

async function main() {
    if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI missing');
    const dbName = process.env.DB_NAME ? String(process.env.DB_NAME).trim() : undefined;
    await mongoose.connect(process.env.MONGODB_URI, dbName ? { dbName } : undefined);
    console.log(`[seed-ka] connected (db=${dbName || 'default'})`);

    const summary = await upsertKeywords();
    console.log('[seed-ka] keywords:', summary);

    if (RUN_FETCH) {
        const grievanceService = require('../src/services/grievanceService');
        console.log(`[seed-ka] running fetchKeywordGrievances(${PLATFORM ? `'${PLATFORM}'` : 'null /* ALL platforms */'})`);
        const t0 = Date.now();
        try {
            const result = await grievanceService.fetchKeywordGrievances(PLATFORM);
            console.log('[seed-ka] fetch result:', result, 'ms:', Date.now() - t0);
        } catch (err) {
            console.error('[seed-ka] fetch failed:', err.message);
        }
    } else {
        console.log('[seed-ka] (skip fetch — re-run with --fetch to pull content immediately)');
    }

    await mongoose.disconnect();
    console.log('[seed-ka] done');
}

main().catch((err) => { console.error('[seed-ka] failed:', err); process.exit(1); });
