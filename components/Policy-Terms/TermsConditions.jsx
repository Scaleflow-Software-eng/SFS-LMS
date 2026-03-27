"use client";

import React from "react";

export default function TermsAndConditions() {
  return (
    <section className="bg-gray-50 min-h-screen py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-4">
            Terms & Conditions
          </h1>
          <p className="text-lg text-gray-600">
            Please read these terms carefully before using My Language Guru services.
          </p>
        </div>

        {/* Content */}
        <div className="space-y-8 text-gray-700">
          {/* 1. Acceptance of Terms */}
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">1. Acceptance of Terms</h2>
            <p>
              By accessing or using My Language Guru ("MLG") services, including our website, mobile app, or courses, you agree to comply with and be bound by these Terms and Conditions.
            </p>
          </div>

          {/* 2. Services Description */}
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">2. Services Description</h2>
            <p>
              MLG provides online language learning courses, live classes, tutorials, and related educational content. We strive to provide accurate and up-to-date learning material, but results may vary based on individual effort.
            </p>
          </div>

          {/* 3. User Responsibilities */}
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">3. User Responsibilities</h2>
            <ul className="list-disc list-inside space-y-1">
              <li>You must provide accurate information when creating an account.</li>
              <li>You are responsible for maintaining the confidentiality of your login credentials.</li>
              <li>You agree not to misuse or disrupt MLG services or share content illegally.</li>
              <li>You must comply with all applicable local laws while using our services.</li>
            </ul>
          </div>

          {/* 4. Payment & Refund Policy */}
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">4. Payment & Refund Policy</h2>
            <p>
              Paid courses and subscriptions must be completed through our authorized payment gateways. All payments are final unless otherwise specified in the specific course refund policy.
            </p>
          </div>

          {/* 5. Intellectual Property */}
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">5. Intellectual Property</h2>
            <p>
              All content, including videos, images, texts, and software provided by MLG, is protected under copyright and intellectual property laws. You may not reproduce, distribute, or create derivative works without our prior written consent.
            </p>
          </div>

          {/* 6. Limitation of Liability */}
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">6. Limitation of Liability</h2>
            <p>
              MLG is not liable for any direct, indirect, incidental, or consequential damages arising from the use or inability to use our services. We do not guarantee specific learning outcomes.
            </p>
          </div>

          {/* 7. Termination */}
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">7. Termination</h2>
            <p>
              We reserve the right to suspend or terminate your account for violating these Terms or engaging in unlawful or harmful activity.
            </p>
          </div>

          {/* 8. Governing Law */}
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">8. Governing Law</h2>
            <p>
              These Terms are governed by the laws of India. Any disputes arising from these Terms or your use of MLG services will be subject to the exclusive jurisdiction of Indian courts.
            </p>
          </div>

          {/* 9. Changes to Terms */}
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">9. Changes to Terms</h2>
            <p>
              We may update these Terms periodically. Updates will be posted on this page with the effective date. Your continued use of MLG services after changes constitutes acceptance of the new Terms.
            </p>
          </div>

          {/* 10. Contact Information */}
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">10. Contact Information</h2>
            <p>
              If you have any questions or concerns regarding these Terms, please contact us at:
            </p>
            <p className="mt-2 font-semibold">
              Email: <a href="mailto:support@mylanguageguru.com" className="text-blue-600 underline">support@mylanguageguru.com</a>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
