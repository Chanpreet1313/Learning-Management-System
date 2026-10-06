import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";

const Admin = sequelize.define(
  "Admin",
  {
    AdminID: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },

    UserID: {
      type: DataTypes.INTEGER,
      allowNull: false,
      unique: true
    },

    AdminType: {
      type: DataTypes.STRING,
      defaultValue: "Super Admin"
    },

    LastLogin: {
      type: DataTypes.DATE,
      allowNull: true
    }
  },
  {
    tableName: "Admin",
    timestamps: false
  }
);

export default Admin;