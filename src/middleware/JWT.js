import dotenv from 'dotenv';
import * as jose from "jose";

dotenv.config();


if (!process.env.JWT_PRIVATE_KEY || process.env.JWT_PRIVATE_KEY.trim() === "") {
    throw new Error("JWT_PRIVATE_KEY is missing or empty");
}
const secret = new TextEncoder().encode(process.env.JWT_PRIVATE_KEY);

export async function signJwt(req){
    console.log(secret)
    return await new jose.SignJWT({userId: req.id, username: req.username})
        .setProtectedHeader({alg: 'HS256'})
        .setIssuedAt()
        .setExpirationTime("24h")
        .sign(secret);
}

export async function verifyJwt(token) {
    try {
        const { payload } = await jose.jwtVerify(token, secret);
        return payload; // contains userId, username, etc.
    } catch (err) {
        console.error('Invalid or expired token', err);
        throw err;
    }
}

export async function checkAuth(req, res, next) {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({ error: "Unauthorized: No token provided" });
        }

        const token = authHeader.split(" ")[1]; // get the token after "Bearer"
        const payload = await verifyJwt(token);

        if (!payload) {
            return res.status(401).json({ error: "Unauthorized: Invalid token" });
        }

        req.user = payload;

        next();
    } catch (err) {
        console.error("Auth error:", err);
        return res.status(401).json({ error: "Unauthorized" });
    }
}