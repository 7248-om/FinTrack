import React from "react";
import Navbar from "../src/components/Navbar";
import TransactionsHero from "../src/components/TransactionsHero";
import TransactionsContent from "../src/components/TransactionsContent";
import { useState } from "react";
const Transactions = () => {
    const [showNavbar, setShowNavbar] = useState(true);
    return (
        <div>
            <TransactionsHero />
            <TransactionsContent setShowNavbar={setShowNavbar} />
            {showNavbar && <Navbar />}
        </div>
    );
};
export default Transactions;
