import React from 'react';
import './Documentation.css';

export default function Documentation() {
    return (
        <div className="documentation-page">
            <div className="container">
                <div className="page-header">
                    <h1>Documentation</h1>
                    <p className="page-subtitle">Complete guide to using Flat Rental platform</p>
                </div>

                <div className="content-section">
                    <div className="toc">
                        <h2>Table of Contents</h2>
                        <ul>
                            <li><a href="#getting-started">Getting Started</a></li>
                            <li><a href="#user-roles">User Roles</a></li>
                            <li><a href="#apartment-management">Apartment Management</a></li>
                            <li><a href="#booking-system">Booking System</a></li>
                            <li><a href="#messaging">Messaging System</a></li>
                            <li><a href="#reviews">Reviews & Ratings</a></li>
                            <li><a href="#admin-features">Admin Features</a></li>
                            <li><a href="#troubleshooting">Troubleshooting</a></li>
                        </ul>
                    </div>

                    <div className="section" id="getting-started">
                        <h2>Getting Started</h2>
                        <h3>Registration</h3>
                        <p>To use Flat Rental, you need to create an account:</p>
                        <ol>
                            <li>Click the "Register" button on the homepage</li>
                            <li>Fill in your personal information</li>
                            <li>Choose your role: Buyer, Seller, or Admin</li>
                            <li>Verify your email address</li>
                            <li>Complete your profile</li>
                        </ol>

                        <h3>Login</h3>
                        <p>After registration, you can log in using your email and password. The system will remember your session for convenience.</p>
                    </div>

                    <div className="section" id="user-roles">
                        <h2>User Roles</h2>

                        <div className="role-card">
                            <h3>Buyer</h3>
                            <p>Buyers can:</p>
                            <ul>
                                <li>Browse and search apartments</li>
                                <li>Save favorite apartments</li>
                                <li>Book viewing appointments</li>
                                <li>Submit rental applications</li>
                                <li>Write reviews and ratings</li>
                                <li>Message property owners</li>
                            </ul>
                        </div>

                        <div className="role-card">
                            <h3>Seller</h3>
                            <p>Sellers can:</p>
                            <ul>
                                <li>List their properties</li>
                                <li>Manage apartment details</li>
                                <li>Handle viewing requests</li>
                                <li>Review rental applications</li>
                                <li>Communicate with potential tenants</li>
                                <li>Track booking statistics</li>
                            </ul>
                        </div>

                        <div className="role-card">
                            <h3>Admin</h3>
                            <p>Admins can:</p>
                            <ul>
                                <li>Approve or reject apartment listings</li>
                                <li>Manage user accounts</li>
                                <li>Moderate reviews and content</li>
                                <li>Access system analytics</li>
                                <li>Handle user support requests</li>
                            </ul>
                        </div>
                    </div>

                    <div className="section" id="apartment-management">
                        <h2>Apartment Management</h2>

                        <h3>For Sellers: Adding Apartments</h3>
                        <ol>
                            <li>Go to your Seller Dashboard</li>
                            <li>Click "Add New Apartment"</li>
                            <li>Fill in all required details:
                                <ul>
                                    <li>Title and description</li>
                                    <li>Location and address</li>
                                    <li>Rent amount and deposit</li>
                                    <li>Number of beds, baths, and size</li>
                                    <li>Upload property images</li>
                                    <li>Set availability (rental units and viewing slots)</li>
                                </ul>
                            </li>
                            <li>Submit for admin approval</li>
                        </ol>

                        <h3>Managing Listings</h3>
                        <p>Once approved, you can:</p>
                        <ul>
                            <li>Edit apartment details</li>
                            <li>Update availability</li>
                            <li>Toggle featured status</li>
                            <li>View booking statistics</li>
                        </ul>
                    </div>

                    <div className="section" id="booking-system">
                        <h2>Booking System</h2>

                        <h3>Viewing Appointments</h3>
                        <p>To book a viewing:</p>
                        <ol>
                            <li>Find an apartment you're interested in</li>
                            <li>Click "Book Viewing"</li>
                            <li>Select your preferred date and time</li>
                            <li>Add any special requests</li>
                            <li>Submit your request</li>
                        </ol>

                        <h3>Rental Applications</h3>
                        <p>To apply for rental:</p>
                        <ol>
                            <li>Choose the apartment you want to rent</li>
                            <li>Click "Apply for Rental"</li>
                            <li>Fill in your details:
                                <ul>
                                    <li>Preferred move-in date</li>
                                    <li>Lease duration</li>
                                    <li>Unit number (if specified)</li>
                                    <li>Deposit and rent amounts</li>
                                </ul>
                            </li>
                            <li>Submit your application</li>
                        </ol>

                        <h3>Managing Bookings</h3>
                        <p>As a seller, you can:</p>
                        <ul>
                            <li>View incoming requests</li>
                            <li>Approve or decline bookings</li>
                            <li>Track booking status</li>
                            <li>Manage your calendar</li>
                        </ul>
                    </div>

                    <div className="section" id="messaging">
                        <h2>Messaging System</h2>
                        <p>The messaging system allows direct communication between users:</p>

                        <h3>Starting a Conversation</h3>
                        <ul>
                            <li>Click "Message" on any apartment listing</li>
                            <li>Or start a conversation from your dashboard</li>
                        </ul>

                        <h3>Managing Messages</h3>
                        <ul>
                            <li>View all your conversations in the Messages page</li>
                            <li>Send and receive real-time messages</li>
                            <li>Delete conversations (removes them from your view only)</li>
                        </ul>
                    </div>

                    <div className="section" id="reviews">
                        <h2>Reviews & Ratings</h2>

                        <h3>Writing Reviews</h3>
                        <p>To write a review:</p>
                        <ol>
                            <li>Go to the apartment details page</li>
                            <li>Scroll to the reviews section</li>
                            <li>Click "Write a Review"</li>
                            <li>Rate the apartment (1-5 stars)</li>
                            <li>Write your detailed review</li>
                            <li>Submit your review</li>
                        </ol>

                        <h3>Review Guidelines</h3>
                        <ul>
                            <li>Be honest and constructive</li>
                            <li>Focus on your actual experience</li>
                            <li>Avoid personal attacks or inappropriate content</li>
                            <li>Reviews are moderated by admin</li>
                        </ul>
                    </div>

                    <div className="section" id="admin-features">
                        <h2>Admin Features</h2>
                        <p>Admin users have access to additional features:</p>

                        <h3>Apartment Approval</h3>
                        <ul>
                            <li>Review submitted apartment listings</li>
                            <li>Approve or reject listings</li>
                            <li>Request changes from sellers</li>
                        </ul>

                        <h3>User Management</h3>
                        <ul>
                            <li>View all registered users</li>
                            <li>Manage user roles and permissions</li>
                            <li>Handle user support requests</li>
                        </ul>

                        <h3>Content Moderation</h3>
                        <ul>
                            <li>Review and moderate user reviews</li>
                            <li>Remove inappropriate content</li>
                            <li>Handle user reports</li>
                        </ul>
                    </div>

                    <div className="section" id="troubleshooting">
                        <h2>Troubleshooting</h2>

                        <h3>Common Issues</h3>

                        <div className="faq-item">
                            <h4>I can't see my apartment listing</h4>
                            <p>Your listing might be pending admin approval. Check your seller dashboard for the status.</p>
                        </div>

                        <div className="faq-item">
                            <h4>Booking requests not showing up</h4>
                            <p>Make sure you're logged in and check your seller dashboard. Refresh the page if needed.</p>
                        </div>

                        <div className="faq-item">
                            <h4>Can't send messages</h4>
                            <p>Ensure you're logged in and the recipient is active. Try refreshing the page.</p>
                        </div>

                        <div className="faq-item">
                            <h4>Reviews not appearing</h4>
                            <p>Reviews are moderated by admin and may take time to appear. Check back later.</p>
                        </div>

                        <h3>Getting Help</h3>
                        <p>If you need additional support:</p>
                        <ul>
                            <li>Use the messaging system to contact admin</li>
                            <li>Check the FAQ section</li>
                            <li>Review this documentation</li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
}
