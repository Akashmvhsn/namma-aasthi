/**
 * Optional demo data so you can try the filters right away.
 *   npm run seed         -> creates a demo user + 60 sample listings across Karnataka
 *   npm run seed:clear   -> removes the demo user and all of its listings
 */
import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import User from './models/User.js';
import Property from './models/Property.js';
import { DISTRICTS } from './data/karnataka.js';
import { HOT_AREAS } from './data/hotAreas.js';

const DEMO_EMAIL = 'demo@nammaaasthi.local';
const DEMO_PHONE = '6000000001';
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const between = (min, max) => Math.round(min + Math.random() * (max - min));
const jitter = (v, d = 0.08) => v + (Math.random() - 0.5) * 2 * d;

const LOCALITIES = ['Gandhi Nagar', 'Vidya Nagar', 'Basaveshwara Nagar', 'Shivaji Nagar', 'Nehru Colony', 'Railway Station Road', 'KHB Colony', 'Ashok Nagar', 'Rajiv Gandhi Layout', 'Old Town', 'Ring Road', 'Hosur Road', 'Kuvempu Nagar', 'Saraswathipuram', 'Vijayanagar'];
const DIMS = [[20, 30], [30, 40], [30, 50], [40, 60], [50, 80]];
const CROPS = ['Coconut, arecanut', 'Paddy, sugarcane', 'Ragi, maize', 'Coffee, pepper', 'Mango orchard', 'Jowar, toor dal', 'Cotton, groundnut'];

function makeListing(owner) {
  // about half of the ads are in hot areas, so the area and pincode filters have something to show
  const hot = Math.random() < 0.5 ? pick(HOT_AREAS) : null;
  const d = DISTRICTS.find((x) => x.name === hot?.district) || pick(DISTRICTS);
  const taluk = hot?.taluk || pick(d.taluks);
  const category = pick(['apartment', 'apartment', 'house', 'house', 'commercial', 'plot', 'plot', 'agricultural', 'agricultural', 'agricultural']);
  const listingType = ['agricultural', 'plot'].includes(category) ? pick(['sale', 'sale', 'lease']) : pick(['sale', 'rent', 'lease']);
  const base = {
    owner,
    listingType,
    category,
    location: { district: d.name, taluk, locality: hot?.name || pick(LOCALITIES), pincode: hot?.pincode },
    geo: { type: 'Point', coordinates: hot ? [jitter(hot.lng, 0.01), jitter(hot.lat, 0.01)] : [jitter(d.lng), jitter(d.lat)] },
    images: [],
    contactPhone: DEMO_PHONE,
    views: between(0, 400),
    createdAt: new Date(Date.now() - between(0, 60) * 86400000),
  };

  if (category === 'agricultural') {
    const acres = pick([1, 2, 3, 5, 8, 12, 20]);
    return {
      ...base,
      title: `${acres} acre fertile agricultural land near ${taluk}`,
      description: `Well maintained ${acres} acre farm land in ${taluk} taluk, ${d.name}. Clear title, RTC (Pahani) available. Suitable for horticulture and plantation. Sample listing for testing.`,
      price: listingType === 'lease' ? acres * between(30, 80) * 1000 : acres * between(8, 45) * 100000,
      area: { value: acres, unit: 'acre' },
      facing: pick(['east', 'north', undefined]),
      farm: {
        waterSource: [pick(['borewell', 'openwell', 'canal', 'river', 'rainfed'])],
        soilType: pick(['red', 'black', 'laterite', 'alluvial']),
        crops: pick(CROPS),
        roadAccess: Math.random() > 0.3,
        electricity: Math.random() > 0.4,
        surveyNumber: `${between(10, 400)}/${between(1, 9)}`,
        rtcAvailable: true,
      },
    };
  }
  if (category === 'plot') {
    const [l, b] = pick(DIMS);
    return {
      ...base,
      title: `${l}x${b} ${pick(['east', 'north', 'west'])} facing site in ${base.location.locality}`,
      description: `BDA/DTCP approved ${l}x${b} site with A-Khata, all documents clear, near main road in ${taluk}. Sample listing for testing.`,
      price: l * b * between(1500, 9000),
      area: { value: l * b, unit: 'sqft' },
      dimensions: { length: l, breadth: b },
      facing: pick(['east', 'north', 'west', 'south']),
    };
  }
  if (category === 'commercial') {
    const sqft = between(200, 3000);
    const kind = pick(['Shop', 'Office space', 'Showroom', 'Warehouse']);
    return {
      ...base,
      title: `${sqft} sq.ft ${kind.toLowerCase()} for ${listingType} in ${base.location.locality}`,
      description: `${kind} on a busy road in ${base.location.locality}, ${taluk}, with good footfall and parking. Sample listing for testing.`,
      price: { sale: sqft * between(5000, 14000), rent: sqft * between(25, 90), lease: between(5, 40) * 100000 }[listingType],
      area: { value: sqft, unit: 'sqft' },
      ageYears: pick([0, 2, 5, 10, 15]),
      constructionStatus: 'ready',
      furnishing: pick(['unfurnished', 'semi', 'full']),
      floor: pick(['Ground', '1 of 3', '2 of 4']),
      parking: Math.random() > 0.4,
      amenities: ['lift', 'power_backup', 'security', 'cctv'].filter(() => Math.random() > 0.4),
    };
  }
  const bhk = pick(['1rk', '1bhk', '2bhk', '2bhk', '3bhk', '4bhk', '5bhk+']);
  const sqft = bhk ? { '1rk': 350, '1bhk': 600, '2bhk': 1050, '3bhk': 1500, '4bhk': 2200, '5bhk+': 3200 }[bhk] + between(-80, 200) : between(300, 2500);
  const priceFor = { sale: sqft * between(3500, 9500), rent: between(6, 60) * 1000, lease: between(5, 30) * 100000 }[listingType];
  const label = bhk ? bhk.toUpperCase().replace('BHK+', ' BHK+').replace('BHK', ' BHK').replace('RK', ' RK') : '';
  return {
    ...base,
    bhk,
    title: `${label} ${category === 'house' ? pick(['independent house', 'villa']) : category} for ${listingType} in ${base.location.locality}`.trim(),
    description: `Spacious and well ventilated property in ${base.location.locality}, ${taluk}. Close to schools, hospitals and bus stand. Cauvery/borewell water, 24x7 security. Sample listing for testing.`,
    price: priceFor,
    deposit: listingType === 'rent' ? priceFor * 6 : undefined,
    priceNegotiable: Math.random() > 0.5,
    area: { value: sqft, unit: 'sqft' },
    ageYears: pick([0, 1, 2, 4, 7, 12, 18, 25]),
    constructionStatus: 'ready',
    furnishing: pick(['unfurnished', 'semi', 'full']),
    facing: pick(['east', 'north', 'west', 'south', 'north-east']),
    bathrooms: bhk ? Math.max(1, parseInt(bhk, 10) || 1) : 1,
    parking: Math.random() > 0.4,
    amenities: ['security', 'power_backup', 'borewell', 'cctv'].filter(() => Math.random() > 0.4),
  };
}

async function run() {
  await connectDB();
  const clear = process.argv.includes('--clear');
  let user = await User.findOne({ $or: [{ email: DEMO_EMAIL }, { phone: DEMO_PHONE }] });

  if (clear) {
    if (user) {
      const { deletedCount } = await Property.deleteMany({ owner: user._id });
      await user.deleteOne();
      console.log(`Removed demo user and ${deletedCount} demo listings.`);
    } else console.log('No demo data found.');
    return;
  }

  if (!user) {
    user = await User.create({ name: 'Demo Seller', email: DEMO_EMAIL, password: 'demo1234', phone: DEMO_PHONE, accountType: 'agent' });
  }
  const docs = Array.from({ length: 60 }, () => makeListing(user._id));
  await Property.insertMany(docs);
  console.log(`Inserted ${docs.length} demo listings. Demo login: ${DEMO_PHONE} or ${DEMO_EMAIL} / demo1234`);
}

run()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
