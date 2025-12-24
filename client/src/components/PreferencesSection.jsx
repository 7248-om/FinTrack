import React from 'react';

const PreferencesSection = ({ user, onUpdate, isDarkMode, setIsDarkMode }) => {
  const currencies = [
    { code: 'USD', label: 'USD ($)', symbol: '$' },
    { code: 'EUR', label: 'EUR (€)', symbol: '€' },
    { code: 'INR', label: 'INR (₹)', symbol: '₹' },
    { code: 'GBP', label: 'GBP (£)', symbol: '£' },
  ];

  return (
    <section id="preferences" className="section-container animate-fade-up">
      <div className="section-header">
        <span className="section-number">02</span>
        <h2 className="section-title">System Preferences</h2>
      </div>
      
      <div className="section-description">
        <p className="description-text">
          Configure how the application environment behaves for your sessions.
        </p>
      </div>

      <div className="preference-list">
        {/* Currency Row */}
        <div className="preference-row">
          <div className="preference-info">
            <h4 className="preference-label">Transaction Currency</h4>
            <p className="preference-subtext">Change the primary currency for your digital wallet.</p>
          </div>
          <div className="button-group">
            {currencies.map(c => (
              <button 
                key={c.code}
                onClick={() => onUpdate({ currency: c.code })}
                className={`pill-button ${user.currency === c.code ? 'active' : ''}`}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>

        {/* Theme Toggle Row */}
        <div className="preference-row">
          <div className="preference-info">
            <h4 className="preference-label">Visual Theme</h4>
            <p className="preference-subtext">Switch between clean light and sophisticated dark modes.</p>
          </div>
          <button 
            onClick={() => setIsDarkMode(!isDarkMode)}
            className={`toggle-switch ${isDarkMode ? 'on' : 'off'}`}
            aria-label="Toggle Dark Mode"
          >
            <span className="toggle-handle" />
          </button>
        </div>

        {/* Export Row */}
        <div className="preference-row border-none">
          <div className="preference-info">
            <h4 className="preference-label">Archive Management</h4>
            <p className="preference-subtext">Your data belongs to you. Export your history at any time.</p>
          </div>
          <button className="icon-button">
            <svg className="icon-sm" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path>
            </svg>
            Export as JSON
          </button>
        </div>
      </div>
    </section>
  );
};

export default PreferencesSection;