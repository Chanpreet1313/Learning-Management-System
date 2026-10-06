import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";
import User from "../model/user.js";

const Course = sequelize.define(
  "Course",
  {
    CourseID: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },

    Title: {
      type: DataTypes.STRING(200),
      allowNull: false
    },

    Subtitle: {
      type: DataTypes.STRING(500)
    },

    Description: {
      type: DataTypes.TEXT,
      allowNull: false
    },

    Category: {
      type: DataTypes.STRING(100),
      allowNull: false
    },

    Level: {
      type: DataTypes.STRING(50),
      allowNull: false
    },

    Language: {
      type: DataTypes.STRING(50),
      allowNull: false
    },

    Price: {
      type: DataTypes.DECIMAL(10, 2),
      defaultValue: 0
    },

    Duration: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0
    },

    Visibility: {
      type: DataTypes.STRING(20),
      defaultValue: "Draft"
    },

    AllowEnrollments: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
    },

    Featured: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },

    CompletionCertificate: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
    },

    Thumbnail: {
      type: DataTypes.STRING
    },

    InstructorID: {
      type: DataTypes.INTEGER,
      allowNull: false
    },

    Status: {
      type: DataTypes.STRING(20),
      defaultValue: "Draft"
    }
  },
  {
    tableName: "Course",
    timestamps: false
  }
);

Course.belongsTo(User, {
  foreignKey: "InstructorID",
  as: "instructor"
});

export default Course;