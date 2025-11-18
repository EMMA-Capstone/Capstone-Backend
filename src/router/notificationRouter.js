import express from "express";
import UserService from "../service/user.service.js";
import {checkAuth, verifyJwt} from "../middleware/JWT.js";
import {decodeJwt} from "jose";
import compostbinService from "../service/compostbin.service.js";
import {postNotification, setNotification} from "../controller/notification.controller.js";

const router = express.Router();



router.post("/notification", checkAuth, setNotification);
router.post("/notification/message", postNotification);


export default router;
