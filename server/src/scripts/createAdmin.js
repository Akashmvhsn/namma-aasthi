/**
 * Create a new admin, or promote an existing account to admin.
 *
 *   npm run create-admin -- <mobile-or-email> <password> ["Full Name"]
 *   npm run create-admin -- <mobile-or-email>                 (promote an existing user, keep their password)
 *
 * Examples:
 *   npm run create-admin -- 9876543210 MyStrongPass "Akash"
 *   npm run create-admin -- admin@example.com MyStrongPass "Site Admin"
 *
 * The super admin can also make admins on the website (Admin → Users → Make admin) and decides what each one
 * may do (Admin → Admins). An admin made here can do everything except manage other admins until then.
 * To make the super admin: npm run make-super-admin
 */
import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import User from '../models/User.js';
import { identify } from '../controllers/authController.js';

const [idArg, password, ...nameParts] = process.argv.slice(2);
const name = nameParts.join(' ').trim() || 'Admin';

async function run() {
  const lookup = identify(idArg);
  if (!lookup) {
    throw new Error('Usage: npm run create-admin -- <10-digit mobile or email> <password> ["Full Name"]');
  }
  if (password !== undefined && password.length < 8) {
    throw new Error('Admin password must be at least 8 characters');
  }
  await connectDB();

  const label = lookup.phone ? `+91 ${lookup.phone}` : lookup.email;
  let user = await User.findOne(lookup).select('+password');
  if (!user) {
    if (!password) throw new Error(`No account with ${label}. Provide a password to create one.`);
    user = new User({ name, ...lookup, password, role: 'admin' });
    await user.save();
    console.log(`✔ Admin created: ${label}`);
  } else {
    user.role = 'admin';
    user.blocked = false;
    user.blockedReason = undefined;
    if (password) user.password = password;
    await user.save();
    console.log(`✔ ${label} is now an admin${password ? ' (password updated)' : ''}`);
  }
  console.log('  Sign in at /admin/login with this mobile number or email and the password.');
}

run()
  .catch((err) => {
    console.error(`✖ ${err.message}`);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
