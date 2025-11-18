import serviceAccount from './../service-account.json' with { type: 'json' };
import admin from 'firebase-admin';

if (!admin.apps.length) {
    admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
    });
}

export async function sendPush(token, title, body, data = {}) {
    const message = {
        token,
        notification: {
            title,
            body
        },
        data,
    };

    try {
        const res = await admin.messaging().send(message);
        console.log('Push sent:', res);
        return res;
    } catch (err) {
        console.error('FCM error:', err);
        throw err;
    }
}