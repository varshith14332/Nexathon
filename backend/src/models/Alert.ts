import mongoose from "mongoose";

const alertSchema = new mongoose.Schema(
    {
        shipmentID: String,
        riskType: String,
        riskScore: Number,
        severity: String,
        confidence: Number,
        summary: String,
        blockchainTx: String,
        alertHash: String,
        isPremium: {
            type: Boolean,
            default: false,
        },
        details: String,
        timestamp: Date,
    },
    { timestamps: true }
);

const Alert = mongoose.models.Alert || mongoose.model("Alert", alertSchema);
export default Alert;
