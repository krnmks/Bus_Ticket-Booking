import User from "./user.model.js";
import BusTrip from "./busTrip.model.js";
import Booking from "./booking.model.js";

User.hasMany(BusTrip, { foreignKey: "organizerId", sourceKey: "sub" });
BusTrip.belongsTo(User, { foreignKey: "organizerId", targetKey: "sub" });

User.hasMany(Booking, { foreignKey: "userId", sourceKey: "sub" });
Booking.belongsTo(User, { foreignKey: "userId", targetKey: "sub" });

BusTrip.hasMany(Booking, { foreignKey: "tripId" });
Booking.belongsTo(BusTrip, { foreignKey: "tripId", as: "trip" });

export { User, BusTrip, Booking };
