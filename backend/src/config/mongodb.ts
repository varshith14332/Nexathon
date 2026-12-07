import mongoose from "mongoose";

interface MongooseCache {
    conn: typeof mongoose | null;
    promise: Promise<typeof mongoose> | null;
}

declare global {
    // eslint-disable-next-line no-var
    var __mongooseCache: MongooseCache | undefined;
}

const cached: MongooseCache = global.__mongooseCache || { conn: null, promise: null };
global.__mongooseCache = cached;

export const connectDB = async (): Promise<typeof mongoose> => {
    if (cached.conn && mongoose.connection.readyState === 1) {
        return cached.conn;
    }

    const uri = process.env.MONGO_URI;
    if (!uri) {
        throw new Error("MONGO_URI environment variable is missing! Please configure it in your Vercel Dashboard.");
    }

    if (!cached.promise) {
        console.log("Connecting to MongoDB Atlas...");
        cached.promise = mongoose
            .connect(uri, {
                serverSelectionTimeoutMS: 5000,
            })
            .then((m) => {
                console.log("MongoDB Atlas Connected");
                return m;
            })
            .catch((error) => {
                cached.promise = null;
                console.error("MongoDB connection failed:", error);
                throw error;
            });
    }

    cached.conn = await cached.promise;
    return cached.conn;
};
