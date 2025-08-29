// src/components/Navbar.js
import React, { useState } from "react";
import { NavLink, Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./Navbar.css";
import { ReactComponent as Logo } from "../assets/logo.svg";

function Navbar() {
  const { isAuthed, user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const isSeller = user?.role === "seller" || user?.role === "admin";
  const isAdmin = user?.role === "admin";

  return (
    <nav className="navbar">
      <div className="navbar-container">
        {/* Left: logo (link to home) */}
        <Link to="/" className="navbar-brand" aria-label="Go to Home" onClick={() => setOpen(false)}>
          <div className="brand-wrapper">
            <Logo style={{ height: 34 }} />
            <span className="brand-text">FlatFinder</span>
          </div>
        </Link>

        {/* Mobile toggle */}
        <button
          className={`hamburger ${open ? "is-open" : ""}`}
          aria-label="Toggle menu"
          aria-expanded={open}
          onClick={() => setOpen((s) => !s)}
        >
          <span />
          <span />
          <span />
        </button>

        {/* Center: main links */}
        <div className={`nav-links ${open ? "open" : ""}`}>
          <div className="nav-group">
            <NavLink end to="/" onClick={() => setOpen(false)} className="nav-item">
              <span className="nav-text">Home</span>
            </NavLink>
            <NavLink to="/apartments" onClick={() => setOpen(false)} className="nav-item">
              <span className="nav-text">Apartments</span>
            </NavLink>
            {isAuthed && !isAdmin && (
              <NavLink to="/favorites" onClick={() => setOpen(false)} className="nav-item">
                <span className="nav-text">Favorites</span>
              </NavLink>
            )}
            {isAuthed && (
              <NavLink to="/messages" onClick={() => setOpen(false)} className="nav-item">
                <span className="nav-text">Messages</span>
              </NavLink>
            )}
            {isAuthed && !isAdmin && !isSeller && (
              <NavLink to="/dashboard/buyer" onClick={() => setOpen(false)} className="nav-item">
                <span className="nav-text">My Dashboard</span>
              </NavLink>
            )}
          </div>

          <div className="nav-group">
            {isSeller && (
              <NavLink to="/add-apartment" className="nav-item btn-link" onClick={() => setOpen(false)}>
                <span className="nav-text">Add Apartment</span>
              </NavLink>
            )}
            {isSeller && !isAdmin && (
              <NavLink to="/dashboard/seller" onClick={() => setOpen(false)} className="nav-item">
                <span className="nav-text">My Dashboard</span>
              </NavLink>
            )}
            {isAdmin && (
              <NavLink to="/dashboard/admin" onClick={() => setOpen(false)} className="nav-item">
                <span className="nav-text">Admin</span>
              </NavLink>
            )}
          </div>
        </div>

        {/* Right: user */}
        <div className="nav-right">
          {isAuthed ? (
            <details className="user-menu">
              <summary className="user-summary">
                <div className="user-info">
                  <span className="avatar">
                    {(user?.name || user?.email || "?").slice(0, 1).toUpperCase()}
                  </span>
                  <div className="user-details">
                    <span className="user-name">{user?.name || user?.email}</span>
                    <span className="role-badge">{user?.role}</span>
                  </div>
                </div>
                <span className="dropdown-arrow">▼</span>
              </summary>
              <div className="dropdown">
                <div className="dropdown-header">
                  <span className="dropdown-title">Account</span>
                </div>
                <Link to="/settings" className="dropdown-item">
                  <span className="dropdown-icon">⚙</span>
                  <span>Settings</span>
                </Link>
                <button className="dropdown-item logout-btn" onClick={handleLogout}>
                  <span className="dropdown-icon">→</span>
                  <span>Logout</span>
                </button>
              </div>
            </details>
          ) : (
            <div className="auth-links">
              <NavLink to="/login" className="auth-link login-link">
                <span>Login</span>
              </NavLink>
              <NavLink className="auth-link register-link primary" to="/register">
                <span>Register</span>
              </NavLink>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
