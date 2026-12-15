import mongoose from 'mongoose';

export async function connectDatabase() {
  if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI is missing. Add it to nearserve-backend/.env');
  }
  await mongoose.connect(process.env.MONGODB_URI, { dbName: 'nearserve' });
  console.log(`MongoDB connected: ${mongoose.connection.name}`);
}
