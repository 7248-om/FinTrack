import React, { useState } from 'react';
import BudgetModal from './BudgetModal';
import { INITIAL_BUDGETS } from './constants';
import '../styles/components/Budget.css';

const Budget = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [budgets, setBudgets] = useState(INITIAL_BUDGETS);

  const totalLimit = budgets.reduce((acc, b) => acc + b.limit, 0);
  const totalSpent = budgets.reduce((acc, b) => acc + b.spent, 0);
  const avgUtilization = totalLimit > 0 ? (totalSpent / totalLimit) * 100 : 0;

  return (
    <div className="app-container">
      <main>
        {/* Refined Hero Section */}
        <div className="hero-section">
          <div className="hero-content">
            <div className="hero-title-wrapper">
              <span className="hero-text-intro">
                Dipped in
              </span>
              <span className="hero-text-badge">
                Success
              </span>
            </div>
            <p className="hero-subtitle">
              Premium financial architecture for those who <br className="break-md" /> appreciate the finer things in balance.
            </p>
          </div>
        </div>

        {/* Dash Stats - Perfectly Centered Grid */}
        <div className="stats-container">
          <div className="stats-grid">
            
            {/* Card 1: Total Volume */}
            <div className="stat-card">
              <div className="icon-wrapper icon-light">
                <svg className="icon" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
              </div>
              <span className="stat-label">Total Volume</span>
              <p className="stat-value">₹{totalLimit.toLocaleString()}</p>
            </div>

            {/* Card 2: Realtime Spent (Dark) */}
            <div className="stat-card dark-card">
              <div className="icon-wrapper icon-dark">
                <svg className="icon" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z"/></svg>
              </div>
              <span className="stat-label label-dark">Realtime Spent</span>
              <p className="stat-value value-dark">₹{totalSpent.toLocaleString()}</p>
            </div>

            {/* Card 3: Saturation */}
            <div className="stat-card">
              <div className="icon-wrapper icon-light">
                <svg className="icon" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z"/></svg>
              </div>
              <span className="stat-label">Saturation</span>
              <p className="stat-value">{avgUtilization.toFixed(0)}%</p>
            </div>
          </div>

          <div className="cta-section">
            <h2 className="cta-title">
              READY FOR YOUR <br className="break-mobile" /> NEXT BATCH?
            </h2>
            <button
              onClick={() => setIsModalOpen(true)}
              className="cta-button group"
            >
              <span className="button-content">
                Configure Limits
                <svg className="button-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M17 8l4 4m0 0l-4 4m4-4H3"/></svg>
              </span>
            </button>
          </div>
        </div>
      </main>

      <BudgetModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        budgets={budgets}
        setBudgets={setBudgets}
      />
    </div>
  );
};

export default Budget;