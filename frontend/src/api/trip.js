import axios from "axios";

export async function createTrip(tripData) {
  try {
    const res = await axios.post("/trips", tripData);
    return res.data;
  } catch (err) {
    throw err.response?.data || { error: "Failed to create trip" };
  }
}

export async function getOrganiserTrips() {
  try {
    const res = await axios.get("/trips/organizer");
    return res.data;
  } catch (err) {
    throw err.response?.data || { error: "Failed to fetch trips" };
  }
}

export async function getAllTrips() {
  try {
    const res = await axios.get("/trips");
    return res.data;
  } catch (err) {
    throw err.response?.data || { error: "Failed to fetch trips" };
  }
}

export async function getTripById(tripId) {
  try {
    const res = await axios.get(`/trips/${tripId}`);
    return res.data;
  } catch (err) {
    throw err.response?.data || { error: "Failed to fetch trip" };
  }
}
