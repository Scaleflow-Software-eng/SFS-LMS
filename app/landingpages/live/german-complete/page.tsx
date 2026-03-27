"use client";
import React from "react";
import Header from "@/components/Common/Header";
import GermanCompleteLandingPage from "@/LandingPages/live/german/GermanCompleteLandingPage";
import Footer from "@/components/Common/Footer";

const GermanCompleteLivePage = () => {
  return (
    <div>
      <Header />
      <main>
        <GermanCompleteLandingPage />
      </main>
      <Footer />
    </div>
  );
};

export default GermanCompleteLivePage;

