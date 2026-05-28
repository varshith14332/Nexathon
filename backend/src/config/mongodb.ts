import mongoose from "mongoose";

export const connectDB = async () => {
    try {
        const uri = process.env.MONGO_URI;
        if (!uri) {
            console.error("❌ MONGO_URI environment variable is missing! Please configure it in your Vercel Dashboard.");
            return;
        }

        console.log("Connecting to MongoDB Atlas...");
        await mongoose.connect(uri);
        console.log("MongoDB Atlas Connected");
    } catch (error) {
        console.error("MongoDB connection failed:", error);
    }
};