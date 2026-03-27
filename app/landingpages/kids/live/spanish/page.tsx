"use client";
import React from "react";
import Header from "@/components/Common/Header";
import KidsLandingPage from "@/LandingPages/kids/KidsLandingPage";
import Footer from '@/components/Common/Footer';

const SpanishKidsLivePage = () => {
  return (
    <div>
      <Header />
      <main> 
        <KidsLandingPage 
          language="Spanish"
          languageNative="Español"
          colorScheme="red"
          price="₹9,999"
          courseType="live"
        />
      </main>
      <Footer />
    </div>
  );
};

export default SpanishKidsLivePage;

