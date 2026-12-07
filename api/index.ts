import express, { Request, Response, NextFunction } from "express";
import dotenv from "dotenv";
import cors from "cors";
import path from "path";
import fs from "fs";
import { connectDB } from "../backend/src/config/mongodb";

import shipmentRoutes from "../backend/src/routes/shipmentRoutes";
import alertRoutes from "../backend/src/routes/alertRoutes";
import analyticsRoutes from "../backend/src/routes/analyticsRoutes";
import paymentRoutes from "../backend/src/routes/paymentRoutes";
import verifyRoutes from "../backend/src/routes/verifyRoutes";

dotenv.config();
const backendEnvPath = path.resolve(process.cwd(), "backend/.env");
if (!process.env.MONGO_URI && fs.existsSync(backendEnvPath)) {
    dotenv.config({ path: backendEnvPath });
}

const app = express();

app.use(cors());
app.use(express.json());

// Ensure MongoDB connection is established before handling API routes in serverless invocations
app.use(async (req: Request, res: Response, next: NextFunction) => {
    if (req.path === "/api" || req.path === "/api/health") {
        return next();
    }
    try {
        await connectDB();
        next();
    } catch (err: any) {
        console.error("Database connection error:", err);
        res.status(500).json({
            success: false,
            message: "Database connection failed",
            error: err?.message || "Unable to connect to MongoDB",
        });
    }
});

app.use("/api/shipments", shipmentRoutes);
app.use("/api/alerts", alertRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api", paymentRoutes);
app.use("/api/verify", verifyRoutes);

app.get("/api", (req: Request, res: Response) => {
    res.send("AlgoRisk Serverless API Running on Vercel");
});

app.get("/api/health", (req: Request, res: Response) => {
    res.json({ status: "ok", service: "AlgoRisk Sentinel API", timestamp: new Date().toISOString() });
});

// Global Serverless Error Handler
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
    console.error("🔥 GLOBAL SERVERLESS ERROR:", err);
    res.status(500).json({
        success: false,
        message: "Serverless Function Error",
        error: err.message || err.toString(),
        stack: err.stack
    });
});

export default app;
