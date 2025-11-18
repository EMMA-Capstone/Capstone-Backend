'use strict';

/** @type {import('sequelize-cli').Migration} */
export const up = async (queryInterface, Sequelize) => {
    await queryInterface.createTable('compost_batches', {
        id: {
            allowNull: false,
            primaryKey: true,
            type: Sequelize.UUID,
            defaultValue: Sequelize.literal('uuid_generate_v4()')
        },
        deviceId: {
            type: Sequelize.UUID,
            allowNull: false,
            references: {
                model: 'SmartCompostBins', // must match your SmartCompostBin table
                key: 'id'
            },
            onUpdate: 'CASCADE',
            onDelete: 'CASCADE'
        },
        startTime: {
            type: Sequelize.DATE,
            allowNull: false
        },
        stopTime: {
            type: Sequelize.DATE,
            allowNull: true
        },
        createdAt: {
            allowNull: false,
            type: Sequelize.DATE,
            defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
        },
        updatedAt: {
            allowNull: false,
            type: Sequelize.DATE,
            defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
        }
    });
};

export const down = async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('CompostBatches');
};
