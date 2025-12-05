import React from "react";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, PieChart, Pie, Cell, LineChart, Line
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
const COLORS = ["#ffffff", "#888888", "#444444", "#222222"];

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
        {/* Total Balance */}
        <div className="card large-card balance-card">
          <div className="card-label">Total Balance</div>
          <div className="hero-number">$124,500.00</div>
          <div className="trend positive">▲ 12.5% this month</div>
        </div>

        {/* Quick Stats */}
        <div className="card small-card">
          <div className="card-label">Income</div>
          <div className="stat-number">$8,200</div>
        </div>
        <div className="card small-card">
          <div className="card-label">Expenses</div>
          <div className="stat-number">$3,400</div>
        </div>

        {/* Main Graph */}
        <div className="card wide-card graph-card">
          <div className="card-label">Weekly Spending Activity</div>
          {/* Explicit height container to prevent collapse */}
          <div style={{ width: '100%', height: '250px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={spendData}>
                <defs>
                  <linearGradient id="grad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#fff" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#fff" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <Tooltip contentStyle={{background:'#111', border:'1px solid #333', color:'#fff', borderRadius:'8px'}}/>
                <Area type="monotone" dataKey="amt" stroke="#fff" fill="url(#grad)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* --- SECTION 2: GOALS & BUDGETS --- */}
      <div className="section-header">
        <h2>Goals & Budgets</h2>
        <p>Tracking your limits and dreams.</p>
      </div>

      <div className="bento-grid-2">
        {/* Budget Breakdown */}
        <div className="card medium-card">
          <div className="card-label">Monthly Budget</div>
          <div className="chart-wrapper">
             <div style={{ width: '100%', height: '200px' }}>
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                    <Pie 
                        data={categoryData} 
                        innerRadius={60} 
                        outerRadius={80} 
                        dataKey="value" 
                        stroke="none"
                        paddingAngle={5}
                    >
                        {categoryData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                    </Pie>
                    <Tooltip contentStyle={{background:'#111', border:'1px solid #333', borderRadius:'8px'}}/>
                    </PieChart>
                </ResponsiveContainer>
             </div>
             <div className="donut-center">
               <span>75%</span>
               <small>Spent</small>
             </div>
          </div>
        </div>

        {/* Goals List */}
        <div className="card medium-card goals-list">
          <div className="card-label">Active Goals</div>
          <div className="goal-item">
            <div className="goal-info">
              <span>Porsche 911</span>
              <span>$45k / $120k</span>
            </div>
            <div className="progress-bar"><div className="fill" style={{width: '35%'}}></div></div>
          </div>
          <div className="goal-item">
            <div className="goal-info">
              <span>Europe Trip</span>
              <span>$2k / $5k</span>
            </div>
            <div className="progress-bar"><div className="fill" style={{width: '40%'}}></div></div>
          </div>
          <div className="goal-item">
            <div className="goal-info">
              <span>Emergency Fund</span>
              <span>$10k / $10k</span>
            </div>
            <div className="progress-bar"><div className="fill done" style={{width: '100%'}}></div></div>
          </div>
        </div>

        {/* AI Insight */}
        <div className="card wide-card ai-card">
          <div className="ai-icon">✦</div>
          <div className="ai-text">
            <h3>Smart Insight</h3>
            <p>Based on your recurring bills, you could save <strong>$120/month</strong> by switching your internet provider.</p>
          </div>
        </div>
      </div>

      {/* --- SECTION 3: INVESTMENTS & MARKETS --- */}
      <div className="section-header">
        <h2>Investments</h2>
        <p>Portfolio performance & Watchlist.</p>
      </div>

      <div className="bento-grid-3">
        <div className="card tall-card portfolio">
           <div className="card-label">Portfolio Value</div>
           <div className="big-stat" style={{ fontSize: '2.5rem', fontWeight: 'bold', margin: '10px 0' }}>$42,050</div>
           <div style={{ width: '100%', height: '150px' }}>
            <ResponsiveContainer width="100%" height="100%">
                <LineChart data={investmentData}>
                <Tooltip contentStyle={{background:'#111', border:'1px solid #333', borderRadius:'8px'}} cursor={{stroke: '#333'}}/>
                <Line type="monotone" dataKey="val" stroke="#4ade80" strokeWidth={3} dot={false} />
                </LineChart>
            </ResponsiveContainer>
           </div>
           
           <div className="holdings" style={{ marginTop: '20px' }}>
             <div className="holding-row" style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #222' }}>
                 <span>AAPL</span><span className="green">+1.2%</span>
             </div>
             <div className="holding-row" style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #222' }}>
                 <span>TSLA</span><span style={{color: '#f87171'}}>-0.5%</span>
             </div>
             <div className="holding-row" style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0' }}>
                 <span>BTC</span><span className="green">+4.2%</span>
             </div>
           </div>
        </div>

        {/* Recent Transactions Table */}
        <div className="card wide-tall-card">
          <div className="card-label">Recent Transactions</div>
          <table className="txn-table">
            <thead>
              <tr>
                <th>Merchant</th>
                <th>Category</th>
                <th>Date</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>Netflix</td><td>Subscription</td><td>Oct 24</td><td>-$15.00</td></tr>
              <tr><td>Whole Foods</td><td>Groceries</td><td>Oct 23</td><td>-$142.50</td></tr>
              <tr><td>Shell Station</td><td>Transport</td><td>Oct 22</td><td>-$45.00</td></tr>
              <tr><td>Salary Deposit</td><td>Income</td><td>Oct 20</td><td className="green">+$4,200.00</td></tr>
              <tr><td>Spotify</td><td>Subscription</td><td>Oct 19</td><td>-$9.99</td></tr>
              <tr><td>Uber</td><td>Transport</td><td>Oct 18</td><td>-$24.50</td></tr>
              <tr><td>Apple Store</td><td>Tech</td><td>Oct 15</td><td>-$1,299.00</td></tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="footer-spacer" style={{ height: '100px' }}></div>
    </div>
  );
};

export default DashboardContent;