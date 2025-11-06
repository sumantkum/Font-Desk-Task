import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { config } from "dotenv";

//  Load environment variables FIRST
config();

import { connectDatabase } from "./config/database.js";
import routes from "./routes/index.js";
import { errorHandler, notFound } from "./middleware/errorHandler.js";
import timeoutService from "./services/TimeoutService.js";

const app = express();

//  Security middleware
app.use(helmet());

// CORS
app.use(
    cors({
        origin: process.env.FRONTEND_URL || "http://localhost:5173",
        credentials: true, // correct spelling
    })
);

// Rate Limiting
const limiter = rateLimit({
    windowMs: 10 * 60 * 1000,
    max: 100,
    message: {
        success: false,
        error: "Too many requests, please try again later.",
    },
});

app.use("/api/", limiter);

// Body parser
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

// Request logger
app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
    next();
});

// API routes
app.use("/api/", routes);

// 404 Handler
app.use(notFound);

// Error Handler
app.use(errorHandler);

// App initializer (Database + Services)
export const initializeApp = async () => {
    try {
        await connectDatabase(); // DB connects AFTER .env loaded
        timeoutService.start();
        return app;
    } catch (error) {
        console.error("Failed to initialize application:", error);
        process.exit(1);
    }
};
