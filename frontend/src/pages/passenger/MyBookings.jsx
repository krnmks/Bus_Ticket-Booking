import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import Navbar from "../../components/Navbar";
import {
  MapPin,
  Clock,
  Bus,
  CreditCard,
  CheckCircle,
  Calendar,
} from "lucide-react";
import "./MyBookings.css";
import { getUserBookings } from "../../api/booking";

const MyBookings = () => {
  const { user } = useSelector((state) => state.auth);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const data = await getUserBookings();
        setBookings(data || []);
      } catch (error) {
        console.error("Failed to fetch bookings:", error);
        setBookings([]);
      } finally {
        setLoading(false);
      }
    };

    fetchBookings();
  }, []);

  const formatDateTime = (dateString) => {
    return new Date(dateString).toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "paid":
        return "#38a169";
      case "pending":
        return "#ed8936";
      case "cancelled":
        return "#e53e3e";
      default:
        return "#718096";
    }
  };

  if (loading) {
    return (
      <div className="bookings-container">
        <Navbar />
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading your bookings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bookings-container">
      <Navbar />

      <div className="bookings-content">
        <div className="bookings-header">
          <h1>My Bookings</h1>
          <p>Manage and view all your bus ticket bookings</p>
        </div>

        {bookings.length === 0 ? (
          <div className="no-bookings">
            <Bus className="no-bookings-icon" />
            <h3>No bookings found</h3>
            <p>You haven't made any bookings yet. Start exploring trips!</p>
            <button
              className="explore-btn"
              onClick={() => (window.location.href = "/dashboard")}
            >
              Explore Trips
            </button>
          </div>
        ) : (
          <div className="bookings-list">
            {bookings.map((booking) => (
              <div key={booking.id} className="booking-card">
                <div className="booking-header">
                  <div className="trip-info">
                    <h3>{booking.trip?.title}</h3>
                    <div className="route-info">
                      <MapPin className="route-icon" />
                      <span>{booking.trip?.route}</span>
                    </div>
                  </div>
                  <div className="booking-status">
                    <div
                      className="status-badge"
                      style={{
                        backgroundColor: getStatusColor(booking.status),
                      }}
                    >
                      <CheckCircle className="status-icon" />
                      {booking.status.toUpperCase()}
                    </div>
                  </div>
                </div>

                <div className="booking-details">
                  <div className="detail-row">
                    <div className="detail-item">
                      <Clock className="detail-icon" />
                      <div>
                        <span className="detail-label">Departure</span>
                        <span className="detail-value">
                          {formatDateTime(booking.trip?.departureTime)}
                        </span>
                      </div>
                    </div>
                    <div className="detail-item">
                      <Bus className="detail-icon" />
                      <div>
                        <span className="detail-label">Bus Type</span>
                        <span className="detail-value">
                          {booking.trip?.busType}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="detail-row">
                    <div className="detail-item">
                      <Calendar className="detail-icon" />
                      <div>
                        <span className="detail-label">Booked On</span>
                        <span className="detail-value">
                          {formatDateTime(booking.createdAt)}
                        </span>
                      </div>
                    </div>
                    <div className="detail-item">
                      <CreditCard className="detail-icon" />
                      <div>
                        <span className="detail-label">Total Amount</span>
                        <span className="detail-value amount">
                          ₹{booking.totalAmount}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="seats-section">
                  <h4>Your Seats</h4>
                  <div className="seats-list">
                    {booking.seats.map((seat) => (
                      <div key={seat} className="seat-badge">
                        {seat}
                      </div>
                    ))}
                  </div>
                </div>

                {/* <div className="booking-actions">
                  <button className="action-btn secondary">
                    Download Ticket
                  </button>
                </div> */}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyBookings;
