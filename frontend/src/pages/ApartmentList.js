// frontend/src/pages/ApartmentList.js
import React, { useState, useEffect } from 'react'; // useeffet to fetch data and useState to store apartment details
import api from '../services/api';
import ApartmentCard from '../components/ApartmentCard';
import FilterBar from "../components/FilterBar";

function ApartmentList() {
  const [apartments, setApartments] = useState([]); // useState to manage the list of apartments store it in appartments state variable
  // useState to manage the filter criteria
  const [filter, setFilter] = useState({
    searchLocation: '',
    minRent: '',
    maxRent: '',
    minSize: '',
    maxSize: '',
    minBeds: '',
    minBaths: ''
  });

  // useEffect to fetch apartments from the API when the component mounts
  useEffect(() => {
    api.get('/apartments') // GET request to backend API to fetch apartments
      .then((response) => setApartments(response.data)) // set the apartments state with the data received from the API
      .catch((error) => console.error("Error fetching apartments!", error));
  }, []); //[] means this effect runs only once after the initial render

  // extractSize and extractRent functions to convert size and rent strings to numbers if not returned then set to 0
  const extractSize = (sizeStr) => {
    const num = parseInt(sizeStr);
    return isNaN(num) ? 0 : num;
  };

  const extractRent = (rentStr) => {
    const num = parseInt(rentStr.replace(/[^0-9]/g, ''));
    return isNaN(num) ? 0 : num;
  };

  // Filter apartments based on the filter criteria
  const filteredApartments = apartments.filter(apartment => {
    const locationMatch = apartment.location.toLowerCase().includes((filter.searchLocation || '').toLowerCase()); // Check if the apartment's location includes the search location, case insensitive
    const aptRent = extractRent(apartment.rent); // Extract rent from the apartment 
    const minRentVal = filter.minRent ? parseInt(filter.minRent) : 0; // Convert minRent to an integer or set to 0 if not provided
    const maxRentVal = filter.maxRent ? parseInt(filter.maxRent) : Infinity; // Convert maxRent to an integer or set to Infinity if not provided
    const rentMatch = aptRent >= minRentVal && aptRent <= maxRentVal; // Check if the apartment's rent is within the specified range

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


  // Render the list of apartments with the applied filters
  return (
    <div className="apartment-list-page">
      <h2>Available Apartments</h2>
      <FilterBar filter={filter} setFilter={setFilter} /> {/* FilterBar component to handle filtering of apartments */}
      {filteredApartments.length === 0 ? ( 
        <p>No apartments available</p> // If no apartments match the filter criteria, display this message
      ) : (
        <div className="apartment-list">
          {filteredApartments.map(apartment => (
            <ApartmentCard key={apartment._id} apartment={apartment} />
          ))} 
        </div> // Map through the filtered apartments and render an ApartmentCard for each
      )}
    </div>
  );
}

export default ApartmentList;
