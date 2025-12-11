import React, { useState } from "react";
import "../styles/components/TransactionsContent.css";

// --- Mock Data Generator ---
// In a real app, this comes from an API and is sorted by date
const rawTransactions = [
  { id: 1, title: "Starbucks", category: "Food", amount: -5.50, date: "Today", img: "☕" },
  { id: 2, title: "Uber Ride", category: "Transport", amount: -24.20, date: "Today", img: "🚗" },
  { id: 3, title: "Freelance Payment", category: "Income", amount: 1200.00, date: "Today", img: "💰" },
  { id: 4, title: "Netflix Sub", category: "Entertainment", amount: -15.99, date: "Yesterday", img: "🎬" },
  { id: 5, title: "Grocery Run", category: "Food", amount: -89.40, date: "Yesterday", img: "🥦" },
  { id: 6, title: "Gym Membership", category: "Health", amount: -45.00, date: "Oct 24", img: "💪" },
  { id: 7, title: "Apple Store", category: "Tech", amount: -999.00, date: "Oct 24", img: "💻" },
  { id: 8, title: "Pharmacy", category: "Health", amount: -12.50, date: "Oct 24", img: "💊" },
];

// Helper to group data by date
const groupTransactions = (data) => {
  return data.reduce((groups, txn) => {
    const date = txn.date;
    if (!groups[date]) {
      groups[date] = [];
    }
    groups[date].push(txn);
    return groups;
  }, {});
};

const TransactionsContent = () => {
  const groupedData = groupTransactions(rawTransactions);
  const [activeMenuId, setActiveMenuId] = useState(null);

  // Toggle Edit/Delete menu
  const toggleMenu = (id) => {
    setActiveMenuId(activeMenuId === id ? null : id);
  };

  return (
    <div className="transactions-content">
      
      {/* Floating Add Button (Top Right) */}
      <button className="add-txn-btn">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
          <line x1="12" y1="5" x2="12" y2="19"></line>
          <line x1="5" y1="12" x2="19" y2="12"></line>
        </svg>
      </button>

      <div className="content-header">
        <h2>Recent Activity</h2>
        <p>Swipe to view history.</p>
      </div>

      {/* Render Groups */}
      {Object.keys(groupedData).map((date, index) => (
        <div key={index} className="date-section">
          <h3 className="date-label">{date}</h3>
          
          {/* Horizontal Scroll Container */}
          <div className="feed-scroll-container">
            {groupedData[date].map((txn) => (
              <div key={txn.id} className="txn-card">
                
                {/* Card Background Visuals */}
                <div className="card-bg-glow"></div>

                {/* Card Content */}
                <div className="txn-top">
                  <div className="txn-icon">{txn.img}</div>
                  <div className="txn-amount" style={{ color: txn.amount > 0 ? '#4ade80' : 'white' }}>
                    {txn.amount > 0 ? '+' : ''}₹{Math.abs(txn.amount)}
                  </div>
                </div>

                <div className="txn-details">
                  <h4>{txn.title}</h4>
                  <span>{txn.category}</span>
                </div>

                {/* Options Button (3 dots) */}
                <button className="menu-btn" onClick={() => toggleMenu(txn.id)}>
                   •••
                </button>

                {/* Edit/Delete Overlay */}
                <div className={`action-overlay ${activeMenuId === txn.id ? 'active' : ''}`}>
                    <button className="action-btn edit" onClick={() => console.log('Edit', txn.id)}>Edit</button>
                    <button className="action-btn delete" onClick={() => console.log('Delete', txn.id)}>Delete</button>
                    <button className="close-overlay" onClick={(e) => { e.stopPropagation(); setActiveMenuId(null); }}>×</button>
                </div>

              </div>
            ))}
            
            {/* Spacer for scroll padding */}
            <div className="scroll-spacer"></div>
          </div>
        </div>
      ))}
      
      <div style={{ height: '100px' }}></div>
    </div>
  );
};

export default TransactionsContent;