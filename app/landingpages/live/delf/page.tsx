"use client";
import React from "react";
import Header from "@/components/Common/Header";
import DELFLandingPage from "@/LandingPages/live/french/DELFLandingPage";
import Footer from '@/components/Common/Footer';

const DELFLivePage = () => {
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

export default DELFLivePage;

