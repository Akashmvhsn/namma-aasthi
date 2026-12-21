/*
 * What the super admin can let each admin do. The server has the same keys (server/src/utils/permissions.js)
 * and refuses anything an admin hasn't been given.
 */
export const ACCESS_GROUPS = [
  {
    title: 'Overview',
    kn: 'ಅವಲೋಕನ',
    items: [
      { key: 'overview', en: 'See the numbers', kn: 'ಅಂಕಿಅಂಶ ನೋಡಿ', help: 'Totals of users, ads, chats and storage.' },
    ],
  },
  {
    title: 'Listings',
    kn: 'ಜಾಹೀರಾತುಗಳು',
    items: [
      { key: 'listings.view', en: 'See all ads', kn: 'ಜಾಹೀರಾತು ನೋಡಿ', help: 'Includes hidden ads and the owners’ contact details.' },
      { key: 'listings.hide', en: 'Hide and show ads', kn: 'ಮರೆಮಾಡಿ / ತೋರಿಸಿ', help: 'Take an ad off the site with a note to its owner, or put it back.' },
      { key: 'listings.delete', en: 'Delete ads', kn: 'ಅಳಿಸಿ', help: 'Removes the ad and its photos for good.' },
    ],
  },
  {
    title: 'Users',
    kn: 'ಬಳಕೆದಾರರು',
    items: [
      { key: 'users.view', en: 'See all users', kn: 'ಬಳಕೆದಾರರನ್ನು ನೋಡಿ', help: 'Names, mobile numbers and emails.' },
      { key: 'users.block', en: 'Block and unblock users', kn: 'ನಿರ್ಬಂಧಿಸಿ', help: 'A blocked user can’t sign in and their ads are hidden.' },
      { key: 'users.reset', en: 'Give password reset codes', kn: 'ಪಾಸ್‌ವರ್ಡ್ ಕೋಡ್', help: 'Whoever has a code can sign in as that user. Give this only to people you trust.' },
      { key: 'users.delete', en: 'Delete users', kn: 'ಖಾತೆ ಅಳಿಸಿ', help: 'Removes the account and all its ads for good.' },
    ],
  },
  {
    title: 'Website',
    kn: 'ಜಾಲತಾಣ',
    items: [
      { key: 'features', en: 'Switch features on and off', kn: 'ಸೌಲಭ್ಯಗಳು', help: 'Everything in the Features tab except the logo.' },
      { key: 'logo', en: 'Change the logo', kn: 'ಲೋಗೋ ಬದಲಿಸಿ', help: 'The picture beside the site’s name.' },
    ],
  },
];
export const ACCESS_LIST = ACCESS_GROUPS.flatMap((g) => g.items);
export const ALL_ACCESS = ACCESS_LIST.map((a) => a.key);
/** A new admin starts with this; the super admin changes it before saving. */
export const NEW_ADMIN_ACCESS = ['overview', 'listings.view', 'listings.hide'];

const viewOf = (key) => (key.includes('.') ? `${key.split('.')[0]}.view` : null);

/** Turning on “hide ads” also turns on “see ads”; turning “see ads” off turns off the rest of its group. */
export function toggleAccess(list, key) {
  const next = new Set(list);
  const view = viewOf(key);
  if (!next.has(key)) {
    next.add(key);
    if (view) next.add(view);
  } else if (key === view) {
    ALL_ACCESS.filter((k) => viewOf(k) === view).forEach((k) => next.delete(k));
  } else {
    next.delete(key);
  }
  return ALL_ACCESS.filter((k) => next.has(k));
}
