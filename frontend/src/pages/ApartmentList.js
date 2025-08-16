// src/pages/ApartmentList.js
import React, { useState, useEffect } from 'react';
import api from '../services/api';
import ApartmentCard from '../components/ApartmentCard';
import FilterBar from "../components/FilterBar";

function ApartmentList() {
  const [apartments, setApartments] = useState([]);  // State to store apartments data
  const [filter, setFilter] = useState({
    searchLocation: '',
    minRent: '',
    maxRent: '',
    minSize: '',
    maxSize: '',
    minBeds: '',
    minBaths: ''
  });
  const [loading, setLoading] = useState(true); // Track loading state
  const [error, setError] = useState(null); // Store error message

  // Fetch apartments from the API
  useEffect(() => {
    api.get('/apartments')
      .then((response) => {
        setApartments(response.data); // Set apartments data
        setLoading(false); // Set loading to false when data is fetched
      })
      .catch((error) => {
        setError("Error fetching apartments!"); // Set error message
        setLoading(false);
      });
  }, []);

  // Function to extract numeric values from rent and size
  const extractNumber = (str) => {
    const num = parseInt(str.replace(/[^0-9]/g, '')); // Remove non-numeric characters
    return isNaN(num) ? 0 : num;
  };

  // Filter apartments based on the filter criteria
  const filteredApartments = apartments.filter(apartment => {
    const locationMatch = apartment.location.toLowerCase().includes(filter.searchLocation.toLowerCase());
    const aptRent = extractNumber(apartment.rent);
    const minRentVal = filter.minRent ? parseInt(filter.minRent) : 0;
    const maxRentVal = filter.maxRent ? parseInt(filter.maxRent) : Infinity;
    const rentMatch = aptRent >= minRentVal && aptRent <= maxRentVal;

    const aptSize = extractNumber(apartment.size);
    const minSizeVal = filter.minSize ? parseInt(filter.minSize) : 0;
    const maxSizeVal = filter.maxSize ? parseInt(filter.maxSize) : Infinity;
    const sizeMatch = aptSize >= minSizeVal && aptSize <= maxSizeVal;

    const minBedsVal = filter.minBeds ? parseInt(filter.minBeds) : 0;
    const bedsMatch = apartment.beds >= minBedsVal;

    const minBathsVal = filter.minBaths ? parseInt(filter.minBaths) : 0;
    const bathsMatch = apartment.baths >= minBathsVal;

    return locationMatch && rentMatch && sizeMatch && bedsMatch && bathsMatch;
  });

  if (loading) return <div>Loading...</div>; // Show loading state

  if (error) return <div>{error}</div>; // Show error if there's a problem fetching the apartments

  // Render the list of apartments with the applied filters
  return (
    <div className="apartment-list-page">
      <h2>Available Apartments</h2>
      <FilterBar filter={filter} setFilter={setFilter} />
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