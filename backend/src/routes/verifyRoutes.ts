import express, { Request, Response } from "express";
import Alert from "../models/Alert";
import algosdk from "algosdk";

const router = express.Router();

const indexerClient = new algosdk.Indexer(
    "",
    "https://testnet-idx.algonode.cloud",
    ""
);

async function verifyTransaction(txId: string) {
    try {
        if (txId.startsWith('DEMO_TX_') || txId.startsWith('ALGO_TX_')) {
            return { verified: true, demo: true };
        }
        const txInfo = await indexerClient.lookupTransactionByID(txId).do();
        return { verified: true, transaction: txInfo };
    } catch (error: any) {
        return { verified: false, error: error.message };
    }
}

// GET /api/verify/:shipmentID - Public verification by shipment ID
router.get("/:shipmentID", async (req: Request, res: Response) => {
    try {
        const shipmentID = req.params.shipmentID as string;

        // Don't match tx hash pattern - route only handles shipment IDs
        if (shipmentID.startsWith('tx') || shipmentID.length > 30) {
            return res.status(404).json({ error: 'Use /api/verify/tx/:txHash for transaction verification' });
        }

        const alert: any = await Alert.findOne({ shipmentID } as any).sort({ timestamp: -1 });

        if (!alert) {
            return res.status(404).json({ error: 'No verified alert found for this shipment' });
        }

        // Verify on blockchain if tx exists
        let blockchainVerified = false;
        if (alert.blockchainTx) {
            const { verified } = await verifyTransaction(alert.blockchainTx);
            blockchainVerified = verified;
        }

        res.json({
            shipmentID: alert.shipmentID,
            riskType: alert.riskType,
            riskScore: alert.riskScore,
            severity: alert.severity,
            timestamp: alert.timestamp,
            blockchainTx: alert.blockchainTx,
            alertHash: alert.alertHash,
            verified: blockchainVerified,
        });
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

// GET /api/verify/tx/:txHash - Verify by Algorand transaction hash
router.get("/tx/:txHash", async (req: Request, res: Response) => {
    try {
        const txHash = req.params.txHash as string;

        // Look up the alert that has this transaction hash
        const alert: any = await Alert.findOne({ blockchainTx: txHash } as any);

        // Verify on Algorand
        const { verified, demo } = await verifyTransaction(txHash);

        const result: any = {
            verified,
            txId: txHash,
            network: 'Algorand TestNet',
            timestamp: alert ? alert.timestamp : new Date().toISOString(),
            demo: demo || false,
        };

        if (alert) {
            // If we have an alert in our DB, include the alert details
            result.type = 'Risk Alert Log';
            result.shipmentID = alert.shipmentID;
            result.riskType = alert.riskType;
            result.riskScore = alert.riskScore;
            result.severity = alert.severity;
            result.alertHash = alert.alertHash;
            result.note = `AlgoRisk Sentinel alert: ${alert.riskType} (Score: ${alert.riskScore})`;
        } else {
            result.type = 'Unknown';
            result.note = 'Transaction found on Algorand but not linked to an AlgoRisk alert';
        }

        res.json(result);
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

export default router;
