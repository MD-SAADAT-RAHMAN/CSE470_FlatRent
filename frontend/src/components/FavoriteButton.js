// src/components/FavoriteButton.js
import React, { useEffect, useState } from 'react';
import api from '../services/api';
import './FavoriteButton.css';

export default function FavoriteButton({ apartmentId, initialFavorited = false, onChange }) {
    const [favorited, setFavorited] = useState(initialFavorited);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        let mounted = true;
        // Try to discover if this apartment is already favorited
        api.get(`/favorites/check/${apartmentId}`)
            .then(res => { if (mounted) setFavorited(!!res.data?.favorited); })
            .catch(() => { }); // ignore if not logged in
        return () => { mounted = false; };
    }, [apartmentId]);

    const toggle = async (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (loading) return;
        setLoading(true);
        try {
            if (favorited) {
                await api.delete(`/favorites/${apartmentId}`);
                setFavorited(false);
                onChange && onChange(false);
            } else {
                await api.post(`/favorites/${apartmentId}`);
                setFavorited(true);
                onChange && onChange(true);
            }
        } catch (e) {
            alert('Please login to use favorites');
        } finally {
            setLoading(false);
        }
    };

    return (
        <button
            className={`fav-btn ${favorited ? 'is-fav' : ''}`}
            onClick={toggle}
            aria-label={favorited ? 'Unfavorite' : 'Favorite'}
            disabled={loading}
            title={favorited ? 'Remove from favorites' : 'Add to favorites'}
        >
            {favorited ? '♥' : '♡'}
        </button>
    );
}
