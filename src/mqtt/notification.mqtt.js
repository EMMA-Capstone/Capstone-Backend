import { getIo } from "../websocket/websocket.js";
import db from "../../models/index.js";
import {sendPush} from "../notification/fcm.js";
const {Notification} = db;
export async function giveUserNotification(notification) {
    const io = getIo();

    // Ensure notification contains a target user
    const {userId, message, data} = notification;
    if (!userId || !message) {
        console.error("❌ Missing userId or message in notification");
        return;
    }

    io.to(userId).emit("notification", {
        message: message,
        data: data,
        timestamp: new Date().toISOString(),
    });

    // Find all associated fcmTokens for that user
    const notifications = await Notification.findAll({
        where: {userId},
    });


    // Send push to each device
    for (const n of notifications) {
        const result = await sendPush(n.fcmToken, message, data);
    }

    console.log(`📢 Notification sent to user ${userId}: ${message}`);
}
