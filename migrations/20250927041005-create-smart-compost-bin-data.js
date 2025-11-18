'use strict';
/** @type {import('sequelize-cli').Migration} */
export const up = async (queryInterface, Sequelize) => {
    await queryInterface.createTable('SmartCompostBinData', {
        id: {
            allowNull: false,
            primaryKey: true,
            type: Sequelize.UUID
        },
        sensor_temp: {
            type: Sequelize.FLOAT
        },
        sensor_humidity: {
            type: Sequelize.FLOAT
        },
        sensor_ph: {
            type: Sequelize.FLOAT
        },
        sensor_methane: {
            type: Sequelize.FLOAT
        },
        sensor_co: {
            type: Sequelize.FLOAT
        },
        deviceId: {
            type: Sequelize.UUID,
            allowNull: false,
            references: {
                model: 'SmartCompostBins',
                key: 'id'
            }
        },
        createdAt: {
            allowNull: false,
            type: Sequelize.DATE
        },
        updatedAt: {
            allowNull: false,
            type: Sequelize.DATE
        }
    });
};

export const down = async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('SmartCompostBinData');
};
