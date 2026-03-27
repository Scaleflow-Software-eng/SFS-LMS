"use client";
import React from "react";
import Header from "@/components/Common/Header";
import Footer from '@/components/Common/Footer'
import MandarianLandingPage from "@/LandingPages/MandarianLandingPage";
const MandarianlandingPage = () =>
{
    return(
        <div>
            <Header/>
            <main> 
                <MandarianLandingPage/>
            </main>
            <Footer />
        </div>
    );
}

export default MandarianlandingPage;