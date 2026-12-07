import mongoose from "mongoose";

const shipmentSchema = new mongoose.Schema(
    {
        shipmentID: {
            type: String,
            required: true,
            unique: true,
        },
        origin: String,
        destination: String,
        distance: Number,
        weight: Number,
        expectedDeliveryDays: Number,
        actualDeliveryDays: Number,
        trafficLevel: String,
        temperature: Number,
        carrier: String,
        status: {
            type: String,
            enum: ["In Transit", "Delivered", "Delayed", "At Risk"],
            default: "In Transit",
        },
        originCoords: {
            lat: Number,
            lng: Number,
        },
        destinationCoords: {
            lat: Number,
            lng: Number,
        },
        routeCoordinates: [
            {
                lat: Number,
                lng: Number,
            },
        ],
        actualRouteCoordinates: [
            {
                lat: Number,
                lng: Number,
            },
        ],
    },
    { timestamps: true }
);

const Shipment = mongoose.models.Shipment || mongoose.model("Shipment", shipmentSchema);
export default Shipment;
