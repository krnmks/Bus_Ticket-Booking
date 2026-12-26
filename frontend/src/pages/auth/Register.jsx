import { useState } from "react";
import { signup } from "../../api/auth";
import { useNavigate } from "react-router-dom";
import "./Auth.css";

export default function Signup() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("passenger");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);
    try {
      await signup(email, password, role);
      setMessage(
        "Signup successful! A verification email has been sent to your account."
      );
      setEmail("");
      setPassword("");
      setRole("passenger");
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <p className="render-free-tier-note">
        This app is deployed on Render's free tier, so initial responses may
        take a few minutes. In case of any delays or errors, you can refer to
        screenshots in the
        <a
          href="https://github.com/Rajatt09/Bus-Ticket-Booking"
          target="_blank"
          rel="noopener noreferrer"
        >
          README
        </a>
        .
      </p>

      <div className="auth-content">
        <div className="auth-left">
          <h1>BusBook</h1>
          <p>Real-Time Bus Ticketing</p>
        </div>

        <div className="auth-separator"></div>

        <div className="auth-right">
          <div className="auth-card">
            <h2>Create Account</h2>
            <form onSubmit={handleSubmit}>
              <input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                required
              >
                <option value="passenger">Passenger</option>
                <option value="organizer">Organizer</option>
              </select>
              <button type="submit" disabled={loading}>
                {loading ? "Please wait..." : "Sign Up"}
              </button>
            </form>
            {message && <p className="success-msg">{message}</p>}
            {error && <p className="error-msg">{error}</p>}
            <p className="redirect-text">
              Already have an account?{" "}
              <span onClick={() => navigate("/login")}>Login</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
