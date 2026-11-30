/**
 * agendaThemes — event and policy themes the topic classifier does not
 * separate out, matched on the post text (English, Hindi, Hinglish).
 *
 * The classifier files posts under broad topics ("Governance & Administration",
 * "Agriculture & Farmers"). Reviewers asked what the conversation was actually
 * about — paddy procurement, Rajyotsav, Naxalism, an employees' pay campaign —
 * so these are counted alongside the topics in the client reports
 * (services/politicalReportService). A post can match more than one theme.
 *
 * `issue` groups critical posts into the grievance a reader recognises: the
 * classifier files the same assistant-teacher pay demand under Education,
 * Pensions & Welfare and Employment, so the report groups criticism by what
 * the post says (theme first, then topic). `owner` is the department that
 * would answer it.
 *
 * Patterns are deliberately specific: a theme that matches everything says
 * nothing. Hindi words are matched whole, with (?<![ऀ-ॿ]), because
 * \b does not work on Devanagari: a bare धान also matched प्रधानमंत्री, समाधान
 * and संविधान, and सौर matched सौरभ, which inflated the paddy and energy counts.
 * ऊर्जा counts only in an energy-sector phrase: "नई ऊर्जा का संचार" (new
 * zeal) is the commonest use in political posts and is not about energy. Themes with too few posts are dropped by the report.
 */
module.exports = [
    { key: 'paddy', label: 'Paddy procurement', rx: /(?<![ऀ-ॿ])धान|paddy|dhan kharidi|\bmsp\b/i,
        issue: 'Paddy procurement', owner: 'Food and Agriculture departments' },
    { key: 'rajyotsav', label: 'Rajyotsav / Foundation Day', rx: /राज्योत्सव|rajyotsav|स्थापना दिवस|foundation day/i },
    { key: 'naxal', label: 'Naxalism and security', rx: /नक्सल|naxal|माओवाद|maoist|आत्मसमर्पण|surrender/i },
    { key: 'investment', label: 'Investment and energy', rx: /(?<![ऀ-ॿ])निवेश|investment|(हरित|स्वच्छ|सौर|नवीकरणीय|पवन|ताप)\s?ऊर्जा|ऊर्जा\s?(क्षेत्र|क्षमता|विजन|नीति|शिखर|आत्मनिर्भरता|जरूरत|उत्पादन|संयंत्र|परियोजना|राहत)|\benergy (sector|policy|capacity|summit|vision)|renewable|green energy|सोलर|\bsolar\b/i },
    { key: 'mining', label: 'Mining and minerals', rx: /खनिज|खनन|mining|mineral|कोयला खदान|coal mine|कोल ब्लॉक|coal block/i,
        issue: 'Mining', owner: 'Mineral Resources department' },
    { key: 'teacher_pay', label: "Teachers' pay anomaly", rx: /वेतन[_ ]?विसंगति|क्रमोन्नति|सहायक[_ ]?शिक्षक|assistant teacher/i,
        issue: "Government employees' pay", owner: 'School Education and Finance departments' },
    { key: 'employee_da', label: "Employees' DA and arrears", rx: /महंगाई भत्ता|महंगाई भत्ते|(?<![ऀ-ॿ])डीए(?![ऀ-ॿ])|\bDA\b|arrears|एरियर/,
        issue: "Government employees' pay", owner: 'Finance department' },
    { key: 'tribal', label: 'Tribal pride / Janjatiya Gaurav', rx: /जनजातीय गौरव|janjatiya gaurav|बिरसा मुंडा|birsa munda/i },
];
