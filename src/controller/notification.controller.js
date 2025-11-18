import {verifyJwt} from "../middleware/JWT.js";
import SmartCompostBinService from "../service/compostbin.service.js";
import userService from "../service/user.service.js";
import {sendPush} from "../notification/fcm.js";
import db from "../../models/index.js";
const { Notification } = db;


export const setNotification = async (req, res) => {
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
        const { fcm } = req.body

        const userId = payload.userId; // 👈 from JWT payload

        const notificationToken = await userService.setNotification(userId, fcm)
        console.log(`Set user ${userId} notificationToken into ${notificationToken}`);
        res.json(notificationToken);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Failed to update notification token" });
    }
}

export const postNotification = async (req, res) => {
    try {
        const { title, body, username, password } = req.body;

        if(username !== "EMMA" && password !== "CAPSTONE-E05") {
            return res.status(401).json({ error: "Unauthorized: No token provided" });
        }

        if (!title || !body) {
            return res.status(400).json({ message: "title and body are required" });
        }

        // Hardcoded userId for now
        const userId = "e72b84c8-7243-41c4-84a9-2d6a2a358e86";

        // Find all associated fcmTokens for that user
        const notifications = await Notification.findAll({
            where: { userId },
        });

        if (!notifications.length) {
            return res.status(404).json({ message: "No devices found for this user" });
        }

        // Send push to each device
        const pushResults = [];
        for (const n of notifications) {
            const result = await sendPush(n.fcmToken, title, body);
            pushResults.push({
                fcmToken: n.fcmToken,
                result,
            });
        }

        return res.json({
            message: "Notifications sent",
            results: pushResults,
        });
    } catch (err) {
        console.error("Notification error:", err);
        return res.status(500).json({ message: "Failed to send notification" });
    }
};

