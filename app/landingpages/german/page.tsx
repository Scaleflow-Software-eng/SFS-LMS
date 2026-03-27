"use client";
import Header from "@/components/Common/Header";
import GermanLandingPage from "@/LandingPages/GermanLandingPage";
import Footer from '@/components/Common/Footer'

// This page is for: /landingpages/german , NOT /landingpages/live/german
// If you need /landingpages/live/german, you must create
// src/app/landingpages/live/german/page.tsx and point it to the correct live landing component.
// Example:
// import GermanLiveLandingPage from "@/LandingPages/live/german/GermanLiveLandingPage";

const GermanPage = () => {
    return (
        <div>
            <Header/>
            <main> 
                <GermanLandingPage/>
            </main>
            <Footer />
        </div>
    );
}

export default GermanPage;