import { ApiError } from './http.js';

/*
 * What an admin may do in the admin panel. The super admin decides this for every other admin
 * (Admin → Admins) and always has everything. Making and removing admins, changing their access and giving
 * an admin a password reset code are for the super admin alone, so they aren't in this list.
 * The website has the same keys, with their names (client/src/data/adminAccess.js).
 */
export const PERMISSIONS = [
  'overview',
  'listings.view', 'listings.hide', 'listings.delete',
  'users.view', 'users.block', 'users.reset', 'users.delete',
  'features', 'logo',
];

/** Doing something with listings or users needs seeing them: 'users.block' also gives 'users.view'. */
const withViews = (list) => {
  const all = new Set(list);
  for (const p of list) if (p.includes('.')) all.add(`${p.split('.')[0]}.view`);
  return PERMISSIONS.filter((p) => all.has(p));
};

/**
 * The permissions an account has. An admin the super admin hasn't set any for (`permissions` missing: admins
 * from before this existed, or made with `npm run create-admin`) has all of them.
 */
export function permissionsOf(user) {
  if (user?.role !== 'admin') return [];
  if (user.superAdmin || !Array.isArray(user.permissions)) return [...PERMISSIONS];
  return withViews(user.permissions);
}

export const can = (user, permission) => permissionsOf(user).includes(permission);

/** Checks a list sent by the super admin and returns it in the standard order. */
export function parsePermissions(raw) {
  if (!Array.isArray(raw) || !raw.length) throw new ApiError(400, 'Choose at least one thing this admin can do');
  const unknown = raw.find((p) => !PERMISSIONS.includes(p));
  if (unknown !== undefined) throw new ApiError(400, `Unknown access: ${String(unknown).slice(0, 40)}`);
  return withViews(raw);
}
