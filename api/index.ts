import express, { Request, Response } from "express";
import dotenv from "dotenv";
import cors from "cors";
import { connectDB } from "../backend/src/config/mongodb.js";

import shipmentRoutes from "../backend/src/routes/shipmentRoutes.js";
import alertRoutes from "../backend/src/routes/alertRoutes.js";
import analyticsRoutes from "../backend/src/routes/analyticsRoutes.js";
import paymentRoutes from "../backend/src/routes/paymentRoutes.js";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

connectDB();

app.use("/api/shipments", shipmentRoutes);
app.use("/api/alerts", alertRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api", paymentRoutes);

app.get("/api", (req: Request, res: Response) => {
    res.send("AlgoRisk Serverless API Running on Vercel");
});

// Global Serverless Error Handler
app.use((err: any, req: Request, res: Response, next: any) => {
    console.error("🔥 GLOBAL SERVERLESS ERROR:", err);
    res.status(500).json({
        success: false,
        message: "Serverless Function Error",
        error: err.message || err.toString(),
        stack: err.stack
    });
});

export default app;
