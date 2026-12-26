import { User } from "../models/index.js";

export const getProfile = async (req, res) => {
  try {
    const user = await User.findOne({
      where: { email: req.user.email },
      attributes: ["id", "name", "email", "role", "createdAt"],
    });

    if (!user) return res.status(404).json({ error: "User not found" });

    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const { name, avatar } = req.body;

    const user = await User.findOne({ where: { email: req.user.email } });
    if (!user) return res.status(404).json({ error: "User not found" });

    user.name = name || user.name;

    await user.save();

    res.json({ message: "Profile updated successfully", user });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getMyTripBookings = async (req, res) => {
  try {
    const trips = await BusTrip.findAll({
      where: { organizerId: req.user.id },
      attributes: ["id", "title", "route", "departureTime", "arrivalTime"],
      include: [
        {
          model: Booking,
          attributes: ["id", "seats", "totalAmount", "status", "createdAt"],
          include: [
            {
              model: User,
              attributes: ["id", "name", "email"],
            },
          ],
        },
      ],
    });

    if (!trips.length) {
      return res
        .status(404)
        .json({ message: "No bookings found for your trips" });
    }

    res.json(trips);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
