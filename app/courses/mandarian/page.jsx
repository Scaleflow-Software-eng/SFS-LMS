"use client";
import React from "react";
import Header from "@/components/Common/Header";
import Mandarin from "@/components/Courses/Mandarin/Mandarin";
import Footer from '@/components/Common/Footer'
const JapanesePage = () =>
{
    return(
        <div>
            <Header/>
            <main className="pt-16"> 
                <Mandarin/>
            </main>
            <Footer />
        </div>
    );
}

export default JapanesePage;