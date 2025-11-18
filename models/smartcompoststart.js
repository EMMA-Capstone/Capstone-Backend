import { Model, Sequelize } from "sequelize";

export default (sequelize, DataTypes) => {
    class CompostBatch extends Model {
        static associate(models) {
            // Each compost batch belongs to one compost bin (device)
            CompostBatch.belongsTo(models.SmartCompostBin, {
                foreignKey: "deviceId",
                as: "bin",
            });
        }
    }

    CompostBatch.init(
        {
            id: {
                type: DataTypes.UUID,
                defaultValue: Sequelize.literal("uuid_generate_v4()"),
                primaryKey: true,
            },
            deviceId: {
                type: DataTypes.UUID,
                allowNull: false,
            },
            startTime: {
                type: DataTypes.DATE,
                allowNull: false,
            },
            stopTime: {
                type: DataTypes.DATE,
                allowNull: true, // stays null until composting ends
            },
        },
        {
            sequelize,
            modelName: "CompostBatch",
            tableName: "compost_batches",
            timestamps: true, // adds createdAt, updatedAt
        }
    );

    return CompostBatch;
};
