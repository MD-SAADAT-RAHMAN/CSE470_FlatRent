// src/components/Navbar.js
import React from "react";
import { Link } from "react-router-dom";


function Navbar() {
  return (
    <nav>
      <Link to="/">Home</Link> |{" "}
      <Link to="/apartments">Apartments</Link> |{" "}
      <Link to="/favorites">Favorites</Link> |{" "}
      <Link to="/add-apartment">Add Apartment</Link>
    </nav>
  );
}

export default Navbar;
