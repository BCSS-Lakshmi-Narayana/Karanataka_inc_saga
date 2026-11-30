"""
Political Saga configuration for Karnataka — Blura Engine.
RSS feeds, keywords, category rules — covering Indian national politics,
Karnataka state politics (INC government of CM D.K. Shivakumar, in office
since 3 June 2026; BJP and JD(S) in opposition), and district/town-level news.

The client is INC Karnataka, the RULING party, so government performance is
the client's own performance.

Karnataka's press is Kannada first, with a strong English press in Bengaluru,
Mysuru and the coast. Every feed below returned XML with items on 2026-11-30.

Google News is NOT a usable source of Kannada coverage: hl=kn / ceid=IN:kn
silently falls back to Hindi results, and Kannada-script queries on the
English edition return a handful of stale items. Kannada coverage therefore
comes from the outlets' own feeds (statewide sections, site-wide feeds and one
Vijaya Karnataka feed per district); Google News is used for English (and two
Hindi-edition queries), plus two Kannada-script queries on the English edition.

Checked and dropped on 2026-11-30 (no working feed):
  Kannada Prabha (no RSS anywhere on the site; Google News indexes nothing
  recent), Zee Kannada News (403 to every RSS path), News18 Kannada statewide
  feed (empty; its district feeds work but are mostly stale, so Vijaya
  Karnataka's are used), Bangalore Mirror (no RSS; covered via a Google News
  site: query), NDTV Bengaluru (403; covered via a Google News site: query),
  Indian Express Bengaluru (the feed works, but indianexpress.com is in
  political_rss.SKIP_DOMAINS, so every item would be dropped), The Hindu
  Mysuru (404; TOI Mysuru and Star of Mysore cover it).
"""

from urllib.parse import quote_plus

_GN_EN = "https://news.google.com/rss/search?q={q}&hl=en-IN&gl=IN&ceid=IN:en"
_GN_HI = "https://news.google.com/rss/search?q={q}&hl=hi&gl=IN&ceid=IN:hi"


def _gn(template, query, source_name, language):
    return {
        "url": template.format(q=quote_plus(query)),
        "source_name": source_name,
        "language": language,
        "follow_redirect": True,
    }


# ── RSS Feeds ──────────────────────────────────────────────────────────────────
# "state_only": True marks outlets whose feed carries only Karnataka news.
# Their items skip the keyword relevance gate (a local story rarely names a
# party or leader).
RSS_FEEDS = [

    # ── Karnataka state sections (Kannada / English press) ──────────
    {"url": "https://vijaykarnataka.com/news/karnataka/rssfeed/10765233.xml", "source_name": "Vijaya Karnataka – Karnataka", "language": "kn", "state_only": True},
    {"url": "https://tv9kannada.com/karnataka/feed", "source_name": "TV9 Kannada – Karnataka", "language": "kn", "state_only": True},
    {"url": "https://publictv.in/category/states/karnataka/feed/", "source_name": "Public TV – Karnataka", "language": "kn", "state_only": True},
    {"url": "https://kannada.asianetnews.com/rss/state", "source_name": "Asianet Suvarna News – State", "language": "kn", "state_only": True},
    {"url": "https://kannada.asianetnews.com/rss/karnataka-districts", "source_name": "Asianet Suvarna News – Districts", "language": "kn", "state_only": True},
    {"url": "https://www.udayavani.com/category/state-news/feed", "source_name": "Udayavani – State", "language": "kn", "state_only": True},
    {"url": "https://kannada.oneindia.com/rss/feeds/kannada-bengaluru-fb.xml", "source_name": "Oneindia Kannada – Bengaluru", "language": "kn", "state_only": True},
    {"url": "https://kannada.news18.com/commonfeeds/v1/kan/rss/bengaluru-urban.xml", "source_name": "News18 Kannada – Bengaluru", "language": "kn", "state_only": True},
    {"url": "https://andolana.in/feed/", "source_name": "Andolana (Mysuru)", "language": "kn", "state_only": True},
    {"url": "https://www.thehindu.com/news/national/karnataka/feeder/default.rss", "source_name": "The Hindu – Karnataka", "language": "en", "state_only": True},
    {"url": "https://www.thehindu.com/news/cities/bangalore/feeder/default.rss", "source_name": "The Hindu – Bengaluru", "language": "en", "state_only": True},
    {"url": "https://www.thehindu.com/news/cities/Mangalore/feeder/default.rss", "source_name": "The Hindu – Mangaluru", "language": "en", "state_only": True},
    {"url": "https://www.deccanherald.com/stories.rss?section=karnataka", "source_name": "Deccan Herald – Karnataka", "language": "en", "state_only": True},
    {"url": "https://www.deccanherald.com/stories.rss?section=bengaluru", "source_name": "Deccan Herald – Bengaluru", "language": "en", "state_only": True},
    {"url": "https://www.newindianexpress.com/states/karnataka/rssfeed/?id=178&getXmlFeed=true", "source_name": "New Indian Express – Karnataka", "language": "en", "state_only": True},
    {"url": "https://www.newindianexpress.com/cities/bengaluru/rssfeed/?id=182&getXmlFeed=true", "source_name": "New Indian Express – Bengaluru", "language": "en", "state_only": True},
    {"url": "https://timesofindia.indiatimes.com/rssfeeds/-2128833038.cms", "source_name": "Times of India – Bengaluru", "language": "en", "state_only": True},
    {"url": "https://timesofindia.indiatimes.com/rssfeeds/3942693.cms", "source_name": "Times of India – Mysuru", "language": "en", "state_only": True},
    {"url": "https://timesofindia.indiatimes.com/rssfeeds/3942695.cms", "source_name": "Times of India – Hubballi", "language": "en", "state_only": True},
    {"url": "https://timesofindia.indiatimes.com/rssfeeds/3942690.cms", "source_name": "Times of India – Mangaluru", "language": "en", "state_only": True},
    {"url": "https://starofmysore.com/feed/", "source_name": "Star of Mysore", "language": "en", "state_only": True},

    # ── Site-wide and national feeds (Karnataka stories are kept by the relevance filter) ──
    {"url": "https://www.prajavani.net/stories.rss", "source_name": "Prajavani", "language": "kn"},
    {"url": "https://vijaykarnataka.com/news/rssfeed/10753874.xml", "source_name": "Vijaya Karnataka – News", "language": "kn"},
    {"url": "https://vishwavani.news/feed/", "source_name": "Vishwavani", "language": "kn"},
    {"url": "https://samyuktakarnataka.in/feed/", "source_name": "Samyukta Karnataka", "language": "kn"},
    {"url": "https://tv9kannada.com/feed", "source_name": "TV9 Kannada", "language": "kn"},
    {"url": "https://publictv.in/feed/", "source_name": "Public TV", "language": "kn"},
    {"url": "https://kannada.asianetnews.com/rss", "source_name": "Asianet Suvarna News", "language": "kn"},
    {"url": "https://kannada.oneindia.com/rss/feeds/oneindia-kannada-fb.xml", "source_name": "Oneindia Kannada", "language": "kn"},
    {"url": "https://kannada.oneindia.com/rss/kannada-news-fb.xml", "source_name": "Oneindia Kannada – News", "language": "kn"},
    {"url": "https://www.varthabharati.in/feed", "source_name": "Vartha Bharati", "language": "kn"},
    {"url": "https://www.hosadigantha.com/feed", "source_name": "Hosa Digantha", "language": "kn"},
    {"url": "https://kannadadunia.com/feed/", "source_name": "Kannada Dunia", "language": "kn"},
    {"url": "https://eedina.com/feed/", "source_name": "eedina", "language": "kn"},
    {"url": "https://www.deccanherald.com/stories.rss", "source_name": "Deccan Herald", "language": "en"},
    {"url": "https://www.daijiworld.com/rssfeed/rssfeed.xml", "source_name": "Daijiworld", "language": "en"},
    {"url": "https://www.thesouthfirst.com/feed/", "source_name": "The South First", "language": "en"},
    {"url": "https://feeds.feedburner.com/ndtvnews-india-news", "source_name": "NDTV India", "language": "en"},
    {"url": "https://timesofindia.indiatimes.com/rssfeedstopstories.cms", "source_name": "Times of India Top Stories", "language": "en"},
    {"url": "https://www.thehindu.com/news/national/feeder/default.rss", "source_name": "The Hindu National", "language": "en"},
    {"url": "https://www.hindustantimes.com/feeds/rss/india-news/rssfeed.xml", "source_name": "Hindustan Times India", "language": "en"},

    # ── Google News — English ──────────────────────────────────────
    _gn(_GN_EN, "Karnataka politics", "Google News – Karnataka Politics", "en"),
    _gn(_GN_EN, "\"D.K. Shivakumar\" OR \"DK Shivakumar\" OR \"CM Shivakumar\"", "Google News – D.K. Shivakumar", "en"),
    _gn(_GN_EN, "Siddaramaiah", "Google News – Siddaramaiah", "en"),
    _gn(_GN_EN, "Karnataka Congress OR KPCC", "Google News – Karnataka Congress", "en"),
    _gn(_GN_EN, "\"B.K. Hariprasad\" OR \"BK Hariprasad\"", "Google News – B.K. Hariprasad (KPCC)", "en"),
    _gn(_GN_EN, "Parameshwara Deputy CM", "Google News – G. Parameshwara", "en"),
    _gn(_GN_EN, "Karnataka government", "Google News – Karnataka Government", "en"),
    _gn(_GN_EN, "Karnataka cabinet minister", "Google News – Karnataka Cabinet", "en"),
    _gn(_GN_EN, "Karnataka assembly OR \"Vidhana Soudha\" OR \"Suvarna Soudha\"", "Google News – Karnataka Assembly", "en"),
    _gn(_GN_EN, "Karnataka guarantee schemes", "Google News – Guarantee Schemes", "en"),
    _gn(_GN_EN, "\"Gruha Lakshmi\" OR \"Shakti scheme\" OR \"Anna Bhagya\" OR \"Gruha Jyothi\" OR \"Yuva Nidhi\"", "Google News – Five Guarantees", "en"),
    _gn(_GN_EN, "BJP Karnataka OR Vijayendra", "Google News – BJP Karnataka", "en"),
    _gn(_GN_EN, "\"R. Ashoka\" OR \"R Ashoka\" Opposition", "Google News – R. Ashoka (LoP)", "en"),
    _gn(_GN_EN, "JD(S) Karnataka OR Kumaraswamy", "Google News – JD(S) / Kumaraswamy", "en"),
    _gn(_GN_EN, "Karnataka Lokayukta OR \"Karnataka High Court\" government", "Google News – Lokayukta / High Court", "en"),
    _gn(_GN_EN, "site:bangaloremirror.indiatimes.com Bengaluru", "Google News – Bangalore Mirror", "en"),
    _gn(_GN_EN, "site:ndtv.com Bengaluru OR Karnataka", "Google News – NDTV Bengaluru", "en"),

    # ── Google News — Kannada script (English edition; Google has no Kannada edition) ──
# Only these two returned recent Kannada items on 2026-11-30; "ಸಿದ್ದರಾಮಯ್ಯ" was
# six months stale and "ಗ್ಯಾರಂಟಿ ಯೋಜನೆ" returned nothing, so both were dropped.
    _gn(_GN_EN, "ಡಿಕೆ ಶಿವಕುಮಾರ್", "Google News (kn) – D.K. Shivakumar", "kn"),
    _gn(_GN_EN, "ಕರ್ನಾಟಕ ಕಾಂಗ್ರೆಸ್", "Google News (kn) – Karnataka Congress", "kn"),

    # ── Google News — Hindi (national Hindi press on Karnataka) ──
    _gn(_GN_HI, "कर्नाटक कांग्रेस OR डीके शिवकुमार", "Google News (hi) – Karnataka Congress", "hi"),
    _gn(_GN_HI, "कर्नाटक सरकार OR सिद्धारमैया", "Google News (hi) – Karnataka Government", "hi"),
]

# ── Per-district coverage (all 31 districts) ─────────────────────────────────
# One English Google News query and one Vijaya Karnataka district feed per
# district. The canonical district MUST match constituencymasters.district
# exactly, so the backend can map it to constituencies. Ambiguous names
# (Hassan, Kolar, Bidar, Udupi as a surname, Vijayanagara — also a Bengaluru
# locality) are pinned to Karnataka in the query, and the negative terms drop
# car-price, air-quality and weather pages.
# Ramanagara was renamed Bengaluru South district in 2025 (in use in the press
# as of Nov 2026); Vijayanagara was carved out of Ballari in 2021.
# (canonical district, English query, Vijaya Karnataka "<section>/<id>")
DISTRICTS = [
    ("Bagalkote", "Bagalkot OR Bagalkote", "bagalkot/11182333"),
    ("Ballari", "Ballari OR Bellary", "bellary/11182305"),
    ("Belagavi", "Belagavi OR Belgaum", "belagavi/11182310"),
    ("Bengaluru Rural", "\"Bengaluru Rural\" OR Doddaballapur OR Devanahalli OR Hoskote", "bengaluru-rural/11182317"),
    ("Bengaluru Urban", "Bengaluru BBMP OR \"Greater Bengaluru\" OR \"Bengaluru Urban\"", "bengaluru-city/11182323"),
    ("Bengaluru South", "\"Bengaluru South district\" OR Ramanagara OR Kanakapura OR Channapatna", "ramanagara/11182174"),
    ("Bidar", "Bidar Karnataka", "bidar/11182301"),
    ("Chamarajanagara", "Chamarajanagar OR Kollegal", "chamarajnagara/11182285"),
    ("Chikkaballapura", "Chikkaballapur OR Chikkaballapura", "chikkaballapura/11182282"),
    ("Chikkamagaluru", "Chikkamagaluru OR Chikmagalur", "chikkamagaluru/11182279"),
    ("Chitradurga", "Chitradurga OR Hiriyur", "chitradurga/11182263"),
    ("Dakshina Kannada", "Mangaluru OR \"Dakshina Kannada\"", "mangaluru/11182260"),
    ("Davanagere", "Davanagere OR Davangere", "davanagere/11182256"),
    ("Dharwad", "Dharwad OR Hubballi", "dharawada/11182251"),
    ("Gadag", "Gadag Karnataka", "gadaga/11182238"),
    ("Hassan", "Hassan Karnataka", "hasana/11182227"),
    ("Haveri", "Haveri", "haveri/11182222"),
    ("Kalaburagi", "Kalaburagi OR Gulbarga", "kalaburagi/11182232"),
    ("Kodagu", "Kodagu OR Madikeri OR Coorg", "kodagu/11182214"),
    ("Kolar", "Kolar Karnataka OR KGF", "kolar/11182200"),
    ("Koppal", "Koppal OR Gangavathi", "koppal/11182195"),
    ("Mandya", "Mandya", "mandya/11182193"),
    ("Mysuru", "Mysuru OR Mysore Karnataka", "mysuru/11182191"),
    ("Raichur", "Raichur", "raichur/11182183"),
    ("Shivamogga", "Shivamogga OR Shimoga", "shivamogga/11182146"),
    ("Tumakuru", "Tumakuru OR Tumkur", "tumakuru/10780295"),
    ("Udupi", "Udupi Karnataka OR Kundapura", "udupi/10780292"),
    ("Uttara Kannada", "\"Uttara Kannada\" OR Karwar OR Sirsi", "uttara-kannada/10780290"),
    ("Vijayanagara", "\"Vijayanagara district\" OR Hosapete OR Hospet", "vijayanagara/88161277"),
    ("Vijayapura", "Vijayapura Karnataka", "vijayapura/11182295"),
    ("Yadgir", "Yadgir OR Yadagiri", "yadgir/10780289"),
]

_DISTRICT_NEG_EN = " -price -\"on road\" -AQI -\"air quality\" -weather"


def _district_feeds(canonical, query_en, vk_section):
    return [
        {**_gn(_GN_EN, query_en + _DISTRICT_NEG_EN, f"KA District – {canonical}", "en"), "district": canonical},
        {
            "url": f"https://vijaykarnataka.com/news/{vk_section.split('/')[0]}/rssfeed/{vk_section.split('/')[1]}.xml",
            "source_name": f"KA District (kn) – {canonical}",
            "language": "kn",
            "state_only": True,
            "district": canonical,
        },
    ]


for _canonical, _en, _vk in DISTRICTS:
    RSS_FEEDS += _district_feeds(_canonical, _en, _vk)

# Fetch regional-language (Kannada) and district feeds FIRST each cycle. A
# single run can be slow, so front-loading them guarantees that coverage is
# collected even if a run doesn't get through every English national feed.
# Python's sort is stable, so order within each group is preserved.
PRIORITY_LANGUAGES = ("kn",)
RSS_FEEDS.sort(key=lambda f: 0 if (f.get('language') in PRIORITY_LANGUAGES or f.get('district')) else 1)

# ── Relevance filter keywords (any 1 match = relevant) ───────────────────────
# Used only when the rsskeywords collection in MongoDB is empty — the backend
# seeds and manages that collection. Full names only: bare names such as
# "Patil", "Reddy", "Gowda" or "Kharge" alone are shared by millions (or, for
# Kharge, by two leaders). Kannada aliases match as substrings, so stems are
# used where a case suffix changes the last vowel (ಶಿವಕುಮಾರ್ → ಶಿವಕುಮಾರ).
POLITICAL_RELEVANCE_KEYWORDS = [
    # INC Karnataka (client)
    "d.k. shivakumar", "dk shivakumar", "d k shivakumar", "cm shivakumar", "dks", "karnataka cm",
    "siddaramaiah", "siddu", "parameshwara", "g parameshwara", "dr g parameshwara", "b.k. hariprasad",
    "bk hariprasad", "b k hariprasad", "d.k. suresh", "dk suresh", "priyank kharge", "krishna byre gowda",
    "yathindra siddaramaiah", "yathindra", "zameer ahmed khan", "ramalinga reddy", "k.h. muniyappa",
    "kh muniyappa", "m.b. patil", "mb patil", "h.k. patil", "hk patil", "eshwar khandre", "dinesh gundu rao",
    "satish jarkiholi", "lakshmi hebbalkar", "h.c. mahadevappa", "hc mahadevappa", "santosh lad",
    "chaluvarayaswamy", "madhu bangarappa", "k.j. george", "kj george", "byrathi suresh", "n.s. boseraju",
    "rizwan arshad", "u.t. khader", "ut khader", "g.s. patil", "mallikarjun kharge", "kpcc",
    # Opposition
    "r. ashoka", "r ashoka", "vijayendra", "b.y. vijayendra", "by vijayendra", "yediyurappa", "bsy",
    "basavaraj bommai", "pralhad joshi", "shobha karandlaje", "c.t. ravi", "ct ravi", "basanagouda patil yatnal",
    "yatnal", "kumaraswamy", "h.d. kumaraswamy", "hd kumaraswamy", "hdk", "deve gowda", "h.d. deve gowda",
    "nikhil kumaraswamy", "prajwal revanna", "h.d. revanna", "jds", "jd(s)", "janata dal (secular)",
    "bjp karnataka", "karnataka bjp",
    # Kannada names
    "ಡಿಕೆ ಶಿವಕುಮಾರ", "ಡಿ.ಕೆ. ಶಿವಕುಮಾರ", "ಡಿ.ಕೆ.ಶಿವಕುಮಾರ", "ಮುಖ್ಯಮಂತ್ರಿ ಶಿವಕುಮಾರ", "ಸಿಎಂ ಶಿವಕುಮಾರ", "ಡಿಕೆಶಿ",
    "ಸಿದ್ದರಾಮಯ್ಯ", "ಪರಮೇಶ್ವರ", "ಹರಿಪ್ರಸಾದ", "ಡಿಕೆ ಸುರೇಶ", "ಪ್ರಿಯಾಂಕ್ ಖರ್ಗೆ", "ಕೃಷ್ಣ ಬೈರೇಗೌಡ", "ಯತೀಂದ್ರ",
    "ಜಮೀರ್ ಅಹ್ಮದ್", "ರಾಮಲಿಂಗಾರೆಡ್ಡಿ", "ಮುನಿಯಪ್ಪ", "ಎಂ.ಬಿ. ಪಾಟೀಲ", "ಎಚ್.ಕೆ. ಪಾಟೀಲ", "ಈಶ್ವರ ಖಂಡ್ರೆ",
    "ದಿನೇಶ್ ಗುಂಡೂರಾವ್", "ಸತೀಶ ಜಾರಕಿಹೊಳಿ", "ಸತೀಶ್ ಜಾರಕಿಹೊಳಿ", "ಲಕ್ಷ್ಮೀ ಹೆಬ್ಬಾಳಕರ", "ಮಹದೇವಪ್ಪ",
    "ಸಂತೋಷ್ ಲಾಡ್", "ಚಲುವರಾಯಸ್ವಾಮಿ", "ಮಧು ಬಂಗಾರಪ್ಪ", "ಮಲ್ಲಿಕಾರ್ಜುನ ಖರ್ಗೆ", "ಕೆಪಿಸಿಸಿ",
    "ಆರ್. ಅಶೋಕ", "ಆರ್.ಅಶೋಕ", "ವಿಜಯೇಂದ್ರ", "ಯಡಿಯೂರಪ್ಪ", "ಬೊಮ್ಮಾಯಿ", "ಪ್ರಹ್ಲಾದ ಜೋಶಿ", "ಯತ್ನಾಳ",
    "ಕುಮಾರಸ್ವಾಮಿ", "ದೇವೇಗೌಡ", "ನಿಖಿಲ್ ಕುಮಾರಸ್ವಾಮಿ", "ರೇವಣ್ಣ", "ಜೆಡಿಎಸ್", "ಜೆಡಿ(ಎಸ್)",
    # Parties, government, institutions
    "karnataka congress", "karnataka government", "karnataka govt", "karnataka assembly",
    "karnataka legislative council", "karnataka cabinet", "karnataka high court", "karnataka lokayukta",
    "vidhana soudha", "suvarna soudha", "vikasa soudha", "kpsc", "bbmp", "greater bengaluru authority",
    "karnataka", "ಕರ್ನಾಟಕ", "ರಾಜ್ಯ ಸರ್ಕಾರ", "ಕಾಂಗ್ರೆಸ್ ಸರ್ಕಾರ", "ಕರ್ನಾಟಕ ಸರ್ಕಾರ", "ಮುಖ್ಯಮಂತ್ರಿ",
    "ಉಪಮುಖ್ಯಮಂತ್ರಿ", "ಸಚಿವ ಸಂಪುಟ", "ವಿಧಾನಸೌಧ", "ಸುವರ್ಣಸೌಧ", "ವಿಧಾನಸಭೆ", "ವಿಧಾನ ಪರಿಷತ್", "ಲೋಕಾಯುಕ್ತ",
    "ಹೈಕೋರ್ಟ್", "ಬಿಜೆಪಿ", "ಕಾಂಗ್ರೆಸ್", "ಕೈ ಪಾಳಯ", "ಕಮಲ ಪಾಳಯ", "ದಳಪತಿ", "ಪ್ರತಿಪಕ್ಷ", "ವಿಪಕ್ಷ",
    "कर्नाटक", "डीके शिवकुमार", "सिद्धारमैया",
    # Guarantee schemes and live issues
    "guarantee scheme", "guarantee schemes", "five guarantees", "gruha lakshmi", "gruhalakshmi", "shakti scheme",
    "anna bhagya", "gruha jyothi", "yuva nidhi", "caste census", "socio-economic survey", "internal reservation",
    "muda", "valmiki corporation", "mekedatu", "mahadayi", "kasturirangan report",
    "ಗ್ಯಾರಂಟಿ", "ಗೃಹಲಕ್ಷ್ಮಿ", "ಗೃಹ ಲಕ್ಷ್ಮಿ", "ಶಕ್ತಿ ಯೋಜನೆ", "ಅನ್ನಭಾಗ್ಯ", "ಅನ್ನ ಭಾಗ್ಯ", "ಗೃಹಜ್ಯೋತಿ",
    "ಗೃಹ ಜ್ಯೋತಿ", "ಯುವನಿಧಿ", "ಯುವ ನಿಧಿ", "ಜಾತಿ ಗಣತಿ", "ಒಳ ಮೀಸಲಾತಿ", "ಮೇಕೆದಾಟು", "ಮಹದಾಯಿ", "ಮುಡಾ",
    "ಕ್ಷೇತ್ರ ಮರುವಿಂಗಡಣೆ",
]

# ── Category classification keywords ─────────────────────────────────────────
CATEGORY_KEYWORDS = {
    "crime": [
        "crime", "murder", "theft", "robbery", "rape", "assault", "arrested", "gangster", "drug", "drugs",
        "narcotics", "ganja", "smuggling", "fraud", "scam", "kidnap", "extortion", "police", "fir",
        "case registered", "nabbed", "caught", "crime branch", "cyber fraud", "betting app", "corruption",
        "bribery", "embezzlement", "money laundering", "disproportionate assets", "ed raid", "lokayukta raid",
        "ಅಪರಾಧ", "ಕೊಲೆ", "ಕಳ್ಳತನ", "ದರೋಡೆ", "ಅತ್ಯಾಚಾರ", "ಹಲ್ಲೆ", "ಬಂಧನ", "ಬಂಧಿಸ", "ಪೊಲೀಸ", "ಎಫ್‌ಐಆರ್",
        "ವಂಚನೆ", "ಗಾಂಜಾ", "ಡ್ರಗ್ಸ್", "ಭ್ರಷ್ಟಾಚಾರ", "ಹಗರಣ", "ಲಂಚ", "ಇಡಿ ದಾಳಿ", "ಲೋಕಾಯುಕ್ತ ದಾಳಿ",
        "ಸೈಬರ್ ವಂಚನೆ",
    ],
    "politics": [
        "politics", "political", "election", "vote", "bjp", "congress", "jd(s)", "jds", "mla", "mp", "minister",
        "cabinet", "assembly", "parliament", "rally", "campaign", "government", "govt", "cm shivakumar",
        "siddaramaiah", "kpcc", "lok sabha", "vidhana sabha", "constituency", "party", "governance",
        "opposition", "ruling", "coalition", "alliance", "seat", "candidate", "bypoll", "by-election",
        "zilla panchayat", "taluk panchayat", "civic polls", "gba polls", "bbmp polls",
        "ರಾಜಕೀಯ", "ಚುನಾವಣೆ", "ಮತದಾನ", "ಉಪಚುನಾವಣೆ", "ವಿಧಾನಸಭೆ", "ಮುಖ್ಯಮಂತ್ರಿ", "ಸಚಿವ", "ಶಾಸಕ", "ಸಂಸದ",
        "ಬಿಜೆಪಿ", "ಕಾಂಗ್ರೆಸ್", "ಜೆಡಿಎಸ್", "ಸರ್ಕಾರ", "ಪ್ರತಿಪಕ್ಷ", "ವಿಪಕ್ಷ", "ವಿರೋಧ ಪಕ್ಷದ ನಾಯಕ", "ರಾಜ್ಯಾಧ್ಯಕ್ಷ",
        "ಕೆಪಿಸಿಸಿ", "ಪಾಲಿಕೆ ಸದಸ್ಯ", "ಮೇಯರ್", "ಜಿಲ್ಲಾ ಪಂಚಾಯಿತಿ", "ತಾಲ್ಲೂಕು ಪಂಚಾಯಿತಿ",
    ],
    "development": [
        "development", "infrastructure", "project", "scheme", "highway", "bridge", "railway line", "flyover",
        "metro", "namma metro", "suburban rail", "tunnel road", "smart city", "industrial", "investment",
        "tender", "mou", "construction", "inaugurate", "launch", "upgrade", "fund released", "foundation stone",
        "mission", "welfare", "yojana", "guarantee", "gruha lakshmi", "shakti scheme", "anna bhagya",
        "gruha jyothi", "yuva nidhi", "invest karnataka", "pm awas", "sewage", "drain", "drainage",
        "pothole", "road repair", "streetlight", "water supply", "jal jeevan", "mekedatu", "upper bhadra",
        "yettinahole", "ಅಭಿವೃದ್ಧಿ", "ಯೋಜನೆ", "ಕಾಮಗಾರಿ", "ಉದ್ಘಾಟನೆ", "ಲೋಕಾರ್ಪಣೆ", "ಶಂಕುಸ್ಥಾಪನೆ", "ಭೂಮಿಪೂಜೆ",
        "ಹೂಡಿಕೆ", "ಅನುದಾನ", "ಗ್ಯಾರಂಟಿ", "ಗೃಹಲಕ್ಷ್ಮಿ", "ಶಕ್ತಿ ಯೋಜನೆ", "ಅನ್ನಭಾಗ್ಯ", "ಗೃಹಜ್ಯೋತಿ", "ಯುವನಿಧಿ",
        "ಮೆಟ್ರೋ", "ರಸ್ತೆ", "ಸೇತುವೆ", "ಕುಡಿಯುವ ನೀರು", "ರಸ್ತೆ ಗುಂಡಿ",
    ],
    "communal": [
        "communal", "riot", "religious tension", "communal tension", "hate speech", "forced conversion",
        "religious conversion", "conversion", "anti-conversion", "cow slaughter", "moral policing", "hijab",
        "halal", "desecration", "vandalised idol", "vandalized idol", "temple", "mosque", "church",
        "ಕೋಮು", "ಕೋಮುಗಲಭೆ", "ಮತಾಂತರ", "ಗೋಹತ್ಯೆ", "ನೈತಿಕ ಪೊಲೀಸ್‌ಗಿರಿ", "ಹಿಜಾಬ್", "ದ್ವೇಷ ಭಾಷಣ", "ಗಲಭೆ",
    ],
    "law_order": [
        "law and order", "law & order", "curfew", "protest", "agitation", "strike", "bandh", "gherao",
        "rasta roko", "section 144", "section 163", "prohibitory orders", "lathi charge", "riot", "unrest",
        "demonstration", "crackdown", "nia", "cbi", "police clash", "stampede", "ಕಾನೂನು ಸುವ್ಯವಸ್ಥೆ",
        "ಪ್ರತಿಭಟನೆ", "ಧರಣಿ", "ಹೋರಾಟ", "ಮುಷ್ಕರ", "ಬಂದ್", "ಕರ್ನಾಟಕ ಬಂದ್", "ಘೇರಾವ್", "ರಸ್ತೆ ತಡೆ",
        "ಲಾಠಿ ಪ್ರಹಾರ", "ನಿಷೇಧಾಜ್ಞೆ", "ಕಾಲ್ತುಳಿತ",
    ],
}

# ── Karnataka location mapping (districts and towns with their Kannada and
# press spellings) ─────────────────────────────────────────────────────────────
# Kannada aliases match as substrings that must start a word (see
# political_rss._alias_position), so a stem without the final vowel sign
# catches the case forms: ಬೆಂಗಳೂರ matches ಬೆಂಗಳೂರು / ಬೆಂಗಳೂರಿನಲ್ಲಿ.
# Deliberately absent: "bijapur" (Chhattisgarh's Bijapur district dominates
# national Naxal coverage), bare "hassan" (a common given name — only
# qualified forms are listed), "sagar", "sira", "ron", "puttur" (AP town),
# "varuna" (the deity) and Latin "vijayanagar" (a Bengaluru locality).
LOCATION_KEYWORDS = {
    "Bengaluru": ["bengaluru", "bangalore", "bbmp", "ಬೆಂಗಳೂರ"],
    "Bagalkote": ["bagalkot", "bagalkote", "ಬಾಗಲಕೋಟ"],
    "Ballari": ["ballari", "bellary", "ಬಳ್ಳಾರಿ"],
    "Belagavi": ["belagavi", "belgaum", "ಬೆಳಗಾವಿ"],
    "Doddaballapur": ["doddaballapur", "doddaballapura", "ದೊಡ್ಡಬಳ್ಳಾಪುರ"],
    "Devanahalli": ["devanahalli", "ದೇವನಹಳ್ಳಿ"],
    "Hoskote": ["hoskote", "hosakote", "ಹೊಸಕೋಟೆ"],
    "Ramanagara": ["ramanagara", "ramanagaram", "bengaluru south district", "ರಾಮನಗರ", "ಬೆಂಗಳೂರು ದಕ್ಷಿಣ ಜಿಲ್ಲೆ"],
    "Kanakapura": ["kanakapura", "ಕನಕಪುರ"],
    "Channapatna": ["channapatna", "ಚನ್ನಪಟ್ಟಣ"],
    "Magadi": ["magadi", "ಮಾಗಡಿ"],
    "Bidar": ["bidar", "ಬೀದರ"],
    "Basavakalyan": ["basavakalyan", "ಬಸವಕಲ್ಯಾಣ"],
    "Chamarajanagara": ["chamarajanagar", "chamarajanagara", "ಚಾಮರಾಜನಗರ"],
    "Kollegal": ["kollegal", "ಕೊಳ್ಳೇಗಾಲ"],
    "Chikkaballapura": ["chikkaballapur", "chikkaballapura", "chickballapur", "ಚಿಕ್ಕಬಳ್ಳಾಪುರ"],
    "Chikkamagaluru": ["chikkamagaluru", "chikmagalur", "chikkamagalur", "ಚಿಕ್ಕಮಗಳೂರ"],
    "Chitradurga": ["chitradurga", "ಚಿತ್ರದುರ್ಗ"],
    "Hiriyur": ["hiriyur", "ಹಿರಿಯೂರ"],
    "Mangaluru": ["mangaluru", "mangalore", "dakshina kannada", "ಮಂಗಳೂರ", "ದಕ್ಷಿಣ ಕನ್ನಡ"],
    "Davanagere": ["davanagere", "davangere", "ದಾವಣಗೆರೆ"],
    "Dharwad": ["dharwad", "ಧಾರವಾಡ"],
    "Hubballi": ["hubballi", "hubli", "ಹುಬ್ಬಳ್ಳಿ"],
    "Gadag": ["gadag", "ಗದಗ"],
    "Hassan": ["hassan district", "hassan city", "hassan taluk", "hassan police", "hassan mp", "hassan mla",
               "in hassan", "at hassan", "from hassan", "ಹಾಸನ"],
    "Haveri": ["haveri", "ಹಾವೇರಿ"],
    "Shiggaon": ["shiggaon", "ಶಿಗ್ಗಾಂವಿ"],
    "Kalaburagi": ["kalaburagi", "gulbarga", "ಕಲಬುರಗಿ", "ಕಲಬುರ್ಗಿ", "ಕಲ್ಬುರ್ಗಿ"],
    "Chittapur": ["chittapur", "ಚಿತ್ತಾಪುರ"],
    "Madikeri": ["madikeri", "kodagu", "coorg", "ಮಡಿಕೇರಿ", "ಕೊಡಗ"],
    "Kolar": ["kolar", "ಕೋಲಾರ"],
    "KGF": ["kgf", "kolar gold fields", "ಕೆಜಿಎಫ್"],
    "Koppal": ["koppal", "koppala", "ಕೊಪ್ಪಳ"],
    "Gangavathi": ["gangavathi", "gangavati", "ಗಂಗಾವತಿ"],
    "Mandya": ["mandya", "ಮಂಡ್ಯ"],
    "Maddur": ["maddur", "ಮದ್ದೂರ"],
    "Mysuru": ["mysuru", "mysore", "ಮೈಸೂರ"],
    "Nanjangud": ["nanjangud", "ನಂಜನಗೂಡ"],
    "Varuna": ["varuna constituency", "varuna assembly", "ವರುಣಾ ಕ್ಷೇತ್ರ"],
    "Raichur": ["raichur", "ರಾಯಚೂರ"],
    "Shivamogga": ["shivamogga", "shimoga", "ಶಿವಮೊಗ್ಗ"],
    "Bhadravati": ["bhadravati", "bhadravathi", "ಭದ್ರಾವತಿ"],
    "Shikaripura": ["shikaripura", "ಶಿಕಾರಿಪುರ"],
    "Tumakuru": ["tumakuru", "tumkur", "ತುಮಕೂರ"],
    "Udupi": ["udupi", "ಉಡುಪಿ"],
    "Kundapura": ["kundapura", "kundapur", "ಕುಂದಾಪುರ"],
    "Karwar": ["karwar", "uttara kannada", "ಕಾರವಾರ", "ಉತ್ತರ ಕನ್ನಡ"],
    "Sirsi": ["sirsi", "ಶಿರಸಿ"],
    "Bhatkal": ["bhatkal", "ಭಟ್ಕಳ"],
    "Hosapete": ["hosapete", "hospet", "vijayanagara district", "ಹೊಸಪೇಟೆ", "ವಿಜಯನಗರ ಜಿಲ್ಲೆ"],
    "Hampi": ["hampi", "ಹಂಪಿ"],
    "Vijayapura": ["vijayapura", "ವಿಜಯಪುರ"],
    "Yadgir": ["yadgir", "yadagiri", "ಯಾದಗಿರಿ"],
    "Shorapur": ["shorapur", "surapura", "ಸುರಪುರ"],
    "Athani": ["athani", "ಅಥಣಿ"],
    "Gokak": ["gokak", "ಗೋಕಾಕ"],
    "Chikkodi": ["chikkodi", "ಚಿಕ್ಕೋಡಿ"],
    "Jamkhandi": ["jamkhandi", "ಜಮಖಂಡಿ"],
    "Badami": ["badami", "ಬಾದಾಮಿ"],
    "Sindhanur": ["sindhanur", "ಸಿಂಧನೂರ"],
    "Holenarasipur": ["holenarasipur", "ಹೊಳೆನರಸೀಪುರ"],
    "Srirangapatna": ["srirangapatna", "ಶ್ರೀರಂಗಪಟ್ಟಣ"],
    "Sandur": ["sandur", "ಸಂಡೂರ"],
}

# Town -> (district, lat, lng). Approximate town-centre coordinates (±0.05°).
# Replace from backend/src/data/state_geo.json once the Karnataka geography
# file lands; None falls back to the state centroid.
LOCATION_META = {
    "Bengaluru": ("Bengaluru Urban", 12.9716, 77.5946),
    "Bagalkote": ("Bagalkote", 16.1691, 75.6615),
    "Ballari": ("Ballari", 15.1394, 76.9214),
    "Belagavi": ("Belagavi", 15.8497, 74.4977),
    "Doddaballapur": ("Bengaluru Rural", 13.2923, 77.5380),
    "Devanahalli": ("Bengaluru Rural", 13.2437, 77.7172),
    "Hoskote": ("Bengaluru Rural", 13.0707, 77.7982),
    "Ramanagara": ("Bengaluru South", 12.7209, 77.2799),
    "Kanakapura": ("Bengaluru South", 12.5462, 77.4198),
    "Channapatna": ("Bengaluru South", 12.6518, 77.2089),
    "Magadi": ("Bengaluru South", 12.9575, 77.2246),
    "Bidar": ("Bidar", 17.9104, 77.5199),
    "Basavakalyan": ("Bidar", 17.8726, 76.9497),
    "Chamarajanagara": ("Chamarajanagara", 11.9261, 76.9437),
    "Kollegal": ("Chamarajanagara", 12.1539, 77.1100),
    "Chikkaballapura": ("Chikkaballapura", 13.4355, 77.7315),
    "Chikkamagaluru": ("Chikkamagaluru", 13.3161, 75.7720),
    "Chitradurga": ("Chitradurga", 14.2251, 76.3980),
    "Hiriyur": ("Chitradurga", 13.9441, 76.6176),
    "Mangaluru": ("Dakshina Kannada", 12.9141, 74.8560),
    "Davanagere": ("Davanagere", 14.4644, 75.9218),
    "Dharwad": ("Dharwad", 15.4589, 75.0078),
    "Hubballi": ("Dharwad", 15.3647, 75.1240),
    "Gadag": ("Gadag", 15.4290, 75.6290),
    "Hassan": ("Hassan", 13.0072, 76.0962),
    "Haveri": ("Haveri", 14.7951, 75.3991),
    "Shiggaon": ("Haveri", 14.9910, 75.2230),
    "Kalaburagi": ("Kalaburagi", 17.3297, 76.8343),
    "Chittapur": ("Kalaburagi", 17.1200, 77.0870),
    "Madikeri": ("Kodagu", 12.4244, 75.7382),
    "Kolar": ("Kolar", 13.1362, 78.1291),
    "KGF": ("Kolar", 12.9583, 78.2710),
    "Koppal": ("Koppal", 15.3508, 76.1548),
    "Gangavathi": ("Koppal", 15.4319, 76.5315),
    "Mandya": ("Mandya", 12.5223, 76.8970),
    "Maddur": ("Mandya", 12.5843, 77.0428),
    "Mysuru": ("Mysuru", 12.2958, 76.6394),
    "Nanjangud": ("Mysuru", 12.1200, 76.6800),
    "Varuna": ("Mysuru", 12.2120, 76.7450),
    "Raichur": ("Raichur", 16.2120, 77.3439),
    "Shivamogga": ("Shivamogga", 13.9299, 75.5681),
    "Bhadravati": ("Shivamogga", 13.8486, 75.7050),
    "Shikaripura": ("Shivamogga", 14.2690, 75.3520),
    "Tumakuru": ("Tumakuru", 13.3379, 77.1173),
    "Udupi": ("Udupi", 13.3409, 74.7421),
    "Kundapura": ("Udupi", 13.6269, 74.6900),
    "Karwar": ("Uttara Kannada", 14.8136, 74.1295),
    "Sirsi": ("Uttara Kannada", 14.6195, 74.8354),
    "Bhatkal": ("Uttara Kannada", 13.9857, 74.5553),
    "Hosapete": ("Vijayanagara", 15.2689, 76.3909),
    "Hampi": ("Vijayanagara", 15.3350, 76.4600),
    "Vijayapura": ("Vijayapura", 16.8302, 75.7100),
    "Yadgir": ("Yadgir", 16.7700, 77.1376),
    "Shorapur": ("Yadgir", 16.5210, 76.7590),
    "Athani": ("Belagavi", 16.7260, 75.0640),
    "Gokak": ("Belagavi", 16.1667, 74.8333),
    "Chikkodi": ("Belagavi", 16.4290, 74.5870),
    "Jamkhandi": ("Bagalkote", 16.5040, 75.2910),
    "Badami": ("Bagalkote", 15.9186, 75.6761),
    "Sindhanur": ("Raichur", 15.7690, 76.7550),
    "Holenarasipur": ("Hassan", 12.7860, 76.2430),
    "Srirangapatna": ("Mandya", 12.4140, 76.7040),
    "Sandur": ("Ballari", 15.1000, 76.5500),
}

# Indic aliases match as substrings that start a word, and Latin aliases as
# whole words, so a few need false continuations blocked: ಮಂಡ್ಯ is safe, but
# "kolar" must not take "kolar road" (Bhopal) and ಗದಗ must not run into ಗದಗುಟ್ಟು.
ALIAS_BLOCKED_CONTINUATIONS = {
    "kolar": (" road",),
    "ಗದಗ": ("ುಟ್ಟ",),
    "ಕೋಲಾರ": (),
    "ಹಾಸನ": (),
    "udupi": (),
}

STATE_NAME = 'Karnataka'

# ── Karnataka centroid (fallback coordinates for towns without their own) ──
STATE_LAT = 15.3173
STATE_LNG = 75.7139
