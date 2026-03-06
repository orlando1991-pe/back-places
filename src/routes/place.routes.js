import express from "express";
import { getPlaces, getPlaceById, getTrendingPlaces } from "../controllers/place.controller.js";

const router = express.Router();

router.get("/places", getPlaces);
router.get("/places/:id", getPlaceById);
router.get("/trending", getTrendingPlaces)

export default router;