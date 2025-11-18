'use strict';

import { v4 as uuidv4 } from 'uuid';

/** @type {import('sequelize-cli').Migration} */
export const up = async (queryInterface, Sequelize) => {
    // Fetch some bin IDs (assuming SmartCompostBins already exist)
    const bins = await queryInterface.sequelize.query(
        `SELECT id FROM "SmartCompostBins" LIMIT 2;`,
        { type: Sequelize.QueryTypes.SELECT }
    );

    if (bins.length === 0) {
        throw new Error('No SmartCompostBins found. Seed SmartCompostBins first.');
    }

    const data = [];
    const now = new Date();
    const totalReadingsPerBin = 50;
    const hoursSpan = 24;

    for (const bin of bins) {
        const baseTemp = bin.id === bins[0].id ? 32 : 30;
        const baseHumidity = 60;
        const basePH = 6.8;
        const baseMethane = 0.2;

        for (let i = 0; i < totalReadingsPerBin; i++) {
            const offsetHours = (i / totalReadingsPerBin) * hoursSpan;
            const timestamp = new Date(now.getTime() - offsetHours * 60 * 60 * 1000);

            const sensor_temp = +(baseTemp + (Math.random() * 4 - 2)).toFixed(1); // ±2°C
            const sensor_humidity = +(baseHumidity + (Math.random() * 10 - 5)).toFixed(1); // ±5%
            const sensor_ph = +(basePH + (Math.random() * 0.6 - 0.3)).toFixed(2); // ±0.3
            const sensor_methane = +(baseMethane + (Math.random() * 0.2 - 0.1)).toFixed(2); // ±0.1

            data.push({
                id: uuidv4(),
                sensor_temp,
                sensor_humidity,
                sensor_ph,
                sensor_methane,
                deviceId: bin.id,
                createdAt: timestamp,
                updatedAt: timestamp,
            });
        }
    }

    // Sort all readings chronologically
    data.sort((a, b) => a.createdAt - b.createdAt);

    await queryInterface.bulkInsert('SmartCompostBinData', data, {});
};

export const down = async (queryInterface, Sequelize) => {
    await queryInterface.bulkDelete('SmartCompostBinData', null, {});
};
