import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";

const Instructor = sequelize.define(
  "Instructor",
  {
    InstructorID: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },

    UserID: {
      type: DataTypes.INTEGER,
      allowNull: false,
      unique: true
    },

    ProfessionalTitle: {
      type: DataTypes.STRING
    },

    CompanyName: {
      type: DataTypes.STRING
    },

    ExperienceYears: {
      type: DataTypes.STRING
    },

    Qualification: {
      type: DataTypes.STRING
    },

    TeachingDomain: {
      type: DataTypes.STRING
    },

    TeachingLanguages: {
      type: DataTypes.STRING
    },

    LinkedinURL: {
      type: DataTypes.STRING
    },

    PortfolioURL: {
      type: DataTypes.STRING
    },

    PANNumber: {
      type: DataTypes.STRING
    },

    Bio: {
      type: DataTypes.TEXT
    },

    IntroVideoURL: {
      type: DataTypes.STRING
    },

    ApprovedBy: {
      type: DataTypes.INTEGER
    },

    ApprovedAt: {
      type: DataTypes.DATE
    },

    RejectionReason: {
      type: DataTypes.TEXT
    }
  },
  {
    tableName: "Instructors",
    timestamps: false
  }
);

export default Instructor;