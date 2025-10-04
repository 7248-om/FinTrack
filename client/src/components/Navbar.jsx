import React, { useState } from 'react'

const Navbar = () => {
  const [isCompanyHovered, setIsCompanyHovered] = useState(false)

  return (
    <nav className="bottom-navbar">
      <div className="navbar-container">
        {/* Home Icon */}
        <div className="nav-item">
          <svg className="home-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M3 9.5L12 2L21 9.5V20C21 20.5523 20.5523 21 20 21H4C3.44772 21 3 20.5523 3 20V9.5Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M9 21V12H15V21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>

        {/* Personal */}
        <div className="nav-item">
          <span>Personal</span>
          <svg className="dropdown-arrow" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M6 9L12 15L18 9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>

        {/* Business */}
        <div className="nav-item">
          <span>Business</span>
          <svg className="external-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M7 17L17 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M7 7H17V17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>

        {/* Company with Dropdown */}
        <div 
          className="nav-item company-item"
          onMouseEnter={() => setIsCompanyHovered(true)}
          onMouseLeave={() => setIsCompanyHovered(false)}
        >
          <span>Company</span>
          <svg className={`dropdown-arrow ${isCompanyHovered ? 'rotated' : ''}`} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M6 9L12 15L18 9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        {/* ---> Add a up arrow on hover <--- */}
          {/* Dropdown Menu */}
          <div className={`company-dropdown ${isCompanyHovered ? 'visible' : ''}`}>
            <a href="#" className="dropdown-item">About</a>
            <a href="#" className="dropdown-item">Newsroom</a>
            <a href="#" className="dropdown-item">Partnerships</a>
            <a href="#" className="dropdown-item">Media Assets</a>
            <a href="#" className="dropdown-item">Release Notes</a>
          </div>
        </div>
      </div>
    </nav>
  )
}

export default Navbar