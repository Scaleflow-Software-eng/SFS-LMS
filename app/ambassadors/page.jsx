"use client"
import React from "react";
import Header from "@/components/Common/Header";
import Ambassadors from "@/components/Ambassadors/AmbassadorsPage";
import Footer from '@/components/Common/Footer'

const ambassadorpage = () =>
{
    return(

        <div>
            <Header/>
            <main className="pt-16">
                <Ambassadors/>
            </main>
            <Footer />
        </div>
    );
}

export default ambassadorpage;