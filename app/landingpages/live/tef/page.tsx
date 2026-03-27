"use client";
import React from "react";
import Header from "@/components/Common/Header";
import TEFLandingPage from "@/LandingPages/live/french/TEFLandingPage";
import Footer from '@/components/Common/Footer';

const TEFLivePage = () => {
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

export default TEFLivePage;

