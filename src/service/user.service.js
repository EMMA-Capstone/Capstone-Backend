import db from '../../models/index.js';
import bcrypt from 'bcrypt';
import {signJwt} from "../middleware/JWT.js";

const { User, Notification } = db;

class UserService {
    static async register(email, password, username) {
        const existingUser = await User.findOne({ where: { email } });
        if (existingUser) throw new Error('Email already in use');

        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = await User.create({
            email,
            password: hashedPassword,
            username,
        });

        const token = await signJwt(newUser);


        return token;
    }

    static async login(email, password) {
        const user = await User.findOne({ where: { email } });
        if (!user) throw new Error('Invalid credentials');

        const valid = await bcrypt.compare(password, user.password);
        if (!valid) throw new Error('Invalid credentials');

        return await signJwt(user);
    }
    static async setNotification(userId, fcm) {
        const user = await User.findOne({ where: { id: userId } });
        if (!user) {
            throw new Error("User not found");
        }

        // Check if userId + fcmToken combo exists
        const exists = await Notification.findOne({
            where: { userId, fcmToken: fcm },
        });

        if (!exists) {
            await Notification.create({
                userId,
                fcmToken: fcm,
            });
        }

        // Always update user table too
        user.fcmToken = fcm;
        await user.save();

        return user;
    }

}

export default UserService;
