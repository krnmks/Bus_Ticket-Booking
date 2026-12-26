import { useState } from "react";
import { login } from "../../api/auth";
import { useNavigate } from "react-router-dom";
import { store } from "../../store/store";
import "./Auth.css";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(email, password);

      const user = store.getState().auth.user;

      if (!user) {
        setError("Login failed: no user data");
        setLoading(false);
        return;
      }

      if (user.role === "passenger") {
        navigate("/dashboard", { replace: true });
      } else if (user.role === "organizer") {
        navigate("/organiser/dashboard", { replace: true });
      } else {
        navigate("/unauthorized", { replace: true });
      }
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="auth-container">
        <p className="render-free-tier-note">
          This app is deployed on Render's free tier, so initial responses may
          take a few minutes. In case of any delays or errors, you can refer to
          screenshots in the{" "}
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
              <h2>Login</h2>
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
                <button type="submit" disabled={loading}>
                  {loading ? "Please wait..." : "Login"}
                </button>
              </form>
              {error && <p className="error-msg">{error}</p>}
              <p className="redirect-text">
                Don't have an account?{" "}
                <span onClick={() => navigate("/signup")}>Sign Up</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
