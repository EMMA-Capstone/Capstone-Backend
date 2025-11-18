import express from "express";
import UserService from "../service/user.service.js";
import {verifyJwt} from "../middleware/JWT.js";
import {decodeJwt} from "jose";
import compostbinService from "../service/compostbin.service.js";


const router = express.Router();


router.post("/register", async (req, res) => {
    const { email, password, username } = req.body;
    try {
        const token = await UserService.register(email, password, username);
        res.json({ token });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

router.post("/login", async (req, res) => {
    const { email, password } = req.body;
    try {
        const token = await UserService.login(email, password);
        res.json({ token });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

router.get("/me", async (req, res) => {
    try {
        const authHeader = req.get("Authorization");

        if (!authHeader) {
            return res.status(401).json({ message: "No token provided" });
        }

        // Split "Bearer <token>"
        const token = authHeader.split(" ")[1];
        if (!token) {
            return res.status(401).json({ message: "Invalid token format" });
        }
        // Decode without verifying (⚠️ not secure, use only if you just need the payload)
        const decoded = await verifyJwt(token);

        const bin = await compostbinService.getBinsByUserId(decoded.userId);

        res.json({
            message: "Decoded token",
            data: decoded,
            bin: bin
        });
    } catch (err) {
        console.error(err);
        res.status(401).json({ message: "Invalid or expired token" });
    }
});
export default router;
