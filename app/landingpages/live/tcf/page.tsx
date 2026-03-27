"use client";
import React from "react";
import Header from "@/components/Common/Header";
import TCFLandingPage from "@/LandingPages/live/french/TCFLandingPage";
import Footer from '@/components/Common/Footer';

const TCFLivePage = () => {
  return (
    <div>
      <Header />
      <main> 
        <TCFLandingPage />
      </main>
      <Footer />
    </div>
  );
};

export default TCFLivePage;

