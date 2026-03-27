"use client"
import React from 'react'
import SignupPage from '@/components/Login/Signup'
import Header from '@/components/Common/Header'
import Footer from '@/components/Common/Footer'
const SignupPageWrapper = () => {
  return (
    <div className="pt-20 sm:pt-24">
      <Header />
      <SignupPage />
      <Footer />
    </div>
  )
}

export default SignupPageWrapper