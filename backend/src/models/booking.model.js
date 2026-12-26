// models/Booking.js
import { DataTypes } from "sequelize";
import { sequelize } from "../db/index.js";
import User from "./user.model.js";
import BusTrip from "./busTrip.model.js";

const Booking = sequelize.define(
  "Booking",
  {
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: User, key: "sub" },
    },
    tripId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: BusTrip, key: "id" },
    },
    seats: { type: DataTypes.JSON, allowNull: false },
    totalAmount: { type: DataTypes.FLOAT, allowNull: false },
    status: {
      type: DataTypes.ENUM("pending", "paid"),
      defaultValue: "pending",
    },
  },
  { timestamps: true }
);

export default Booking;
