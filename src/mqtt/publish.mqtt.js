import db from "../../models/index.js";
const { SmartCompostBin, SmartCompostBinData, CompostBatch} = db;


let rotationInterval = null;
export let isEventActive = false;
export let isEventFan = false;
export let isEventPump = false;
let rotationIndex = 0;

const rotationOrder = [
    "sensor_temp",
    "sensor_humidity",
    "sensor_ph",
    "sensor_methane",
    "sensor_co"
];

const displayMap = {
    sensor_temp: "Temp",
    sensor_humidity: "Hum",
    sensor_ph: "Ph",
    sensor_methane: "CH4",
    sensor_co: "CO"
};

export function startRotation(mqttClient) {
    if (rotationInterval) return;

    rotationInterval = setInterval(async () => {
        if (isEventPump && isEventFan) return;

        const field = rotationOrder[rotationIndex];
        rotationIndex = (rotationIndex + 1) % rotationOrder.length;

        try {
            const doc = await SmartCompostBinData.findOne({
                where: { deviceId: "30a6ec00-bff0-4c9d-bb3a-b3eff019ea70" },
                order: [["createdAt", "DESC"]],
            });

            if (!doc) return;

            const value = doc[field];
            const key = displayMap[field];

            const payload = `${key}=${value}`;

            mqttClient.publish("/okes", payload);
            console.log("📤 Rotated publish:", payload);

        } catch (err) {
            console.error("❌ Rotation error:", err);
        }
    }, 30000);
}

export function stopRotation() {
    if (rotationInterval) {
        clearInterval(rotationInterval);
        rotationInterval = null;
    }
}

export function eventStart(mqttClient, eventName) {
    if(eventName === 'vent') {
        isEventFan = true;
    } else if (eventName === 'pump') {
        isEventPump = true;
    }

    if (isEventFan || isEventPump) {
        isEventActive = true;
        console.log(`⚠️ Event triggered: ${eventName}`);

    }
    stopRotation();

    const payload = `open ${eventName}`;

    mqttClient.publish("/okes", payload);
}

export function eventEnd(mqttClient, eventName) {
    if(eventName === 'vent') {
        isEventFan = false;
    } else if (eventName === 'pump') {
        isEventPump = false;
    }

    if (!isEventFan && !isEventPump) {
        isEventActive = false
        console.log("✔️ Event ended, rotation resumed");
    }
    const payload = `close ${eventName}`;


    mqttClient.publish("/okes", payload);
    startRotation(mqttClient);
}
