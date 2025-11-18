import { Model, Sequelize } from "sequelize";

export default (sequelize, DataTypes) => {
    class SmartCompostBin extends Model {
        static associate(models) {
            SmartCompostBin.belongsTo(models.User, {
                foreignKey: "user_id",
                as: "user",
            });

            SmartCompostBin.hasMany(models.SmartCompostBinData, {
                foreignKey: "deviceId",
                as: "data",
            });

            SmartCompostBin.hasMany(models.CompostBatch, {
                foreignKey: "deviceId",
                as: "batches",
            });        }
    }

    SmartCompostBin.init(
        {
            id: {
                type: DataTypes.UUID,
                defaultValue: Sequelize.literal("uuid_generate_v4()"),
                primaryKey: true,
            },
            name: DataTypes.STRING,
            location: DataTypes.STRING,
            user_id: {
                type: DataTypes.UUID,
                allowNull: true,
            },
        },
        {
            sequelize,
            modelName: "SmartCompostBin",
        }
    );

    return SmartCompostBin;
};
