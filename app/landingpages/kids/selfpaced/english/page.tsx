"use client";
import React from "react";
import Header from "@/components/Common/Header";
import KidsLandingPage from "@/LandingPages/kids/KidsLandingPage";
import Footer from '@/components/Common/Footer';

const EnglishKidsSelfPacedPage = () => {
  return (
    <div>
      <Header />
      <main> 
        <KidsLandingPage 
          language="English"
          languageNative="English"
          colorScheme="green"
          price="₹7,999"
          courseType="selfpaced"
        />
      </main>
      <Footer />
    </div>
  );
};

export default EnglishKidsSelfPacedPage;

