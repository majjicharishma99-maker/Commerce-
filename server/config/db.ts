import mongoose from 'mongoose';

let isConnectedToMongo = false;

export const connectDB = async () => {
  const mongoURI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/nexus_social';
  
  try {
    mongoose.set('strictQuery', false);
    await mongoose.connect(mongoURI, {
      serverSelectionTimeoutMS: 2000, // Timeout quickly if no mongo daemon is local
    });
    isConnectedToMongo = true;
    console.log('✅ Connected to MongoDB via Mongoose');
  } catch (error) {
    console.log('ℹ️ MongoDB server not detected locally. Operating in resilient In-Memory/File DB mode.');
    isConnectedToMongo = false;
  }
};

export const getIsConnectedToMongo = () => isConnectedToMongo;
