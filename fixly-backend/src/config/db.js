import mongoose from "mongoose";

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      // only include non-deprecated options
      serverSelectionTimeoutMS: 10000,
      socketTimeoutMS: 45000,
    });
    console.log(`✅ MongoDB connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`❌ MongoDB connection error: ${error.message}`);
    // show hints for common issues
    if (/whitelist|IP/.test(String(error.message))) {
      console.error('Hint: check your MongoDB Atlas IP whitelist (Network Access)');
    }
    setTimeout(() => connectDB(), 5000); // Retry after 5 seconds
  }
};

export default connectDB;
