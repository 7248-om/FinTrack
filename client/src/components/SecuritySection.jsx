import React, { useState } from 'react';

const SecuritySection = ({ user, toggle2FA, securityScore, isLoadingAudit, onAudit, isDarkMode }) => {
  const [passwords, setPasswords] = useState({ current: '', next: '', confirm: '' });

  return (
    <section id="security" className="section-container animate-fade-up delay-200">
      <div className="section-header">
        <span className="section-number">03</span>
        <h2 className="section-title">Security Center</h2>
      </div>

      <div className="security-grid">
        {/* Password & 2FA Column */}
        <div className="security-column">
          <div className="auth-group">
            <h4 className="overline-label">Authorization</h4>
            <div className="form-stack">
              <div className="form-group">
                <label className="form-label">Current Password</label>
                <input type="password" placeholder="••••••••" className="profile-input" />
              </div>
              <div className="form-group">
                <label className="form-label">New Password</label>
                <input type="password" placeholder="••••••••" className="profile-input" />
              </div>
              <button className="btn-primary w-full">
                Change Password
              </button>
            </div>
          </div>

          <div className="two-factor-card">
            <div className="card-info">
              <h4 className="card-title">Two-Factor Auth</h4>
              <p className="card-subtext">Protect with Google Authenticator</p>
            </div>
            <button 
              onClick={toggle2FA}
              className={`pill-status-btn ${user.isTwoFactorEnabled ? 'enabled' : 'setup'}`}
            >
              {user.isTwoFactorEnabled ? 'Enabled' : 'Setup'}
            </button>
          </div>
        </div>

        {/* AI Audit & Danger Zone Column */}
        <div className="security-column">
          <div className="audit-card">
            <div className="audit-glow" />
            
            <div className="audit-header">
              <h4 className="overline-label">Gemini Audit</h4>
              <button 
                onClick={onAudit}
                disabled={isLoadingAudit}
                className="btn-text-action"
              >
                {isLoadingAudit ? '...' : 'REFRESH'}
              </button>
            </div>

            {securityScore ? (
              <div className="audit-results">
                <div className="score-display">
                  <span className="score-number">{securityScore.score}</span>
                  <span className="score-label">Score</span>
                </div>
                <div className="recommendations-list">
                  {securityScore.recommendations.map((rec, i) => (
                    <div key={i} className="rec-item">
                      <span className="rec-bullet">•</span>
                      <p className="rec-text">{rec}</p>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <p className="audit-placeholder">Analysis required. Click refresh to begin security health check.</p>
            )}
          </div>

          <div className="risk-zone">
            <h4 className="overline-label risk">Risk Actions</h4>
            <div className="risk-card">
              <p className="risk-text">Closing your account will delete all wallet history and digital assets. This is permanent.</p>
              <button className="btn-danger">
                Close Jeton Account
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default SecuritySection;