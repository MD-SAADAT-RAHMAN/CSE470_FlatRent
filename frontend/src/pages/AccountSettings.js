// frontend/src/pages/AccountSettings.js
import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import Notification from '../components/Notification';
import './AccountSettings.css';

export default function AccountSettings() {
    const { user, token } = useAuth();
    const [activeTab, setActiveTab] = useState('profile');
    const [loading, setLoading] = useState(false);
    const [notification, setNotification] = useState({ visible: false, message: '', type: 'info' });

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

    // Preferences state
    const [preferences, setPreferences] = useState({
        emailNotifications: true,
        smsNotifications: false,
        marketingEmails: false,
        profileVisibility: 'public'
    });

    const showNotification = (message, type = 'info') => {
        setNotification({ visible: true, message, type });
        setTimeout(() => {
            setNotification(prev => ({ ...prev, visible: false }));
        }, 5000);
    };

    const handleProfileUpdate = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            // TODO: Implement API call to update profile
            // await api.put('/users/profile', profileForm);

            showNotification('Profile updated successfully!', 'success');
        } catch (error) {
            showNotification('Error updating profile. Please try again.', 'error');
        } finally {
            setLoading(false);
        }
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
            // TODO: Implement API call to change password
            // await api.put('/users/password', securityForm);

            setSecurityForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
            showNotification('Password changed successfully!', 'success');
        } catch (error) {
            showNotification('Error changing password. Please try again.', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handlePreferenceChange = (key, value) => {
        setPreferences(prev => ({ ...prev, [key]: value }));
        showNotification('Preference updated!', 'success');
    };

    const renderProfileTab = () => (
        <div className="settings-section">
            <h3>Personal Information</h3>
            <form onSubmit={handleProfileUpdate} className="settings-form">
                <div className="form-group">
                    <label htmlFor="name">Full Name</label>
                    <input
                        type="text"
                        id="name"
                        value={profileForm.name}
                        onChange={(e) => setProfileForm(prev => ({ ...prev, name: e.target.value }))}
                        placeholder="Enter your full name"
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="email">Email Address</label>
                    <input
                        type="email"
                        id="email"
                        value={profileForm.email}
                        onChange={(e) => setProfileForm(prev => ({ ...prev, email: e.target.value }))}
                        placeholder="Enter your email"
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="phone">Phone Number</label>
                    <input
                        type="tel"
                        id="phone"
                        value={profileForm.phone}
                        onChange={(e) => setProfileForm(prev => ({ ...prev, phone: e.target.value }))}
                        placeholder="Enter your phone number"
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="location">Location</label>
                    <input
                        type="text"
                        id="location"
                        value={profileForm.location}
                        onChange={(e) => setProfileForm(prev => ({ ...prev, location: e.target.value }))}
                        placeholder="Enter your city/location"
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="bio">Bio</label>
                    <textarea
                        id="bio"
                        value={profileForm.bio}
                        onChange={(e) => setProfileForm(prev => ({ ...prev, bio: e.target.value }))}
                        placeholder="Tell us about yourself..."
                        rows="4"
                    />
                </div>

                <button type="submit" className="btn primary" disabled={loading}>
                    {loading ? 'Updating...' : 'Update Profile'}
                </button>
            </form>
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

            <div className="security-options">
                <h4>Additional Security</h4>
                <div className="security-item">
                    <div className="security-info">
                        <h5>Two-Factor Authentication</h5>
                        <p>Add an extra layer of security to your account</p>
                    </div>
                    <button className="btn secondary">Enable 2FA</button>
                </div>

                <div className="security-item">
                    <div className="security-info">
                        <h5>Login History</h5>
                        <p>View recent login attempts and locations</p>
                    </div>
                    <button className="btn secondary">View History</button>
                </div>
            </div>
        </div>
    );

    const renderPreferencesTab = () => (
        <div className="settings-section">
            <h3>Preferences & Notifications</h3>

            <div className="preferences-group">
                <h4>Email Notifications</h4>
                <div className="preference-item">
                    <div className="preference-info">
                        <h5>Account Updates</h5>
                        <p>Receive emails about important account changes</p>
                    </div>
                    <label className="toggle">
                        <input
                            type="checkbox"
                            checked={preferences.emailNotifications}
                            onChange={(e) => handlePreferenceChange('emailNotifications', e.target.checked)}
                        />
                        <span className="slider"></span>
                    </label>
                </div>

                <div className="preference-item">
                    <div className="preference-info">
                        <h5>Marketing Emails</h5>
                        <p>Receive promotional offers and updates</p>
                    </div>
                    <label className="toggle">
                        <input
                            type="checkbox"
                            checked={preferences.marketingEmails}
                            onChange={(e) => handlePreferenceChange('marketingEmails', e.target.checked)}
                        />
                        <span className="slider"></span>
                    </label>
                </div>
            </div>

            <div className="preferences-group">
                <h4>Profile Visibility</h4>
                <div className="form-group">
                    <label htmlFor="profileVisibility">Who can see your profile</label>
                    <select
                        id="profileVisibility"
                        value={preferences.profileVisibility}
                        onChange={(e) => handlePreferenceChange('profileVisibility', e.target.value)}
                    >
                        <option value="public">Public - Everyone can see</option>
                        <option value="friends">Friends only</option>
                        <option value="private">Private - Only you can see</option>
                    </select>
                </div>
            </div>

            {user?.role === 'seller' && (
                <div className="preferences-group">
                    <h4>Seller Preferences</h4>
                    <div className="preference-item">
                        <div className="preference-info">
                            <h5>Auto-Reply to Messages</h5>
                            <p>Automatically respond to new messages</p>
                        </div>
                        <label className="toggle">
                            <input type="checkbox" />
                            <span className="slider"></span>
                        </label>
                    </div>

                    <div className="preference-item">
                        <div className="preference-info">
                            <h5>Business Hours</h5>
                            <p>Set your availability for viewings</p>
                        </div>
                        <button className="btn secondary">Configure Hours</button>
                    </div>
                </div>
            )}

            {user?.role === 'admin' && (
                <div className="preferences-group">
                    <h4>Admin Preferences</h4>
                    <div className="preference-item">
                        <div className="preference-info">
                            <h5>Moderation Alerts</h5>
                            <p>Get notified about flagged content</p>
                        </div>
                        <label className="toggle">
                            <input type="checkbox" defaultChecked />
                            <span className="slider"></span>
                        </label>
                    </div>

                    <div className="preference-item">
                        <div className="preference-info">
                            <h5>System Reports</h5>
                            <p>Receive daily system health reports</p>
                        </div>
                        <label className="toggle">
                            <input type="checkbox" />
                            <span className="slider"></span>
                        </label>
                    </div>
                </div>
            )}
        </div>
    );

    const renderDataTab = () => (
        <div className="settings-section">
            <h3>Data & Privacy</h3>

            <div className="data-actions">
                <div className="data-item">
                    <div className="data-info">
                        <h4>Download Your Data</h4>
                        <p>Get a copy of all your data in a portable format</p>
                    </div>
                    <button className="btn secondary">Download Data</button>
                </div>

                <div className="data-item">
                    <div className="data-info">
                        <h4>Delete Account</h4>
                        <p>Permanently delete your account and all associated data</p>
                    </div>
                    <button className="btn danger">Delete Account</button>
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
        { id: 'profile', label: 'Profile', icon: '👤' },
        { id: 'security', label: 'Security', icon: '🔒' },
        { id: 'preferences', label: 'Preferences', icon: '⚙️' },
        { id: 'data', label: 'Data & Privacy', icon: '📊' }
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
                                    <span className="nav-icon">{tab.icon}</span>
                                    <span className="nav-label">{tab.label}</span>
                                </button>
                            ))}
                        </nav>
                    </div>

                    <div className="settings-content">
                        {activeTab === 'profile' && renderProfileTab()}
                        {activeTab === 'security' && renderSecurityTab()}
                        {activeTab === 'preferences' && renderPreferencesTab()}
                        {activeTab === 'data' && renderDataTab()}
                    </div>
                </div>
            </div>
        </div>
    );
}
