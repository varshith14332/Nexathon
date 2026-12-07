import Shipment from "../models/Shipment";
import * as blockchainService from "../services/blockchainService";
import * as aiService from "../services/aiService";

export const createShipment = async (req: any, res: any) => {
    try {
        console.log("Incoming shipment:", req.body);
        const shipmentData = { ...(req.body || {}) };
        if (!shipmentData.shipmentID) {
            shipmentData.shipmentID = "SHP" + Math.floor(Math.random() * 1000000);
        }
        const shipment = new Shipment(shipmentData);
        await shipment.save();

        try {
            // Run AI risk analysis automatically
            const analysis = await aiService.analyzeShipment(shipment.toObject() as any);

            // Create alert if risk score > threshold (30)
            if (analysis.riskScore > 30) {
                const alert = await aiService.createAlertFromAnalysis(analysis);

                // Log alert on Algorand blockchain
                const { txId } = await blockchainService.logAlertOnChain(alert);
                alert.blockchainTx = txId;
                await alert.save();

                // Update shipment status based on score
                if (analysis.riskScore >= 70) {
                    shipment.status = "At Risk";
                } else if (analysis.riskScore >= 40) {
                    shipment.status = "Delayed";
                }
                await shipment.save();
            }
        } catch (innerErr) {
            console.error("Error running automated risk scoring during creation:", innerErr);
        }

        res.status(201).json(shipment);
    } catch (error: any) {
        console.error("Create shipment error:", error);
        res.status(500).json({ message: "Error creating shipment", error: error?.message || error });
    }
};

export const getShipments = async (req: any, res: any) => {
    try {
        const shipments = await Shipment.find().sort({ createdAt: -1 });
        res.json(shipments);
    } catch (error: any) {
        console.error("Get shipments error:", error);
        res.status(500).json({ message: "Error fetching shipments", error: error?.message || error });
    }
};

export const getShipmentById = async (req: any, res: any) => {
    try {
        const { shipmentID } = req.params;
        const shipment = await Shipment.findOne({ shipmentID } as any);
        if (!shipment) {
            return res.status(404).json({ message: "Shipment not found" });
        }
        res.json(shipment);
    } catch (error: any) {
        console.error("Get shipment error:", error);
        res.status(500).json({ message: "Error fetching shipment", error: error?.message || error });
    }
};

export const analyzeShipmentController = async (req: any, res: any) => {
    try {
        const { shipmentID } = req.params;
        const shipment = await Shipment.findOne({ shipmentID } as any);

        if (!shipment) {
            return res.status(404).json({ message: "Shipment not found" });
        }

        const analysis = await aiService.analyzeShipment(shipment.toObject() as any);
        const alert = await aiService.createAlertFromAnalysis(analysis);

        if (analysis.riskScore > 30) {
            const { txId } = await blockchainService.logAlertOnChain(alert);
            alert.blockchainTx = txId;
            await alert.save();

            if (analysis.riskScore >= 70) {
                shipment.status = "At Risk";
            } else if (analysis.riskScore >= 40) {
                shipment.status = "Delayed";
            }
            await shipment.save();
        }

        res.json({ analysis, alert });
    } catch (error: any) {
        console.error("Analyze shipment error:", error);
        res.status(500).json({ message: "Analysis failed", error: error?.message || error });
    }
};
