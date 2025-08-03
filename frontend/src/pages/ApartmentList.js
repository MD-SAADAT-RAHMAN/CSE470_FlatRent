// frontend/src/pages/ApartmentList.js
import React, { useState, useEffect } from 'react';
import api from '../services/api';
import ApartmentCard from '../components/ApartmentCard';
import FilterBar from "../components/FilterBar";

function ApartmentList() {
  const [apartments, setApartments] = useState([]);
  const [filter, setFilter] = useState({
    searchLocation: '',
    minRent: '',
    maxRent: '',
    minSize: '',
    maxSize: '',
    minBeds: '',
    minBaths: ''
  });

  useEffect(() => {
    api.get('/apartments')
      .then((response) => setApartments(response.data))
      .catch((error) => console.error("Error fetching apartments!", error));
  }, []);

  const extractSize = (sizeStr) => {
    const num = parseInt(sizeStr);
    return isNaN(num) ? 0 : num;
  };

  const extractRent = (rentStr) => {
    const num = parseInt(rentStr.replace(/[^0-9]/g, ''));
    return isNaN(num) ? 0 : num;
  };

  const filteredApartments = apartments.filter(apartment => {
    const locationMatch = apartment.location.toLowerCase().includes((filter.searchLocation || '').toLowerCase());
    const aptRent = extractRent(apartment.rent);
    const minRentVal = filter.minRent ? parseInt(filter.minRent) : 0;
    const maxRentVal = filter.maxRent ? parseInt(filter.maxRent) : Infinity;
    const rentMatch = aptRent >= minRentVal && aptRent <= maxRentVal;

    const aptSize = extractSize(apartment.size);
    const minSizeVal = filter.minSize ? parseInt(filter.minSize) : 0;
    const maxSizeVal = filter.maxSize ? parseInt(filter.maxSize) : Infinity;
    const sizeMatch = aptSize >= minSizeVal && aptSize <= maxSizeVal;

    const minBedsVal = filter.minBeds ? parseInt(filter.minBeds) : 0;
    const bedsMatch = apartment.beds >= minBedsVal;

    const minBathsVal = filter.minBaths ? parseInt(filter.minBaths) : 0;
    const bathsMatch = apartment.baths >= minBathsVal;

    return locationMatch && rentMatch && sizeMatch && bedsMatch && bathsMatch;
  });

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
