# Full re-review — Karnataka, client = INC government (Dec 2026)

READ EVERY ITEM YOURSELF (translate Kannada/Hindi/Tamil mentally). Each item shows its current label (cur_stance, cur_topic). Keep it when right, correct it when wrong. Do not label with keyword rules or scripts; a script may only read the input and write/validate your output.

## Context
CLIENT = ruling INC government of Karnataka. CM D. K. Shivakumar (DKS, @DKShivakumar, @CMofKarnataka; Kanakapura) since 3 Jun 2026. OUR CAMP: INC, Siddaramaiah (former CM, Varuna), DCM G. Parameshwara, KPCC president B. K. Hariprasad, ministers (Priyank Kharge, Krishna Byre Gowda, M. B. Patil, Madhu Bangarappa, Zameer Ahmed, Satish Jarkiholi, Chaluvarayaswamy, U. T. Khader, Ramalinga Reddy...), national INC (Rahul Gandhi, Kharge, Priyanka). The STATE GOVT, its departments, BBMP/GBA, state police and schemes (guarantees, Gruha Lakshmi, Shakti...) are "us".
OPPOSITION: BJP (Vijayendra, R. Ashoka, Chalavadi Narayanaswamy, Pralhad Joshi, Shobha Karandlaje, Tejasvi Surya, C. T. Ravi, Yediyurappa, Bommai, Munirathna, Byrathi Basavaraj, Araga Jnanendra, Yashpal Suvarna, Harish Poonja, Janardhana Reddy, Ramesh Jarkiholi...), JD(S) (H. D. Kumaraswamy, Deve Gowda, Nikhil, G. T. Devegowda, H. D. Revanna), Modi / Union govt / NDA, Amit Shah.
LIVE ISSUES: Delimitation Bill (vote 1 Dec 2026; INC opposes, JD(S)/BJP back it) and Bhadra canal water (farmers blame the state govt / Madhu Bangarappa).

## stance (effect on the INC government) — ONE of
- pro_target — praises/defends INC, DKS, the state govt, its schemes/leaders. INCLUDES our leaders' own posts about their work or achievements.
- pro_target_indirect — attacks/exposes BJP, JD(S), Union govt or opposition leaders without attacking us. INCLUDES opposing the Delimitation Bill or BJP's intent on it.
- anti_target — criticises, mocks or complains about INC, DKS, Siddaramaiah, the state govt, ministers, departments, civic failures, police; a citizen complaint that blames the state = anti_target. INCLUDES posts mocking INC/Rahul over delimitation, and farmers/opposition blaming the state over Bhadra water.
- anti_target_indirect — praises BJP/JD(S)/Modi/opposition without attacking us. INCLUDES opposition leaders' own self-promotion/event posts and posts backing the Delimitation Bill.
- neutral — plain factual news or information with no claim, announcements, polite requests with no blame, genuinely balanced posts.
- unrelated — not about Karnataka politics/governance, its leaders or the two live issues: other states with no Karnataka angle, films, cricket, a different person who shares a name, spam, AND pure birthday wishes / festival greetings / condolences / tributes / religious posts with no political or governance content.

## Fixed rules for borderline cases (apply them the same way everywhere)
1. News headline that relays a political CLAIM or ATTACK → the stance of that claim (e.g. "Ashoka: Khader spoke arrogantly" → anti_target; "Priyank Kharge calls the Bill a BJP conspiracy" → pro_target_indirect). Headline with only facts, no claim → neutral.
2. A news report of a criminal case/FIR against a leader with no comment → neutral.
3. Government department/official handle announcing a scheme or release → neutral, unless it is framed as credit to the government (then pro_target).
4. Sarcasm counts by its meaning. In replies judge THIS text (reply_to is context only).

## topic — ONE of
Elections & Politics, Governance & Administration, Employment & Jobs, Health Services, Roads & Transport, Law & Order, Corruption, Education, Agriculture & Farmers, Pensions & Welfare, Water Supply, Electricity, Housing & Land, Environment, Sanitation & Waste.
Pick the concrete issue (bribe → Corruption, potholes → Roads & Transport, ASHA pay → Health Services, Bhadra canal → Agriculture & Farmers, delimitation → Elections & Politics). For unrelated items use Governance & Administration as a placeholder.

## Output
A JSON array, one entry per input item, SAME ORDER:
{ "kind": <copy>, "id": <copy>, "stance": <one of the six>, "topic": <one of the 15>, "why": "8–20 words" }
Validate: parses, same count and order, ids/kinds copied, values in the allowed lists.
Reply with: count, how many stances you changed vs cur_stance, stance distribution, unrelated count, and 3 notable corrections.
