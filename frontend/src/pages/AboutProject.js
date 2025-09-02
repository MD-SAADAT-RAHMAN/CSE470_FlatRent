import React from 'react';
import './AboutProject.css';

export default function AboutProject() {
    return (
        <div className="about-project-page">
            <div className="container">
                <div className="page-header">
                    <h1>About Flat Rental Project</h1>
                    <p className="page-subtitle">Connecting tenants with their perfect home</p>
                </div>

                <div className="content-section">
                    <div className="section">
                        <h2>Our Mission</h2>
                        <p>
                            Flat Rental is a comprehensive apartment rental platform designed to simplify the process
                            of finding and renting apartments. We connect property owners with potential tenants,
                            providing a seamless experience for both parties.
                        </p>
                    </div>

                    <div className="section">
                        <h2>What We Offer</h2>
                        <div className="features-grid">
                            <div className="feature-card">
                                <div className="feature-icon">🏠</div>
                                <h3>Property Listings</h3>
                                <p>Browse through a wide selection of apartments with detailed information, photos, and virtual tours.</p>
                            </div>
                            <div className="feature-card">
                                <div className="feature-icon">⭐</div>
                                <h3>Reviews & Ratings</h3>
                                <p>Read authentic reviews from previous tenants and rate your experience to help others.</p>
                            </div>
                            <div className="feature-card">
                                <div className="feature-icon">📅</div>
                                <h3>Booking System</h3>
                                <p>Schedule apartment viewings and submit rental applications directly through our platform.</p>
                            </div>
                            <div className="feature-card">
                                <div className="feature-icon">💬</div>
                                <h3>Direct Messaging</h3>
                                <p>Communicate directly with property owners and tenants through our built-in messaging system.</p>
                            </div>
                        </div>
                    </div>

                    <div className="section">
                        <h2>For Property Owners</h2>
                        <p>
                            List your properties easily and manage bookings, viewings, and tenant communications
                            all in one place. Our platform helps you reach more potential tenants and streamline
                            your rental process.
                        </p>
                    </div>

                    <div className="section">
                        <h2>For Tenants</h2>
                        <p>
                            Find your perfect home with our advanced search and filtering options. Save your
                            favorite listings, read reviews, and book viewings at your convenience. Our platform
                            makes apartment hunting stress-free and efficient.
                        </p>
                    </div>

                    <div className="section">
                        <h2>Technology Stack</h2>
                        <div className="tech-stack">
                            <div className="tech-item">
                                <strong>Frontend:</strong> React.js with modern CSS
                            </div>
                            <div className="tech-item">
                                <strong>Backend:</strong> Node.js with Express.js
                            </div>
                            <div className="tech-item">
                                <strong>Database:</strong> MongoDB with Mongoose
                            </div>
                            <div className="tech-item">
                                <strong>Authentication:</strong> JWT-based security
                            </div>
                        </div>
                    </div>

                    <div className="section">
                        <h2>Contact Us</h2>
                        <p>
                            Have questions or need support? We're here to help! Reach out to us through our
                            messaging system or contact our support team.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
