import React from 'react';
import './Terms.css';

export default function Terms() {
    return (
        <div className="terms-page">
            <div className="container">
                <div className="page-header">
                    <h1>Terms of Service</h1>
                    <p className="page-subtitle">Terms and conditions for using Flat Rental platform</p>
                    <p className="last-updated">Last updated: December 2024</p>
                </div>

                <div className="content-section">
                    <div className="section">
                        <h2>1. Acceptance of Terms</h2>
                        <p>
                            By accessing and using the Flat Rental platform, you accept and agree to be bound by the terms
                            and provision of this agreement. If you do not agree to abide by the above, please do not use this service.
                        </p>
                    </div>

                    <div className="section">
                        <h2>2. Description of Service</h2>
                        <p>
                            Flat Rental is an online platform that connects property owners with potential tenants.
                            We provide a marketplace for apartment listings, booking management, and communication tools.
                            We do not own the properties listed on our platform.
                        </p>
                    </div>

                    <div className="section">
                        <h2>3. User Accounts</h2>

                        <h3>Account Creation</h3>
                        <ul>
                            <li>You must provide accurate and complete information when creating an account</li>
                            <li>You are responsible for maintaining the security of your account</li>
                            <li>You must notify us immediately of any unauthorized use of your account</li>
                            <li>You must be at least 18 years old to create an account</li>
                        </ul>

                        <h3>Account Responsibilities</h3>
                        <ul>
                            <li>Keep your login credentials confidential</li>
                            <li>Update your information when it changes</li>
                            <li>Use only one account per person</li>
                            <li>Comply with all applicable laws and regulations</li>
                        </ul>
                    </div>

                    <div className="section">
                        <h2>4. User Roles and Responsibilities</h2>

                        <h3>Property Owners (Sellers)</h3>
                        <ul>
                            <li>Must own or have legal authority to list the property</li>
                            <li>Provide accurate and complete property information</li>
                            <li>Respond to inquiries and booking requests promptly</li>
                            <li>Maintain property in the condition described</li>
                            <li>Comply with all local housing laws and regulations</li>
                        </ul>

                        <h3>Tenants (Buyers)</h3>
                        <ul>
                            <li>Provide accurate personal and financial information</li>
                            <li>Show up for scheduled viewings or cancel in advance</li>
                            <li>Respect property during viewings</li>
                            <li>Follow through on rental agreements</li>
                            <li>Pay rent and deposits as agreed</li>
                        </ul>
                    </div>

                    <div className="section">
                        <h2>5. Property Listings</h2>

                        <h3>Listing Requirements</h3>
                        <ul>
                            <li>All listings must be accurate and truthful</li>
                            <li>Photos must represent the actual property</li>
                            <li>Pricing must be current and accurate</li>
                            <li>Availability must be kept up to date</li>
                        </ul>

                        <h3>Prohibited Content</h3>
                        <ul>
                            <li>False or misleading information</li>
                            <li>Discriminatory language or practices</li>
                            <li>Illegal or prohibited activities</li>
                            <li>Spam or irrelevant content</li>
                        </ul>
                    </div>

                    <div className="section">
                        <h2>6. Booking and Rental Process</h2>

                        <h3>Viewing Appointments</h3>
                        <ul>
                            <li>Viewings are subject to availability</li>
                            <li>Both parties must respect scheduled times</li>
                            <li>Cancellations should be made with reasonable notice</li>
                            <li>No-shows may result in account restrictions</li>
                        </ul>

                        <h3>Rental Applications</h3>
                        <ul>
                            <li>Applications are subject to approval by property owners</li>
                            <li>Property owners may require additional documentation</li>
                            <li>Approval is at the sole discretion of the property owner</li>
                            <li>We do not guarantee approval of any application</li>
                        </ul>
                    </div>

                    <div className="section">
                        <h2>7. Payment and Fees</h2>
                        <p>
                            Currently, our platform is free to use. However, we reserve the right to introduce fees
                            for certain services in the future. Any fee changes will be communicated to users in advance.
                        </p>
                        <p>
                            All financial transactions between users (rent, deposits, etc.) are the responsibility
                            of the parties involved. We are not responsible for payment disputes or financial transactions.
                        </p>
                    </div>

                    <div className="section">
                        <h2>8. Prohibited Activities</h2>
                        <p>You agree not to:</p>
                        <ul>
                            <li>Use the platform for any illegal or unauthorized purpose</li>
                            <li>Violate any laws or regulations</li>
                            <li>Infringe on the rights of others</li>
                            <li>Transmit viruses or malicious code</li>
                            <li>Attempt to gain unauthorized access to our systems</li>
                            <li>Interfere with the proper functioning of the platform</li>
                            <li>Create fake accounts or impersonate others</li>
                            <li>Engage in discriminatory practices</li>
                        </ul>
                    </div>

                    <div className="section">
                        <h2>9. Content and Intellectual Property</h2>

                        <h3>User Content</h3>
                        <ul>
                            <li>You retain ownership of content you post</li>
                            <li>You grant us a license to use your content on our platform</li>
                            <li>You are responsible for ensuring you have rights to post content</li>
                            <li>We may remove content that violates these terms</li>
                        </ul>

                        <h3>Platform Content</h3>
                        <ul>
                            <li>Our platform and its content are protected by intellectual property laws</li>
                            <li>You may not copy, modify, or distribute our content without permission</li>
                            <li>Our trademarks and logos are our property</li>
                        </ul>
                    </div>

                    <div className="section">
                        <h2>10. Privacy and Data Protection</h2>
                        <p>
                            Your privacy is important to us. Please review our Privacy Policy to understand
                            how we collect, use, and protect your information.
                        </p>
                    </div>

                    <div className="section">
                        <h2>11. Disclaimers and Limitations</h2>

                        <h3>Service Availability</h3>
                        <ul>
                            <li>We provide the service "as is" without warranties</li>
                            <li>We do not guarantee uninterrupted service</li>
                            <li>We may modify or discontinue features at any time</li>
                        </ul>

                        <h3>Liability Limitations</h3>
                        <ul>
                            <li>We are not responsible for user interactions or transactions</li>
                            <li>We do not guarantee the accuracy of property listings</li>
                            <li>We are not liable for damages arising from platform use</li>
                            <li>Our liability is limited to the maximum extent permitted by law</li>
                        </ul>
                    </div>

                    <div className="section">
                        <h2>12. Termination</h2>
                        <p>We may terminate or suspend your account if you:</p>
                        <ul>
                            <li>Violate these terms of service</li>
                            <li>Engage in fraudulent or illegal activities</li>
                            <li>Fail to pay required fees (if applicable)</li>
                            <li>Create multiple accounts</li>
                        </ul>
                        <p>
                            You may terminate your account at any time by contacting us.
                            Upon termination, your right to use the platform ceases immediately.
                        </p>
                    </div>

                    <div className="section">
                        <h2>13. Dispute Resolution</h2>
                        <p>
                            Any disputes arising from the use of our platform should be resolved through
                            direct communication between the parties involved. We are not responsible for
                            resolving disputes between users.
                        </p>
                        <p>
                            For disputes involving our platform, we encourage users to contact us first
                            to attempt resolution before pursuing legal action.
                        </p>
                    </div>

                    <div className="section">
                        <h2>14. Changes to Terms</h2>
                        <p>
                            We reserve the right to modify these terms at any time. We will notify users
                            of significant changes through email or platform notifications. Continued use
                            of the platform after changes constitutes acceptance of the new terms.
                        </p>
                    </div>

                    <div className="section">
                        <h2>15. Contact Information</h2>
                        <p>If you have questions about these terms, please contact us:</p>
                        <div className="contact-info">
                            <p><strong>Email:</strong> legal@flatrental.com</p>
                            <p><strong>Address:</strong> Flat Rental Platform, Legal Department</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
