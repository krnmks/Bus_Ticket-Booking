import { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import Navbar from "../../components/Navbar";
import { User, Mail, Calendar, Shield } from "lucide-react";
import "./Profile.css";

const Profile = () => {
  const { user } = useSelector((state) => state.auth);

  if (!user) {
    return (
      <div className="profile-container">
        <Navbar />
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="profile-container">
      <Navbar />

      <div className="profile-content">
        <div className="profile-header">
          <div className="profile-avatar">
            <User className="avatar-icon" />
          </div>
          <div className="profile-title">
            <h1>My Profile</h1>
            <p>Manage your account information</p>
          </div>
        </div>

        <div className="profile-card">
          <div className="card-header">
            <h2>Personal Information</h2>
          </div>

          <div className="profile-fields">
            <div className="field-group">
              <label className="field-label">
                <User className="field-icon" />
                User Name
              </label>

              <div className="field-value">
                {user?.email ? user.email.split("@")[0] : "Not provided"}
              </div>
            </div>

            <div className="field-group">
              <label className="field-label">
                <Mail className="field-icon" />
                Email Address
              </label>
              <div className="field-value">{user.email}</div>
              <span className="field-note">Email cannot be changed</span>
            </div>

            <div className="field-group">
              <label className="field-label">
                <Shield className="field-icon" />
                Account Type
              </label>
              <div className="field-value">
                <span className={`role-badge ${user.role}`}>
                  {user.role === "organizer" ? "Trip Organizer" : "Passenger"}
                </span>
              </div>
            </div>

            <div className="field-group">
              <label className="field-label">
                <Calendar className="field-icon" />
                Member Since
              </label>
              <div className="field-value">
                {new Date(user.createdAt || Date.now()).toLocaleDateString(
                  "en-US",
                  {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  }
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
