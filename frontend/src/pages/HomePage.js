// frontend/src/pages/HomePage.js
import React from 'react';
import './HomePage.css';

function HomePage() {
  return (
    <div className="home-container">
      <h1>Welcome to FlatFinder</h1>
      <p>Your trusted platform to find, compare, and rent the best apartments in Bangladesh!</p>
      <img 
        src="https://images.unsplash.com/photo-1464983953574-0892a716854b?auto=format&fit=crop&w=800&q=80"
        alt="Apartments"
        className="home-image"
      />
    </div>
  );
}
export default HomePage;
