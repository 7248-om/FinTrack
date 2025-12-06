import React from "react";
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, CartesianGrid
} from "recharts";
import "../styles/components/DashboardContent.css";

// --- Mock Data ---
const spendData = [
  { name: "Mon", amt: 2400 }, { name: "Tue", amt: 1398 },
  { name: "Wed", amt: 9800 }, { name: "Thu", amt: 3908 },
  { name: "Fri", amt: 4800 }, { name: "Sat", amt: 3800 },
  { name: "Sun", amt: 4300 },
];

const categoryData = [
  { name: "Housing", value: 35 }, { name: "Food", value: 25 },
  { name: "Travel", value: 20 }, { name: "Savings", value: 20 },
];
const COLORS = ["#ffffff", "#666666", "#333333", "#111111"];

const investmentData = [
  { name: 'Jan', val: 4000 }, { name: 'Feb', val: 3000 }, { name: 'Mar', val: 5000 },
  { name: 'Apr', val: 2780 }, { name: 'May', val: 1890 }, { name: 'Jun', val: 6390 },
];

const DashboardContent = () => {
  return (
    <div className="dashboard-content">
      
      {/* --- SECTION 1: FINANCIAL PULSE --- */}
      <div className="section-header">
        <h2>Financial Pulse</h2>
        <p>Real-time overview of your wealth.</p>
      </div>

      <div className="bento-grid">
        {/* Row 1: Three Equal Cards for alignment */}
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
          <div className="stat-number">₹3,400</div>
        </div>

        {/* Row 2: Wide Graph */}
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
        <div className="card">
          <div className="card-label">Monthly Budget</div>
          <div style={{ position: 'relative', height: '220px', width: '100%' }}>
            <ResponsiveContainer width="99%" height="100%">
                <PieChart>
                <Pie 
                    data={categoryData} 
                    innerRadius={60} 
                    outerRadius={80} 
                    dataKey="value" 
                    paddingAngle={5}
                >
                    {categoryData.map((entry, index) => (
                    <Cell key={`cell-₹{index}`} fill={COLORS[index % COLORS.length]} stroke="none" />
                    ))}
                </Pie>
                <Tooltip contentStyle={{background:'#000', border:'1px solid #333', borderRadius:'8px'}} itemStyle={{color:'#fff'}}/>
                </PieChart>
            </ResponsiveContainer>
            <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', textAlign: 'center', pointerEvents: 'none' }}>
               <div style={{fontSize: '1.5rem', fontWeight: 'bold'}}>75%</div>
               <div style={{color: '#666', fontSize: '0.8rem'}}>Used</div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-label">Active Goals</div>
          {/* Flex column to distribute space evenly */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', justifyContent: 'center', height: '100%' }}>
            {[
                { name: "Porsche 911", current: "45k", target: "120k", pct: "35%" },
                { name: "Europe Trip", current: "2k", target: "5k", pct: "40%" },
                { name: "Emergency Fund", current: "10k", target: "10k", pct: "100%", done: true }
            ].map((g, i) => (
                <div key={i}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', color: '#ccc', fontSize: '0.9rem' }}>
                        <span>{g.name}</span>
                        <span>{g.current} / {g.target}</span>
                    </div>
                    <div style={{ height: '6px', background: '#333', borderRadius: '4px', overflow: 'hidden' }}>
                        <div style={{ width: g.pct, background: g.done ? '#4ade80' : 'white', height: '100%' }}></div>
                    </div>
                </div>
            ))}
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
    </div>
  );
};

export default DashboardContent;