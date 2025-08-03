// frontend/src/pages/AddApartment.js
import React, { useState } from 'react';
import './AddApartment.css';
// // import api from ''; // or wherever your api.js is
// import axios from 'axios';
import api from '../services/api';

function AddApartment() {
  const [form, setForm] = useState({
    title: '', location: '', rent: '', beds: '', baths: '', size: '', image: ''
  });

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value }); // Update form state on input change. e.target.name is used to dynamically set which field to update.

  const handleSubmit = async e => { // Handle form submission
    e.preventDefault(); // Prevent  page reload.
    try {
      await api.post('/apartments', form); // sends a POST request to the backend with the form data
      alert('Apartment added!');
      setForm({ title: '', location: '', rent: '', beds: '', baths: '', size: '', image: '' }); // reset form fields after successful submission
    } catch (err) {
      alert('Error adding apartment');
    }
  };

  // Render the form for adding an apartment
  return (  
    <div className="form-container">
      <form onSubmit={handleSubmit} style={{ maxWidth: 400, margin: '2rem auto' }}>
        <h2 className = "Title">Add Apartment</h2>
        {/* each input is conneted to field by value={form[f] and updates if any change by onChange={handleChange}  */}
        {["title", "location", "rent", "beds", "baths", "size", "image"].map(f => (  // uses .map to iterate over the fields and create input elements dynamically
          <input key={f} type="text" name={f} value={form[f]} onChange={handleChange} placeholder={f.charAt(0).toUpperCase() + f.slice(1)} required style={{ display: 'block', marginBottom: '1rem', width: '100%' }} />
        ))}
        <button type="submit">Add Apartment</button>
      </form>
    </div>
  );
}
export default AddApartment;
