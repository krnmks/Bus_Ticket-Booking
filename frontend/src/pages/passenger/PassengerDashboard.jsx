import { useEffect, useState } from "react";
import { getAllTrips } from "../../api/trip";
import { useNavigate } from "react-router-dom";
import Navbar from "../../components/Navbar";
import { MapPin, Clock, Bus, Users, Search, Filter } from "lucide-react";
import "./PassengerDashboard.css";

const PassengerDashboard = () => {
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("all");
  const navigate = useNavigate();

  const fetchTrips = async () => {
    try {
      const data = await getAllTrips();
      setTrips(data);
    } catch (error) {
      console.error("Failed to fetch trips:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrips();
  }, []);

  const filteredTrips = trips.filter((trip) => {
    const matchesSearch =
      trip.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      trip.route.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter =
      filterType === "all" || trip.busType.toLowerCase() === filterType;
    return matchesSearch && matchesFilter;
  });

  const formatDateTime = (dateString) => {
    return new Date(dateString).toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (loading) {
    return (
      <div className="dashboard-container">
        <Navbar />
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading available trips...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      <Navbar />

      <div className="dashboard-content">
        <div className="dashboard-header">
          <div className="header-content">
            <h1>Find Your Perfect Journey</h1>
            <p>Book your bus tickets with ease and travel comfortably</p>
          </div>

          <div className="search-filters">
            <div className="search-box">
              <Search className="search-icon" />
              <input
                type="text"
                placeholder="Search by destination or route..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <div className="filter-box">
              <Filter className="filter-icon" />
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
              >
                <option value="all">All Buses</option>
                <option value="ac">AC Buses</option>
                <option value="non-ac">Non-AC Buses</option>
              </select>
            </div>
          </div>
        </div>

        <div className="trips-grid">
          {filteredTrips.length === 0 ? (
            <div className="no-trips">
              <Bus className="no-trips-icon" />
              <h3>No trips found</h3>
              <p>Try adjusting your search or filters</p>
            </div>
          ) : (
            filteredTrips.map((trip) => (
              <div
                key={trip.id}
                className="trip-card"
                onClick={() => navigate(`/trips/${trip.id}`)}
              >
                <div className="trip-header">
                  <div className="trip-route">
                    <h3>{trip.title}</h3>
                    <div className="route-info">
                      <MapPin className="route-icon" />
                      <span>{trip.route}</span>
                    </div>
                  </div>
                  <div className="bus-type-badge">
                    <Bus className="bus-icon" />
                    {trip.busType}
                  </div>
                </div>

                <div className="trip-timing">
                  <div className="time-info">
                    <Clock className="time-icon" />
                    <div>
                      <span className="departure-time">
                        {formatDateTime(trip.departureTime)}
                      </span>
                      <span className="arrival-time">
                        → {formatDateTime(trip.arrivalTime)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="trip-details">
                  <div className="seats-info">
                    <Users className="seats-icon" />
                    <span>{trip.availableSeats} seats available</span>
                  </div>
                  <div className="price-range">
                    <span className="price">
                      From ₹{Math.min(...Object.values(trip.seatPricing))}
                    </span>
                  </div>
                </div>

                <div className="trip-actions">
                  <button className="view-seats-btn">View Seats & Book</button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default PassengerDashboard;
