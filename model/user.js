import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";

const User = sequelize.define(
  "User",
  {
    UserID: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },

    FullName: DataTypes.STRING,
    Email: DataTypes.STRING,
    PasswordHash: DataTypes.STRING,

    Phone: DataTypes.STRING,
    Gender: DataTypes.STRING,
    Nationality: DataTypes.STRING,

    Role: DataTypes.STRING,
    Status: DataTypes.STRING,

    ProfileImage: DataTypes.STRING,

    LoginOtp: DataTypes.STRING,

    OtpExpire: DataTypes.DATE,

    CreatedAt: DataTypes.DATE,

    UpdatedAt: DataTypes.DATE
  },
  {
    tableName: "Users",
    timestamps: false
  }
);

export default User;