import React, { useState, useMemo } from "react";
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, CartesianGrid
} from "recharts";
import "../styles/components/DashboardContent.css";
import BudgetModal from "./BudgetModal"; 
import GoalModal from "./GoalModal"; 

// --- Initial Mock Data ---
const INITIAL_BUDGETS = [
  { id: '1', category: 'Housing', limit: 2000, spent: 1450, period: 'Monthly' },
  { id: '2', category: 'Food', limit: 800, spent: 600, period: 'Monthly' },
  { id: '3', category: 'Travel', limit: 400, spent: 150, period: 'Monthly' },
  { id: '4', category: 'Savings', limit: 1000, spent: 1000, period: 'Monthly' },
];

const INITIAL_GOALS = [
  { id: '1', name: "Porsche 911", current: 45000, target: 120000, icon: "🏎️" },
  { id: '2', name: "Europe Trip", current: 2000, target: 5000, icon: "✈️" },
];

const COLORS = ["#ffffff", "#666666", "#333333", "#111111", "#4ade80"];

const spendData = [
  { name: "Mon", amt: 2400 }, { name: "Tue", amt: 1398 },
  { name: "Wed", amt: 9800 }, { name: "Thu", amt: 3908 },
  { name: "Fri", amt: 4800 }, { name: "Sat", amt: 3800 },
  { name: "Sun", amt: 4300 },
];

const investmentData = [
  { name: 'Jan', val: 4000 }, { name: 'Feb', val: 3000 }, { name: 'Mar', val: 5000 },
  { name: 'Apr', val: 2780 }, { name: 'May', val: 1890 }, { name: 'Jun', val: 6390 },
];

const DashboardContent = () => {
  // 1. Manage State for Budgets & Modal
  const [budgets, setBudgets] = useState(INITIAL_BUDGETS);
  const [isBudgetModalOpen, setIsBudgetModalOpen] = useState(false);

  // 2. Manage State for Goals & Modal (Moved INSIDE the component)
  const [goals, setGoals] = useState(INITIAL_GOALS);
  const [isGoalModalOpen, setIsGoalModalOpen] = useState(false);

  // 3. Derive Chart Data dynamically from state
  const pieData = useMemo(() => {
    return budgets.map(b => ({
      name: b.category,
      value: b.limit, 
      spent: b.spent
    }));
  }, [budgets]);

  // 4. Calculate "Used" Percentage for the Center Text
  const { totalSpent, percentageUsed } = useMemo(() => {
    const totalLimit = budgets.reduce((acc, b) => acc + Number(b.limit), 0);
    const totalSpent = budgets.reduce((acc, b) => acc + Number(b.spent), 0);
    const percentageUsed = totalLimit > 0 ? Math.round((totalSpent / totalLimit) * 100) : 0;
    return { totalLimit, totalSpent, percentageUsed };
  }, [budgets]);

  return (
    <div className="dashboard-content">
      
      {/* --- SECTION 1: FINANCIAL PULSE --- */}
      <div className="section-header">
        <h2>Financial Pulse</h2>
        <p>Real-time overview of your wealth.</p>
      </div>

      <div className="bento-grid">
        <div className="card">
          <div>
            <div className="card-label">Total Balance</div>
            <div className="hero-number">₹124,500<span style={{color:'#666', fontSize:'1rem'}}>.00</span></div>
          </div>
          <div className="trend">▲ 12.5% this month</div>
        </div>

        <div className="card">
          <div className="card-label">Income</div>
          <div className="stat-number">₹8,200</div>
        </div>
        
        <div className="card">
          <div className="card-label">Expenses</div>
          <div className="stat-number">₹{totalSpent.toLocaleString()}</div>
        </div>

        <div className="card wide-card">
          <div className="card-label">Weekly Activity</div>
          <div className="graph-wrapper">
            <ResponsiveContainer width="99%" height="100%">
              <AreaChart data={spendData} margin={{ top: 10, right: 0, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="grad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#fff" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#fff" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <Tooltip 
                  contentStyle={{background:'#000', border:'1px solid #333', borderRadius:'8px', color:'#fff'}}
                  cursor={{stroke: 'rgba(255,255,255,0.2)'}}
                />
                <Area type="monotone" dataKey="amt" stroke="#fff" strokeWidth={2} fill="url(#grad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* --- SECTION 2: GOALS & BUDGETS --- */}
      <div className="section-header">
        <h2>Goals & Budgets</h2>
        <p>Tracking limits and dreams.</p>
      </div>

      <div className="bento-grid-2">
        {/* --- CARD: Monthly Budget --- */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
            <div className="card-label" style={{ marginBottom: 0 }}>Monthly Budget</div>
            <button 
              onClick={() => setIsBudgetModalOpen(true)}
              style={{
                background: 'rgba(74, 222, 128, 0.1)', 
                color: '#4ade80', 
                border: 'none', 
                borderRadius: '4px',
                padding: '4px 12px',
                cursor: 'pointer',
                fontSize: '0.8rem',
                fontWeight: '600'
              }}
            >
              + Manage
            </button>
          </div>

          <div style={{ position: 'relative', height: '220px', width: '100%' }}>
            <ResponsiveContainer width="99%" height="100%">
                <PieChart>
                <Pie 
                    data={pieData} 
                    innerRadius={60} 
                    outerRadius={80} 
                    dataKey="value" 
                    paddingAngle={5}
                >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke="none" />
                    ))}
                </Pie>
                <Tooltip 
                  formatter={(value, name, props) => [`₹${props.payload.spent} / ₹${value}`, name]}
                  contentStyle={{background:'#000', border:'1px solid #333', borderRadius:'8px'}} 
                  itemStyle={{color:'#fff'}}
                />
                </PieChart>
            </ResponsiveContainer>
            
            <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', textAlign: 'center', pointerEvents: 'none' }}>
               <div style={{fontSize: '1.5rem', fontWeight: 'bold'}}>{percentageUsed}%</div>
               <div style={{color: '#666', fontSize: '0.8rem'}}>Used</div>
            </div>
          </div>
        </div>

        {/* --- CARD: Active Goals --- */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <div className="card-label" style={{ marginBottom: 0 }}>Active Goals</div>
            <button 
              onClick={() => setIsGoalModalOpen(true)}
              style={{
                background: 'rgba(74, 222, 128, 0.1)', color: '#4ade80', 
                border: 'none', borderRadius: '4px', padding: '4px 12px',
                cursor: 'pointer', fontSize: '0.8rem', fontWeight: '600'
              }}
            >
              + Manage
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', justifyContent: 'center', height: '100%' }}>
            {goals.map((g) => {
              const pct = Math.min(100, Math.round((g.current / g.target) * 100));
              const isDone = pct >= 100;
              return (
                <div key={g.id}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', color: '#ccc', fontSize: '0.9rem' }}>
                        <span style={{display:'flex', gap:'8px', alignItems:'center'}}>
                          <span>{g.icon}</span> {g.name}
                        </span>
                        <span>{g.current >= 1000 ? (g.current/1000).toFixed(1)+'k' : g.current} / {g.target >= 1000 ? (g.target/1000).toFixed(0)+'k' : g.target}</span>
                    </div>
                    <div style={{ height: '6px', background: '#333', borderRadius: '4px', overflow: 'hidden' }}>
                        <div style={{ width: `${pct}%`, background: isDone ? '#4ade80' : 'white', height: '100%', transition: 'width 0.5s' }}></div>
                    </div>
                </div>
              );
            })}
            {goals.length === 0 && <div style={{color:'#666', textAlign:'center', fontStyle:'italic'}}>No active goals</div>}
          </div>
        </div>
      </div>

      {/* --- SECTION 3: INVESTMENTS --- */}
      <div className="section-header">
        <h2>Investments</h2>
      </div>

      <div className="bento-grid-3">
        <div className="card">
           <div className="card-label">Portfolio Value</div>
           <div style={{ fontSize: '2.5rem', fontWeight: 'bold', margin: '10px 0' }}>₹42,050</div>
           <div style={{ flexGrow: 1, width: '100%', minHeight: '180px' }}>
            <ResponsiveContainer width="99%" height="100%">
                <LineChart data={investmentData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#222" />
                <Tooltip contentStyle={{background:'#000', border:'1px solid #333', borderRadius:'8px'}} itemStyle={{color:'#fff'}} />
                <Line type="monotone" dataKey="val" stroke="#4ade80" strokeWidth={3} dot={{r: 4, fill:'#000', stroke:'#4ade80', strokeWidth: 2}} activeDot={{r: 6}} />
                </LineChart>
            </ResponsiveContainer>
           </div>
        </div>

        <div className="card">
          <div className="card-label">Recent Transactions</div>
          <table className="txn-table">
            <thead>
              <tr><th>Merchant</th><th>Category</th><th>Amount</th></tr>
            </thead>
            <tbody>
              <tr><td>Netflix</td><td>Sub</td><td>-₹15.00</td></tr>
              <tr><td>Whole Foods</td><td>Food</td><td>-₹142.50</td></tr>
              <tr><td>Salary</td><td>Income</td><td className="green">+₹4,200.00</td></tr>
              <tr><td>Uber</td><td>Ride</td><td>-₹24.50</td></tr>
              <tr><td>Apple</td><td>Tech</td><td>-₹1,299.00</td></tr>
            </tbody>
          </table>
        </div>
      </div>
      
      <div style={{ height: '100px' }}></div>

      {/* 5. Render the Modals */}
      <BudgetModal 
        isOpen={isBudgetModalOpen} 
        onClose={() => setIsBudgetModalOpen(false)}
        budgets={budgets} 
        setBudgets={setBudgets}
      />
      <GoalModal 
        isOpen={isGoalModalOpen} 
        onClose={() => setIsGoalModalOpen(false)}
        goals={goals}
        setGoals={setGoals}
      />

    </div>
  );
};

export default DashboardContent;