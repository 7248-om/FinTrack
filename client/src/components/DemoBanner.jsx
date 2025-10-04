// client/src/components/DemoBanner.jsx
import React, { useState, useEffect } from 'react';
import axios from 'axios';

const DemoBanner = ({ demoData, onResetDemo, onUpgrade }) => {
  const [timeLeft, setTimeLeft] = useState('');
  const [isExpanded, setIsExpanded] = useState(false);
  const [resetting, setResetting] = useState(false);

  // Calculate time remaining
  useEffect(() => {
    if (!demoData?.expiresAt) return;

    const updateTimeLeft = () => {
      const now = new Date().getTime();
      const expiry = new Date(demoData.expiresAt).getTime();
      const difference = expiry - now;

      if (difference > 0) {
        const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((difference % (1000 * 60)) / 1000);
        
        setTimeLeft(`${hours}h ${minutes}m ${seconds}s`);
      } else {
        setTimeLeft('Expired');
      }
    };

    updateTimeLeft();
    const timer = setInterval(updateTimeLeft, 1000);

    return () => clearInterval(timer);
  }, [demoData?.expiresAt]);

  // Handle demo reset
  const handleResetDemo = async () => {
    if (resetting) return;
    
    setResetting(true);
    try {
      const response = await axios.post('/api/auth/demo-reset');
      onResetDemo(response.data.data.demo);
      alert('Demo data has been reset! Fresh financial data has been loaded.');
    } catch (error) {
      console.error('Error resetting demo:', error);
      alert('Failed to reset demo data. Please try again.');
    } finally {
      setResetting(false);
    }
  };

  if (!demoData?.active) return null;

  return (
    <div className="demo-banner">
      <div className="banner-content">
        <div className="banner-main">
          <div className="demo-indicator">
            <span className="demo-icon">🎭</span>
            <span className="demo-text">Demo Mode</span>
          </div>
          
          <div className="demo-info">
            <span className="time-left">
              ⏱️ {timeLeft} remaining
            </span>
            <button 
              className="expand-btn"
              onClick={() => setIsExpanded(!isExpanded)}
              aria-label={isExpanded ? 'Collapse demo info' : 'Expand demo info'}
            >
              {isExpanded ? '▼' : '▶'}
            </button>
          </div>
        </div>

        {isExpanded && (
          <div className="banner-expanded">
            <div className="demo-details">
              <div className="detail-section">
                <h4>🎯 You're exploring FinTrack with:</h4>
                <ul className="feature-list">
                  <li>✨ 50+ realistic transactions</li>
                  <li>📊 4 sample budgets with alerts</li>
                  <li>🏷️ 15 pre-defined categories</li>
                  <li>🤖 AI insights & recommendations</li>
                </ul>
              </div>
              
              <div className="detail-section">
                <h4>⚠️ Demo Limitations:</h4>
                <ul className="limitation-list">
                  <li>Sessions expire in 2 hours</li>
                  <li>Email notifications disabled</li>
                  <li>Some settings restricted</li>
                  <li>Limited data export</li>
                </ul>
              </div>
            </div>
            
            <div className="demo-actions">
              <button 
                className="action-btn reset" 
                onClick={handleResetDemo}
                disabled={resetting}
              >
                {resetting ? '🔄 Resetting...' : '🔄 Reset Data'}
              </button>
              <button 
                className="action-btn upgrade" 
                onClick={onUpgrade}
              >
                ⭐ Create Real Account
              </button>
            </div>
          </div>
        )}
      </div>

      <style jsx>{`
        .demo-banner {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          position: sticky;
          top: 0;
          z-index: 100;
          box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
          animation: slideDown 0.3s ease-out;
        }
        
        @keyframes slideDown {
          from {
            transform: translateY(-100%);
            opacity: 0;
          }
          to {
            transform: translateY(0);
            opacity: 1;
          }
        }
        
        .banner-content {
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 20px;
        }
        
        .banner-main {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 12px 0;
          min-height: 48px;
        }
        
        .demo-indicator {
          display: flex;
          align-items: center;
          gap: 8px;
          font-weight: 600;
        }
        
        .demo-icon {
          font-size: 18px;
        }
        
        .demo-text {
          font-size: 16px;
        }
        
        .demo-info {
          display: flex;
          align-items: center;
          gap: 16px;
        }
        
        .time-left {
          font-size: 14px;
          background: rgba(255, 255, 255, 0.2);
          padding: 4px 12px;
          border-radius: 16px;
          font-weight: 500;
        }
        
        .expand-btn {
          background: rgba(255, 255, 255, 0.2);
          border: none;
          color: white;
          width: 32px;
          height: 32px;
          border-radius: 50%;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 12px;
          transition: background-color 0.2s;
        }
        
        .expand-btn:hover {
          background: rgba(255, 255, 255, 0.3);
        }
        
        .banner-expanded {
          border-top: 1px solid rgba(255, 255, 255, 0.2);
          padding: 20px 0;
          animation: fadeIn 0.3s ease-out;
        }
        
        @keyframes fadeIn {
          from {
            opacity: 0;
            height: 0;
          }
          to {
            opacity: 1;
            height: auto;
          }
        }
        
        .demo-details {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 32px;
          margin-bottom: 24px;
        }
        
        .detail-section h4 {
          margin: 0 0 12px 0;
          font-size: 14px;
          font-weight: 600;
          opacity: 0.9;
        }
        
        .feature-list,
        .limitation-list {
          list-style: none;
          padding: 0;
          margin: 0;
        }
        
        .feature-list li,
        .limitation-list li {
          padding: 4px 0;
          font-size: 13px;
          opacity: 0.8;
        }
        
        .demo-actions {
          display: flex;
          gap: 12px;
          justify-content: center;
          flex-wrap: wrap;
        }
        
        .action-btn {
          padding: 10px 20px;
          border-radius: 20px;
          border: 2px solid rgba(255, 255, 255, 0.3);
          background: rgba(255, 255, 255, 0.1);
          color: white;
          font-size: 14px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s;
          backdrop-filter: blur(10px);
        }
        
        .action-btn:hover:not(:disabled) {
          background: rgba(255, 255, 255, 0.2);
          border-color: rgba(255, 255, 255, 0.5);
          transform: translateY(-2px);
        }
        
        .action-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
          transform: none;
        }
        
        .action-btn.upgrade {
          background: rgba(255, 215, 0, 0.2);
          border-color: rgba(255, 215, 0, 0.4);
        }
        
        .action-btn.upgrade:hover:not(:disabled) {
          background: rgba(255, 215, 0, 0.3);
          border-color: rgba(255, 215, 0, 0.6);
        }
        
        @media (max-width: 768px) {
          .banner-main {
            flex-direction: column;
            gap: 12px;
            text-align: center;
          }
          
          .demo-details {
            grid-template-columns: 1fr;
            gap: 20px;
          }
          
          .demo-actions {
            flex-direction: column;
          }
          
          .action-btn {
            width: 100%;
          }
          
          .time-left {
            font-size: 13px;
          }
        }
        
        @media (max-width: 480px) {
          .banner-content {
            padding: 0 16px;
          }
          
          .demo-indicator {
            font-size: 14px;
          }
          
          .demo-icon {
            font-size: 16px;
          }
        }
      `}</style>
    </div>
  );
};

export default DemoBanner;