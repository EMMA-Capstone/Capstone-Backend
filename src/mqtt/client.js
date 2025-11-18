import mqtt from 'mqtt';
import {giveUserNotification} from "./notification.mqtt.js";
import db from "../../models/index.js";
import {eventEnd, eventStart, isEventActive, startRotation, stopRotation} from "./publish.mqtt.js";
import {parse} from "dotenv";
import {evaluateCompostStatus} from "./ai.notification.js";
const { SmartCompostBin, SmartCompostBinData, CompostBatch} = db;



// Connect to broker
export const client = mqtt.connect(`${process.env.MQTT_BACKEND_URL}`);

// When connected
client.on('connect', () => {
    console.log('✅ Connected to MQTT broker');
    startRotation(client); // you MUST do this
    // Subscribe to topic(s)
    client.subscribe('sensor/data', (err) => {
        if (!err) {
            console.log('📡 Subscribed to topic: sensor/data');
        } else {
            console.error('❌ Subscription error:', err);
        }
    });
});

client.on('message', async (topic, message) => {
    const data = message.toString();
    console.log(`📨 Received on ${topic}: ${data}`);

    try {
        const parsed = JSON.parse(data);
        console.log('🧩 Parsed data:', parsed);

        if (parsed.MQ4?.ppm >= 50) {
            eventStart(client, "vent");
        } else if (isEventActive) {
            eventEnd(client, "vent");
        }

        const deviceId = "30a6ec00-bff0-4c9d-bb3a-b3eff019ea70";

        const compostData = {
            sensor_temp: parsed.temp,
            sensor_humidity: parsed.moist,
            sensor_ph: parsed.pH,
            sensor_methane: parsed.ch4 ?? null,
            sensor_co: parsed.co ?? null,
            deviceId,
        };

        const {title, message: msgData} = evaluateCompostStatus({
            pH: parsed.pH,
            co: parsed.co,
            methane: parsed.ch4,
            moisture: parsed.moist,
            temperature: parsed.temp
        });

        await SmartCompostBinData.create(compostData);
        console.log('✅ Data saved');

        await giveUserNotification({
            userId: "e72b84c8-7243-41c4-84a9-2d6a2a358e86",
            message: title,
            data: msgData,
        });
        console.log('📢 Notification sent');

    } catch (err) {
        console.error('⚠️ Invalid JSON or parse error:', err);
    }
});


// Handle errors
client.on('error', (err) => {
    console.error('MQTT Error:', err);
});

export default client;
