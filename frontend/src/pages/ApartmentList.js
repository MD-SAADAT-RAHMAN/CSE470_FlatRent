// frontend/src/pages/ApartmentList.js
import React, { useState, useEffect } from 'react';
import api from '../services/api'; // Axios instance
import { Link } from 'react-router-dom';
import ApartmentCard from '../components/ApartmentCard'; // import the component
import FilterBar from "../components/FilterBar";

function ApartmentList() {
  const [apartments, setApartments] = useState([]);
  const [searchLocation, setSearchLocation] = useState('');
  const [minRent, setMinRent] = useState('');
  const [maxRent, setMaxRent] = useState('');
  const [minSize, setMinSize] = useState('');
  const [maxSize, setMaxSize] = useState('');
  const [minBeds, setMinBeds] = useState('');
  const [minBaths, setMinBaths] = useState('');

  useEffect(() => {
    api.get('/apartments')
      .then((response) => {
        setApartments(response.data);
      })
      .catch((error) => {
        console.error("Error fetching apartments!", error);
      });
  }, []);

  // Helper to extract number from size string like "900 sq ft"
  const extractSize = (sizeStr) => {
    const num = parseInt(sizeStr);
    return isNaN(num) ? 0 : num;
  };

  // Helper to extract number from rent string like "৳27,000"
  const extractRent = (rentStr) => {
    const num = parseInt(rentStr.replace(/[^0-9]/g, ''));
    return isNaN(num) ? 0 : num;
  };

  // Filter apartments
  const filteredApartments = apartments.filter(apartment => {
    // Location
    const locationMatch = apartment.location.toLowerCase().includes(searchLocation.toLowerCase());

    // Rent
    const aptRent = extractRent(apartment.rent);
    const minRentVal = minRent ? parseInt(minRent) : 0;
    const maxRentVal = maxRent ? parseInt(maxRent) : Infinity;
    const rentMatch = aptRent >= minRentVal && aptRent <= maxRentVal;

    // Size
    const aptSize = extractSize(apartment.size);
    const minSizeVal = minSize ? parseInt(minSize) : 0;
    const maxSizeVal = maxSize ? parseInt(maxSize) : Infinity;
    const sizeMatch = aptSize >= minSizeVal && aptSize <= maxSizeVal;

    // Beds
    const minBedsVal = minBeds ? parseInt(minBeds) : 0;
    const bedsMatch = apartment.beds >= minBedsVal;

    // Baths
    const minBathsVal = minBaths ? parseInt(minBaths) : 0;
    const bathsMatch = apartment.baths >= minBathsVal;

    return locationMatch && rentMatch && sizeMatch && bedsMatch && bathsMatch;

  });

  return (
    <div className="apartment-list-page">
      <h2>Available Apartments</h2>

      {/* FILTER BAR */}
      <div className="filter-bar">
        <input
          type="text"
          placeholder="Search by location"
          value={searchLocation}
          onChange={e => setSearchLocation(e.target.value)}
        />
        <input
          type="number"
          placeholder="Min Rent"
          value={minRent}
          onChange={e => setMinRent(e.target.value)}
        />
        <input
          type="number"
          placeholder="Max Rent"
          value={maxRent}
          onChange={e => setMaxRent(e.target.value)}
        />
        <input
          type="number"
          placeholder="Min Size (sq ft)"
          value={minSize}
          onChange={e => setMinSize(e.target.value)}
        />
        <input
          type="number"
          placeholder="Max Size (sq ft)"
          value={maxSize}
          onChange={e => setMaxSize(e.target.value)}
        />
        <input
          type="number"
          placeholder="Min Beds"
          value={minBeds}
          onChange={e => setMinBeds(e.target.value)}
        />
        <input
          type="number"
          placeholder="Min Baths"
          value={minBaths}
          onChange={e => setMinBaths(e.target.value)}
        />
      </div>

      {/* APARTMENT CARDS */}
      {filteredApartments.length === 0 ? (
        <p>No apartments available</p>
      ) : (
        <div className="apartment-list">
          {filteredApartments.map(apartment => (
            <ApartmentCard key={apartment._id} apartment={apartment} />
          ))}
        </div>
      )}
    </div>
  );
}
export default ApartmentList;
