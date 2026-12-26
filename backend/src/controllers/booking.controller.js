import { Booking, BusTrip, User } from "../models/index.js";
import Redis from "ioredis";
import { io } from "../sockets/socket.js";
import { sendBookingEmail } from "../utils/sendEmail.js";

const redis = new Redis(process.env.REDIS_URL);

export const holdSeats = async (req, res) => {
  const { seats } = req.body;
  const tripId = req.params.id;
  const userId = req.user.id;

  try {
    const trip = await BusTrip.findByPk(tripId);
    if (!trip) return res.status(404).json({ error: "Trip not found" });

    for (let seat of seats) {
      const key = `trip:${tripId}:seat:${seat}`;
      const exists = await redis.get(key);

      if (exists)
        return res.status(400).json({ error: `Seat ${seat} is already held.` });
    }

    for (let seat of seats) {
      const key = `trip:${tripId}:seat:${seat}`;
      await redis.set(key, JSON.stringify({ userId }), "EX", 180);
    }

    io.to(`trip-${tripId}`).emit("seat-status-update", {
      tripId: parseInt(tripId),
      seats,
      status: "held",
      userId,
    });

    res.json({ message: "Seats held successfully", seats });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const purchaseSeats = async (req, res) => {
  const { seats } = req.body;
  const tripId = req.params.id;
  const userId = req.user.id;

  try {
    const trip = await BusTrip.findByPk(tripId);
    if (!trip) return res.status(404).json({ error: "Trip not found" });

    for (let seat of seats) {
      const key = `trip:${tripId}:seat:${seat}`;
      const hold = await redis.get(key);
      if (!hold || JSON.parse(hold).userId !== userId) {
        return res.status(400).json({ error: `Seat ${seat} not held by you` });
      }
    }

    const totalAmount = seats.reduce(
      (sum, seat) => sum + trip.seatPricing[seat],
      0
    );

    const booking = await Booking.create({
      userId,
      tripId,
      seats,
      totalAmount,
      status: "paid",
    });

    for (let seat of seats) {
      const key = `trip:${tripId}:seat:${seat}`;
      await redis.del(key);
    }

    io.to(`trip-${tripId}`).emit("seat-status-update", {
      tripId: parseInt(tripId),
      seats,
      status: "sold",
      userId,
    });

    // const organizer = await User.findByPk(trip.organizerId);
    // console.log("organizer:", organizer);

    const recipientEmails = [req.user.email];
    // if (organizer?.email) recipientEmails.push(organizer.email);

    await sendBookingEmail(booking, recipientEmails);

    res.json({
      message: "Purchase successful. Confirmation Email sent.",
      booking,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getUserBookings = async (req, res) => {
  const userId = req.user.id;

  try {
    const bookings = await Booking.findAll({
      where: { userId },
      include: [
        {
          model: BusTrip,
          as: "trip",
          attributes: [
            "id",
            "title",
            "route",
            "departureTime",
            "arrivalTime",
            "busType",
          ],
        },
      ],
      order: [["createdAt", "DESC"]],
    });

    res.json(bookings);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
