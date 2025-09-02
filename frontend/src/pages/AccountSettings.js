// frontend/src/pages/AccountSettings.js
import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import Notification from '../components/Notification';
import { updateProfile, changePassword } from '../services/api';
import './AccountSettings.css';

export default function AccountSettings() {
    const { user, login } = useAuth();
    const [activeTab, setActiveTab] = useState('profile');
    const [loading, setLoading] = useState(false);
    const [notification, setNotification] = useState({ visible: false, message: '', type: 'info' });
    const [showEditPopup, setShowEditPopup] = useState(false);
    const [showDelete, setShowDelete] = useState(false);
    const [deletePassword, setDeletePassword] = useState('');
    const [editForm, setEditForm] = useState({
        name: '',
        email: '',
        phone: '',
        bio: '',
        location: ''
    });

    // Profile form state
    const [profileForm, setProfileForm] = useState({
        name: user?.name || '',
        email: user?.email || '',
        phone: user?.phone || '',
        bio: user?.bio || '',
        location: user?.location || ''
    });

    // Security form state
    const [securityForm, setSecurityForm] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });


    const showNotification = (message, type = 'info') => {
        setNotification({ visible: true, message, type });
        setTimeout(() => {
            setNotification(prev => ({ ...prev, visible: false }));
        }, 5000);
    };



    const handlePasswordChange = async (e) => {
        e.preventDefault();

        if (securityForm.newPassword !== securityForm.confirmPassword) {
            showNotification('New passwords do not match!', 'error');
            return;
        }

        if (securityForm.newPassword.length < 8) {
            showNotification('Password must be at least 8 characters long!', 'error');
            return;
        }

        setLoading(true);

        try {
            await changePassword({
                currentPassword: securityForm.currentPassword,
                newPassword: securityForm.newPassword
            });

            setSecurityForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
            showNotification('Password changed successfully!', 'success');
        } catch (error) {
            showNotification(error.response?.data?.message || 'Error changing password. Please try again.', 'error');
        } finally {
            setLoading(false);
        }
    };

    // Preferences tab removed (UI-only previously)

    const openEditPopup = () => {
        setEditForm({
            name: user?.name || '',
            email: user?.email || '',
            phone: user?.phone || '',
            bio: user?.bio || '',
            location: user?.location || ''
        });
        setShowEditPopup(true);
    };

    const handleEditSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const updatedUser = await updateProfile(editForm);

            // Update local state and auth context
            setProfileForm(editForm);
            login({ user: updatedUser.data, token: localStorage.getItem('token') });
            setShowEditPopup(false);
            showNotification('Profile updated successfully!', 'success');
        } catch (error) {
            showNotification(error.response?.data?.message || 'Error updating profile. Please try again.', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteAccount = async (e) => {
        e.preventDefault();
        if (!deletePassword) return;
        setLoading(true);
        try {
            await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:5001/api'}/users/me`, {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${localStorage.getItem('token') || ''}`,
                },
                body: JSON.stringify({ currentPassword: deletePassword }),
            }).then(async (r) => {
                if (!r.ok) {
                    const data = await r.json().catch(() => ({}));
                    throw new Error(data.message || 'Failed to delete account');
                }
            });
            showNotification('Account deleted. Redirecting to home...', 'success');
            localStorage.removeItem('token');
            window.location.href = '/';
        } catch (err) {
            showNotification(err.message || 'Error deleting account', 'error');
        } finally {
            setLoading(false);
            setDeletePassword('');
            setShowDelete(false);
        }
    };

    const renderProfileTab = () => (
        <div className="settings-section">
            <h3>Personal Information</h3>

            <div className="profile-display">
                <div className="profile-info">
                    <div className="info-row">
                        <span className="info-label">Full Name:</span>
                        <span className="info-value">{profileForm.name || 'Not set'}</span>
                    </div>
                    <div className="info-row">
                        <span className="info-label">Email:</span>
                        <span className="info-value">{profileForm.email || 'Not set'}</span>
                    </div>
                    <div className="info-row">
                        <span className="info-label">Phone:</span>
                        <span className="info-value">{profileForm.phone || 'Not set'}</span>
                    </div>
                    <div className="info-row">
                        <span className="info-label">Location:</span>
                        <span className="info-value">{profileForm.location || 'Not set'}</span>
                    </div>
                    <div className="info-row">
                        <span className="info-label">Bio:</span>
                        <span className="info-value">{profileForm.bio || 'No bio added yet'}</span>
                    </div>
                </div>

                <button
                    type="button"
                    className="btn primary edit-profile-btn"
                    onClick={openEditPopup}
                >
                    Edit Profile
                </button>
            </div>
        </div>
    );

    const renderSecurityTab = () => (
        <div className="settings-section">
            <h3>Security Settings</h3>
            <form onSubmit={handlePasswordChange} className="settings-form">
                <div className="form-group">
                    <label htmlFor="currentPassword">Current Password</label>
                    <input
                        type="password"
                        id="currentPassword"
                        value={securityForm.currentPassword}
                        onChange={(e) => setSecurityForm(prev => ({ ...prev, currentPassword: e.target.value }))}
                        placeholder="Enter current password"
                        required
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="newPassword">New Password</label>
                    <input
                        type="password"
                        id="newPassword"
                        value={securityForm.newPassword}
                        onChange={(e) => setSecurityForm(prev => ({ ...prev, newPassword: e.target.value }))}
                        placeholder="Enter new password"
                        required
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="confirmPassword">Confirm New Password</label>
                    <input
                        type="password"
                        id="confirmPassword"
                        value={securityForm.confirmPassword}
                        onChange={(e) => setSecurityForm(prev => ({ ...prev, confirmPassword: e.target.value }))}
                        placeholder="Confirm new password"
                        required
                    />
                </div>

                <button type="submit" className="btn primary" disabled={loading}>
                    {loading ? 'Changing...' : 'Change Password'}
                </button>
            </form>
        </div>
    );

    // Preferences tab removed

    const renderDataTab = () => (
        <div className="settings-section">
            <h3>Data & Privacy</h3>

            <div className="data-actions">
                <div className="data-item">
                    <div className="data-info">
                        <h4>Delete Account</h4>
                        <p>Permanently delete your account and all associated data</p>
                    </div>
                    <button className="btn danger" onClick={() => setShowDelete(true)}>Delete Account</button>
                </div>
            </div>

            <div className="privacy-info">
                <h4>Privacy Policy</h4>
                <p>Learn how we collect, use, and protect your personal information.</p>
                <a href="/privacy" className="link">Read Privacy Policy</a>
            </div>
        </div>
    );

    const tabs = [
        { id: 'profile', label: 'Profile', icon: 'profile' },
        { id: 'security', label: 'Security', icon: 'lock' },
        { id: 'data', label: 'Data & Privacy', icon: 'shield' }
    ];

    return (
        <div className="account-settings-page">
            <Notification
                visible={notification.visible}
                message={notification.message}
                type={notification.type}
                onClose={() => setNotification({ ...notification, visible: false })}
            />

            <div className="container">
                <div className="settings-header">
                    <h1>Account Settings</h1>
                    <p>Manage your account preferences and security settings</p>
                </div>

                <div className="settings-layout">
                    <div className="settings-sidebar">
                        <nav className="settings-nav">
                            {tabs.map(tab => (
                                <button
                                    key={tab.id}
                                    className={`nav-item ${activeTab === tab.id ? 'active' : ''}`}
                                    onClick={() => setActiveTab(tab.id)}
                                >
                                    <span className="nav-icon">
                                        <i className={`icon-${tab.icon}`}></i>
                                    </span>
                                    <span className="nav-label">{tab.label}</span>
                                </button>
                            ))}
                        </nav>
                    </div>

                    <div className="settings-content">
                        {activeTab === 'profile' && renderProfileTab()}
                        {activeTab === 'security' && renderSecurityTab()}
                        {/* Preferences tab removed */}
                        {activeTab === 'data' && renderDataTab()}
                    </div>
                </div>
            </div>

            {/* Profile Edit Popup */}
            {showEditPopup && (
                <div className="modal-overlay profile-edit-overlay">
                    <div className="modal-content profile-edit-modal">
                        <div className="modal-header">
                            <h3>Edit Profile</h3>
                            <button
                                className="close-btn"
                                onClick={() => setShowEditPopup(false)}
                            >
                                ×
                            </button>
                        </div>

                        <form onSubmit={handleEditSubmit} className="settings-form">
                            <div className="form-group">
                                <label htmlFor="edit-name">Full Name</label>
                                <input
                                    type="text"
                                    id="edit-name"
                                    value={editForm.name}
                                    onChange={(e) => setEditForm(prev => ({ ...prev, name: e.target.value }))}
                                    placeholder="Enter your full name"
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="edit-email">Email Address</label>
                                <input
                                    type="email"
                                    id="edit-email"
                                    value={editForm.email}
                                    disabled
                                    className="disabled-input"
                                    placeholder="Email cannot be changed"
                                />
                                <small className="form-help">Email address cannot be changed for security reasons</small>
                            </div>

                            <div className="form-group">
                                <label htmlFor="edit-phone">Phone Number</label>
                                <input
                                    type="tel"
                                    id="edit-phone"
                                    value={editForm.phone}
                                    onChange={(e) => setEditForm(prev => ({ ...prev, phone: e.target.value }))}
                                    placeholder="Enter your phone number"
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="edit-location">Location</label>
                                <input
                                    type="text"
                                    id="edit-location"
                                    value={editForm.location}
                                    onChange={(e) => setEditForm(prev => ({ ...prev, location: e.target.value }))}
                                    placeholder="Enter your city/location"
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="edit-bio">Bio</label>
                                <textarea
                                    id="edit-bio"
                                    value={editForm.bio}
                                    onChange={(e) => setEditForm(prev => ({ ...prev, bio: e.target.value }))}
                                    placeholder="Tell us about yourself..."
                                    rows="4"
                                />
                            </div>

                            <div className="modal-actions">
                                <button
                                    type="button"
                                    className="btn secondary"
                                    onClick={() => setShowEditPopup(false)}
                                >
                                    Cancel
                                </button>
                                <button type="submit" className="btn primary" disabled={loading}>
                                    {loading ? 'Updating...' : 'Update Profile'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Delete Account Modal */}
            {showDelete && (
                <div className="modal-overlay profile-edit-overlay">
                    <div className="modal-content profile-edit-modal">
                        <div className="modal-header">
                            <h3>Confirm Account Deletion</h3>
                            <button className="close-btn" onClick={() => setShowDelete(false)}>×</button>
                        </div>
                        <form onSubmit={handleDeleteAccount} className="settings-form">
                            <div className="form-group">
                                <label htmlFor="delete-current">Enter Current Password</label>
                                <input
                                    type="password"
                                    id="delete-current"
                                    value={deletePassword}
                                    onChange={(e) => setDeletePassword(e.target.value)}
                                    placeholder="Current password"
                                    required
                                />
                            </div>
                            <div className="modal-actions">
                                <button type="button" className="btn secondary" onClick={() => setShowDelete(false)}>Cancel</button>
                                <button type="submit" className="btn danger" disabled={loading}>{loading ? 'Deleting...' : 'Delete Account'}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
