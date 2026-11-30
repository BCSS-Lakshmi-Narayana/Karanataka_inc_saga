/**
 * politicalEntities.js
 * ─────────────────────────────────────────────────────────────────────
 * Karnataka political entity graph — a DERIVED VIEW over `politicalData.js`, which
 * remains the single source of truth for who exists in the political universe.
 *
 * What this layer adds:
 *   • alignment        — 'ally' | 'opposition' | 'neutral'
 *   • scope            — 'state' | 'national'
 *   • priority         — ranking hint only; NEVER a stance decision
 *   • aliases          — transliterations, nicknames, handles, symbol names,
 *                        and hand-curated NATIVE-SCRIPT spellings
 *   • ALIAS_INDEX      — alias → primary entity (longest alias first)
 *   • ALIAS_CANDIDATES — alias → ALL entities claiming it (ambiguity-aware)
 *
 * IMPORTANT:
 *   This module resolves ENTITY IDENTITY. It does NOT decide political stance.
 *   Stance is decided downstream by services/stanceEngine.js from
 *   (target, target_tone, author) — never from priority or mention order.
 *
 * ⚠ ALIGNMENT IS STATE-SPECIFIC: INC (Congress) is the client and governs Karnataka;
 *   BJP and JD(S) (NDA partners) are the opposition, with AAP/BSP. The Chhattisgarh
 *   build this was cloned from had it the other way round.
 */

const {
    OUR_PARTY,
    ALLY_PARTIES,
    OPPOSITION_PARTIES,
    CABINET_MINISTERS,
    PRESIDING_OFFICERS,
    PARTY_ORG_LEADERS,
    NATIONAL_ALLY_LEADERS,
    NATIONAL_OPPOSITION_LEADERS,
    ALLY_MLAS,
    ALLY_MPS,
    OPPOSITION_LEADERS,
} = require('./politicalData');
const { STATE_NAME } = require('./deployment');

/* ─── priority ──────────────────────────────────────────────────────── */

/**
 * Priority is ONLY an entity-ranking hint, used to pick a `primary_target`
 * for display when several entities are mentioned.
 *
 * It must NEVER be used as:
 *   priority → target        (that is `sentiment_target`, extracted per-post)
 *   priority → stance        (that is stanceEngine)
 *   priority → client relevance
 */
const PRIORITY = {
    CHIEF_MINISTER: 100,
    DEPUTY_CM: 95,
    PARTY_CHIEF: 94,
    RULING_PARTY: 90,
    OPPOSITION_CHIEF: 88,
    OPPOSITION_PARTY: 86,
    CABINET_MINISTER: 80,
    ALLY_PARTY: 75,
    PRESIDING_OFFICER: 70,
    MP: 60,
    OPPOSITION_SENIOR: 58,
    MLA: 55,
    NATIONAL_LEADER: 50,
    NEUTRAL_INSTITUTION: 30,
};

/* ─── curated aliases ───────────────────────────────────────────────── */

/**
 * Hand-curated aliases keyed by the `id` used in politicalData.js.
 *
 * WHY THIS MATTERS MORE THAN ANYTHING ELSE IN THIS FILE:
 * The Stage 2 deterministic pre-scan reads the ORIGINAL post text.
 * Karnataka posts often name a leader only in Kannada script (Prajavani, Vijaya
 * Karnataka, TV9 Kannada) or by a nickname ("DKS", "HDK", "BSY", "Siddu"). Without that alias here, Stage 2 cannot see the leader,
 * and Stage 4 has no camp to attach a stance to — the post silently drops to
 * `general_politics`.
 *
 * Kannada spellings follow Kannada press usage and the Assembly member list. Also included:
 *   • MACHINE-TRANSLATION spellings — the pipeline pre-translates to English
 *     before the LLM extracts actors, and translators vary the spelling.
 *   • Legacy pipeline keys ('bsk', 'bsk_son') so stored `target_entity` values
 *     keep resolving to the primary/secondary client leaders.
 *
 * Very common given names/surnames ("shivakumar", "reddy", "patil", "gowda",
 * "singh", "suresh") and ordinary words ("kai" = hand, "dal") are deliberately
 * NOT aliases on their own: they would match unrelated people and text.
 */
const CURATED_ALIASES = {
    "dk-shivakumar": ["dk shivakumar", "d k shivakumar", "d.k. shivakumar", "dks", "dkshi", "dk shi", "dk shivkumar", "cm shivakumar", "cm dk shivakumar", "cm dks", "karnataka cm", "chief minister shivakumar", "shivakumar government", "shivakumar sarkara", "dks sarkara", "@dkshivakumar", "@cmofkarnataka", "#dkshivakumar", "bsk", "ಡಿ.ಕೆ. ಶಿವಕುಮಾರ್", "ಡಿ.ಕೆ.ಶಿವಕುಮಾರ್", "ಡಿಕೆ ಶಿವಕುಮಾರ್", "ಡಿ ಕೆ ಶಿವಕುಮಾರ್", "ಡಿಕೆಶಿ", "ಡಿಕೆಎಸ್", "ಸಿಎಂ ಡಿಕೆ ಶಿವಕುಮಾರ್", "ಸಿಎಂ ಡಿ.ಕೆ. ಶಿವಕುಮಾರ್", "ಮುಖ್ಯಮಂತ್ರಿ ಡಿ.ಕೆ. ಶಿವಕುಮಾರ್", "ಮುಖ್ಯಮಂತ್ರಿ ಡಿಕೆ ಶಿವಕುಮಾರ್", "ಸಿಎಂ ಶಿವಕುಮಾರ್", "ಮುಖ್ಯಮಂತ್ರಿ ಶಿವಕುಮಾರ್", "डीके शिवकुमार", "डी.के. शिवकुमार"],
    "g-parameshwara": ["g parameshwara", "dr g parameshwara", "g parameshwar", "dcm parameshwara", "deputy cm parameshwara", "@drparameshwara", "ಜಿ. ಪರಮೇಶ್ವರ್", "ಜಿ.ಪರಮೇಶ್ವರ್", "ಡಾ. ಜಿ. ಪರಮೇಶ್ವರ", "ಡಾ.ಜಿ.ಪರಮೇಶ್ವರ", "ಪರಮೇಶ್ವರ್", "ಡಿಸಿಎಂ ಪರಮೇಶ್ವರ್", "ಉಪಮುಖ್ಯಮಂತ್ರಿ ಪರಮೇಶ್ವರ್", "ಉಪ ಮುಖ್ಯಮಂತ್ರಿ ಡಾ. ಜಿ. ಪರಮೇಶ್ವರ"],
    "siddaramaiah": ["siddaramaiah", "siddaramayya", "siddaramaih", "former cm siddaramaiah", "@siddaramaiah", "bsk_son", "ಸಿದ್ದರಾಮಯ್ಯ", "ಮಾಜಿ ಸಿಎಂ ಸಿದ್ದರಾಮಯ್ಯ", "ಮಾಜಿ ಮುಖ್ಯಮಂತ್ರಿ ಸಿದ್ದರಾಮಯ್ಯ", "ಸಿದ್ದು", "सिद्धारमैया"],
    "kh-muniyappa": ["ಕೆ.ಎಚ್. ಮುನಿಯಪ್ಪ", "ಕೆಎಚ್ ಮುನಿಯಪ್ಪ", "ಮುನಿಯಪ್ಪ"],
    "kj-george": ["ಕೆ.ಜೆ. ಜಾರ್ಜ್", "ಕೆಜೆ ಜಾರ್ಜ್", "ಸಚಿವ ಜಾರ್ಜ್"],
    "mb-patil": ["ಎಂ.ಬಿ. ಪಾಟೀಲ್", "ಎಂಬಿ ಪಾಟೀಲ್", "ಸಚಿವ ಎಂ.ಬಿ. ಪಾಟೀಲ್"],
    "satish-jarkiholi": ["satish jarkiholi", "ಸತೀಶ್ ಜಾರಕಿಹೊಳಿ", "ಸಚಿವ ಸತೀಶ್ ಜಾರಕಿಹೊಳಿ"],
    "krishna-byre-gowda": ["krishna byre gowda", "krishna byregowda", "ಕೃಷ್ಣ ಬೈರೇಗೌಡ", "ಸಚಿವ ಕೃಷ್ಣ ಬೈರೇಗೌಡ"],
    "priyank-kharge": ["priyank kharge", "@priyankkharge", "ಪ್ರಿಯಾಂಕ್ ಖರ್ಗೆ", "ಸಚಿವ ಪ್ರಿಯಾಂಕ್ ಖರ್ಗೆ", "ಗೃಹ ಸಚಿವ ಪ್ರಿಯಾಂಕ್ ಖರ್ಗೆ"],
    "ut-khader": ["ut khader", "u t khader", "ಯು.ಟಿ. ಖಾದರ್", "ಯುಟಿ ಖಾದರ್", "ಖಾದರ್"],
    "eshwar-khandre": ["eshwar khandre", "eshwara khandre", "ಈಶ್ವರ ಖಂಡ್ರೆ", "ಈಶ್ವರ್ ಖಂಡ್ರೆ"],
    "yathindra-siddaramaiah": ["yathindra siddaramaiah", "dr yathindra", "ಯತೀಂದ್ರ ಸಿದ್ದರಾಮಯ್ಯ", "ಡಾ. ಯತೀಂದ್ರ", "ಯತೀಂದ್ರ"],
    "byrathi-suresh": ["byrathi suresh", "ಬೈರತಿ ಸುರೇಶ್"],
    "sharan-prakash-patil": ["sharan prakash patil", "sharanprakash patil", "ಶರಣಪ್ರಕಾಶ್ ಪಾಟೀಲ್", "ಶರಣ ಪ್ರಕಾಶ್ ಪಾಟೀಲ್"],
    "ramalinga-reddy": ["ramalinga reddy", "ರಾಮಲಿಂಗಾ ರೆಡ್ಡಿ", "ರಾಮಲಿಂಗಾರೆಡ್ಡಿ"],
    "zameer-ahmed-khan": ["zameer ahmed khan", "zameer ahmed", "ಜಮೀರ್ ಅಹ್ಮದ್ ಖಾನ್", "ಜಮೀರ್ ಅಹಮದ್ ಖಾನ್", "ಜಮೀರ್ ಅಹ್ಮದ್"],
    "santosh-lad": ["santosh lad", "ಸಂತೋಷ್ ಲಾಡ್"],
    "rizwan-arshad": ["rizwan arshad", "ರಿಜ್ವಾನ್ ಅರ್ಷದ್"],
    "madhu-bangarappa": ["madhu bangarappa", "ಮಧು ಬಂಗಾರಪ್ಪ"],
    "ss-mallikarjun": ["ss mallikarjun", "ಎಸ್.ಎಸ್. ಮಲ್ಲಿಕಾರ್ಜುನ್", "ಎಸ್ಎಸ್ ಮಲ್ಲಿಕಾರ್ಜುನ್"],
    "ks-basavanthappa": ["ks basavanthappa", "ಕೆ.ಎಸ್. ಬಸವಂತಪ್ಪ", "ಬಸವಂತಪ್ಪ"],
    "laxman-savadi": ["laxman savadi", "lakshman savadi", "ಲಕ್ಷ್ಮಣ ಸವದಿ"],
    "vijayanand-kashappanavar": ["vijayanand kashappanavar", "kashappanavar", "ವಿಜಯಾನಂದ ಕಾಶಪ್ಪನವರ್", "ಕಾಶಪ್ಪನವರ್"],
    "basavaraj-rayareddy": ["basavaraj rayareddy", "rayareddy", "ಬಸವರಾಜ ರಾಯರೆಡ್ಡಿ", "ರಾಯರೆಡ್ಡಿ"],
    "hc-balakrishna": ["hc balakrishna", "ಎಚ್.ಸಿ. ಬಾಲಕೃಷ್ಣ", "ಎಚ್‌ಸಿ ಬಾಲಕೃಷ್ಣ"],
    "km-shivalinge-gowda": ["shivalinge gowda", "km shivalinge gowda", "ಕೆ.ಎಂ. ಶಿವಲಿಂಗೇಗೌಡ", "ಶಿವಲಿಂಗೇಗೌಡ"],
    "n-chaluvarayaswamy": ["chaluvarayaswamy", "chaluvaraya swamy", "ಎನ್. ಚಲುವರಾಯಸ್ವಾಮಿ", "ಚಲುವರಾಯಸ್ವಾಮಿ"],
    "ajay-singh": ["dr ajay singh", "ajay dharam singh", "ಡಾ. ಅಜಯ್ ಸಿಂಗ್", "ಅಜಯ್ ಸಿಂಗ್"],
    "pm-narendraswamy": ["narendraswamy", "pm narendraswamy", "ಪಿ.ಎಂ. ನರೇಂದ್ರಸ್ವಾಮಿ", "ನರೇಂದ್ರಸ್ವಾಮಿ"],
    "shivaraj-tangadagi": ["shivaraj tangadagi", "tangadagi", "ಶಿವರಾಜ ತಂಗಡಗಿ", "ಶಿವರಾಜ್ ತಂಗಡಗಿ", "ತಂಗಡಗಿ"],
    "rudrappa-lamani": ["rudrappa lamani", "ರುದ್ರಪ್ಪ ಲಮಾಣಿ"],
    "t-raghumurthy": ["t raghumurthy", "ಟಿ. ರಘುಮೂರ್ತಿ", "ರಘುಮೂರ್ತಿ"],
    "c-puttarangashetty": ["puttarangashetty", "ಸಿ. ಪುಟ್ಟರಂಗಶೆಟ್ಟಿ", "ಪುಟ್ಟರಂಗಶೆಟ್ಟಿ"],
    "gurupadagouda-patil": ["speaker gurupadagouda patil", "ಸ್ಪೀಕರ್ ಗುರುಪಾದಗೌಡ ಪಾಟೀಲ್", "ಗುರುಪಾದಗೌಡ ಪಾಟೀಲ್"],
    "mankala-vaidya": ["mankala vaidya", "ಮಂಕಾಳ ವೈದ್ಯ"],
    "saleem-ahmed": ["ಸಲೀಂ ಅಹ್ಮದ್"],
    "kpcc-president": ["bk hariprasad", "b k hariprasad", "kpcc president hariprasad", "@hariprasadbk2", "ಬಿ.ಕೆ. ಹರಿಪ್ರಸಾದ್", "ಬಿಕೆ ಹರಿಪ್ರಸಾದ್", "ಕೆಪಿಸಿಸಿ ಅಧ್ಯಕ್ಷ ಹರಿಪ್ರಸಾದ್", "ಹರಿಪ್ರಸಾದ್"],
    "dk-suresh": ["dk suresh", "d k suresh", "ಡಿ.ಕೆ. ಸುರೇಶ್", "ಡಿಕೆ ಸುರೇಶ್"],
    "randeep-surjewala": ["surjewala", "randeep surjewala", "@rssurjewala", "ರಣದೀಪ್ ಸುರ್ಜೇವಾಲಾ", "ಸುರ್ಜೇವಾಲಾ"],
    "mallikarjun-kharge": ["mallikarjun kharge", "aicc president kharge", "@kharge", "ಮಲ್ಲಿಕಾರ್ಜುನ ಖರ್ಗೆ", "ಎಐಸಿಸಿ ಅಧ್ಯಕ್ಷ ಖರ್ಗೆ", "मल्लिकार्जुन खड़गे", "खड़गे"],
    "rahul-gandhi": ["rahul gandhi", "ರಾಹುಲ್ ಗಾಂಧಿ", "राहुल गांधी"],
    "priyanka-gandhi": ["priyanka gandhi", "ಪ್ರಿಯಾಂಕಾ ಗಾಂಧಿ"],
    "kc-venugopal": ["kc venugopal", "ಕೆ.ಸಿ. ವೇಣುಗೋಪಾಲ್"],
    "r-ashoka": ["r ashoka", "r. ashoka", "r ashok", "lop ashoka", "opposition leader ashoka", "ಆರ್. ಅಶೋಕ್", "ಆರ್.ಅಶೋಕ್", "ಆರ್ ಅಶೋಕ", "ವಿಪಕ್ಷ ನಾಯಕ ಆರ್. ಅಶೋಕ್", "ವಿರೋಧ ಪಕ್ಷದ ನಾಯಕ ಆರ್. ಅಶೋಕ್", "ಪ್ರತಿಪಕ್ಷ ನಾಯಕ ಅಶೋಕ್"],
    "by-vijayendra": ["by vijayendra", "b y vijayendra", "vijayendra", "ಬಿ.ವೈ. ವಿಜಯೇಂದ್ರ", "ಬಿವೈ ವಿಜಯೇಂದ್ರ", "ವಿಜಯೇಂದ್ರ"],
    "bs-yediyurappa": ["yediyurappa", "yeddyurappa", "bs yediyurappa", "bsy", "ಬಿ.ಎಸ್. ಯಡಿಯೂರಪ್ಪ", "ಬಿಎಸ್ ಯಡಿಯೂರಪ್ಪ", "ಯಡಿಯೂರಪ್ಪ", "ಬಿಎಸ್‌ವೈ"],
    "chalavadi-narayanaswamy": ["chalavadi narayanaswamy", "ಛಲವಾದಿ ನಾರಾಯಣಸ್ವಾಮಿ"],
    "cn-ashwath-narayan": ["ashwath narayan", "ashwathnarayan", "ಅಶ್ವತ್ಥ ನಾರಾಯಣ", "ಡಾ. ಸಿ.ಎನ್. ಅಶ್ವತ್ಥನಾರಾಯಣ"],
    "ct-ravi": ["ct ravi", "c t ravi", "ಸಿ.ಟಿ. ರವಿ", "ಸಿಟಿ ರವಿ"],
    "hd-kumaraswamy": ["hd kumaraswamy", "h d kumaraswamy", "hdk", "kumaraswamy", "kumaranna", "ಎಚ್.ಡಿ. ಕುಮಾರಸ್ವಾಮಿ", "ಎಚ್‌.ಡಿ. ಕುಮಾರಸ್ವಾಮಿ", "ಹೆಚ್.ಡಿ. ಕುಮಾರಸ್ವಾಮಿ", "ಎಚ್‌ಡಿಕೆ", "ಹೆಚ್‌ಡಿಕೆ", "ಕುಮಾರಸ್ವಾಮಿ", "ಕೇಂದ್ರ ಸಚಿವ ಕುಮಾರಸ್ವಾಮಿ"],
    "hd-deve-gowda": ["deve gowda", "devegowda", "hd deve gowda", "ಎಚ್.ಡಿ. ದೇವೇಗೌಡ", "ಹೆಚ್.ಡಿ. ದೇವೇಗೌಡ", "ದೇವೇಗೌಡ", "ಮಾಜಿ ಪ್ರಧಾನಿ ದೇವೇಗೌಡ"],
    "nikhil-kumaraswamy": ["nikhil kumaraswamy", "ನಿಖಿಲ್ ಕುಮಾರಸ್ವಾಮಿ"],
    "narendra-modi": ["ನರೇಂದ್ರ ಮೋದಿ", "ಮೋದಿ", "ಪ್ರಧಾನಿ ಮೋದಿ", "नरेंद्र मोदी", "मोदी"],
    "amit-shah": ["ಅಮಿತ್ ಶಾ", "अमित शाह"],
    "nitin-nabin": ["ನಿತಿನ್ ನಬಿನ್"],
    "bl-santhosh": ["ಬಿ.ಎಲ್. ಸಂತೋಷ್", "ಬಿಎಲ್ ಸಂತೋಷ್"],
    "nirmala-sitharaman": ["ನಿರ್ಮಲಾ ಸೀತಾರಾಮನ್"],
    "arvind-kejriwal": ["ಅರವಿಂದ ಕೇಜ್ರಿವಾಲ್"],
    "mp-haveri": ["basavaraj bommai", "bommai", "ಬಸವರಾಜ ಬೊಮ್ಮಾಯಿ", "ಬೊಮ್ಮಾಯಿ"],
    "mp-dharwad": ["pralhad joshi", "ಪ್ರಹ್ಲಾದ್ ಜೋಶಿ"],
    "mp-bangalore-north": ["shobha karandlaje", "ಶೋಭಾ ಕರಂದ್ಲಾಜೆ"],
    "mp-bangalore-south": ["tejasvi surya", "tejaswi surya", "ತೇಜಸ್ವಿ ಸೂರ್ಯ"],
    "mp-shimoga": ["by raghavendra", "ಬಿ.ವೈ. ರಾಘವೇಂದ್ರ"],
    "mp-belgaum": ["jagadish shettar", "ಜಗದೀಶ್ ಶೆಟ್ಟರ್"],
    "mp-mysore": ["yaduveer wadiyar", "ಯದುವೀರ್ ಒಡೆಯರ್", "ಯದುವೀರ್"],
    "mp-tumkur": ["v somanna", "ವಿ. ಸೋಮಣ್ಣ"],
    "mp-chikkballapur": ["dr k sudhakar", "ಡಾ. ಕೆ. ಸುಧಾಕರ್"],
    "mp-bangalore-rural": ["dr cn manjunath", "ಡಾ. ಸಿ.ಎನ್. ಮಂಜುನಾಥ್"],
    "mp-chikkodi": ["priyanka jarkiholi", "ಪ್ರಿಯಾಂಕಾ ಜಾರಕಿಹೊಳಿ"],
    "mp-gulbarga": ["radhakrishna doddamani", "ರಾಧಾಕೃಷ್ಣ ದೊಡ್ಡಮನಿ"],
    "mp-bidar": ["sagar khandre", "ಸಾಗರ್ ಖಂಡ್ರೆ"],
    "mp-davanagere": ["prabha mallikarjun", "ಪ್ರಭಾ ಮಲ್ಲಿಕಾರ್ಜುನ್"],
    "mp-hassan": ["shreyas patel", "ಶ್ರೇಯಸ್ ಪಟೇಲ್"],
    "mp-chamarajanagar": ["sunil bose", "ಸುನೀಲ್ ಬೋಸ್"],
    "mp-kolar": ["mallesh babu", "ಮಲ್ಲೇಶ್ ಬಾಬು"],
};

/**
 * Party-level aliases, keyed by the party id in politicalData.js.
 * Symbol names ("lotus party", "broom") are how ordinary posts often refer to a
 * party without naming it.
 */
const PARTY_ALIASES = {
    inc: ["congress", "indian national congress", "karnataka congress", "congress karnataka", "inc karnataka", "kpcc", "karnataka pradesh congress", "congress government", "congress sarkara", "congress govt", "hand symbol party", "@inckarnataka", "@incindia", "#congress", "#karnatakacongress", "ಕಾಂಗ್ರೆಸ್", "ಕಾಂಗ್ರೆಸ್ ಪಕ್ಷ", "ಕಾಂಗ್ರೆಸ್ ಸರ್ಕಾರ", "ಕೆಪಿಸಿಸಿ", "ಕರ್ನಾಟಕ ಕಾಂಗ್ರೆಸ್", "ಕೈ ಪಕ್ಷ", "ಕೈ ಸರ್ಕಾರ", "कांग्रेस"],
    skp: ["sarvodaya karnataka paksha", "sarvodaya karnataka party", "ಸರ್ವೋದಯ ಕರ್ನಾಟಕ ಪಕ್ಷ"],
    bjp: ["bjp", "bjp karnataka", "karnataka bjp", "bharatiya janata party", "bharatiya janta party", "lotus party", "saffron party", "@bjp4karnataka", "@bjp4india", "#bjp", "#bjpkarnataka", "ಬಿಜೆಪಿ", "ಭಾಜಪ", "ಭಾರತೀಯ ಜನತಾ ಪಕ್ಷ", "ಕರ್ನಾಟಕ ಬಿಜೆಪಿ", "ಕಮಲ ಪಕ್ಷ", "भाजपा", "बीजेपी"],
    jds: ["jd(s)", "jds", "janata dal (secular)", "janata dal secular", "janatha dal secular", "@janatadal_s", "#jds", "ಜೆಡಿಎಸ್", "ಜೆಡಿ(ಎಸ್)", "ಜಾತ್ಯತೀತ ಜನತಾದಳ", "ಜನತಾದಳ (ಜಾತ್ಯತೀತ)", "ದಳ ಪಕ್ಷ", "ತೆನೆ ಹೊತ್ತ ಮಹಿಳೆ"],
    aap: ["aap", "aap karnataka", "aam aadmi party", "broom party", "@aamaadmiparty", "ಆಮ್ ಆದ್ಮಿ ಪಕ್ಷ", "ಎಎಪಿ"],
    bsp: ["bsp", "bahujan samaj party", "elephant party", "ಬಹುಜನ ಸಮಾಜ ಪಕ್ಷ", "ಬಿಎಸ್‌ಪಿ"],
};

/**
 * Institutions that must resolve to a NAME but must never be scored as a
 * political camp. Complaints about the police are civic grievances, not
 * attacks on the opposition.
 */
const NEUTRAL_ENTITIES = {
    ka_police: {
        canonical: 'Karnataka Police',
        type: 'institution',
        alignment: 'neutral',
        scope: 'state',
        priority: PRIORITY.NEUTRAL_INSTITUTION,
        aliases: ['karnataka police', 'karnataka state police', 'bengaluru police', 'bengaluru city police', 'bangalore police', '@dgpkarnataka', '@blrcitypolice', 'namma 112', 'ಕರ್ನಾಟಕ ಪೊಲೀಸ್', 'ಬೆಂಗಳೂರು ಪೊಲೀಸ್', 'ಪೊಲೀಸ್ ಇಲಾಖೆ'],
    },
    election_commission: {
        canonical: 'Election Commission',
        type: 'institution',
        alignment: 'neutral',
        scope: 'national',
        priority: PRIORITY.NEUTRAL_INSTITUTION,
        aliases: [
            'election commission', 'eci', 'ceo karnataka', 'chief electoral officer karnataka',
            'state election commission', 'ಚುನಾವಣಾ ಆಯೋಗ', 'ರಾಜ್ಯ ಚುನಾವಣಾ ಆಯೋಗ',
        ],
    },
    ka_high_court: {
        canonical: 'High Court of Karnataka',
        type: 'institution',
        alignment: 'neutral',
        scope: 'state',
        priority: PRIORITY.NEUTRAL_INSTITUTION,
        aliases: [
            'karnataka high court', 'high court of karnataka', 'karnataka hc',
            'ಹೈಕೋರ್ಟ್', 'ಕರ್ನಾಟಕ ಹೈಕೋರ್ಟ್', 'ಉಚ್ಚ ನ್ಯಾಯಾಲಯ',
        ],
    },
    ka_governor: {
        canonical: 'Governor of Karnataka',
        type: 'institution',
        alignment: 'neutral',
        scope: 'state',
        priority: PRIORITY.NEUTRAL_INSTITUTION,
        // Thaawarchand Gehlot, in office since 11 Jul 2021. The Governor's sanctions
        // against the government are reported as institutional acts, not a camp.
        aliases: ['governor of karnataka', 'karnataka governor', 'raj bhavan bengaluru', 'lok bhavan bengaluru', 'thaawarchand gehlot', 'thawarchand gehlot', 'ರಾಜ್ಯಪಾಲ', 'ರಾಜ್ಯಪಾಲರು', 'ಥಾವರ್‌ಚಂದ್ ಗೆಹ್ಲೋಟ್', 'ರಾಜಭವನ'],
    },
    ka_lokayukta: {
        canonical: 'Karnataka Lokayukta',
        type: 'institution',
        alignment: 'neutral',
        scope: 'state',
        priority: PRIORITY.NEUTRAL_INSTITUTION,
        aliases: ['karnataka lokayukta', 'lokayukta', 'ಲೋಕಾಯುಕ್ತ', 'ಲೋಕಾಯುಕ್ತ ಪೊಲೀಸ್'],
    },
    // State recruitment bodies: complaints about exams are civic grievances,
    // not attacks by or on a political camp.
    ka_psc: {
        canonical: 'Karnataka Public Service Commission',
        type: 'institution',
        alignment: 'neutral',
        scope: 'state',
        priority: PRIORITY.NEUTRAL_INSTITUTION,
        aliases: ['kpsc', 'karnataka public service commission', 'ಕರ್ನಾಟಕ ಲೋಕಸೇವಾ ಆಯೋಗ', 'ಕೆಪಿಎಸ್‌ಸಿ'],
    },
    // Farmer, labour, student and civil-rights groups that campaign against the
    // government. Named so their posts and coverage are recognised as Karnataka
    // content; NOT a political camp — stance comes from what is said about the
    // government (praising farmers is not an attack on the client).
    ka_krrs: {
        canonical: 'Karnataka Rajya Raitha Sangha', type: 'organisation', alignment: 'neutral', scope: 'state', priority: PRIORITY.NEUTRAL_INSTITUTION,
        aliases: ['karnataka rajya raitha sangha', 'raitha sangha', 'raita sangha', 'krrs', 'ಕರ್ನಾಟಕ ರಾಜ್ಯ ರೈತ ಸಂಘ', 'ರೈತ ಸಂಘ'],
    },
    ka_hasiru_sene: {
        canonical: 'Hasiru Sene', type: 'organisation', alignment: 'neutral', scope: 'state', priority: PRIORITY.NEUTRAL_INSTITUTION,
        aliases: ['hasiru sene', 'ಹಸಿರು ಸೇನೆ'],
    },
    ka_sugarcane_growers: {
        canonical: 'Sugarcane Growers Coordination Committee', type: 'organisation', alignment: 'neutral', scope: 'state', priority: PRIORITY.NEUTRAL_INSTITUTION,
        aliases: ['sugarcane growers coordination committee', 'sugarcane growers association', 'ಕಬ್ಬು ಬೆಳೆಗಾರರ ಸಂಘ', 'ಕಬ್ಬು ಬೆಳೆಗಾರರ ಸಮನ್ವಯ ಸಮಿತಿ'],
    },
    ka_aiutuc: {
        canonical: 'AIUTUC Karnataka', type: 'organisation', alignment: 'neutral', scope: 'state', priority: PRIORITY.NEUTRAL_INSTITUTION,
        aliases: ['aiutuc', 'all india united trade union centre'],
    },
    ka_asha_union: {
        canonical: 'ASHA Workers Union Karnataka', type: 'organisation', alignment: 'neutral', scope: 'state', priority: PRIORITY.NEUTRAL_INSTITUTION,
        aliases: ['asha workers union', 'asha workers association', 'ಆಶಾ ಕಾರ್ಯಕರ್ತೆಯರ ಸಂಘ', 'ಆಶಾ ಕಾರ್ಯಕರ್ತೆಯರ ಸಂಘಟನೆ'],
    },
    ka_aisa: {
        canonical: 'All India Students Association (Karnataka)', type: 'organisation', alignment: 'neutral', scope: 'state', priority: PRIORITY.NEUTRAL_INSTITUTION,
        aliases: ['all india students association', 'aisa karnataka', '@aisakarnataka'],
    },
    ka_right_to_protest: {
        canonical: 'Campaign for the Right to Protest, Bengaluru', type: 'organisation', alignment: 'neutral', scope: 'state', priority: PRIORITY.NEUTRAL_INSTITUTION,
        aliases: ['campaign for the right to protest', 'right to protest bengaluru'],
    },
    ka_vomos: {
        canonical: 'Voice of Minorities and the Oppressed Sections of Karnataka', type: 'organisation', alignment: 'neutral', scope: 'state', priority: PRIORITY.NEUTRAL_INSTITUTION,
        aliases: ['voice of minorities and the oppressed', 'voice of minorities and oppressed sections'],
    },
    ka_kitu: {
        canonical: 'Karnataka State IT/ITeS Employees Union (KITU)', type: 'organisation', alignment: 'neutral', scope: 'state', priority: PRIORITY.NEUTRAL_INSTITUTION,
        aliases: ['karnataka state it/ites employees union', 'it/ites employees union', 'ites employees union', 'kitu karnataka'],
    },
    ka_kea: {
        canonical: 'Karnataka Examinations Authority',
        type: 'institution',
        alignment: 'neutral',
        scope: 'state',
        priority: PRIORITY.NEUTRAL_INSTITUTION,
        aliases: ['karnataka examinations authority', 'karnataka examination authority', 'ಕರ್ನಾಟಕ ಪರೀಕ್ಷಾ ಪ್ರಾಧಿಕಾರ'],
    },
};

/**
 * The STATE GOVERNMENT as an entity — the client's government. Departments,
 * the public-relations directorate and the government's own slogan all mean
 * "the government" in a post; without this they matched nothing, so a post
 * crediting or blaming "the government" of a department had no target.
 * Party 'bjp' so the own-party rules treat it as the ruling camp.
 */
const STATE_GOVERNMENT_ENTITY = {
    canonical: `Government of ${STATE_NAME}`,
    type: 'government',
    party: 'inc',
    alignment: 'ally',
    scope: 'state',
    priority: PRIORITY.RULING_PARTY,
    aliases: [
        'government of karnataka', 'karnataka government', 'govt of karnataka', 'karnataka govt',
        'karnataka state government', 'karnataka sarkara', 'karnataka sarkar', 'state govt karnataka',
        '@dipr_karnataka', 'dipr karnataka',
        'ಕರ್ನಾಟಕ ಸರ್ಕಾರ', 'ರಾಜ್ಯ ಸರ್ಕಾರ', 'ವಾರ್ತಾ ಮತ್ತು ಸಾರ್ವಜನಿಕ ಸಂಪರ್ಕ ಇಲಾಖೆ',
    ],
};

/**
 * The UNION (Central) government — BJP-led, so OPPOSITION in this deployment.
 * Congress's most common attack line in Karnataka is against "the Centre"
 * (drought / NDRF funds, tax devolution, delimitation, Mekedatu). Without this
 * entity, "CM warns the Centre over drought relief" resolved to no camp or to
 * the state government and was scored AGAINST the client.
 * Aliases are deliberately specific — bare "centre" also means a place.
 */
const UNION_GOVERNMENT_ENTITY = {
    canonical: 'Union Government (Centre)',
    type: 'government',
    party: 'bjp',
    alignment: 'opposition',
    scope: 'national',
    priority: PRIORITY.OPPOSITION_PARTY,
    aliases: [
        'union government', 'union govt', 'central government', 'central govt', 'centre government', 'centre govt',
        'the centre', "centre's", 'modi government', 'modi govt', 'modi sarkar', 'nda government', 'government of india',
        'ಕೇಂದ್ರ ಸರ್ಕಾರ', 'ಕೇಂದ್ರ ಸರ್ಕಾರದ', 'ಕೇಂದ್ರದ ಬಿಜೆಪಿ ಸರ್ಕಾರ', 'ಮೋದಿ ಸರ್ಕಾರ', 'केंद्र सरकार', 'मोदी सरकार',
    ],
};

/* ─── helpers ───────────────────────────────────────────────────────── */

const clean = (v) => String(v || '').trim();

/** Aliases contributed automatically by a politicalData.js roster entry. */
const deriveRosterAliases = (leader) => {
    const out = [
        clean(leader.name),
        clean(leader.shortName),
        ...(leader.aliases || []).map(clean),
    ];

    for (const handle of leader.handles || []) {
        const bare = clean(handle).replace(/^@/, '');
        if (!bare) continue;
        out.push(`@${bare}`);
        out.push(bare.toLowerCase());
    }

    return out.filter(Boolean);
};

const buildLeaderEntity = (leader, { alignment, priority, scope = leader.scope || 'state' }) => ({
    canonical: leader.name,
    type: 'person',
    party: (leader.party || '').toLowerCase() || null,
    role: leader.role || null,
    constituency: leader.constituency || null,
    district: leader.district || null,
    scope,
    alignment,
    priority,
    derived: !!leader.derived,
    aliases: [
        ...new Set([
            ...deriveRosterAliases(leader),
            ...(CURATED_ALIASES[leader.id] || []),
        ]),
    ],
});

const ministerPriority = (leader) => {
    const role = (leader.role || '').toLowerCase();
    if (role.includes('chief minister') && !role.includes('deputy')) return PRIORITY.CHIEF_MINISTER;
    if (role.includes('deputy chief minister')) return PRIORITY.DEPUTY_CM;
    return PRIORITY.CABINET_MINISTER;
};

const oppositionPriority = (leader) => {
    const role = (leader.role || '').toLowerCase();
    if (role.includes('leader of opposition') || (role.includes('president') && !role.includes('working'))) {
        return PRIORITY.OPPOSITION_CHIEF;
    }
    if (role === 'mp' || role.startsWith('mp,')) return PRIORITY.MP;
    if (role === 'mla') return PRIORITY.MLA;
    return PRIORITY.OPPOSITION_SENIOR;
};

/* ─── build the entity graph ────────────────────────────────────────── */

const POLITICAL_ENTITIES = {};

const addLeaders = (leaders, opts) => {
    for (const leader of leaders) {
        if (POLITICAL_ENTITIES[leader.id]) continue;
        POLITICAL_ENTITIES[leader.id] = buildLeaderEntity(leader, {
            alignment: opts.alignment,
            priority: typeof opts.priority === 'function' ? opts.priority(leader) : opts.priority,
            ...(opts.scope ? { scope: opts.scope } : {}),
        });
    }
};

addLeaders(CABINET_MINISTERS, { alignment: 'ally', priority: ministerPriority });
addLeaders(PARTY_ORG_LEADERS, {
    alignment: 'ally',
    priority: (l) => (/kpcc|pradesh congress|former chief minister/i.test(l.role || '') ? PRIORITY.PARTY_CHIEF : PRIORITY.OPPOSITION_SENIOR),
});
addLeaders(PRESIDING_OFFICERS, { alignment: 'ally', priority: PRIORITY.PRESIDING_OFFICER });
addLeaders(NATIONAL_ALLY_LEADERS, { alignment: 'ally', priority: PRIORITY.NATIONAL_LEADER, scope: 'national' });
addLeaders([...ALLY_MLAS, ...ALLY_MPS], {
    alignment: 'ally',
    priority: (l) => (/^mp/i.test(l.role || '') ? PRIORITY.MP : PRIORITY.MLA),
});
addLeaders(OPPOSITION_LEADERS.filter((l) => l.scope !== 'national'), { alignment: 'opposition', priority: oppositionPriority });
addLeaders(NATIONAL_OPPOSITION_LEADERS, { alignment: 'opposition', priority: PRIORITY.NATIONAL_LEADER, scope: 'national' });

/* ── parties ── */

const buildPartyEntity = (party, alignment, priority) => ({
    canonical: party.full_name || party.name,
    type: 'party',
    party: party.id,
    role: null,
    constituency: null,
    district: null,
    scope: 'state',
    alignment,
    priority,
    derived: false,
    aliases: [
        ...new Set([
            clean(party.name),
            clean(party.full_name),
            ...(party.aliases || []).map(clean),
            ...(PARTY_ALIASES[party.id] || []),
            // The party's own accounts (politicalData merges the verified registry).
            ...(party.handles || []).flatMap((h) => {
                const bare = clean(h).replace(/^@/, '');
                return bare ? [`@${bare}`, bare] : [];
            }),
        ].filter(Boolean)),
    ],
});

POLITICAL_ENTITIES[OUR_PARTY.id] = buildPartyEntity(OUR_PARTY, 'ally', PRIORITY.RULING_PARTY);

for (const party of ALLY_PARTIES) {
    POLITICAL_ENTITIES[party.id] = buildPartyEntity(party, 'ally', PRIORITY.ALLY_PARTY);
}

for (const party of OPPOSITION_PARTIES) {
    POLITICAL_ENTITIES[party.id] = buildPartyEntity(
        party,
        'opposition',
        (party.id === 'bjp' || party.id === 'jds') ? PRIORITY.OPPOSITION_PARTY : PRIORITY.OPPOSITION_SENIOR,
    );
}

/* ── neutral institutions ── */

for (const [key, ent] of Object.entries(NEUTRAL_ENTITIES)) {
    POLITICAL_ENTITIES[key] = { ...ent, derived: false };
}

/* ── the state government ── */
POLITICAL_ENTITIES.state_government = { ...STATE_GOVERNMENT_ENTITY, role: null, constituency: null, district: null, derived: false };
POLITICAL_ENTITIES.union_government = { ...UNION_GOVERNMENT_ENTITY, role: null, constituency: null, district: null, derived: false };

/* ── government schemes and flagship projects ───────────────────────
 *
 * WHY THESE ARE ENTITIES
 * A post can be squarely about this government without naming a single person
 * ("Gruha Lakshmi money still not credited for three months"). Without these
 * entries Stage 2 finds ZERO entities, the stance engine has no camp to attach
 * anything to, and the post scores `unrelated` — invisible to every dashboard.
 *
 * ALIGNMENT IS `ally` BUT PRIORITY IS DELIBERATELY LOW (55).
 * A scheme belongs to the government that runs it, so criticism of the scheme
 * is criticism of the client. But a scheme must never outrank a named leader
 * when deciding `primary_target`.
 *
 * ONLY SCHEMES THIS GOVERNMENT OWNS belong here. Contested ISSUES (Mekedatu,
 * Mahadayi, caste census, tunnel road, MUDA) are not schemes: filing them under
 * `ally` would score every protest about them as an attack on the protesters'
 * own side. They are handled by the civic/topic lexicons instead.
 */
const GOVERNMENT_SCHEMES = {
    // The five guarantees — the Congress government's flagship promise (2023).
    'scheme-guarantees': {
        canonical: 'Five Guarantee Schemes',
        aliases: ['five guarantees', '5 guarantees', 'pancha guarantee', 'guarantee schemes', 'guarantee yojane', 'congress guarantees', '#congressguarantees', '#karnatakaguarantees', 'ಗ್ಯಾರಂಟಿ ಯೋಜನೆ', 'ಗ್ಯಾರಂಟಿ ಯೋಜನೆಗಳು', 'ಪಂಚ ಗ್ಯಾರಂಟಿ', 'ಐದು ಗ್ಯಾರಂಟಿ', 'ಗ್ಯಾರಂಟಿಗಳು'],
    },
    'scheme-shakti': {
        canonical: 'Shakti Scheme (free bus travel for women)',
        aliases: ['shakti scheme', 'shakti yojane', 'shakti yojana', 'free bus for women', 'free bus travel for women', '#shaktischeme', 'ಶಕ್ತಿ ಯೋಜನೆ', 'ಉಚಿತ ಬಸ್ ಪ್ರಯಾಣ'],
    },
    'scheme-gruha-jyothi': {
        canonical: 'Gruha Jyothi (free electricity up to 200 units)',
        aliases: ['gruha jyothi', 'gruhajyothi', 'griha jyoti', 'gruha jyoti', '200 units free electricity', '#gruhajyothi', 'ಗೃಹ ಜ್ಯೋತಿ', 'ಗೃಹಜ್ಯೋತಿ'],
    },
    'scheme-gruha-lakshmi': {
        canonical: 'Gruha Lakshmi (₹2,000/month to women heads of family)',
        aliases: ['gruha lakshmi', 'gruhalakshmi', 'griha lakshmi', 'gruha laxmi', '#gruhalakshmi', 'ಗೃಹ ಲಕ್ಷ್ಮಿ', 'ಗೃಹಲಕ್ಷ್ಮಿ'],
    },
    'scheme-anna-bhagya': {
        canonical: 'Anna Bhagya (free rice)',
        aliases: ['anna bhagya', 'annabhagya', '#annabhagya', 'ಅನ್ನ ಭಾಗ್ಯ', 'ಅನ್ನಭಾಗ್ಯ'],
    },
    'scheme-yuva-nidhi': {
        canonical: 'Yuva Nidhi (unemployment allowance)',
        aliases: ['yuva nidhi', 'yuvanidhi', '#yuvanidhi', 'ಯುವ ನಿಧಿ', 'ಯುವನಿಧಿ'],
    },
    'scheme-indira-canteen': {
        canonical: 'Indira Canteen',
        aliases: ['indira canteen', 'indira canteens', 'ಇಂದಿರಾ ಕ್ಯಾಂಟೀನ್'],
    },
    'scheme-greater-bengaluru': {
        canonical: 'Greater Bengaluru Authority',
        aliases: ['greater bengaluru authority', 'greater bengaluru governance', 'ಗ್ರೇಟರ್ ಬೆಂಗಳೂರು ಪ್ರಾಧಿಕಾರ', 'ಗ್ರೇಟರ್ ಬೆಂಗಳೂರು'],
    },
};

for (const [key, scheme] of Object.entries(GOVERNMENT_SCHEMES)) {
    POLITICAL_ENTITIES[key] = {
        canonical: scheme.canonical,
        type: 'scheme',
        party: OUR_PARTY.id,
        role: null,
        constituency: null,
        district: null,
        scope: 'state',
        alignment: 'ally',
        priority: 55,
        derived: false,
        aliases: [...new Set(scheme.aliases.map((a) => String(a).toLowerCase().trim()).filter(Boolean))],
    };
}

/* ─── alias indexes ─────────────────────────────────────────────────── */

/**
 * Minimum alias length. Anything shorter is dropped entirely — a 1-2 character
 * alias matches inside half the words in the language and would poison every
 * downstream resolution.
 */
const MIN_ALIAS_LEN = 3;

/**
 * Build alias → [entityKey, ...]. Unlike a first-writer-wins map this keeps
 * EVERY entity claiming an alias, so the resolver can tell a unique match from
 * an ambiguous one (surnames like "naik" are shared by many entities) and lower
 * its confidence accordingly.
 */
const buildAliasCandidates = () => {
    const candidates = {};

    for (const [key, ent] of Object.entries(POLITICAL_ENTITIES)) {
        for (const alias of ent.aliases || []) {
            const normalized = String(alias).toLowerCase().trim();
            if (normalized.length < MIN_ALIAS_LEN) continue;
            if (!candidates[normalized]) candidates[normalized] = [];
            if (!candidates[normalized].includes(key)) candidates[normalized].push(key);
        }
    }

    // Higher-priority entities first, so ALIAS_INDEX's "primary" answer for an
    // ambiguous alias is the most salient claimant.
    for (const keys of Object.values(candidates)) {
        keys.sort((a, b) => (POLITICAL_ENTITIES[b]?.priority || 0) - (POLITICAL_ENTITIES[a]?.priority || 0));
    }

    return candidates;
};

const ALIAS_CANDIDATES = buildAliasCandidates();

/**
 * Backward-compatible primary alias index: `[{ alias, entityKey, candidates,
 * ambiguous }]`, sorted longest-alias-first so multi-word matches win over
 * shorter substrings.
 */
const buildAliasIndex = () => {
    const entries = [];

    for (const [alias, entityKeys] of Object.entries(ALIAS_CANDIDATES)) {
        const primaryEntity = entityKeys[0];
        if (!primaryEntity) continue;
        entries.push({
            alias,
            entityKey: primaryEntity,
            candidates: [...entityKeys],
            ambiguous: entityKeys.length > 1,
        });
    }

    entries.sort((a, b) => b.alias.length - a.alias.length);
    return entries;
};

const ALIAS_INDEX = buildAliasIndex();

const resolveAliasCandidates = (alias) => {
    const normalized = String(alias || '').toLowerCase().trim();
    if (!normalized) return [];
    return (ALIAS_CANDIDATES[normalized] || []).map((key) => ({
        entityKey: key,
        entity: POLITICAL_ENTITIES[key] || null,
    }));
};

/**
 * Short ASCII aliases need a word boundary, otherwise 'bjp' matches inside
 * 'bjpsupporter' and — worse — 'inc' matches inside 'incident', 'increase',
 * 'including', and 'aap' inside 'aapka'. Non-ASCII aliases (Devanagari) are
 * exempt: those scripts do not use ASCII word characters.
 */
const SHORT_ALIAS_MAX_LEN = 4;
const isShortAsciiAlias = (alias) => alias.length <= SHORT_ALIAS_MAX_LEN && /^[a-z0-9]+$/.test(alias);

/**
 * Phrases in which an alias is NOT the politician/party. They are blanked out
 * before the alias is looked for, so the alias can still match elsewhere in
 * the same text.
 *   inc   — the company suffix ("Apple Inc.")
 *   aap   — Hindi "aap" = "you" (aap ka, aap log …)
 *   modi  — other well-known Modis
 *   raman singh — namesakes are common; kept, but only as the full name
 */
const ALIAS_BLOCKED_CONTEXTS = {
    // "Apple Inc.", "Acme, Inc", "Foo Inc Ltd": the company suffix, not the party.
    inc: /\binc\.|, ?inc\b|\binc\.? ?(ltd|limited|corp|corporation)\b/g,
    aap: /\baap (ka|ki|ke|kaise|kaisa|log|logon|bhi|se|ko|hi|sab|sabhi|kya|jaise|jaisa|apne|par|toh|to|bolo|batao|dekho|suno|sahi)\b/g,
    modi: /\b(lalit|nirav|mehul|sushil|sameer|nilesh) modi\b/g,
    'मोदी': /(ललित|नीरव|मेहुल) मोदी/g,
};

/**
 * Aliases that are also everyday words and only mean the party when written
 * in capitals: "aap" is Hindi/Hinglish for "you" ("aap doobe rahiye"), while
 * the party is written "AAP". Checked against the ORIGINAL-case text.
 */
const CASE_SENSITIVE_ALIASES = {
    aap: /(^|[^A-Za-z0-9_])AAP([^A-Za-z0-9_]|$)/,
};

const aliasOccursIn = (haystackLower, alias, rawText = null) => {
    if (!haystackLower.includes(alias)) return false;
    if (CASE_SENSITIVE_ALIASES[alias] && rawText != null) return CASE_SENSITIVE_ALIASES[alias].test(rawText);
    const blocker = ALIAS_BLOCKED_CONTEXTS[alias];
    if (blocker) {
        haystackLower = haystackLower.replace(blocker, ' ');
        if (!haystackLower.includes(alias)) return false;
    }
    if (/[^ -]/.test(alias)) {
        // Indic aliases must START a word: "ಡಿಕೆ" (DK) otherwise matched inside
        // ಬೇಡಿಕೆ ("demand"). The END is left open on purpose — Kannada and
        // Hindi attach case suffixes to names (ಶಿವಕುಮಾರ್‌ರವರು).
        const LETTER = /[\p{L}\p{M}\p{N}]/u;
        for (let i = haystackLower.indexOf(alias); i >= 0; i = haystackLower.indexOf(alias, i + 1)) {
            if (i === 0 || !LETTER.test(haystackLower[i - 1])) return true;
        }
        return false;
    }
    if (!isShortAsciiAlias(alias)) return true;
    return new RegExp(`(?:^|[^a-z0-9_])${alias}(?:[^a-z0-9_]|$)`, 'i').test(haystackLower);
};

/**
 * Find every roster alias occurring in `text`, longest first.
 *
 * Used as a candidate generator by entityResolver — notably to resolve the
 * LLM's own (already translated) actor/target text against the FULL roster.
 *
 * This function does NOT decide the final actor or stance.
 */
const findAliasMatches = (text) => {
    const source = String(text || '').toLowerCase();
    if (!source) return [];

    const matches = [];
    for (const [alias, entityKeys] of Object.entries(ALIAS_CANDIDATES)) {
        if (!aliasOccursIn(source, alias, String(text || ''))) continue;
        matches.push({
            alias,
            entityKeys: [...entityKeys],
            ambiguous: entityKeys.length > 1,
            length: alias.length,
        });
    }

    matches.sort((a, b) => b.length - a.length);
    return matches;
};

/* ─── target universe ───────────────────────────────────────────────── */

/**
 * The "target" is the client leadership the whole sentiment pipeline is
 * measured against: the Chief Minister (D. K. Shivakumar), and Siddaramaiah —
 * former CM and the party's other mass leader in Karnataka. Every ally is still scored on the same side of
 * the matrix; these are the primary client entities for relevance and display.
 */
const PRIMARY_TARGET_KEY = 'dk-shivakumar';
const SECONDARY_TARGET_KEY = 'siddaramaiah';

const TARGET_KEYS = new Set([
    PRIMARY_TARGET_KEY,
    SECONDARY_TARGET_KEY,
]);

const isAlly = (key) => POLITICAL_ENTITIES[key]?.alignment === 'ally';
const isOpposition = (key) => POLITICAL_ENTITIES[key]?.alignment === 'opposition';
const isNeutral = (key) => POLITICAL_ENTITIES[key]?.alignment === 'neutral';
const isPrimaryTarget = (key) => TARGET_KEYS.has(key);

const TARGET_ALIASES = [...TARGET_KEYS]
    .flatMap((key) => POLITICAL_ENTITIES[key]?.aliases || [])
    .map((alias) => alias.toLowerCase());

const isNational = (key) => POLITICAL_ENTITIES[key]?.scope === 'national';
const isState = (key) => POLITICAL_ENTITIES[key]?.scope === 'state';
const getEntity = (key) => (key ? POLITICAL_ENTITIES[key] || null : null);

/**
 * Legacy entity keys used by records and UI filters written before the roster
 * used entity ids. Map them forward instead of losing the row.
 */
const LEGACY_ENTITY_KEYS = {
    bsk: PRIMARY_TARGET_KEY,
    bsk_son: SECONDARY_TARGET_KEY,
    bjp_telangana: OUR_PARTY.id, inc_karnataka: OUR_PARTY.id, // "the client party's machinery"
    modi: 'narendra-modi',
    bjp_national: 'bjp', bjp_karnataka: 'bjp',
};

/** Map a possibly-legacy entity key onto its current key. */
const resolveEntityKey = (key) => {
    const k = String(key || '').trim();
    if (!k) return null;
    if (POLITICAL_ENTITIES[k]) return k;
    return LEGACY_ENTITY_KEYS[k] || null;
};

module.exports = {
    POLITICAL_ENTITIES,

    // Alias lookup
    ALIAS_INDEX,
    ALIAS_CANDIDATES,
    resolveAliasCandidates,
    findAliasMatches,
    aliasOccursIn,

    PRIORITY,

    PRIMARY_TARGET_KEY,
    SECONDARY_TARGET_KEY,
    TARGET_KEYS,
    TARGET_ALIASES,

    isAlly,
    isOpposition,
    isNeutral,
    isPrimaryTarget,

    isNational,
    isState,
    getEntity,

    LEGACY_ENTITY_KEYS,
    resolveEntityKey,

    /** Legacy name for the same test, kept so older imports keep working. */
    isBskTarget: isPrimaryTarget,
};
