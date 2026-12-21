/**
 * Make an existing account the super admin: full access, and control over what the other admins can do.
 *
 *   npm run make-super-admin -- <mobile-or-email>                  keeps the account's email
 *   npm run make-super-admin -- <mobile-or-email> <new-email>      also sets the account's email
 *
 * This is the only way to become super admin; nobody can do it, or undo it, from the admin panel.
 * Forgot the super admin's password? `npm run create-admin -- <mobile> <new-password>` sets a new one.
 */
import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import User from '../models/User.js';
import { identify } from '../controllers/authController.js';

const [idArg, emailArg] = process.argv.slice(2);

async function run() {
  const lookup = identify(idArg);
  if (!lookup) throw new Error('Usage: npm run make-super-admin -- <10-digit mobile or email> [new email]');
  const email = emailArg === undefined ? undefined : identify(emailArg)?.email;
  if (emailArg !== undefined && !email) throw new Error(`"${emailArg}" is not a valid email address`);
  await connectDB();

  const user = await User.findOne(lookup);
  if (!user) throw new Error('No account uses this mobile number or email. Register it on the website first.');
  if (user.blocked) throw new Error('This account is blocked. Unblock it first.');
  if (email && (await User.exists({ email, _id: { $ne: user._id } }))) throw new Error('This email is already used by another account');

  user.role = 'admin';
  user.superAdmin = true;
  user.permissions = undefined;
  if (email) user.email = email;
  await user.save();
  const others = await User.countDocuments({ superAdmin: true, _id: { $ne: user._id } });
  console.log(`✔ ${user.name} (${user.phone ? `+91 ${user.phone}` : user.email}) is now the super admin${email ? `, email ${email}` : ''}`);
  if (others) console.log(`  Note: ${others} other account(s) are super admin too.`);
}

run()
  .catch((err) => {
    console.error(`✖ ${err.message}`);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
