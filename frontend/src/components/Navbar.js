// src/components/Navbar.js
import React from "react";
import { Link } from "react-router-dom";
import './Navbar.css'; // Import the CSS file


function Navbar() {
  return (
    <nav className="navbar">
      <Link to="/">Home</Link> |{" "}
      <Link to="/apartments">Apartments</Link> |{" "}
      <Link to="/favorites">Favorites</Link> |{" "}
      <Link to="/add-apartment">Add Apartment</Link> |{" "}
      <Link to="/login">Login</Link> |{" "}
      <Link to="/register">Register</Link> 
    </nav>
  );
}

export default Navbar;
