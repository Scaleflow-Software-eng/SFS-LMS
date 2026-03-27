"use client";
import React from "react";
import Header from "@/components/Common/Header";
import KidsLandingPage from "@/LandingPages/kids/KidsLandingPage";
import Footer from '@/components/Common/Footer';

const FrenchKidsSelfPacedPage = () => {
  return (
    <div>
      <Header />
      <main> 
        <KidsLandingPage 
          language="French"
          languageNative="Français"
          colorScheme="blue"
          price="₹7,999"
          courseType="selfpaced"
        />
      </main>
      <Footer />
    </div>
  );
};

export default FrenchKidsSelfPacedPage;

