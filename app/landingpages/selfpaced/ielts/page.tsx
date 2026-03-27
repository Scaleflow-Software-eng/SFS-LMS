"use client";
import React from "react";
import Header from "@/components/Common/Header";
import IELTSLandingPage from "@/LandingPages/selfpaced/IELTSLandingPage";
import Footer from '@/components/Common/Footer';

const IELTSSelfpacedPage = () => {
  return (
    <div>
      <Header />
      <main> 
        <IELTSLandingPage />
      </main>
      <Footer />
    </div>
  );
};

export default IELTSSelfpacedPage;

