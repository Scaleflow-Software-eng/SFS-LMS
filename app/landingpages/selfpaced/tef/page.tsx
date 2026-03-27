"use client";
import React from "react";
import Header from "@/components/Common/Header";
import TEFLandingPage from "@/LandingPages/selfpaced/TEFLandingPage";
import Footer from '@/components/Common/Footer';

const TEFSelfpacedPage = () => {
  return (
    <div>
      <Header />
      <main> 
        <TEFLandingPage />
      </main>
      <Footer />
    </div>
  );
};

export default TEFSelfpacedPage;

