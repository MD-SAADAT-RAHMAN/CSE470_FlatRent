import React from 'react';
import './ConstructionProgress.css';

export default function ConstructionProgress() {
    return (
        <div className="construction-progress-page">
            <div className="container">
                <div className="page-header">
                    <h1>Construction Progress</h1>
                    <p className="page-subtitle">Track the development of our platform</p>
                </div>

                <div className="content-section">
                    <div className="progress-timeline">
                        <div className="timeline-item completed">
                            <div className="timeline-marker">
                                <span className="marker-icon">✓</span>
                            </div>
                            <div className="timeline-content">
                                <h3>Phase 1: Core Platform (Completed)</h3>
                                <p className="timeline-date">Q1 2024</p>
                                <ul>
                                    <li>User authentication and registration system</li>
                                    <li>Basic apartment listing functionality</li>
                                    <li>Search and filter capabilities</li>
                                    <li>User dashboard for buyers and sellers</li>
                                </ul>
                            </div>
                        </div>

                        <div className="timeline-item completed">
                            <div className="timeline-marker">
                                <span className="marker-icon">✓</span>
                            </div>
                            <div className="timeline-content">
                                <h3>Phase 2: Booking System (Completed)</h3>
                                <p className="timeline-date">Q2 2024</p>
                                <ul>
                                    <li>Viewing appointment scheduling</li>
                                    <li>Rental application system</li>
                                    <li>Booking management for sellers</li>
                                    <li>Status tracking and notifications</li>
                                </ul>
                            </div>
                        </div>

                        <div className="timeline-item completed">
                            <div className="timeline-marker">
                                <span className="marker-icon">✓</span>
                            </div>
                            <div className="timeline-content">
                                <h3>Phase 3: Reviews & Messaging (Completed)</h3>
                                <p className="timeline-date">Q3 2024</p>
                                <ul>
                                    <li>Review and rating system</li>
                                    <li>Direct messaging between users</li>
                                    <li>Favorite apartments functionality</li>
                                    <li>Admin dashboard and moderation</li>
                                </ul>
                            </div>
                        </div>

                        <div className="timeline-item in-progress">
                            <div className="timeline-marker">
                                <span className="marker-icon">⚡</span>
                            </div>
                            <div className="timeline-content">
                                <h3>Phase 4: Enhanced Features (In Progress)</h3>
                                <p className="timeline-date">Q4 2024</p>
                                <ul>
                                    <li>Advanced sorting and filtering</li>
                                    <li>Improved UI/UX design</li>
                                    <li>Mobile responsiveness optimization</li>
                                    <li>Performance improvements</li>
                                </ul>
                            </div>
                        </div>

                        <div className="timeline-item planned">
                            <div className="timeline-marker">
                                <span className="marker-icon">⏳</span>
                            </div>
                            <div className="timeline-content">
                                <h3>Phase 5: Future Enhancements (Planned)</h3>
                                <p className="timeline-date">Q1 2025</p>
                                <ul>
                                    <li>Payment integration</li>
                                    <li>Document management system</li>
                                    <li>Advanced analytics dashboard</li>
                                    <li>API for third-party integrations</li>
                                </ul>
                            </div>
                        </div>
                    </div>

                    <div className="section">
                        <h2>Current Status</h2>
                        <div className="status-cards">
                            <div className="status-card">
                                <div className="status-icon completed">✓</div>
                                <h3>Core Features</h3>
                                <p>100% Complete</p>
                            </div>
                            <div className="status-card">
                                <div className="status-icon in-progress">⚡</div>
                                <h3>UI/UX Improvements</h3>
                                <p>75% Complete</p>
                            </div>
                            <div className="status-card">
                                <div className="status-icon planned">⏳</div>
                                <h3>Advanced Features</h3>
                                <p>25% Complete</p>
                            </div>
                        </div>
                    </div>

                    <div className="section">
                        <h2>Recent Updates</h2>
                        <div className="updates-list">
                            <div className="update-item">
                                <div className="update-date">December 2024</div>
                                <div className="update-content">
                                    <h4>Enhanced Filtering & Sorting</h4>
                                    <p>Added advanced sorting options for rent, size, and ratings. Improved filter bar with better mobile responsiveness.</p>
                                </div>
                            </div>
                            <div className="update-item">
                                <div className="update-date">November 2024</div>
                                <div className="update-content">
                                    <h4>UI/UX Improvements</h4>
                                    <p>Centered loading spinners, improved modal designs, and better notification system.</p>
                                </div>
                            </div>
                            <div className="update-item">
                                <div className="update-date">October 2024</div>
                                <div className="update-content">
                                    <h4>Booking System Enhancements</h4>
                                    <p>Fixed booking cancellation issues and improved status management for better user experience.</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
