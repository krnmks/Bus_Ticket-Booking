import { DataTypes } from "sequelize";
import { sequelize } from "../db/index.js";

const User = sequelize.define(
  "User",
  {
    sub: { type: DataTypes.UUID, primaryKey: true, allowNull: false },
    name: { type: DataTypes.STRING, allowNull: false },
    email: { type: DataTypes.STRING, unique: true, allowNull: false },
    role: {
      type: DataTypes.ENUM("organizer", "passenger"),
      defaultValue: "passenger",
    },
    isVerified: { type: DataTypes.BOOLEAN, defaultValue: false },
  },
  {
    timestamps: true,
    id: false,
  }
);

export default User;
