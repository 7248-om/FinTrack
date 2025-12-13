import React, { useState, useEffect } from "react";

import "../styles/components/AddTransactionModal.css";

const AddTransactionModal = ({ isOpen, onClose, onAdd, editingTxn }) => {
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [type, setType] = useState("expense");
  const [category, setCategory] = useState("General");
  const [date, setDate] = useState("");
  const [notes, setNotes] = useState("");

  useEffect(() => {
  if (editingTxn) {
    setTitle(editingTxn.title);
    setAmount(Math.abs(editingTxn.amount));
    setType(editingTxn.amount > 0 ? "income" : "expense");
    setCategory(editingTxn.category);
    setDate(editingTxn.date);
    setNotes(editingTxn.notes || "");
  } else {
    // Reset when opening in ADD mode
    setTitle("");
    setAmount("");
    setType("expense");
    setCategory("General");
    setDate("");
    setNotes("");
  }
}, [editingTxn, isOpen]);

  const handleSubmit = () => {
    if (!title || !amount || !date) 
      return alert("Please fill all required fields.");

    const newTxn = {
      id: editingTxn?.id || Date.now(),
      title,
      amount: type === "income" ? Number(amount) : -Number(amount),
      type,
      category,
      date,
      img: "📝",
      notes
    };

    onAdd(newTxn);
    onClose();
  };

  return (
    <div className="atm-modal">

      {/* Background blur */}
      <div 
        className={`modal-bg ${isOpen ? "show" : ""}`} 
        onClick={onClose}
      ></div>

      {/* Bottom sheet */}
      <div 
        className={`bottom-sheet ${isOpen ? "slide-up" : ""}`} 
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header"></div>

    <h2>{editingTxn ? "Edit Transaction" : "Add Transaction"}</h2>




        <div className="modal-inputs">

          <label>Title</label>
          <input 
            type="text"
            placeholder="Starbucks, Uber, Rent..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />

          <label>Amount</label>
          <input 
            type="number"
            placeholder="₹0.00"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />

          <label>Type</label>
          <div className="type-toggle">
            <button 
              className={type === "expense" ? "active" : ""}
              onClick={() => setType("expense")}
            >
              Expense
            </button>

            <button 
              className={type === "income" ? "active" : ""}
              onClick={() => setType("income")}
            >
              Income
            </button>
          </div>

          <label>Category</label>
          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            <option>Food</option>
            <option>Transport</option>
            <option>Tech</option>
            <option>Entertainment</option>
            <option>Health</option>
            <option>General</option>
          </select>

          <label>Date</label>
          <input 
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />

          <label>Notes (optional)</label>
          <textarea 
            placeholder="Description..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>

        <button className="add-btn" onClick={handleSubmit}>
  {editingTxn ? "Update Transaction" : "Add Transaction"}
</button>

      </div>
    </div>
  );
};

export default AddTransactionModal;
