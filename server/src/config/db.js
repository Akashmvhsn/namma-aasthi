import mongoose from 'mongoose';

export async function connectDB(uri = process.env.MONGO_URI) {
  if (!uri) {
    throw new Error('MONGO_URI is missing. Copy server/.env.example to server/.env and fill it in.');
  }
  mongoose.set('strictQuery', true);
  await mongoose.connect(uri, {
    dbName: process.env.MONGO_DB_NAME || undefined,
    serverSelectionTimeoutMS: 15000,
  });
  // Make the DB indexes match the schemas (2dsphere geo index, sparse unique phone/email, …)
  // before serving queries. syncIndexes also replaces older index definitions after upgrades.
  await Promise.all(Object.values(mongoose.models).map((m) => m.syncIndexes()));
  console.log(`✔ MongoDB connected → ${mongoose.connection.host} / ${mongoose.connection.name}`);
}
