import { Model, Sequelize } from "sequelize";

export default (sequelize, DataTypes) => {
    class Notification extends Model {
        static associate(models) {
            // each notification belongs to a user
            Notification.belongsTo(models.User, {
                foreignKey: "userId",
                onDelete: "CASCADE",
            });
        }
    }

    Notification.init(
        {
            id: {
                type: DataTypes.UUID,
                defaultValue: Sequelize.literal("uuid_generate_v4()"),
                primaryKey: true,
            },
            userId: {
                type: DataTypes.UUID,
                allowNull: false,
            },
            fcmToken: {
                type: DataTypes.STRING,
                allowNull: false,
            },
        },
        {
            sequelize,
            modelName: "Notification",
            tableName: "Notifications",
        }
    );

    return Notification;
};
