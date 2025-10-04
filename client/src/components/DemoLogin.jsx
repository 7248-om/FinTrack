// client/src/components/DemoLogin.jsx
import React, { useState } from 'react';
import axios from 'axios';

const DemoLogin = ({ onDemoLogin, onClose }) => {
  const [loading, setLoading] = useState(false);
  const [demoInfo, setDemoInfo] = useState(null);
  const [showInfo, setShowInfo] = useState(false);

  // Fetch demo information
  const fetchDemoInfo = async () => {
    try {
      const response = await axios.get('/api/auth/demo-info');
      setDemoInfo(response.data.data);
      setShowInfo(true);
    } catch (error) {
      console.error('Error fetching demo info:', error);
    }
  };

  // Handle demo login
  const handleDemoLogin = async () => {
    setLoading(true);
    try {
      const response = await axios.post('/api/auth/demo-login');
      const { user, token, demo } = response.data.data;
      
      // Store token and user data
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      localStorage.setItem('demoMode', 'true');
      localStorage.setItem('demoExpiresAt', demo.expiresAt);
      
      // Call parent callback
      onDemoLogin(user, demo);
      
      // Show success message
      alert('Demo login successful! You now have access to realistic financial data.');
      
    } catch (error) {
      console.error('Demo login error:', error);
      alert('Failed to start demo session. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (showInfo && demoInfo) {
    return (
      <div className="demo-info-modal">
        <div className="modal-overlay" onClick={onClose}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>🎭 Try FinTrack Demo</h2>
              <button className="close-btn" onClick={onClose}>×</button>
            </div>
            
            <div className="modal-body">
              <p className="demo-description">{demoInfo.description}</p>
              
              <div className="demo-section">
                <h3>✨ What's Included</h3>
                <ul className="features-list">
                  {demoInfo.features.map((feature, index) => (
                    <li key={index}>{feature}</li>
                  ))}
                </ul>
              </div>
              
              <div className="demo-section">
                <h3>📊 Sample Data</h3>
                <div className="sample-data-grid">
                  <div className="data-item">
                    <span className="label">Starting Balance:</span>
                    <span className="value">{demoInfo.sampleData.startingBalance}</span>
                  </div>
                  <div className="data-item">
                    <span className="label">Transactions:</span>
                    <span className="value">{demoInfo.sampleData.transactionCount}</span>
                  </div>
                  <div className="data-item">
                    <span className="label">Categories:</span>
                    <span className="value">{demoInfo.sampleData.categories}</span>
                  </div>
                  <div className="data-item">
                    <span className="label">Budgets:</span>
                    <span className="value">{demoInfo.sampleData.budgets}</span>
                  </div>
                </div>
              </div>
              
              <div className="demo-section">
                <h3>⚠️ Demo Limitations</h3>
                <ul className="limitations-list">
                  {demoInfo.limitations.map((limitation, index) => (
                    <li key={index}>{limitation}</li>
                  ))}
                </ul>
              </div>
              
              <div className="demo-section">
                <h3>💡 Pro Tips</h3>
                <ul className="tips-list">
                  {demoInfo.tips.map((tip, index) => (
                    <li key={index}>{tip}</li>
                  ))}
                </ul>
              </div>
            </div>
            
            <div className="modal-footer">
              <button 
                className="demo-btn primary" 
                onClick={handleDemoLogin}
                disabled={loading}
              >
                {loading ? 'Starting Demo...' : '🚀 Start Demo Now'}
              </button>
              <button className="demo-btn secondary" onClick={onClose}>
                Maybe Later
              </button>
            </div>
          </div>
        </div>
        
        <style jsx>{`
          .demo-info-modal {
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            z-index: 1000;
          }
          
          .modal-overlay {
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(0, 0, 0, 0.5);
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 20px;
          }
          
          .modal-content {
            background: white;
            border-radius: 12px;
            max-width: 600px;
            max-height: 90vh;
            overflow-y: auto;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
          }
          
          .modal-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 24px;
            border-bottom: 1px solid #e5e5e5;
          }
          
          .modal-header h2 {
            margin: 0;
            color: #333;
            font-size: 24px;
          }
          
          .close-btn {
            background: none;
            border: none;
            font-size: 24px;
            cursor: pointer;
            color: #666;
            padding: 0;
            width: 32px;
            height: 32px;
            display: flex;
            align-items: center;
            justify-content: center;
          }
          
          .close-btn:hover {
            color: #333;
          }
          
          .modal-body {
            padding: 24px;
          }
          
          .demo-description {
            font-size: 16px;
            color: #555;
            margin-bottom: 24px;
            line-height: 1.6;
          }
          
          .demo-section {
            margin-bottom: 24px;
          }
          
          .demo-section h3 {
            margin: 0 0 12px 0;
            color: #333;
            font-size: 18px;
          }
          
          .features-list,
          .limitations-list,
          .tips-list {
            list-style: none;
            padding: 0;
            margin: 0;
          }
          
          .features-list li,
          .limitations-list li,
          .tips-list li {
            padding: 8px 0;
            border-bottom: 1px solid #f0f0f0;
            color: #555;
          }
          
          .features-list li:last-child,
          .limitations-list li:last-child,
          .tips-list li:last-child {
            border-bottom: none;
          }
          
          .sample-data-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 12px;
          }
          
          .data-item {
            display: flex;
            justify-content: space-between;
            padding: 12px;
            background: #f8f9fa;
            border-radius: 8px;
          }
          
          .data-item .label {
            color: #666;
            font-weight: 500;
          }
          
          .data-item .value {
            color: #333;
            font-weight: 600;
          }
          
          .modal-footer {
            padding: 24px;
            border-top: 1px solid #e5e5e5;
            display: flex;
            gap: 12px;
            justify-content: flex-end;
          }
          
          .demo-btn {
            padding: 12px 24px;
            border-radius: 8px;
            font-size: 16px;
            font-weight: 500;
            cursor: pointer;
            border: none;
            transition: all 0.2s;
          }
          
          .demo-btn.primary {
            background: #007bff;
            color: white;
          }
          
          .demo-btn.primary:hover:not(:disabled) {
            background: #0056b3;
          }
          
          .demo-btn.primary:disabled {
            background: #ccc;
            cursor: not-allowed;
          }
          
          .demo-btn.secondary {
            background: #f8f9fa;
            color: #333;
            border: 1px solid #ddd;
          }
          
          .demo-btn.secondary:hover {
            background: #e9ecef;
          }
          
          @media (max-width: 640px) {
            .modal-content {
              margin: 10px;
              max-height: calc(100vh - 20px);
            }
            
            .sample-data-grid {
              grid-template-columns: 1fr;
            }
            
            .modal-footer {
              flex-direction: column-reverse;
            }
            
            .demo-btn {
              width: 100%;
            }
          }
        `}</style>
      </div>
    );
  }

  return (
    <div className="demo-login-container">
      <div className="demo-preview">
        <div className="demo-icon">🎭</div>
        <h3>Try FinTrack Demo</h3>
        <p>Experience FinTrack with realistic financial data - no signup required!</p>
        
        <div className="demo-highlights">
          <div className="highlight-item">
            <span className="icon">💰</span>
            <span>Pre-loaded transactions</span>
          </div>
          <div className="highlight-item">
            <span className="icon">📊</span>
            <span>Sample budgets & analytics</span>
          </div>
          <div className="highlight-item">
            <span className="icon">🤖</span>
            <span>AI insights & recommendations</span>
          </div>
        </div>
        
        <div className="demo-actions">
          <button 
            className="demo-btn primary" 
            onClick={handleDemoLogin}
            disabled={loading}
          >
            {loading ? 'Starting...' : 'Start Demo'}
          </button>
          <button className="demo-btn info" onClick={fetchDemoInfo}>
            Learn More
          </button>
        </div>
      </div>
      
      <style jsx>{`
        .demo-login-container {
          margin: 20px 0;
        }
        
        .demo-preview {
          text-align: center;
          padding: 24px;
          border: 2px dashed #007bff;
          border-radius: 12px;
          background: linear-gradient(135deg, #f8f9ff 0%, #e3f2fd 100%);
        }
        
        .demo-icon {
          font-size: 48px;
          margin-bottom: 12px;
        }
        
        .demo-preview h3 {
          margin: 0 0 8px 0;
          color: #333;
          font-size: 20px;
        }
        
        .demo-preview p {
          margin: 0 0 20px 0;
          color: #666;
          font-size: 14px;
        }
        
        .demo-highlights {
          display: flex;
          justify-content: center;
          gap: 20px;
          margin-bottom: 24px;
          flex-wrap: wrap;
        }
        
        .highlight-item {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 4px;
          font-size: 12px;
          color: #555;
        }
        
        .highlight-item .icon {
          font-size: 20px;
        }
        
        .demo-actions {
          display: flex;
          gap: 12px;
          justify-content: center;
          flex-wrap: wrap;
        }
        
        .demo-btn {
          padding: 10px 20px;
          border-radius: 6px;
          font-size: 14px;
          font-weight: 500;
          cursor: pointer;
          border: none;
          transition: all 0.2s;
          min-width: 100px;
        }
        
        .demo-btn.primary {
          background: #007bff;
          color: white;
        }
        
        .demo-btn.primary:hover:not(:disabled) {
          background: #0056b3;
        }
        
        .demo-btn.primary:disabled {
          background: #ccc;
          cursor: not-allowed;
        }
        
        .demo-btn.info {
          background: white;
          color: #007bff;
          border: 1px solid #007bff;
        }
        
        .demo-btn.info:hover {
          background: #f8f9ff;
        }
        
        @media (max-width: 640px) {
          .demo-highlights {
            flex-direction: column;
            gap: 12px;
          }
          
          .demo-actions {
            flex-direction: column;
          }
          
          .demo-btn {
            width: 100%;
          }
        }
      `}</style>
    </div>
  );
};

export default DemoLogin;