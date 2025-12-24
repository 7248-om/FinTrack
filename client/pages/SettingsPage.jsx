import React, { useState, useEffect } from 'react';

// ✅ Fix 1: Add .js extension and keep curly braces for Named Import
import { getSecurityAudit } from '../src/components/constants/geminiService.js';

// ✅ Fix 2: Add .jsx extension for Default Imports
import ProfileSection from '../src/components/ProfileSection.jsx';
import PreferencesSection from '../src/components/PreferencesSection.jsx';
import SecuritySection from '../src/components/SecuritySection.jsx';
import QRModal from '../src/components/QRModal.jsx';

import '../src/styles/pages/SettingsPage.css';

const SettingsPage = () => {
  // ... rest of your code remains exactly the same ...
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [showQRModal, setShowQRModal] = useState(false);
  const [securityScore, setSecurityScore] = useState(null);
  const [isLoadingAudit, setIsLoadingAudit] = useState(false);
  
  const [user, setUser] = useState({
    id: '1',
    name: 'John Doe',
    email: 'john.doe@example.com',
    phone: '+44 7700 900000',
    role: 'Admin',
    isEmailVerified: true,
    currency: 'GBP',
    isTwoFactorEnabled: false,
  });

  const handleUpdateProfile = (updatedFields) => {
    setUser(prev => ({ ...prev, ...updatedFields }));
  };

  const toggle2FA = () => {
    if (!user.isTwoFactorEnabled) {
      setShowQRModal(true);
    } else {
      setUser(prev => ({ ...prev, isTwoFactorEnabled: false }));
    }
  };

  const runSecurityAudit = async () => {
    setIsLoadingAudit(true);
    try {
      const result = await getSecurityAudit(user);
      setSecurityScore(result);
    } catch (error) {
      console.error("Audit failed", error);
    } finally {
      setIsLoadingAudit(false);
    }
  };

  useEffect(() => {
    runSecurityAudit();
    if (isDarkMode) {
      document.body.className = 'dark-mode-body';
    } else {
      document.body.className = 'light-mode-body';
    }
  }, [isDarkMode]);

  const themeClass = isDarkMode ? 'theme-dark' : 'theme-light';

  return (
    <div className={`app-container ${themeClass}`}>
      <main className="main-wrapper">
        <section className="header-section">
          <h1 className="page-title">Account</h1>
          <p className="page-subtitle">Manage your personal identity and application preferences.</p>
        </section>

        <div className="content-sections">
          <ProfileSection 
            user={user} 
            onUpdate={handleUpdateProfile} 
            isDarkMode={isDarkMode}
          />
          <PreferencesSection 
            user={user} 
            onUpdate={handleUpdateProfile} 
            isDarkMode={isDarkMode}
            setIsDarkMode={setIsDarkMode}
          />
          <SecuritySection 
            user={user} 
            toggle2FA={toggle2FA}
            securityScore={securityScore}
            isLoadingAudit={isLoadingAudit}
            onAudit={runSecurityAudit}
            isDarkMode={isDarkMode}
          />
        </div>

        <footer className="app-footer">
          <div className="footer-logo">Jeton</div>
          <div className="footer-credit">Made by Büro</div>
        </footer>
      </main>

      {showQRModal && (
        <QRModal 
          onClose={() => setShowQRModal(false)}
          onConfirm={() => {
            handleUpdateProfile({ isTwoFactorEnabled: true });
            setShowQRModal(false);
          }}
          isDarkMode={isDarkMode}
        />
      )}
    </div>
  );
};

export default SettingsPage;