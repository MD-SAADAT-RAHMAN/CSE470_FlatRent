// frontend/src/pages/HomePage.js
import React from 'react';
import './HomePage.css';

function HomePage() {
  return (
    <div className="home-container">
      <h1>Welcome to FlatFinder</h1>
      <p>Your trusted platform to find, compare, and rent the best apartments in Bangladesh!</p>
      <img 
        src="https://img.freepik.com/premium-photo/aerial-view-gol-talaab-also-known-as-nawab-bari-pukur-dhaka-bangladesh_930693-9.jpg"
        alt="Apartments"
        className="home-image"
      />
    </div>
  );
}
export default HomePage;
