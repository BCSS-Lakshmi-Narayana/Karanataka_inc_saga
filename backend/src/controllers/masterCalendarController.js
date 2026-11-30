const MasterCalendarEvent = require('../models/MasterCalendarEvent');

// ── Seed data: recurring Karnataka monitoring calendar ──────────
// Fixed-date state observances are exact; lunar festivals carry "Date varies
// each year" and should be re-dated annually by an operator. The client is the
// INC government (CM D. K. Shivakumar), so client-leadership dates are INC's.
const RECURRING_SEED = [
  { slNo: 1, occasion: 'New Year celebrations', date: '1 January', monitoringRange: '30 Dec – 2 Jan', keywords: 'New Year, Bengaluru, MG Road, Brigade Road, Koramangala, crowd, drunk driving, molestation, traffic', remarks: 'Law & order — Bengaluru crowds' },
  { slNo: 2, occasion: 'Yuva Nidhi anniversary', date: '12 January', monitoringRange: '11 Jan – 13 Jan', keywords: 'Yuva Nidhi, ಯುವನಿಧಿ, unemployment allowance, graduates, diploma holders', remarks: 'Guarantee scheme (launched 12 Jan 2024, Shivamogga)' },
  { slNo: 3, occasion: 'Makara Sankranti', date: '14 January', monitoringRange: '13 Jan – 15 Jan', keywords: 'Sankranti, ಸಂಕ್ರಾಂತಿ, ellu bella, kichchu haayisuvudu', remarks: 'Date may fall on 15 Jan' },
  { slNo: 4, occasion: 'Republic Day', date: '26 January', monitoringRange: '24 Jan – 28 Jan', keywords: 'Republic Day, 26 January, Manekshaw Parade Ground, Governor, tableau, national flag', remarks: 'High priority' },
  { slNo: 5, occasion: 'Mahatma Gandhi Punyatithi', date: '30 January', monitoringRange: '29 Jan – 31 Jan', keywords: 'Mahatma Gandhi, martyrdom', remarks: '' },
  { slNo: 6, occasion: 'Hampi Utsav', date: 'January/February', monitoringRange: 'Event duration', keywords: 'Hampi Utsav, ಹಂಪಿ ಉತ್ಸವ, Vijayanagara, Hosapete', remarks: 'State cultural festival — date varies' },
  { slNo: 7, occasion: 'Karnataka Legislature — Budget Session', date: 'February – March', monitoringRange: 'Session duration', keywords: 'Vidhana Soudha, budget, Karnataka budget, guarantee allocation, Governor address, walkout, question hour', remarks: 'CM presents the budget — date varies each year' },
  { slNo: 8, occasion: 'Maha Shivaratri', date: 'February/March', monitoringRange: '± 1 day', keywords: 'Maha Shivaratri, ಶಿವರಾತ್ರಿ, Murudeshwar, Gokarna, Shiva, temple', remarks: 'Date varies each year' },
  { slNo: 9, occasion: 'Holi', date: 'March', monitoringRange: '± 2 days', keywords: 'Holi, colours, Hubballi, Dharwad', remarks: 'North Karnataka — date varies' },
  { slNo: 10, occasion: 'Ugadi (Kannada New Year)', date: 'March/April', monitoringRange: '± 2 days', keywords: 'Ugadi, ಯುಗಾದಿ, bevu bella, Kannada new year', remarks: 'High priority — date varies' },
  { slNo: 11, occasion: 'Bengaluru Karaga', date: 'March/April', monitoringRange: 'Festival duration', keywords: 'Karaga, ಕರಗ, Dharmaraya Swamy temple, Thigala, Bengaluru', remarks: 'Chaitra Purnima — date varies' },
  { slNo: 12, occasion: 'Ramzan / Eid-ul-Fitr', date: 'March/April', monitoringRange: '± 2 days', keywords: 'Ramzan, Eid-ul-Fitr, Eid, Idgah', remarks: 'Date varies each year' },
  { slNo: 13, occasion: 'Dr. B.R. Ambedkar Jayanti', date: '14 April', monitoringRange: '13 Apr – 15 Apr', keywords: 'Ambedkar Jayanti, reservation, internal reservation, ಒಳ ಮೀಸಲಾತಿ, SC', remarks: 'Dalit politics' },
  { slNo: 14, occasion: 'Basava Jayanti', date: 'April/May', monitoringRange: '± 2 days', keywords: 'Basava Jayanti, ಬಸವ ಜಯಂತಿ, Basavanna, Lingayat, Veerashaiva, Kudalasangama', remarks: 'Lingayat politics — date varies (Akshaya Tritiya)' },
  { slNo: 15, occasion: 'Chief Minister D. K. Shivakumar birthday', date: '15 May', monitoringRange: '14 May – 16 May', keywords: 'DK Shivakumar birthday, ಡಿಕೆ ಶಿವಕುಮಾರ್ ಹುಟ್ಟುಹಬ್ಬ, DKS, Kanakapura', remarks: 'Client leadership' },
  { slNo: 16, occasion: 'Congress government anniversary (2023 mandate)', date: '20 May', monitoringRange: '19 May – 21 May', keywords: 'Congress government anniversary, guarantees, report card, Siddaramaiah, DK Shivakumar', remarks: 'Client — INC government sworn in 20 May 2023' },
  { slNo: 17, occasion: 'Shivakumar ministry anniversary', date: '3 June', monitoringRange: '2 Jun – 4 Jun', keywords: 'DK Shivakumar, CM, anniversary, report card, cabinet', remarks: 'Client leadership — sworn in 3 Jun 2026' },
  { slNo: 18, occasion: 'Shakti scheme anniversary', date: '11 June', monitoringRange: '10 Jun – 12 Jun', keywords: 'Shakti scheme, ಶಕ್ತಿ ಯೋಜನೆ, free bus travel, women, KSRTC, BMTC', remarks: 'Guarantee scheme (launched 11 Jun 2023)' },
  { slNo: 19, occasion: 'Nadaprabhu Kempegowda Jayanti', date: '27 June', monitoringRange: '26 Jun – 28 Jun', keywords: 'Kempegowda Jayanti, ಕೆಂಪೇಗೌಡ ಜಯಂತಿ, Bengaluru founder, Vokkaliga', remarks: 'Vokkaliga politics — the CM\'s community' },
  { slNo: 20, occasion: 'Monsoon — floods, roads, Bengaluru waterlogging', date: 'June – September', monitoringRange: 'Whole season', keywords: 'flood, landslide, Kodagu, Dakshina Kannada, Bengaluru rain, waterlogging, potholes, ರಸ್ತೆ ಗುಂಡಿ, power cut, dengue', remarks: 'Civic-grievance peak' },
  { slNo: 21, occasion: 'Bakrid (Eid-ul-Adha)', date: 'June', monitoringRange: '± 2 days', keywords: 'Eid-ul-Adha, Bakrid, cattle slaughter', remarks: 'Date varies — cattle law sensitivity' },
  { slNo: 22, occasion: 'Muharram', date: 'June/July', monitoringRange: '± 2 days', keywords: 'Muharram, Ashura', remarks: 'Date varies each year' },
  { slNo: 23, occasion: 'Karnataka Legislature — Monsoon Session', date: 'July', monitoringRange: 'Session duration', keywords: 'Vidhana Soudha, monsoon session, question hour, adjournment, walkout', remarks: 'Date varies each year' },
  { slNo: 24, occasion: 'Cauvery water-sharing window', date: 'August – October', monitoringRange: 'Continuous', keywords: 'Cauvery, ಕಾವೇರಿ, CWMA, CWRC, Tamil Nadu, KRS, Mekedatu, Mandya farmers, bandh', remarks: 'Deficit-monsoon flashpoint — highest sensitivity' },
  { slNo: 25, occasion: 'Varamahalakshmi Vratha', date: 'August', monitoringRange: '± 1 day', keywords: 'Varamahalakshmi, ವರಮಹಾಲಕ್ಷ್ಮಿ, flower prices', remarks: 'Date varies each year' },
  { slNo: 26, occasion: 'Siddaramaiah birthday', date: '12 August', monitoringRange: '11 Aug – 13 Aug', keywords: 'Siddaramaiah birthday, ಸಿದ್ದರಾಮಯ್ಯ ಹುಟ್ಟುಹಬ್ಬ, Siddaramotsava, Varuna', remarks: 'Client camp — former CM' },
  { slNo: 27, occasion: 'Independence Day', date: '15 August', monitoringRange: '13 Aug – 17 Aug', keywords: 'Independence Day, 15 August, Manekshaw Parade Ground, tricolour', remarks: 'High priority' },
  { slNo: 28, occasion: 'Gruha Lakshmi anniversary', date: '30 August', monitoringRange: '29 Aug – 31 Aug', keywords: 'Gruha Lakshmi, ಗೃಹಲಕ್ಷ್ಮಿ, 2000 rupees, women, DBT, pending instalments', remarks: 'Guarantee scheme (launched 30 Aug 2023, Mysuru)' },
  { slNo: 29, occasion: 'Ganesha Chaturthi', date: 'August/September', monitoringRange: '10 days', keywords: 'Ganesha Chaturthi, ಗಣೇಶ ಚತುರ್ಥಿ, Gowri Ganesha, visarjan, procession, Idgah Maidan', remarks: 'Communal sensitivity — date varies' },
  { slNo: 30, occasion: 'Mysuru Dasara (Nada Habba)', date: 'September/October', monitoringRange: '10 days', keywords: 'Mysuru Dasara, ಮೈಸೂರು ದಸರಾ, Jamboo Savari, Chamundi Hills, Nada Habba, inauguration', remarks: 'State festival — CM attends; high priority' },
  { slNo: 31, occasion: 'Gandhi Jayanti', date: '2 October', monitoringRange: '1 Oct – 3 Oct', keywords: 'Gandhi Jayanti, Mahatma Gandhi', remarks: '' },
  { slNo: 32, occasion: 'Maharshi Valmiki Jayanti', date: 'October', monitoringRange: '± 1 day', keywords: 'Valmiki Jayanti, ವಾಲ್ಮೀಕಿ ಜಯಂತಿ, Nayaka, ST reservation, Valmiki Corporation', remarks: 'ST politics — date varies' },
  { slNo: 33, occasion: 'Deepavali', date: 'October/November', monitoringRange: '± 2 days', keywords: 'Deepavali, ದೀಪಾವಳಿ, firecrackers, eye injuries, Minto hospital', remarks: 'Date varies each year' },
  { slNo: 34, occasion: 'Kannada Rajyotsava (State Formation Day)', date: '1 November', monitoringRange: '31 Oct – 5 Nov', keywords: 'Kannada Rajyotsava, ಕನ್ನಡ ರಾಜ್ಯೋತ್ಸವ, 1 November, Rajyotsava award, Kannada flag, Kannada signboards', remarks: 'High priority — state event; language & identity' },
  { slNo: 35, occasion: 'Tipu Jayanti', date: '10 November', monitoringRange: '9 Nov – 11 Nov', keywords: 'Tipu Jayanti, Tipu Sultan, ಟಿಪ್ಪು ಜಯಂತಿ', remarks: 'Not officially observed since 2019 — communal flashpoint' },
  { slNo: 36, occasion: 'Kanakadasa Jayanti', date: 'November', monitoringRange: '± 1 day', keywords: 'Kanakadasa Jayanti, ಕನಕದಾಸ ಜಯಂತಿ, Kuruba, Kaginele', remarks: 'Kuruba politics — Siddaramaiah\'s community; date varies' },
  { slNo: 37, occasion: 'Kambala season', date: 'November – March', monitoringRange: 'Season', keywords: 'Kambala, ಕಂಬಳ, buffalo race, Dakshina Kannada, Udupi', remarks: 'Coastal Karnataka — animal-rights litigation' },
  { slNo: 38, occasion: 'Karnataka Legislature — Winter Session, Belagavi', date: 'December', monitoringRange: 'Session duration', keywords: 'Suvarna Vidhana Soudha, Belagavi session, winter session, MES, border dispute, Maharashtra Ekikaran Samiti', remarks: 'Border-dispute protests — high sensitivity' },
  { slNo: 39, occasion: 'Babri demolition anniversary', date: '6 December', monitoringRange: '5 Dec – 7 Dec', keywords: 'Babri Masjid, anniversary', remarks: 'Sensitive date' },
  { slNo: 40, occasion: 'Datta Jayanti (Datta Peeta, Chikkamagaluru)', date: 'December', monitoringRange: '± 2 days', keywords: 'Datta Jayanti, Datta Peeta, Baba Budangiri, Chikkamagaluru, Datta Mala', remarks: 'Communal sensitivity — date varies' },
  { slNo: 41, occasion: 'Christmas', date: '25 December', monitoringRange: '24 Dec – 26 Dec', keywords: 'Christmas, church, St. Mary\'s Basilica, conversion, anti-conversion law', remarks: 'Conversion politics sensitive' },
  { slNo: 42, occasion: 'Kuvempu Jayanti (Vishwa Manava Dina)', date: '29 December', monitoringRange: '28 Dec – 30 Dec', keywords: 'Kuvempu, ಕುವೆಂಪು, Vishwa Manava Dina, Kuppalli', remarks: 'Kannada identity' },
];

// Ensure recurring seed events exist in the DB (replaces old data with updated list)
const seedRecurringEvents = async () => {
  try {
    // Remove old seed data and re-insert the current seed list
    const existing = await MasterCalendarEvent.find({ isRecurring: true, createdBy: 'system' });
    const existingSlNos = new Set(existing.map(e => e.slNo));
    const seedSlNos = new Set(RECURRING_SEED.map(e => e.slNo));

    // Delete old system events whose slNo no longer exists in seed
    for (const evt of existing) {
      if (!seedSlNos.has(evt.slNo)) {
        await MasterCalendarEvent.deleteOne({ _id: evt._id });
      }
    }

    // Upsert all seed events
    for (const evt of RECURRING_SEED) {
      await MasterCalendarEvent.findOneAndUpdate(
        { isRecurring: true, slNo: evt.slNo },
        { $set: { ...evt, isRecurring: true, createdBy: 'system' } },
        { upsert: true, new: true }
      );
    }
    console.log(`[MasterCalendar] ${RECURRING_SEED.length} Karnataka recurring events seeded`);
  } catch (err) {
    console.error('[MasterCalendar] Seed error:', err.message);
  }
};

// ── CRUD controllers ──────────────────────────────────────

const listEvents = async (req, res) => {
  try {
    const { recurring } = req.query;
    const query = {};
    if (recurring === 'true') query.isRecurring = true;
    else if (recurring === 'false') query.isRecurring = false;

    const events = await MasterCalendarEvent.find(query).sort({ slNo: 1, createdAt: -1 });
    res.json(events);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createEvent = async (req, res) => {
  try {
    const { occasion, date, monitoringRange, keywords, remarks, isRecurring } = req.body;
    if (!occasion || !date) {
      return res.status(400).json({ message: 'Occasion and date are required' });
    }

    // Auto-assign slNo
    const maxDoc = await MasterCalendarEvent.findOne({ isRecurring: !!isRecurring })
      .sort({ slNo: -1 }).select('slNo').lean();
    const slNo = (maxDoc?.slNo || 0) + 1;

    const event = await MasterCalendarEvent.create({
      slNo,
      occasion,
      date,
      monitoringRange: monitoringRange || '',
      keywords: keywords || '',
      remarks: remarks || '',
      isRecurring: !!isRecurring,
      createdBy: req.user?.email || 'unknown'
    });

    res.status(201).json(event);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateEvent = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    const event = await MasterCalendarEvent.findOne({ id });
    if (!event) return res.status(404).json({ message: 'Event not found' });

    const allowedFields = ['occasion', 'date', 'monitoringRange', 'keywords', 'remarks'];
    for (const field of allowedFields) {
      if (updates[field] !== undefined) event[field] = updates[field];
    }
    await event.save();
    res.json(event);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteEvent = async (req, res) => {
  try {
    const { id } = req.params;
    const event = await MasterCalendarEvent.findOne({ id });
    if (!event) return res.status(404).json({ message: 'Event not found' });

    await MasterCalendarEvent.deleteOne({ id });
    res.json({ message: 'Event deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  seedRecurringEvents,
  listEvents,
  createEvent,
  updateEvent,
  deleteEvent
};
