"use client";
import React from "react";
import Header from "@/components/Common/Header";
import DALFLandingPage from "@/LandingPages/live/french/DALFLandingPage";
import Footer from '@/components/Common/Footer';

const DALFLivePage = () => {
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

export default DALFLivePage;

