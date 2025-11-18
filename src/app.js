import dotenv from "dotenv";
dotenv.config();
import express from "express";
import cors from "cors";
import * as http from "node:http";

import authRouter from "./router/authRouter.js";
import compostRouter from "./router/compostRouter.js";
import notificationRouter from "./router/notificationRouter.js";
import "./mqtt/client.js";
import { initWebSocket } from "./websocket/websocket.js"; // initializes MQTT connection

const app = express();
const server = http.createServer(app); // Create HTTP server

// --- Middleware ---
app.use(cors({
    origin: '*', // change this to your frontend URL in production
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
}));
app.use(express.json());

// --- Routes ---
app.get('/', (req, res) => res.send('Hello, Express!'));
app.use('/auth', authRouter);
app.use('/api/v1', compostRouter);
app.use('/api/v1', notificationRouter)

// --- WebSocket setup ---
initWebSocket(server); // attach WebSocket server to same HTTP server







// --- Start everything ---
const PORT = 4000;
server.listen(PORT, () => {
    console.log(`🚀 Server (Express + WebSocket) running on http://localhost:${PORT}`);
});

export default app;
