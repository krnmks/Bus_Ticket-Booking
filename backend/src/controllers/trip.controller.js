import { BusTrip, Booking, User } from "../models/index.js";

import Redis from "ioredis";

const redis = new Redis(process.env.REDIS_URL);

async function getHeldSeatsForTrip(tripId) {
  const pattern = `trip:${tripId}:seat:*`;
  const stream = redis.scanStream({ match: pattern });
  let heldSeats = [];

  for await (const keys of stream) {
    if (keys.length) {
      const values = await redis.mget(keys);
      keys.forEach((key, idx) => {
        if (values[idx]) {
          const seat = key.split(":").pop();
          heldSeats.push(seat);
        }
      });
    }
  }
  return heldSeats;
}

export const createTrip = async (req, res) => {
  try {
    const {
      title,
      route,
      departureTime,
      arrivalTime,
      busType,
      seatingLayout,
      seatPricing,
      saleStart,
      saleEnd,
    } = req.body;

    const trip = await BusTrip.create({
      title,
      route,
      departureTime,
      arrivalTime,
      busType,
      seatingLayout,
      seatPricing,
      saleStart,
      saleEnd,
      organizerId: req.user.id,
    });

    res.status(201).json(trip);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getOrganiserTrips = async (req, res) => {
  try {
    const organizerId = req.user.id;

    const trips = await BusTrip.findAll({
      where: { organizerId },
      include: [{ model: Booking }],
      order: [["departureTime", "DESC"]],
    });

    res.json(trips);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getTripById = async (req, res) => {
  try {
    const trip = await BusTrip.findByPk(req.params.id);
    if (!trip) return res.status(404).json({ error: "Trip not found" });

    const bookings = await Booking.findAll({
      where: { tripId: trip.id, status: "paid" },
    });
    const bookedSeats = bookings.flatMap((b) => b.seats);

    const heldSeats = await getHeldSeatsForTrip(trip.id);
    console.log("heldSeats:", heldSeats);

    res.json({
      ...trip.toJSON(),
      bookedSeats,
      heldSeats,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getAllTrips = async (req, res) => {
  try {
    const trips = await BusTrip.findAll({ raw: true });
    const result = [];

    for (const trip of trips) {
      const bookings = await Booking.findAll({
        where: { tripId: trip.id, status: "paid" },
      });
      const bookedSeats = bookings.flatMap((b) => b.seats);

      const heldSeats = await getHeldSeatsForTrip(trip.id);

      const totalSeats = trip.seatingLayout.seats.length;
      const unavailable = new Set([...bookedSeats, ...heldSeats]);
      const availableSeats = totalSeats - unavailable.size;

      result.push({
        ...trip,
        availableSeats,
      });
    }

    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
