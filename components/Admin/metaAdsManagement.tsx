"use client";

import React, { useState } from "react";

const MetaAdsManagement = () => {
  const [pixelId, setPixelId] = useState("");
  const [status, setStatus] = useState<null | string>(null);

  // Simulate saving pixel (replace with API call in real usage)
  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    // TODO: Connect with backend/API call
    setStatus("Meta Pixel ID saved successfully!");
    setTimeout(() => setStatus(null), 2500);
  };

  return (
    <div className="max-w-lg mx-auto mt-12 bg-white rounded-lg shadow-md p-6">
      <h1 className="text-2xl font-bold text-blue-700 mb-2">Meta Ads / Pixel Management</h1>
      <p className="mb-4 text-gray-600">
        Enter your Meta Pixel ID below to enable Meta ads tracking and remarketing through Facebook/Meta platforms.
      </p>
      <form onSubmit={handleSave} className="space-y-4">
        <div>
          <label htmlFor="pixel" className="block font-semibold text-gray-700 mb-1">
            Meta Pixel ID
          </label>
          <input
            id="pixel"
            type="text"
            value={pixelId}
            disabled
            onChange={e => setPixelId(e.target.value)}
            // placeholder="e.g. 123456789012345"
            placeholder="Still Under Development"
            className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500"
            required
          />
        </div>
        <button
          type="submit"
          className="bg-blue-600 hover:bg-blue-700 text-white py-2 px-6 rounded transition font-semibold"
        >
          Save Pixel ID
        </button>
        {status && (
          <div className="mt-2 text-sm text-green-600 font-semibold">{status}</div>
        )}
      </form>
      {/* Pixel Preview */}
      {pixelId && (
        <div className="mt-6 bg-blue-50 border border-blue-100 rounded px-4 py-3">
          <div className="flex items-center">
            <svg className="w-5 h-5 text-blue-600 mr-2" fill="none" stroke="currentColor" strokeWidth={2}
                 viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M8 12h4M14 12h2" /></svg>
            <span className="font-bold">Pixel Preview:</span>
            <span className="ml-1 text-gray-700">{pixelId}</span>
          </div>
          <div className="mt-1 text-xs text-gray-500">
            (You can integrate this ID into your site for tracking conversions and events.)
          </div>
        </div>
      )}
      <div className="mt-8 text-xs text-gray-500">
        Need help? See{" "}
        <a
          href="https://www.facebook.com/business/help/952192354843755"
          className="text-blue-600 underline"
          target="_blank"
          rel="noopener noreferrer"
        >
          Meta Pixel documentation
        </a>{" "}
        for more info about Pixels and advertising.
      </div>
    </div>
  );
};

export default MetaAdsManagement;