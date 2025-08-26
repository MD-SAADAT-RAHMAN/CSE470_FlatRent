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
      {/* Left: logo (link to home) */}
      <Link to="/" className="navbar-brand" aria-label="Go to Home" onClick={() => setOpen(false)}>
        <Logo style={{ height: 34 }} />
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
        <NavLink end to="/" onClick={() => setOpen(false)}>Home</NavLink>
        <NavLink to="/apartments" onClick={() => setOpen(false)}>Apartments</NavLink>
        {isAuthed && <NavLink to="/favorites" onClick={() => setOpen(false)}>Favorites</NavLink>}
        {isAuthed && <NavLink to="/messages" onClick={() => setOpen(false)}>Messages</NavLink>}
        {isAuthed && <NavLink to="/dashboard/buyer" onClick={() => setOpen(false)}>My Dashboard</NavLink>}
        {isSeller && <NavLink to="/add-apartment" className="btn-link" onClick={() => setOpen(false)}>Add Apartment</NavLink>}
        {isSeller && <NavLink to="/dashboard/seller" onClick={() => setOpen(false)}>Seller</NavLink>}
        {isAdmin && <NavLink to="/dashboard/admin" onClick={() => setOpen(false)}>Admin</NavLink>}
      </div>

      {/* Right: user */}
      <div className="nav-right">
        {isAuthed ? (
          <details className="user-menu">
            <summary>
              <span className="avatar">
                {(user?.name || user?.email || "?").slice(0, 1).toUpperCase()}
              </span>
              <span className="user-name">{user?.name || user?.email}</span>
              <span className="role-badge">{user?.role}</span>
            </summary>
            <div className="dropdown">
              <button className="logout-btn" onClick={handleLogout}>Logout</button>
            </div>
          </details>
        ) : (
          <div className="auth-links">
            <NavLink to="/login">Login</NavLink>
            <NavLink className="primary" to="/register">Register</NavLink>
          </div>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
