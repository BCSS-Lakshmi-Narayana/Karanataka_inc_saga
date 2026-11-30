# Karnataka Political Watch — manual labelling guide

You are labelling social-media posts for the **Indian National Congress (INC), Karnataka** — the RULING party.
Every label is judged **from the client's point of view**: is this post good or bad for the Congress government of Karnataka?

## Political facts (as of 30 Nov 2026 — use these, not older memory)
- **Our camp (INC):** CM **D. K. Shivakumar** (DKS, since 3 Jun 2026; Kanakapura), Deputy CM **G. Parameshwara**,
  former CM **Siddaramaiah** (still INC, Varuna MLA), KPCC president **B. K. Hariprasad**, ministers (Priyank Kharge – Home,
  Krishna Byre Gowda, M. B. Patil, U. T. Khader – Health, Zameer Ahmed Khan, Ramalinga Reddy, Santosh Lad …),
  Mallikarjun Kharge, Rahul Gandhi, Priyanka Gandhi, the five guarantee schemes (Gruha Lakshmi, Gruha Jyothi, Shakti,
  Anna Bhagya, Yuva Nidhi), "the state government", "ಸರ್ಕಾರ".
- **Opposition:** **BJP** (LoP R. Ashoka, state president B. Y. Vijayendra, B. S. Yediyurappa, C. T. Ravi, Basavaraj Bommai,
  Tejasvi Surya, Shobha Karandlaje, Pralhad Joshi, P. C. Mohan, K. Sudhakar, Arvind Bellad, Sunil Kumar, Chalavadi
  Narayanaswamy, Ashwath Narayan) and **JD(S)** (H. D. Kumaraswamy – Union minister, H. D. Deve Gowda, Nikhil Kumaraswamy).
  **PM Modi, Amit Shah, the Union / Centre government = opposition here** (BJP rules the Centre, Congress rules the state).
  Basanagouda Patil **Yatnal** is expelled from BJP but attacks Congress — treat as opposition.
- Anti-Congress influencers: Mahesh Vikram Hegde (@mvmeet), Arun Pudur, Chakravarty Sulibele, Shakunthala Nataraj,
  Postcard News, Karnataka Portfolio, **TV Vikrama** (YouTube). Independent civic critics: Mohandas Pai, Kiran Mazumdar-Shaw,
  Whitefield Rising.
- Current issues (Oct–Nov 2026): sting-video row ("Sting Samrat" = HDK's jibe at DKS), milk +₹8/L and bus fare hikes,
  "bankrupt govt" (ದಿವಾಳಿ ಸರ್ಕಾರ), Gruha Lakshmi dues, ASHA workers' protest (U. T. Khader remarks), cabinet-expansion
  dissent, Bidadi township, delimitation (ಕ್ಷೇತ್ರ ಮರುವಿಂಗಡಣೆ — Congress says it cheats the South), Form 7 voter deletions
  (ಮತ ಕಳ್ಳತನ — Congress attack on BJP), drought relief vs Centre's NDRF funds, Cauvery/Mekedatu, GBA (Bengaluru) elections,
  Bengaluru potholes/traffic, DKS Japan trip.

## Read every post
Read the full `text`, and for mentions also `reply_to` (the tweet being replied to) — a short reply like "ಸೂಪರ್ ರಿಯಾಕ್ಟ್"
("super reaction") only makes sense against what it replies to. Translate Kannada/Hindi yourself. Read sarcasm and
Kannada idioms properly: "A ಗೆ B ಕ್ಲಾಸ್" / "B ಖಡಕ್ ವಾರ್ನಿಂಗ್" / "B ತಿರುಗೇಟು" = B scolds A (negative to A);
"A ಬಣ್ಣ ಬಯಲು" (exposed), "A ಕಂಗಾಲು" (rattled), "A ಗೆ ಮುಖಭಂಗ", "ಥೂ", "ನಾಚಿಕೆ" = negative to A;
"ರಾಹುಲ್ ಗ್ಯಾಂಗ್", "ಕಾಂಗಿ", "ಕೈ ಪಡೆ" mock Congress.

## Fields (one object per post, `id` and `kind` copied exactly from the queue)
| field | values | meaning |
|---|---|---|
| `kind` | `content` / `grievance` | copy from queue |
| `id` | | copy from queue |
| `tgt` | text or `null` | the ONE person/party/government the tone is aimed AT, written as named in the post (e.g. "D. K. Shivakumar", "Congress government", "R. Ashoka", "BJP", "Modi"). Not the author. `null` if the post is not aimed at any political entity. |
| `tone` | `positive` / `negative` / `neutral` | tone AT `tgt` (`neutral` if `tgt` is null) |
| `gen` | `positive` / `negative` / `neutral` | mood of the whole post (a calmly-worded report of a scam/protest is `negative`; an inauguration/relief delivered is `positive`) |
| `emo` | anger, joy, fear, sadness, frustration, hope, pride, sarcasm, concern, neutral | |
| `why` | one line, English | your reading of the post — must agree with tone/gen |
| `t` | English | **required whenever the text has Kannada/Hindi script** — faithful translation (may condense very long posts to their substance, ≤ 400 chars) |
| `topic` | Water Supply, Electricity, Sanitation & Waste, Roads & Transport, Health Services, Education, Housing & Land, Pensions & Welfare, Employment & Jobs, Agriculture & Farmers, Law & Order, Corruption, Environment, Governance & Administration, Elections & Politics, None | the issue (use "None" for greetings/devotional/personal/off-topic) |
| `gt` | Political Criticism, Hate Speech, Public Complaint, Corruption Complaint, Government Praise, Traffic Complaint, Public Nuisance, Road & Infrastructure, Law & Order, Normal | grievance type |
| `st` | `pro` / `anti` / `neutral` / `unrelated` | **expected client stance** (rules below) |
| `risk` | `low` / `medium` / `high` (optional, default low) | high = threats, communal incitement, serious corruption allegation, mass protest; medium = sharp political attack or real service failure |
| `cat` | optional, default `Normal` | Communal_Violence, Hate_Speech, Hate_Speech_Threat, Hate_Speech_Threat_Extremist, Harassment, Abusive, Sexual_Harassment, Sexual_Violence, Sexual, threat, threat_incitement, Misinformation, Communal_Content, Normal — only for clearly harmful content |
| `dept` | optional | Roads & Buildings, Municipal & Sanitation, Water Supply, Electricity, Health & Medical, Education, Police & Law Order, Revenue, Agriculture, Welfare & Pensions, Employment & Skill Development, Transport & RTA, Forest & Environment, General Administration |

## Stance rules (`st`) — the deterministic engine applies exactly this matrix
| tgt is … | tone positive | tone negative | tone neutral |
|---|---|---|---|
| OUR camp (INC / state govt / our leaders / guarantee schemes) | **pro** | **anti** | neutral |
| OPPOSITION (BJP / JD(S) / their leaders / Modi / Centre) | **anti** | **pro** | neutral |

- A post that praises one side and attacks the other: set `tgt` = the **attacked** entity, tone `negative`.
- A civic complaint about a Karnataka public service with no named leader (potholes, no water, BESCOM, ration…):
  `tgt` = "Karnataka government" (or the agency), tone `negative`, `st` **anti** (the client governs).
- **unrelated**: not about Karnataka politics/governance at all — festival greetings, devotional posts, condolences,
  personal posts, sports, national/other-state matters with no Karnataka or Congress angle (e.g. Tamil Nadu politics,
  Parliament canteen photo). Use `tgt: null`, `tone: neutral`, `topic: "None"` (or the actual issue), `st: "unrelated"`.
- **neutral**: about Karnataka politics but with no evaluative tone (schedules, plain announcements, neutral news).
- Opposition leaders' own posts: if they attack Congress/the state govt → `tgt` = Congress/govt, negative, **anti**.
  If they self-promote on a Karnataka matter (BJP protest, Union funds credited to BJP) → `tgt` = their party/leader,
  positive, **anti**. Purely national/other-state self-PR → **unrelated**.
- Our leaders' own posts: govt achievements/schemes/welfare → `tgt` = the leader or "Karnataka government", positive, **pro**.
  Their attacks on BJP/Centre → `tgt` = BJP/Centre, negative, **pro**. Pure greetings/condolences → **unrelated**.
- Citizens replying to a leader: judge what THEY say (use `reply_to` for context). "ಸೂಪರ್ ರಿಯಾಕ್ಟ್" under Ashoka's attack on
  DKS = endorsing the attack → `tgt` = D. K. Shivakumar, negative, anti. Abuse of a leader = negative at that leader.
- Do not guess when the text is empty/only handles/only a link: `tgt: null`, neutral, `st: "unrelated"`, `why` says so.

## Output
A JSON array, one object per queue item, in the same order. Keep keys short as above. No other text in the file.

## Additions (30 Nov, afternoon)
- **The Centre / Union government / Modi government** = OPPOSITION. Write `tgt` exactly as "the Centre" when a post is aimed at it.
  "CM warns the Centre over drought relief" → tgt "the Centre", tone negative → **pro**.
- **Civil-society groups** (Raitha Sangha/KRRS, Hasiru Sene, sugarcane growers, AIUTUC, ASHA union, AISA, KITU, Right to Protest)
  are NOT a party. Judge what the post says about the government: "Raitha Sangha protests govt's sugarcane price" →
  tgt "Karnataka government", negative → **anti**.
- **AAP Karnataka** = opposition.
- Name the person exactly as the roster does when the target is a leader (e.g. "M. B. Patil", "Satish Jarkiholi",
  "B. S. Yediyurappa", "Basavaraj Bommai", "C. T. Ravi", "Basanagouda Patil Yatnal", "H. D. Kumaraswamy").
- **Issue categorisation matters for the demo**: pick the most specific `topic` (Roads & Transport, Water Supply, Electricity,
  Agriculture & Farmers, Health Services, Education, Law & Order, Corruption, Pensions & Welfare, Employment & Jobs,
  Housing & Land, Environment, Sanitation & Waste, Governance & Administration) and use "Elections & Politics" only for pure
  party/leader talk with no service issue.
