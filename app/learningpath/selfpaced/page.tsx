"use client";
import Header from "@/components/Common/Header";
import SelfPacedLandingPage from "@/components/Learningpath/selfpaced";
import Footer from '@/components/Common/Footer';

const SelfPacedPage = () => {
  return (
    <div>
      <Header />
      <main> 
        <SelfPacedLandingPage />
      </main>
      <Footer/>
     </div>   
  )
}

export default SelfPacedPage;