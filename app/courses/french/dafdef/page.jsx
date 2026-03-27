"use client";
import React from "react";
import Header from "@/components/Common/Header";
import Footer from '@/components/Common/Footer'
import DALFDELF from "@/components/Courses/French/DAF";
const FrenchPage = () =>
{
    return(
        <div>
            <Header/>
            <main className="pt-16"> 
                <DALFDELF/>
            </main>
            <Footer />
        </div>
    );
}

export default FrenchPage;