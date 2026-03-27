"use client";
import React from "react";
import Header from "@/components/Common/Header";
import KidsLandingPage from "@/LandingPages/kids/KidsLandingPage";
import Footer from '@/components/Common/Footer';

const JapaneseKidsLivePage = () => {
  return (
    <div>
      <Header />
      <main> 
        <KidsLandingPage 
          language="Japanese"
          languageNative="日本語"
          colorScheme="purple"
          price="₹9,999"
          courseType="live"
        />
      </main>
      <Footer />
    </div>
  );
};

export default JapaneseKidsLivePage;

