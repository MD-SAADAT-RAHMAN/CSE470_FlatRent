// frontend/src/pages/HomePage.js
import React from 'react';
import './HomePage.css';

function HomePage() {
  return (
    <div className="home-container">
      <h1>Welcome to FlatFinder</h1>
      <p>Your trusted platform to find, compare, and rent the best apartments in Bangladesh!</p>
      <img 
        src="https://us.images.westend61.de/0001890900pw/aerial-view-of-dhaka-city-with-residential-area-at-sunset-dhaka-bangladesh-AAEF22036.jpg"
        alt="Apartments"
        className="home-image"
      />
    </div>
  );
}
export default HomePage;
