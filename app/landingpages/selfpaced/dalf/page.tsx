"use client";
import React from "react";
import Header from "@/components/Common/Header";
import DALFLandingPage from "@/LandingPages/selfpaced/DALFLandingPage";
import Footer from '@/components/Common/Footer';

const DALFSelfpacedPage = () => {
  return (
    <div>
      <Header />
      <main> 
        <DALFLandingPage />
      </main>
      <Footer />
    </div>
  );
};

export default DALFSelfpacedPage;

