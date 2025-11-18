import db from "../../models/index.js";
import {Sequelize} from "sequelize";
import inferAi from "../utils/ai.infer.js";

const { SmartCompostBin, SmartCompostBinData, CompostBatch} = db;
const { Op } = Sequelize;

class SmartCompostBinService {
    static async connectBinToUser(compostId, userId) {
        const compostBin = await SmartCompostBin.findByPk(compostId, {
            include: [{model: SmartCompostBinData, as: "data"}],
        });
        if (!compostBin) return null;
        console.log(userId);
        console.log(compostBin);

        await compostBin.update({user_id: userId});
        return compostBin;
    }

    static async getBinsByUser(userId) {
        return SmartCompostBin.findAll({
            where: {user_id: userId},
            include: [{model: SmartCompostBinData, as: "data"}],
        });
    }

    static async getBinsByUserId(userId) {
        return SmartCompostBin.findAll({
            where: {user_id: userId},
            attributes: ["id"],
            include: [
                {
                    model: CompostBatch,
                    as: "batches",
                    where: {stopTime: null}, // ✅ only include active batches
                    required: false,           // ✅ still return bins even if no active batch
                },
            ],
        });
    }

    static async getBinHistory(binId, start, end) {
        const whereClause = {deviceId: binId};

        if (start && end) {
            whereClause.createdAt = {
                [Op.between]: [new Date(start), new Date(end)],
            };
        }

        return SmartCompostBinData.findAll({
            where: whereClause,
            order: [["createdAt", "ASC"]],
            attributes: [
                "id",
                "sensor_temp",
                "sensor_humidity",
                "sensor_ph",
                "sensor_methane",
                "sensor_co",
                "createdAt"
            ], // 👈 only return reading fields
        });
    }

    static async getAllBinsHistory(userId, start, end) {
        const whereClause = {};

        if (start && end) {
            whereClause.createdAt = {
                [Op.between]: [new Date(start), new Date(end)],
            };
        }

        return SmartCompostBinData.findAll({
            where: whereClause,
            order: [["createdAt", "ASC"]],
            include: [
                {
                    model: SmartCompostBin,
                    as: "bin", // 👈 again, alias required
                    where: {user_id: userId},
                },
            ],
        });
    }

    static async getLatestBinData(userId) {
        try {
            // Step 1: Get latest SmartCompostBinData that belongs to the user
            const latestData = await SmartCompostBinData.findOne({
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

            if (!latestData) throw new Error("No SmartCompostBinData found for this user.");

            // Step 2: Call inferAi directly (it will handle active batch, timing, etc.)
            const aiResult = await inferAi(userId);

            // Step 3: Return both latest data and inference result
            return {
                binData: latestData,
                inference: aiResult,
            };
        } catch (err) {
            console.error("Error fetching latest bin data with inference:", err);
            throw err;
        }
    }

    static async toggleCompostBatch(deviceId) {
        console.log("Here's the deviceID: ", deviceId);
        const activeBatch = await CompostBatch.findOne({
            where: {deviceId, stopTime: null},
            order: [["createdAt", "DESC"]],
        });

        if (!activeBatch) {
            const newBatch = await CompostBatch.create({
                deviceId,
                startTime: new Date(),
                stopTime: null,
            });

            return {
                action: "started",
                message: "🟢 Composting started successfully.",
                batch: newBatch,
            };
        } else {
            activeBatch.stopTime = new Date();
            await activeBatch.save();

            return {
                action: "stopped",
                message: "🔴 Composting stopped successfully.",
                batch: activeBatch,
            };
        }
    }
}

export default SmartCompostBinService;
