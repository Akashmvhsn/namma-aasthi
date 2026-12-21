import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { ACCOUNT_TYPES } from '../data/constants.js';
import { permissionsOf } from '../utils/permissions.js';

// A forgot-password code, stored hashed (see services/passwordReset.js)
const resetSchema = new mongoose.Schema(
  { codeHash: String, expires: Date, attempts: { type: Number, default: 0 }, via: { type: String, enum: ['email', 'admin'] }, sentAt: Date },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 60 },
    // Sign-in works with EITHER the phone number or the email + the same password.
    // Phone is mandatory at sign-up; email is optional (unique only when present).
    email: { type: String, unique: true, sparse: true, lowercase: true, trim: true },
    password: { type: String, select: false }, // always set at registration (bcrypt hash)
    avatar: { type: String },
    phone: { type: String, trim: true, unique: true, sparse: true }, // 10-digit Indian mobile
    district: { type: String },
    // Chosen at sign-up, can be switched later. Decides how many ads may be available at a time.
    accountType: { type: String, enum: ACCOUNT_TYPES, default: 'user' },
    favorites: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Property' }],
    lastSeen: { type: Date },
    // Admins are made by the super admin (Admin → Users) or with `npm run create-admin`.
    role: { type: String, enum: ['user', 'admin'], default: 'user', index: true },
    // Full access, and decides what the other admins may do. Set only with `npm run make-super-admin`.
    superAdmin: { type: Boolean },
    // What an admin may do (see utils/permissions.js); missing = everything except managing admins
    permissions: { type: [String], default: undefined },
    blocked: { type: Boolean, default: false },
    blockedReason: { type: String, maxlength: 300 },
    // Set when the password is reset. Logins from before then stop working, which signs out other devices.
    passwordChangedAt: { type: Date },
    reset: { type: resetSchema, select: false },
    // The user asked for a password reset the site couldn't email, so an admin should call them
    resetRequestedAt: { type: Date },
  },
  { timestamps: true }
);

userSchema.pre('save', async function hashPassword() {
  if (!this.isModified('password') || !this.password) return;
  this.password = await bcrypt.hash(this.password, 10);
});

userSchema.methods.comparePassword = function comparePassword(plain) {
  if (!this.password) return Promise.resolve(false);
  return bcrypt.compare(plain, this.password);
};

/** Who is behind an ad, as shown to buyers: 'admin', 'agent' or 'user' (owner). */
export const sellerType = (user) => (user?.role === 'admin' ? 'admin' : user?.accountType === 'agent' ? 'agent' : 'user');

userSchema.set('toJSON', {
  transform(_doc, ret) {
    delete ret.password;
    delete ret.reset;
    delete ret.__v;
    if (ret.role === 'admin') ret.permissions = permissionsOf(ret);
    else delete ret.permissions;
    return ret;
  },
});

export default mongoose.models.User || mongoose.model('User', userSchema);
