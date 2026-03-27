import React from 'react';
import Header from '@/components/Common/Header';
import TermsAndConditions from '@/components/Policy-Terms/TermsConditions';
import Footer from '@/components/Common/Footer';

export default function TermsOfServicePage() {
  return (
    <div>
      <Header />
      <TermsAndConditions />
      <Footer/>
    </div>
  );
}