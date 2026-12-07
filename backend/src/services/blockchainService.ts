import algosdk from "algosdk";
import crypto from "crypto";

const ALGORAND_SERVER = process.env.ALGORAND_SERVER || "https://testnet-api.algonode.cloud";
const ALGORAND_INDEXER = process.env.ALGORAND_INDEXER || "https://testnet-idx.algonode.cloud";
const ALGORAND_TOKEN = process.env.ALGORAND_TOKEN || "";

export const algodClient = new algosdk.Algodv2(ALGORAND_TOKEN, ALGORAND_SERVER, "");
export const indexerClient = new algosdk.Indexer(ALGORAND_TOKEN, ALGORAND_INDEXER, "");

export interface AlertChainPayload {
    shipmentID?: string | null;
    riskScore?: number | null;
    riskType?: string | null;
    severity?: string | null;
    alertHash?: string | null;
    timestamp?: Date | string | null;
}

/**
 * Log an alert on Algorand blockchain as a note transaction.
 */
export async function logAlertOnChain(alert: AlertChainPayload): Promise<{ txId: string; confirmed: boolean }> {
    try {
        const mnemonic = process.env.ALGORAND_MNEMONIC;
        if (!mnemonic) {
            console.warn("No ALGORAND_MNEMONIC set, skipping blockchain logging");
            return { txId: `DEMO_TX_${Date.now()}`, confirmed: false };
        }

        const account = algosdk.mnemonicToSecretKey(mnemonic);
        const suggestedParams = await algodClient.getTransactionParams().do();

        const noteData = JSON.stringify({
            app: "AlgoRisk Sentinel",
            shipmentID: alert.shipmentID,
            riskScore: alert.riskScore,
            riskType: alert.riskType,
            severity: alert.severity,
            alertHash: alert.alertHash,
            timestamp: alert.timestamp,
        });

        const txn = algosdk.makePaymentTxnWithSuggestedParamsFromObject({
            sender: account.addr,
            receiver: account.addr,
            amount: 0,
            note: new TextEncoder().encode(noteData),
            suggestedParams,
        });

        const signedTxn = txn.signTxn(account.sk);
        const { txid } = await algodClient.sendRawTransaction(signedTxn).do();
        await algosdk.waitForConfirmation(algodClient, txid, 4);

        return { txId: txid, confirmed: true };
    } catch (error: any) {
        console.error("Blockchain logging error:", error?.message || error);
        return { txId: `DEMO_TX_${Date.now()}`, confirmed: false };
    }
}

/**
 * Verify a transaction on Algorand.
 */
export async function verifyTransaction(txId: string) {
    try {
        if (txId.startsWith("DEMO_TX_") || txId.startsWith("ALGO_TX_")) {
            return { verified: true, demo: true };
        }
        const txInfo = await indexerClient.lookupTransactionByID(txId).do();
        return { verified: true, transaction: txInfo };
    } catch (error: any) {
        return { verified: false, error: error?.message || "Verification failed" };
    }
}

/**
 * Generate access key from transaction hash + shipment ID.
 */
export function generateAccessKey(transactionHash: string, shipmentID: string): string {
    return crypto.createHash("sha256").update(`${transactionHash}${shipmentID}`).digest("hex");
}
