# Hand-labelling guide — Karnataka political monitoring (Nov 2026)

You label social posts by READING EACH ONE YOURSELF. Do not label with keyword rules or scripts. A script may only read the input file and write/validate your output.

## Context (facts as of 30 Nov 2026)
CLIENT = the ruling Indian National Congress (INC) government of Karnataka.
- OUR CAMP (INC): CM D. K. Shivakumar (DKS, @DKShivakumar, @CMofKarnataka; Kanakapura) since 3 Jun 2026; Siddaramaiah (former CM, MLA Varuna); Deputy CM G. Parameshwara (Koratagere); KPCC president B. K. Hariprasad; ministers Priyank Kharge (Chittapur), Krishna Byre Gowda (Byatarayanapura), M. B. Patil (Babaleshwar), Madhu Bangarappa (Soraba; Shivamogga district minister), Zameer Ahmed Khan, Satish Jarkiholi, Chaluvarayaswamy, U. T. Khader etc.; national INC (Rahul Gandhi, Mallikarjun Kharge, Priyanka Gandhi, K. C. Venugopal).
- OPPOSITION: BJP (B. Y. Vijayendra state president, R. Ashoka LoP Assembly, Chalavadi Narayanaswamy LoP Council, Pralhad Joshi, Shobha Karandlaje, Tejasvi Surya, C. T. Ravi, Yediyurappa, Bommai, Yatnal), JD(S) (H. D. Kumaraswamy Union Minister/Mandya MP, H. D. Deve Gowda, Nikhil Kumaraswamy), PM Modi / Union govt / NDA, Amit Shah.
- LIVE ISSUE 1 — Delimitation Bill: Delimitation (Second) Bill 2026 + constitutional amendment (uniform 50% rise in Lok Sabha seats, Karnataka 28→42) tabled 30 Nov, vote 1 Dec. INC opposes; JD(S)/Deve Gowda back it.
- LIVE ISSUE 2 — Bhadra canal water: Bhadra command-area farmers (KRRS, Hasiru Sene) demand a 20-day release to Bhadra canals; tractor rally and road blockades in Shivamogga/Davanagere; they blame the state govt and minister Madhu Bangarappa.

## Output: one label per input item, same order
Write a JSON array to the output path you are given. Each entry:
```
{ "kind": <copy>, "id": <copy>,
  "stance": "pro_target"|"pro_target_indirect"|"anti_target"|"anti_target_indirect"|"neutral"|"unrelated",
  "st": "pro"|"anti"|"neutral"|"unrelated",          // coarse form of stance (pro_* → pro, anti_* → anti)
  "tgt": who the sentiment is aimed at, as written (person/party/govt), or null,
  "tone": "positive"|"negative"|"neutral",           // tone AT tgt
  "gen": "positive"|"negative"|"neutral",            // mood of the whole post
  "emo": anger|joy|fear|sadness|frustration|hope|pride|sarcasm|concern|neutral,
  "topic": one of: Elections & Politics, Governance & Administration, Employment & Jobs, Health Services, Roads & Transport, Law & Order, Corruption, Education, Agriculture & Farmers, Pensions & Welfare, Water Supply, Electricity, Housing & Land, Environment, Sanitation & Waste,
  "gt": one of: Political Criticism, Hate Speech, Public Complaint, Corruption Complaint, Government Praise, Traffic Complaint, Public Nuisance, Road & Infrastructure, Law & Order, Normal,
  "cat": "Normal" unless clearly Abusive / Hate_Speech / Communal_Content / Misinformation / Harassment / threat,
  "t": English translation — REQUIRED whenever the text contains any Indic script (Kannada, Hindi, Tamil, Telugu...); keep it faithful, ≤ 400 chars,
  "why": one line, 8–20 words, what the post says and why that stance }
```

## Stance = effect on the client (INC Karnataka / DKS govt)
- pro_target: praises/defends INC, DKS, the state govt, its schemes or leaders. (tgt = that INC person/party/govt, tone positive)
- pro_target_indirect: attacks BJP / JD(S) / Union govt / opposition leaders without attacking us. (tgt = opposition, tone negative)
- anti_target: criticises, mocks or complains about INC, DKS, the state govt, its ministers, departments or civic failures (BBMP/GBA, police, water, roads under the state). A citizen complaint tagged to a minister that blames them = anti_target. (tgt = INC side, tone negative)
- anti_target_indirect: praises BJP / JD(S) / Modi / opposition without directly attacking us; opposition leaders' self-promotion. (tgt = opposition, tone positive)
- neutral: plain news, announcements, polite requests without blame, balanced, or information. (tone neutral, or tgt null)
- unrelated: NOT about Karnataka politics/governance, its leaders, or the two live issues — e.g. cricket, films, another person who shares a name (a different "Patil", "Vijayendra", "Parameshwara"), other states' politics with no Karnataka angle, spam.
Consistency the validator enforces: if tone is "neutral" and tgt is set, stance must be neutral or unrelated. Keep tgt/tone consistent with the stance as shown above.
Sarcasm counts by its real meaning. In reply threads judge what THIS text says (reply_to / quoted are context).
Delimitation: posts opposing the Bill or exposing BJP/Union intent are pro_target_indirect (or pro_target if they praise INC's stand); posts backing the Bill or praising Modi/Deve Gowda for it are anti_target_indirect; posts mocking INC/Rahul over it are anti_target; plain reports are neutral.
Bhadra: farmers/opposition blaming the state govt or Madhu Bangarappa = anti_target; govt announcing a water release = neutral (or pro_target if framed as credit); purely factual storage/dam data = neutral.

## Finish
Validate that your file parses, has exactly one entry per input item in the same order, every field is in its allowed list, and every Indic-script item has "t". Reply with: count, stance distribution, number unrelated, and 3 judgement calls worth checking.
