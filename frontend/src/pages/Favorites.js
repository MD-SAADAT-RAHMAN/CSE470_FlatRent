// src/pages/Favorites.js
import React, { useEffect, useState } from 'react';
import api from '../services/api';
import ApartmentCard from '../components/ApartmentCard';

export default function Favorites() {
  const [list, setList] = useState([]);
  const [err, setErr] = useState('');

  useEffect(() => {
    api.get('/favorites')
      .then(res => setList(res.data || []))
      .catch(e => setErr(e.response?.data?.message || 'Error loading favorites'));
  }, []);

  if (err) return <div style={{margin:'2rem'}}>{err}</div>;

  return (
    <div className="apartment-list-page">
      <h2>My Favorites</h2>
      {list.length === 0 ? <p>No favorites yet.</p> : (
        <div className="apartment-list">
          {list.map(ap => <ApartmentCard key={ap._id} apartment={ap} />)}
        </div>
      )}
    </div>
  );
}
