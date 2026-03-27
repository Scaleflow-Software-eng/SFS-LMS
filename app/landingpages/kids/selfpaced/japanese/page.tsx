"use client";
import React from "react";
import Header from "@/components/Common/Header";
import KidsLandingPage from "@/LandingPages/kids/KidsLandingPage";
import Footer from '@/components/Common/Footer';

const JapaneseKidsSelfPacedPage = () => {
  return (
    <div>
      <Header />
      <main> 
        <KidsLandingPage 
          language="Japanese"
          languageNative="日本語"
          colorScheme="purple"
          price="₹7,999"
          courseType="selfpaced"
        />
      </main>
      <Footer />
    </div>
  );
};

export default JapaneseKidsSelfPacedPage;

