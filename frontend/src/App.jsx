import { useEffect } from "react";
import "./App.css";
import { Routes, Route, useNavigate } from "react-router-dom";
import Login from "./pages/auth/Login";
import Signup from "./pages/auth/Register";
import ProtectedRoute from "./components/ProtectedRoute";
import { refreshToken } from "./api/auth";
import { useSelector } from "react-redux";
import PassengerDashboard from "./pages/passenger/PassengerDashboard";
import OrganiserDashboard from "./pages/organiser/OrganiserDashboard";
import TripDetails from "./pages/passenger/TripDetails";
import MyBookings from "./pages/passenger/MyBookings";
import Profile from "./pages/profile/Profile";

function AuthChecker() {
  const { user } = useSelector((state) => state.auth);
  const navigate = useNavigate();

  useEffect(() => {
    const currentPath = window.location.pathname;
    const publicPaths = ["/login", "/signup", "/"];

    if (!user && !publicPaths.includes(currentPath)) {
      const checkAuth = async () => {
        try {
          await refreshToken();
        } catch {
          if (!publicPaths.includes(currentPath)) {
            navigate("/login", { replace: true });
          }
        }
      };
      checkAuth();
    }
  }, [user, navigate]);

  return null;
}

function App() {
  return (
    <>
      <AuthChecker />
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />

        <Route path="/profile" element={<Profile />} />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute allowedRoles={["passenger"]}>
              <PassengerDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/trips/:id"
          element={
            <ProtectedRoute allowedRoles={["passenger"]}>
              <TripDetails />
            </ProtectedRoute>
          }
        />
        <Route
          path="/my-bookings"
          element={
            <ProtectedRoute allowedRoles={["passenger"]}>
              <MyBookings />
            </ProtectedRoute>
          }
        />

        <Route
          path="/organiser/dashboard"
          element={
            <ProtectedRoute allowedRoles={["organizer"]}>
              <OrganiserDashboard />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<>404 - Not Found</>} />
      </Routes>
    </>
  );
}

export default App;
