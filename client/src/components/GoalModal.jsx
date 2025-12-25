import React, { useState } from 'react';
import '../styles/components/GoalModal.css';

const ICONS = ["🏎️", "🏠", "✈️", "💍", "🎓", "🖥️", "🎸", "👶"];

const GoalModal = ({ isOpen, onClose, goals, setGoals }) => {
  const [viewState, setViewState] = useState('list'); // 'list' or 'add'
  
  // Form State
  const [name, setName] = useState("");
  const [target, setTarget] = useState("");
  const [current, setCurrent] = useState("");
  const [icon, setIcon] = useState(ICONS[0]);

  if (!isOpen) return null;

  // --- ACTIONS ---
  const handleAddGoal = () => {
    if (!name || !target) return alert("Please fill in the goal details");

    const newGoal = {
      id: Date.now().toString(),
      name,
      target: parseInt(target),
      current: current ? parseInt(current) : 0,
      icon
    };

    setGoals(prev => [...prev, newGoal]);
    setViewState('list');
    resetForm();
  };

  const handleDelete = (id) => {
    setGoals(prev => prev.filter(g => g.id !== id));
  };

  const handleDeposit = (id) => {
    // Simple prompt for prototype - in real app this would be a modal
    const amount = prompt("How much to deposit?");
    if (amount) {
      setGoals(prev => prev.map(g => 
        g.id === id ? { ...g, current: g.current + parseInt(amount) } : g
      ));
    }
  };

  const resetForm = () => {
    setName("");
    setTarget("");
    setCurrent("");
    setIcon(ICONS[0]);
  };

  return (
    <div className="goal-modal-overlay" onClick={onClose}>
      <div className="goal-modal-glass" onClick={e => e.stopPropagation()}>
        
        {/* HEADER */}
        <div className="gm-header">
          <h2>{viewState === 'list' ? 'Active Targets' : 'New Goal'}</h2>
          <button className="gm-close-btn" onClick={onClose}>×</button>
        </div>

        <div className="gm-content">
          
          {/* VIEW 1: LIST GOALS */}
          {viewState === 'list' && (
            <div className="gm-list-view">
              {goals.length === 0 ? (
                <p className="empty-state">No active goals. Set a target!</p>
              ) : (
                <div className="goal-list">
                  {goals.map((g) => {
                    const pct = Math.min(100, Math.round((g.current / g.target) * 100));
                    return (
                      <div key={g.id} className="goal-item">
                        <div className="g-top">
                          <span className="g-icon">{g.icon}</span>
                          <div className="g-info">
                            <span className="g-name">{g.name}</span>
                            <span className="g-values">₹{g.current.toLocaleString()} / ₹{g.target.toLocaleString()}</span>
                          </div>
                          <div className="g-actions">
                             <button className="g-btn deposit" onClick={() => handleDeposit(g.id)}>+</button>
                             <button className="g-btn delete" onClick={() => handleDelete(g.id)}>×</button>
                          </div>
                        </div>
                        {/* Progress Bar */}
                        <div className="g-progress-bg">
                          <div className="g-progress-fill" style={{ width: `${pct}%` }}></div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
              
              <button className="gm-action-btn primary" onClick={() => setViewState('add')}>
                + Set New Goal
              </button>
            </div>
          )}

          {/* VIEW 2: ADD FORM */}
          {viewState === 'add' && (
            <div className="gm-add-view">
              
              <div className="gm-input-group">
                <label>Goal Name</label>
                <input 
                  type="text" 
                  placeholder="e.g. Porsche 911" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  autoFocus
                />
              </div>

              <div className="gm-row">
                <div className="gm-input-group half">
                    <label>Target (₹)</label>
                    <input 
                    type="number" 
                    placeholder="120000" 
                    value={target}
                    onChange={(e) => setTarget(e.target.value)}
                    />
                </div>
                <div className="gm-input-group half">
                    <label>Saved (₹)</label>
                    <input 
                    type="number" 
                    placeholder="0" 
                    value={current}
                    onChange={(e) => setCurrent(e.target.value)}
                    />
                </div>
              </div>

              <div className="gm-input-group">
                <label>Choose Icon</label>
                <div className="icon-grid">
                  {ICONS.map(i => (
                    <button 
                      key={i}
                      className={`icon-chip ${icon === i ? 'active' : ''}`}
                      onClick={() => setIcon(i)}
                    >
                      {i}
                    </button>
                  ))}
                </div>
              </div>

              <div className="gm-actions">
                <button className="gm-action-btn secondary" onClick={() => setViewState('list')}>
                  Back
                </button>
                <button className="gm-action-btn primary" onClick={handleAddGoal}>
                  Start Saving
                </button>
              </div>

            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default GoalModal;