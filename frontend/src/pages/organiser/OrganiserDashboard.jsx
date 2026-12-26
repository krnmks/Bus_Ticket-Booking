import { useEffect, useState, useCallback } from "react";
import { getOrganiserTrips, createTrip } from "../../api/trip";
import "./OrganiserDashboard.css";
import Navbar from "../../components/Navbar";

const TripForm = ({
  form,
  handleSubmit,
  handleInputChange,
  generateSeats,
  handlePriceChange,
  error,
  onClose,
}) => (
  <form onSubmit={handleSubmit} className="trip-form">
    <div className="form-group">
      <label>Title</label>
      <input
        type="text"
        name="title"
        value={form.title}
        onChange={handleInputChange}
        required
      />
    </div>

    <div className="form-group">
      <label>Route</label>
      <input
        type="text"
        name="route"
        value={form.route}
        onChange={handleInputChange}
        required
      />
    </div>

    <div className="form-row">
      <div className="form-group">
        <label>Departure Time</label>
        <input
          type="datetime-local"
          name="departureTime"
          value={form.departureTime}
          onChange={handleInputChange}
          required
        />
      </div>

      <div className="form-group">
        <label>Arrival Time</label>
        <input
          type="datetime-local"
          name="arrivalTime"
          value={form.arrivalTime}
          onChange={handleInputChange}
          required
        />
      </div>
    </div>

    <div className="form-row">
      <div className="form-group">
        <label>Bus Type</label>
        <select
          name="busType"
          value={form.busType}
          onChange={handleInputChange}
        >
          <option value="AC">AC</option>
          <option value="Non-AC">Non-AC</option>
        </select>
      </div>

      <div className="form-group">
        <label>Rows</label>
        <input
          type="number"
          name="rows"
          value={form.rows}
          min={1}
          max={15}
          onChange={handleInputChange}
        />
      </div>
    </div>

    <button type="button" onClick={generateSeats} className="btn-generate">
      Generate Seats
    </button>

    {form.seats.length > 0 && (
      <div className="seat-pricing-section">
        <h4>Seat Pricing</h4>
        <div className="seat-pricing-grid">
          {form.seats.map((seat) => (
            <div key={seat} className="seat-pricing-item">
              <label>{seat}</label>
              <input
                type="number"
                value={form.seatPricing[seat] || 0}
                onChange={(e) => handlePriceChange(seat, e.target.value)}
                min="0"
              />
            </div>
          ))}
        </div>
      </div>
    )}

    <div className="form-row">
      <div className="form-group">
        <label>Sale Start</label>
        <input
          type="datetime-local"
          name="saleStart"
          value={form.saleStart}
          onChange={handleInputChange}
          required
        />
      </div>

      <div className="form-group">
        <label>Sale End</label>
        <input
          type="datetime-local"
          name="saleEnd"
          value={form.saleEnd}
          onChange={handleInputChange}
          required
        />
      </div>
    </div>

    {error && <div className="error-message">{error}</div>}

    <div className="form-actions">
      <button type="submit" className="btn-submit">
        Create Trip
      </button>
    </div>
  </form>
);

const OrganiserDashboard = () => {
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [selectedTrip, setSelectedTrip] = useState(null);
  const [error, setError] = useState("");

  const initialFormState = {
    title: "",
    route: "",
    departureTime: "",
    arrivalTime: "",
    busType: "AC",
    rows: 5,
    cols: 2,
    seats: [],
    seatPricing: {},
    saleStart: "",
    saleEnd: "",
  };

  const [form, setForm] = useState(initialFormState);

  const fetchTrips = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getOrganiserTrips();
      console.log(data);
      setTrips(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTrips();
  }, [fetchTrips]);

  const generateSeats = useCallback(() => {
    const newSeats = [];
    const pricing = {};
    for (let r = 1; r <= form.rows; r++) {
      for (let c = 1; c <= 2; c++) {
        const seatId = `${String.fromCharCode(64 + r)}${c}`;
        newSeats.push(seatId);
        pricing[seatId] = 500;
      }
    }
    setForm((prev) => ({
      ...prev,
      seats: newSeats,
      seatPricing: pricing,
      cols: 2,
    }));
  }, [form.rows]);

  const handlePriceChange = useCallback((seat, value) => {
    setForm((prev) => ({
      ...prev,
      seatPricing: { ...prev.seatPricing, [seat]: Number(value) },
    }));
  }, []);

  const handleInputChange = useCallback((e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]:
        name === "rows" || name === "cols"
          ? value === ""
            ? ""
            : Number(value)
          : value,
    }));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const payload = {
        title: form.title,
        route: form.route,
        departureTime: form.departureTime,
        arrivalTime: form.arrivalTime,
        busType: form.busType,
        seatingLayout: {
          rows: form.rows,
          cols: form.cols,
          seats: form.seats,
        },
        seatPricing: form.seatPricing,
        saleStart: form.saleStart,
        saleEnd: form.saleEnd,
      };

      await createTrip(payload);
      fetchTrips();
      setForm(initialFormState);
      setShowForm(false);
    } catch (err) {
      setError(err.error?.message || err.message || "Failed to create trip");
    }
  };

  const getPriceRange = (seatPricing) => {
    if (!seatPricing || Object.keys(seatPricing).length === 0) return "N/A";
    const prices = Object.values(seatPricing);
    const minPrice = Math.min(...prices);
    const maxPrice = Math.max(...prices);
    return minPrice === maxPrice
      ? `₹${minPrice}`
      : `₹${minPrice} - ₹${maxPrice}`;
  };

  const handleSelectTrip = (trip) => {
    setSelectedTrip((prev) => (prev?.id === trip.id ? null : trip));
  };

  const tripFormProps = {
    form,
    handleSubmit,
    handleInputChange,
    generateSeats,
    handlePriceChange,
    error,
  };

  return (
    <div className="dashboard-container">
      <Navbar />
      <div className="organiser-dashboard-container">
        <div className="trips-section">
          <div className="trips-header">
            <h2>Your Trips</h2>
            <button className="btn-create" onClick={() => setShowForm(true)}>
              + Create Trip
            </button>
          </div>

          {loading ? (
            <div className="loading-state">
              <p>Loading trips...</p>
            </div>
          ) : trips.length === 0 ? (
            <div className="empty-state">
              <p>No trips found. Create your first trip!</p>
            </div>
          ) : (
            <div className="trip-list">
              {trips.map((trip) => (
                <div
                  key={trip.id}
                  className={`trip-card ${
                    selectedTrip?.id === trip.id ? "selected" : ""
                  }`}
                  onClick={() => handleSelectTrip(trip)}
                >
                  <div className="trip-card-header">
                    <h3>{trip.title}</h3>
                    <div className="trip-price-range">
                      {getPriceRange(trip.seatPricing)}
                    </div>
                  </div>
                  <div className="trip-details">
                    <p className="trip-detail-item">
                      <strong>Route:</strong> {trip.route}
                    </p>
                    <p className="trip-detail-item">
                      <strong>Bus:</strong> {trip.busType}
                    </p>
                    <p className="trip-detail-item">
                      <strong>Departure:</strong>{" "}
                      {new Date(trip.departureTime).toLocaleString()}
                    </p>
                  </div>

                  <div className="trip-card-actions">
                    <p className="trip-detail-item">
                      <strong>Bookings:</strong> {trip.Bookings?.length || 0} /{" "}
                      {trip.seatingLayout.seats.length}
                    </p>
                    <button
                      className="btn-view-seats"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSelectTrip(trip);
                      }}
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 20 20"
                        fill="currentColor"
                      >
                        <path
                          fillRule="evenodd"
                          d="M6 3a3 3 0 00-3 3v8a3 3 0 003 3h8a3 3 0 003-3V6a3 3 0 00-3-3H6zm.75 4.75a.75.75 0 00-1.5 0v.5c0 .414.336.75.75.75h.5a.75.75 0 00.75-.75v-.5zm3 0a.75.75 0 00-1.5 0v.5c0 .414.336.75.75.75h.5a.75.75 0 00.75-.75v-.5zm3 0a.75.75 0 00-1.5 0v.5c0 .414.336.75.75.75h.5a.75.75 0 00.75-.75v-.5zm-6 3a.75.75 0 00-1.5 0v.5c0 .414.336.75.75.75h.5a.75.75 0 00.75-.75v-.5zm3 0a.75.75 0 00-1.5 0v.5c0 .414.336.75.75.75h.5a.75.75 0 00.75-.75v-.5zm3 0a.75.75 0 00-1.5 0v.5c0 .414.336.75.75.75h.5a.75.75 0 00.75-.75v-.5z"
                          clipRule="evenodd"
                        />
                      </svg>
                      {selectedTrip?.id === trip.id
                        ? "Hide Seats"
                        : "View Seats"}
                    </button>
                  </div>

                  {selectedTrip?.id === trip.id && (
                    <div className="expanded-details">
                      <h4>Bus Layout & Pricing</h4>

                      <div className="bus-layout-vertical">
                        <div className="seat-row">
                          {trip.seatingLayout.seats
                            .filter((_, i) => i % 2 === 0)
                            .map((seat) => {
                              const isBooked = trip.Bookings?.some((booking) =>
                                booking.seats.includes(seat)
                              );

                              return (
                                <div key={seat} className="seat-item">
                                  <div
                                    className={`seat ${
                                      isBooked ? "booked" : ""
                                    }`}
                                  >
                                    {seat}
                                  </div>
                                  <div className="seat-price">
                                    ₹{trip.seatPricing?.[seat] || 0}
                                  </div>
                                </div>
                              );
                            })}
                        </div>

                        <div className="seat-row">
                          {trip.seatingLayout.seats
                            .filter((_, i) => i % 2 === 1)
                            .map((seat) => {
                              const isBooked = trip.Bookings?.some((booking) =>
                                booking.seats.includes(seat)
                              );

                              return (
                                <div key={seat} className="seat-item">
                                  <div
                                    className={`seat ${
                                      isBooked ? "booked" : ""
                                    }`}
                                  >
                                    {seat}
                                  </div>
                                  <div className="seat-price">
                                    ₹{trip.seatPricing?.[seat] || 0}
                                  </div>
                                </div>
                              );
                            })}
                        </div>
                      </div>

                      <div className="seat-legend">
                        <div className="legend-item">
                          <div className="seat booked"></div> Booked
                        </div>
                        <div className="legend-item">
                          <div className="seat available"></div> Vacant
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="create-trip-section desktop-form">
          <h2>Create New Trip</h2>
          <TripForm {...tripFormProps} />
        </div>

        {showForm && (
          <div className="create-trip-modal">
            <div className="modal-content">
              <div className="modal-header">
                <h2>Create New Trip</h2>
                <button
                  className="modal-close"
                  onClick={() => setShowForm(false)}
                >
                  &times;
                </button>
              </div>
              <TripForm {...tripFormProps} onClose={() => setShowForm(false)} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default OrganiserDashboard;
