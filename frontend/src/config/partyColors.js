/**
 * Party palette for Karnataka — the single source for every party colour in the UI
 * (maps, badges, dots, comparison cards). Keys are the party codes used in
 * src/data/stateMLAs.js and the backend roster.
 *
 * The client is the Indian National Congress (the ruling party), so INC leads
 * every legend. INC is sky blue, BJP saffron and JD(S) green, as on their
 * flags and on most Karnataka results maps. AAP (blue) is shown in indigo so
 * it stays distinct from INC on the map. KRPP, SKP, SDPI and BSP get distinct
 * hues for readability; they are UI choices, not official party colours.
 * JD(S) is keyed both as 'JD(S)' (the roster spelling) and 'JDS' (the
 * backend party id upper-cased), so partyStyle() resolves either.
 */
const JDS_STYLE = { hex: '#15803D', soft: '#DCFCE7', text: '#14532D', ring: '#22C55E', grad: 'from-green-500 to-green-700', badge: 'bg-green-100 text-green-800 border-green-300', dot: 'bg-green-700' };

export const PARTY_PALETTE = {
  INC:    { hex: '#0EA5E9', soft: '#E0F2FE', text: '#075985', ring: '#38BDF8', grad: 'from-sky-400 to-sky-600', badge: 'bg-sky-100 text-sky-700 border-sky-300', dot: 'bg-sky-500' },
  BJP:    { hex: '#F97316', soft: '#FFEDD5', text: '#9A3412', ring: '#FB923C', grad: 'from-orange-400 to-orange-600', badge: 'bg-orange-100 text-orange-700 border-orange-300', dot: 'bg-orange-500' },
  'JD(S)': JDS_STYLE,
  JDS:    JDS_STYLE,
  AAP:    { hex: '#4F46E5', soft: '#E0E7FF', text: '#3730A3', ring: '#6366F1', grad: 'from-indigo-500 to-indigo-700', badge: 'bg-indigo-100 text-indigo-700 border-indigo-300', dot: 'bg-indigo-600' },
  KRPP:   { hex: '#DB2777', soft: '#FCE7F3', text: '#9D174D', ring: '#EC4899', grad: 'from-pink-500 to-pink-700', badge: 'bg-pink-100 text-pink-700 border-pink-300', dot: 'bg-pink-600' },
  SKP:    { hex: '#CA8A04', soft: '#FEF9C3', text: '#854D0E', ring: '#EAB308', grad: 'from-yellow-500 to-yellow-700', badge: 'bg-yellow-100 text-yellow-800 border-yellow-300', dot: 'bg-yellow-600' },
  SDPI:   { hex: '#0F766E', soft: '#CCFBF1', text: '#134E4A', ring: '#14B8A6', grad: 'from-teal-500 to-teal-700', badge: 'bg-teal-100 text-teal-800 border-teal-300', dot: 'bg-teal-700' },
  BSP:    { hex: '#1D4ED8', soft: '#DBEAFE', text: '#1E3A8A', ring: '#3B82F6', grad: 'from-blue-600 to-blue-800', badge: 'bg-blue-100 text-blue-800 border-blue-300', dot: 'bg-blue-700' },
  IND:    { hex: '#64748B', soft: '#F1F5F9', text: '#334155', ring: '#94A3B8', grad: 'from-slate-400 to-slate-600', badge: 'bg-slate-100 text-slate-700 border-slate-300', dot: 'bg-slate-500' },
  VACANT: { hex: '#D4D4D8', soft: '#F4F4F5', text: '#52525B', ring: '#A1A1AA', grad: 'from-zinc-300 to-zinc-400', badge: 'bg-zinc-100 text-zinc-500 border-zinc-300 border-dashed', dot: 'bg-zinc-300' },
};

export const DEFAULT_PARTY_STYLE = PARTY_PALETTE.IND;

/* Legend / tab order: the ruling party (client) first, then the opposition. */
// Parties with more than two seats in the current (2023) assembly:
// INC 135 · BJP 66 · JD(S) 19 at the 2023 count. KRPP (1, merged into the
// BJP in 2024), SKP (1), IND, AAP, SDPI, BSP and VACANT are left out of the
// legend but PARTY_PALETTE still carries every code so partyStyle() keeps
// working wherever they appear in data.
export const PARTY_ORDER = ['INC', 'BJP', 'JD(S)'];

export const PARTY_FULL_NAMES = {
  INC: 'Indian National Congress',
  BJP: 'Bharatiya Janata Party',
  'JD(S)': 'Janata Dal (Secular)',
  JDS: 'Janata Dal (Secular)',
  AAP: 'Aam Aadmi Party',
  KRPP: 'Kalyana Rajya Pragathi Paksha',
  SKP: 'Sarvodaya Karnataka Paksha',
  SDPI: 'Social Democratic Party of India',
  BSP: 'Bahujan Samaj Party',
  IND: 'Independent',
  VACANT: 'Vacant seat',
};

export const partyStyle = (party) =>
  PARTY_PALETTE[String(party || '').trim().toUpperCase()] || DEFAULT_PARTY_STYLE;
