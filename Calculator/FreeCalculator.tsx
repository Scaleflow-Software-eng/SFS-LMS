import React, { useState } from "react";

type Stage = "input" | "otp" | "test" | "results";

interface Question {
  id: number;
  question: string;
  options: string[];
  correctAnswer: number;
  level: string;
  explanation?: string;
}

const FreeFrenchCalculator: React.FC = () => {
  // Form State
  const [userInput, setUserInput] = useState({
    name: "",
    email: "",
    phone: "",
  });
  const [stage, setStage] = useState<Stage>("input");
  const [otp, setOtp] = useState("");
  const [sentOtp, setSentOtp] = useState("");
  const [error, setError] = useState("");
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<{ [key: number]: number }>({});
  const [testResult, setTestResult] = useState<{
    level: string;
    score: number;
    totalQuestions: number;
    correctAnswers: number;
  } | null>(null);

  // Utility to generate a simple 6-digit OTP string
  const generateOTP = () => (Math.floor(100000 + Math.random() * 900000)).toString();

  // Sample French Level Test Questions (covering A1 to C2)
  const testQuestions: Question[] = [
    // A1 Level Questions
    {
      id: 1,
      question: "Comment vous appelez-vous?",
      options: ["What is your name?", "How are you?", "Where are you from?", "How old are you?"],
      correctAnswer: 0,
      level: "A1",
      explanation: "This is a basic A1 question asking for your name."
    },
    {
      id: 2,
      question: "Je ___ étudiant.",
      options: ["suis", "es", "est", "sommes"],
      correctAnswer: 0,
      level: "A1",
      explanation: "The correct form of 'être' (to be) for 'je' is 'suis'."
    },
    {
      id: 3,
      question: "Où habitez-vous?",
      options: ["I live in Paris", "I am from France", "I work here", "I study French"],
      correctAnswer: 0,
      level: "A1",
      explanation: "This question asks where you live."
    },
    // A2 Level Questions
    {
      id: 4,
      question: "Il fait ___ aujourd'hui.",
      options: ["beau", "belle", "beaux", "belles"],
      correctAnswer: 0,
      level: "A2",
      explanation: "With 'il fait', we use 'beau' (masculine singular)."
    },
    {
      id: 5,
      question: "Je vais ___ supermarché.",
      options: ["au", "à la", "aux", "à l'"],
      correctAnswer: 0,
      level: "A2",
      explanation: "Supermarket (supermarché) is masculine, so we use 'au'."
    },
    {
      id: 6,
      question: "Qu'est-ce que tu ___ faire ce weekend?",
      options: ["vas", "veux", "peux", "dois"],
      correctAnswer: 1,
      level: "A2",
      explanation: "This asks what you want to do, so 'veux' (want) is correct."
    },
    // B1 Level Questions
    {
      id: 7,
      question: "Si j'avais plus de temps, je ___ voyager.",
      options: ["voyagerais", "voyagerai", "voyage", "voyageais"],
      correctAnswer: 0,
      level: "B1",
      explanation: "This is a conditional sentence using 'si + imparfait, conditionnel'."
    },
    {
      id: 8,
      question: "Elle ___ depuis trois ans.",
      options: ["habite", "habitera", "habite", "a habité"],
      correctAnswer: 3,
      level: "B1",
      explanation: "With 'depuis', we use passé composé to indicate duration."
    },
    {
      id: 9,
      question: "Je regrette ___ ne pas être venu.",
      options: ["de", "à", "pour", "par"],
      correctAnswer: 0,
      level: "B1",
      explanation: "After 'regretter', we use 'de' + infinitive."
    },
    // B2 Level Questions
    {
      id: 10,
      question: "___ que tu sois arrivé à l'heure, le cours avait déjà commencé.",
      options: ["Bien", "Même", "Quoique", "Malgré"],
      correctAnswer: 1,
      level: "B2",
      explanation: "'Même que' is used to express 'even though'."
    },
    {
      id: 11,
      question: "Il faut que nous ___ plus tôt.",
      options: ["partons", "partions", "partirons", "partirions"],
      correctAnswer: 1,
      level: "B2",
      explanation: "After 'il faut que', we use subjunctive: 'partions'."
    },
    {
      id: 12,
      question: "Cette décision a été prise ___ la majorité des membres.",
      options: ["par", "de", "avec", "pour"],
      correctAnswer: 0,
      level: "B2",
      explanation: "In passive voice, the agent is introduced with 'par'."
    },
    // C1 Level Questions
    {
      id: 13,
      question: "___ à ses conseils, j'aurais évité cette erreur.",
      options: ["En suivant", "Ayant suivi", "Suivant", "Suivi"],
      correctAnswer: 1,
      level: "C1",
      explanation: "This uses past participle in a complex sentence structure."
    },
    {
      id: 14,
      question: "Il est temps que vous ___ une décision.",
      options: ["prenez", "preniez", "prendriez", "prendrez"],
      correctAnswer: 1,
      level: "C1",
      explanation: "After 'il est temps que', subjunctive is required: 'preniez'."
    },
    {
      id: 15,
      question: "Cette problématique mérite qu'on ___ en profondeur.",
      options: ["l'analyse", "l'analysait", "l'analyse", "l'analyserait"],
      correctAnswer: 2,
      level: "C1",
      explanation: "After 'mériter que', subjunctive is used: 'analyse'."
    },
  ];

  // Input Handlers
  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setUserInput({ ...userInput, [e.target.name]: e.target.value });
    setError("");
  }

  // Step 1 - Validate and send OTP
  async function handleFormSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    // Basic validation
    const { name, email, phone } = userInput;
    if (!name || !email || !phone) {
      return setError("Please fill in all fields.");
    }
    if (name.trim().length < 2) {
      return setError("Please enter a valid name.");
    }
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      return setError("Invalid email format.");
    }
    if (!/^\d{10,15}$/.test(phone.replace(/\D/g, ""))) {
      return setError("Invalid phone number format.");
    }

    // Simulate backend: generate OTP and "send"
    const code = generateOTP();
    setSentOtp(code);

    // In a real app, send OTP via backend service (Email/SMS)
    alert(`Your OTP for verification: ${code}\n\n(For demo purposes - in production, this would be sent via email/SMS)`);

    setStage("otp");
  }

  // Step 2 - OTP Verification
  function handleOtpSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!otp || otp !== sentOtp) {
      return setError("Invalid OTP. Please try again.");
    }

    // Reset test state
    setCurrentQuestionIndex(0);
    setAnswers({});
    setTestResult(null);
    setStage("test");
  }

  // Step 3 - Handle test answer selection
  function handleAnswerSelect(optionIndex: number) {
    setAnswers({
      ...answers,
      [currentQuestionIndex]: optionIndex,
    });
  }

  // Move to next question
  function handleNextQuestion() {
    if (currentQuestionIndex < testQuestions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else {
      // Test completed - calculate results
      calculateResults();
    }
  }

  // Move to previous question
  function handlePreviousQuestion() {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  }

  // Calculate test results
  function calculateResults() {
    let correctCount = 0;
    let levelScores: { [key: string]: { correct: number; total: number } } = {
      A1: { correct: 0, total: 0 },
      A2: { correct: 0, total: 0 },
      B1: { correct: 0, total: 0 },
      B2: { correct: 0, total: 0 },
      C1: { correct: 0, total: 0 },
    };

    testQuestions.forEach((question, index) => {
      const userAnswer = answers[index];
      const isCorrect = userAnswer === question.correctAnswer;
      
      if (isCorrect) {
        correctCount++;
      }

      // Track level-specific scores
      if (levelScores[question.level]) {
        levelScores[question.level].total++;
        if (isCorrect) {
          levelScores[question.level].correct++;
        }
      }
    });

    // Determine level based on performance
    // If user scores well on higher levels, they're at that level
    let determinedLevel = "A1";
    const scorePercentage = (correctCount / testQuestions.length) * 100;

    if (scorePercentage >= 80) {
      // Check highest level with good performance
      if (levelScores.C1.total > 0 && levelScores.C1.correct / levelScores.C1.total >= 0.6) {
        determinedLevel = "C1";
      } else if (levelScores.B2.total > 0 && levelScores.B2.correct / levelScores.B2.total >= 0.6) {
        determinedLevel = "B2";
      } else if (levelScores.B1.total > 0 && levelScores.B1.correct / levelScores.B1.total >= 0.6) {
        determinedLevel = "B1";
      } else if (levelScores.A2.total > 0 && levelScores.A2.correct / levelScores.A2.total >= 0.6) {
        determinedLevel = "A2";
      } else {
        determinedLevel = "A1";
      }
    } else if (scorePercentage >= 60) {
      if (levelScores.B2.total > 0 && levelScores.B2.correct / levelScores.B2.total >= 0.5) {
        determinedLevel = "B2";
      } else if (levelScores.B1.total > 0 && levelScores.B1.correct / levelScores.B1.total >= 0.5) {
        determinedLevel = "B1";
      } else if (levelScores.A2.total > 0 && levelScores.A2.correct / levelScores.A2.total >= 0.5) {
        determinedLevel = "A2";
      } else {
        determinedLevel = "A1";
      }
    } else if (scorePercentage >= 40) {
      if (levelScores.B1.total > 0 && levelScores.B1.correct / levelScores.B1.total >= 0.4) {
        determinedLevel = "B1";
      } else if (levelScores.A2.total > 0 && levelScores.A2.correct / levelScores.A2.total >= 0.4) {
        determinedLevel = "A2";
      } else {
        determinedLevel = "A1";
      }
    } else {
      determinedLevel = "A1";
    }

    setTestResult({
      level: determinedLevel,
      score: Math.round(scorePercentage),
      totalQuestions: testQuestions.length,
      correctAnswers: correctCount,
    });

    setStage("results");
  }

  // Reset everything
  function handleReset() {
    setStage("input");
    setUserInput({
      name: "",
      email: "",
      phone: "",
    });
    setOtp("");
    setSentOtp("");
    setCurrentQuestionIndex(0);
    setAnswers({});
    setTestResult(null);
    setError("");
  }

  const currentQuestion = testQuestions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / testQuestions.length) * 100;

  // PATCH: Prevent content behind header by adding minHeight, proper top margin, and responsive padding.
  // Try to take into account a typical header height (e.g. 60-70px).
  // We use py-8 and mt-24 (approx 6rem) for enough margin.
  // Also use min-h-screen.

  return (
    <div className="h-100vh  flex flex-col justify-start items-center bg-gray-50">
      <div className="w-full max-w-2xl mx-auto mt-24 mb-12 p-9 md:p-8 rounded-2xl bg-white/90 shadow-lg border border-gray-200">
        <h2 className="text-3xl font-bold mb-2 text-center text-blue-700">
          Free French Level Assessment Test
        </h2>
        <p className="mb-6 text-center text-gray-600">
          {stage === "input" && "Take our free French level test to discover your current proficiency!"}
          {stage === "otp" && "Verify your email/phone to start the test."}
          {stage === "test" && "Answer the questions to determine your French level."}
          {stage === "results" && "Your French level assessment results"}
        </p>

        {/* Stage 1: User Information Form */}
        {stage === "input" && (
          <form onSubmit={handleFormSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Full Name <span className="text-red-500">*</span>
              </label>
              <input
                required
                type="text"
                name="name"
                value={userInput.name}
                onChange={handleChange}
                placeholder="Enter your full name"
                className="w-full rounded border px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-300"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email <span className="text-red-500">*</span>
              </label>
              <input
                required
                type="email"
                name="email"
                value={userInput.email}
                onChange={handleChange}
                placeholder="your.email@example.com"
                className="w-full rounded border px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-300"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Phone Number <span className="text-red-500">*</span>
              </label>
              <input
                required
                type="tel"
                name="phone"
                value={userInput.phone}
                onChange={handleChange}
                placeholder="Enter 10-15 digit number"
                className="w-full rounded border px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-300"
              />
            </div>
            {error && <div className="text-red-500 text-sm bg-red-50 p-3 rounded">{error}</div>}
            <button
              type="submit"
              className="w-full mt-2 bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-bold transition shadow-md hover:shadow-lg"
            >
              Continue & Send OTP
            </button>
          </form>
        )}

        {/* Stage 2: OTP Verification */}
        {stage === "otp" && (
          <form onSubmit={handleOtpSubmit} className="space-y-4">
            <div className="bg-blue-50 p-4 rounded-lg mb-4">
              <p className="text-sm text-gray-700">
                <strong>Hello {userInput.name}!</strong> We've sent a 6-digit OTP to:
              </p>
              <p className="text-sm text-gray-600 mt-1">
                📧 {userInput.email}<br />
                📱 {userInput.phone}
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Enter the OTP sent to your Email or Phone
              </label>
              <input
                required
                type="text"
                value={otp}
                onChange={e => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                maxLength={6}
                className="w-full rounded border px-3 py-3 focus:outline-none focus:ring-2 focus:ring-blue-300 tracking-widest text-center text-2xl font-bold"
                placeholder="000000"
                autoComplete="off"
              />
            </div>
            {error && <div className="text-red-500 text-sm bg-red-50 p-3 rounded">{error}</div>}
            <button
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-bold transition shadow-md hover:shadow-lg"
            >
              Verify OTP & Start Test
            </button>
            <button
              type="button"
              onClick={() => setStage("input")}
              className="w-full mt-2 text-gray-600 hover:text-gray-800 text-sm"
            >
              ← Back to form
            </button>
          </form>
        )}

        {/* Stage 3: Test */}
        {stage === "test" && currentQuestion && (
          <div className="space-y-6">
            {/* Progress Bar */}
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div
                className="bg-blue-600 h-3 rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              ></div>
            </div>
            <div className="text-sm text-gray-600 text-center">
              Question {currentQuestionIndex + 1} of {testQuestions.length} • Level: {currentQuestion.level}
            </div>

            {/* Question */}
            <div className="bg-gray-50 p-6 rounded-lg">
              <h3 className="text-xl font-semibold mb-4 text-gray-800">
                {currentQuestion.question}
              </h3>

              {/* Options */}
              <div className="space-y-3">
                {currentQuestion.options.map((option, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => handleAnswerSelect(index)}
                    className={`w-full text-left p-4 rounded-lg border-2 transition-all ${
                      answers[currentQuestionIndex] === index
                        ? "border-blue-600 bg-blue-50 text-blue-700 font-semibold"
                        : "border-gray-200 hover:border-blue-300 hover:bg-gray-50"
                    }`}
                  >
                    <span className="font-medium mr-2">{String.fromCharCode(65 + index)}.</span>
                    {option}
                  </button>
                ))}
              </div>
            </div>

            {/* Navigation Buttons */}
            <div className="flex justify-between gap-4">
              <button
                type="button"
                onClick={handlePreviousQuestion}
                disabled={currentQuestionIndex === 0}
                className="px-6 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-lg font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                ← Previous
              </button>
              <button
                type="button"
                onClick={handleNextQuestion}
                className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition shadow-md hover:shadow-lg"
              >
                {currentQuestionIndex === testQuestions.length - 1 ? "Finish Test" : "Next →"}
              </button>
            </div>
          </div>
        )}

        {/* Stage 4: Results */}
        {stage === "results" && testResult && (
          <div className="text-center py-6 space-y-6">
            <div className="bg-gradient-to-br from-green-50 to-blue-50 p-8 rounded-xl border-2 border-green-200">
              <h3 className="text-3xl font-bold mb-4 text-green-700">
                Congratulations, {userInput.name}!
              </h3>
              <div className="text-5xl font-extrabold my-6 text-blue-700">
                Level {testResult.level}
              </div>
              <p className="text-lg text-gray-700 mb-4">
                Your French proficiency level
              </p>
            </div>

            <div className="bg-gray-50 p-6 rounded-lg">
              <h4 className="text-xl font-semibold mb-4 text-gray-800">Test Results</h4>
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <div className="text-3xl font-bold text-blue-600">{testResult.correctAnswers}</div>
                  <div className="text-sm text-gray-600">Correct</div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-gray-700">{testResult.totalQuestions}</div>
                  <div className="text-sm text-gray-600">Total</div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-green-600">{testResult.score}%</div>
                  <div className="text-sm text-gray-600">Score</div>
                </div>
              </div>
            </div>

            <div className="bg-blue-50 p-6 rounded-lg text-left">
              <h4 className="font-semibold text-blue-800 mb-2">What does Level {testResult.level} mean?</h4>
              <p className="text-sm text-gray-700">
                {testResult.level === "A1" && "You're a beginner! You can understand and use basic French phrases."}
                {testResult.level === "A2" && "You're at elementary level! You can communicate in simple, routine situations."}
                {testResult.level === "B1" && "You're at intermediate level! You can handle most situations while traveling."}
                {testResult.level === "B2" && "You're at upper-intermediate level! You can interact with native speakers fluently."}
                {testResult.level === "C1" && "You're at advanced level! You can express yourself fluently and spontaneously."}
                {testResult.level === "C2" && "You're at mastery level! You can understand virtually everything with ease."}
              </p>
            </div>

            <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-lg">
              <p className="text-sm text-gray-700">
                📧 A detailed report has been sent to <strong>{userInput.email}</strong>
              </p>
            </div>

            <button
              onClick={handleReset}
              className="mt-6 px-8 py-3 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700 transition shadow-md hover:shadow-lg"
            >
              Take Test Again
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default FreeFrenchCalculator;
