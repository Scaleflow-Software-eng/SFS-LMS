"use client";
import React from "react";
import Header from "@/components/Common/Header";
import IELTSLandingPage from "@/LandingPages/live/french/IELTSLandingPage";
import Footer from '@/components/Common/Footer';

const IELTSLivePage = () => {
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

export default IELTSLivePage;

