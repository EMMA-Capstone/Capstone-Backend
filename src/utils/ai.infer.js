import db from "../../models/index.js";

const { SmartCompostBin, SmartCompostBinData, CompostBatch} = db;

export default async function inferAi(userId) {
    try {
        // Step 1: Get latest SmartCompostBinData with bin info
        const latestBinData = await SmartCompostBinData.findOne({
            include: [
                {
                    model: SmartCompostBin,
                    as: "bin",
                    where: { user_id: userId },
                    attributes: ["id", "name", "location", "createdAt"],
                },
            ],
            order: [["createdAt", "DESC"]],
        });

        if (!latestBinData) {
            throw new Error("No SmartCompostBinData found for this user.");
        }

        const { sensor_temp, sensor_humidity, sensor_ph } = latestBinData;
        const { id: deviceId, createdAt: binCreatedAt } = latestBinData.bin;

        // Step 2: Get active compost batch (if any)
        const activeBatch = await CompostBatch.findOne({
            where: { deviceId, stopTime: null },
            order: [["createdAt", "DESC"]],
        });

        // Step 3: Determine start time
        const start_time = (activeBatch?.startTime || binCreatedAt)
            .toISOString()
            .split(".")[0]; // removes milliseconds + Z

        const current_time = new Date()
            .toISOString()
            .split(".")[0];
        // Step 4: Construct payload
        const payload = {
            "sensor_temp" : sensor_temp,
            "sensor_humidity" : sensor_humidity,
            "sensor_ph" : sensor_ph,
            "start_time" : start_time,
            "current_time" : current_time,
        };

        // Step 5: Send to AI inference API
        const response = await fetch(`${process.env.AI_BACKEND_URL}/api/v1/inference`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
        });

        if (!response.ok) {
            throw new Error(`AI inference failed: ${response.statusText}`);
        }

        const result = await response.json();
        return result;

    } catch (error) {
        console.error("Error during AI inference:", error.message);
        throw error;
    }
}
