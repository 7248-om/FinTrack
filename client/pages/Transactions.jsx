import React from "react";
import Navbar from "../src/components/Navbar";
import TransactionsHero from "../src/components/TransactionsHero";
import TransactionsContent from "../src/components/TransactionsContent";
const Transactions = () => {
    return (
        <div>
            <TransactionsHero />
            <TransactionsContent />
            <Navbar />
        </div>
    );
};
export default Transactions;