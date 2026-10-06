import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";

const Student = sequelize.define(
  "Student",
  {
    StudentID: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },

    UserID: {
      type: DataTypes.INTEGER,
      allowNull: false,
      unique: true
    },

    Qualification: {
      type: DataTypes.STRING(100)
    },

    Institution: {
      type: DataTypes.STRING(150)
    },

    FieldOfStudy: {
      type: DataTypes.STRING(100)
    },

    LearningGoal: {
      type: DataTypes.STRING(255)
    },

    WeeklyHours: {
      type: DataTypes.STRING(50)
    },

    LastLogin: {
      type: DataTypes.DATE,
      allowNull: true
    },
  },
  {
    tableName: "Students",
    timestamps: false
  }
);

export default Student;