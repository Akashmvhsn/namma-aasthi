/*
 * Sample papers for the "Documents to check" page. Simplified layouts with made-up names and numbers
 * (X = a digit on the real paper), shown with a SAMPLE watermark: for learning what to look at, never as a
 * real document. Real papers vary by office and year.
 *
 * Blocks, top to bottom: top (e-stamp strip), head (office lines), title, fields (label: value rows),
 * para, list, table, art (a drawing, see components/DocPaper.jsx), sign, seal (office endorsement), fine.
 * `m: n` puts the numbered mark n on a block, row or cell; marks[n - 1] says what to check there.
 */

const ESTAMP = { t: 'top', left: 'e-Stamp · ಇ-ಸ್ಟಾಂಪ್ · Govt. of Karnataka', right: 'Certificate No. IN-KAXXXXXXXXXXXXXXXX' };

export const SAMPLES = {
  saleDeed: {
    en: 'Sale deed', kn: 'ಕ್ರಯ ಪತ್ರ',
    blocks: [
      { ...ESTAMP, m: 1 },
      { t: 'title', text: 'SALE DEED · ಕ್ರಯ ಪತ್ರ' },
      { t: 'para', text: 'This Sale Deed is made on the 15th day of January 2026 at Madarihalli, Sample Taluk, between:' },
      { t: 'fields', rows: [
        { l: 'Seller (Vendor) · ಮಾರಾಟಗಾರರು', v: 'Sri K. Ramappa, S/o late Kempanna, aged 62, Aadhaar XXXX XXXX 1234', m: 2 },
        { l: 'Buyer (Purchaser) · ಖರೀದಿದಾರರು', v: 'Smt. S. Lakshmi, W/o S. Suresh, aged 38, Aadhaar XXXX XXXX 5678' },
      ] },
      { t: 'para', m: 3, text: 'WHEREAS the Vendor is the absolute owner of the Schedule Property, having purchased it under a sale deed dated 12-06-1998 registered as Document No. XXXX/1998-99 in the office of the Sub-Registrar, Sample Taluk, and the e-Khata stands in his name;' },
      { t: 'para', m: 4, text: 'The sale price of ₹ 45,00,000 (Rupees forty-five lakh only) has been paid by the Purchaser to the Vendor by RTGS from Sample Bank, UTR No. XXXXXXXXXXXX, the receipt of which the Vendor admits.' },
      { t: 'sub', text: 'SCHEDULE PROPERTY · ಸ್ವತ್ತಿನ ವಿವರ' },
      { t: 'fields', m: 5, rows: [
        { l: 'Property · ಸ್ವತ್ತು', v: 'Site No. 12, Madarihalli Layout, e-Khata (ePID) XXXXXXXXXXX' },
        { l: 'Measurement · ಅಳತೆ', v: 'East–West 30 ft × North–South 40 ft = 1,200 sq ft' },
        { l: 'Boundaries · ಚಕ್ಕುಬಂದಿ', v: 'East: 30 ft road · West: Site No. 13 · North: Site No. 11 · South: private property' },
      ] },
      { t: 'sign', items: ['Vendor · ಮಾರಾಟಗಾರರು', 'Purchaser · ಖರೀದಿದಾರರು', 'Witness 1 · ಸಾಕ್ಷಿ', 'Witness 2 · ಸಾಕ್ಷಿ'] },
      { t: 'seal', m: 6, text: 'Registered as Document No. MDL-1-XXXXX-2025-26, Book I · Sub-Registrar, Sample Taluk · photographs and thumb impressions taken' },
    ],
    marks: [
      { en: 'Stamp duty is paid on the e-stamp; its certificate number can be verified online.', kn: 'ಇ-ಸ್ಟಾಂಪ್‌ನಲ್ಲಿ ಮುದ್ರಾಂಕ ಶುಲ್ಕ ಪಾವತಿ; ಅದರ ಸಂಖ್ಯೆಯನ್ನು ಆನ್‌ಲೈನ್‌ನಲ್ಲಿ ಪರಿಶೀಲಿಸಬಹುದು.' },
      { en: 'The seller’s name and ID match the e-Khata or RTC, and the person you meet.', kn: 'ಮಾರಾಟಗಾರರ ಹೆಸರು, ಗುರುತಿನ ಚೀಟಿ ಇ-ಖಾತಾ ಅಥವಾ ಪಹಣಿಗೆ, ಮತ್ತು ನೀವು ಭೇಟಿಯಾದ ವ್ಯಕ್ತಿಗೆ ಹೊಂದಿಕೆಯಾಗಬೇಕು.' },
      { en: 'How the seller got it: ask for that earlier deed too (the title chain).', kn: 'ಮಾರಾಟಗಾರರಿಗೆ ಆಸ್ತಿ ಹೇಗೆ ಬಂತು: ಆ ಹಿಂದಿನ ಪತ್ರವನ್ನೂ ಕೇಳಿ (ಹಕ್ಕಿನ ಸರಪಳಿ).' },
      { en: 'The price and the bank payment are written in the deed.', kn: 'ಬೆಲೆ ಮತ್ತು ಬ್ಯಾಂಕ್ ಪಾವತಿಯ ವಿವರ ಪತ್ರದಲ್ಲಿ ಬರೆದಿರಬೇಕು.' },
      { en: 'Number, measurements and boundaries: the same in every paper and on the ground.', kn: 'ಸಂಖ್ಯೆ, ಅಳತೆ ಮತ್ತು ಚಕ್ಕುಬಂದಿ: ಎಲ್ಲಾ ದಾಖಲೆಗಳಲ್ಲೂ, ನೆಲದ ಮೇಲೂ ಒಂದೇ ಇರಬೇಕು.' },
      { en: 'The Sub-Registrar’s registration number. Without it, the deed is not registered.', kn: 'ಉಪ ನೋಂದಣಾಧಿಕಾರಿಯ ನೋಂದಣಿ ಸಂಖ್ಯೆ. ಇದಿಲ್ಲದಿದ್ದರೆ ಪತ್ರ ನೋಂದಣಿಯಾಗಿಲ್ಲ.' },
    ],
  },

  ec: {
    en: 'Encumbrance Certificate (Form 15)', kn: 'ಋಣಭಾರ ಪ್ರಮಾಣ ಪತ್ರ (ನಮೂನೆ 15)',
    blocks: [
      { t: 'head', lines: ['Department of Stamps and Registration · ನೋಂದಣಿ ಮತ್ತು ಮುದ್ರಾಂಕ ಇಲಾಖೆ', 'Office of the Sub-Registrar, Sample Taluk'] },
      { t: 'title', text: 'FORM No. 15 · ENCUMBRANCE CERTIFICATE · ನಮೂನೆ 15 · ಋಣಭಾರ ಪ್ರಮಾಣ ಪತ್ರ' },
      { t: 'fields', rows: [
        { l: 'Search period · ಅವಧಿ', v: '01-04-1995 to 30-11-2025', m: 1 },
        { l: 'Property · ಸ್ವತ್ತು', v: 'Site No. 12, Madarihalli Layout, Sy. No. 45/2, Sample Taluk', m: 2 },
      ] },
      { t: 'table', cols: ['Date', 'Deed · ಪತ್ರ', 'From → To', 'Doc. No.', 'Value'], rows: [
        [{ v: '12-06-1998', m: 3 }, 'Sale · ಕ್ರಯ', 'B. Nanjappa → K. Ramappa', 'XXXX/1998-99', '₹ 1,20,000'],
        [{ v: '04-08-2012', m: 4 }, 'Mortgage · ಅಡಮಾನ', 'K. Ramappa → Sample Bank', 'XXXX/2012-13', '₹ 10,00,000'],
        [{ v: '21-02-2019', m: 5 }, 'Release · ಬಿಡುಗಡೆ', 'Sample Bank → K. Ramappa', 'XXXX/2018-19', '—'],
      ] },
      { t: 'fine', m: 6, text: 'This certificate shows only the documents registered for this property during the period. Documents not registered and cases in court are not shown.' },
    ],
    marks: [
      { en: 'At least 30 years, up to this month.', kn: 'ಕನಿಷ್ಠ 30 ವರ್ಷಗಳು, ಈ ತಿಂಗಳವರೆಗೆ.' },
      { en: 'The same property as in the deed.', kn: 'ಪತ್ರದಲ್ಲಿರುವ ಅದೇ ಸ್ವತ್ತು.' },
      { en: 'The sale to the seller matches the deed they showed you.', kn: 'ಮಾರಾಟಗಾರರಿಗೆ ಆದ ಕ್ರಯ ಅವರು ತೋರಿಸಿದ ಪತ್ರಕ್ಕೆ ಹೊಂದಿಕೆಯಾಗಬೇಕು.' },
      { en: 'A mortgage means a loan was taken on the property.', kn: 'ಅಡಮಾನ ಎಂದರೆ ಆಸ್ತಿಯ ಮೇಲೆ ಸಾಲ ಪಡೆಯಲಾಗಿದೆ.' },
      { en: 'The release shows the loan was closed. No release = the loan is still on it.', kn: 'ಬಿಡುಗಡೆ ಪತ್ರ ಸಾಲ ತೀರಿದೆ ಎಂದು ತೋರಿಸುತ್ತದೆ. ಬಿಡುಗಡೆ ಇಲ್ಲ = ಸಾಲ ಇನ್ನೂ ಇದೆ.' },
      { en: 'Only registered documents: court cases need a separate search.', kn: 'ನೋಂದಾಯಿತ ದಾಖಲೆಗಳು ಮಾತ್ರ: ನ್ಯಾಯಾಲಯ ಪ್ರಕರಣಗಳಿಗೆ ಪ್ರತ್ಯೇಕ ಹುಡುಕಾಟ ಬೇಕು.' },
    ],
  },

  khata: {
    en: 'e-Khata extract', kn: 'ಇ-ಖಾತಾ ಉದ್ಧರಣ',
    blocks: [
      { t: 'head', lines: ['Sample City Corporation · ಮಾದರಿ ನಗರ ಪಾಲಿಕೆ', 'Revenue Department'] },
      { t: 'title', text: 'PROPERTY e-KHATA EXTRACT · ಆಸ್ತಿ ಇ-ಖಾತಾ ಉದ್ಧರಣ' },
      { t: 'fields', rows: [
        { l: 'Property ID (ePID) · ಆಸ್ತಿ ಸಂಖ್ಯೆ', v: 'XXXXXXXXXXX', m: 1 },
        { l: 'Owner · ಮಾಲೀಕರು', v: 'K. Ramappa', m: 2 },
        { l: 'Address · ವಿಳಾಸ', v: 'Site No. 12, 2nd Cross, Madarihalli Layout, Ward XX' },
        { l: 'Site area · ನಿವೇಶನ', v: '1,200 sq ft (30 × 40 ft)', m: 3 },
        { l: 'Built-up area · ಕಟ್ಟಡ', v: '1,850 sq ft (Ground + 1 floor)' },
        { l: 'Khata type · ಖಾತಾ ಪ್ರಕಾರ', v: 'A-Khata', m: 4 },
        { l: 'Use · ಬಳಕೆ', v: 'Residential · ವಸತಿ' },
        { l: 'Based on · ಆಧಾರ', v: 'Sale deed XXXX/1998-99 · Building plan XX/2004-05', m: 5 },
      ] },
      { t: 'seal', text: 'Digitally signed by the Assistant Revenue Officer · the real e-Khata has a QR code' },
    ],
    marks: [
      { en: 'The same property ID is on the tax receipt.', kn: 'ತೆರಿಗೆ ರಸೀದಿಯಲ್ಲೂ ಇದೇ ಆಸ್ತಿ ಸಂಖ್ಯೆ ಇರಬೇಕು.' },
      { en: 'The owner is the person selling or renting to you.', kn: 'ನಿಮಗೆ ಮಾರುವ ಅಥವಾ ಬಾಡಿಗೆಗೆ ಕೊಡುವವರೇ ಮಾಲೀಕರಾಗಿರಬೇಕು.' },
      { en: 'Site and built-up area match the deed and what is built.', kn: 'ನಿವೇಶನ ಮತ್ತು ಕಟ್ಟಡದ ವಿಸ್ತೀರ್ಣ ಪತ್ರಕ್ಕೆ ಮತ್ತು ಕಟ್ಟಿರುವುದಕ್ಕೆ ಹೊಂದಿಕೆಯಾಗಬೇಕು.' },
      { en: 'A-Khata is regular; B-Khata means a deviation.', kn: 'ಎ-ಖಾತಾ ಸಕ್ರಮ; ಬಿ-ಖಾತಾ ಎಂದರೆ ಲೋಪ ಇದೆ.' },
      { en: 'The deed it is based on is the seller’s deed.', kn: 'ಆಧಾರವಾಗಿರುವ ಪತ್ರ ಮಾರಾಟಗಾರರದೇ ಆಗಿರಬೇಕು.' },
    ],
  },

  taxReceipt: {
    en: 'Property tax receipt', kn: 'ಆಸ್ತಿ ತೆರಿಗೆ ರಸೀದಿ',
    blocks: [
      { t: 'head', lines: ['Sample City Corporation · ಮಾದರಿ ನಗರ ಪಾಲಿಕೆ'] },
      { t: 'title', text: 'PROPERTY TAX RECEIPT · ಆಸ್ತಿ ತೆರಿಗೆ ರಸೀದಿ' },
      { t: 'fields', rows: [
        { l: 'Year · ವರ್ಷ', v: '2025-26', m: 1 },
        { l: 'Property ID (ePID)', v: 'XXXXXXXXXXX', m: 2 },
        { l: 'Owner · ಮಾಲೀಕರು', v: 'K. Ramappa' },
        { l: 'Tax · ತೆರಿಗೆ', v: '₹ 4,850' },
        { l: 'Arrears · ಬಾಕಿ', v: '₹ 0', m: 3 },
        { l: 'Penalty · ದಂಡ', v: '₹ 0' },
        { l: 'Paid on · ಪಾವತಿ', v: '28-04-2025 · Challan No. XXXXXXXXXX' },
      ] },
    ],
    marks: [
      { en: 'Paid for the current year.', kn: 'ಈ ವರ್ಷದ ತೆರಿಗೆ ಪಾವತಿಯಾಗಿರಬೇಕು.' },
      { en: 'Same property ID as the e-Khata.', kn: 'ಇ-ಖಾತಾದಲ್ಲಿರುವ ಅದೇ ಆಸ್ತಿ ಸಂಖ್ಯೆ.' },
      { en: 'No arrears or penalty.', kn: 'ಬಾಕಿ ಅಥವಾ ದಂಡ ಇರಬಾರದು.' },
    ],
  },

  rtc: {
    en: 'RTC / Pahani', kn: 'ಪಹಣಿ (ಆರ್‌ಟಿಸಿ)',
    blocks: [
      { t: 'head', lines: ['ಕರ್ನಾಟಕ ಸರ್ಕಾರ · ಕಂದಾಯ ಇಲಾಖೆ (ಭೂಮಿ)', 'Record of Rights, Tenancy and Crops'] },
      { t: 'title', text: 'ಪಹಣಿ · RTC' },
      { t: 'fields', rows: [
        { l: 'ಗ್ರಾಮ · Village', v: 'ಮಾದರಿಹಳ್ಳಿ (Madarihalli), Sample Hobli, Sample Taluk' },
        { l: 'ಸರ್ವೆ ನಂ. / ಹಿಸ್ಸಾ · Survey / Hissa', v: '45 / 2', m: 1 },
        { l: 'ಒಟ್ಟು ವಿಸ್ತೀರ್ಣ · Extent', v: '3 ಎಕರೆ 20 ಗುಂಟೆ (3 acres 20 guntas)', m: 2 },
        { l: 'ಖರಾಬು · Kharab', v: 'ಎ (A): 0-04 · ಬಿ (B): 0-00', m: 3 },
        { l: 'ಭೂಮಿಯ ವಿಧ · Land type', v: 'ಖುಷ್ಕಿ (dry) · ಕೊಳವೆ ಬಾವಿ (borewell)' },
      ] },
      { t: 'table', cols: ['ಮಾಲೀಕರು · Owner', 'ವಿಸ್ತೀರ್ಣ', 'ಖಾತೆ', 'ಸ್ವಾಧೀನ ಹೇಗೆ · How acquired'], rows: [
        [{ v: 'ಕೆ. ರಾಮಪ್ಪ (K. Ramappa)', m: 4 }, '3-20', '112', { v: 'MR H12/1998-99 · ಕ್ರಯ (sale)', m: 5 }],
      ] },
      { t: 'fields', rows: [
        { l: 'ಋಣಗಳು · Liabilities', v: 'ಇಲ್ಲ (none)', m: 6 },
        { l: 'ಸಾಗುವಳಿದಾರರು · Cultivator', v: 'ಸ್ವಂತ (the owner)', m: 7 },
        { l: 'ಬೆಳೆ 2025-26 · Crop', v: 'ರಾಗಿ (ragi)' },
      ] },
      { t: 'fine', text: 'The real RTC has more columns, a QR code and the digital signature of the Village Administrative Officer.' },
    ],
    marks: [
      { en: 'Survey and hissa number match the deed and the sketch.', kn: 'ಸರ್ವೆ ಮತ್ತು ಹಿಸ್ಸಾ ಸಂಖ್ಯೆ ಪತ್ರ ಮತ್ತು ನಕ್ಷೆಗೆ ಹೊಂದಿಕೆಯಾಗಬೇಕು.' },
      { en: 'Extent in acres and guntas.', kn: 'ಎಕರೆ, ಗುಂಟೆಗಳಲ್ಲಿ ವಿಸ್ತೀರ್ಣ.' },
      { en: 'Kharab: B-kharab is government land and is not part of the sale.', kn: 'ಖರಾಬು: ಬಿ-ಖರಾಬು ಸರ್ಕಾರದ ಜಮೀನು, ಮಾರಾಟದಲ್ಲಿ ಸೇರುವುದಿಲ್ಲ.' },
      { en: 'Every owner listed must sign the sale.', kn: 'ಪಟ್ಟಿಯಲ್ಲಿರುವ ಪ್ರತಿ ಮಾಲೀಕರೂ ಮಾರಾಟಕ್ಕೆ ಸಹಿ ಹಾಕಬೇಕು.' },
      { en: 'The mutation (MR) number: ask for a copy of that entry.', kn: 'ಮ್ಯುಟೇಷನ್ (ಎಂ.ಆರ್) ಸಂಖ್ಯೆ: ಆ ನಮೂದಿನ ಪ್ರತಿ ಕೇಳಿ.' },
      { en: 'Liabilities show bank loans. It should say none.', kn: 'ಋಣಗಳು ಬ್ಯಾಂಕ್ ಸಾಲ ತೋರಿಸುತ್ತವೆ. ಇಲ್ಲ ಎಂದಿರಬೇಕು.' },
      { en: 'Anyone other than the owner cultivating it is a risk.', kn: 'ಮಾಲೀಕರಲ್ಲದೆ ಬೇರೆ ಯಾರಾದರೂ ಸಾಗುವಳಿ ಮಾಡುತ್ತಿದ್ದರೆ ಅಪಾಯ.' },
    ],
  },

  survey: {
    en: '11E sketch (survey)', kn: '11ಇ ನಕ್ಷೆ (ಸರ್ವೆ)',
    blocks: [
      { t: 'head', lines: ['ಭೂಮಾಪನ ಇಲಾಖೆ · Survey Settlement and Land Records', 'Sample Taluk'] },
      { t: 'title', text: '11E SKETCH · 11ಇ ನಕ್ಷೆ' },
      { t: 'fields', rows: [
        { l: 'Survey No. · ಸರ್ವೆ ನಂ.', v: '45/2 → part 45/2A for sale', m: 1 },
        { l: 'Extent · ವಿಸ್ತೀರ್ಣ', v: 'Total 3-20 · part for sale 1-00 (1 acre)', m: 2 },
      ] },
      { t: 'art', kind: 'survey' },
      { t: 'seal', m: 5, text: 'Prepared by a licensed surveyor · Approved by the ADLR, Sample Taluk' },
    ],
    marks: [
      { en: 'The survey number and the new part number.', kn: 'ಸರ್ವೆ ಸಂಖ್ಯೆ ಮತ್ತು ಹೊಸ ಭಾಗದ ಸಂಖ್ಯೆ.' },
      { en: 'The extent of the part you buy.', kn: 'ನೀವು ಖರೀದಿಸುವ ಭಾಗದ ವಿಸ್ತೀರ್ಣ.' },
      { en: 'Neighbouring survey numbers match what you see on the ground.', kn: 'ಅಕ್ಕಪಕ್ಕದ ಸರ್ವೆ ನಂಬರ್‌ಗಳು ನೆಲದ ಮೇಲೆ ಕಾಣುವುದಕ್ಕೆ ಹೊಂದಿಕೆಯಾಗಬೇಕು.' },
      { en: 'A road or path reaches your part.', kn: 'ನಿಮ್ಮ ಭಾಗಕ್ಕೆ ರಸ್ತೆ ಅಥವಾ ದಾರಿ ಇರಬೇಕು.' },
      { en: 'Approved by the survey office (ADLR).', kn: 'ಭೂಮಾಪನ ಕಚೇರಿ (ಎಡಿಎಲ್‌ಆರ್) ಅನುಮೋದಿಸಿರಬೇಕು.' },
    ],
  },

  conversion: {
    en: 'Land conversion order', kn: 'ಭೂ ಪರಿವರ್ತನೆ ಆದೇಶ',
    blocks: [
      { t: 'head', lines: ['Office of the Deputy Commissioner, Sample District', 'ಜಿಲ್ಲಾಧಿಕಾರಿಗಳ ಕಚೇರಿ'] },
      { t: 'fields', rows: [{ l: 'Order No. · ಆದೇಶ ಸಂಖ್ಯೆ', v: 'ALN(X)CR XX/2003-04, dated 18-11-2003', m: 1 }] },
      { t: 'title', text: 'ORDER · ಆದೇಶ' },
      { t: 'para', m: 2, text: 'Permission is granted under Section 95(2) of the Karnataka Land Revenue Act, 1964 to use 3 acres 16 guntas in Sy. No. 45/2 of Madarihalli village, Sample Taluk,' },
      { t: 'para', m: 3, text: 'for RESIDENTIAL purpose, subject to the following conditions:' },
      { t: 'list', items: [
        { text: 'The conversion fine of ₹ X,XX,XXX has been paid (Challan No. XXXX).', m: 4 },
        { text: 'The land shall be used only for the purpose permitted.' },
        { text: 'The layout or building plan shall be approved by the planning authority before any development.' },
      ] },
      { t: 'seal', text: 'Deputy Commissioner, Sample District (seal and signature)' },
    ],
    marks: [
      { en: 'Order number and date from the DC’s office.', kn: 'ಜಿಲ್ಲಾಧಿಕಾರಿ ಕಚೇರಿಯ ಆದೇಶ ಸಂಖ್ಯೆ ಮತ್ತು ದಿನಾಂಕ.' },
      { en: 'The survey number and extent (kharab is left out).', kn: 'ಸರ್ವೆ ನಂಬರ್ ಮತ್ತು ವಿಸ್ತೀರ್ಣ (ಖರಾಬು ಹೊರತುಪಡಿಸಿ).' },
      { en: 'The purpose: residential, commercial or industrial.', kn: 'ಉದ್ದೇಶ: ವಸತಿ, ವಾಣಿಜ್ಯ ಅಥವಾ ಕೈಗಾರಿಕೆ.' },
      { en: 'Conditions such as the fee were met.', kn: 'ಶುಲ್ಕದಂತಹ ಷರತ್ತುಗಳು ಪೂರೈಸಿರಬೇಕು.' },
    ],
  },

  layout: {
    en: 'Approved layout plan', kn: 'ಅನುಮೋದಿತ ಬಡಾವಣೆ ನಕ್ಷೆ',
    blocks: [
      { t: 'head', lines: ['Sample Urban Development Authority · ಮಾದರಿ ನಗರಾಭಿವೃದ್ಧಿ ಪ್ರಾಧಿಕಾರ'] },
      { t: 'title', text: 'APPROVED LAYOUT PLAN · ಅನುಮೋದಿತ ಬಡಾವಣೆ ನಕ್ಷೆ' },
      { t: 'fields', rows: [
        { l: 'Approval No. · ಅನುಮೋದನೆ', v: 'LAO/XX/2004-05, dated 10-03-2005', m: 1 },
        { l: 'Land · ಜಮೀನು', v: 'Sy. No. 45/2, Madarihalli · 3 acres 16 guntas' },
      ] },
      { t: 'art', kind: 'layout' },
      { t: 'seal', m: 5, text: 'Sites 1 to 24 released for sale by order No. XX/2006 · ನಿವೇಶನ ಬಿಡುಗಡೆ' },
    ],
    marks: [
      { en: 'The planning authority’s approval number.', kn: 'ಯೋಜನಾ ಪ್ರಾಧಿಕಾರದ ಅನುಮೋದನಾ ಸಂಖ್ಯೆ.' },
      { en: 'Your site number and its size.', kn: 'ನಿಮ್ಮ ನಿವೇಶನ ಸಂಖ್ಯೆ ಮತ್ತು ಅಳತೆ.' },
      { en: 'Parks and civic amenity (CA) sites can’t be sold as house sites.', kn: 'ಉದ್ಯಾನ ಮತ್ತು ನಾಗರಿಕ ಸೌಲಭ್ಯ (ಸಿಎ) ನಿವೇಶನಗಳನ್ನು ಮನೆ ನಿವೇಶನವಾಗಿ ಮಾರುವಂತಿಲ್ಲ.' },
      { en: 'Roads are as wide as on the plan.', kn: 'ರಸ್ತೆಗಳು ನಕ್ಷೆಯಲ್ಲಿರುವಷ್ಟೇ ಅಗಲ ಇರಬೇಕು.' },
      { en: 'The release order covers your site.', kn: 'ಬಿಡುಗಡೆ ಆದೇಶ ನಿಮ್ಮ ನಿವೇಶನವನ್ನೂ ಒಳಗೊಂಡಿರಬೇಕು.' },
    ],
  },

  plan: {
    en: 'Sanctioned building plan', kn: 'ಮಂಜೂರಾದ ಕಟ್ಟಡ ನಕ್ಷೆ',
    blocks: [
      { t: 'head', lines: ['Sample City Corporation · Town Planning'] },
      { t: 'title', text: 'SANCTIONED BUILDING PLAN · ಮಂಜೂರಾದ ಕಟ್ಟಡ ನಕ್ಷೆ' },
      { t: 'fields', rows: [
        { l: 'Plan No. · ನಕ್ಷೆ ಸಂಖ್ಯೆ', v: 'XX/2004-05, dated 02-08-2004', m: 1 },
        { l: 'Site · ನಿವೇಶನ', v: 'Site No. 12, Madarihalli Layout, 30 × 40 ft' },
        { l: 'Floors · ಮಹಡಿಗಳು', v: 'Ground + 1 floor', m: 2 },
        { l: 'Built-up area', v: '1,850 sq ft' },
      ] },
      { t: 'art', kind: 'plan' },
      { t: 'seal', m: 4, text: 'Sanction valid for construction up to 02-08-2006 · Assistant Director, Town Planning' },
    ],
    marks: [
      { en: 'The plan number: the same on the OC and e-Khata.', kn: 'ನಕ್ಷೆ ಸಂಖ್ಯೆ: ಒಸಿ ಮತ್ತು ಇ-ಖಾತಾದಲ್ಲೂ ಇದೇ ಇರಬೇಕು.' },
      { en: 'Floors built = floors sanctioned.', kn: 'ಕಟ್ಟಿದ ಮಹಡಿಗಳು = ಮಂಜೂರಾದ ಮಹಡಿಗಳು.' },
      { en: 'Open space (setbacks) left around the building.', kn: 'ಕಟ್ಟಡದ ಸುತ್ತ ಬಿಟ್ಟಿರುವ ಖಾಲಿ ಜಾಗ (ಸೆಟ್‌ಬ್ಯಾಕ್).' },
      { en: 'Built while the sanction was valid.', kn: 'ಮಂಜೂರಾತಿ ಊರ್ಜಿತವಿರುವಾಗಲೇ ಕಟ್ಟಲಾಗಿದೆ.' },
    ],
  },

  oc: {
    en: 'Occupancy Certificate', kn: 'ಸ್ವಾಧೀನ ಪ್ರಮಾಣ ಪತ್ರ',
    blocks: [
      { t: 'head', lines: ['Sample City Corporation · Town Planning'] },
      { t: 'title', text: 'OCCUPANCY CERTIFICATE · ಸ್ವಾಧೀನ ಪ್ರಮಾಣ ಪತ್ರ' },
      { t: 'fields', rows: [{ l: 'OC No.', v: 'OC/XX/2025-26, dated 14-07-2025', m: 1 }] },
      { t: 'para', m: 2, text: 'Certified that the residential apartment building “Sample Residency” at Sy. No. 45/2, Madarihalli, constructed as per sanctioned plan No. XX/2022-23,' },
      { t: 'para', m: 3, text: 'consisting of Basement + Ground + 4 floors with 32 flats, has been inspected and is fit for occupation.' },
      { t: 'seal', text: 'Joint Director, Town Planning (seal and signature)' },
    ],
    marks: [
      { en: 'OC number and date, from the authority that sanctioned the plan.', kn: 'ನಕ್ಷೆ ಮಂಜೂರು ಮಾಡಿದ ಪ್ರಾಧಿಕಾರದ ಒಸಿ ಸಂಖ್ಯೆ ಮತ್ತು ದಿನಾಂಕ.' },
      { en: 'The plan number is the sanctioned plan’s.', kn: 'ನಕ್ಷೆ ಸಂಖ್ಯೆ ಮಂಜೂರಾದ ನಕ್ಷೆಯದೇ.' },
      { en: 'Floors and flats match what is built.', kn: 'ಮಹಡಿಗಳು ಮತ್ತು ಫ್ಲ್ಯಾಟ್‌ಗಳು ಕಟ್ಟಿರುವುದಕ್ಕೆ ಹೊಂದಿಕೆಯಾಗಬೇಕು.' },
    ],
  },

  rera: {
    en: 'RERA registration', kn: 'ರೇರಾ ನೋಂದಣಿ',
    blocks: [
      { t: 'head', lines: ['Karnataka Real Estate Regulatory Authority', 'ಕರ್ನಾಟಕ ರಿಯಲ್ ಎಸ್ಟೇಟ್ ನಿಯಂತ್ರಣ ಪ್ರಾಧಿಕಾರ'] },
      { t: 'title', text: 'REGISTRATION CERTIFICATE OF PROJECT · ಯೋಜನೆ ನೋಂದಣಿ ಪ್ರಮಾಣ ಪತ್ರ' },
      { t: 'fields', rows: [
        { l: 'Registration No.', v: 'PRM/KA/RERA/XXXX/XXX/PR/XXXXXX/XXXXXX', m: 1 },
        { l: 'Project · ಯೋಜನೆ', v: 'Sample Residency, Sy. No. 45/2, Madarihalli' },
        { l: 'Promoter · ಪ್ರವರ್ತಕರು', v: 'Sample Developers Pvt. Ltd.', m: 2 },
        { l: 'Completion by · ಪೂರ್ಣಗೊಳ್ಳುವ ದಿನ', v: '31-12-2027', m: 3 },
        { l: 'Size · ಗಾತ್ರ', v: '5,600 sq m land · 32 apartments' },
      ] },
      { t: 'fine', m: 4, text: 'Look up this number on rera.karnataka.gov.in: approvals, progress reports and complaints are there.' },
    ],
    marks: [
      { en: 'The number exists on the RERA website for this project.', kn: 'ಈ ಸಂಖ್ಯೆ ರೇರಾ ಜಾಲತಾಣದಲ್ಲಿ ಇದೇ ಯೋಜನೆಗೆ ಇರಬೇಕು.' },
      { en: 'The promoter is the company in your agreement.', kn: 'ನಿಮ್ಮ ಕರಾರಿನಲ್ಲಿರುವ ಕಂಪನಿಯೇ ಪ್ರವರ್ತಕರು.' },
      { en: 'The promised completion date.', kn: 'ಭರವಸೆ ನೀಡಿದ ಪೂರ್ಣಗೊಳ್ಳುವ ದಿನಾಂಕ.' },
      { en: 'Progress reports and complaints on the website.', kn: 'ಜಾಲತಾಣದಲ್ಲಿನ ಪ್ರಗತಿ ವರದಿ ಮತ್ತು ದೂರುಗಳು.' },
    ],
  },

  rentAgreement: {
    en: 'Rent agreement', kn: 'ಬಾಡಿಗೆ ಕರಾರು ಪತ್ರ',
    blocks: [
      ESTAMP,
      { t: 'title', text: 'RENTAL AGREEMENT · ಬಾಡಿಗೆ ಕರಾರು ಪತ್ರ' },
      { t: 'para', m: 1, text: 'This agreement is made on 01-01-2026 between Sri K. Ramappa (Owner), owner of the house at Site No. 12, Madarihalli Layout (e-Khata XXXXXXXXXXX), and Sri R. Prakash (Tenant).' },
      { t: 'list', items: [
        { text: 'Period: 11 months, from 01-01-2026 to 30-11-2026.', m: 2 },
        { text: 'Rent: ₹ 18,000 a month, paid by the 5th, by bank transfer.', m: 3 },
        { text: 'Deposit: ₹ 1,00,000 paid by bank transfer (UTR XXXXXXXXXXXX), returned within 15 days of handing back the keys.', m: 4 },
        { text: 'Rent goes up 5% on renewal.' },
        { text: 'Either side gives one month’s notice.', m: 5 },
        { text: 'Tenant pays maintenance and small repairs; owner pays major repairs. Deductions from the deposit only for damage beyond normal use, at actual cost.', m: 6 },
      ] },
      { t: 'sign', m: 7, items: ['Owner · ಮಾಲೀಕರು', 'Tenant · ಬಾಡಿಗೆದಾರರು', 'Witness 1 · ಸಾಕ್ಷಿ', 'Witness 2 · ಸಾಕ್ಷಿ'] },
    ],
    marks: [
      { en: 'The owner’s name matches the e-Khata or tax receipt.', kn: 'ಮಾಲೀಕರ ಹೆಸರು ಇ-ಖಾತಾ ಅಥವಾ ತೆರಿಗೆ ರಸೀದಿಗೆ ಹೊಂದಿಕೆಯಾಗಬೇಕು.' },
      { en: 'Period: a year or more must be registered.', kn: 'ಅವಧಿ: ಒಂದು ವರ್ಷ ಅಥವಾ ಹೆಚ್ಚಾದರೆ ನೋಂದಣಿ ಕಡ್ಡಾಯ.' },
      { en: 'Rent and how it is paid.', kn: 'ಬಾಡಿಗೆ ಮತ್ತು ಪಾವತಿಯ ವಿಧಾನ.' },
      { en: 'Deposit, how it was paid and when it comes back.', kn: 'ಠೇವಣಿ, ಪಾವತಿಸಿದ ವಿಧಾನ ಮತ್ತು ಹಿಂತಿರುಗುವ ಸಮಯ.' },
      { en: 'Notice period.', kn: 'ಮುನ್ಸೂಚನೆ ಅವಧಿ.' },
      { en: 'Who pays for what, and what can be deducted.', kn: 'ಯಾವ ವೆಚ್ಚ ಯಾರದು, ಏನನ್ನು ಕಡಿತ ಮಾಡಬಹುದು.' },
      { en: 'Both sign with two witnesses; keep a copy.', kn: 'ಇಬ್ಬರೂ ಇಬ್ಬರು ಸಾಕ್ಷಿಗಳೊಂದಿಗೆ ಸಹಿ; ಒಂದು ಪ್ರತಿ ನಿಮ್ಮ ಬಳಿ.' },
    ],
  },

  bhogya: {
    en: 'Bhogya (lease) deed', kn: 'ಭೋಗ್ಯ ಪತ್ರ',
    blocks: [
      ESTAMP,
      { t: 'title', text: 'BHOGYA (LEASE) DEED · ಭೋಗ್ಯ ಪತ್ರ' },
      { t: 'para', text: 'This deed is made on 05-01-2026 between Sri K. Ramappa (Owner) and Smt. N. Shobha (Bhogyadar) for the house at Site No. 12, Madarihalli Layout (e-Khata XXXXXXXXXXX).' },
      { t: 'list', items: [
        { text: 'Bhogya amount: ₹ 10,00,000, paid by RTGS (UTR XXXXXXXXXXXX) on 05-01-2026.', m: 1 },
        { text: 'Period: 3 years, from 05-01-2026 to 04-01-2029.', m: 2 },
        { text: 'The Owner shall return the full amount on or before 04-01-2029. The Bhogyadar may stay in the house until it is returned in full.', m: 3 },
        { text: 'During the period, the Owner shall not sell, mortgage or give the property on bhogya to anyone else.', m: 4 },
        { text: 'Property tax: Owner. Water, electricity and maintenance: Bhogyadar.' },
      ] },
      { t: 'sign', items: ['Owner · ಮಾಲೀಕರು', 'Bhogyadar · ಭೋಗ್ಯದಾರರು', 'Witness 1 · ಸಾಕ್ಷಿ', 'Witness 2 · ಸಾಕ್ಷಿ'] },
      { t: 'seal', m: 5, text: 'Registered as Document No. MDL-1-XXXXX-2025-26 · Sub-Registrar, Sample Taluk' },
    ],
    marks: [
      { en: 'Amount and bank payment details.', kn: 'ಮೊತ್ತ ಮತ್ತು ಬ್ಯಾಂಕ್ ಪಾವತಿ ವಿವರ.' },
      { en: 'The period.', kn: 'ಅವಧಿ.' },
      { en: 'Refund date, and you stay until you are paid back in full.', kn: 'ಹಣ ಹಿಂತಿರುಗಿಸುವ ದಿನ, ಪೂರ್ಣ ಹಣ ಸಿಗುವವರೆಗೆ ನೀವು ಇರಬಹುದು.' },
      { en: 'No sale, loan or second bhogya during the term.', kn: 'ಅವಧಿಯಲ್ಲಿ ಮಾರಾಟ, ಸಾಲ ಅಥವಾ ಎರಡನೇ ಭೋಗ್ಯ ಇಲ್ಲ.' },
      { en: 'Registered at the Sub-Registrar office.', kn: 'ಉಪ ನೋಂದಣಾಧಿಕಾರಿ ಕಚೇರಿಯಲ್ಲಿ ನೋಂದಣಿಯಾಗಿದೆ.' },
    ],
  },

  familyTree: {
    en: 'Family tree certificate', kn: 'ವಂಶವೃಕ್ಷ ಪ್ರಮಾಣ ಪತ್ರ',
    blocks: [
      { t: 'head', lines: ['Office of the Tahsildar, Sample Taluk', 'ತಹಶೀಲ್ದಾರರ ಕಚೇರಿ'] },
      { t: 'title', text: 'FAMILY TREE CERTIFICATE · ವಂಶವೃಕ್ಷ ಪ್ರಮಾಣ ಪತ್ರ' },
      { t: 'fields', rows: [{ l: 'Family of · ಕುಟುಂಬ', v: 'Late Kempanna, Madarihalli village' }] },
      { t: 'art', kind: 'tree' },
      { t: 'seal', m: 3, text: 'Issued on the applicant’s statement and village records · Tahsildar, Sample Taluk' },
    ],
    marks: [
      { en: 'All children are listed, including daughters, married or not.', kn: 'ಮದುವೆಯಾದ ಅಥವಾ ಆಗದ ಹೆಣ್ಣುಮಕ್ಕಳೂ ಸೇರಿ ಎಲ್ಲಾ ಮಕ್ಕಳ ಹೆಸರು ಇರಬೇಕು.' },
      { en: 'A member who died: their children take their share and must sign.', kn: 'ಮೃತರಾದವರ ಪಾಲು ಅವರ ಮಕ್ಕಳಿಗೆ ಹೋಗುತ್ತದೆ; ಅವರೂ ಸಹಿ ಹಾಕಬೇಕು.' },
      { en: 'Issued by the Tahsildar’s office.', kn: 'ತಹಶೀಲ್ದಾರರ ಕಚೇರಿಯಿಂದ ನೀಡಲಾಗಿದೆ.' },
    ],
  },
};
