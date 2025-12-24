import React from 'react';

const ProfileSection = ({ user, onUpdate, isDarkMode }) => {
  const getInitials = (name) => {
    return name ? name.split(' ').map(n => n[0]).join('').toUpperCase() : '';
  };

  return (
    <section id="profile" className="section-container animate-fade-up">
      <div className="section-header">
        <span className="section-number">01</span>
        <h2 className="section-title">Identity</h2>
      </div>

      <div className="profile-layout">
        {/* Avatar Sidebar */}
        <div className="avatar-wrapper">
          <div className="identity-avatar">
            {getInitials(user.name)}
          </div>
          <button className="avatar-edit-btn" aria-label="Edit Avatar">
            <svg className="icon-xs" fill="currentColor" viewBox="0 0 20 20">
              <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
            </svg>
          </button>
        </div>

        {/* Form Fields */}
        <div className="profile-form">
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input 
                type="text" 
                value={user.name}
                onChange={(e) => onUpdate({ name: e.target.value })}
                className="profile-input"
                placeholder="John Doe"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Email Address</label>
              <div className="input-relative">
                <input 
                  type="email" 
                  value={user.email} 
                  readOnly
                  className="profile-input readonly"
                />
                {user.isEmailVerified && (
                  <span className="badge-verified">VERIFIED</span>
                )}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Phone</label>
              <input 
                type="tel" 
                value={user.phone}
                onChange={(e) => onUpdate({ phone: e.target.value })}
                className="profile-input"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Membership</label>
              <div className="membership-display">
                <span className="badge-role">{user.role}</span>
                <span className="level-text">Level 4 verified</span>
              </div>
            </div>
          </div>

          <div className="form-actions">
            <button className="btn-secondary">Discard</button>
            <button className="btn-primary">Save Profile</button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ProfileSection;