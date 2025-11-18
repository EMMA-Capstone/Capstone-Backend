'use strict';

import SmartCompostBinService from "../service/compostbin.service.js";
import {verifyJwt} from "../middleware/JWT.js";
import {eventEnd, eventStart, isEventFan, isEventPump} from "../mqtt/publish.mqtt.js";
import client from "../mqtt/client.js";

/**
 * Connect bin to user
 */
export const connectCompostBin = async (req, res) => {
    try {
        const { compostId } = req.body;
        const userId = req.user.userId;
            console.log(userId);
        const updated = await SmartCompostBinService.connectBinToUser(compostId, userId);

        if (!updated) {
            return res.status(404).json({ error: "Compost bin not found" });
        }

        res.json({ message: "Compost bin successfully connected to user" });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Failed to connect compost bin" });
    }
};

/**
 * Get all bins for authenticated user
 */

export const getAllCompostBins = async (req, res) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({ error: "Unauthorized: No token provided" });
        }

        const token = authHeader.split(" ")[1];
        const payload = await verifyJwt(token);
        console.log(payload);

        if (!payload) {
            return res.status(401).json({ error: "Unauthorized: Invalid token" });
        }

        const userId = payload.userId; // 👈 from JWT payload

        const bins = await SmartCompostBinService.getBinsByUser(userId);
        res.json(bins);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Failed to fetch compost bins" });
    }
};
/**
 * Get history for one bin
 */
export const getCompostBinHistory = async (req, res) => {
    try {
        const { binId } = req.params;
        const { start, end } = req.query;

        const history = await SmartCompostBinService.getBinHistory(binId, start, end);

        res.json(history);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Failed to fetch bin history" });
    }
};

/**
 * Get history for all bins of user
 */
export const getAllCompostBinsHistory = async (req, res) => {
    try {
        const { start, end } = req.query;


        const userId = req.user.userId;

        const history = await SmartCompostBinService.getAllBinsHistory(
            userId,
            start,
            end
        );

        res.json(history);
    } catch (err) {
        console.error("Error in getAllCompostBinsHistory:", err);
        res.status(500).json({ error: "Failed to fetch all bins history" });
    }
};

/**
 * Get latest bin data for user
 */

export const getLatestCompostBinHistory = async (req, res) => {
    try{
        const userId = req.user.userId;

        const latestData = await SmartCompostBinService.getLatestBinData(userId);
            res.json(latestData);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Failed to fetch Latest bins" });
    }
}

export const startCompostBinBatch = async (req, res) => {
    try{
        const deviceId = req.body.deviceId;

        const latestData = await SmartCompostBinService.toggleCompostBatch(deviceId);
        res.json(latestData);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Failed to start compost batch" });
    }
}

export const eventCompost = async (req, res) => {
    try{
        const eventName = req.body.eventName;
        if (isEventPump === true && eventName === "pump"){
            eventEnd(client, eventName);
        } else if (isEventPump === false && eventName === "pump"){
            eventStart(client, eventName);
        }

        if(isEventFan === true && eventName === "vent"){
            eventEnd(client, eventName);
        } else if (isEventPump === false && eventName === "vent"){
            eventStart(client, eventName);
        }


        res.json({message: "Event activated"})
    } catch(err){
        console.error(err);
        res.status(500).json({ error: "Failed to start actuator" });
    }
}
export const checkEventCompost = async (req, res) => {
    try{
        res.json({
            status_fan: isEventFan,
            status_pump: isEventPump
        })
    } catch (e) {
        console.error(e);
        res.status(500).json({ error: "Failed to check event" });
    }
}