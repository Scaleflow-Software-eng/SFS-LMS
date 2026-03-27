"use client";
import Header from "@/components/Common/Header";
import LiveClassesLandingPage from "@/components/Learningpath/liveclasses";
import Footer from '@/components/Common/Footer';

const LiveClassesPage = () => {
  return (
    <div>
      <Header />
      <main> 
        <LiveClassesLandingPage />
      </main>
      <Footer/>
     </div>   
  )
}

export default LiveClassesPage;