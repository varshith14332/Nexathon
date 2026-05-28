import mongoose from "mongoose";

const paymentSchema = new mongoose.Schema(
    {
        walletAddress: String,
        shipmentID: String,
        txHash: String,
        accessKey: String,
        anomalyHash: String,
        amount: Number,
        verified: {
            type: Boolean,
            default: false,
        },
    },
    { timestamps: true }
);

const Payment = mongoose.models.Payment || mongoose.model("Payment", paymentSchema);
export default Payment;
