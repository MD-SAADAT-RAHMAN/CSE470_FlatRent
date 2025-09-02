import React from 'react';
import './PrivacyPolicy.css';

export default function PrivacyPolicy() {
    return (
        <div className="privacy-policy-page">
            <div className="container">
                <div className="page-header">
                    <h1>Privacy Policy</h1>
                    <p className="page-subtitle">How we collect, use, and protect your information</p>
                    <p className="last-updated">Last updated: December 2024</p>
                </div>

                <div className="content-section">
                    <div className="section">
                        <h2>1. Information We Collect</h2>

                        <h3>Personal Information</h3>
                        <p>We collect information you provide directly to us, such as when you:</p>
                        <ul>
                            <li>Create an account (name, email, phone number)</li>
                            <li>List a property (property details, contact information)</li>
                            <li>Book viewings or submit rental applications</li>
                            <li>Write reviews or send messages</li>
                            <li>Contact us for support</li>
                        </ul>

                        <h3>Usage Information</h3>
                        <p>We automatically collect certain information about your use of our platform:</p>
                        <ul>
                            <li>Device information (IP address, browser type, operating system)</li>
                            <li>Usage patterns (pages visited, time spent, features used)</li>
                            <li>Cookies and similar tracking technologies</li>
                        </ul>
                    </div>

                    <div className="section">
                        <h2>2. How We Use Your Information</h2>
                        <p>We use the information we collect to:</p>
                        <ul>
                            <li>Provide and maintain our services</li>
                            <li>Process bookings and rental applications</li>
                            <li>Facilitate communication between users</li>
                            <li>Improve our platform and user experience</li>
                            <li>Send important updates and notifications</li>
                            <li>Prevent fraud and ensure platform security</li>
                            <li>Comply with legal obligations</li>
                        </ul>
                    </div>

                    <div className="section">
                        <h2>3. Information Sharing</h2>
                        <p>We may share your information in the following circumstances:</p>

                        <h3>With Other Users</h3>
                        <ul>
                            <li>Property details are visible to potential tenants</li>
                            <li>Contact information is shared when you initiate communication</li>
                            <li>Reviews and ratings are displayed publicly</li>
                        </ul>

                        <h3>With Service Providers</h3>
                        <ul>
                            <li>Third-party services that help us operate our platform</li>
                            <li>Analytics providers to understand usage patterns</li>
                            <li>Payment processors (if applicable)</li>
                        </ul>

                        <h3>Legal Requirements</h3>
                        <ul>
                            <li>When required by law or legal process</li>
                            <li>To protect our rights and prevent fraud</li>
                            <li>In case of emergency or safety concerns</li>
                        </ul>
                    </div>

                    <div className="section">
                        <h2>4. Data Security</h2>
                        <p>We implement appropriate security measures to protect your information:</p>
                        <ul>
                            <li>Encryption of sensitive data in transit and at rest</li>
                            <li>Regular security assessments and updates</li>
                            <li>Access controls and authentication systems</li>
                            <li>Secure data storage and backup procedures</li>
                        </ul>
                        <p>However, no method of transmission over the internet is 100% secure. We cannot guarantee absolute security.</p>
                    </div>

                    <div className="section">
                        <h2>5. Your Rights and Choices</h2>
                        <p>You have the following rights regarding your personal information:</p>

                        <h3>Access and Update</h3>
                        <ul>
                            <li>View and update your account information</li>
                            <li>Modify your property listings</li>
                            <li>Update your communication preferences</li>
                        </ul>

                        <h3>Data Portability</h3>
                        <ul>
                            <li>Request a copy of your data</li>
                            <li>Export your information in a standard format</li>
                        </ul>

                        <h3>Deletion</h3>
                        <ul>
                            <li>Request deletion of your account and data</li>
                            <li>Remove specific information from your profile</li>
                        </ul>

                        <h3>Communication Preferences</h3>
                        <ul>
                            <li>Opt out of marketing communications</li>
                            <li>Control notification settings</li>
                        </ul>
                    </div>

                    <div className="section">
                        <h2>6. Cookies and Tracking</h2>
                        <p>We use cookies and similar technologies to:</p>
                        <ul>
                            <li>Remember your login status</li>
                            <li>Store your preferences</li>
                            <li>Analyze platform usage</li>
                            <li>Improve user experience</li>
                        </ul>
                        <p>You can control cookie settings through your browser, but some features may not work properly if cookies are disabled.</p>
                    </div>

                    <div className="section">
                        <h2>7. Data Retention</h2>
                        <p>We retain your information for as long as necessary to:</p>
                        <ul>
                            <li>Provide our services</li>
                            <li>Comply with legal obligations</li>
                            <li>Resolve disputes</li>
                            <li>Enforce our agreements</li>
                        </ul>
                        <p>When you delete your account, we will remove your personal information, though some data may be retained for legal or business purposes.</p>
                    </div>

                    <div className="section">
                        <h2>8. Children's Privacy</h2>
                        <p>Our platform is not intended for children under 13 years of age. We do not knowingly collect personal information from children under 13. If we become aware that we have collected such information, we will take steps to delete it.</p>
                    </div>

                    <div className="section">
                        <h2>9. International Users</h2>
                        <p>If you are accessing our platform from outside the United States, please note that your information may be transferred to, stored, and processed in the United States where our servers are located.</p>
                    </div>

                    <div className="section">
                        <h2>10. Changes to This Policy</h2>
                        <p>We may update this Privacy Policy from time to time. We will notify you of any changes by:</p>
                        <ul>
                            <li>Posting the new policy on this page</li>
                            <li>Sending you an email notification</li>
                            <li>Displaying a notice on our platform</li>
                        </ul>
                        <p>Your continued use of our platform after any changes constitutes acceptance of the updated policy.</p>
                    </div>

                    <div className="section">
                        <h2>11. Contact Us</h2>
                        <p>If you have any questions about this Privacy Policy or our data practices, please contact us:</p>
                        <div className="contact-info">
                            <p><strong>Email:</strong> privacy@flatrental.com</p>
                            <p><strong>Address:</strong> Flat Rental Platform, Privacy Department</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
