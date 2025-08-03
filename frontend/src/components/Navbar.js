// src/components/Navbar.js
import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import './Navbar.css';

function Navbar() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const navigate = useNavigate();

  // Check login status on mount and when localStorage changes
  useEffect(() => {
    const checkLogin = () => setIsLoggedIn(!!localStorage.getItem('token'));
    checkLogin();

    window.addEventListener('storage', checkLogin);
    window.addEventListener('authChange', checkLogin);

    return () => {
      window.removeEventListener('storage', checkLogin);
      window.removeEventListener('authChange', checkLogin);
    };
  }, []);


  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userEmail'); // if you save email
    window.dispatchEvent(new Event("authChange")); // Notify other components
    setIsLoggedIn(false);
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="navbar-brand">FlatFinder</div> {/* Website Name */}
      <Link to="/">Home</Link>
      <Link to="/apartments">Apartments</Link>
      <Link to="/favorites">Favorites</Link>
      {isLoggedIn ? (
        <>
          <Link to="/add-apartment">Add Apartment</Link>
          <button onClick={handleLogout} className="logout-btn">
            Logout
          </button>
          <span className="user-email">{localStorage.getItem('userEmail')}</span>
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

