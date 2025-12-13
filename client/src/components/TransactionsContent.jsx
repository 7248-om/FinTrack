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

const getDateGroupLabel = (dateStr) => {
  const today = new Date();
  const date = new Date(dateStr);

  const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const startOfDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());

  const diffDays =
    (startOfToday - startOfDate) / (1000 * 60 * 60 * 24);

  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays <= 7) return "This Week";
  if (
    date.getMonth() === today.getMonth() &&
    date.getFullYear() === today.getFullYear()
  )
    return "This Month";

  return "Older";
};

const groupTransactionsSmart = (txns) =>
  txns.reduce((groups, txn) => {
    const label = getDateGroupLabel(txn.date);
    if (!groups[label]) groups[label] = [];
    groups[label].push(txn);
    return groups;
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

  /* ---------------- FILTERS & SORTING ---------------- */
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedType, setSelectedType] = useState("All"); // income | expense | All
  const [sortBy, setSortBy] = useState("newest");
  const [dateRange, setDateRange] = useState({ from: "", to: "" });
  const [searchQuery, setSearchQuery] = useState("");
  const filteredTransactions = transactions
  // 🔍 SEARCH
  .filter((t) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      t.title.toLowerCase().includes(q) ||
      t.category.toLowerCase().includes(q)
    );
  })

  // 🎛️ FILTERS
  .filter((t) => {
    if (selectedCategory !== "All" && t.category !== selectedCategory) return false;
    if (selectedType === "income" && t.amount <= 0) return false;
    if (selectedType === "expense" && t.amount >= 0) return false;
    if (dateRange.from && new Date(t.date) < new Date(dateRange.from)) return false;
    if (dateRange.to && new Date(t.date) > new Date(dateRange.to)) return false;
    return true;
  })

  // 🔃 SORT
  .sort((a, b) => {
    switch (sortBy) {
      case "oldest":
        return new Date(a.date) - new Date(b.date);
      case "high":
        return Math.abs(b.amount) - Math.abs(a.amount);
      case "low":
        return Math.abs(a.amount) - Math.abs(b.amount);
      default:
        return new Date(b.date) - new Date(a.date);
    }
  });

  const grouped = groupTransactionsSmart(filteredTransactions);
  const GROUP_ORDER = [
  "Today",
  "Yesterday",
  "This Week",
  "This Month",
  "Older"
];


  return (
    <div className="transactions-content">
      {/* Floating Add Button */}
      <button className="add-txn-btn" onClick={openAddModal}>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
          <line x1="12" y1="5" x2="12" y2="19" />
          <line x1="5" y1="12" x2="19" y2="12" />
        </svg>
      </button>

      {/* FLOATING SEARCH */}
      <div className="search-bar">
  <span className="search-icon">⌕</span>

  <input
    type="text"
    placeholder="Search transactions..."
    value={searchQuery}
    onChange={(e) => setSearchQuery(e.target.value)}
  />

  {searchQuery && (
    <button className="clear-search" onClick={() => setSearchQuery("")}>
      ×
    </button>
  )}
</div>



      {/* FILTER BAR */}
      <div className="filter-bar">
        <div className="filter-chips">
          {["All", "Food", "Transport", "Tech", "Entertainment", "Health"].map((cat) => (
            <button
              key={cat}
              className={`chip ${selectedCategory === cat ? "active" : ""}`}
              onClick={() => setSelectedCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="filter-row">
          <select value={selectedType} onChange={(e) => setSelectedType(e.target.value)}>
            <option value="All">All</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>

          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="newest">Newest</option>
            <option value="oldest">Oldest</option>
            <option value="high">High → Low</option>
            <option value="low">Low → High</option>
          </select>

          <input type="date" value={dateRange.from} onChange={(e) => setDateRange({ ...dateRange, from: e.target.value })} />
          <input type="date" value={dateRange.to} onChange={(e) => setDateRange({ ...dateRange, to: e.target.value })} />
        </div>
      </div>

      <div className="content-header">
        <h2>Recent Activity</h2>
        <p>Swipe to view history.</p>
      </div>

      {GROUP_ORDER.filter((g) => grouped[g]).map((group) => (
        <div key={group} className="date-section">
          <h3 className="date-label">{group}</h3>
          <div className="feed-scroll-container">
            {grouped[group].map((txn) => (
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
