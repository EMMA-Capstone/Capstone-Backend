'use strict';

import express from "express";
import { checkAuth } from "../middleware/JWT.js";
import {
    connectCompostBin,
    getAllCompostBins,
    getCompostBinHistory,
    getAllCompostBinsHistory,
    getLatestCompostBinHistory, startCompostBinBatch, checkEventCompost, eventCompost
} from "../controller/compostbin.controller.js";

const router = express.Router();

// Connect an existing bin to a user
router.post("/compost-bin/connect", checkAuth, connectCompostBin);

// Get all bins for user
router.get("/compost-bin", checkAuth, getAllCompostBins);

// Get history for a specific bin
router.get("/compost-bin/:binId/history", checkAuth, getCompostBinHistory);

// Get history for all bins of a user
router.get("/compost-bin/history", checkAuth, getAllCompostBinsHistory);

router.get("/compost-bin/me", checkAuth, getLatestCompostBinHistory);

router.post("/compost-bin/start", checkAuth, startCompostBinBatch);

router.get("/compost-bin/event", checkAuth, checkEventCompost);

router.post("/compost-bin/event", checkAuth, eventCompost);

export default router;
