import React, { useState } from "react";

interface FormData {
  fullName: string;
  email: string;
  phone: string;
  university: string;
  city: string;
  country: string;
  about: string;
  social: string;
}

const initialForm: FormData = {
  fullName: "",
  email: "",
  phone: "",
  university: "",
  city: "",
  country: "",
  about: "",
  social: "",
};

const BrandAmbassadorsForm: React.FC = () => {
  const [form, setForm] = useState<FormData>(initialForm);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const LeaadsAPI = `${process.env.NEXT_PUBLIC_BACKEND_URL}/leads/`;
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);
    setSuccess(false);

    try {
        const response = await fetch(LeaadsAPI, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                ...form,
                popupFormType: "brand_ambassador",
            }),
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data?.message || data?.detail || "Submission failed. Please try again.");
        }
        setSuccess(true);
        setForm(initialForm);
    } catch (err: any) {
      setError(err?.message || "Submission failed. Please try again.");
    } 
    finally {
        setIsSubmitting(false);
    }
  };

  return (
    <form
      className="bg-white rounded-2xl shadow-lg p-6 md:p-8 w-full max-w-xl"
      onSubmit={handleSubmit}
    >
      <h2 className="text-2xl font-bold mb-2 text-center text-indigo-700">
        Become an MLG Brand Ambassador
      </h2>
      <p className="text-center text-gray-600 mb-6 text-base">
        Apply and join our global Student Ambassador Program!
      </p>

      <div className="grid gap-4 mb-4">
        <input
          name="fullName"
          value={form.fullName}
          onChange={handleChange}
          className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-300"
          type="text"
          placeholder="Full Name"
          required
        />
        <input
          name="email"
          value={form.email}
          onChange={handleChange}
          className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-300"
          type="email"
          placeholder="Email Address"
          required
        />
        <input
          name="phone"
          value={form.phone}
          onChange={handleChange}
          className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-300"
          type="tel"
          placeholder="Phone Number"
          required
        />
        <input
          name="university"
          value={form.university}
          onChange={handleChange}
          className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-300"
          type="text"
          placeholder="College / University"
          required
        />
        <div className="flex gap-2">
          <input
            name="city"
            value={form.city}
            onChange={handleChange}
            className="w-1/2 border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-300"
            type="text"
            placeholder="City"
            required
          />
          <input
            name="country"
            value={form.country}
            onChange={handleChange}
            className="w-1/2 border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-300"
            type="text"
            placeholder="Country"
            required
          />
        </div>
        <textarea
          name="about"
          value={form.about}
          onChange={handleChange}
          className="w-full min-h-[72px] border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-300"
          placeholder="Tell us briefly why you're interested, any experience, etc."
          required
        />
        <input
          name="social"
          value={form.social}
          onChange={handleChange}
          className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-300"
          type="text"
          placeholder="Instagram, LinkedIn, or any social link"
        />
      </div>

      {error && (
        <div className="text-red-600 text-sm mt-2 mb-2 text-center">{error}</div>
      )}
      {success && (
        <div className="text-green-600 text-sm mt-2 mb-2 text-center">
          Thank you for applying! We will get in touch soon.
        </div>
      )}

      <button
        type="submit"
        className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg px-6 py-3 mt-2 transition-all disabled:opacity-60 disabled:cursor-not-allowed"
        disabled={isSubmitting}
      >
        {isSubmitting ? "Submitting..." : "Apply Now"}
      </button>
    </form>
  );
};

export default BrandAmbassadorsForm;
