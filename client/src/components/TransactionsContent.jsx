import React, { useState } from "react";
import "../styles/components/TransactionsContent.css";
import AddTransactionModal from "./AddTransactionModal";

// --- Mock Data ---
const rawTransactions = [
  { id: 1, title: "Starbucks", category: "Food", amount: -5.5, date: "2025-12-13", img: "☕", notes: "" },
  { id: 2, title: "Uber Ride", category: "Transport", amount: -24.2, date: "2025-12-13", img: "🚗", notes: "" },
  { id: 3, title: "Freelance Payment", category: "Income", amount: 1200, date: "2025-12-13", img: "💰", notes: "" },
  { id: 4, title: "Netflix Sub", category: "Entertainment", amount: -15.99, date: "2025-12-12", img: "🎬", notes: "" },
];

const groupByDate = (txns) =>
  txns.reduce((acc, t) => {
    (acc[t.date] ||= []).push(t);
    return acc;
  }, {});

const TransactionsContent = ({ setShowNavbar }) => {
  const [transactions, setTransactions] = useState(rawTransactions);

  // modal state (reused for add + edit)
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTxn, setEditingTxn] = useState(null);

  // overlay menu
  const [activeMenuId, setActiveMenuId] = useState(null);

  /* ---------------- ADD / EDIT ---------------- */
  const handleAddOrUpdate = (txn) => {
    if (editingTxn) {
      setTransactions((prev) =>
        prev.map((t) => (t.id === editingTxn.id ? { ...txn, id: editingTxn.id } : t))
      );
    } else {
      setTransactions((prev) => [txn, ...prev]);
    }
    closeModal();
  };

  const openAddModal = () => {
    setEditingTxn(null);
    setIsModalOpen(true);
    setShowNavbar(false);
  };

  const openEditModal = (txn) => {
    setEditingTxn(txn);
    setIsModalOpen(true);
    setShowNavbar(false);
    setActiveMenuId(null);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingTxn(null);
    setShowNavbar(true);
  };

  /* ---------------- DELETE ---------------- */
  const deleteTransaction = (id) => {
    if (!window.confirm("Delete this transaction?")) return;
    setTransactions((prev) => prev.filter((t) => t.id !== id));
    setActiveMenuId(null);
  };

  const grouped = groupByDate(transactions);

  return (
    <div className="transactions-content">
      {/* Floating Add Button */}
      <button className="add-txn-btn" onClick={openAddModal}>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
          <line x1="12" y1="5" x2="12" y2="19" />
          <line x1="5" y1="12" x2="19" y2="12" />
        </svg>
      </button>

      <div className="content-header">
        <h2>Recent Activity</h2>
        <p>Swipe to view history.</p>
      </div>

      {Object.keys(grouped).map((date) => (
        <div key={date} className="date-section">
          <h3 className="date-label">{date}</h3>

          <div className="feed-scroll-container">
            {grouped[date].map((txn) => (
              <div key={txn.id} className="txn-card">
                <div className="card-bg-glow" />

                <div className="txn-top">
                  <div className="txn-icon">{txn.img}</div>
                  <div
                    className="txn-amount"
                    style={{ color: txn.amount > 0 ? "#4ade80" : "white" }}
                  >
                    {txn.amount > 0 ? "+" : ""}₹{Math.abs(txn.amount)}
                  </div>
                </div>

                <div className="txn-details">
                  <h4>{txn.title}</h4>
                  <span>{txn.category}</span>
                </div>

                <button className="menu-btn" onClick={() => setActiveMenuId(txn.id)}>
                  •••
                </button>

                <div className={`action-overlay ${activeMenuId === txn.id ? "active" : ""}`}>
                  <button className="action-btn edit" onClick={() => openEditModal(txn)}>
                    Edit
                  </button>
                  <button className="action-btn delete" onClick={() => deleteTransaction(txn.id)}>
                    Delete
                  </button>
                  <button className="close-overlay" onClick={() => setActiveMenuId(null)}>
                    ×
                  </button>
                </div>
              </div>
            ))}
            <div className="scroll-spacer" />
          </div>
        </div>
      ))}

      <AddTransactionModal
        isOpen={isModalOpen}
        onClose={closeModal}
        onAdd={handleAddOrUpdate}
        editingTxn={editingTxn}
      />
    </div>
  );
};

export default TransactionsContent;
