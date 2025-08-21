// src/components/Navbar.js
import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext"; // Import useAuth to get user state
import './Navbar.css';
import { ReactComponent as Logo } from "../assets/logo.svg";

// Navbar component for navigation and user authentication
function Navbar() {
  const { isAuthed, user, logout } = useAuth(); // Access the user object from AuthContext
  const navigate = useNavigate();

  // Handle logout by clearing localStorage and updating state
  const handleLogout = () => {
    logout(); // Call the logout function from context
    navigate('/login'); // Redirect to login page after logout
  };

  // Render the navbar with links and user info
  return (
    <nav className="navbar">
      {/* <div className="navbar-brand">FlatFinder</div> Website Name */}
      <div className="navbar-brand">
        <Logo style={{ height: "50px" }} />
      </div>
      <Link to="/">Home</Link>
      <Link to="/apartments">Apartments</Link>
      <Link to="/favorites">Favorites</Link>


      {isAuthed ? (
        <>
          {(user?.role === 'seller' || user?.role === 'admin') && (
            <Link to="/add-apartment">Add Apartment</Link>
          )}
          <span>{user?.name || user?.email}</span>
          <button onClick={handleLogout} className="logout-btn">
            Logout
          </button>
        </>
      ) : (
        <>
          <Link to="/login">Login</Link>
          <Link to="/register">Register</Link>
        </>
      )}
    </nav>
  );
}

export default Navbar;

