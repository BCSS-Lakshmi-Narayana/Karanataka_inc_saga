// AUTO-GENERATED — do not edit by hand.
// Karnataka 2024 Lok Sabha results — 28 seats (INC 9, BJP 17, JD(S) 2). No change since June 2024 (checked 30 Nov 2026).
// Source: ECI General Election 2024 results (results.eci.gov.in/PcResultGenJune2024), Karnataka.
//
// `lsId` matches the keys of backend/src/data/state_ls_to_ac.json.

export const STATE_MPS = [
  {
    "lsId": "chikkodi",
    "lsName": "Chikkodi",
    "mp": "Priyanka Jarkiholi",
    "party": "INC",
    "alliance": "INDIA"
  },
  {
    "lsId": "belgaum",
    "lsName": "Belgaum",
    "mp": "Jagadish Shettar",
    "party": "BJP",
    "alliance": "NDA"
  },
  {
    "lsId": "uttarakannada",
    "lsName": "Uttara Kannada",
    "mp": "Vishweshwar Hegde Kageri",
    "party": "BJP",
    "alliance": "NDA"
  },
  {
    "lsId": "bagalkot",
    "lsName": "Bagalkot",
    "mp": "P. C. Gaddigoudar",
    "party": "BJP",
    "alliance": "NDA"
  },
  {
    "lsId": "bijapur",
    "lsName": "Bijapur",
    "mp": "Ramesh Jigajinagi",
    "party": "BJP",
    "alliance": "NDA"
  },
  {
    "lsId": "gulbarga",
    "lsName": "Gulbarga",
    "mp": "Radhakrishna Doddamani",
    "party": "INC",
    "alliance": "INDIA"
  },
  {
    "lsId": "raichur",
    "lsName": "Raichur",
    "mp": "G. Kumar Naik",
    "party": "INC",
    "alliance": "INDIA"
  },
  {
    "lsId": "bidar",
    "lsName": "Bidar",
    "mp": "Sagar Khandre",
    "party": "INC",
    "alliance": "INDIA"
  },
  {
    "lsId": "koppal",
    "lsName": "Koppal",
    "mp": "K. Rajashekar Basavaraj Hitnal",
    "party": "INC",
    "alliance": "INDIA"
  },
  {
    "lsId": "haveri",
    "lsName": "Haveri",
    "mp": "Basavaraj Bommai",
    "party": "BJP",
    "alliance": "NDA"
  },
  {
    "lsId": "dharwad",
    "lsName": "Dharwad",
    "mp": "Pralhad Joshi",
    "party": "BJP",
    "alliance": "NDA"
  },
  {
    "lsId": "bellary",
    "lsName": "Bellary",
    "mp": "E. Tukaram",
    "party": "INC",
    "alliance": "INDIA"
  },
  {
    "lsId": "chitradurga",
    "lsName": "Chitradurga",
    "mp": "Govind Karjol",
    "party": "BJP",
    "alliance": "NDA"
  },
  {
    "lsId": "davanagere",
    "lsName": "Davanagere",
    "mp": "Prabha Mallikarjun",
    "party": "INC",
    "alliance": "INDIA"
  },
  {
    "lsId": "shimoga",
    "lsName": "Shimoga",
    "mp": "B. Y. Raghavendra",
    "party": "BJP",
    "alliance": "NDA"
  },
  {
    "lsId": "udupichikmagalur",
    "lsName": "Udupi Chikmagalur",
    "mp": "Kota Srinivas Poojary",
    "party": "BJP",
    "alliance": "NDA"
  },
  {
    "lsId": "hassan",
    "lsName": "Hassan",
    "mp": "Shreyas M. Patel",
    "party": "INC",
    "alliance": "INDIA"
  },
  {
    "lsId": "tumkur",
    "lsName": "Tumkur",
    "mp": "V. Somanna",
    "party": "BJP",
    "alliance": "NDA"
  },
  {
    "lsId": "bangalorerural",
    "lsName": "Bangalore Rural",
    "mp": "C. N. Manjunath",
    "party": "BJP",
    "alliance": "NDA"
  },
  {
    "lsId": "chikkballapur",
    "lsName": "Chikkballapur",
    "mp": "K. Sudhakar",
    "party": "BJP",
    "alliance": "NDA"
  },
  {
    "lsId": "kolar",
    "lsName": "Kolar",
    "mp": "M. Mallesh Babu",
    "party": "JD(S)",
    "alliance": "NDA"
  },
  {
    "lsId": "bangalorenorth",
    "lsName": "Bangalore North",
    "mp": "Shobha Karandlaje",
    "party": "BJP",
    "alliance": "NDA"
  },
  {
    "lsId": "bangalorecentral",
    "lsName": "Bangalore Central",
    "mp": "P. C. Mohan",
    "party": "BJP",
    "alliance": "NDA"
  },
  {
    "lsId": "bangaloresouth",
    "lsName": "Bangalore South",
    "mp": "Tejasvi Surya",
    "party": "BJP",
    "alliance": "NDA"
  },
  {
    "lsId": "mandya",
    "lsName": "Mandya",
    "mp": "H. D. Kumaraswamy",
    "party": "JD(S)",
    "alliance": "NDA"
  },
  {
    "lsId": "dakshinakannada",
    "lsName": "Dakshina Kannada",
    "mp": "Captain Brijesh Chowta",
    "party": "BJP",
    "alliance": "NDA"
  },
  {
    "lsId": "mysore",
    "lsName": "Mysore",
    "mp": "Yaduveer Krishnadatta Chamaraja Wadiyar",
    "party": "BJP",
    "alliance": "NDA"
  },
  {
    "lsId": "chamarajanagar",
    "lsName": "Chamarajanagar",
    "mp": "Sunil Bose",
    "party": "INC",
    "alliance": "INDIA"
  }
];

const normalize = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');

export const MP_BY_LS_ID = STATE_MPS.reduce((acc, m) => {
  acc[m.lsId] = m;
  return acc;
}, {});

const MP_BY_LS_NAME = STATE_MPS.reduce((acc, m) => {
  acc[normalize(m.lsName)] = m;
  return acc;
}, {});

export const getMpByLsId = (lsId) => MP_BY_LS_ID[normalize(lsId)] || null;

export const getMpByLsName = (name) => MP_BY_LS_NAME[normalize(name)] || null;

export default STATE_MPS;
