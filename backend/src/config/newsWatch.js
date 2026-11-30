/**
 * newsWatch — offline developments tracked through news headlines (all
 * monitored outlets in the state, not only headlines naming the leader).
 *
 * Social posts show what people say online; strikes, pay orders and the
 * assembly calendar show up first in the news. Each item counts headlines in
 * the report window and keeps the latest ones as evidence. `issue` links an
 * item to the online issue it feeds (services/politicalReportService).
 *
 * Hindi words are matched whole (no \b in Devanagari), as in agendaThemes.
 */
module.exports = [
    { key: 'patwari', label: 'Patwari strike', rx: /पटवारी[^।|]{0,60}(हड़ताल|आंदोलन|निलंब|धरना)|(हड़ताल|आंदोलन|निलंब|धरना)[^।|]{0,60}पटवारी|patwari strike/i,
        issue: 'Paddy procurement', group: 'workforce', owner: 'Revenue department' },
    { key: 'employees_da', label: "Employees' DA and arrears", rx: /महंगाई भत्त|(?<![ऀ-ॿ])डीए(?![ऀ-ॿ])|\bDA\b|एरियर/,
        issue: "Government employees' pay", group: 'workforce', owner: 'Finance department' },
    { key: 'teachers_vsk', label: "Teachers' VSK-app attendance", rx: /वीएसके|\bVSK\b|विद्या समीक्षा केंद्र/i, issue: "Government employees' pay", group: 'workforce',
        owner: 'School Education department' },
    // Recruitment, not pay: a separate demand.
    { key: 'ded', label: 'D.Ed candidates protest', rx: /डी\.?\s?एड|\bD\.?\s?Ed\b/i, issue: null, group: 'workforce', owner: 'School Education department' },
    { key: 'transport', label: "Truck drivers' strike", rx: /(ट्रक|ड्राइवर|चालक)[^।|]{0,40}हड़ताल|हड़ताल[^।|]{0,40}(ट्रक|ड्राइवर|चालक)/,
        issue: 'Paddy procurement', group: 'workforce', owner: 'Transport and Food departments' },
    { key: 'session', label: 'Assembly winter session', rx: /शीतकालीन सत्र|winter session/i, group: 'calendar' },
    { key: 'ucc', label: 'Uniform Civil Code', rx: /समान नागरिक संहिता|\bUCC\b|uniform civil code/i, group: 'calendar' },
];
