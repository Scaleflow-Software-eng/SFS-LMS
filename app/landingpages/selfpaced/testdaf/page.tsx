"use client";
import React from "react";
import Header from "@/components/Common/Header";
import TestDaFLandingPage from "@/LandingPages/selfpaced/TestDaFLandingPage";
import Footer from '@/components/Common/Footer';

const TestDaFSelfpacedPage = () => {
  return (
    <div>
      <Header />
      <main> 
        <TestDaFLandingPage />
      </main>
      <Footer />
    </div>
  );
};

export default TestDaFSelfpacedPage;

