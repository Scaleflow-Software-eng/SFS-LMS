"use client";
import React from "react";
import Header from "@/components/Common/Header";
import GoetheLandingPage from "@/LandingPages/live/german/GoetheLandingPage";
import Footer from '@/components/Common/Footer';

const GoetheLivePage = () => {
  return (
    <div>
      <Header />
      <main> 
        <GoetheLandingPage />
      </main>
      <Footer />
    </div>
  );
};

export default GoetheLivePage;

