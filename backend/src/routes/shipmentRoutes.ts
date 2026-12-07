import express from "express";
import {
    createShipment,
    getShipments,
    getShipmentById,
    analyzeShipmentController
} from "../controllers/shipmentController";

const router = express.Router();

router.post("/", createShipment);
router.get("/", getShipments);
router.get("/:shipmentID", getShipmentById);
router.post("/:shipmentID/analyze", analyzeShipmentController);

export default router;
