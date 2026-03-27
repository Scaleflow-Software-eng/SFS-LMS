"use client";
import React from "react";
import Header from "@/components/Common/Header";
import TefLandingPage from "@/LandingPages/TefLandingPage";
import Footer from '@/components/Common/Footer'
const TeflandingPage = () =>
{
    return(
        <div>
            <Header/>
            <main> 
                <TefLandingPage/>
            </main>
            <Footer />
        </div>
    );
}

export default TeflandingPage;