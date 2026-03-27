"use client";
import React from "react";
import Header from "@/components/Common/Header";
import TestDaFLandingPage from "@/LandingPages/live/german/TestDaFLandingPage";
import Footer from "@/components/Common/Footer";

const TestDaFLivePage = () => {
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

export default TestDaFLivePage;

