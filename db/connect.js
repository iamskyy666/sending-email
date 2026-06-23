import mongoose from "mongoose";

const connectDB = async (url) => {
  try {
    await mongoose.connect(url);

    console.log("🔵 MongoDB connected successfully!");
  } catch (error) {
    console.error("❌ MongoDB connection failed:");
    console.error(error);

    process.exit(1);
  }
};

export default connectDB;
