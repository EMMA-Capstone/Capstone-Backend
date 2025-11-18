import { Model, Sequelize } from "sequelize";

export default (sequelize, DataTypes) => {
    class SmartCompostBinData extends Model {
        static associate(models) {
            SmartCompostBinData.belongsTo(models.SmartCompostBin, {
                foreignKey: "deviceId",
                as: "bin",
            });
        }
    }

    SmartCompostBinData.init(
        {
            id: {
                type: DataTypes.UUID,
                defaultValue: Sequelize.literal("uuid_generate_v4()"),
                primaryKey: true,
            },
            sensor_temp: DataTypes.FLOAT,
            sensor_humidity: DataTypes.FLOAT,
            sensor_ph: DataTypes.FLOAT,
            sensor_methane: DataTypes.FLOAT,
            sensor_co: DataTypes.FLOAT,
            deviceId: {
                type: DataTypes.UUID,
                allowNull: false,
            },
        },
        {
            sequelize,
            modelName: "SmartCompostBinData",
        }
    );

    return SmartCompostBinData;
};
