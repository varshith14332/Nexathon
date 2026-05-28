import Shipment from "../models/Shipment";

const blockchainService = require("../../services/blockchainService");
const aiService = require("../../services/aiService");


export const createShipment = async (req: any, res: any) => {
    try {
        console.log("Incoming shipment:", req.body);
        let shipmentData = req.body;
        if (!shipmentData.shipmentID) {
            shipmentData.shipmentID = "SHP" + Math.floor(Math.random() * 1000000);
        }
        const shipment = new Shipment(shipmentData);
        await shipment.save();

        try {
            // Run AI risk analysis automatically
            const analysis = await aiService.analyzeShipment(shipment);

            // Create alert if risk score > threshold (30)
            if (analysis.riskScore > 30) {
                const alert = await aiService.createAlertFromAnalysis(analysis);

                // Log alert on Algorand blockchain
                const { txId } = await blockchainService.logAlertOnChain(alert);
                alert.blockchainTx = txId;
                await alert.save();

                // Update shipment status based on score
                if (analysis.riskScore >= 70) {
                    shipment.status = 'At Risk';
                } else if (analysis.riskScore >= 40) {
                    shipment.status = 'Delayed';
                }
                await shipment.save();
            }
        } catch (innerErr) {
            console.error("Error running automated risk scoring during creation:", innerErr);
        }

        res.status(201).json(shipment);
    } catch (error) {
        console.error("Create shipment error:", error);
        res.status(500).json({ message: "Error creating shipment", error });
    }
};

export const getShipments = async (req: any, res: any) => {
    try {
        const shipments = await Shipment.find();
        res.json(shipments);
    } catch (error) {
        res.status(500).json({ message: "Error fetching shipments" });
    }
};


export const analyzeShipmentController = async (req: any, res: any) => {
    try {
        const { shipmentID } = req.params;
        const shipment = await Shipment.findOne({ shipmentID } as any);

        if (!shipment) {
            return res.status(404).json({ message: "Shipment not found" });
        }

        const analysis = await aiService.analyzeShipment(shipment);
        const alert = await aiService.createAlertFromAnalysis(analysis);

        res.json({ analysis, alert });
    } catch (error) {
        console.error("Analyze shipment error:", error);
        res.status(500).json({ message: "Analysis failed" });
    }
};
