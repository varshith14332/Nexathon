import crypto from "crypto";
import axios from "axios";
import Alert from "../models/Alert";

const AI_SERVICE_URL = process.env.AI_SERVICE_URL || "http://localhost:8000";

export interface ShipmentInput {
    shipmentID: string;
    distance?: number;
    expectedDeliveryDays?: number;
    actualDeliveryDays?: number;
    trafficLevel?: string;
    temperature?: number;
    weight?: number;
    carrier?: string;
    routeCoordinates?: Array<{ lat: number; lng: number }>;
    actualRouteCoordinates?: Array<{ lat: number; lng: number }>;
}

export interface RiskAnalysisResult {
    shipmentID: string;
    riskScore: number;
    riskType: string;
    severity: string;
    confidence: number;
    summary?: string;
}

export function generateAlertHash(summary: string): string {
    return crypto.createHash("sha256").update(summary).digest("hex");
}

export function classifySeverity(score: number): "Low" | "Medium" | "High" {
    if (score >= 70) return "High";
    if (score >= 40) return "Medium";
    return "Low";
}

export function fallbackAnalysis(shipment: ShipmentInput): RiskAnalysisResult {
    let riskScore = 0;
    let riskType = "Delay";

    const expectedDays = Math.max(shipment.expectedDeliveryDays ?? 1, 1);
    const actualDays = shipment.actualDeliveryDays ?? 0;
    const delayRatio = actualDays / expectedDays;

    if (actualDays > expectedDays) {
        riskScore += 35;
        riskType = "Delay";
    } else if (delayRatio > 1.0) {
        riskScore += 20;
    }

    const temperature = shipment.temperature ?? 25;
    if (temperature > 25) {
        riskScore += 30;
        riskType = "Anomaly";
    } else if (temperature < 0) {
        riskScore += 15;
    }

    if (shipment.trafficLevel === "High") {
        riskScore += 20;
    }

    if ((shipment.weight ?? 0) > 1500) {
        riskScore += 10;
    }

    riskScore = Math.min(100, Math.max(0, riskScore));

    return {
        shipmentID: shipment.shipmentID,
        riskScore,
        riskType,
        severity: classifySeverity(riskScore),
        confidence: 0.85,
    };
}

export async function analyzeShipment(shipment: ShipmentInput): Promise<RiskAnalysisResult> {
    try {
        const response = await axios.post(
            `${AI_SERVICE_URL}/analyze`,
            {
                shipmentID: shipment.shipmentID,
                distance: shipment.distance,
                expectedDeliveryDays: shipment.expectedDeliveryDays,
                actualDeliveryDays: shipment.actualDeliveryDays,
                trafficLevel: shipment.trafficLevel,
                temperature: shipment.temperature,
                weight: shipment.weight,
                carrier: shipment.carrier,
                routeCoordinates: shipment.routeCoordinates,
                actualRouteCoordinates: shipment.actualRouteCoordinates,
            },
            { timeout: 3000 }
        );
        return response.data;
    } catch {
        console.warn("AI service unavailable, using fallback scoring");
        return fallbackAnalysis(shipment);
    }
}

export async function createAlertFromAnalysis(analysis: RiskAnalysisResult) {
    const timestamp = new Date().toISOString();
    const severity = analysis.severity || classifySeverity(analysis.riskScore);
    const summary =
        analysis.summary ||
        `${severity} severity ${analysis.riskType} anomaly detected for Shipment ${analysis.shipmentID} at ${timestamp}. Risk Score: ${analysis.riskScore}/100.`;

    const alertHash = generateAlertHash(summary);

    const alert = new Alert({
        shipmentID: analysis.shipmentID,
        riskScore: analysis.riskScore,
        riskType: analysis.riskType,
        severity,
        confidence: analysis.confidence,
        summary,
        alertHash,
        isPremium: analysis.riskScore >= 70,
        timestamp,
    });

    await alert.save();
    return alert;
}
