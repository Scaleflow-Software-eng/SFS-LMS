"use client";
import React from "react";
import Header from "@/components/Common/Header";
import FrenchLandingPage from "@/LandingPages/FrenchLandingPage";
import Footer from '@/components/Common/Footer'
const FrenchlandingPage = () =>
{
    return(
        <div>
            <Header/>
            <main> 
                <FrenchLandingPage/>
            </main>
            <Footer />
        </div>
    );
}

export default FrenchlandingPage;