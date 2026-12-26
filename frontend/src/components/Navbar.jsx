import { useState } from "react";
import { useSelector } from "react-redux";
import { logout } from "../api/auth";
import { useNavigate } from "react-router-dom";
import { User, LogOut, Menu, X } from "lucide-react";
import "./Navbar.css";

const Navbar = () => {
  const { user } = useSelector((state) => state.auth);
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login");
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const navItems =
    user?.role === "organizer"
      ? [{ label: "Dashboard", path: "/organiser/dashboard" }]
      : [
          { label: "Dashboard", path: "/dashboard" },
          { label: "My Bookings", path: "/my-bookings" },
        ];

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <div
          className="navbar-brand"
          onClick={() =>
            navigate(
              user?.role === "organizer" ? "/organiser/dashboard" : "/dashboard"
            )
          }
        >
          <span className="brand-text">BusBook</span>
        </div>

        <div className={`navbar-menu ${isMenuOpen ? "active" : ""}`}>
          {navItems.map((item) => (
            <button
              key={item.path}
              className="navbar-item"
              onClick={() => {
                navigate(item.path);
                setIsMenuOpen(false);
              }}
            >
              {item.label}
            </button>
          ))}

          <div className="navbar-user">
            <button
              className="user-profile"
              onClick={() => navigate("/profile")}
            >
              <User size={18} />
              <span>
                {user?.email ? user.email.split("@")[0] : "Not provided"}
              </span>
            </button>
            <button className="user-profile" onClick={handleLogout}>
              <LogOut size={18} />
              <span>Logout</span>
            </button>
          </div>
        </div>

        <button
          className="mobile-menu-toggle"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
        >
          {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
