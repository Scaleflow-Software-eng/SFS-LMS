"use client";
import React from "react";
import Header from "@/components/Common/Header";
import TCFLandingPage from "@/LandingPages/selfpaced/TCFLandingPage";
import Footer from '@/components/Common/Footer';

const TCFSelfpacedPage = () => {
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

export default TCFSelfpacedPage;

