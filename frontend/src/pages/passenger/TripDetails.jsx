import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { io } from "socket.io-client";
import { getTripById } from "../../api/trip";
import { holdSeats, purchaseSeats } from "../../api/booking";
import Navbar from "../../components/Navbar";
import {
  MapPin,
  Clock,
  Bus,
  CreditCard,
  Timer,
  CheckCircle,
} from "lucide-react";
import "./TripDetails.css";

const TripDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [trip, setTrip] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [heldSeats, setHeldSeats] = useState([]);
  const [holdTimer, setHoldTimer] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showCheckout, setShowCheckout] = useState(false);

  useEffect(() => {
    const socket = io(import.meta.env.VITE_API_URL, {
      withCredentials: true,
    });

    socket.emit("join-trip", id);

    socket.on("seat-status-update", ({ tripId, seats, status }) => {
      if (tripId !== parseInt(id)) return;
      console.log("Seat update received:", { tripId, seats, status });

      setTrip((prev) => {
        if (!prev) return prev;

        let updatedTrip = { ...prev };

        if (status === "held") {
          updatedTrip.heldSeats = [
            ...new Set([...(prev.heldSeats || []), ...seats]),
          ];
        } else if (status === "sold") {
          updatedTrip.bookedSeats = [
            ...new Set([...(prev.bookedSeats || []), ...seats]),
          ];
          updatedTrip.heldSeats = (prev.heldSeats || []).filter(
            (s) => !seats.includes(s)
          );
        } else if (status === "released") {
          updatedTrip.heldSeats = (prev.heldSeats || []).filter(
            (s) => !seats.includes(s)
          );
        }

        return updatedTrip;
      });
    });

    return () => {
      socket.emit("leave-trip", id);
      socket.disconnect();
    };
  }, [id]);

  useEffect(() => {
    fetchTripDetails();
  }, [id]);

  useEffect(() => {
    let interval;
    if (holdTimer > 0) {
      interval = setInterval(() => {
        setHoldTimer((prev) => {
          if (prev <= 1) {
            setHeldSeats([]);
            setSelectedSeats([]);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [holdTimer]);

  const fetchTripDetails = async () => {
    try {
      const data = await getTripById(id);
      setTrip(data);
    } catch (error) {
      console.error("Failed to fetch trip details:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSeatClick = (seatId) => {
    if (trip.bookedSeats?.includes(seatId)) {
      alert(`⚠️ Seat ${seatId} is already booked`);
      return;
    }

    setSelectedSeats((prev) =>
      prev.includes(seatId)
        ? prev.filter((seat) => seat !== seatId)
        : [...prev, seatId]
    );
  };

  const handleHoldSeats = async () => {
    if (selectedSeats.length === 0) return;

    setIsProcessing(true);
    try {
      await holdSeats(id, selectedSeats);
      setHeldSeats(selectedSeats);
      setHoldTimer(180);
      setShowCheckout(true);
    } catch (err) {
      console.error("Failed to hold seats:", err);

      const message =
        err.response?.data?.error || err.error || "Failed to hold seats";

      alert(`⚠️ ${message}`);

      const errorSeats = message.match(/\b[A-Z]\d+\b/g);
      if (errorSeats) {
        setSelectedSeats((prev) =>
          prev.filter((seat) => !errorSeats.includes(seat))
        );
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const handlePurchase = async () => {
    setIsProcessing(true);
    try {
      await purchaseSeats(id, selectedSeats);
      alert("Purchase successful! Check your email for confirmation.");
      navigate("/my-bookings");
    } catch (error) {
      console.error("Failed to purchase seats:", error);
      alert(error.error || "Failed to purchase seats");
    } finally {
      setIsProcessing(false);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const getTotalPrice = () => {
    return selectedSeats.reduce(
      (total, seat) => total + trip.seatPricing[seat],
      0
    );
  };

  const getSeatStatus = (seatId) => {
    if (trip.bookedSeats?.includes(seatId)) return "booked";
    if (selectedSeats.includes(seatId)) return "selected";
    return "available";
  };

  if (loading) {
    return (
      <div className="trip-details-container">
        <Navbar />
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading trip details...</p>
        </div>
      </div>
    );
  }

  if (!trip) {
    return (
      <div className="trip-details-container">
        <Navbar />
        <div className="error-container">
          <h2>Trip not found</h2>
          <button onClick={() => navigate("/dashboard")}>
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="trip-details-container">
      <Navbar />
      <div className="trip-details-content">
        <div className="trip-info-section">
          <div className="trip-header">
            <h1>{trip.title}</h1>

            <div className="trip-meta">
              <div className="meta-item">
                <MapPin className="meta-icon" />
                <span>{trip.route}</span>
              </div>
              <div className="meta-item">
                <Bus className="meta-icon" />
                <span>{trip.busType}</span>
              </div>
              <div className="meta-item">
                <Clock className="meta-icon" />
                <span>
                  {new Date(trip.departureTime).toLocaleString()} →{" "}
                  {new Date(trip.arrivalTime).toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          <div className="seat-map-section">
            <div className="purchase-success">
              After purchasing, please check your email for the PDF invoice. If
              you don’t see it in your <strong>Inbox</strong>, kindly check your{" "}
              <strong>Spam</strong> folder.
            </div>
            <br />
            <div className="seat-map-header">
              <h2>Select Your Seats</h2>
              <div className="seat-legend">
                <div className="legend-item">
                  <div className="seat-demo available"></div>
                  <span>Available</span>
                </div>
                <div className="legend-item">
                  <div className="seat-demo selected"></div>
                  <span>Selected</span>
                </div>

                <div className="legend-item">
                  <div className="seat-demo booked"></div>
                  <span>Booked</span>
                </div>
              </div>
            </div>
            {holdTimer > 0 && (
              <div className="hold-warning">
                Please do not refresh or go back while seats are held. They will
                be automatically released in {formatTime(holdTimer)}.
              </div>
            )}

            <div className="bus-layout">
              <div className="driver-section">
                <div className="steering-wheel"></div>
                <span>Driver</span>
              </div>

              <div className="seats-grid">
                {trip.seatingLayout.seats.map((seatId) => (
                  <div
                    key={seatId}
                    className={`seat ${getSeatStatus(seatId)}`}
                    onClick={() => handleSeatClick(seatId)}
                  >
                    <span className="seat-number">{seatId}</span> <br />
                    <span className="seat-price">
                      ₹{trip.seatPricing[seatId]}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="booking-sidebar">
          {holdTimer > 0 && (
            <div className="hold-timer">
              <Timer className="timer-icon" />
              <span>Seats held for: {formatTime(holdTimer)}</span>
            </div>
          )}

          <div className="selected-seats-info">
            <h3>Selected Seats</h3>
            {selectedSeats.length === 0 ? (
              <p className="no-selection">No seats selected</p>
            ) : (
              <div className="seats-list">
                {selectedSeats.map((seat) => (
                  <div key={seat} className="selected-seat-item">
                    <div>
                      <span className="seat-id">{seat}</span> <br />
                      <span className="seat-price">
                        ₹{trip.seatPricing[seat]}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {selectedSeats.length > 0 && (
            <div className="booking-summary">
              <div className="total-price">
                <span>Total: ₹{getTotalPrice()}</span>
              </div>

              {!showCheckout ? (
                <button
                  className="hold-seats-btn"
                  onClick={handleHoldSeats}
                  disabled={isProcessing}
                >
                  {isProcessing ? "Holding..." : "Hold Seats"}
                </button>
              ) : (
                <div className="checkout-section">
                  <div className="checkout-info">
                    <CheckCircle className="check-icon" />
                    <span>Seats held successfully!</span>
                  </div>
                  <button
                    className="purchase-btn"
                    onClick={handlePurchase}
                    disabled={isProcessing || holdTimer === 0}
                  >
                    <CreditCard className="card-icon" />
                    {isProcessing ? "Processing..." : "Complete Purchase"}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TripDetails;
