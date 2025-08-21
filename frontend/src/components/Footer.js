import React from "react";
import "./Footer.css";
import { Link } from "react-router-dom";
// If you saved the SVG logo earlier:
import { ReactComponent as Logo } from "../assets/logo.svg";

export default function Footer() {
    return (
        <footer className="site-footer">
            <div className="container footer__top">
                <div className="footer__brand">
                    {Logo ? <Logo className="footer__logo" /> : <span className="brand-fallback">FLATFINDER</span>}
                </div>

                {/* Social icons (simple + brand colors) */}
                <div className="footer__social">
                    <a aria-label="Instagram" href="https://instagram.com" className="social-btn">⌾</a>
                    <a aria-label="Facebook" href="https://facebook.com" className="social-btn">f</a>
                    <a aria-label="Globe" href="/" className="social-btn">◎</a>
                </div>
            </div>

            <div className="container footer__links">
                <Link to="/about">About Project</Link>
                <Link to="/progress">Construction Progress</Link>
                <Link to="/docs">Documentation</Link>
                <Link to="/privacy">Privacy Policy</Link>
                <Link to="/terms">The Terms</Link>
            </div>

            <div className="footer__bottom">
                <div className="container">
                    Copyright © {new Date().getFullYear()} FlatFinder. All Rights Reserved.
                </div>
            </div>
        </footer>
    );
}
