// Add 'Navigate' to this import line
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom"; 

import Home from "../pages/Home";
import DashboardPage from "../pages/Dashboard";
import Auth from "../pages/Auth";
import Transactions from "../pages/Transactions";
import SettingsPage from "../pages/SettingsPage";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        
        {/* The /* tells React Router that Auth has its own internal routes */}
        <Route path="/auth/*" element={<Auth />} />
        
        <Route path="/transactions" element={<Transactions />} />
        
        {/* Redirecting root paths to the nested auth paths */}
        <Route path="/login" element={<Navigate to="/auth/login" replace />} />
        <Route path="/signup" element={<Navigate to="/auth/signup" replace />} />
        <Route path="/forgot-password" element={<Navigate to="/auth/forgot-password" replace />} />

        <Route path="/settings" element={<SettingsPage />} />
      </Routes>
    </Router>
  );
}

export default App;