"use client";

import React from "react";

export default function PrivacyPolicies() {
  return (
    <section className="bg-gray-50 min-h-screen py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-4">
            Privacy Policy
          </h1>
          <p className="text-lg text-gray-600">
            Your privacy is important to us. Learn how we collect, use, and protect your information.
          </p>
        </div>

        {/* Content */}
        <div className="space-y-8 text-gray-700">
          {/* 1. Introduction */}
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">1. Introduction</h2>
            <p>
              At <span className="font-semibold">My Language Guru</span>, we respect your privacy and are committed to protecting your personal information. This Privacy Policy explains how we collect, use, and share information when you use our services.
            </p>
          </div>

          {/* 2. Information We Collect */}
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">2. Information We Collect</h2>
            <ul className="list-disc list-inside space-y-1">
              <li>Personal information: name, email, contact details.</li>
              <li>Account information: login credentials, profile details, preferences.</li>
              <li>Payment information: transaction data for course purchases (processed securely).</li>
              <li>Usage data: interactions with our website or app, IP address, device type.</li>
            </ul>
          </div>

          {/* 3. How We Use Your Information */}
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">3. How We Use Your Information</h2>
            <ul className="list-disc list-inside space-y-1">
              <li>To provide and improve our courses and services.</li>
              <li>To communicate important updates, course announcements, and promotions.</li>
              <li>To process payments and manage subscriptions.</li>
              <li>To personalize your experience and recommend content.</li>
              <li>To detect and prevent fraud or unauthorized activity.</li>
            </ul>
          </div>

          {/* 4. Sharing Your Information */}
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">4. Sharing Your Information</h2>
            <p>
              We do not sell your personal information. We may share your information with:
            </p>
            <ul className="list-disc list-inside space-y-1">
              <li>Service providers who help us deliver our services (e.g., payment processors, cloud hosting).</li>
              <li>Legal authorities if required by law or to protect our rights.</li>
              <li>Business partners with your consent for specific services or promotions.</li>
            </ul>
          </div>

          {/* 5. Cookies and Tracking */}
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">5. Cookies and Tracking</h2>
            <p>
              We use cookies and similar technologies to enhance your experience, analyze usage, and provide personalized content. You can manage your cookie preferences in your browser settings.
            </p>
          </div>

          {/* 6. Data Security */}
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">6. Data Security</h2>
            <p>
              We implement industry-standard security measures to protect your personal information from unauthorized access, alteration, or disclosure. However, no method of transmission over the internet or electronic storage is 100% secure.
            </p>
          </div>

          {/* 7. Your Rights */}
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">7. Your Rights</h2>
            <p>
              You have the right to:
            </p>
            <ul className="list-disc list-inside space-y-1">
              <li>Access and review the personal information we hold about you.</li>
              <li>Request corrections to your information.</li>
              <li>Request deletion of your data where applicable.</li>
              <li>Opt-out of marketing communications at any time.</li>
            </ul>
          </div>

          {/* 8. Changes to This Policy */}
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">8. Changes to This Policy</h2>
            <p>
              We may update this Privacy Policy periodically. Changes will be posted on this page with the effective date. We encourage you to review this page regularly.
            </p>
          </div>

          {/* 9. Contact Us */}
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">9. Contact Us</h2>
            <p>
              If you have any questions or concerns about this Privacy Policy, please contact us at:
            </p>
            <p className="mt-2 font-semibold">
              Email: <a href="mailto:privacy@mylanguageguru.com" className="text-blue-600 underline">privacy@mylanguageguru.com</a>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

 