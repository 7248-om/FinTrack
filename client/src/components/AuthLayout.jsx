import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { JetonLogo } from './constants/constants'; // Ensure this path is correct
import { ChevronDown, MessageSquare } from 'lucide-react';
import '../styles/components/AuthLayout.css';
import covervideo from "../assets/covervideo.mp4";
const AuthLayout = () => {
  const location = useLocation();
  // isSignup variable is preserved in case logic is needed later, 
  // though currently only used for logic not visible in this snippet.
  const isSignup = location.pathname === '/signup';

  return (
    <div className="auth-layout-container">
      {/* Left Side: Form */}
      <div className="left-section">
        <header className="auth-header">
          <JetonLogo />
          
          <button className="lang-btn">
            <span className="flag-icon">🇬🇧</span>
            <ChevronDown size={16} className="chevron-icon" />
          </button>
        </header>

        <main className="auth-main">
          <Outlet />
        </main>

        <footer className="auth-footer">
          <div className="footer-links">
            <a href="#" className="footer-link">Privacy Policy</a>
            <span className="footer-dot">•</span>
            <a href="#" className="footer-link">Cookies Policy</a>
            <span className="footer-dot">•</span>
            <a href="#" className="footer-link">Terms & Conditions</a>
            <span className="footer-dot">•</span>
            <a href="#" className="footer-link">Support</a>
          </div>
          <p>© 2025 Jeton</p>
        </footer>
      </div>

      {/* Right Side: Media Content */}
      <div className="right-section">
        <div className="media-card">
          {/* Background Video */}
          <video 
            autoPlay 
            loop 
            muted 
            playsInline
            className="bg-video"
          >
            <source src={covervideo} type="video/mp4" />
          </video>
          
          {/* Overlay Content */}
          <div className="media-content">
            <div className="hero-text-container">
              <h1 className="hero-title">
                One wallet for all needs
              </h1>
              <p className="hero-subtitle">
                Single account for all your payments.
              </p>
            </div>

            <div className="partners-container">
              <p className="partners-label">Official Partner of</p>
              <div className="partners-list">
                <div className="partner-badge">
                  <img src="https://upload.wikimedia.org/wikipedia/en/c/c2/West_Ham_United_FC_logo.svg" className="partner-logo" alt="West Ham" />
                  <span className="partner-name">West Ham United F.C.</span>
                </div>
                <div className="partner-badge">
                  <img src="https://upload.wikimedia.org/wikipedia/commons/b/ba/Legia_Warszawa.svg" className="partner-logo" alt="Legia" />
                  <span className="partner-name">Legia Warsaw</span>
                </div>
              </div>
            </div>
          </div>

          {/* Decorative Gradient Overlay */}
          <div className="gradient-overlay" />
        </div>
      </div>
    </div>
  );
};
export default AuthLayout;