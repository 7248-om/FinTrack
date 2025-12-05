import React from "react";
import Navbar from "../src/components/Navbar";
import DashboardHero from "../src/components/DashboardHero";
import DashboardContent from "../src/components/DashboardContent";

const Dashboard = () => {
    return (
        // Wrapper ensures background color consistency
        <div style={{ backgroundColor: "black", minHeight: "100vh" }}>
            <DashboardHero/>
            <DashboardContent/>
            <Navbar/>
        </div>
    );
};

export default Dashboard;