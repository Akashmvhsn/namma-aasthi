import mongoose from 'mongoose';

const { Schema } = mongoose;

/**
 * Site-wide settings an admin changes from the admin panel, one document per setting
 * (_id 'features': which parts of the site users can see and use; 'logo': the logo beside the site's name).
 */
const settingSchema = new Schema(
  {
    _id: { type: String },
    value: { type: Schema.Types.Mixed, default: {} },
    updatedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true, minimize: false }
);

export default mongoose.model('Setting', settingSchema);
