'use strict';
/** @type {import('sequelize-cli').Migration} */
export const up = async (queryInterface, Sequelize) => {
    await queryInterface.createTable('SmartCompostBins', {
        id: {
            allowNull: false,
            primaryKey: true,
            type: Sequelize.UUID
        },
        name: {
            type: Sequelize.STRING
        },
        location: {
            type: Sequelize.STRING
        },
        user_id: {
            type: Sequelize.UUID,
            references: {
                model: 'Users',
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
    await queryInterface.dropTable('compost_batches'); // must come first
    await queryInterface.dropTable('SmartCompostBins');
};
