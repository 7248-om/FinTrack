// Dashboard.jsx
import React from "react";
import Navbar from "../src/components/Navbar"; // Ensure path is correct
import DashboardHero from "../src/components/DashboardHero";
import DashboardContent from "../src/components/DashboardContent";

const Dashboard = () => {
    return (
        <div style={{ backgroundColor: "#000", minHeight: "100vh", position: "relative" }}>
            <Navbar/>
            <DashboardHero/>
            <DashboardContent/>
        </div>
    );
};

export default Dashboard;