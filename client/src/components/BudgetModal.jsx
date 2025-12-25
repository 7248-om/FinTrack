import React, { useState } from 'react';
import '../styles/components/BudgetModal.css';

const CATEGORIES = [
  { name: "Housing", icon: "🏠" },
  { name: "Food", icon: "🍔" },
  { name: "Transport", icon: "🚗" },
  { name: "Entertainment", icon: "🎬" },
  { name: "Shopping", icon: "🛍️" },
  { name: "Health", icon: "🏥" },
  { name: "Savings", icon: "💰" }
];

const BudgetModal = ({ isOpen, onClose, budgets, setBudgets }) => {
  const [viewState, setViewState] = useState('list'); 
  
  // Form State
  const [category, setCategory] = useState(CATEGORIES[0].name);
  const [limit, setLimit] = useState("");
  const [period, setPeriod] = useState("Monthly"); // Default

  if (!isOpen) return null;

  // --- ACTIONS ---
  const handleAddBudget = () => {
    if (!limit || limit <= 0) return alert("Please enter a valid amount");

    const newBudget = {
      id: Date.now().toString(),
      category,
      limit: parseInt(limit),
      spent: 0, 
      period // Now accurately saved
    };

    setBudgets(prev => [...prev, newBudget]);
    setViewState('list'); 
    setLimit(""); 
  };

  const handleDelete = (id) => {
    setBudgets(prev => prev.filter(b => b.id !== id));
  };

  return (
    <div className="budget-modal-overlay" onClick={onClose}>
      <div className="budget-modal-glass" onClick={e => e.stopPropagation()}>
        
        {/* HEADER */}
        <div className="bm-header">
          <h2>{viewState === 'list' ? 'Active Flavors' : 'New Flavor'}</h2>
          <button className="bm-close-btn" onClick={onClose}>×</button>
        </div>

        <div className="bm-content">
          
          {/* VIEW 1: LIST */}
          {viewState === 'list' && (
            <div className="bm-list-view">
              {budgets.length === 0 ? (
                <p className="empty-state">No flavors sealed yet. Add one to mix!</p>
              ) : (
                <div className="budget-list">
                  {budgets.map((b) => (
                    <div key={b.id} className="budget-item">
                      <div className="b-info">
                        <span className="b-cat">{b.category}</span>
                        {/* Display the Period here too */}
                        <span className="b-limit">₹{b.limit.toLocaleString()} / {b.period}</span>
                      </div>
                      <button className="b-delete" onClick={() => handleDelete(b.id)}>×</button>
                    </div>
                  ))}
                </div>
              )}
              
              <button className="bm-action-btn primary" onClick={() => setViewState('add')}>
                + Add New Flavor
              </button>
            </div>
          )}

          {/* VIEW 2: ADD FORM */}
          {viewState === 'add' && (
            <div className="bm-add-view">
              
              {/* 1. Category */}
              <div className="bm-input-group">
                <label>Select Flavor Category</label>
                <div className="category-grid">
                  {CATEGORIES.map(cat => (
                    <button 
                      key={cat.name}
                      className={`cat-chip ${category === cat.name ? 'active' : ''}`}
                      onClick={() => setCategory(cat.name)}
                    >
                      {cat.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* 2. Amount */}
              <div className="bm-input-group">
                <label>Set Portion Limit (₹)</label>
                <input 
                  type="number" 
                  placeholder="e.g. 5000"
                  value={limit}
                  onChange={(e) => setLimit(e.target.value)}
                  autoFocus
                />
              </div>

              {/* 3. Period (ADDED THIS BACK) */}
              <div className="bm-input-group">
                <label>Refill Frequency</label>
                <div className="period-toggle">
                  {['Weekly', 'Monthly', 'Yearly'].map((p) => (
                    <button
                      key={p}
                      className={`period-btn ${period === p ? 'active' : ''}`}
                      onClick={() => setPeriod(p)}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              {/* Footer Actions */}
              <div className="bm-actions">
                <button className="bm-action-btn secondary" onClick={() => setViewState('list')}>
                  Back
                </button>
                <button className="bm-action-btn primary" onClick={handleAddBudget}>
                  Seal Flavor
                </button>
              </div>

            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BudgetModal;