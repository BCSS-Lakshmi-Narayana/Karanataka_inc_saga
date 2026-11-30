/**
 * Political Data — single source of truth for the Karnataka political universe.
 * ─────────────────────────────────────────────────────────────────────────────
 *
 * Client: the Indian National Congress (INC) government of Karnataka.
 * CM D. K. Shivakumar (sworn in 3 June 2026, after Siddaramaiah resigned);
 * Deputy CM Dr. G. Parameshwara. Ministry roster per Wikipedia "Shivakumar
 * ministry" (current as of 22 Sep 2026): 14 sworn in 3 Jun 2026, 19 more on
 * 3 Aug 2026; B. Nagendra resigned 28 Aug 2026 → 32 ministers.
 *
 *   OURS / "ally" : INC — governs alone (2023: 135 of 224 seats). Sarvodaya
 *                   Karnataka Paksha (Darshan Puttannaiah, Melukote) contested
 *                   with Congress support and backs the government.
 *   OPPOSITION    : BJP (Leader of Opposition R. Ashoka; state president
 *                   B. Y. Vijayendra) and JD(S) (H. D. Kumaraswamy, Union
 *                   Minister; H. D. Deve Gowda) — allied in the NDA since 2023.
 *                   AAP, BSP, SDPI, KRS hold no seat.
 *
 * ⚠ ALIGNMENT IS STATE-SPECIFIC. This codebase was cloned from a BJP-client
 *   deployment (Chhattisgarh), where INC was the opposition. Here it is the
 *   reverse. Never copy an alignment table between deployments.
 *
 * Used by:
 *   - config/politicalEntities.js   (derives the alias/alignment entity graph)
 *   - config/deployment.js          (prompt phrasing of the two camps)
 *   - services/politicalContextService.js (Stage 2 deterministic entity scan)
 *   - services/politicalSentimentService.js (Stage 3 prompt context)
 *   - services/stanceEngine.js      (Stage 4 ally/opposition decision matrix)
 *
 * Native-script (Kannada) aliases live in politicalEntities.js
 * `CURATED_ALIASES`, keyed by the `id` used here.
 */

const VOTER_PROFILES = require('../data/state_voter_profiles.json');

const normalizeHandle = (h) => String(h || '').trim().replace(/^@/, '').toLowerCase();

/**
 * Verified X / Instagram / Facebook accounts (data/state_leader_handles.json,
 * with status and evidence per handle). Merged into every leader and party
 * below, so a leader is recognised both when a post tags them and when they
 * author it.
 */
const HANDLE_REGISTRY = require('../data/state_leader_handles.json');
const registryHandles = (entries) => (entries || []).map((e) => `@${e.handle}`);
const mergeHandles = (...lists) => {
    const seen = new Set();
    const out = [];
    for (const h of lists.flat()) {
        const k = normalizeHandle(h);
        if (k && !seen.has(k)) { seen.add(k); out.push(h.startsWith('@') ? h : `@${h}`); }
    }
    return out;
};

/** Assembly-constituency key: strips any "(SC)"/"(ST)" reservation suffix and
 *  punctuation, so "Kanakapura" === "KANAKAPURA" and "Nanjangud (SC)" === "Nanjangud". */
const acKey = (s) => String(s || '')
    .toLowerCase()
    .replace(/\((?:sc|st)\)/g, '')
    .replace(/[^a-z0-9]/g, '');

const nameKey = (s) => String(s || '')
    .toLowerCase()
    .replace(/\b(?:dr|doctor|sri|smt|shri|capt|captain|adv|engr)\b\.?/g, '')
    .replace(/[^a-z0-9]/g, '');

/** Results data spells parties out in full; the roster uses short codes. */
const normalizeParty = (p) => {
    const v = String(p || '').trim();
    if (/^bharatiya\s*janata/i.test(v)) return 'BJP';
    if (/^indian\s*national\s*congress/i.test(v) || /^congress$/i.test(v)) return 'INC';
    if (/^janata\s*dal\s*\(?\s*secular\s*\)?/i.test(v) || /^jd\s*\(?\s*s\s*\)?$/i.test(v)) return 'JD(S)';
    if (/^sarvodaya\s*karnataka/i.test(v) || /^skp$/i.test(v)) return 'SKP';
    if (/^kalyana\s*rajya\s*pragathi/i.test(v) || /^krpp$/i.test(v)) return 'KRPP';
    if (/^aam\s*aadmi/i.test(v)) return 'AAP';
    if (/^bahujan\s*samaj/i.test(v)) return 'BSP';
    if (/^social\s*democratic\s*party/i.test(v)) return 'SDPI';
    if (/^independent$/i.test(v)) return 'IND';
    return v.toUpperCase();
};

/** Parties on the client's side: INC, and SKP (Congress-backed, Melukote). */
const ALLY_PARTY_CODES = ['INC', 'SKP'];

/**
 * Independents have no party alignment of their own, so their side comes from
 * the roster's `alliance` field (INC / INDIA / "Congress-supported" = backs the
 * government).
 */
const sideForParty = (party, alliance) => {
    const code = normalizeParty(party);
    if (ALLY_PARTY_CODES.includes(code)) return 'ours';
    if (code === 'IND') return /^(inc|india|upa|congress)/i.test(String(alliance || '').trim()) ? 'ours' : 'opposition';
    return 'opposition';
};

/** Current district of an AC, from the roster (31 districts). */
const DISTRICT_BY_AC = new Map(
    VOTER_PROFILES.map((row) => [acKey(row.constituency), row.district || '']),
);
const districtFor = (constituency, fallback = '') =>
    DISTRICT_BY_AC.get(acKey(constituency)) || fallback;

const tagLeaders = (leaders, party, side) =>
    leaders.map((l) => {
        const handles = mergeHandles(l.handles || [], registryHandles((HANDLE_REGISTRY.people || {})[l.id]),
            ...(l.registry_ids || []).map((rid) => registryHandles((HANDLE_REGISTRY.people || {})[rid])));
        const primary_handle = handles[0] || '';
        return {
            ...l,
            district: l.constituency ? districtFor(l.constituency, l.district || '') : (l.district || ''),
            party: l.party || party,
            side: l.side || side,
            handles,
            primary_handle,
            primary_handle_normalized: normalizeHandle(primary_handle),
            handles_normalized: handles.map(normalizeHandle).filter(Boolean),
        };
    });

// ─────────────────────────────────────────────────────────
// PARTIES
// ─────────────────────────────────────────────────────────

const OUR_PARTY = {
    id: 'inc',
    name: 'INC',
    full_name: 'Indian National Congress',
    aliases: ['INC', 'Congress', 'Karnataka Congress', 'Congress Karnataka', 'INC Karnataka', 'KPCC', 'Karnataka Pradesh Congress Committee',
        'Indian National Congress', 'Congress government', 'Congress sarkara', 'Hand party', 'ಕಾಂಗ್ರೆಸ್', 'ಕಾಂಗ್ರೆಸ್ ಸರ್ಕಾರ', 'ಕೈ ಪಕ್ಷ'],
    alliance: 'INDIA',
    role: 'ruling',
    in_power: true,
    state: 'Karnataka',
    chief: 'D. K. Shivakumar',
    state_president: 'B. K. Hariprasad',
    symbol: 'Hand',
    handles: ['@INCKarnataka'],
};

/** Sarvodaya Karnataka Paksha — one MLA (Melukote), Congress-supported. */
const ALLY_PARTIES = [
    {
        id: 'skp',
        name: 'SKP',
        full_name: 'Sarvodaya Karnataka Paksha',
        aliases: ['SKP', 'Sarvodaya Karnataka Paksha', 'Sarvodaya Karnataka Party'],
        alliance: 'Congress-supported',
        handles: [],
    },
];

// ─────────────────────────────────────────────────────────
// COUNCIL OF MINISTERS — D. K. Shivakumar ministry.
// Handles here are only the well-established ones; the verified registry
// (state_leader_handles.json) adds the rest. Empty is better than guessed —
// a wrong handle silently mis-attributes every post from it.
// ─────────────────────────────────────────────────────────
const _CABINET_RAW = [
    { id: 'dk-shivakumar', name: 'D. K. Shivakumar', shortName: 'DK Shivakumar', aliases: ['DK Shivakumar', 'D.K. Shivakumar', 'DKS', 'DK Shivkumar', 'D K Shivakumar', 'Doddalahalli Kempegowda Shivakumar', 'CM Shivakumar', 'CM DK Shivakumar', 'CM DKS', 'Karnataka CM', 'Chief Minister Shivakumar', 'DK Saheb', 'Shivakumar government', 'DKS sarkara'], role: 'Chief Minister (since 3 Jun 2026)', portfolios: ['Finance', 'Cabinet Affairs', 'Personnel & Administrative Reforms', 'Intelligence', 'Information', 'Law, Justice & Human Rights', 'Legislation', 'Agriculture Marketing', 'Town & Country Planning', 'ULBs under BDA/BMRDA', 'All unallocated departments'], constituency: 'Kanakapura', party: 'INC', handles: ['@DKShivakumar', '@CMofKarnataka'] },
    { id: 'g-parameshwara', name: 'Dr. G. Parameshwara', shortName: 'G Parameshwara', aliases: ['G Parameshwara', 'Parameshwara', 'Dr Parameshwara', 'G. Parameshwar', 'Parameshwar', 'DCM Parameshwara', 'Deputy CM Parameshwara'], role: 'Deputy Chief Minister (since 3 Jun 2026)', portfolios: ['Revenue', 'Sports'], constituency: 'Koratagere', party: 'INC', handles: [] },
    { id: 'kh-muniyappa', name: 'K. H. Muniyappa', shortName: 'KH Muniyappa', aliases: ['KH Muniyappa', 'K.H. Muniyappa', 'Muniyappa'], role: 'Cabinet Minister', portfolios: ['Social Welfare'], constituency: 'Devanahalli', party: 'INC', handles: [] },
    { id: 'kj-george', name: 'K. J. George', shortName: 'KJ George', aliases: ['KJ George', 'K.J. George', 'Energy Minister George'], role: 'Cabinet Minister', portfolios: ['Energy', 'Tourism'], constituency: 'Sarvagnanagar', party: 'INC', handles: [] },
    { id: 'mb-patil', name: 'M. B. Patil', shortName: 'MB Patil', aliases: ['MB Patil', 'M.B. Patil', 'Industries Minister MB Patil'], role: 'Cabinet Minister', portfolios: ['Large & Medium Industries', 'Infrastructure Development'], constituency: 'Babaleshwar', party: 'INC', handles: [] },
    { id: 'satish-jarkiholi', name: 'Satish Jarkiholi', shortName: 'Satish Jarkiholi', aliases: ['Satish Jarakiholi', 'PWD Minister Jarkiholi'], role: 'Cabinet Minister', portfolios: ['Public Works'], constituency: 'Yemkanmardi', party: 'INC', handles: [] },
    { id: 'krishna-byre-gowda', name: 'Krishna Byre Gowda', shortName: 'Krishna Byre Gowda', aliases: ['Krishna Byregowda', 'Krishna Byre Gowda', 'KBG'], role: 'Cabinet Minister', portfolios: ['Greater Bengaluru Development', 'Parliamentary Affairs'], constituency: 'Byatarayanapura', party: 'INC', handles: [] },
    { id: 'priyank-kharge', name: 'Priyank Kharge', shortName: 'Priyank Kharge', aliases: ['Priyank M Kharge', 'Home Minister Priyank Kharge'], role: 'Cabinet Minister', portfolios: ['Home (excluding Intelligence)', 'IT & Biotechnology', 'E-Governance'], constituency: 'Chittapur', party: 'INC', handles: ['@PriyankKharge'] },
    { id: 'ut-khader', name: 'U. T. Khader', shortName: 'UT Khader', aliases: ['UT Khader', 'U.T. Khader', 'Khader', 'Health Minister Khader'], role: 'Cabinet Minister (Speaker until Aug 2026)', portfolios: ['Minority Welfare', 'Haj & Wakf', 'Health & Family Welfare'], constituency: 'Mangalore', party: 'INC', handles: [] },
    { id: 'eshwar-khandre', name: 'Eshwar Khandre', shortName: 'Eshwar Khandre', aliases: ['Eshwara Khandre', 'Eshwar B Khandre', 'Ishwar Khandre'], role: 'Cabinet Minister', portfolios: ['Rural Development', 'Panchayati Raj'], constituency: 'Bhalki', party: 'INC', handles: [] },
    { id: 'yathindra-siddaramaiah', name: 'Dr. Yathindra Siddaramaiah', shortName: 'Yathindra Siddaramaiah', aliases: ['Yathindra', 'Dr Yathindra', 'Yathindra Siddaramaiah'], role: 'Cabinet Minister; MLC', portfolios: ['Urban Development'], constituency: '', party: 'INC', handles: [] },
    { id: 'byrathi-suresh', name: 'Byrathi Suresh', shortName: 'Byrathi Suresh', aliases: ['Byrathi Suresh', 'Byrati Suresh', 'Transport Minister Suresh'], role: 'Cabinet Minister', portfolios: ['Transport'], constituency: 'Hebbal', party: 'INC', handles: [] },
    { id: 'sharan-prakash-patil', name: 'Dr. Sharan Prakash Patil', shortName: 'Sharan Prakash Patil', aliases: ['Sharanprakash Patil', 'Dr Sharan Prakash Patil'], role: 'Cabinet Minister', portfolios: ['Medical Education', 'Skill Development'], constituency: 'Sedam', party: 'INC', handles: [] },
    { id: 'ramalinga-reddy', name: 'Ramalinga Reddy', shortName: 'Ramalinga Reddy', aliases: ['R Ramalinga Reddy', 'Forest Minister Ramalinga Reddy'], role: 'Cabinet Minister', portfolios: ['Forest, Ecology & Environment'], constituency: 'B.T.M Layout', party: 'INC', handles: [] },
    { id: 'zameer-ahmed-khan', name: 'B. Z. Zameer Ahmed Khan', shortName: 'Zameer Ahmed Khan', aliases: ['Zameer Ahmed', 'Zameer Ahmed Khan', 'BZ Zameer Ahmed Khan', 'Housing Minister Zameer'], role: 'Cabinet Minister', portfolios: ['Housing'], constituency: 'Chamrajpet', party: 'INC', handles: [] },
    { id: 'santosh-lad', name: 'Santosh Lad', shortName: 'Santosh Lad', aliases: ['Santosh S Lad', 'Labour Minister Lad'], role: 'Cabinet Minister', portfolios: ['Labour & Employment'], constituency: 'Kalghatgi', party: 'INC', handles: [] },
    { id: 'rizwan-arshad', name: 'Rizwan Arshad', shortName: 'Rizwan Arshad', aliases: ['Food Minister Rizwan Arshad'], role: 'Cabinet Minister', portfolios: ['Food & Civil Supplies', 'Consumer Affairs'], constituency: 'Shivajinagar', party: 'INC', handles: [] },
    { id: 'madhu-bangarappa', name: 'Madhu Bangarappa', shortName: 'Madhu Bangarappa', aliases: ['Madhu S Bangarappa', 'Education Minister Madhu Bangarappa'], role: 'Cabinet Minister', portfolios: ['Primary & Secondary Education'], constituency: 'Soraba', party: 'INC', handles: [] },
    { id: 'ss-mallikarjun', name: 'S. S. Mallikarjun', shortName: 'SS Mallikarjun', aliases: ['SS Mallikarjun', 'S.S. Mallikarjun', 'Mines Minister Mallikarjun'], role: 'Cabinet Minister', portfolios: ['Mines & Geology', 'Horticulture'], constituency: 'Davanagere North', party: 'INC', handles: [] },
    { id: 'ks-basavanthappa', name: 'K. S. Basavanthappa', shortName: 'KS Basavanthappa', aliases: ['KS Basavanthappa', 'Basavanthappa'], role: 'Cabinet Minister', portfolios: ['Muzrai', 'Fisheries, Ports & Inland Water Transport'], constituency: 'Mayakonda', party: 'INC', handles: [] },
    { id: 'laxman-savadi', name: 'Laxman Savadi', shortName: 'Laxman Savadi', aliases: ['Laxman Sangappa Savadi', 'Lakshman Savadi'], role: 'Cabinet Minister', portfolios: ['Co-operation (excluding Agriculture Marketing)'], constituency: 'Athani', party: 'INC', handles: [] },
    { id: 'vijayanand-kashappanavar', name: 'Vijayanand Kashappanavar', shortName: 'Vijayanand Kashappanavar', aliases: ['Kashappanavar', 'Vijayananda Kashappanavar'], role: 'Cabinet Minister', portfolios: ['Small Scale Industries', 'Public Enterprises'], constituency: 'Hungund', party: 'INC', handles: [] },
    { id: 'basavaraj-rayareddy', name: 'Basavaraj Rayareddy', shortName: 'Basavaraj Rayareddy', aliases: ['Basavaraj Rayareddi', 'Rayareddy'], role: 'Cabinet Minister', portfolios: ['Higher Education'], constituency: 'Yelburga', party: 'INC', handles: [] },
    { id: 'hc-balakrishna', name: 'H. C. Balakrishna', shortName: 'HC Balakrishna', aliases: ['HC Balakrishna', 'Magadi Balakrishna'], role: 'Cabinet Minister', portfolios: ['Municipal Administration'], constituency: 'Magadi', party: 'INC', handles: [] },
    { id: 'km-shivalinge-gowda', name: 'K. M. Shivalinge Gowda', shortName: 'KM Shivalinge Gowda', aliases: ['Shivalinge Gowda', 'KM Shivalingegowda'], role: 'Cabinet Minister', portfolios: ['Excise'], constituency: 'Arsikere', party: 'INC', handles: [] },
    { id: 'n-chaluvarayaswamy', name: 'N. Chaluvarayaswamy', shortName: 'N Chaluvarayaswamy', aliases: ['Chaluvarayaswamy', 'N Chaluvaraya Swamy', 'Chaluvaraya Swamy', 'Chaluvarayaswami'], role: 'Cabinet Minister', portfolios: ['Major & Medium Irrigation'], constituency: 'Nagamangala', party: 'INC', handles: [] },
    { id: 'ajay-singh', name: 'Dr. Ajay Singh', shortName: 'Ajay Singh', aliases: ['Ajay Dharam Singh', 'Dr Ajay Singh'], role: 'Cabinet Minister', portfolios: ['Minor Irrigation', 'Science & Technology'], constituency: 'Jevargi', party: 'INC', handles: [] },
    { id: 'pm-narendraswamy', name: 'P. M. Narendraswamy', shortName: 'PM Narendraswamy', aliases: ['Narendraswamy', 'PM Narendra Swamy', 'Agriculture Minister Narendraswamy'], role: 'Cabinet Minister', portfolios: ['Agriculture'], constituency: 'Malavalli', party: 'INC', handles: [] },
    { id: 'shivaraj-tangadagi', name: 'Shivaraj Tangadagi', shortName: 'Shivaraj Tangadagi', aliases: ['Shivaraj S Tangadagi', 'Tangadagi'], role: 'Cabinet Minister', portfolios: ['Backward Classes Welfare', 'Kannada & Culture'], constituency: 'Kanakagiri', party: 'INC', handles: [] },
    { id: 'rudrappa-lamani', name: 'Rudrappa Lamani', shortName: 'Rudrappa Lamani', aliases: ['Rudrappa Manappa Lamani', 'Lamani'], role: 'Cabinet Minister (Deputy Speaker until Aug 2026)', portfolios: ['Sugar & Textiles'], constituency: 'Haveri', party: 'INC', handles: [] },
    { id: 't-raghumurthy', name: 'T. Raghumurthy', shortName: 'T Raghumurthy', aliases: ['Raghumurthy', 'T Raghu Murthy'], role: 'Cabinet Minister', portfolios: ['Scheduled Tribe Welfare'], constituency: 'Challakere', party: 'INC', handles: [] },
    { id: 'c-puttarangashetty', name: 'C. Puttarangashetty', shortName: 'C Puttarangashetty', aliases: ['Puttarangashetty', 'Puttaranga Shetty'], role: 'Cabinet Minister', portfolios: ['Animal Husbandry', 'Sericulture'], constituency: 'Chamarajanagar', party: 'INC', handles: [] },
];

/** Presiding officers — Congress members, so they sit on our side of the matrix. */
const _PRESIDING_OFFICERS_RAW = [
    { id: 'gurupadagouda-patil', name: 'Gurupadagouda Patil', shortName: 'Speaker Gurupadagouda Patil', aliases: ['Speaker Patil', 'Gurupadagowda Patil'], role: 'Speaker, Karnataka Legislative Assembly (from Aug 2026); MLA', constituency: 'Ron', party: 'INC', handles: [] },
    { id: 'mankala-vaidya', name: 'Mankala Vaidya', shortName: 'Mankala Vaidya', aliases: ['Mankal Vaidya', 'Deputy Speaker Vaidya'], role: 'Deputy Speaker, Karnataka Legislative Assembly (from 18 Aug 2026)', constituency: 'Bhatkal', party: 'INC', handles: [] },
    { id: 'saleem-ahmed', name: 'Saleem Ahmed', shortName: 'Saleem Ahmed', aliases: ['Chairman Saleem Ahmed'], role: 'Chairman, Karnataka Legislative Council (from Aug 2026)', constituency: '', party: 'INC', handles: [] },
];

/** INC Karnataka organisation and senior leaders not in the ministry. */
const _PARTY_ORG_RAW = [
    { id: 'siddaramaiah', name: 'Siddaramaiah', shortName: 'Siddaramaiah', aliases: ['Siddu', 'Siddaramayya', 'Former CM Siddaramaiah', 'Ex-CM Siddaramaiah', 'Siddaramaiah sir', 'Siddaramaih'], role: 'Former Chief Minister (2013-18, 2023-26); MLA', constituency: 'Varuna', party: 'INC', handles: ['@siddaramaiah'] },
    { id: 'kpcc-president', name: 'B. K. Hariprasad', shortName: 'BK Hariprasad', aliases: ['BK Hariprasad', 'B.K. Hariprasad', 'Hariprasad', 'KPCC president Hariprasad', 'KPCC chief Hariprasad'], role: 'President, Karnataka Pradesh Congress Committee (KPCC) (from 3 Jun 2026); MLC', constituency: '', party: 'INC', handles: [] },
    { id: 'dk-suresh', name: 'D. K. Suresh', shortName: 'DK Suresh', aliases: ['DK Suresh', 'D.K. Suresh'], role: 'Senior Congress leader; former MP, Bangalore Rural; brother of CM Shivakumar', constituency: '', party: 'INC', handles: [] },
    { id: 'randeep-surjewala', name: 'Randeep Singh Surjewala', shortName: 'Randeep Surjewala', aliases: ['Surjewala', 'Randeep Surjewala'], role: 'AICC General Secretary in-charge of Karnataka', constituency: '', party: 'INC', scope: 'national', handles: ['@rssurjewala'] },
];

// ─────────────────────────────────────────────────────────
// OPPOSITION — hand-curated leaders (MLAs among them are skipped by the
// derived roster below, so nobody becomes two entities).
// ─────────────────────────────────────────────────────────
const _BJP_LEADERS_RAW = [
    { id: 'r-ashoka', name: 'R. Ashoka', shortName: 'R Ashoka', aliases: ['R Ashoka', 'R. Ashok', 'Ashoka', 'LoP Ashoka', 'Leader of Opposition Ashoka'], role: 'Leader of Opposition, Karnataka Legislative Assembly', constituency: 'Padmanabhanagar', party: 'BJP', handles: [] },
    { id: 'by-vijayendra', name: 'B. Y. Vijayendra', shortName: 'BY Vijayendra', aliases: ['BY Vijayendra', 'B.Y. Vijayendra', 'Vijayendra', 'BJP state president Vijayendra'], role: 'State President, BJP Karnataka; MLA', constituency: 'Shikaripura', party: 'BJP', handles: [] },
    { id: 'bs-yediyurappa', name: 'B. S. Yediyurappa', shortName: 'BS Yediyurappa', aliases: ['BSY', 'BS Yediyurappa', 'B.S. Yediyurappa', 'Yediyurappa', 'Yeddyurappa', 'Former CM Yediyurappa'], role: 'Former Chief Minister; BJP Parliamentary Board member', constituency: '', party: 'BJP', handles: [] },
    { id: 'chalavadi-narayanaswamy', name: 'Chalavadi Narayanaswamy', shortName: 'Chalavadi Narayanaswamy', aliases: ['Chalavadi Narayanaswami'], role: 'Leader of Opposition, Karnataka Legislative Council', constituency: '', party: 'BJP', handles: [] },
    { id: 'cn-ashwath-narayan', name: 'Dr. C. N. Ashwath Narayan', shortName: 'CN Ashwath Narayan', aliases: ['Ashwath Narayan', 'CN Ashwathnarayan', 'Dr Ashwath Narayan'], role: 'BJP MLA; former Deputy Chief Minister', constituency: 'Malleshwaram', party: 'BJP', handles: [] },
    { id: 'ct-ravi', name: 'C. T. Ravi', shortName: 'CT Ravi', aliases: ['CT Ravi', 'C.T. Ravi'], role: 'BJP leader; MLC; former National General Secretary', constituency: '', party: 'BJP', handles: [] },
];

const _JDS_LEADERS_RAW = [
    { id: 'hd-kumaraswamy', name: 'H. D. Kumaraswamy', shortName: 'HD Kumaraswamy', aliases: ['HDK', 'HD Kumaraswamy', 'H.D. Kumaraswamy', 'Kumaraswamy', 'Kumaranna', 'Union Minister Kumaraswamy'], role: 'Union Minister of Heavy Industries and Steel; MP, Mandya; JD(S) leader; former CM', constituency: '', party: 'JD(S)', handles: [] },
    { id: 'hd-deve-gowda', name: 'H. D. Deve Gowda', shortName: 'HD Deve Gowda', aliases: ['Deve Gowda', 'Devegowda', 'HD Devegowda', 'Former PM Deve Gowda'], role: 'JD(S) National President; former Prime Minister', constituency: '', party: 'JD(S)', handles: [] },
    { id: 'nikhil-kumaraswamy', name: 'Nikhil Kumaraswamy', shortName: 'Nikhil Kumaraswamy', aliases: ['Nikhil Gowda', 'Nikhil KS'], role: 'JD(S) Youth wing president', constituency: '', party: 'JD(S)', handles: [] },
];

const _AAP_LEADERS_RAW = [];
const _BSP_LEADERS_RAW = [];

// ─────────────────────────────────────────────────────────
// NATIONAL figures frequently named in Karnataka political chat.
// "Ally" = Congress national leadership (our camp).
// ─────────────────────────────────────────────────────────
const _NATIONAL_ALLY_RAW = [
    { id: 'mallikarjun-kharge', name: 'Mallikarjun Kharge', shortName: 'Kharge', aliases: ['Mallikarjun Kharge', 'AICC president Kharge', 'Kharge ji'], role: 'AICC President; Leader of Opposition, Rajya Sabha (from Karnataka)', constituency: '', party: 'INC', scope: 'national', handles: ['@kharge'] },
    { id: 'rahul-gandhi', name: 'Rahul Gandhi', shortName: 'Rahul Gandhi', aliases: ['RaGa', 'Rahul ji'], role: 'Leader of Opposition, Lok Sabha', constituency: '', party: 'INC', scope: 'national', handles: ['@RahulGandhi'] },
    { id: 'priyanka-gandhi', name: 'Priyanka Gandhi Vadra', shortName: 'Priyanka Gandhi', aliases: ['Priyanka Gandhi'], role: 'AICC General Secretary; MP, Wayanad', constituency: '', party: 'INC', scope: 'national', handles: ['@priyankagandhi'] },
    { id: 'kc-venugopal', name: 'K. C. Venugopal', shortName: 'KC Venugopal', aliases: ['KC Venugopal', 'K.C. Venugopal'], role: 'AICC General Secretary (Organisation)', constituency: '', party: 'INC', scope: 'national', handles: ['@kcvenugopalmp'] },
];

const _NATIONAL_OPPOSITION_RAW = [
    { id: 'narendra-modi', name: 'Narendra Modi', shortName: 'Modi', aliases: ['Modi', 'Modi ji', 'PM Modi', 'Prime Minister Modi'], role: 'Prime Minister of India', constituency: '', party: 'BJP', scope: 'national', handles: ['@narendramodi', '@PMOIndia'] },
    { id: 'amit-shah', name: 'Amit Shah', shortName: 'Amit Shah', aliases: ['HM Shah', 'Home Minister Amit Shah'], role: 'Union Home Minister', constituency: '', party: 'BJP', scope: 'national', handles: ['@AmitShah'] },
    { id: 'nitin-nabin', name: 'Nitin Nabin', shortName: 'Nitin Nabin', aliases: ['Nitin Naveen', 'BJP national president'], role: 'BJP National President (since 20 Jan 2026)', constituency: '', party: 'BJP', scope: 'national', handles: ['@NitinNabin'] },
    { id: 'bl-santhosh', name: 'B. L. Santhosh', shortName: 'BL Santhosh', aliases: ['BL Santhosh', 'B.L. Santhosh'], role: 'BJP National General Secretary (Organisation)', constituency: '', party: 'BJP', scope: 'national', handles: ['@blsanthosh'] },
    { id: 'nirmala-sitharaman', name: 'Nirmala Sitharaman', shortName: 'Nirmala Sitharaman', aliases: ['FM Sitharaman', 'Finance Minister Sitharaman'], role: 'Union Finance Minister; Rajya Sabha MP from Karnataka', constituency: '', party: 'BJP', scope: 'national', handles: ['@nsitharaman'] },
    { id: 'arvind-kejriwal', name: 'Arvind Kejriwal', shortName: 'Kejriwal', role: 'AAP National Convenor', constituency: '', party: 'AAP', scope: 'national', handles: ['@ArvindKejriwal'] },
];

// ─────────────────────────────────────────────────────────
// MEMBERS OF PARLIAMENT — 28 Lok Sabha (2024: BJP 17, INC 9, JD(S) 2).
// Mirrored in frontend/src/data/stateMPs.js. Keep the two in sync.
// `house: 'parliament'` keeps an MP from shadowing an MLA whose AC shares the
// seat's name (e.g. Haveri, Bidar, Chamarajanagar, Hassan, Mandya).
// ─────────────────────────────────────────────────────────
const mp = (seat, name, party, extra = {}) => ({
    id: `mp-${seat.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
    name, shortName: extra.shortName || name, aliases: extra.aliases || [],
    role: `MP, ${seat} (Lok Sabha)${extra.note ? `; ${extra.note}` : ''}`,
    constituency: seat, house: 'parliament', party, handles: extra.handles || [], registry_ids: extra.registry_ids || [],
});
const _MPS_RAW = [
    mp('Chikkodi', 'Priyanka Jarkiholi', 'INC', { aliases: ['Priyanka Satish Jarkiholi'] }),
    mp('Belgaum', 'Jagadish Shettar', 'BJP', { aliases: ['Jagadish Shettar', 'Shettar'], note: 'former CM' }),
    mp('Bagalkot', 'P. C. Gaddigoudar', 'BJP', { shortName: 'PC Gaddigoudar', aliases: ['PC Gaddigoudar', 'Gaddigoudar'] }),
    mp('Bijapur', 'Ramesh Jigajinagi', 'BJP', { aliases: ['Jigajinagi'] }),
    mp('Gulbarga', 'Radhakrishna Doddamani', 'INC', { aliases: ['Radhakrishna'], note: 'son-in-law of Mallikarjun Kharge' }),
    mp('Raichur', 'G. Kumar Naik', 'INC', { shortName: 'G Kumar Naik', aliases: ['Kumar Naik'] }),
    mp('Bidar', 'Sagar Khandre', 'INC', { aliases: ['Sagar Eshwar Khandre'] }),
    mp('Koppal', 'K. Rajashekar Hitnal', 'INC', { shortName: 'Rajashekar Hitnal', aliases: ['Rajashekar Hitnal'] }),
    mp('Bellary', 'E. Tukaram', 'INC', { shortName: 'E Tukaram', aliases: ['Tukaram'] }),
    mp('Haveri', 'Basavaraj Bommai', 'BJP', { registry_ids: ['basavaraj-bommai'], aliases: ['Bommai', 'Former CM Bommai'], note: 'former CM' }),
    mp('Dharwad', 'Pralhad Joshi', 'BJP', { registry_ids: ['pralhad-joshi'], aliases: ['Pralhad Joshi', 'Union Minister Pralhad Joshi'], note: 'Union Minister' }),
    mp('Uttara Kannada', 'Vishweshwar Hegde Kageri', 'BJP', { aliases: ['Kageri', 'Vishweshwara Hegde Kageri'] }),
    mp('Davanagere', 'Prabha Mallikarjun', 'INC', { aliases: ['Dr Prabha Mallikarjun'] }),
    mp('Shimoga', 'B. Y. Raghavendra', 'BJP', { registry_ids: ['by-raghavendra'], shortName: 'BY Raghavendra', aliases: ['BY Raghavendra'] }),
    mp('Udupi Chikmagalur', 'Kota Srinivas Poojary', 'BJP', { aliases: ['Kota Srinivasa Poojary', 'Kota Shrinivas Poojari'] }),
    mp('Hassan', 'Shreyas M. Patel', 'INC', { shortName: 'Shreyas Patel', aliases: ['Shreyas Patel'] }),
    mp('Dakshina Kannada', 'Captain Brijesh Chowta', 'BJP', { shortName: 'Brijesh Chowta', aliases: ['Brijesh Chowta'] }),
    mp('Chitradurga', 'Govind Karjol', 'BJP', { aliases: ['Govind M Karjol'] }),
    mp('Tumkur', 'V. Somanna', 'BJP', { shortName: 'V Somanna', aliases: ['Somanna'], note: 'Union Minister of State' }),
    mp('Mandya', 'H. D. Kumaraswamy', 'JD(S)', { shortName: 'HD Kumaraswamy' }),
    mp('Mysore', 'Yaduveer Krishnadatta Chamaraja Wadiyar', 'BJP', { shortName: 'Yaduveer Wadiyar', aliases: ['Yaduveer Wadiyar', 'Yaduveer'] }),
    mp('Chamarajanagar', 'Sunil Bose', 'INC', { aliases: ['Sunil Bose'] }),
    mp('Bangalore Rural', 'Dr. C. N. Manjunath', 'BJP', { shortName: 'CN Manjunath', aliases: ['Dr Manjunath', 'CN Manjunath'] }),
    mp('Bangalore North', 'Shobha Karandlaje', 'BJP', { registry_ids: ['shobha-karandlaje'], aliases: ['Shobha Karandlaje', 'Shobha'], note: 'Union Minister of State' }),
    mp('Bangalore Central', 'P. C. Mohan', 'BJP', { shortName: 'PC Mohan', aliases: ['PC Mohan'] }),
    mp('Bangalore South', 'Tejasvi Surya', 'BJP', { registry_ids: ['tejasvi-surya'], aliases: ['Tejasvi Surya', 'Tejaswi Surya'] }),
    mp('Chikkballapur', 'Dr. K. Sudhakar', 'BJP', { shortName: 'K Sudhakar', aliases: ['K Sudhakar', 'Dr Sudhakar'] }),
    mp('Kolar', 'M. Mallesh Babu', 'JD(S)', { shortName: 'Mallesh Babu', aliases: ['Mallesh Babu'] }),
];
// HD Kumaraswamy is curated above as a JD(S) leader; drop his MP duplicate.
const _MPS_DEDUPED = _MPS_RAW.filter((m) => m.id !== 'mp-mandya');

// ─────────────────────────────────────────────────────────
// AUTO-DERIVED MLA ROSTER — every sitting MLA not curated above.
// Source: data/state_voter_profiles.json. Vacant seats (mla null) are skipped.
// ─────────────────────────────────────────────────────────

const ALL_CURATED_RAW = [
    ..._CABINET_RAW, ..._PRESIDING_OFFICERS_RAW, ..._PARTY_ORG_RAW,
    ..._BJP_LEADERS_RAW, ..._JDS_LEADERS_RAW, ..._AAP_LEADERS_RAW, ..._BSP_LEADERS_RAW,
];

const CURATED_AC_KEYS = new Set(ALL_CURATED_RAW.filter((l) => l.house !== 'parliament').map((l) => acKey(l.constituency)).filter(Boolean));
const CURATED_NAME_KEYS = new Set(
    ALL_CURATED_RAW
        .flatMap((l) => [l.name, l.shortName, ...(l.aliases || [])])
        .map(nameKey)
        .filter(Boolean),
);

const reversedName = (name) => {
    const parts = String(name || '').trim().split(/\s+/);
    if (parts.length !== 2) return null;
    return `${parts[1]} ${parts[0]}`;
};

const tidyName = (raw) => {
    const s = String(raw || '').replace(/\s+/g, ' ').trim();
    if (!s || /[a-z]/.test(s)) return s;
    return s.toLowerCase().replace(/\b([a-z])/g, (m) => m.toUpperCase());
};

const buildDerivedMlas = () => {
    const out = [];
    const seenNameKeys = new Set();

    for (const row of VOTER_PROFILES) {
        const mla = row && row.mla;
        if (!mla || !mla.name) continue;

        const ac = acKey(row.constituency);
        const nk = nameKey(mla.name);

        if (CURATED_AC_KEYS.has(ac) || CURATED_NAME_KEYS.has(nk)) continue;
        // Name + party, not name alone: Karnataka has two sitting MLAs named
        // M. Krishnappa (INC, Vijayanagar; BJP, Bangalore South).
        const party = normalizeParty(mla.party);
        if (seenNameKeys.has(`${nk}|${party}`)) continue;
        seenNameKeys.add(`${nk}|${party}`);

        const cleanName = tidyName(String(mla.name).replace(/^(?:Dr\.?|Doctor|Adv\.?|Capt\.?)\s*/i, '').trim());
        const rev = reversedName(cleanName);

        out.push({
            id: `mla-${row.ac_number || 'x'}-${ac}`,
            name: cleanName,
            shortName: cleanName,
            aliases: rev ? [rev] : [],
            role: 'MLA',
            constituency: String(row.constituency || '').replace(/\s*\((?:SC|ST)\)\s*/i, '').trim(),
            district: row.district || '',
            ac_number: row.ac_number || null,
            party,
            side: sideForParty(party, mla.alliance),
            derived: true,
            handles: registryHandles((HANDLE_REGISTRY.people || {})[`ac:${ac}`]),
        });
    }

    return out;
};

const DERIVED_MLAS = buildDerivedMlas();

// ─────────────────────────────────────────────────────────
// TAGGED COLLECTIONS
// ─────────────────────────────────────────────────────────

const CABINET_MINISTERS = tagLeaders(_CABINET_RAW, 'INC', 'ours');
const PRESIDING_OFFICERS = tagLeaders(_PRESIDING_OFFICERS_RAW, 'INC', 'ours');
const PARTY_ORG_LEADERS = tagLeaders(_PARTY_ORG_RAW, 'INC', 'ours');
const NATIONAL_ALLY_LEADERS = tagLeaders(_NATIONAL_ALLY_RAW, 'INC', 'ours');
const NATIONAL_OPPOSITION_LEADERS = tagLeaders(_NATIONAL_OPPOSITION_RAW, 'BJP', 'opposition');

const ALLY_MLAS = tagLeaders(DERIVED_MLAS.filter((m) => m.side === 'ours'), 'INC', 'ours');
const OPPOSITION_MLAS = tagLeaders(DERIVED_MLAS.filter((m) => m.side === 'opposition'), 'IND', 'opposition');

const MPS = tagLeaders(
    _MPS_DEDUPED.map((m) => ({ ...m, district: '', side: sideForParty(m.party) })),
    'INC',
    'ours',
);
const ALLY_MPS = MPS.filter((m) => m.side === 'ours');
const OPPOSITION_MPS = MPS.filter((m) => m.side === 'opposition');

const BJP_LEADERS = tagLeaders(_BJP_LEADERS_RAW, 'BJP', 'opposition');
const JDS_LEADERS = tagLeaders(_JDS_LEADERS_RAW, 'JD(S)', 'opposition');
const AAP_LEADERS = tagLeaders(_AAP_LEADERS_RAW, 'AAP', 'opposition');
const BSP_LEADERS = tagLeaders(_BSP_LEADERS_RAW, 'BSP', 'opposition');

const OUR_LEADERS = [
    ...CABINET_MINISTERS,
    ...PRESIDING_OFFICERS,
    ...PARTY_ORG_LEADERS,
    ...NATIONAL_ALLY_LEADERS,
    ...ALLY_MLAS,
    ...ALLY_MPS,
];

const byParty = (code) => (l) => normalizeParty(l.party) === code;

const OPPOSITION_PARTIES = [
    {
        id: 'bjp',
        name: 'BJP',
        full_name: 'Bharatiya Janata Party',
        aliases: ['BJP', 'BJP Karnataka', 'Karnataka BJP', 'Bharatiya Janata Party', 'Bharatiya Janta Party', 'Lotus party', 'Saffron party', 'ಬಿಜೆಪಿ', 'ಭಾರತೀಯ ಜನತಾ ಪಕ್ಷ'],
        alliance: 'NDA',
        handles: ['@BJP4Karnataka'],
        leaders: [...BJP_LEADERS, ...OPPOSITION_MLAS.filter(byParty('BJP')), ...OPPOSITION_MPS.filter(byParty('BJP')),
            ...NATIONAL_OPPOSITION_LEADERS.filter(byParty('BJP'))],
    },
    {
        id: 'jds',
        name: 'JD(S)',
        full_name: 'Janata Dal (Secular)',
        aliases: ['JD(S)', 'JDS', 'JD S', 'Janata Dal (Secular)', 'Janata Dal Secular', 'Gowda party', 'ಜೆಡಿಎಸ್', 'ಜಾತ್ಯತೀತ ಜನತಾದಳ'],
        alliance: 'NDA',
        handles: ['@JanataDal_S'],
        leaders: [...JDS_LEADERS, ...OPPOSITION_MLAS.filter(byParty('JD(S)')), ...OPPOSITION_MPS.filter(byParty('JD(S)'))],
    },
    {
        id: 'aap',
        name: 'AAP',
        full_name: 'Aam Aadmi Party',
        aliases: ['AAP', 'AAP Karnataka', 'Aam Aadmi Party', 'Broom party'],
        alliance: 'None',
        handles: [],
        leaders: [...AAP_LEADERS, ...OPPOSITION_MLAS.filter(byParty('AAP')),
            ...NATIONAL_OPPOSITION_LEADERS.filter(byParty('AAP'))],
    },
    {
        id: 'bsp',
        name: 'BSP',
        full_name: 'Bahujan Samaj Party',
        aliases: ['BSP', 'Bahujan Samaj Party', 'Elephant party'],
        alliance: 'None',
        handles: [],
        leaders: [...BSP_LEADERS, ...OPPOSITION_MLAS.filter(byParty('BSP'))],
    },
];

/** Opposition-leaning Independents / other parties without a party entity still need a camp. */
const KNOWN_OPP_CODES = new Set(OPPOSITION_PARTIES.map((p) => p.name));
const OTHER_OPPOSITION_LEADERS = OPPOSITION_MLAS.filter((l) => !KNOWN_OPP_CODES.has(normalizeParty(l.party)));

const OPPOSITION_LEADERS = [
    ...OPPOSITION_PARTIES.flatMap((p) => p.leaders),
    ...OTHER_OPPOSITION_LEADERS,
];

const ALL_LEADERS = [...OUR_LEADERS, ...OPPOSITION_LEADERS];

// Party accounts from the verified registry (parties without an entry keep theirs).
for (const party of [OUR_PARTY, ...ALLY_PARTIES, ...OPPOSITION_PARTIES]) {
    party.handles = mergeHandles(party.handles || [], registryHandles((HANDLE_REGISTRY.parties || {})[party.id]));
}

module.exports = {
    // Meta
    OUR_PARTY,
    ALLY_PARTIES,
    OPPOSITION_PARTIES,
    // Tagged collections
    CABINET_MINISTERS,
    PRESIDING_OFFICERS,
    PARTY_ORG_LEADERS,
    NATIONAL_ALLY_LEADERS,
    NATIONAL_OPPOSITION_LEADERS,
    ALLY_MLAS,
    OPPOSITION_MLAS,
    ALLY_MPS,
    OPPOSITION_MPS,
    BJP_LEADERS,
    JDS_LEADERS,
    AAP_LEADERS,
    BSP_LEADERS,
    OUR_LEADERS,
    OPPOSITION_LEADERS,
    ALL_LEADERS,
    // Helpers
    normalizeHandle,
    normalizeParty,
    sideForParty,
    acKey,
    nameKey,
};
