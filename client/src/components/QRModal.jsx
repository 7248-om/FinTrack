import React from 'react';

const QRModal = ({ onClose, onConfirm, isDarkMode }) => {
  return (
    <div className="modal-overlay">
      <div className={`modal-card ${isDarkMode ? 'dark' : 'light'}`}>
        <div className="modal-content">
          {/* Header Icon */}
          <div className="modal-icon-wrapper">
            <svg className="modal-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>

          <h3 className="modal-title">Secure Link</h3>
          <p className="modal-description">
            Scan this unique cryptographic token with your authentication app to verify your identity.
          </p>
          
          {/* Mock QR Code Visual */}
          <div className="qr-container">
            <div className="qr-grid">
              {Array.from({ length: 25 }).map((_, i) => (
                <div 
                  key={i} 
                  className={`qr-pixel ${Math.random() > 0.4 ? 'active' : 'inactive'}`}
                ></div>
              ))}
            </div>
          </div>

          {/* Input & Actions */}
          <div className="modal-actions">
            <div className="token-input-wrapper">
              <input 
                type="text" 
                placeholder="TOKEN"
                maxLength={6}
                className="token-input"
              />
            </div>
            
            <div className="button-stack">
              <button onClick={onConfirm} className="btn-confirm">
                Link Account
              </button>
              <button onClick={onClose} className="btn-cancel">
                Go Back
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QRModal;