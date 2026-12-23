/*
 * "Documents to check" page (/documents): what to check before buying, renting or taking a property on
 * bhogya (lease) in Karnataka. General guidance written from the state's rules as of 2025-26, not legal advice.
 * Each document can have a sample paper (data/docSamples.js). Every text has English (en) and Kannada (kn).
 *
 * for:   the listing types it matters for (sale / rent / lease)
 * types: property categories it matters for when buying; missing = every kind
 * must:  true = always needed; false = only in some cases (the `when` text says which)
 */

export const GUIDE_TABS = [
  { value: 'sale', en: 'Buying', kn: 'ಖರೀದಿ' },
  { value: 'rent', en: 'Renting', kn: 'ಬಾಡಿಗೆ' },
  { value: 'lease', en: 'Bhogya / lease', kn: 'ಭೋಗ್ಯ' },
];

export const OFFICIAL_SITES = {
  kaveri: { name: 'Kaveri Online', kn: 'ಕಾವೇರಿ ಆನ್‌ಲೈನ್', url: 'https://kaveri.karnataka.gov.in',
    en: 'EC, certified copies of deeds, guidance value, registration', knUse: 'ಇಸಿ, ಪತ್ರಗಳ ದೃಢೀಕೃತ ಪ್ರತಿ, ಮಾರ್ಗಸೂಚಿ ದರ, ನೋಂದಣಿ' },
  bhoomi: { name: 'Bhoomi land records', kn: 'ಭೂಮಿ', url: 'https://landrecords.karnataka.gov.in',
    en: 'RTC (Pahani), mutation (MR)', knUse: 'ಪಹಣಿ (ಆರ್‌ಟಿಸಿ), ಮ್ಯುಟೇಷನ್' },
  mojini: { name: 'Mojini (survey)', kn: 'ಮೋಜಿಣಿ', url: 'https://bhoomojini.karnataka.gov.in',
    en: 'Survey sketches, 11E sketch, podi', knUse: 'ಸರ್ವೆ ನಕ್ಷೆ, 11ಇ ನಕ್ಷೆ, ಪೋಡಿ' },
  eaasthi: { name: 'e-Aasthi', kn: 'ಇ-ಆಸ್ತಿ', url: 'https://eaasthi.karnataka.gov.in',
    en: 'e-Khata in towns and cities', knUse: 'ಪಟ್ಟಣ ಮತ್ತು ನಗರಗಳ ಇ-ಖಾತಾ' },
  bbmp: { name: 'Bengaluru e-Khata', kn: 'ಬೆಂಗಳೂರು ಇ-ಖಾತಾ', url: 'https://bbmpeaasthi.karnataka.gov.in',
    en: 'e-Khata in Bengaluru city', knUse: 'ಬೆಂಗಳೂರು ನಗರದ ಇ-ಖಾತಾ' },
  eswathu: { name: 'e-Swathu', kn: 'ಇ-ಸ್ವತ್ತು', url: 'https://eswathu.karnataka.gov.in',
    en: 'Village property records (Form 9 / 11)', knUse: 'ಗ್ರಾಮ ಪಂಚಾಯಿತಿ ಆಸ್ತಿ ದಾಖಲೆ (ನಮೂನೆ 9 / 11)' },
  rera: { name: 'Karnataka RERA', kn: 'ಕರ್ನಾಟಕ ರೇರಾ', url: 'https://rera.karnataka.gov.in',
    en: 'New apartment and layout projects', knUse: 'ಹೊಸ ಅಪಾರ್ಟ್‌ಮೆಂಟ್ ಮತ್ತು ಬಡಾವಣೆ ಯೋಜನೆಗಳು' },
  ecourts: { name: 'eCourts', kn: 'ಇ-ಕೋರ್ಟ್ಸ್', url: 'https://services.ecourts.gov.in',
    en: 'Court cases by name or survey number', knUse: 'ಹೆಸರು ಅಥವಾ ಸರ್ವೆ ನಂಬರ್‌ನಿಂದ ನ್ಯಾಯಾಲಯ ಪ್ರಕರಣಗಳು' },
  igr: { name: 'Stamps & Registration Dept.', kn: 'ನೋಂದಣಿ ಮತ್ತು ಮುದ್ರಾಂಕ ಇಲಾಖೆ', url: 'https://igr.karnataka.gov.in',
    en: 'Fees, rules and Sub-Registrar offices', knUse: 'ಶುಲ್ಕ, ನಿಯಮ ಮತ್ತು ಉಪ ನೋಂದಣಾಧಿಕಾರಿ ಕಚೇರಿಗಳು' },
};

const ALL = ['sale', 'rent', 'lease'];
const URBAN = ['apartment', 'house', 'commercial', 'plot'];

export const DOCUMENTS = [
  {
    id: 'title', for: ['sale', 'lease'], must: true, sample: 'saleDeed',
    en: 'Sale deed & title chain (mother deed)', kn: 'ಕ್ರಯ ಪತ್ರ ಮತ್ತು ಹಕ್ಕಿನ ಸರಪಳಿ (ಮೂಲ ಪತ್ರ)',
    why: {
      en: 'Proves the seller owns the property, and how it came to them over the years.',
      kn: 'ಮಾರಾಟಗಾರರೇ ಆಸ್ತಿಯ ಮಾಲೀಕರು ಮತ್ತು ಅದು ಅವರಿಗೆ ಹೇಗೆ ಬಂದಿತು ಎಂಬುದಕ್ಕೆ ಇದೇ ಪುರಾವೆ.',
    },
    where: {
      en: 'Originals from the seller. Certified copies from the Sub-Registrar office or Kaveri Online.',
      kn: 'ಮೂಲ ಪ್ರತಿಗಳು ಮಾರಾಟಗಾರರ ಬಳಿ. ದೃಢೀಕೃತ ಪ್ರತಿಗಳು ಉಪ ನೋಂದಣಾಧಿಕಾರಿ ಕಚೇರಿ ಅಥವಾ ಕಾವೇರಿ ಆನ್‌ಲೈನ್‌ನಲ್ಲಿ.',
    },
    sites: ['kaveri'],
    check: [
      { en: 'The seller’s name is on the latest registered deed.', kn: 'ಇತ್ತೀಚಿನ ನೋಂದಾಯಿತ ಪತ್ರದಲ್ಲಿ ಮಾರಾಟಗಾರರ ಹೆಸರೇ ಇರಬೇಕು.' },
      { en: 'Earlier deeds go back at least 30 years without a gap, to the mother deed.', kn: 'ಹಿಂದಿನ ಪತ್ರಗಳು ಕನಿಷ್ಠ 30 ವರ್ಷಗಳವರೆಗೆ, ಮೂಲ ಪತ್ರದವರೆಗೆ, ಯಾವುದೇ ಅಂತರವಿಲ್ಲದೆ ಇರಬೇಕು.' },
      { en: 'Survey or site number, measurements and boundaries are the same in every deed.', kn: 'ಸರ್ವೆ ಅಥವಾ ನಿವೇಶನ ಸಂಖ್ಯೆ, ಅಳತೆ ಮತ್ತು ಚಕ್ಕುಬಂದಿ ಎಲ್ಲಾ ಪತ್ರಗಳಲ್ಲಿ ಒಂದೇ ಇರಬೇಕು.' },
      { en: 'Each deed carries the Sub-Registrar’s registration number. See the originals, not only photocopies.', kn: 'ಪ್ರತಿ ಪತ್ರದಲ್ಲಿ ಉಪ ನೋಂದಣಾಧಿಕಾರಿಯ ನೋಂದಣಿ ಸಂಖ್ಯೆ ಇರಬೇಕು. ಜೆರಾಕ್ಸ್ ಮಾತ್ರವಲ್ಲ, ಮೂಲ ಪ್ರತಿಗಳನ್ನು ನೋಡಿ.' },
      { en: 'If the seller got it by inheritance, gift or partition, see that deed or order too.', kn: 'ಪಿತ್ರಾರ್ಜಿತ, ದಾನ ಅಥವಾ ವಿಭಾಗದಿಂದ ಬಂದಿದ್ದರೆ ಆ ಪತ್ರ ಅಥವಾ ಆದೇಶವನ್ನೂ ನೋಡಿ.' },
    ],
  },
  {
    id: 'ec', for: ['sale', 'lease'], must: true, sample: 'ec',
    en: 'Encumbrance Certificate (EC)', kn: 'ಋಣಭಾರ ಪ್ರಮಾಣ ಪತ್ರ (ಇಸಿ)',
    why: {
      en: 'Lists every registered sale, gift, mortgage and lease on the property, so hidden loans and double sales come to light.',
      kn: 'ಆಸ್ತಿಯ ಮೇಲಿನ ಎಲ್ಲಾ ನೋಂದಾಯಿತ ಮಾರಾಟ, ದಾನ, ಅಡಮಾನ ಮತ್ತು ಭೋಗ್ಯಗಳನ್ನು ತೋರಿಸುತ್ತದೆ. ಮುಚ್ಚಿಟ್ಟ ಸಾಲ, ಎರಡು ಬಾರಿ ಮಾರಾಟ ಇದರಿಂದ ತಿಳಿಯುತ್ತದೆ.',
    },
    where: {
      en: 'Kaveri Online or the Sub-Registrar office. Form 16 = nothing registered; Form 15 = registered transactions listed.',
      kn: 'ಕಾವೇರಿ ಆನ್‌ಲೈನ್ ಅಥವಾ ಉಪ ನೋಂದಣಾಧಿಕಾರಿ ಕಚೇರಿ. ನಮೂನೆ 16 = ಯಾವುದೇ ವ್ಯವಹಾರ ಇಲ್ಲ; ನಮೂನೆ 15 = ನೋಂದಾಯಿತ ವ್ಯವಹಾರಗಳ ಪಟ್ಟಿ.',
    },
    sites: ['kaveri'],
    check: [
      { en: 'Take it for at least the last 30 years, up to this month.', kn: 'ಕನಿಷ್ಠ ಕಳೆದ 30 ವರ್ಷಗಳಿಂದ ಈ ತಿಂಗಳವರೆಗಿನ ಇಸಿ ಪಡೆಯಿರಿ.' },
      { en: 'Every sale in the EC matches the deeds the seller showed you.', kn: 'ಇಸಿಯಲ್ಲಿರುವ ಪ್ರತಿ ಮಾರಾಟವೂ ಮಾರಾಟಗಾರರು ತೋರಿಸಿದ ಪತ್ರಗಳಿಗೆ ಹೊಂದಿಕೆಯಾಗಬೇಕು.' },
      { en: 'A mortgage (bank loan) must be followed by a registered release deed.', kn: 'ಅಡಮಾನ (ಬ್ಯಾಂಕ್ ಸಾಲ) ಇದ್ದರೆ ನಂತರ ನೋಂದಾಯಿತ ಬಿಡುಗಡೆ ಪತ್ರ ಇರಲೇಬೇಕು.' },
      { en: 'For bhogya: no other bhogya or lease registered for the same period.', kn: 'ಭೋಗ್ಯಕ್ಕೆ: ಅದೇ ಅವಧಿಗೆ ಬೇರೆ ಭೋಗ್ಯ ಅಥವಾ ಗುತ್ತಿಗೆ ನೋಂದಣಿಯಾಗಿರಬಾರದು.' },
      { en: 'EC shows only registered deeds, not court cases or unregistered agreements.', kn: 'ಇಸಿ ನೋಂದಾಯಿತ ಪತ್ರಗಳನ್ನು ಮಾತ್ರ ತೋರಿಸುತ್ತದೆ; ನ್ಯಾಯಾಲಯ ಪ್ರಕರಣ, ನೋಂದಣಿಯಾಗದ ಕರಾರುಗಳು ಇದರಲ್ಲಿ ಇರುವುದಿಲ್ಲ.' },
    ],
  },
  {
    id: 'khata', for: ALL, types: URBAN, must: true, sample: 'khata',
    en: 'e-Khata (Khata certificate & extract)', kn: 'ಇ-ಖಾತಾ (ಖಾತಾ ಪ್ರಮಾಣ ಪತ್ರ ಮತ್ತು ಉದ್ಧರಣ)',
    why: {
      en: 'The local body’s record of the property and its owner. Registration in Karnataka now needs the e-Khata.',
      kn: 'ಸ್ಥಳೀಯ ಸಂಸ್ಥೆಯಲ್ಲಿರುವ ಆಸ್ತಿ ಮತ್ತು ಮಾಲೀಕರ ದಾಖಲೆ. ಈಗ ಕರ್ನಾಟಕದಲ್ಲಿ ನೋಂದಣಿಗೆ ಇ-ಖಾತಾ ಬೇಕು.',
    },
    where: {
      en: 'Bengaluru: the city corporation’s e-Khata. Other towns and cities: e-Aasthi. Villages: the gram panchayat’s e-Swathu (Form 9 or 11).',
      kn: 'ಬೆಂಗಳೂರು: ನಗರ ಪಾಲಿಕೆಯ ಇ-ಖಾತಾ. ಇತರ ಪಟ್ಟಣ, ನಗರಗಳು: ಇ-ಆಸ್ತಿ. ಹಳ್ಳಿಗಳು: ಗ್ರಾಮ ಪಂಚಾಯಿತಿಯ ಇ-ಸ್ವತ್ತು (ನಮೂನೆ 9 ಅಥವಾ 11).',
    },
    sites: ['bbmp', 'eaasthi', 'eswathu'],
    check: [
      { en: 'Owner name is the seller’s (or landlord’s) name.', kn: 'ಮಾಲೀಕರ ಹೆಸರು ಮಾರಾಟಗಾರರ (ಅಥವಾ ಮನೆ ಮಾಲೀಕರ) ಹೆಸರೇ ಆಗಿರಬೇಕು.' },
      { en: 'Property ID, site area and built-up area match the deed.', kn: 'ಆಸ್ತಿ ಸಂಖ್ಯೆ (ಐಡಿ), ನಿವೇಶನದ ವಿಸ್ತೀರ್ಣ ಮತ್ತು ಕಟ್ಟಡದ ವಿಸ್ತೀರ್ಣ ಪತ್ರಕ್ಕೆ ಹೊಂದಿಕೆಯಾಗಬೇಕು.' },
      { en: 'A-Khata is regular. B-Khata means a deviation, such as an unapproved layout: loans and building approval can be harder.', kn: 'ಎ-ಖಾತಾ ಸಕ್ರಮ. ಬಿ-ಖಾತಾ ಎಂದರೆ ಅನುಮೋದನೆಯಿಲ್ಲದ ಬಡಾವಣೆಯಂತಹ ಲೋಪ ಇದೆ: ಸಾಲ, ಕಟ್ಟಡ ಅನುಮತಿ ಕಷ್ಟವಾಗಬಹುದು.' },
      { en: 'After buying, apply to transfer the Khata to your name.', kn: 'ಖರೀದಿಸಿದ ನಂತರ ಖಾತೆಯನ್ನು ನಿಮ್ಮ ಹೆಸರಿಗೆ ವರ್ಗಾಯಿಸಲು ಅರ್ಜಿ ಹಾಕಿ.' },
    ],
  },
  {
    id: 'tax', for: ALL, types: URBAN, must: true, sample: 'taxReceipt',
    en: 'Property tax paid receipts', kn: 'ಆಸ್ತಿ ತೆರಿಗೆ ಪಾವತಿ ರಸೀದಿಗಳು',
    why: {
      en: 'Unpaid tax stays with the property and passes to the new owner.',
      kn: 'ಬಾಕಿ ತೆರಿಗೆ ಆಸ್ತಿಗೇ ಅಂಟಿಕೊಂಡಿರುತ್ತದೆ; ಹೊಸ ಮಾಲೀಕರ ಮೇಲೆ ಬೀಳುತ್ತದೆ.',
    },
    where: { en: 'From the owner; also online on the city or town’s tax website.', kn: 'ಮಾಲೀಕರ ಬಳಿ; ನಗರ ಅಥವಾ ಪಟ್ಟಣದ ತೆರಿಗೆ ಜಾಲತಾಣದಲ್ಲೂ ಸಿಗುತ್ತದೆ.' },
    check: [
      { en: 'Paid up to the current year, in the owner’s name.', kn: 'ಮಾಲೀಕರ ಹೆಸರಿನಲ್ಲಿ ಈ ವರ್ಷದವರೆಗೆ ಪಾವತಿಯಾಗಿರಬೇಕು.' },
      { en: 'Property ID on the receipt is the same as on the e-Khata.', kn: 'ರಸೀದಿಯಲ್ಲಿನ ಆಸ್ತಿ ಸಂಖ್ಯೆ ಇ-ಖಾತಾದಲ್ಲಿರುವಂತೆಯೇ ಇರಬೇಕು.' },
      { en: 'No arrears or penalty shown.', kn: 'ಬಾಕಿ ಅಥವಾ ದಂಡ ಇರಬಾರದು.' },
    ],
  },
  {
    id: 'rtc', for: ['sale', 'lease'], types: ['agricultural', 'plot'], must: true, sample: 'rtc',
    en: 'RTC / Pahani and mutation (MR)', kn: 'ಪಹಣಿ (ಆರ್‌ಟಿಸಿ) ಮತ್ತು ಮ್ಯುಟೇಷನ್ (ಎಂ.ಆರ್)',
    why: {
      en: 'The government’s record of who owns and farms a survey number, its extent, loans and tenants. Mutation shows how each owner got it.',
      kn: 'ಸರ್ವೆ ನಂಬರಿನ ಮಾಲೀಕರು, ಸಾಗುವಳಿದಾರರು, ವಿಸ್ತೀರ್ಣ, ಸಾಲ ಮತ್ತು ಗೇಣಿದಾರರ ಸರ್ಕಾರಿ ದಾಖಲೆ. ಪ್ರತಿ ಮಾಲೀಕರಿಗೆ ಜಮೀನು ಹೇಗೆ ಬಂತು ಎಂದು ಮ್ಯುಟೇಷನ್ ತೋರಿಸುತ್ತದೆ.',
    },
    where: {
      en: 'Bhoomi online, the Nadakacheri or the Village Administrative Officer. For sites, the RTC of the land before conversion.',
      kn: 'ಭೂಮಿ ಆನ್‌ಲೈನ್, ನಾಡಕಚೇರಿ ಅಥವಾ ಗ್ರಾಮ ಆಡಳಿತ ಅಧಿಕಾರಿ. ನಿವೇಶನಕ್ಕೆ ಭೂ ಪರಿವರ್ತನೆಗೆ ಮುಂಚಿನ ಪಹಣಿ.',
    },
    sites: ['bhoomi'],
    check: [
      { en: 'Owner names and extent (acres-guntas) match the deed.', kn: 'ಮಾಲೀಕರ ಹೆಸರು ಮತ್ತು ವಿಸ್ತೀರ್ಣ (ಎಕರೆ-ಗುಂಟೆ) ಪತ್ರಕ್ಕೆ ಹೊಂದಿಕೆಯಾಗಬೇಕು.' },
      { en: 'B-kharab land belongs to the government (roads, tanks) and cannot be sold.', kn: 'ಬಿ-ಖರಾಬು ಸರ್ಕಾರದ ಜಮೀನು (ರಸ್ತೆ, ಕೆರೆ); ಅದನ್ನು ಮಾರಾಟ ಮಾಡುವಂತಿಲ್ಲ.' },
      { en: 'The liabilities column shows bank loans; they must be cleared.', kn: 'ಋಣ ಕಾಲಂ ಬ್ಯಾಂಕ್ ಸಾಲ ತೋರಿಸುತ್ತದೆ; ಅವು ತೀರುವಳಿಯಾಗಿರಬೇಕು.' },
      { en: 'No tenant or other person is shown cultivating the land.', kn: 'ಬೇರೆ ಗೇಣಿದಾರರು ಅಥವಾ ಸಾಗುವಳಿದಾರರ ಹೆಸರು ಇರಬಾರದು.' },
      { en: 'The mutation (MR) number that made the seller owner is backed by a deed or order, with no objection pending.', kn: 'ಮಾರಾಟಗಾರರನ್ನು ಮಾಲೀಕರನ್ನಾಗಿಸಿದ ಮ್ಯುಟೇಷನ್ ಸಂಖ್ಯೆಗೆ ಪತ್ರ ಅಥವಾ ಆದೇಶದ ಆಧಾರವಿರಬೇಕು; ಯಾವುದೇ ತಕರಾರು ಬಾಕಿ ಇರಬಾರದು.' },
    ],
  },
  {
    id: 'survey', for: ['sale'], types: ['agricultural', 'plot'], must: true, sample: 'survey',
    en: 'Survey sketch (Tippani, Podi, 11E sketch)', kn: 'ಸರ್ವೆ ನಕ್ಷೆ (ಟಿಪ್ಪಣಿ, ಪೋಡಿ, 11ಇ ನಕ್ಷೆ)',
    why: {
      en: 'Shows the exact shape, size and neighbours of the land, so you buy what you see on the ground.',
      kn: 'ಜಮೀನಿನ ನಿಖರ ಆಕಾರ, ಅಳತೆ ಮತ್ತು ಅಕ್ಕಪಕ್ಕದ ಸರ್ವೆ ನಂಬರ್‌ಗಳನ್ನು ತೋರಿಸುತ್ತದೆ. ನೆಲದ ಮೇಲೆ ನೋಡಿದ್ದನ್ನೇ ನೀವು ಖರೀದಿಸುತ್ತೀರಿ.',
    },
    where: { en: 'Survey department (ADLR office) or Mojini online.', kn: 'ಭೂಮಾಪನ ಇಲಾಖೆ (ಎಡಿಎಲ್‌ಆರ್ ಕಚೇರಿ) ಅಥವಾ ಮೋಜಿಣಿ ಆನ್‌ಲೈನ್.' },
    sites: ['mojini'],
    check: [
      { en: 'Have a licensed surveyor measure the land and match it with the sketch.', kn: 'ಪರವಾನಗಿ ಹೊಂದಿದ ಭೂಮಾಪಕರಿಂದ ಜಮೀನು ಅಳತೆ ಮಾಡಿಸಿ, ನಕ್ಷೆಯೊಂದಿಗೆ ಹೊಂದಿಸಿ ನೋಡಿ.' },
      { en: 'Buying only part of a survey number needs an 11E sketch for registration.', kn: 'ಸರ್ವೆ ನಂಬರಿನ ಒಂದು ಭಾಗ ಮಾತ್ರ ಖರೀದಿಸುವುದಾದರೆ ನೋಂದಣಿಗೆ 11ಇ ನಕ್ಷೆ ಬೇಕು.' },
      { en: 'Podi done means each owner’s share has its own hissa number.', kn: 'ಪೋಡಿ ಆಗಿದ್ದರೆ ಪ್ರತಿ ಮಾಲೀಕರ ಪಾಲಿಗೆ ಪ್ರತ್ಯೇಕ ಹಿಸ್ಸಾ ಸಂಖ್ಯೆ ಇರುತ್ತದೆ.' },
      { en: 'There is a road or recorded path to reach the land.', kn: 'ಜಮೀನು ತಲುಪಲು ರಸ್ತೆ ಅಥವಾ ದಾಖಲಾದ ದಾರಿ ಇರಬೇಕು.' },
    ],
  },
  {
    id: 'conversion', for: ['sale'], types: ['plot', 'house', 'commercial'], must: false, sample: 'conversion',
    en: 'Land conversion order (DC conversion)', kn: 'ಭೂ ಪರಿವರ್ತನೆ ಆದೇಶ (ಡಿಸಿ ಕನ್ವರ್ಷನ್)',
    when: { en: 'When the site or building is on land that was once farm land.', kn: 'ನಿವೇಶನ ಅಥವಾ ಕಟ್ಟಡ ಹಿಂದೆ ಕೃಷಿ ಭೂಮಿಯಾಗಿದ್ದ ಜಾಗದಲ್ಲಿದ್ದರೆ.' },
    why: {
      en: 'Farm land can be used for houses or shops only after it is converted under the Karnataka Land Revenue Act.',
      kn: 'ಕರ್ನಾಟಕ ಭೂ ಕಂದಾಯ ಕಾಯ್ದೆಯಡಿ ಪರಿವರ್ತನೆಯಾದ ನಂತರವೇ ಕೃಷಿ ಭೂಮಿಯನ್ನು ಮನೆ ಅಥವಾ ಅಂಗಡಿಗೆ ಬಳಸಬಹುದು.',
    },
    where: { en: 'Deputy Commissioner’s office of the district.', kn: 'ಜಿಲ್ಲಾಧಿಕಾರಿಗಳ ಕಚೇರಿ.' },
    check: [
      { en: 'The order covers this survey number and its full extent.', kn: 'ಆದೇಶ ಇದೇ ಸರ್ವೆ ನಂಬರ್ ಮತ್ತು ಅದರ ಪೂರ್ಣ ವಿಸ್ತೀರ್ಣಕ್ಕೆ ಅನ್ವಯಿಸಬೇಕು.' },
      { en: 'The purpose (residential or commercial) suits how you will use it.', kn: 'ಉದ್ದೇಶ (ವಸತಿ ಅಥವಾ ವಾಣಿಜ್ಯ) ನಿಮ್ಮ ಬಳಕೆಗೆ ಹೊಂದಿಕೆಯಾಗಬೇಕು.' },
      { en: 'Its conditions, such as the conversion fee, were met.', kn: 'ಪರಿವರ್ತನಾ ಶುಲ್ಕದಂತಹ ಷರತ್ತುಗಳು ಪೂರೈಸಿರಬೇಕು.' },
    ],
  },
  {
    id: 'layout', for: ['sale'], types: ['plot', 'house'], must: false, sample: 'layout',
    en: 'Approved layout plan & site release', kn: 'ಅನುಮೋದಿತ ಬಡಾವಣೆ ನಕ್ಷೆ ಮತ್ತು ನಿವೇಶನ ಬಿಡುಗಡೆ',
    when: { en: 'For a site or house in a layout.', kn: 'ಬಡಾವಣೆಯಲ್ಲಿರುವ ನಿವೇಶನ ಅಥವಾ ಮನೆಗೆ.' },
    why: {
      en: 'Sites in unapproved “revenue layouts” can’t get an A-Khata, building approval or easy loans.',
      kn: 'ಅನುಮೋದನೆಯಿಲ್ಲದ “ರೆವಿನ್ಯೂ ಬಡಾವಣೆ” ನಿವೇಶನಗಳಿಗೆ ಎ-ಖಾತಾ, ಕಟ್ಟಡ ಅನುಮತಿ, ಸುಲಭ ಸಾಲ ಸಿಗುವುದಿಲ್ಲ.',
    },
    where: {
      en: 'The planning authority: BDA, BMRDA, the local urban development authority or town planning office.',
      kn: 'ಯೋಜನಾ ಪ್ರಾಧಿಕಾರ: ಬಿಡಿಎ, ಬಿಎಂಆರ್‌ಡಿಎ, ಸ್ಥಳೀಯ ನಗರಾಭಿವೃದ್ಧಿ ಪ್ರಾಧಿಕಾರ ಅಥವಾ ನಗರ ಯೋಜನಾ ಕಚೇರಿ.',
    },
    check: [
      { en: 'The layout carries the authority’s approval number and seal.', kn: 'ಬಡಾವಣೆ ನಕ್ಷೆಯಲ್ಲಿ ಪ್ರಾಧಿಕಾರದ ಅನುಮೋದನಾ ಸಂಖ್ಯೆ ಮತ್ತು ಮುದ್ರೆ ಇರಬೇಕು.' },
      { en: 'Your site number is on the plan, with the same size.', kn: 'ನಿಮ್ಮ ನಿವೇಶನ ಸಂಖ್ಯೆ ಅದೇ ಅಳತೆಯೊಂದಿಗೆ ನಕ್ಷೆಯಲ್ಲಿರಬೇಕು.' },
      { en: 'It is not a park, civic amenity (CA) site or road on the plan.', kn: 'ಅದು ನಕ್ಷೆಯಲ್ಲಿ ಉದ್ಯಾನ, ನಾಗರಿಕ ಸೌಲಭ್ಯ (ಸಿಎ) ನಿವೇಶನ ಅಥವಾ ರಸ್ತೆ ಆಗಿರಬಾರದು.' },
      { en: 'The authority has released the site for sale.', kn: 'ಪ್ರಾಧಿಕಾರ ಆ ನಿವೇಶನವನ್ನು ಮಾರಾಟಕ್ಕೆ ಬಿಡುಗಡೆ ಮಾಡಿರಬೇಕು.' },
    ],
  },
  {
    id: 'plan', for: ['sale'], types: ['house', 'apartment', 'commercial'], must: true, sample: 'plan',
    en: 'Sanctioned building plan', kn: 'ಮಂಜೂರಾದ ಕಟ್ಟಡ ನಕ್ಷೆ',
    why: {
      en: 'Floors or parts built beyond the sanctioned plan can be fined or demolished.',
      kn: 'ಮಂಜೂರಾದ ನಕ್ಷೆಗಿಂತ ಹೆಚ್ಚು ಕಟ್ಟಿದ ಮಹಡಿ ಅಥವಾ ಭಾಗಕ್ಕೆ ದಂಡ ಅಥವಾ ತೆರವು ಆಗಬಹುದು.',
    },
    where: { en: 'The city corporation, municipality or planning authority that approved it.', kn: 'ಅನುಮತಿ ನೀಡಿದ ನಗರ ಪಾಲಿಕೆ, ನಗರಸಭೆ ಅಥವಾ ಯೋಜನಾ ಪ್ರಾಧಿಕಾರ.' },
    check: [
      { en: 'Number of floors built is the number sanctioned.', kn: 'ಕಟ್ಟಿರುವ ಮಹಡಿಗಳ ಸಂಖ್ಯೆ ಮಂಜೂರಾದಷ್ಟೇ ಇರಬೇಕು.' },
      { en: 'Open space around the building (setbacks) is as on the plan.', kn: 'ಕಟ್ಟಡದ ಸುತ್ತಲಿನ ಖಾಲಿ ಜಾಗ (ಸೆಟ್‌ಬ್ಯಾಕ್) ನಕ್ಷೆಯಂತೆಯೇ ಇರಬೇಕು.' },
      { en: 'Plan number and site number match the deed and e-Khata.', kn: 'ನಕ್ಷೆ ಸಂಖ್ಯೆ ಮತ್ತು ನಿವೇಶನ ಸಂಖ್ಯೆ ಪತ್ರ ಮತ್ತು ಇ-ಖಾತಾಕ್ಕೆ ಹೊಂದಿಕೆಯಾಗಬೇಕು.' },
    ],
  },
  {
    id: 'oc', for: ['sale'], types: ['house', 'apartment', 'commercial'], must: false, sample: 'oc',
    en: 'Occupancy Certificate (OC) & Completion Certificate', kn: 'ಸ್ವಾಧೀನ ಪ್ರಮಾಣ ಪತ್ರ (ಒಸಿ) ಮತ್ತು ಪೂರ್ಣಗೊಂಡ ಪ್ರಮಾಣ ಪತ್ರ',
    when: { en: 'For new buildings and apartments.', kn: 'ಹೊಸ ಕಟ್ಟಡ ಮತ್ತು ಅಪಾರ್ಟ್‌ಮೆಂಟ್‌ಗಳಿಗೆ.' },
    why: {
      en: 'Confirms the building was built as sanctioned and is fit to live in. Without it, power and water connections and loans can be difficult.',
      kn: 'ಕಟ್ಟಡವನ್ನು ಮಂಜೂರಾದಂತೆ ಕಟ್ಟಲಾಗಿದೆ, ವಾಸಕ್ಕೆ ಯೋಗ್ಯ ಎಂದು ಖಚಿತಪಡಿಸುತ್ತದೆ. ಇದಿಲ್ಲದೆ ವಿದ್ಯುತ್, ನೀರಿನ ಸಂಪರ್ಕ ಮತ್ತು ಸಾಲ ಕಷ್ಟವಾಗಬಹುದು.',
    },
    where: { en: 'Issued by the authority that sanctioned the plan.', kn: 'ನಕ್ಷೆ ಮಂಜೂರು ಮಾಡಿದ ಪ್ರಾಧಿಕಾರವೇ ನೀಡುತ್ತದೆ.' },
    check: [
      { en: 'Plan number on the OC is the sanctioned plan’s number.', kn: 'ಒಸಿಯಲ್ಲಿರುವ ನಕ್ಷೆ ಸಂಖ್ಯೆ ಮಂಜೂರಾದ ನಕ್ಷೆಯದೇ ಆಗಿರಬೇಕು.' },
      { en: 'Floors and number of homes match what is built.', kn: 'ಮಹಡಿಗಳು ಮತ್ತು ಮನೆಗಳ ಸಂಖ್ಯೆ ಕಟ್ಟಿರುವುದಕ್ಕೆ ಹೊಂದಿಕೆಯಾಗಬೇಕು.' },
    ],
  },
  {
    id: 'rera', for: ['sale'], types: ['apartment', 'plot'], must: false, sample: 'rera',
    en: 'RERA registration', kn: 'ರೇರಾ ನೋಂದಣಿ',
    when: { en: 'For a new apartment or a developer’s layout (over 500 sq m or more than 8 units).', kn: 'ಹೊಸ ಅಪಾರ್ಟ್‌ಮೆಂಟ್ ಅಥವಾ ಡೆವಲಪರ್ ಬಡಾವಣೆಗೆ (500 ಚ.ಮೀ.ಗಿಂತ ಹೆಚ್ಚು ಅಥವಾ 8ಕ್ಕಿಂತ ಹೆಚ್ಚು ಘಟಕಗಳು).' },
    why: {
      en: 'Registered projects must disclose approvals and completion dates and follow RERA rules; buyers can complain to RERA.',
      kn: 'ನೋಂದಾಯಿತ ಯೋಜನೆಗಳು ಅನುಮತಿಗಳು, ಪೂರ್ಣಗೊಳ್ಳುವ ದಿನಾಂಕವನ್ನು ತಿಳಿಸಬೇಕು ಮತ್ತು ರೇರಾ ನಿಯಮ ಪಾಲಿಸಬೇಕು; ಖರೀದಿದಾರರು ರೇರಾಗೆ ದೂರು ನೀಡಬಹುದು.',
    },
    where: { en: 'Karnataka RERA website: search the registration number.', kn: 'ಕರ್ನಾಟಕ ರೇರಾ ಜಾಲತಾಣ: ನೋಂದಣಿ ಸಂಖ್ಯೆಯಿಂದ ಹುಡುಕಿ.' },
    sites: ['rera'],
    check: [
      { en: 'The number on the brochure is on the RERA website, for this project.', kn: 'ಕರಪತ್ರದಲ್ಲಿರುವ ಸಂಖ್ಯೆ ರೇರಾ ಜಾಲತಾಣದಲ್ಲಿ ಇದೇ ಯೋಜನೆಗೆ ಇರಬೇಕು.' },
      { en: 'Promoter name and completion date match your agreement.', kn: 'ಪ್ರವರ್ತಕರ ಹೆಸರು ಮತ್ತು ಪೂರ್ಣಗೊಳ್ಳುವ ದಿನಾಂಕ ನಿಮ್ಮ ಕರಾರಿಗೆ ಹೊಂದಿಕೆಯಾಗಬೇಕು.' },
      { en: 'Look at the project’s progress updates and any complaints.', kn: 'ಯೋಜನೆಯ ಪ್ರಗತಿ ವರದಿ ಮತ್ತು ದೂರುಗಳನ್ನು ನೋಡಿ.' },
    ],
  },
  {
    id: 'builder', for: ['sale'], types: ['apartment'], must: false,
    en: 'Builder’s papers: JDA, deed of declaration, land share', kn: 'ಬಿಲ್ಡರ್ ದಾಖಲೆ: ಜಂಟಿ ಅಭಿವೃದ್ಧಿ ಒಪ್ಪಂದ, ಘೋಷಣಾ ಪತ್ರ, ಭೂ ಪಾಲು',
    when: { en: 'For a flat bought from a builder.', kn: 'ಬಿಲ್ಡರ್‌ನಿಂದ ಫ್ಲ್ಯಾಟ್ ಖರೀದಿಸುವಾಗ.' },
    why: {
      en: 'Shows the builder has the right to sell your flat and that you will own a share of the land under it.',
      kn: 'ನಿಮ್ಮ ಫ್ಲ್ಯಾಟ್ ಮಾರುವ ಹಕ್ಕು ಬಿಲ್ಡರ್‌ಗೆ ಇದೆ ಮತ್ತು ಕೆಳಗಿನ ಭೂಮಿಯಲ್ಲಿ ನಿಮಗೂ ಪಾಲು ಸಿಗುತ್ತದೆ ಎಂದು ತೋರಿಸುತ್ತದೆ.',
    },
    where: { en: 'From the builder; certified copies from the Sub-Registrar.', kn: 'ಬಿಲ್ಡರ್ ಬಳಿ; ದೃಢೀಕೃತ ಪ್ರತಿ ಉಪ ನೋಂದಣಾಧಿಕಾರಿ ಕಚೇರಿಯಲ್ಲಿ.' },
    check: [
      { en: 'The joint development agreement with the landowner is registered, and your flat is in the builder’s share.', kn: 'ಭೂಮಾಲೀಕರೊಂದಿಗಿನ ಜಂಟಿ ಅಭಿವೃದ್ಧಿ ಒಪ್ಪಂದ ನೋಂದಣಿಯಾಗಿರಬೇಕು; ನಿಮ್ಮ ಫ್ಲ್ಯಾಟ್ ಬಿಲ್ಡರ್ ಪಾಲಿನಲ್ಲಿರಬೇಕು.' },
      { en: 'A deed of declaration is registered under the Karnataka Apartment Ownership Act, 1972.', kn: 'ಕರ್ನಾಟಕ ಅಪಾರ್ಟ್‌ಮೆಂಟ್ ಮಾಲೀಕತ್ವ ಕಾಯ್ದೆ, 1972ರ ಅಡಿಯಲ್ಲಿ ಘೋಷಣಾ ಪತ್ರ ನೋಂದಣಿಯಾಗಿರಬೇಕು.' },
      { en: 'Your sale deed states your undivided share of the land (UDS).', kn: 'ನಿಮ್ಮ ಕ್ರಯ ಪತ್ರದಲ್ಲಿ ಭೂಮಿಯಲ್ಲಿನ ನಿಮ್ಮ ಅವಿಭಜಿತ ಪಾಲು (ಯುಡಿಎಸ್) ಬರೆದಿರಬೇಕು.' },
    ],
  },
  {
    id: 'heirs', for: ['sale', 'lease'], must: false, sample: 'familyTree',
    en: 'Family tree & consent of all heirs', kn: 'ವಂಶವೃಕ್ಷ ಮತ್ತು ಎಲ್ಲಾ ವಾರಸುದಾರರ ಒಪ್ಪಿಗೆ',
    when: { en: 'When the property came by inheritance (ancestral property).', kn: 'ಆಸ್ತಿ ಪಿತ್ರಾರ್ಜಿತವಾಗಿ ಬಂದಿದ್ದರೆ.' },
    why: {
      en: 'Every legal heir, including daughters, has a share. A heir who did not sign can claim it later.',
      kn: 'ಹೆಣ್ಣುಮಕ್ಕಳೂ ಸೇರಿದಂತೆ ಪ್ರತಿ ವಾರಸುದಾರರಿಗೂ ಪಾಲಿದೆ. ಸಹಿ ಹಾಕದ ವಾರಸುದಾರರು ನಂತರ ಹಕ್ಕು ಕೇಳಬಹುದು.',
    },
    where: { en: 'Family tree certificate from the Tahsildar or Nadakacheri; death certificates.', kn: 'ತಹಶೀಲ್ದಾರ್ ಅಥವಾ ನಾಡಕಚೇರಿಯಿಂದ ವಂಶವೃಕ್ಷ ಪ್ರಮಾಣ ಪತ್ರ; ಮರಣ ಪ್ರಮಾಣ ಪತ್ರಗಳು.' },
    check: [
      { en: 'Every living heir signs the sale, or has given up their share by a registered release deed.', kn: 'ಜೀವಂತವಿರುವ ಪ್ರತಿ ವಾರಸುದಾರರೂ ಮಾರಾಟಕ್ಕೆ ಸಹಿ ಹಾಕಬೇಕು, ಅಥವಾ ನೋಂದಾಯಿತ ಬಿಡುಗಡೆ ಪತ್ರದ ಮೂಲಕ ಪಾಲು ಬಿಟ್ಟುಕೊಟ್ಟಿರಬೇಕು.' },
      { en: 'Daughters, married or not, are in the family tree.', kn: 'ಮದುವೆಯಾದ ಅಥವಾ ಆಗದ ಹೆಣ್ಣುಮಕ್ಕಳೂ ವಂಶವೃಕ್ಷದಲ್ಲಿರಬೇಕು.' },
      { en: 'A minor’s share needs the court’s permission to sell.', kn: 'ಅಪ್ರಾಪ್ತರ ಪಾಲನ್ನು ಮಾರಲು ನ್ಯಾಯಾಲಯದ ಅನುಮತಿ ಬೇಕು.' },
    ],
  },
  {
    id: 'granted', for: ['sale'], types: ['agricultural', 'plot'], must: false,
    en: 'Granted land, PTCL and land reforms check', kn: 'ಮಂಜೂರಾದ ಜಮೀನು, ಪಿಟಿಸಿಎಲ್ ಮತ್ತು ಭೂಸುಧಾರಣೆ ಪರಿಶೀಲನೆ',
    when: { en: 'When the land was granted by the government or a land tribunal.', kn: 'ಜಮೀನನ್ನು ಸರ್ಕಾರ ಅಥವಾ ಭೂ ನ್ಯಾಯಮಂಡಳಿ ಮಂಜೂರು ಮಾಡಿದ್ದರೆ.' },
    why: {
      en: 'Granted land (Darkhast, Bagair Hukum and others) has conditions on sale. Under the PTCL Act, land granted to SC/ST families can’t be sold without government permission; such a sale is void.',
      kn: 'ಮಂಜೂರಾದ ಜಮೀನಿಗೆ (ದರಖಾಸ್ತು, ಬಗರ್ ಹುಕುಂ ಇತ್ಯಾದಿ) ಮಾರಾಟದ ಷರತ್ತುಗಳಿವೆ. ಪಿಟಿಸಿಎಲ್ ಕಾಯ್ದೆಯಂತೆ ಪರಿಶಿಷ್ಟ ಜಾತಿ/ಪಂಗಡದವರಿಗೆ ಮಂಜೂರಾದ ಜಮೀನನ್ನು ಸರ್ಕಾರದ ಅನುಮತಿಯಿಲ್ಲದೆ ಮಾರುವಂತಿಲ್ಲ; ಅಂತಹ ಮಾರಾಟ ಅಸಿಂಧು.',
    },
    where: { en: 'Grant certificate (saguvali chit) and Tahsildar’s office records.', kn: 'ಮಂಜೂರಾತಿ ಪತ್ರ (ಸಾಗುವಳಿ ಚೀಟಿ) ಮತ್ತು ತಹಶೀಲ್ದಾರ್ ಕಚೇರಿ ದಾಖಲೆಗಳು.' },
    check: [
      { en: 'The RTC and old records don’t show the land as granted, or the sale permission is attached.', kn: 'ಪಹಣಿ ಮತ್ತು ಹಳೆಯ ದಾಖಲೆಗಳಲ್ಲಿ ಮಂಜೂರಾದ ಜಮೀನು ಎಂದು ಇರಬಾರದು, ಅಥವಾ ಮಾರಾಟದ ಅನುಮತಿ ಜೊತೆಗಿರಬೇಕು.' },
      { en: 'Land given to tenants under the Land Reforms Act (Form 7 / 10) follows that order’s conditions.', kn: 'ಭೂಸುಧಾರಣಾ ಕಾಯ್ದೆಯಡಿ ಗೇಣಿದಾರರಿಗೆ ನೀಡಿದ ಜಮೀನು (ನಮೂನೆ 7 / 10) ಆ ಆದೇಶದ ಷರತ್ತುಗಳಿಗೆ ಒಳಪಟ್ಟಿರುತ್ತದೆ.' },
      { en: 'Since 2020, non-farmers may also buy farm land in Karnataka; limits on how much one family holds still apply.', kn: '2020ರಿಂದ ಕರ್ನಾಟಕದಲ್ಲಿ ಕೃಷಿಕರಲ್ಲದವರೂ ಕೃಷಿ ಭೂಮಿ ಖರೀದಿಸಬಹುದು; ಒಂದು ಕುಟುಂಬ ಹೊಂದಬಹುದಾದ ಮಿತಿ ಈಗಲೂ ಇದೆ.' },
    ],
  },
  {
    id: 'seller', for: ALL, must: true,
    en: 'Owner’s identity & authority (GPA)', kn: 'ಮಾಲೀಕರ ಗುರುತು ಮತ್ತು ಅಧಿಕಾರ (ಜಿಪಿಎ)',
    why: {
      en: 'Frauds often use a fake owner or an old power of attorney.',
      kn: 'ವಂಚನೆಗಳಲ್ಲಿ ಹೆಚ್ಚಾಗಿ ನಕಲಿ ಮಾಲೀಕರು ಅಥವಾ ಹಳೆಯ ಅಧಿಕಾರ ಪತ್ರ (ಜಿಪಿಎ) ಬಳಕೆಯಾಗುತ್ತದೆ.',
    },
    where: { en: 'Aadhaar, PAN and photos of each owner; the registered power of attorney if someone acts for them.', kn: 'ಪ್ರತಿ ಮಾಲೀಕರ ಆಧಾರ್, ಪ್ಯಾನ್ ಮತ್ತು ಭಾವಚಿತ್ರ; ಬೇರೆಯವರು ವ್ಯವಹರಿಸುತ್ತಿದ್ದರೆ ನೋಂದಾಯಿತ ಅಧಿಕಾರ ಪತ್ರ.' },
    check: [
      { en: 'Meet every owner in person; names and photos match the IDs and the papers.', kn: 'ಪ್ರತಿ ಮಾಲೀಕರನ್ನೂ ಖುದ್ದಾಗಿ ಭೇಟಿಯಾಗಿ; ಹೆಸರು, ಭಾವಚಿತ್ರ ಗುರುತಿನ ಚೀಟಿ ಮತ್ತು ದಾಖಲೆಗಳಿಗೆ ಹೊಂದಿಕೆಯಾಗಬೇಕು.' },
      { en: 'A power of attorney must be registered and still valid (the owner alive). A GPA alone does not make anyone the owner.', kn: 'ಅಧಿಕಾರ ಪತ್ರ ನೋಂದಣಿಯಾಗಿರಬೇಕು, ಈಗಲೂ ಊರ್ಜಿತವಾಗಿರಬೇಕು (ಮಾಲೀಕರು ಜೀವಂತ). ಜಿಪಿಎ ಒಂದರಿಂದಲೇ ಯಾರೂ ಮಾಲೀಕರಾಗುವುದಿಲ್ಲ.' },
      { en: 'For a company or trust, a board resolution allowing the sale.', kn: 'ಕಂಪನಿ ಅಥವಾ ಟ್ರಸ್ಟ್ ಆಗಿದ್ದರೆ ಮಾರಾಟಕ್ಕೆ ಅನುಮತಿಸುವ ಆಡಳಿತ ಮಂಡಳಿಯ ನಿರ್ಣಯ.' },
    ],
  },
  {
    id: 'loan', for: ['sale', 'lease'], must: false,
    en: 'Loan closure letter & release deed', kn: 'ಸಾಲ ತೀರುವಳಿ ಪತ್ರ ಮತ್ತು ಬಿಡುಗಡೆ ಪತ್ರ',
    when: { en: 'When the EC or RTC shows a loan on the property.', kn: 'ಇಸಿ ಅಥವಾ ಪಹಣಿಯಲ್ಲಿ ಆಸ್ತಿಯ ಮೇಲೆ ಸಾಲ ಕಂಡುಬಂದರೆ.' },
    why: {
      en: 'Until the loan is closed, the bank holds the original deeds and has a claim on the property.',
      kn: 'ಸಾಲ ತೀರುವವರೆಗೆ ಮೂಲ ಪತ್ರಗಳು ಬ್ಯಾಂಕ್ ಬಳಿ ಇರುತ್ತವೆ ಮತ್ತು ಆಸ್ತಿಯ ಮೇಲೆ ಬ್ಯಾಂಕ್‌ಗೆ ಹಕ್ಕಿರುತ್ತದೆ.',
    },
    where: { en: 'From the lending bank.', kn: 'ಸಾಲ ನೀಡಿದ ಬ್ಯಾಂಕ್‌ನಿಂದ.' },
    check: [
      { en: 'The bank’s no-dues letter and the returned original deeds.', kn: 'ಬ್ಯಾಂಕ್‌ನ ಬಾಕಿ ಇಲ್ಲದ ಪತ್ರ ಮತ್ತು ಹಿಂತಿರುಗಿಸಿದ ಮೂಲ ಪತ್ರಗಳು.' },
      { en: 'If the loan is closed with your money at the sale, pay the bank directly and get the release registered.', kn: 'ಮಾರಾಟದ ಹಣದಿಂದ ಸಾಲ ತೀರಿಸುವುದಾದರೆ ನೇರವಾಗಿ ಬ್ಯಾಂಕ್‌ಗೆ ಪಾವತಿಸಿ, ಬಿಡುಗಡೆ ಪತ್ರ ನೋಂದಾಯಿಸಿಕೊಳ್ಳಿ.' },
    ],
  },
  {
    id: 'court', for: ['sale', 'lease'], must: true,
    en: 'Court cases & land acquisition', kn: 'ನ್ಯಾಯಾಲಯ ಪ್ರಕರಣ ಮತ್ತು ಭೂಸ್ವಾಧೀನ',
    why: {
      en: 'A pending case or an acquisition notice for a road or project can stop you from using the property.',
      kn: 'ಬಾಕಿ ಇರುವ ಪ್ರಕರಣ ಅಥವಾ ರಸ್ತೆ, ಯೋಜನೆಗಾಗಿ ಭೂಸ್ವಾಧೀನ ಅಧಿಸೂಚನೆ ಇದ್ದರೆ ನೀವು ಆಸ್ತಿ ಬಳಸಲು ಆಗದಿರಬಹುದು.',
    },
    where: { en: 'eCourts search, a lawyer’s search report, and the planning authority or DC office for acquisition.', kn: 'ಇ-ಕೋರ್ಟ್ಸ್ ಹುಡುಕಾಟ, ವಕೀಲರ ಪರಿಶೀಲನಾ ವರದಿ, ಭೂಸ್ವಾಧೀನಕ್ಕಾಗಿ ಯೋಜನಾ ಪ್ರಾಧಿಕಾರ ಅಥವಾ ಜಿಲ್ಲಾಧಿಕಾರಿ ಕಚೇರಿ.' },
    sites: ['ecourts'],
    check: [
      { en: 'No case, stay or attachment on the owner’s name or the survey number.', kn: 'ಮಾಲೀಕರ ಹೆಸರು ಅಥವಾ ಸರ್ವೆ ನಂಬರಿನ ಮೇಲೆ ಯಾವುದೇ ಪ್ರಕರಣ, ತಡೆಯಾಜ್ಞೆ ಅಥವಾ ಜಪ್ತಿ ಇರಬಾರದು.' },
      { en: 'The land is not notified for acquisition (BDA, KIADB, highways or other projects).', kn: 'ಜಮೀನು ಭೂಸ್ವಾಧೀನಕ್ಕೆ (ಬಿಡಿಎ, ಕೆಐಎಡಿಬಿ, ಹೆದ್ದಾರಿ ಅಥವಾ ಇತರ ಯೋಜನೆ) ಅಧಿಸೂಚನೆಯಾಗಿರಬಾರದು.' },
      { en: 'Many buyers publish a newspaper notice inviting objections before paying.', kn: 'ಹಣ ಕೊಡುವ ಮುನ್ನ ಅನೇಕರು ಆಕ್ಷೇಪಣೆ ಆಹ್ವಾನಿಸಿ ಪತ್ರಿಕೆಯಲ್ಲಿ ಪ್ರಕಟಣೆ ನೀಡುತ್ತಾರೆ.' },
    ],
  },
  {
    id: 'bills', for: ALL, types: ['apartment', 'house', 'commercial'], must: true,
    en: 'Electricity, water & maintenance bills', kn: 'ವಿದ್ಯುತ್, ನೀರು ಮತ್ತು ನಿರ್ವಹಣಾ ಬಿಲ್‌ಗಳು',
    why: {
      en: 'Old dues on the connection or to the apartment association fall on the next occupant.',
      kn: 'ಸಂಪರ್ಕದ ಹಳೆಯ ಬಾಕಿ ಅಥವಾ ಅಪಾರ್ಟ್‌ಮೆಂಟ್ ಸಂಘದ ಬಾಕಿ ಮುಂದೆ ಬರುವವರ ಮೇಲೆ ಬೀಳುತ್ತದೆ.',
    },
    where: { en: 'Latest bills from the owner (ESCOM, water board) and the association.', kn: 'ಮಾಲೀಕರ ಬಳಿಯ ಇತ್ತೀಚಿನ ಬಿಲ್‌ಗಳು (ಎಸ್ಕಾಂ, ಜಲಮಂಡಳಿ) ಮತ್ತು ಸಂಘದ ಪತ್ರ.' },
    check: [
      { en: 'Paid up to date; the connection is in the owner’s name.', kn: 'ಇಲ್ಲಿಯವರೆಗೆ ಪಾವತಿಯಾಗಿರಬೇಕು; ಸಂಪರ್ಕ ಮಾಲೀಕರ ಹೆಸರಿನಲ್ಲಿರಬೇಕು.' },
      { en: 'Note the meter readings on the day you take the keys.', kn: 'ಕೀ ಪಡೆಯುವ ದಿನ ಮೀಟರ್ ರೀಡಿಂಗ್ ಬರೆದಿಟ್ಟುಕೊಳ್ಳಿ.' },
      { en: 'In apartments, a no-dues letter from the association.', kn: 'ಅಪಾರ್ಟ್‌ಮೆಂಟ್ ಆದರೆ ಸಂಘದಿಂದ ಬಾಕಿ ಇಲ್ಲದ ಪತ್ರ.' },
    ],
  },
  // ----- renting
  {
    id: 'rentAgreement', for: ['rent'], must: true, sample: 'rentAgreement',
    en: 'Written rent agreement', kn: 'ಲಿಖಿತ ಬಾಡಿಗೆ ಕರಾರು ಪತ್ರ',
    why: {
      en: 'Your proof of the rent, the deposit and the terms if there is a dispute.',
      kn: 'ವಿವಾದವಾದರೆ ಬಾಡಿಗೆ, ಠೇವಣಿ ಮತ್ತು ಷರತ್ತುಗಳಿಗೆ ಇದೇ ನಿಮ್ಮ ಪುರಾವೆ.',
    },
    where: { en: 'On e-stamp paper. An agreement for a year or more must be registered at the Sub-Registrar office.', kn: 'ಇ-ಸ್ಟಾಂಪ್ ಕಾಗದದ ಮೇಲೆ. ಒಂದು ವರ್ಷ ಅಥವಾ ಹೆಚ್ಚಿನ ಅವಧಿಯ ಕರಾರನ್ನು ಉಪ ನೋಂದಣಾಧಿಕಾರಿ ಕಚೇರಿಯಲ್ಲಿ ನೋಂದಾಯಿಸಲೇಬೇಕು.' },
    check: [
      { en: 'Rent, deposit, yearly increase and the period (usually 11 months).', kn: 'ಬಾಡಿಗೆ, ಠೇವಣಿ, ವಾರ್ಷಿಕ ಏರಿಕೆ ಮತ್ತು ಅವಧಿ (ಸಾಮಾನ್ಯವಾಗಿ 11 ತಿಂಗಳು).' },
      { en: 'Notice period, lock-in, and who pays maintenance and repairs.', kn: 'ಮುನ್ಸೂಚನೆ ಅವಧಿ, ಕನಿಷ್ಠ ಅವಧಿ, ನಿರ್ವಹಣೆ ಮತ್ತು ದುರಸ್ತಿ ವೆಚ್ಚ ಯಾರದು.' },
      { en: 'When the deposit comes back and what may be deducted (painting, cleaning).', kn: 'ಠೇವಣಿ ಯಾವಾಗ ಹಿಂತಿರುಗುತ್ತದೆ, ಏನನ್ನು ಕಡಿತ ಮಾಡಬಹುದು (ಬಣ್ಣ, ಸ್ವಚ್ಛತೆ).' },
      { en: 'Both sign with two witnesses; you keep a signed copy.', kn: 'ಇಬ್ಬರೂ ಇಬ್ಬರು ಸಾಕ್ಷಿಗಳೊಂದಿಗೆ ಸಹಿ ಹಾಕಬೇಕು; ಸಹಿ ಇರುವ ಒಂದು ಪ್ರತಿ ನಿಮ್ಮ ಬಳಿ ಇರಲಿ.' },
    ],
  },
  {
    id: 'receipts', for: ['rent', 'lease'], must: true,
    en: 'Receipts for the deposit and rent', kn: 'ಠೇವಣಿ ಮತ್ತು ಬಾಡಿಗೆಯ ರಸೀದಿಗಳು',
    why: {
      en: 'Without proof of payment, getting a deposit back is hard.',
      kn: 'ಪಾವತಿಯ ಪುರಾವೆ ಇಲ್ಲದಿದ್ದರೆ ಠೇವಣಿ ವಾಪಸ್ ಪಡೆಯುವುದು ಕಷ್ಟ.',
    },
    where: { en: 'Pay by bank transfer or UPI to the owner’s own account; ask for a signed receipt.', kn: 'ಮಾಲೀಕರ ಸ್ವಂತ ಖಾತೆಗೆ ಬ್ಯಾಂಕ್ ವರ್ಗಾವಣೆ ಅಥವಾ ಯುಪಿಐ ಮೂಲಕ ಪಾವತಿಸಿ; ಸಹಿ ಇರುವ ರಸೀದಿ ಕೇಳಿ.' },
    check: [
      { en: 'Never pay a large amount in cash.', kn: 'ದೊಡ್ಡ ಮೊತ್ತವನ್ನು ಎಂದಿಗೂ ನಗದಾಗಿ ಕೊಡಬೇಡಿ.' },
      { en: 'The account holder’s name is the owner’s name.', kn: 'ಖಾತೆದಾರರ ಹೆಸರು ಮಾಲೀಕರ ಹೆಸರೇ ಆಗಿರಬೇಕು.' },
    ],
  },
  {
    id: 'inventory', for: ['rent', 'lease'], must: false,
    en: 'Move-in list with photos', kn: 'ಮನೆ ಪ್ರವೇಶದ ದಿನದ ಪಟ್ಟಿ ಮತ್ತು ಫೋಟೋಗಳು',
    when: { en: 'On the day you get the keys.', kn: 'ಕೀ ಪಡೆಯುವ ದಿನ.' },
    why: {
      en: 'Protects your deposit when you leave: you are not charged for damage that was already there.',
      kn: 'ಹೊರಡುವಾಗ ನಿಮ್ಮ ಠೇವಣಿ ಕಾಪಾಡುತ್ತದೆ: ಮೊದಲೇ ಇದ್ದ ಹಾನಿಗೆ ನಿಮ್ಮಿಂದ ಹಣ ಕಡಿತವಾಗುವುದಿಲ್ಲ.',
    },
    where: { en: 'Make it together with the owner; both sign.', kn: 'ಮಾಲೀಕರೊಂದಿಗೆ ಸೇರಿ ಮಾಡಿ; ಇಬ್ಬರೂ ಸಹಿ ಹಾಕಿ.' },
    check: [
      { en: 'Fittings, furniture and keys handed over.', kn: 'ನೀಡಿದ ಫಿಟ್ಟಿಂಗ್, ಪೀಠೋಪಕರಣ ಮತ್ತು ಕೀಗಳು.' },
      { en: 'Dated photos of walls, floors and any damage.', kn: 'ಗೋಡೆ, ನೆಲ ಮತ್ತು ಯಾವುದೇ ಹಾನಿಯ ದಿನಾಂಕವಿರುವ ಫೋಟೋಗಳು.' },
    ],
  },
  {
    id: 'police', for: ['rent', 'lease'], must: false,
    en: 'Tenant police verification', kn: 'ಬಾಡಿಗೆದಾರರ ಪೊಲೀಸ್ ಪರಿಶೀಲನೆ',
    when: { en: 'When the owner asks (common in Bengaluru).', kn: 'ಮಾಲೀಕರು ಕೇಳಿದಾಗ (ಬೆಂಗಳೂರಿನಲ್ಲಿ ಸಾಮಾನ್ಯ).' },
    why: {
      en: 'City police ask owners to share tenant details; it keeps both sides safe.',
      kn: 'ಬಾಡಿಗೆದಾರರ ವಿವರ ನೀಡುವಂತೆ ನಗರ ಪೊಲೀಸರು ಮಾಲೀಕರನ್ನು ಕೇಳುತ್ತಾರೆ; ಇದು ಇಬ್ಬರಿಗೂ ಸುರಕ್ಷಿತ.',
    },
    where: { en: 'The local police station or the city police website.', kn: 'ಸ್ಥಳೀಯ ಪೊಲೀಸ್ ಠಾಣೆ ಅಥವಾ ನಗರ ಪೊಲೀಸ್ ಜಾಲತಾಣ.' },
    check: [
      { en: 'Give a copy of your ID; keep the acknowledgement.', kn: 'ನಿಮ್ಮ ಗುರುತಿನ ಚೀಟಿಯ ಪ್ರತಿ ನೀಡಿ; ಸ್ವೀಕೃತಿ ಇಟ್ಟುಕೊಳ್ಳಿ.' },
    ],
  },
  // ----- bhogya
  {
    id: 'bhogyaDeed', for: ['lease'], must: true, sample: 'bhogya',
    en: 'Registered bhogya (lease) deed', kn: 'ನೋಂದಾಯಿತ ಭೋಗ್ಯ ಪತ್ರ',
    why: {
      en: 'The bhogya amount is large. A registered deed is your proof and protects you even if the property is sold or mortgaged later.',
      kn: 'ಭೋಗ್ಯದ ಮೊತ್ತ ದೊಡ್ಡದು. ನೋಂದಾಯಿತ ಪತ್ರವೇ ನಿಮ್ಮ ಪುರಾವೆ; ಆಸ್ತಿ ನಂತರ ಮಾರಾಟ ಅಥವಾ ಅಡಮಾನವಾದರೂ ನಿಮ್ಮನ್ನು ರಕ್ಷಿಸುತ್ತದೆ.',
    },
    where: { en: 'Register it at the Sub-Registrar office, with stamp duty paid.', kn: 'ಮುದ್ರಾಂಕ ಶುಲ್ಕ ಪಾವತಿಸಿ ಉಪ ನೋಂದಣಾಧಿಕಾರಿ ಕಚೇರಿಯಲ್ಲಿ ನೋಂದಾಯಿಸಿ.' },
    sites: ['kaveri'],
    check: [
      { en: 'Amount, how it was paid (bank details) and the period.', kn: 'ಮೊತ್ತ, ಪಾವತಿಸಿದ ವಿಧಾನ (ಬ್ಯಾಂಕ್ ವಿವರ) ಮತ್ತು ಅವಧಿ.' },
      { en: 'Refund date, and that you stay until the full amount is returned.', kn: 'ಹಣ ಹಿಂತಿರುಗಿಸುವ ದಿನಾಂಕ, ಪೂರ್ಣ ಮೊತ್ತ ಹಿಂತಿರುಗುವವರೆಗೆ ನೀವು ಇರಬಹುದು ಎಂಬ ಷರತ್ತು.' },
      { en: 'The owner won’t sell, mortgage or give it on bhogya to anyone else during the term.', kn: 'ಅವಧಿಯಲ್ಲಿ ಮಾಲೀಕರು ಆಸ್ತಿಯನ್ನು ಮಾರುವುದಿಲ್ಲ, ಅಡಮಾನ ಇಡುವುದಿಲ್ಲ, ಬೇರೆಯವರಿಗೆ ಭೋಗ್ಯಕ್ಕೆ ಕೊಡುವುದಿಲ್ಲ.' },
      { en: 'Who pays tax, maintenance and repairs.', kn: 'ತೆರಿಗೆ, ನಿರ್ವಹಣೆ ಮತ್ತು ದುರಸ್ತಿ ವೆಚ್ಚ ಯಾರದು.' },
    ],
  },
];

/** The documents for a tab and a property kind ('' = every kind) */
export function documentsFor(tab, type = '') {
  return DOCUMENTS.filter((d) => d.for.includes(tab) && (!type || !d.types || d.types.includes(type)));
}

/** Signs to stop and ask more questions */
export const RED_FLAGS = [
  { en: 'You’re asked for an advance before you see the original papers.', kn: 'ಮೂಲ ದಾಖಲೆಗಳನ್ನು ತೋರಿಸುವ ಮೊದಲೇ ಮುಂಗಡ ಹಣ ಕೇಳುತ್ತಾರೆ.' },
  { en: 'Only photocopies: “the originals are with a relative or the bank”.', kn: 'ಕೇವಲ ಜೆರಾಕ್ಸ್ ಪ್ರತಿಗಳು: “ಮೂಲ ಪತ್ರ ಸಂಬಂಧಿಕರ ಅಥವಾ ಬ್ಯಾಂಕ್ ಬಳಿ ಇದೆ”.' },
  { en: 'The price is far below others nearby, and they want a quick deal.', kn: 'ಬೆಲೆ ಸುತ್ತಮುತ್ತಲಿಗಿಂತ ತುಂಬಾ ಕಡಿಮೆ, ಬೇಗ ವ್ಯವಹಾರ ಮುಗಿಸಲು ಒತ್ತಡ.' },
  { en: 'Names, survey numbers or measurements differ between papers.', kn: 'ದಾಖಲೆಗಳ ನಡುವೆ ಹೆಸರು, ಸರ್ವೆ ನಂಬರ್ ಅಥವಾ ಅಳತೆ ಬೇರೆ ಬೇರೆ ಇದೆ.' },
  { en: 'A site in a “revenue layout”, on B-kharab land, or granted land.', kn: '“ರೆವಿನ್ಯೂ ಬಡಾವಣೆ”, ಬಿ-ಖರಾಬು ಅಥವಾ ಮಂಜೂರಾದ ಜಮೀನಿನಲ್ಲಿರುವ ನಿವೇಶನ.' },
  { en: 'The person selling holds only a GPA, and you can’t meet the owner.', kn: 'ಮಾರುವವರ ಬಳಿ ಕೇವಲ ಜಿಪಿಎ ಇದೆ; ಮಾಲೀಕರನ್ನು ಭೇಟಿಯಾಗಲು ಆಗುತ್ತಿಲ್ಲ.' },
  { en: 'Property tax unpaid for years, or the Khata is in someone else’s name.', kn: 'ಹಲವು ವರ್ಷಗಳ ತೆರಿಗೆ ಬಾಕಿ, ಅಥವಾ ಖಾತೆ ಬೇರೆಯವರ ಹೆಸರಿನಲ್ಲಿದೆ.' },
  { en: 'Pressure to pay in cash or into someone else’s account.', kn: 'ನಗದಾಗಿ ಅಥವಾ ಬೇರೆಯವರ ಖಾತೆಗೆ ಹಣ ಕೊಡುವಂತೆ ಒತ್ತಡ.' },
];

/*
 * The long note for each tab, paragraph by paragraph, read aloud by the page's player.
 * Keep each paragraph a few short sentences: the player reads one sentence at a time.
 */
export const NOTES = {
  sale: {
    en: [
      'Buying a property is the biggest purchase most families make. In Karnataka, most problems come from the papers, not from the building. The seller may not be the only owner, the land may not be allowed to be sold, or a bank loan may still be on it. So take your time, and check every paper before you pay any advance.',
      'Start with the title. Ask for the latest registered sale deed and the earlier deeds going back at least thirty years, up to the mother deed. Every deed must describe the same property, with the same survey or site number, measurements and boundaries. Ownership should pass from one person to the next without any gap.',
      'Next, take the Encumbrance Certificate, the EC, for the same thirty years from Kaveri Online or the Sub-Registrar office. Every sale, gift and mortgage registered on the property appears in it. If there is a bank loan, it must be closed and the release deed registered. Remember, the EC shows only registered documents. It does not show court cases or unregistered agreements.',
      'For houses, sites and flats in towns and cities, check the Khata. Today, property in Karnataka is registered only with an e-Khata. In Bengaluru it comes from the city corporation, in other towns and cities from e-Aasthi, and in villages from the gram panchayat’s e-Swathu, as Form 9 or Form 11. The owner’s name, the property number and the area must match the deed, and property tax must be paid up to this year. A B-Khata means the property has a deviation, such as an unapproved layout. Banks may not lend on it, and building approval can be harder.',
      'For farm land, the RTC, also called Pahani, from Bhoomi is the key record. Check the owner names, the extent in acres and guntas, kharab land, loans, tenants, and the mutation entry that made the seller the owner. B-kharab land belongs to the government and cannot be sold. Get the survey sketch and have a licensed surveyor measure the land on the ground. If you are buying only part of a survey number, an 11E sketch is needed.',
      'Be careful with granted land, such as Darkhast or Bagair Hukum land. Land granted by the government to Scheduled Caste and Scheduled Tribe families cannot be sold without the government’s permission under the PTCL Act. Such a sale is void, even after many years. Since 2020, people who are not farmers can also buy farm land in Karnataka, but limits on how much land one family can hold still apply.',
      'For sites and houses built on old farm land, ask for the Deputy Commissioner’s conversion order, the layout plan approved by BDA, BMRDA or the local development authority, and the release of your site. Avoid sites in unapproved revenue layouts. Make sure your site is not marked as a park, a civic amenity site or a road on the plan.',
      'For flats and new buildings, check the sanctioned building plan and the Occupancy Certificate. For a new project, look up its RERA registration on the Karnataka RERA website. Ask the builder for the joint development agreement with the landowner and the deed of declaration, and make sure your sale deed mentions your undivided share of the land.',
      'Meet every owner in person and see their original papers. If the property came by inheritance, get the family tree. All legal heirs, including daughters, must sign the sale, or must have given up their share by a registered deed. If someone is selling on a power of attorney, check that it is registered and still valid. A power of attorney alone does not make anyone the owner.',
      'Search for court cases on eCourts using the owner’s name and the survey number, and check that the land is not notified for acquisition for a road, BDA, KIADB or another project. Many buyers also publish a notice in a newspaper inviting objections before paying.',
      'Finally, get a written legal opinion from a property lawyer. If you take a home loan, the bank’s legal check is a useful second look. Pay only by bank transfer, never in cash, and register the sale deed at the Sub-Registrar office. Stamp duty and the registration fee are worked out on the guidance value or the price, whichever is higher. Check the exact amount on Kaveri Online. After registration, transfer the Khata or the RTC into your name.',
      'This page is general information to help you ask the right questions. It is not legal advice, and rules change. Always confirm with the government office and a lawyer before you pay.',
    ],
    kn: [
      'ಆಸ್ತಿ ಖರೀದಿ ಬಹುತೇಕ ಕುಟುಂಬಗಳ ಜೀವನದ ಅತಿ ದೊಡ್ಡ ಖರೀದಿ. ಕರ್ನಾಟಕದಲ್ಲಿ ಹೆಚ್ಚಿನ ಸಮಸ್ಯೆಗಳು ಕಟ್ಟಡದಿಂದಲ್ಲ, ದಾಖಲೆಗಳಿಂದ ಬರುತ್ತವೆ. ಮಾರಾಟಗಾರರು ಏಕೈಕ ಮಾಲೀಕರಲ್ಲದಿರಬಹುದು, ಜಮೀನನ್ನು ಮಾರಲು ಅನುಮತಿ ಇಲ್ಲದಿರಬಹುದು, ಅಥವಾ ಅದರ ಮೇಲೆ ಬ್ಯಾಂಕ್ ಸಾಲ ಇನ್ನೂ ಇರಬಹುದು. ಆದ್ದರಿಂದ ಆತುರ ಬೇಡ. ಯಾವುದೇ ಮುಂಗಡ ಹಣ ಕೊಡುವ ಮೊದಲು ಪ್ರತಿಯೊಂದು ದಾಖಲೆಯನ್ನೂ ಪರಿಶೀಲಿಸಿ.',
      'ಮೊದಲು ಹಕ್ಕು ದಾಖಲೆ ನೋಡಿ. ಇತ್ತೀಚಿನ ನೋಂದಾಯಿತ ಕ್ರಯ ಪತ್ರ ಮತ್ತು ಕನಿಷ್ಠ ಮೂವತ್ತು ವರ್ಷಗಳ ಹಿಂದಿನ, ಮೂಲ ಪತ್ರದವರೆಗಿನ ಎಲ್ಲಾ ಪತ್ರಗಳನ್ನು ಕೇಳಿ. ಪ್ರತಿ ಪತ್ರದಲ್ಲೂ ಅದೇ ಆಸ್ತಿ ಇರಬೇಕು, ಅಂದರೆ ಅದೇ ಸರ್ವೆ ಅಥವಾ ನಿವೇಶನ ಸಂಖ್ಯೆ, ಅಳತೆ ಮತ್ತು ಚಕ್ಕುಬಂದಿ. ಮಾಲೀಕತ್ವ ಒಬ್ಬರಿಂದ ಮುಂದಿನವರಿಗೆ ಯಾವುದೇ ಅಂತರವಿಲ್ಲದೆ ಬಂದಿರಬೇಕು.',
      'ನಂತರ ಅದೇ ಮೂವತ್ತು ವರ್ಷಗಳ ಋಣಭಾರ ಪ್ರಮಾಣ ಪತ್ರ, ಅಂದರೆ ಇಸಿಯನ್ನು ಕಾವೇರಿ ಆನ್‌ಲೈನ್ ಅಥವಾ ಉಪ ನೋಂದಣಾಧಿಕಾರಿ ಕಚೇರಿಯಿಂದ ಪಡೆಯಿರಿ. ಆಸ್ತಿಯ ಮೇಲೆ ನೋಂದಣಿಯಾದ ಪ್ರತಿ ಮಾರಾಟ, ದಾನ ಮತ್ತು ಅಡಮಾನ ಇದರಲ್ಲಿ ಕಾಣುತ್ತದೆ. ಬ್ಯಾಂಕ್ ಸಾಲ ಇದ್ದರೆ ಅದು ತೀರಿ, ಬಿಡುಗಡೆ ಪತ್ರ ನೋಂದಣಿಯಾಗಿರಬೇಕು. ನೆನಪಿಡಿ, ಇಸಿ ನೋಂದಾಯಿತ ದಾಖಲೆಗಳನ್ನು ಮಾತ್ರ ತೋರಿಸುತ್ತದೆ. ನ್ಯಾಯಾಲಯ ಪ್ರಕರಣಗಳು ಅಥವಾ ನೋಂದಣಿಯಾಗದ ಕರಾರುಗಳು ಇದರಲ್ಲಿ ಕಾಣುವುದಿಲ್ಲ.',
      'ಪಟ್ಟಣ ಮತ್ತು ನಗರಗಳ ಮನೆ, ನಿವೇಶನ, ಫ್ಲ್ಯಾಟ್‌ಗಳಿಗೆ ಖಾತೆಯನ್ನು ಪರಿಶೀಲಿಸಿ. ಈಗ ಕರ್ನಾಟಕದಲ್ಲಿ ಇ-ಖಾತಾ ಇದ್ದರೆ ಮಾತ್ರ ಆಸ್ತಿ ನೋಂದಣಿಯಾಗುತ್ತದೆ. ಬೆಂಗಳೂರಿನಲ್ಲಿ ಅದು ನಗರ ಪಾಲಿಕೆಯಿಂದ, ಇತರ ಪಟ್ಟಣ ಮತ್ತು ನಗರಗಳಲ್ಲಿ ಇ-ಆಸ್ತಿಯಿಂದ, ಹಳ್ಳಿಗಳಲ್ಲಿ ಗ್ರಾಮ ಪಂಚಾಯಿತಿಯ ಇ-ಸ್ವತ್ತಿನಿಂದ ನಮೂನೆ 9 ಅಥವಾ ನಮೂನೆ 11 ಆಗಿ ಸಿಗುತ್ತದೆ. ಮಾಲೀಕರ ಹೆಸರು, ಆಸ್ತಿ ಸಂಖ್ಯೆ ಮತ್ತು ವಿಸ್ತೀರ್ಣ ಪತ್ರಕ್ಕೆ ಹೊಂದಿಕೆಯಾಗಬೇಕು. ಈ ವರ್ಷದವರೆಗಿನ ಆಸ್ತಿ ತೆರಿಗೆ ಪಾವತಿಯಾಗಿರಬೇಕು. ಬಿ-ಖಾತಾ ಎಂದರೆ ಅನುಮೋದನೆಯಿಲ್ಲದ ಬಡಾವಣೆಯಂತಹ ಲೋಪ ಇದೆ ಎಂದರ್ಥ. ಅದರ ಮೇಲೆ ಬ್ಯಾಂಕ್ ಸಾಲ ಸಿಗದಿರಬಹುದು, ಕಟ್ಟಡ ಅನುಮತಿಯೂ ಕಷ್ಟವಾಗಬಹುದು.',
      'ಕೃಷಿ ಭೂಮಿಗೆ ಭೂಮಿ ತಂತ್ರಾಂಶದ ಪಹಣಿ, ಅಂದರೆ ಆರ್‌ಟಿಸಿ ಮುಖ್ಯ ದಾಖಲೆ. ಮಾಲೀಕರ ಹೆಸರು, ಎಕರೆ ಗುಂಟೆಗಳಲ್ಲಿ ವಿಸ್ತೀರ್ಣ, ಖರಾಬು, ಸಾಲ, ಗೇಣಿದಾರರು ಮತ್ತು ಮಾರಾಟಗಾರರನ್ನು ಮಾಲೀಕರನ್ನಾಗಿಸಿದ ಮ್ಯುಟೇಷನ್ ನಮೂದನ್ನು ಪರಿಶೀಲಿಸಿ. ಬಿ-ಖರಾಬು ಸರ್ಕಾರದ ಜಮೀನು, ಅದನ್ನು ಮಾರುವಂತಿಲ್ಲ. ಸರ್ವೆ ನಕ್ಷೆ ಪಡೆದು, ಪರವಾನಗಿ ಹೊಂದಿದ ಭೂಮಾಪಕರಿಂದ ನೆಲದ ಮೇಲೆ ಅಳತೆ ಮಾಡಿಸಿ. ಸರ್ವೆ ನಂಬರಿನ ಒಂದು ಭಾಗ ಮಾತ್ರ ಖರೀದಿಸುತ್ತಿದ್ದರೆ 11ಇ ನಕ್ಷೆ ಬೇಕು.',
      'ದರಖಾಸ್ತು, ಬಗರ್ ಹುಕುಂನಂತಹ ಮಂಜೂರಾದ ಜಮೀನಿನ ಬಗ್ಗೆ ಎಚ್ಚರವಿರಲಿ. ಪರಿಶಿಷ್ಟ ಜಾತಿ ಮತ್ತು ಪರಿಶಿಷ್ಟ ಪಂಗಡದ ಕುಟುಂಬಗಳಿಗೆ ಸರ್ಕಾರ ಮಂಜೂರು ಮಾಡಿದ ಜಮೀನನ್ನು ಪಿಟಿಸಿಎಲ್ ಕಾಯ್ದೆಯಂತೆ ಸರ್ಕಾರದ ಅನುಮತಿಯಿಲ್ಲದೆ ಮಾರುವಂತಿಲ್ಲ. ಅಂತಹ ಮಾರಾಟ ಎಷ್ಟು ವರ್ಷಗಳ ನಂತರವೂ ಅಸಿಂಧು. 2020ರಿಂದ ಕರ್ನಾಟಕದಲ್ಲಿ ಕೃಷಿಕರಲ್ಲದವರೂ ಕೃಷಿ ಭೂಮಿ ಖರೀದಿಸಬಹುದು, ಆದರೆ ಒಂದು ಕುಟುಂಬ ಹೊಂದಬಹುದಾದ ಭೂಮಿಯ ಮಿತಿ ಈಗಲೂ ಅನ್ವಯಿಸುತ್ತದೆ.',
      'ಹಿಂದೆ ಕೃಷಿ ಭೂಮಿಯಾಗಿದ್ದ ಜಾಗದ ನಿವೇಶನ ಮತ್ತು ಮನೆಗಳಿಗೆ ಜಿಲ್ಲಾಧಿಕಾರಿಗಳ ಭೂ ಪರಿವರ್ತನೆ ಆದೇಶ, ಬಿಡಿಎ, ಬಿಎಂಆರ್‌ಡಿಎ ಅಥವಾ ಸ್ಥಳೀಯ ಪ್ರಾಧಿಕಾರ ಅನುಮೋದಿಸಿದ ಬಡಾವಣೆ ನಕ್ಷೆ, ಮತ್ತು ನಿಮ್ಮ ನಿವೇಶನದ ಬಿಡುಗಡೆ ಆದೇಶ ಕೇಳಿ. ಅನುಮೋದನೆಯಿಲ್ಲದ ರೆವಿನ್ಯೂ ಬಡಾವಣೆಯ ನಿವೇಶನಗಳನ್ನು ತಪ್ಪಿಸಿ. ನಿಮ್ಮ ನಿವೇಶನ ನಕ್ಷೆಯಲ್ಲಿ ಉದ್ಯಾನ, ನಾಗರಿಕ ಸೌಲಭ್ಯ ನಿವೇಶನ ಅಥವಾ ರಸ್ತೆ ಎಂದು ಗುರುತಿಸಿಲ್ಲ ಎಂಬುದನ್ನು ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಿ.',
      'ಫ್ಲ್ಯಾಟ್ ಮತ್ತು ಹೊಸ ಕಟ್ಟಡಗಳಿಗೆ ಮಂಜೂರಾದ ಕಟ್ಟಡ ನಕ್ಷೆ ಮತ್ತು ಸ್ವಾಧೀನ ಪ್ರಮಾಣ ಪತ್ರ ನೋಡಿ. ಹೊಸ ಯೋಜನೆಯಾದರೆ ಕರ್ನಾಟಕ ರೇರಾ ಜಾಲತಾಣದಲ್ಲಿ ಅದರ ನೋಂದಣಿ ಹುಡುಕಿ. ಭೂಮಾಲೀಕರೊಂದಿಗಿನ ಜಂಟಿ ಅಭಿವೃದ್ಧಿ ಒಪ್ಪಂದ ಮತ್ತು ಘೋಷಣಾ ಪತ್ರವನ್ನು ಬಿಲ್ಡರ್‌ನಿಂದ ಕೇಳಿ. ನಿಮ್ಮ ಕ್ರಯ ಪತ್ರದಲ್ಲಿ ಭೂಮಿಯಲ್ಲಿನ ನಿಮ್ಮ ಅವಿಭಜಿತ ಪಾಲು ಬರೆದಿದೆಯೇ ನೋಡಿ.',
      'ಪ್ರತಿ ಮಾಲೀಕರನ್ನೂ ಖುದ್ದಾಗಿ ಭೇಟಿಯಾಗಿ, ಅವರ ಮೂಲ ದಾಖಲೆಗಳನ್ನು ನೋಡಿ. ಆಸ್ತಿ ಪಿತ್ರಾರ್ಜಿತವಾಗಿ ಬಂದಿದ್ದರೆ ವಂಶವೃಕ್ಷ ಪಡೆಯಿರಿ. ಹೆಣ್ಣುಮಕ್ಕಳೂ ಸೇರಿದಂತೆ ಎಲ್ಲಾ ವಾರಸುದಾರರು ಮಾರಾಟಕ್ಕೆ ಸಹಿ ಹಾಕಬೇಕು, ಅಥವಾ ನೋಂದಾಯಿತ ಪತ್ರದ ಮೂಲಕ ತಮ್ಮ ಪಾಲು ಬಿಟ್ಟುಕೊಟ್ಟಿರಬೇಕು. ಯಾರಾದರೂ ಅಧಿಕಾರ ಪತ್ರದ ಮೇಲೆ ಮಾರುತ್ತಿದ್ದರೆ, ಅದು ನೋಂದಣಿಯಾಗಿದೆಯೇ ಮತ್ತು ಈಗಲೂ ಊರ್ಜಿತವೇ ಎಂದು ನೋಡಿ. ಅಧಿಕಾರ ಪತ್ರ ಒಂದರಿಂದಲೇ ಯಾರೂ ಮಾಲೀಕರಾಗುವುದಿಲ್ಲ.',
      'ಮಾಲೀಕರ ಹೆಸರು ಮತ್ತು ಸರ್ವೆ ನಂಬರ್ ಬಳಸಿ ಇ-ಕೋರ್ಟ್ಸ್‌ನಲ್ಲಿ ನ್ಯಾಯಾಲಯ ಪ್ರಕರಣಗಳನ್ನು ಹುಡುಕಿ. ರಸ್ತೆ, ಬಿಡಿಎ, ಕೆಐಎಡಿಬಿ ಅಥವಾ ಬೇರೆ ಯೋಜನೆಗೆ ಜಮೀನು ಭೂಸ್ವಾಧೀನಕ್ಕೆ ಅಧಿಸೂಚನೆಯಾಗಿಲ್ಲ ಎಂದು ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಿ. ಹಣ ಕೊಡುವ ಮುನ್ನ ಅನೇಕ ಖರೀದಿದಾರರು ಆಕ್ಷೇಪಣೆ ಆಹ್ವಾನಿಸಿ ಪತ್ರಿಕೆಯಲ್ಲಿ ಪ್ರಕಟಣೆಯನ್ನೂ ನೀಡುತ್ತಾರೆ.',
      'ಕೊನೆಯದಾಗಿ, ಆಸ್ತಿ ವಕೀಲರಿಂದ ಲಿಖಿತ ಕಾನೂನು ಅಭಿಪ್ರಾಯ ಪಡೆಯಿರಿ. ಗೃಹ ಸಾಲ ಪಡೆಯುತ್ತಿದ್ದರೆ ಬ್ಯಾಂಕ್‌ನ ಕಾನೂನು ಪರಿಶೀಲನೆ ಇನ್ನೊಂದು ಉಪಯುಕ್ತ ಪರಿಶೀಲನೆ. ಹಣವನ್ನು ಬ್ಯಾಂಕ್ ವರ್ಗಾವಣೆಯ ಮೂಲಕ ಮಾತ್ರ ಕೊಡಿ, ನಗದಾಗಿ ಎಂದಿಗೂ ಬೇಡ. ಕ್ರಯ ಪತ್ರವನ್ನು ಉಪ ನೋಂದಣಾಧಿಕಾರಿ ಕಚೇರಿಯಲ್ಲಿ ನೋಂದಾಯಿಸಿ. ಮುದ್ರಾಂಕ ಶುಲ್ಕ ಮತ್ತು ನೋಂದಣಿ ಶುಲ್ಕವನ್ನು ಮಾರ್ಗಸೂಚಿ ದರ ಅಥವಾ ಬೆಲೆ, ಇವುಗಳಲ್ಲಿ ಯಾವುದು ಹೆಚ್ಚೋ ಅದರ ಮೇಲೆ ಲೆಕ್ಕ ಹಾಕಲಾಗುತ್ತದೆ. ನಿಖರ ಮೊತ್ತವನ್ನು ಕಾವೇರಿ ಆನ್‌ಲೈನ್‌ನಲ್ಲಿ ನೋಡಿ. ನೋಂದಣಿಯ ನಂತರ ಖಾತೆ ಅಥವಾ ಪಹಣಿಯನ್ನು ನಿಮ್ಮ ಹೆಸರಿಗೆ ಬದಲಾಯಿಸಿಕೊಳ್ಳಿ.',
      'ಈ ಪುಟ ಸರಿಯಾದ ಪ್ರಶ್ನೆಗಳನ್ನು ಕೇಳಲು ಸಹಾಯವಾಗುವ ಸಾಮಾನ್ಯ ಮಾಹಿತಿ ಮಾತ್ರ. ಇದು ಕಾನೂನು ಸಲಹೆಯಲ್ಲ, ನಿಯಮಗಳು ಬದಲಾಗುತ್ತಿರುತ್ತವೆ. ಹಣ ಕೊಡುವ ಮೊದಲು ಯಾವಾಗಲೂ ಸರ್ಕಾರಿ ಕಚೇರಿ ಮತ್ತು ವಕೀಲರೊಂದಿಗೆ ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಿ.',
    ],
  },
  rent: {
    en: [
      'Renting a home is simpler than buying, but the deposit is a large amount of money. Before you pay it, make sure the person you are dealing with is the owner, or has the owner’s written permission.',
      'Ask to see the owner’s ID and a property paper in their name, such as the e-Khata, the latest tax receipt or the sale deed. Match the names. If an agent or a relative is renting it out, ask for a letter or a power of attorney from the owner.',
      'Always make a written rent agreement on e-stamp paper. Most agreements are for eleven months. An agreement for a year or more must be registered at the Sub-Registrar office. Write down the monthly rent, the deposit, the yearly increase, the notice period, who pays maintenance and repairs, and when the deposit will be returned, including any deductions for painting or cleaning. Both of you sign with two witnesses, and you keep a copy.',
      'In Bengaluru, owners often ask for a deposit of several months’ rent. This is a custom, not a fixed rule, so you can discuss it. Pay the deposit and the rent by bank transfer or UPI into the owner’s own account, and ask for a signed receipt.',
      'On the day you move in, note the electricity and water meter readings, and make a list of the fittings and any damage, with photos. Sign the list together. This protects your deposit when you leave.',
      'Check that electricity, water and maintenance bills are paid up to date, so that old dues do not fall on you. In an apartment, ask about the association’s rules, parking and any move-in charges.',
      'Give a copy of your ID for police tenant verification when the owner asks. City police ask owners to share their tenants’ details.',
      'If anyone asks for an advance before showing you the home and the papers, or asks you to pay someone else, stop. Namma Aasthi never asks you for money.',
    ],
    kn: [
      'ಮನೆಯನ್ನು ಬಾಡಿಗೆಗೆ ಪಡೆಯುವುದು ಖರೀದಿಗಿಂತ ಸರಳ, ಆದರೆ ಠೇವಣಿ ದೊಡ್ಡ ಮೊತ್ತ. ಅದನ್ನು ಕೊಡುವ ಮೊದಲು ನೀವು ವ್ಯವಹರಿಸುತ್ತಿರುವವರು ಮಾಲೀಕರೇ, ಅಥವಾ ಮಾಲೀಕರ ಲಿಖಿತ ಅನುಮತಿ ಅವರ ಬಳಿ ಇದೆಯೇ ಎಂದು ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಿ.',
      'ಮಾಲೀಕರ ಗುರುತಿನ ಚೀಟಿ ಮತ್ತು ಅವರ ಹೆಸರಿನಲ್ಲಿರುವ ಇ-ಖಾತಾ, ಇತ್ತೀಚಿನ ತೆರಿಗೆ ರಸೀದಿ ಅಥವಾ ಕ್ರಯ ಪತ್ರದಂತಹ ಆಸ್ತಿ ದಾಖಲೆಯನ್ನು ನೋಡಿ. ಹೆಸರುಗಳು ಹೊಂದಿಕೆಯಾಗಬೇಕು. ಏಜೆಂಟ್ ಅಥವಾ ಸಂಬಂಧಿಕರು ಬಾಡಿಗೆಗೆ ಕೊಡುತ್ತಿದ್ದರೆ ಮಾಲೀಕರಿಂದ ಪತ್ರ ಅಥವಾ ಅಧಿಕಾರ ಪತ್ರ ಕೇಳಿ.',
      'ಯಾವಾಗಲೂ ಇ-ಸ್ಟಾಂಪ್ ಕಾಗದದ ಮೇಲೆ ಲಿಖಿತ ಬಾಡಿಗೆ ಕರಾರು ಮಾಡಿಕೊಳ್ಳಿ. ಹೆಚ್ಚಿನ ಕರಾರುಗಳು ಹನ್ನೊಂದು ತಿಂಗಳಿಗೆ ಇರುತ್ತವೆ. ಒಂದು ವರ್ಷ ಅಥವಾ ಹೆಚ್ಚಿನ ಅವಧಿಯ ಕರಾರನ್ನು ಉಪ ನೋಂದಣಾಧಿಕಾರಿ ಕಚೇರಿಯಲ್ಲಿ ನೋಂದಾಯಿಸಲೇಬೇಕು. ತಿಂಗಳ ಬಾಡಿಗೆ, ಠೇವಣಿ, ವಾರ್ಷಿಕ ಏರಿಕೆ, ಮುನ್ಸೂಚನೆ ಅವಧಿ, ನಿರ್ವಹಣೆ ಮತ್ತು ದುರಸ್ತಿ ವೆಚ್ಚ ಯಾರದು, ಬಣ್ಣ ಅಥವಾ ಸ್ವಚ್ಛತೆಗೆ ಕಡಿತ ಸೇರಿದಂತೆ ಠೇವಣಿ ಯಾವಾಗ ಹಿಂತಿರುಗುತ್ತದೆ ಎಂಬುದನ್ನು ಬರೆಯಿರಿ. ಇಬ್ಬರೂ ಇಬ್ಬರು ಸಾಕ್ಷಿಗಳೊಂದಿಗೆ ಸಹಿ ಹಾಕಿ, ಒಂದು ಪ್ರತಿ ನಿಮ್ಮ ಬಳಿ ಇಟ್ಟುಕೊಳ್ಳಿ.',
      'ಬೆಂಗಳೂರಿನಲ್ಲಿ ಮಾಲೀಕರು ಹಲವು ತಿಂಗಳ ಬಾಡಿಗೆಯಷ್ಟು ಠೇವಣಿ ಕೇಳುವುದು ಸಾಮಾನ್ಯ. ಇದು ರೂಢಿ, ನಿಗದಿತ ನಿಯಮವಲ್ಲ, ಆದ್ದರಿಂದ ಮಾತುಕತೆ ಮಾಡಬಹುದು. ಠೇವಣಿ ಮತ್ತು ಬಾಡಿಗೆಯನ್ನು ಮಾಲೀಕರ ಸ್ವಂತ ಖಾತೆಗೆ ಬ್ಯಾಂಕ್ ವರ್ಗಾವಣೆ ಅಥವಾ ಯುಪಿಐ ಮೂಲಕ ಕೊಡಿ, ಸಹಿ ಇರುವ ರಸೀದಿ ಕೇಳಿ.',
      'ಮನೆಗೆ ಬರುವ ದಿನ ವಿದ್ಯುತ್ ಮತ್ತು ನೀರಿನ ಮೀಟರ್ ರೀಡಿಂಗ್ ಬರೆದಿಟ್ಟುಕೊಳ್ಳಿ. ಫಿಟ್ಟಿಂಗ್‌ಗಳು ಮತ್ತು ಯಾವುದೇ ಹಾನಿಯ ಪಟ್ಟಿಯನ್ನು ಫೋಟೋಗಳೊಂದಿಗೆ ಮಾಡಿ. ಆ ಪಟ್ಟಿಗೆ ಇಬ್ಬರೂ ಸಹಿ ಹಾಕಿ. ನೀವು ಮನೆ ಬಿಡುವಾಗ ಇದು ನಿಮ್ಮ ಠೇವಣಿಯನ್ನು ಕಾಪಾಡುತ್ತದೆ.',
      'ವಿದ್ಯುತ್, ನೀರು ಮತ್ತು ನಿರ್ವಹಣಾ ಬಿಲ್‌ಗಳು ಇಲ್ಲಿಯವರೆಗೆ ಪಾವತಿಯಾಗಿವೆಯೇ ನೋಡಿ, ಹಳೆಯ ಬಾಕಿ ನಿಮ್ಮ ಮೇಲೆ ಬೀಳದಿರಲಿ. ಅಪಾರ್ಟ್‌ಮೆಂಟ್ ಆದರೆ ಸಂಘದ ನಿಯಮಗಳು, ವಾಹನ ನಿಲುಗಡೆ ಮತ್ತು ಪ್ರವೇಶ ಶುಲ್ಕದ ಬಗ್ಗೆ ಕೇಳಿ.',
      'ಮಾಲೀಕರು ಕೇಳಿದಾಗ ಪೊಲೀಸ್ ಪರಿಶೀಲನೆಗೆ ನಿಮ್ಮ ಗುರುತಿನ ಚೀಟಿಯ ಪ್ರತಿ ನೀಡಿ. ಬಾಡಿಗೆದಾರರ ವಿವರ ನೀಡುವಂತೆ ನಗರ ಪೊಲೀಸರು ಮಾಲೀಕರನ್ನು ಕೇಳುತ್ತಾರೆ.',
      'ಮನೆ ಮತ್ತು ದಾಖಲೆಗಳನ್ನು ತೋರಿಸುವ ಮೊದಲೇ ಯಾರಾದರೂ ಮುಂಗಡ ಕೇಳಿದರೆ, ಅಥವಾ ಬೇರೆಯವರಿಗೆ ಹಣ ಕೊಡಲು ಹೇಳಿದರೆ, ಅಲ್ಲಿಗೇ ನಿಲ್ಲಿಸಿ. ನಮ್ಮ ಆಸ್ತಿ ಎಂದಿಗೂ ನಿಮ್ಮಿಂದ ಹಣ ಕೇಳುವುದಿಲ್ಲ.',
    ],
  },
  lease: {
    en: [
      'Bhogya is a Karnataka custom. You give the owner a large lump sum, use the property without paying monthly rent, and the owner returns the full amount at the end. Because the amount is large, bhogya needs almost the same care as buying.',
      'First check the owner’s title: the sale deed, the e-Khata and the latest tax receipt in the owner’s name. Meet all the co-owners, because all of them should sign.',
      'Get the Encumbrance Certificate, the EC. The biggest bhogya risks are a property that is already mortgaged to a bank, or one that has been given on bhogya to someone else as well. The EC shows registered mortgages and leases. If it shows a loan, do not go ahead until the loan is closed.',
      'Make a bhogya deed and register it at the Sub-Registrar office. A registered deed is your proof, and it protects you if the property is sold or mortgaged later. Write the amount, the period, who pays tax and maintenance, the date of refund, and that you may stay until the full amount is returned.',
      'Pay only by bank transfer, cheque or demand draft, and write the payment details in the deed. Never pay in cash.',
      'As with renting, check that bills are paid, and note the meter readings and the condition of the property on the first day.',
      'Before the term ends, remind the owner in writing about the refund. If the owner does not repay, the registered deed is your main evidence. Take a lawyer’s help.',
    ],
    kn: [
      'ಭೋಗ್ಯ ಕರ್ನಾಟಕದ ಒಂದು ಪದ್ಧತಿ. ನೀವು ಮಾಲೀಕರಿಗೆ ಒಮ್ಮೆಲೆ ದೊಡ್ಡ ಮೊತ್ತ ಕೊಟ್ಟು, ತಿಂಗಳ ಬಾಡಿಗೆ ಇಲ್ಲದೆ ಆಸ್ತಿಯನ್ನು ಬಳಸುತ್ತೀರಿ. ಅವಧಿ ಮುಗಿದಾಗ ಮಾಲೀಕರು ಪೂರ್ಣ ಮೊತ್ತ ಹಿಂತಿರುಗಿಸುತ್ತಾರೆ. ಮೊತ್ತ ದೊಡ್ಡದಾದ್ದರಿಂದ ಭೋಗ್ಯಕ್ಕೆ ಖರೀದಿಯಷ್ಟೇ ಎಚ್ಚರ ಬೇಕು.',
      'ಮೊದಲು ಮಾಲೀಕರ ಹಕ್ಕು ದಾಖಲೆಗಳನ್ನು ನೋಡಿ: ಮಾಲೀಕರ ಹೆಸರಿನಲ್ಲಿರುವ ಕ್ರಯ ಪತ್ರ, ಇ-ಖಾತಾ ಮತ್ತು ಇತ್ತೀಚಿನ ತೆರಿಗೆ ರಸೀದಿ. ಎಲ್ಲಾ ಸಹ ಮಾಲೀಕರನ್ನೂ ಭೇಟಿಯಾಗಿ, ಏಕೆಂದರೆ ಎಲ್ಲರೂ ಸಹಿ ಹಾಕಬೇಕು.',
      'ಋಣಭಾರ ಪ್ರಮಾಣ ಪತ್ರ, ಅಂದರೆ ಇಸಿ ಪಡೆಯಿರಿ. ಭೋಗ್ಯದ ದೊಡ್ಡ ಅಪಾಯಗಳೆಂದರೆ, ಆಸ್ತಿ ಈಗಾಗಲೇ ಬ್ಯಾಂಕ್‌ನಲ್ಲಿ ಅಡಮಾನವಾಗಿರುವುದು, ಅಥವಾ ಬೇರೆಯವರಿಗೂ ಭೋಗ್ಯಕ್ಕೆ ಕೊಟ್ಟಿರುವುದು. ನೋಂದಾಯಿತ ಅಡಮಾನ ಮತ್ತು ಗುತ್ತಿಗೆಗಳು ಇಸಿಯಲ್ಲಿ ಕಾಣುತ್ತವೆ. ಸಾಲ ಕಂಡುಬಂದರೆ ಅದು ತೀರುವವರೆಗೆ ಮುಂದುವರಿಯಬೇಡಿ.',
      'ಭೋಗ್ಯ ಪತ್ರ ಮಾಡಿ, ಅದನ್ನು ಉಪ ನೋಂದಣಾಧಿಕಾರಿ ಕಚೇರಿಯಲ್ಲಿ ನೋಂದಾಯಿಸಿ. ನೋಂದಾಯಿತ ಪತ್ರವೇ ನಿಮ್ಮ ಪುರಾವೆ. ಆಸ್ತಿ ನಂತರ ಮಾರಾಟ ಅಥವಾ ಅಡಮಾನವಾದರೂ ಅದು ನಿಮ್ಮನ್ನು ರಕ್ಷಿಸುತ್ತದೆ. ಮೊತ್ತ, ಅವಧಿ, ತೆರಿಗೆ ಮತ್ತು ನಿರ್ವಹಣೆ ಯಾರದು, ಹಣ ಹಿಂತಿರುಗಿಸುವ ದಿನಾಂಕ, ಮತ್ತು ಪೂರ್ಣ ಮೊತ್ತ ಹಿಂತಿರುಗುವವರೆಗೆ ನೀವು ಇರಬಹುದು ಎಂಬುದನ್ನು ಬರೆಯಿರಿ.',
      'ಹಣವನ್ನು ಬ್ಯಾಂಕ್ ವರ್ಗಾವಣೆ, ಚೆಕ್ ಅಥವಾ ಡಿಮ್ಯಾಂಡ್ ಡ್ರಾಫ್ಟ್ ಮೂಲಕ ಮಾತ್ರ ಕೊಡಿ, ಪಾವತಿಯ ವಿವರವನ್ನು ಪತ್ರದಲ್ಲಿ ಬರೆಯಿರಿ. ಎಂದಿಗೂ ನಗದಾಗಿ ಕೊಡಬೇಡಿ.',
      'ಬಾಡಿಗೆಯಂತೆಯೇ, ಬಿಲ್‌ಗಳು ಪಾವತಿಯಾಗಿವೆಯೇ ನೋಡಿ. ಮೊದಲ ದಿನ ಮೀಟರ್ ರೀಡಿಂಗ್ ಮತ್ತು ಆಸ್ತಿಯ ಸ್ಥಿತಿಯನ್ನು ಬರೆದಿಟ್ಟುಕೊಳ್ಳಿ.',
      'ಅವಧಿ ಮುಗಿಯುವ ಮೊದಲು ಹಣ ಹಿಂತಿರುಗಿಸುವ ಬಗ್ಗೆ ಮಾಲೀಕರಿಗೆ ಲಿಖಿತವಾಗಿ ನೆನಪಿಸಿ. ಮಾಲೀಕರು ಹಣ ಹಿಂತಿರುಗಿಸದಿದ್ದರೆ ನೋಂದಾಯಿತ ಪತ್ರವೇ ನಿಮ್ಮ ಮುಖ್ಯ ಸಾಕ್ಷ್ಯ. ವಕೀಲರ ಸಹಾಯ ಪಡೆಯಿರಿ.',
    ],
  },
};
