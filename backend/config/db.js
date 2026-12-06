import mongoose from 'mongoose';

/**
 * Connect to MongoDB using Mongoose and the MONGODB_URI environment variable.
 * Fails fast with a clear error message if connection cannot be established.
 */
const connectDB = async (uriOverride) => {
  const mongoUri = uriOverride || process.env.MONGODB_URI;

  if (!mongoUri) {
    throw new Error('MONGODB_URI is not defined in environment variables.');
  }

  const conn = await mongoose.connect(mongoUri, {
    serverSelectionTimeoutMS: 5000
  });

  console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
  return conn;
};

export default connectDB;
