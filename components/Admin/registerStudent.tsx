import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Button } from "../ui/button";

const API_BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL;

type RegisterStudentProps = {
  onSuccess?: (student: any) => void;
};

type RegisterStudentForm = {
  email: string;
  password: string;
  first_name: string;
  last_name: string;
  mobile_no: string;
  country: string;
  city: string;
  languages_interested: string[];
  learning_goals: string[];
  timezone: string;
};

const initialForm: RegisterStudentForm = {
  email: "",
  password: "",
  first_name: "",
  last_name: "",
  mobile_no: "",
  country: "",
  city: "",
  languages_interested: [],
  learning_goals: [],
  timezone: "",
};

const RegisterStudent: React.FC<RegisterStudentProps> = ({ onSuccess }) => {
  const router = useRouter();
  const [form, setForm] = useState<RegisterStudentForm>(initialForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
    setError(null);
    setSuccess(null);
  };

  const handleArrayChange = (
    e: React.ChangeEvent<HTMLTextAreaElement>,
    field: "languages_interested" | "learning_goals"
  ) => {
    const str = e.target.value;
    const arr = str
      .split(",")
      .map((v) => v.trim())
      .filter((v) => v.length > 0);
    setForm((prev) => ({
      ...prev,
      [field]: arr,
    }));
    setError(null);
    setSuccess(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    if (
      !form.email ||
      !form.password ||
      !form.first_name ||
      !form.last_name ||
      !form.mobile_no ||
      !form.country ||
      !form.city ||
      !form.timezone
    ) {
      setError("Please fill in all required fields.");
      setLoading(false);
      return;
    }

    try {
      const url = API_BASE_URL
        ? `${API_BASE_URL}/auth/register/student`
        : "/auth/register/student";

      const res = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...form,
          languages_interested: form.languages_interested.length > 0 ? form.languages_interested : undefined,
          learning_goals: form.learning_goals.length > 0 ? form.learning_goals : undefined,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || "Failed to register student.");
        setLoading(false);
        return;
      }
      setSuccess("Student registered successfully!");
      if (onSuccess) onSuccess(form);
      setForm(initialForm);
    } catch (err) {
      setError("Failed to register student.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="
        min-h-screen w-full flex items-center justify-center
        transition-colors duration-200 px-2 py-6
      "
      style={{ minHeight: "10vh" }}
    >
      <div
        className="
          w-full max-w-[1760px] bg-white dark:bg-slate-900/95 border border-gray-200 dark:border-slate-800
          rounded-2xl shadow-2xl overflow-hidden
          px-8 py-8
          relative
          transition-colors duration-200
        "
        style={{ maxWidth: "1760px" }}
      >
        <button
          type="button"
          onClick={() => router.back()}
          className="absolute left-4 top-5 flex items-center gap-2 text-xs font-medium
            text-gray-600 dark:text-slate-300 hover:text-gray-900 dark:hover:text-white 
            hover:bg-gray-100 dark:hover:bg-slate-800 px-2.5 py-1 rounded-full border border-gray-300 dark:border-slate-700
            transition
          "
        >
          <ArrowLeft className="w-3 h-3" />
          Back
        </button>

        <div className="mb-6 mt-8 text-center">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
            Register a New Student
          </h2>
          <p className="text-xs text-gray-500 dark:text-slate-400">
            Fill in the details below to create a new student account.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-row flex-wrap gap-x-8 gap-y-4 justify-center">
          {/* Column 1 */}
          <div className="flex flex-col gap-4 min-w-[270px] w-[270px]">
            <div>
              <label className="block mb-1 text-sm font-medium text-gray-800 dark:text-gray-200">
                First Name
              </label>
              <input
                type="text"
                name="first_name"
                value={form.first_name}
                onChange={handleInputChange}
                className="
                  w-full border border-gray-300 dark:border-slate-700 
                  bg-white dark:bg-slate-900/70 rounded-md px-3 py-2 
                  text-sm text-gray-900 dark:text-slate-100
                  placeholder-gray-400 dark:placeholder-slate-500
                  focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500
                  transition
                "
                placeholder="First name"
                required
              />
            </div>
            <div>
              <label className="block mb-1 text-sm font-medium text-gray-800 dark:text-gray-200">
                Last Name
              </label>
              <input
                type="text"
                name="last_name"
                value={form.last_name}
                onChange={handleInputChange}
                className="
                  w-full border border-gray-300 dark:border-slate-700 
                  bg-white dark:bg-slate-900/70 rounded-md px-3 py-2 
                  text-sm text-gray-900 dark:text-slate-100
                  placeholder-gray-400 dark:placeholder-slate-500
                  focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500
                  transition
                "
                placeholder="Last name"
                required
              />
            </div>
            <div>
              <label className="block mb-1 text-sm font-medium text-gray-800 dark:text-gray-200">
                Email
              </label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleInputChange}
                className="
                  w-full border border-gray-300 dark:border-slate-700 
                  bg-white dark:bg-slate-900/70 rounded-md px-3 py-2 
                  text-sm text-gray-900 dark:text-slate-100
                  placeholder-gray-400 dark:placeholder-slate-500
                  focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500
                  transition
                "
                placeholder="student@example.com"
                required
              />
            </div>
            <div>
              <label className="block mb-1 text-sm font-medium text-gray-800 dark:text-gray-200">
                City
              </label>
              <input
                type="text"
                name="city"
                value={form.city}
                onChange={handleInputChange}
                className="
                  w-full border border-gray-300 dark:border-slate-700 
                  bg-white dark:bg-slate-900/70 rounded-md px-3 py-2 
                  text-sm text-gray-900 dark:text-slate-100
                  placeholder-gray-400 dark:placeholder-slate-500
                  focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500
                  transition
                "
                placeholder="e.g. Mumbai"
                required
              />
            </div>
          </div>
          {/* Column 2 */}
          <div className="flex flex-col gap-4 min-w-[270px] w-[270px]">
            <div>
              <label className="block mb-1 text-sm font-medium text-gray-800 dark:text-gray-200">
                Password
              </label>
              <input
                type="password"
                name="password"
                value={form.password}
                onChange={handleInputChange}
                className="
                  w-full border border-gray-300 dark:border-slate-700 
                  bg-white dark:bg-slate-900/70 rounded-md px-3 py-2 
                  text-sm text-gray-900 dark:text-slate-100
                  placeholder-gray-400 dark:placeholder-slate-500
                  focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500
                  transition
                "
                placeholder="Minimum 6 characters"
                required
                minLength={6}
              />
            </div>
            <div>
              <label className="block mb-1 text-sm font-medium text-gray-800 dark:text-gray-200">
                Mobile Number
              </label>
              <input
                type="tel"
                name="mobile_no"
                value={form.mobile_no}
                onChange={handleInputChange}
                className="
                  w-full border border-gray-300 dark:border-slate-700 
                  bg-white dark:bg-slate-900/70 rounded-md px-3 py-2 
                  text-sm text-gray-900 dark:text-slate-100
                  placeholder-gray-400 dark:placeholder-slate-500
                  focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500
                  transition
                "
                placeholder="+91 9876543210"
                required
              />
            </div>
            <div>
              <label className="block mb-1 text-sm font-medium text-gray-800 dark:text-gray-200">
                Country
              </label>
              <input
                type="text"
                name="country"
                value={form.country}
                onChange={handleInputChange}
                className="
                  w-full border border-gray-300 dark:border-slate-700 
                  bg-white dark:bg-slate-900/70 rounded-md px-3 py-2 
                  text-sm text-gray-900 dark:text-slate-100
                  placeholder-gray-400 dark:placeholder-slate-500
                  focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500
                  transition
                "
                placeholder="India"
                required
              />
            </div>
          </div>
          {/* Column 3 */}
          <div className="flex flex-col gap-4 min-w-[270px] w-[270px]">
            <div>
              <label className="block mb-1 text-sm font-medium text-gray-800 dark:text-gray-200">
                Timezone
              </label>
              <input
                type="text"
                name="timezone"
                value={form.timezone}
                onChange={handleInputChange}
                className="
                  w-full border border-gray-300 dark:border-slate-700 
                  bg-white dark:bg-slate-900/70 rounded-md px-3 py-2 
                  text-sm text-gray-900 dark:text-slate-100
                  placeholder-gray-400 dark:placeholder-slate-500
                  focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500
                  transition
                "
                placeholder="e.g. Asia/Kolkata"
                required
              />
            </div>
            <div>
              <label className="block mb-1 text-sm font-medium text-gray-800 dark:text-gray-200">
                Languages Interested{" "}
                <span className="text-xs text-gray-400 dark:text-gray-400">(optional, comma separated)</span>
              </label>
              <textarea
                name="languages_interested"
                value={form.languages_interested.join(", ")}
                onChange={(e) => handleArrayChange(e, "languages_interested")}
                className="
                  w-full border border-gray-300 dark:border-slate-700 
                  bg-white dark:bg-slate-900/70 rounded-md px-3 py-2 
                  text-sm text-gray-900 dark:text-slate-100
                  placeholder-gray-400 dark:placeholder-slate-500
                  focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500
                  transition
                "
                placeholder="e.g. English, German, French"
                rows={2}
              />
            </div>
            <div>
              <label className="block mb-1 text-sm font-medium text-gray-800 dark:text-gray-200">
                Learning Goals{" "}
                <span className="text-xs text-gray-400 dark:text-gray-400">(optional, comma separated)</span>
              </label>
              <textarea
                name="learning_goals"
                value={form.learning_goals.join(", ")}
                onChange={(e) => handleArrayChange(e, "learning_goals")}
                className="
                  w-full border border-gray-300 dark:border-slate-700 
                  bg-white dark:bg-slate-900/70 rounded-md px-3 py-2 
                  text-sm text-gray-900 dark:text-slate-100
                  placeholder-gray-400 dark:placeholder-slate-500
                  focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500
                  transition
                "
                placeholder="e.g. Spoken English, Study Abroad, Corporate Training"
                rows={2}
              />
            </div>
          </div>

          {/* Call to actions/errors/messages column */}
          <div className="flex flex-col w-[270px] min-w-[270px] gap-4 items-center justify-between">
            <div className="w-full">
              {error && (
                <div className="text-xs text-red-600 dark:text-red-400 bg-red-100 dark:bg-red-900/30 border border-red-200 dark:border-red-700 rounded-md px-3 py-2 mt-1 mb-2">
                  {error}
                </div>
              )}
              {success && (
                <div className="text-xs text-emerald-600 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-700 rounded-md px-3 py-2 mt-1 mb-2">
                  {success}
                </div>
              )}

              <Button
                type="submit"
                className="w-full bg-sky-600 hover:bg-sky-700 dark:bg-sky-700 dark:hover:bg-sky-800 text-white font-semibold py-2 rounded-md text-sm shadow-lg disabled:opacity-60 disabled:cursor-not-allowed transition"
                disabled={loading}
              >
                {loading ? "Registering..." : "Register Student"}
              </Button>
            </div>
            <div className="mt-8 text-[11px] text-gray-400 dark:text-gray-500 text-center w-full">
              <div className="font-semibold mb-2">What you can add now:</div>
              <ul className="list-disc list-inside space-y-0.5 text-left inline-block">
                <li>Core details (name, email, mobile, country, city, timezone)</li>
                <li>Languages they are interested in</li>
                <li>Their learning goals for better course matching</li>
              </ul>
              <div className="mt-3 text-[10px]">
                Note: Enrollment into specific courses is handled separately from the admin dashboard.
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RegisterStudent;
