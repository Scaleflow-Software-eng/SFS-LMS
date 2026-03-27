"use client";
import React, { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";

const API_BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL;

// Helper: load razorpay script
function loadRazorpay(src: string) {
  return new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = src;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

type Course = {
  id: number | string;
  title: string;
  description: string;
  imageSrc?: string;
  icon?: string;
  students?: string;
  rating?: string;
  link?: string;
  gradient?: string;
  // Allow additional fields for live class context
  liveBatchTime?: string;
  liveBatchStart?: string;
  mentorName?: string;
  features?: string[];
  price?: number;
};

const fallbackCourses: Course[] = [
  {
    id: 1,
    title: "French A1-C1 Live Classes",
    description:
      "Small group interactive classes with French mentors. Includes AI + teacher feedback and tailored learning plan.",
    icon: "🇫🇷",
    students: "500+",
    rating: "4.95",
    link: "/courses/french-live",
    gradient: "from-pink-400 to-pink-700",
    features: [
      "Live small-group classes with mentor",
      "Interactive AI-powered feedback and practice",
      "Personalized curriculum and learning plan",
      "Official certification upon completion",
    ],
    price: 499,
    mentorName: "Mentor Claire",
    liveBatchTime: "Mon/Wed/Fri 7-8pm IST",
    liveBatchStart: "1 July 2024",
  },
  {
    id: 2,
    title: "German Live Mastery Batch",
    description:
      "Join German live cohorts and get real progress through teacher guidance, practice and certification.",
    icon: "🇩🇪",
    students: "300+",
    rating: "4.92",
    link: "/courses/german-live",
    gradient: "from-red-400 to-gray-500",
    features: [
      "Teacher-led live sessions",
      "Practice groups & assignments",
      "Personal language coach",
      "Certification on completion",
    ],
    price: 699,
    mentorName: "Mentor Jonas",
    liveBatchTime: "Tue/Thu 8-9pm IST",
    liveBatchStart: "10 July 2024",
  },
  {
    id: 3,
    title: "IELTS Prep (Live & Guided)",
    description:
      "Live IELTS prep with expert trainers, live mocks, feedback, and group support.",
    icon: "🎯",
    students: "700+",
    rating: "4.98",
    link: "/courses/ielts-live",
    gradient: "from-violet-400 to-pink-400",
    features: [
      "Live mock tests & reviews",
      "Group feedback sessions",
      "Official teaching material",
      "Personalized preparation plan",
    ],
    price: 599,
    mentorName: "Trainer Priya",
    liveBatchTime: "Sat/Sun 10-12am IST",
    liveBatchStart: "5 July 2024",
  },
];

const CourseEnrollment: React.FC = () => {
  const searchParams = useSearchParams();
  const courseIdParam = searchParams.get("courseId");

  const [course, setCourse] = useState<Course | null>(null);
  const [loadingCourse, setLoadingCourse] = useState(true);

  // Track if this enrollment is coming from liveclasses.tsx
  const [isLiveClass, setIsLiveClass] = useState(false);

  // Handle form data
  const [form, setForm] = useState({
    name: "",
    email: "",
    number: "",
    language: "",
  });
  const [loading, setLoading] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;
    const fetchCourse = async () => {
      if (!courseIdParam) {
        setCourse(null);
        setLoadingCourse(false);
        return;
      }

      // Detect if the query param matches an entry from liveclasses.tsx's Enroll In Class
      // For now, treat fallbackCourses IDs as the live class pool.
      // @file_context_1: the query sent is { courseId: course.id } from liveclasses
      let fallback = fallbackCourses.find(c => String(c.id) === String(courseIdParam));
      setIsLiveClass(!!fallback);

      // Try API
      try {
        const res = await fetch(`${API_BASE_URL}/courses/${courseIdParam}`);
        if (res.ok) {
          const data = await res.json();
          if (isMounted) {
            // data.course may not include enriched fallback data (like mentor/timings).
            // If this was a live class, merge fallback info (from fallbackCourses), prefer API where present.
            if (fallback) {
              setCourse({
                ...fallback,
                ...(data.course || {}),
                // Always apply below for liveclasses landing: allow merged fields from both sources.
                mentorName: data.course?.mentorName || fallback.mentorName,
                liveBatchTime: data.course?.liveBatchTime || fallback.liveBatchTime,
                liveBatchStart: data.course?.liveBatchStart || fallback.liveBatchStart,
                features: data.course?.features || fallback.features,
                price: data.course?.price || fallback.price,
                students: data.course?.students || fallback.students,
                rating: data.course?.rating || fallback.rating,
              });
            } else {
              setCourse(data.course ?? null);
            }
            setLoadingCourse(false);
          }
        } else {
          // fallback to hardcoded courses
          setCourse(fallback || null);
          setLoadingCourse(false);
        }
      } catch {
        setCourse(fallback || null);
        setLoadingCourse(false);
      }
    };
    fetchCourse();
    return () => { isMounted = false };
    // eslint-disable-next-line
  }, [courseIdParam]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    if (!form.name || !form.email || !form.number || !form.language) {
      setError("Please fill all the details.");
      setLoading(false);
      return;
    }

    try {
      // Add lead to DB, now include course id & (optionally) live class info
      const leadPayload: any = {
        ...form,
        courseId: courseIdParam,
      };
      if (isLiveClass && course) {
        leadPayload.liveBatchTime = course.liveBatchTime;
        leadPayload.liveBatchStart = course.liveBatchStart;
      }

      const leadRes = await fetch(`${API_BASE_URL}/leads`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(leadPayload),
      });

      if (!leadRes.ok)
        throw new Error("Error saving your details. Please try again.");

      // Payment: use course.price (fallback to 499)
      const amount = course?.price
        ? Number(course.price) * 100
        : 49900;

      const orderResponse = await fetch(
        `${API_BASE_URL}/payments/create-order`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ amount }),
        }
      );
      const orderData = await orderResponse.json();

      if (!orderResponse.ok || !orderData.id)
        throw new Error("Payment initiation failed.");

      const res = await loadRazorpay(
        "https://checkout.razorpay.com/v1/checkout.js"
      );
      if (!res) {
        setError("Unable to load payment gateway.");
        setLoading(false);
        return;
      }

      const options: any = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: orderData.amount,
        currency: orderData.currency || "INR",
        name: "LingoYug",
        description: course ? course.title : "Course Enrollment",
        order_id: orderData.id,
        prefill: {
          name: form.name,
          email: form.email,
          contact: form.number,
        },
        notes: {
          courseId: courseIdParam,
          courseTitle: course?.title,
          ...(isLiveClass && course ? {
            batchTime: course.liveBatchTime,
            batchStart: course.liveBatchStart,
            mentor: course.mentorName,
          } : {}),
        },
        handler: async function (response: any) {
          setPaymentSuccess(true);
          setLoading(false);
          // Optional: save payment info for live class
        },
        theme: { color: "#f59e42" },
        modal: {
          ondismiss: () => setLoading(false),
        },
      };

      // @ts-ignore
      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err: any) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (paymentSuccess) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-b from-pink-50 to-white">
        <div className="bg-white p-10 rounded-lg shadow-lg text-center max-w-md w-full">
          <h2 className="text-2xl font-bold text-green-600 mb-2">
            Enrollment Successful!
          </h2>
          <p className="text-gray-700 mb-3">
            Thank you for enrolling. We have received your details and payment.
          </p>
          <a href="/" className="inline-block mt-4 text-blue-600 underline">
            Go to Home
          </a>
        </div>
      </div>
    );
  }

  if (loadingCourse) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-pink-50 to-white">
        <div className="text-pink-700 text-xl font-bold animate-pulse">Loading course information...</div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-b from-pink-50 to-white">
        <div className="bg-white p-10 rounded-lg shadow-lg text-center max-w-md w-full">
          <h2 className="text-2xl font-bold text-red-600 mb-2">
            Course Not Found!
          </h2>
          <p className="text-gray-700 mb-3">
            Sorry, we couldn't load the course details. Please try from the <a className="text-blue-600 underline" href="/learning/live">live classes page</a>.
          </p>
        </div>
      </div>
    );
  }

  // Enriched display for live classes coming from liveclasses.tsx
  const showLiveInfo = isLiveClass && (course.liveBatchTime || course.liveBatchStart || course.mentorName);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-b from-pink-50 to-white py-8">
      <div className="bg-white p-8 rounded-lg shadow-lg max-w-2xl w-full space-y-6">
        {/* Course Overview */}
        <div className="flex flex-col sm:flex-row items-center gap-6 border-b pb-6">
          <div
            className={`flex-shrink-0 w-20 h-20 rounded-full flex items-center justify-center text-5xl font-normal ${
              course.gradient
                ? `bg-gradient-to-br ${course.gradient} text-white`
                : "bg-pink-100 text-pink-600"
            }`}
          >
            {course.imageSrc ? (
              <img
                src={course.imageSrc}
                alt={course.title}
                className="w-full h-full object-cover rounded-full"
              />
            ) : (
              <span>{course.icon ?? "🎓"}</span>
            )}
          </div>
          <div className="flex-1 text-center sm:text-left">
            <h2 className="text-2xl font-bold text-pink-700">{course.title}</h2>
            <p className="text-gray-600 text-base mt-1">{course.description}</p>
            <div className="flex flex-wrap gap-2 mt-2 justify-center sm:justify-start">
              {course.students && (
                <span className="inline-flex gap-1 items-center bg-pink-100 text-pink-700 text-xs rounded-full px-3 py-1">
                  👨‍🎓 {course.students} Students
                </span>
              )}
              {course.rating && (
                <span className="inline-flex gap-1 items-center bg-yellow-100 text-yellow-800 text-xs rounded-full px-3 py-1">
                  ⭐ {course.rating}
                </span>
              )}
            </div>
            {/* If enrollment came from liveclasses.tsx and batch data exists, highlight batch info */}
            {showLiveInfo && (
              <div className="mt-3 flex flex-col items-center sm:items-start space-y-1 sm:space-y-0 sm:flex-row sm:space-x-4">
                {course.liveBatchStart && (
                  <span className="inline-block bg-green-50 text-green-700 px-3 py-1 rounded text-xs font-medium border border-green-200">
                    <span className="font-bold">Batch Starts:</span> {course.liveBatchStart}
                  </span>
                )}
                {course.liveBatchTime && (
                  <span className="inline-block bg-blue-50 text-blue-700 px-3 py-1 rounded text-xs font-medium border border-blue-200">
                    <span className="font-bold">Timings:</span> {course.liveBatchTime}
                  </span>
                )}
                {course.mentorName && (
                  <span className="inline-block bg-yellow-50 text-yellow-700 px-3 py-1 rounded text-xs font-medium border border-yellow-200">
                    <span className="font-bold">Mentor:</span> {course.mentorName}
                  </span>
                )}
              </div>
            )}
            {/* Show price if available */}
            {"price" in course && course.price && (
              <div className="mt-3 text-lg text-pink-700 font-bold">
                ₹{(course.price as number).toLocaleString()}&nbsp;<span className="text-sm font-medium text-gray-500">/one-time</span>
              </div>
            )}
          </div>
        </div>

        {/* What you'll get */}
        <div className="mb-2">
          <h3 className="text-lg font-semibold text-gray-800 mb-2">
            What you'll get:
          </h3>
          <ul className="list-disc pl-5 text-gray-700 space-y-1">
            {Array.isArray(course.features) && course.features.length > 0
              ? course.features.map((f: string, idx: number) => (
                  <li key={idx}>{f}</li>
                ))
              : (
                  <>
                    <li>Live small-group classes with mentor</li>
                    <li>Interactive AI-powered feedback and practice</li>
                    <li>Personalized curriculum and learning plan</li>
                    <li>Official certification upon completion</li>
                  </>
                )}
          </ul>
        </div>

        {/* Enrollment Form */}
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div>
            <label className="block font-medium text-gray-700 mb-1">
              Name
            </label>
            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              className="w-full border border-gray-300 px-3 py-2 rounded focus:outline-pink-600"
              required
            />
          </div>
          <div>
            <label className="block font-medium text-gray-700 mb-1">
              Email
            </label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              className="w-full border border-gray-300 px-3 py-2 rounded focus:outline-pink-600"
              required
            />
          </div>
          <div>
            <label className="block font-medium text-gray-700 mb-1">
              Phone Number
            </label>
            <input
              type="tel"
              name="number"
              value={form.number}
              onChange={handleChange}
              className="w-full border border-gray-300 px-3 py-2 rounded focus:outline-pink-600"
              required
              pattern="[0-9]{10}"
              maxLength={10}
            />
          </div>
          <div>
            <label className="block font-medium text-gray-700 mb-1">
              Language
            </label>
            <select
              name="language"
              value={form.language}
              onChange={handleChange}
              className="w-full border border-gray-300 px-3 py-2 rounded focus:outline-pink-600"
              required
            >
              <option value="">--Select language--</option>
              {/* Offer language name based on course if present; otherwise list common options */}
              {/* If liveclass context, put the course title as primary option */}
              {isLiveClass && (
                <option value={course.title}>{course.title}</option>
              )}
              {!isLiveClass && (
                <>
                  <option value="French">French</option>
                  <option value="German">German</option>
                  <option value="IELTS">IELTS</option>
                </>
              )}
            </select>
          </div>
          {error && (
            <p className="text-red-500 text-sm">{error}</p>
          )}
          <button
            type="submit"
            className="w-full py-2 bg-gradient-to-r from-pink-500 to-pink-600 text-white font-semibold rounded hover:shadow-lg transition-all"
            disabled={loading}
          >
            {loading
              ? "Processing..."
              : (
                isLiveClass
                  ? ("Pay & Enroll in Live Batch")
                  : "Pay & Enroll Now"
              )
            }
          </button>
        </form>
      </div>
    </div>
  );
};

export default CourseEnrollment;