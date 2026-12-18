import mongoose from 'mongoose';
import {
  LISTING_TYPES, ALL_CATEGORIES, BHK_TYPES, LEVELS, AREA_UNITS, FURNISHING, FACING, CONSTRUCTION_STATUS,
  WATER_SOURCES, SOIL_TYPES, LAND_CONVERSION, AMENITIES, STATUSES, MAX_IMAGES,
} from '../data/constants.js';

const { Schema } = mongoose;

const mediaSchema = new Schema(
  { url: { type: String, required: true }, filename: { type: String } },
  { _id: false }
);

const propertySchema = new Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, default: '', maxlength: 5000 },
    listingType: { type: String, enum: LISTING_TYPES, required: true },
    category: { type: String, enum: ALL_CATEGORIES, required: true },
    bhk: { type: String, enum: BHK_TYPES },
    levels: { type: String, enum: LEVELS }, // single floor / duplex / triplex

    price: { type: Number, required: true, min: 0 },
    priceNegotiable: { type: Boolean, default: false },
    deposit: { type: Number, min: 0 },

    // Area as entered by the owner (e.g. 3 acre, 20 gunta, 1200 sqft) + normalised sq.ft for filtering
    area: {
      value: { type: Number, required: true, min: 0 },
      unit: { type: String, enum: Object.keys(AREA_UNITS), default: 'sqft' },
    },
    areaSqft: { type: Number, index: true },
    // Site dimensions in feet, e.g. 30 x 40
    dimensions: {
      length: { type: Number, min: 0 },
      breadth: { type: Number, min: 0 },
    },

    ageYears: { type: Number, min: 0 },
    constructionStatus: { type: String, enum: CONSTRUCTION_STATUS },
    furnishing: { type: String, enum: FURNISHING },
    facing: { type: String, enum: FACING },
    bathrooms: { type: Number, min: 0 },
    floor: { type: String, maxlength: 30 },
    parking: { type: Boolean, default: false },
    amenities: [{ type: String, enum: AMENITIES }],

    // Farm land specific details (for farmers selling large areas)
    farm: {
      waterSource: [{ type: String, enum: WATER_SOURCES }],
      soilType: { type: String, enum: SOIL_TYPES },
      crops: { type: String, maxlength: 200 },
      roadAccess: { type: Boolean },
      electricity: { type: Boolean },
      surveyNumber: { type: String, maxlength: 50 },
      rtcAvailable: { type: Boolean },
      landConversion: { type: String, enum: LAND_CONVERSION },
    },

    location: {
      district: { type: String, required: true },
      taluk: { type: String, required: true },
      locality: { type: String, required: true, maxlength: 100 },
      address: { type: String, maxlength: 300 },
      pincode: { type: String, maxlength: 6 },
    },
    // GeoJSON point: coordinates = [longitude, latitude]
    geo: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number], required: true },
    },
    // true when the owner didn't pin the map: geo is then the taluk / district centre
    geoApprox: { type: Boolean, default: false },

    images: {
      type: [mediaSchema],
      validate: [(v) => v.length <= MAX_IMAGES, `Maximum ${MAX_IMAGES} images allowed`],
    },
    video: { type: mediaSchema, default: undefined },

    owner: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    contactPhone: { type: String },
    status: { type: String, enum: STATUSES, default: 'active' },
    views: { type: Number, default: 0 },

    // Moderation (set only by admins). Independent of `status`, so owners cannot undo it.
    adminHidden: { type: Boolean, default: false },
    adminNote: { type: String, maxlength: 300 },
    ownerBlocked: { type: Boolean, default: false }, // owner's account is blocked
  },
  { timestamps: true }
);

/** Conditions every publicly visible listing must meet. */
export const PUBLIC_FILTER = { status: 'active', adminHidden: { $ne: true }, ownerBlocked: { $ne: true } };

propertySchema.index({ geo: '2dsphere' });
propertySchema.index({ status: 1, createdAt: -1 });
propertySchema.index({ 'location.district': 1, 'location.taluk': 1, status: 1 });
propertySchema.index({ 'location.pincode': 1, status: 1 });
propertySchema.index({ price: 1 });

propertySchema.pre('validate', function normaliseArea() {
  if (this.area && this.area.value != null) {
    this.areaSqft = Math.round(this.area.value * (AREA_UNITS[this.area.unit] || 1));
  }
});

propertySchema.set('toJSON', {
  transform(_doc, ret) {
    delete ret.__v;
    return ret;
  },
});

export default mongoose.models.Property || mongoose.model('Property', propertySchema);
