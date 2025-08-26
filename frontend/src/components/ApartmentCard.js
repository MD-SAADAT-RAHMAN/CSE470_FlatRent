// frontend/src/components/ApartmentCard.js
import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import FavoriteButton from "./FavoriteButton";
import "./ApartmentCard.css";

function ApartmentCard({ apartment, forceReveal = false }) {
    const fallbackSvg = encodeURI('<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800"><defs><linearGradient id="g" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#cfe1b9" offset="0"/><stop stop-color="#97a97c" offset="1"/></linearGradient></defs><rect width="1200" height="800" fill="url(#g)"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-family="Segoe UI, Arial" font-size="64" fill="#0b100c" opacity="0.65">Apartment</text></svg>');
    const imageSrc = apartment?.image?.trim() ? apartment.image : `data:image/svg+xml;utf8,${fallbackSvg}`;
    const title = apartment?.title || "Untitled";
    const loc = apartment?.location || "—";

    const sizeLabel = apartment?.size || "—";
    const rentLabel = apartment?.rent || "—";
    const beds = apartment?.beds ?? "—";
    const baths = apartment?.baths ?? "—";
    const tag = apartment?.tag;

    const cardRef = useRef(null);
    const [revealed, setRevealed] = useState(forceReveal);

    useEffect(() => {
        if (forceReveal) {
            setRevealed(true);
            return;
        }
        const node = cardRef.current;
        if (!node) return;
        const obs = new IntersectionObserver(
            ([entry]) => entry.isIntersecting && setRevealed(true),
            { rootMargin: "0px 0px -10% 0px", threshold: 0.15 }
        );
        obs.observe(node);
        return () => obs.disconnect();
    }, [forceReveal]);

    if (!apartment) return null;

    return (
        <div ref={cardRef} className={`apartment-card lux ${revealed ? "reveal-in" : "reveal"}`}>
            <div className="apartment-img-wrap">
                <Link to={`/apartments/${apartment._id}`} className="apartment-card-link" aria-label={`View ${title}`}>
                    <img src={imageSrc} alt={title} />
                </Link>

                <div className="apartment-overlay">
                    <h3 className="apt-title">{title}</h3>
                    <p className="apt-location">{loc}</p>
                </div>

                {tag && <span className={`badge ${String(tag).toLowerCase()}`}>{tag}</span>}

                <div className="fav-on-image">
                    <FavoriteButton apartmentId={apartment._id} />
                </div>
            </div>

            <div className="apartment-info">
                <div className="info-item">
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h18v2H3V7zm0 8h18v2H3v-2zM3 12h18v2H3v-2z" /></svg>
                    <span>{sizeLabel}</span>
                </div>

                <div className="info-item rent">
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1C5.925 1 1 5.925 1 12s4.925 11 11 11 11-4.925 11-11S18.075 1 12 1zm1 17h-2v-2.06c-1.78-.27-3-1.37-3-2.94h2c0 .77.8 1.5 2 1.5s2-.55 2-1.3c0-.6-.5-1.02-1.63-1.27l-1.2-.25C9.9 10.3 9 9.34 9 8c0-1.57 1.22-2.69 3-2.96V3h2v2.03c1.69.31 2.86 1.46 2.99 2.97h-2c-.12-.76-.84-1.3-1.99-1.3-1.2 0-2 .58-2 1.35 0 .62.53 1.02 1.69 1.27l1.22.26C14.24 9.95 15 10.9 15 12c0 1.64-1.22 2.81-3 3.06V18z" /></svg>
                    <span className="rent-strong">{rentLabel}</span>
                </div>

                <div className="info-item">
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11h18v2H3v-2zm2-3h14l-2-3H7l-2 3zm0 8h14v3H5v-3z" /></svg>
                    <span>{beds}</span><span className="muted">Beds</span>
                </div>

                <div className="info-item">
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 11a5 5 0 0110 0v4h2a2 2 0 110 4H5a2 2 0 110-4h2v-4z" /></svg>
                    <span>{baths}</span><span className="muted">Baths</span>
                </div>
            </div>
            {/* NEW: meta line */}
            {(typeof apartment.avgRatingFromReviews === 'number' || apartment.totalReviews || apartment.favoritesCount) && (
                <div className="apartment-meta">
                    {typeof apartment.avgRatingFromReviews === 'number' && apartment.totalReviews > 0 && (
                        <span>★ {apartment.avgRatingFromReviews.toFixed(1)} · {apartment.totalReviews} reviews</span>
                    )}
                    {typeof apartment.favoritesCount === 'number' && (
                        <span style={{ marginLeft: 8 }}>· {apartment.favoritesCount} fav(s)</span>
                    )}
                </div>
            )}
        </div>
    );
}

export default ApartmentCard;
