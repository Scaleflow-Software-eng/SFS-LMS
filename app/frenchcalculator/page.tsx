"use client";
import React from "react";
import FreeFrenchCalculator from "@/Calculator/FreeCalculator";
import Header from "@/components/Common/Header";
import Footer from "@/components/Common/Footer";

const FrenchCalculatorPage = () => {
    return (
        <div>
            <Header />
            <main>
                <FreeFrenchCalculator />
            </main>
            <Footer />
        </div>
    );
};

export default FrenchCalculatorPage;