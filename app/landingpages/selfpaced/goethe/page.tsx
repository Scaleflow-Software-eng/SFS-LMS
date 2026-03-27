"use client";
import React from "react";
import Header from "@/components/Common/Header";
import GoetheLandingPage from "@/LandingPages/selfpaced/GoetheLandingPage";
import Footer from '@/components/Common/Footer';

const GoetheSelfpacedPage = () => {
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

export default GoetheSelfpacedPage;

