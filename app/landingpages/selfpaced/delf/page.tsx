"use client";
import React from "react";
import Header from "@/components/Common/Header";
import DELFLandingPage from "@/LandingPages/selfpaced/DELFLandingPage";
import Footer from '@/components/Common/Footer';

const DELFSelfpacedPage = () => {
  return (
    <div>
      <Header />
      <main> 
        <DELFLandingPage />
      </main>
      <Footer />
    </div>
  );
};

export default DELFSelfpacedPage;

