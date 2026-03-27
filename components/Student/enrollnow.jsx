import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

const RazorpayKey = "YOUR_RAZORPAY_KEY_ID"; // TODO: Replace with your actual key

function loadRazorpayScript(src) {
  return new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = src;
    script.onload = () => {
      resolve(true);
    };
    script.onerror = () => {
      resolve(false);
    };
    document.body.appendChild(script);
  });
}

const EnrollNow = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const course = location.state?.course; // Pass course info while navigating

  const handlePayment = async () => {
    setLoading(true);

    const res = await loadRazorpayScript("https://checkout.razorpay.com/v1/checkout.js");
    if (!res) {
      alert("Razorpay SDK failed to load. Are you online?");
      setLoading(false);
      return;
    }

    // You will probably need to create an order from your backend for production use.
    // Here, we proceed with demo hardcoded values.
    const options = {
      key: RazorpayKey,
      amount: (course?.price || 100) * 100, // price in paise
      currency: "INR",
      name: course?.title || "Course Purchase",
      description: `Enrollment for ${course?.title || "Course"}`,
      image: "https://razorpay.com/logo.svg",
      handler: function (response) {
        // Handle post-payment logic here
        alert("Payment Successful! Payment ID: " + response.razorpay_payment_id);
        // Navigate or update enrollment here
        navigate("/student/dashboard", { replace: true });
      },
      prefill: {
        name: "Student Name",
        email: "student@email.com",
      },
      theme: {
        color: "#0366d6",
      },
    };

    const paymentObject = new window.Razorpay(options);
    paymentObject.open();
    setLoading(false);
  };

  return (
    <div style={{ maxWidth: 450, margin: "40px auto", background: "#fff", padding: 30, borderRadius: 8, boxShadow: "0 4px 24px #eee" }}>
      <h2>Enrollment Confirmation</h2>
      {course ? (
        <div>
          <p><strong>Course:</strong> {course.title}</p>
          <p><strong>Instructor:</strong> {course.instructor || "TBA"}</p>
          <p><strong>Price:</strong> ₹{course.price || 100}</p>
        </div>
      ) : (
        <p>Loading course details...</p>
      )}
      <button
        onClick={handlePayment}
        disabled={loading || !course}
        style={{
          marginTop: 16,
          background: "#36d57d",
          color: "#fff",
          padding: "12px 32px",
          border: "none",
          borderRadius: 5,
          cursor: "pointer",
          fontSize: 18,
        }}
      >
        {loading ? "Processing..." : "Pay & Enroll"}
      </button>
    </div>
  );
};

export default EnrollNow;
