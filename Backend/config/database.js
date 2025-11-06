import mongoose from "mongoose";
import { config } from "dotenv";

config(); // Load .env

const MONGO_URI = process.env.MONGODB_URI|| 'mongodb+srv://sumantpandit993127_db_user:cEaBBG2ncXFB3vvr@cluster0.9iix2as.mongodb.net/Frontdesk?appName=Cluster0';

export const connectDatabase = async () => {
    try {

        if (!MONGO_URI) {
            throw new Error("MONGODB_URI is missing from .env file");
        }

        await mongoose.connect(MONGO_URI, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });

        console.log("MongoDB connected successfully");

        // Event listeners
        mongoose.connection.on("error", (error) => {
            console.error("MongoDB connection error:", error);
        });

        mongoose.connection.on("disconnected", () => {
            console.warn("MongoDB disconnected");
        });

    } catch (error) {
        console.error(" Failed to connect to MongoDB:", error);
        process.exit(1);
    }
};
