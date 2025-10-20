import React from "react";
import Navbar from "../src/components/Navbar";
import DashboardHero from "../src/components/DashboardHero";

const Dashboard = () => {
    return (
        <div>
            <DashboardHero/>
            <Navbar/>
        </div>
    );
};

export default Dashboard;