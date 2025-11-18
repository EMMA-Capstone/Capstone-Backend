import { Model, Sequelize } from "sequelize";

export default (sequelize, DataTypes) => {
    class User extends Model {
        static associate(models) {
            // define association here
        }
    }

    User.init(
        {
            id: {
                type: DataTypes.UUID,
                defaultValue: Sequelize.literal("uuid_generate_v4()"), // Postgres-side UUIDs
                primaryKey: true,
            },
            username: {
                type: DataTypes.STRING,
                allowNull: false,
            },
            email: {
                type: DataTypes.STRING,
                allowNull: false,
                unique: true,
                validate: {
                    isEmail: true,
                },
            },
            password: {
                type: DataTypes.STRING,
                allowNull: false,
            },
            fcmToken: {
                type: DataTypes.STRING,
                allowNull: true,
            }
        },
        {
            sequelize,
            modelName: "User",        // IMPORTANT
            tableName: "Users",       // ensures the DB table stays plural
        }
    );

    return User;
};
