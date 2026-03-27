"use client";
import React from "react";
import Header from "@/components/Common/Header";
import KidsLandingPage from "@/LandingPages/kids/KidsLandingPage";
import Footer from '@/components/Common/Footer';

const MandarinKidsSelfPacedPage = () => {
  return (
    <div>
      <Header />
      <main> 
        <KidsLandingPage 
          language="Mandarin"
          languageNative="中文"
          colorScheme="red"
          price="₹7,999"
          courseType="selfpaced"
        />
      </main>
      <Footer />
    </div>
  );
};

export default MandarinKidsSelfPacedPage;

