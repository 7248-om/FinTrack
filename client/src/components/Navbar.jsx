import React, { useState } from "react";
import { Link } from "react-router-dom";
// import "../styles/components/navbar.css";

const Navbar = () => {
  const [isCompanyHovered, setIsCompanyHovered] = useState(false);
  const [isPersonalHovered, setIsPersonalHovered] = useState(false);
  const [isBusinessHovered, setIsBusinessHovered] = useState(false);

  return (
    <nav className="bottom-navbar">
      <div className="navbar-container">
        {/* Home Icon */}
        <Link to="/" className="nav-item" aria-label="Home">
          <svg
            className="home-icon"
            width="32"
            height="32"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M3 9.5L12 2L21 9.5V20C21 20.5523 20.5523 21 20 21H4C3.44772 21 3 20.5523 3 20V9.5Z"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M9 21V12H15V21"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </Link>

        {/* Personal Dropdown */}
        <div
          className="nav-item dropdown"
          onMouseEnter={() => setIsPersonalHovered(true)}
          onMouseLeave={() => setIsPersonalHovered(false)}
        >
          <Link to="/transactions" className="business-link">Personal</Link>
          <svg
            className={`dropdown-arrow ${isPersonalHovered ? "rotated" : ""}`}
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M6 9L12 15L18 9"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>

          <div
            className={`dropdown-full ${isPersonalHovered ? "visible" : ""}`}
          >
            <Link to="/transactions" className="dropdown-item">Transactions</Link>
            <a href="#" className="dropdown-item">Settings</a>
            <a href="#" className="dropdown-item">Support</a>
          </div>
        </div>

        {/* Business Dropdown */}
        <div
          className="nav-item dropdown"
          onMouseEnter={() => setIsBusinessHovered(true)}
          onMouseLeave={() => setIsBusinessHovered(false)}
        >
          <span>Business</span>
          <svg
            className={`dropdown-arrow ${isBusinessHovered ? "rotated" : ""}`}
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M6 9L12 15L18 9"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>

          <div
            className={`dropdown-full ${isBusinessHovered ? "visible" : ""}`}
          >
            <Link to="/dashboard" className="dropdown-item">Dashboard</Link>
            <a href="#" className="dropdown-item">Team</a>
            <a href="#" className="dropdown-item">Reports</a>
          </div>
        </div>

        {/* Company Dropdown */}
        <div
          className="nav-item dropdown"
          onMouseEnter={() => setIsCompanyHovered(true)}
          onMouseLeave={() => setIsCompanyHovered(false)}
        >
          <span>Company</span>
          <svg
            className={`dropdown-arrow ${isCompanyHovered ? "rotated" : ""}`}
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M6 9L12 15L18 9"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>

          <div
            className={`dropdown-full ${isCompanyHovered ? "visible" : ""}`}
          >
            <a href="#" className="dropdown-item">About</a>
            <a href="#" className="dropdown-item">Newsroom</a>
            <a href="#" className="dropdown-item">Partnerships</a>
            <a href="#" className="dropdown-item">Media Assets</a>
            <a href="#" className="dropdown-item">Release Notes</a>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
