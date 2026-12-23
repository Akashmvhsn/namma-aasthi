/*
 * Parts of the site an admin can switch off for users (Admin → Features). The server keeps the same keys
 * (server/src/services/features.js) and refuses the actions of a switched-off feature, marked `api: true`.
 */
export const FEATURE_GROUPS = [
  {
    title: 'Contacting sellers',
    kn: 'ಮಾರಾಟಗಾರರ ಸಂಪರ್ಕ',
    items: [
      { key: 'chat', en: 'Chat with sellers', kn: 'ಚಾಟ್', api: true,
        help: 'The “Chat with seller” button and Messages. Off: no new chats or messages; buyers call instead.' },
      { key: 'phone', en: 'Seller phone numbers', kn: 'ಫೋನ್ ಸಂಖ್ಯೆ', api: true,
        help: 'The “Show phone number” button on ads. Off: buyers can only chat.' },
      { key: 'favourites', en: 'Save to favourites', kn: 'ಮೆಚ್ಚಿನವು', api: true,
        help: 'The heart on ads and the Favourites page.' },
      { key: 'share', en: 'Share & WhatsApp buttons', kn: 'ಹಂಚಿಕೊಳ್ಳಿ',
        help: 'Share and WhatsApp buttons on ad pages.' },
    ],
  },
  {
    title: 'Accounts & posting',
    kn: 'ಖಾತೆ ಮತ್ತು ಜಾಹೀರಾತು',
    items: [
      { key: 'posting', en: 'Users can post ads', kn: 'ಜಾಹೀರಾತು ಸೇರಿಸಿ', api: true,
        help: 'Off: “Post property” buttons are hidden and new ads are refused. Owners can still edit their ads, and admins can still post.' },
      { key: 'registration', en: 'New sign-ups', kn: 'ಹೊಸ ನೋಂದಣಿ', api: true,
        help: 'Off: “Create account” is closed. Existing users can still log in.' },
      { key: 'agents', en: 'Agent accounts', kn: 'ಏಜೆಂಟ್ ಖಾತೆ', api: true,
        help: 'Signing up as, or switching to, an agent (no ad limit). Off: only user accounts; existing agents stay agents.' },
      { key: 'videos', en: 'Videos in ads', kn: 'ವಿಡಿಯೋ', api: true,
        help: 'Video upload when posting, and videos on ad pages.' },
    ],
  },
  {
    title: 'Property page',
    kn: 'ಆಸ್ತಿ ಪುಟ',
    items: [
      { key: 'emi', en: 'EMI calculator', kn: 'EMI ಲೆಕ್ಕ', help: 'The home-loan EMI calculator on ads for sale.' },
      { key: 'map', en: 'Maps', kn: 'ನಕ್ಷೆ', help: 'The map on ad pages and the Map view in search. Owners can still pin the spot when posting.' },
      { key: 'similar', en: 'Similar properties', kn: 'ಇದೇ ರೀತಿಯ ಆಸ್ತಿಗಳು', help: 'The “Similar properties” row under each ad.' },
      { key: 'docGuide', en: 'Documents guide', kn: 'ದಾಖಲೆ ಮಾರ್ಗದರ್ಶಿ',
        help: 'The “Documents to check” page: sample papers, the read-aloud note, and its links on ads, the home page and the footer.' },
    ],
  },
  {
    title: 'Home & search',
    kn: 'ಮುಖಪುಟ ಮತ್ತು ಹುಡುಕಾಟ',
    items: [
      { key: 'pincodeSearch', en: 'Search by pincode', kn: 'ಪಿನ್ ಕೋಡ್ ಹುಡುಕಾಟ', api: true,
        help: 'Finding ads by pincode: the home search box, Filters and the top search bar. Off: people search by district, city and hot area, and the home search box asks for the district first, then shows its hot areas. Ads still have a pincode.' },
      { key: 'heroSlider', en: 'Photo slider on the home page', kn: 'ಫೋಟೋ ಸ್ಲೈಡರ್', help: 'The sliding property photos at the top of the home page.' },
      { key: 'hotAreas', en: 'Hot areas', kn: 'ಜನಪ್ರಿಯ ಪ್ರದೇಶಗಳು', help: 'Popular areas on the home page, in Filters and when posting an ad.' },
      { key: 'budgetChips', en: 'Budget capsules', kn: 'ಬಜೆಟ್', help: '“Under ₹10 Lakh” style buttons in search and Filters. Typing a min / max price still works.' },
      { key: 'quotes', en: 'Kannada quotes', kn: 'ನುಡಿಮುತ್ತುಗಳು', help: 'The rotating Kannada sayings on the home, login, chat and other pages.' },
      { key: 'langToggle', en: 'ಕ → En language button', kn: 'ಭಾಷೆ ಬಟನ್', help: 'Off: the button is hidden and everyone sees the bilingual (Kannada + English) site.' },
    ],
  },
];

export const FEATURE_LIST = FEATURE_GROUPS.flatMap((g) => g.items);
export const FEATURE_KEYS = FEATURE_LIST.map((f) => f.key);

/** The logos an admin can choose from (Admin → Features). The server keeps the same keys (server/src/services/logo.js). */
export const LOGOS = [
  { key: 'emblem', en: 'Flag with Gandaberunda', kn: 'ಗಂಡಭೇರುಂಡ ಧ್ವಜ' },
  { key: 'flag', en: 'Karnataka flag', kn: 'ಕನ್ನಡ ಧ್ವಜ' },
  { key: 'map', en: 'Karnataka map', kn: 'ಕರ್ನಾಟಕ ನಕ್ಷೆ' },
];
