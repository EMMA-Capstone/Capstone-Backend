"use strict";

export async function up(queryInterface, Sequelize) {
    await queryInterface.createTable("Notifications", {
        id: {
            type: Sequelize.UUID,
            defaultValue: Sequelize.literal("uuid_generate_v4()"),
            allowNull: false,
            primaryKey: true,
        },
        userId: {
            type: Sequelize.UUID,
            allowNull: false,
            references: {
                model: "Users",
                key: "id",
            },
            onDelete: "CASCADE",
            onUpdate: "CASCADE",
        },
        fcmToken: {
            type: Sequelize.STRING,
            allowNull: false,
        },
        createdAt: {
            allowNull: false,
            type: Sequelize.DATE,
            defaultValue: Sequelize.literal("NOW()"),
        },
        updatedAt: {
            allowNull: false,
            type: Sequelize.DATE,
            defaultValue: Sequelize.literal("NOW()"),
        },
    });
}

export async function down(queryInterface) {
    await queryInterface.dropTable("Notifications");
}
