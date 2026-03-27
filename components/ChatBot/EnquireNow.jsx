"use client";

import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageCircle, Send, X, Languages, Bot, User, Sparkles, BookOpen, LogIn, Phone, Award, Globe, Calendar } from "lucide-react";

// Enhanced knowledge base with detailed responses
const knowledgeBase = {
  courses: {
    keywords: ["course", "learn", "study", "class", "program", "language"],
    response: "We offer comprehensive language courses including:\n\n🇬🇧 English - IELTS, Spoken English, Business English\n🇫🇷 French - A1 to C2, DELF/DALF, TEF/TCF\n🇪🇸 Spanish - Beginner to Advanced\n🇩🇪 German - A1 to C1, TestDaF, Goethe\n🇯🇵 Japanese - N5 to N1\n\nWhich language interests you?",
    suggestions: ["English Courses", "French Courses", "German Courses", "All Languages", "Book Demo"]
  },
  
  french: {
    keywords: ["french", "français", "delf", "dalf", "tef", "tcf"],
    response: "Our French program is perfect for you! 🇫🇷\n\n✓ Complete A1-C2 levels\n✓ DELF/DALF exam preparation\n✓ TEF/TCF certification\n✓ French Speaking Club\n✓ Native instructors\n✓ 200+ video lessons\n\nWe have a 96% pass rate! Which level are you interested in?",
    suggestions: ["DELF/DALF Prep", "French A1-A2", "French B1-B2", "Pricing", "Enroll Now"]
  },
  
  german: {
    keywords: ["german", "deutsch", "goethe", "testdaf"],
    response: "Learn German with us! 🇩🇪\n\n✓ A1 to C1 levels\n✓ Goethe exam preparation\n✓ TestDaF coaching\n✓ Business German\n✓ Expert native teachers\n✓ Interactive learning\n\nWant to know about batch timings or pricing?",
    suggestions: ["Goethe Prep", "Business German", "German A1", "Batch Timings", "View Pricing"]
  },
  
  english: {
    keywords: ["english", "ielts", "spoken", "toefl"],
    response: "Master English with My Language Guru! 🇬🇧\n\n✓ IELTS Academic & General\n✓ Spoken English fluency\n✓ Business English\n✓ TOEFL preparation\n✓ Daily practice sessions\n✓ Mock tests included\n\nWhat's your goal - IELTS, spoken fluency, or business?",
    suggestions: ["IELTS Prep", "Spoken English", "Business English", "Mock Tests", "Enroll Now"]
  },
  
  japanese: {
    keywords: ["japanese", "jlpt", "nihongo"],
    response: "Start your Japanese journey! 🇯🇵\n\n✓ JLPT N5 to N1 levels\n✓ Hiragana, Katakana, Kanji\n✓ Conversation practice\n✓ Cultural immersion\n✓ Expert instructors\n\nWhich JLPT level are you targeting?",
    suggestions: ["JLPT N5", "JLPT N4-N3", "JLPT N2-N1", "Japanese Culture", "Start Learning"]
  },
  
  pricing: {
    keywords: ["price", "cost", "fee", "payment", "how much", "charge"],
    response: "Our courses are affordably priced with flexible options! 💰\n\n📚 Standard Courses: Starting at ₹9,999\n🎯 Exam Prep: ₹14,999 - ₹24,999\n💼 Premium Bundle: ₹34,999\n\n✓ EMI options available\n✓ Group discounts\n✓ 30-day money-back guarantee\n\nWhich course are you interested in for exact pricing?",
    suggestions: ["View All Pricing", "EMI Options", "Group Discounts", "Talk to Counselor"]
  },
  
  batches: {
    keywords: ["batch", "timing", "schedule", "when", "start", "next class"],
    response: "We have flexible batch timings! 📅\n\n🌅 Morning: 6:00 AM - 9:00 AM\n☀️ Afternoon: 2:00 PM - 5:00 PM\n🌙 Evening: 7:00 PM - 10:00 PM\n📅 Weekend: Saturday & Sunday\n\n✓ Live interactive classes\n✓ Recorded sessions available\n✓ Self-paced options\n\nWhich timing works best for you?",
    suggestions: ["Morning Batch", "Evening Batch", "Weekend Batch", "Self-Paced", "Register Now"]
  },
  
  certificate: {
    keywords: ["certificate", "certification", "diploma", "credential"],
    response: "Yes! You'll receive verified certification! 🎓\n\n✓ Digital certificate upon completion\n✓ Recognized by employers worldwide\n✓ Official exam certifications (DELF, IELTS, etc.)\n✓ Course completion badges\n✓ Lifetime validity\n\nWe also prepare you for international exams!",
    suggestions: ["View Sample", "Exam Certifications", "Success Stories", "Enroll Now"]
  },
  
  demo: {
    keywords: ["demo", "trial", "free", "sample", "test"],
    response: "Great! Book your FREE demo class! 🎁\n\n✓ 45-minute live session\n✓ Meet your instructor\n✓ Free placement test\n✓ Personalized learning path\n✓ No payment required\n\nAvailable slots:\n• Today at 6:00 PM\n• Tomorrow at 10:00 AM\n• This weekend\n\nWhen would you like to attend?",
    suggestions: ["Book Today 6PM", "Book Tomorrow", "Weekend Slot", "Call Me", "More Info"]
  },
  
  contact: {
    keywords: ["contact", "call", "phone", "support", "help", "counselor"],
    response: "We're here to help! 📞\n\n📧 Email: hello@mylanguageguru.com\n📱 WhatsApp: +91-79775-48401\n☎️ Call: +91-79775-48401\n🕒 Support: Mon-Sat, 9 AM - 8 PM\n\nWould you like to schedule a free consultation?",
    suggestions: ["Schedule Call", "WhatsApp Us", "Email Us", "Live Chat", "Request Callback"]
  },
  
  success: {
    keywords: ["success", "review", "testimonial", "result", "student"],
    response: "Our students achieve amazing results! 🌟\n\n🎯 15,000+ successful students\n⭐ 4.9/5 average rating\n📈 96% exam pass rate\n💼 Students in 50+ countries\n🏆 Multiple award winners\n\nWant to see their success stories?",
    suggestions: ["View Success Stories", "Read Reviews", "Watch Videos", "Join Them", "Enroll Now"]
  },
  
  login: {
    keywords: ["login", "sign in", "account", "log in"],
    response: "Ready to access your account? 🔐\n\nClick below to log in to your dashboard where you can:\n✓ Access your courses\n✓ Track progress\n✓ Join live classes\n✓ Download resources",
    suggestions: ["Login Now", "Forgot Password", "Create Account", "Need Help"]
  },
  
  signup: {
    keywords: ["signup", "sign up", "register", "join", "enroll", "admission"],
    response: "Let's get you started! 🚀\n\n1️⃣ Choose your course\n2️⃣ Select batch timing\n3️⃣ Complete registration\n4️⃣ Start learning!\n\n✓ Instant access after payment\n✓ Welcome kit included\n✓ Free resources\n\nReady to enroll?",
    suggestions: ["Choose Course", "View Batches", "Enroll Now", "Talk to Counselor", "More Info"]
  },
  
  resources: {
    keywords: ["resource", "material", "practice", "mock", "pdf", "download"],
    response: "Access our FREE learning resources! 📚\n\n✓ Grammar guides\n✓ Vocabulary lists\n✓ Mock tests (IELTS, DELF, Goethe)\n✓ Practice exercises\n✓ Audio lessons\n✓ Video tutorials\n\nAll available in our Resources section!",
    suggestions: ["View Resources", "Mock Tests", "Grammar Guides", "Practice Tests", "Download PDFs"]
  }
};

// Greeting responses
const greetings = {
  keywords: ["hi", "hello", "hey", "good morning", "good afternoon", "good evening", "namaste"],
  responses: [
    "Hello! 👋 I'm your Language Guru Assistant. Which language would you like to master today?",
    "Hi there! 😊 Ready to start your language learning journey? I'm here to help!",
    "Hey! 🌟 Welcome to My Language Guru. What language are you interested in learning?",
    "Namaste! 🙏 I can help you find the perfect language course. What are you looking for?"
  ]
};

const EnquireNow = () => {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    { 
      type: "bot", 
      text: "Hello! 👋 I'm your My Language Guru Assistant.\n\nI can help you with:\n🎓 Course information\n💰 Pricing & batches\n📜 Certifications\n🆓 Free demo classes\n\nWhich language do you want to learn?",
      suggestions: ["French", "German", "English", "Japanese", "View All Courses"],
      timestamp: new Date()
    }
  ]);
  const [userInput, setUserInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (open && messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, open, isTyping]);

  useEffect(() => {
    if (open && inputRef.current) {
      inputRef.current.focus();
    }
  }, [open]);

  useEffect(() => {
    if (!open && messages.length > 1) {
      const lastMessage = messages[messages.length - 1];
      if (lastMessage.type === "bot") {
        setUnreadCount(prev => prev + 1);
      }
    }
  }, [messages, open]);

  const getBotResponse = (input) => {
    const lowerInput = input.toLowerCase().trim();
    
    // Check for greetings first
    if (greetings.keywords.some(kw => lowerInput.startsWith(kw))) {
      const randomGreeting = greetings.responses[Math.floor(Math.random() * greetings.responses.length)];
      return {
        text: randomGreeting,
        suggestions: ["French", "German", "English", "Spanish", "View All Courses"]
      };
    }
    
    // Check knowledge base
    for (const [key, data] of Object.entries(knowledgeBase)) {
      if (data.keywords.some(kw => lowerInput.includes(kw))) {
        return {
          text: data.response,
          suggestions: data.suggestions
        };
      }
    }
    
    // Fallback response
    return {
      text: "I'm here to help you learn languages! 😊\n\nI can assist with:\n• Course information & pricing\n• Batch timings & schedules\n• Certifications & exams\n• Free demo classes\n• Login & enrollment\n\nWhat would you like to know?",
      suggestions: ["View Courses", "Check Pricing", "Book Demo", "Contact Support", "Login"]
    };
  };

  const handleSend = (text = userInput.trim()) => {
    if (!text) return;
    
    setMessages(msgs => [
      ...msgs,
      { type: "user", text, timestamp: new Date() }
    ]);
    setUserInput("");
    setIsTyping(true);
    
    const response = getBotResponse(text);
    const typingDelay = Math.min(1500, 500 + response.text.length * 8);
    
    setTimeout(() => {
      setIsTyping(false);
      setMessages(msgs => [
        ...msgs,
        { 
          type: "bot", 
          text: response.text,
          suggestions: response.suggestions,
          timestamp: new Date()
        }
      ]);
    }, typingDelay);
  };

  const handleSuggestionClick = (suggestion) => {
    handleSend(suggestion);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleOpenChat = () => {
    setOpen(true);
    setUnreadCount(0);
  };

  return (
    <>
      {/* Floating Button */}
      <AnimatePresence>
        {!open && (
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            className="fixed bottom-4 left-6  z-50"
          >
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleOpenChat}
              className="relative rounded-full bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 text-white shadow-2xl hover:shadow-blue-500/50 transition-all p-4 flex items-center gap-3 font-bold text-base group"
            >
              <Languages className="w-6 h-6" />
              <span className="hidden sm:inline">Enquire Now</span>
              <Sparkles className="w-4 h-4 absolute -top-1 -right-1 text-yellow-300 animate-pulse" />
              
              {unreadCount > 0 && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center text-xs font-bold shadow-lg"
                >
                  {unreadCount}
                </motion.div>
              )}
              
              <div className="absolute inset-0 rounded-full bg-blue-400 opacity-0 group-hover:opacity-20 animate-ping" />
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Chat Window */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ scale: 0.8, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.8, opacity: 0, y: 20 }}
            transition={{ type: "spring", damping: 25 }}
            className="fixed bottom-6 left-6 z-50 w-[400px] max-w-[calc(100vw-3rem)] bg-white shadow-2xl rounded-3xl overflow-hidden border-2 border-blue-100"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 bg-white rounded-full flex items-center justify-center shadow-lg">
                  <Languages className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <div className="font-bold text-white text-lg">My Language Guru</div>
                  <div className="flex items-center gap-2 text-xs text-blue-100">
                    <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                    <span>Always available</span>
                  </div>
                </div>
              </div>
              <button
                onClick={() => setOpen(false)}
                className="rounded-full p-2 hover:bg-white/20 transition-colors"
              >
                <X className="w-5 h-5 text-white" />
              </button>
            </div>

            {/* Messages */}
            <div 
              className="overflow-y-auto px-4 py-4 space-y-4 bg-gradient-to-b from-gray-50 to-white" 
              style={{ height: "450px" }}
            >
              {messages.map((msg, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex ${msg.type === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div className={`flex gap-2 max-w-[85%] ${msg.type === "user" ? "flex-row-reverse" : "flex-row"}`}>
                    <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center shadow-md ${
                      msg.type === "user" 
                        ? "bg-gradient-to-br from-blue-500 to-indigo-600" 
                        : "bg-gradient-to-br from-blue-100 to-indigo-100"
                    }`}>
                      {msg.type === "user" ? (
                        <User className="w-4 h-4 text-white" />
                      ) : (
                        <Bot className="w-4 h-4 text-blue-600" />
                      )}
                    </div>
                    
                    <div>
                      <div className={`px-4 py-3 rounded-2xl shadow-md ${
                        msg.type === "user"
                          ? "bg-gradient-to-br from-blue-500 to-indigo-600 text-white rounded-tr-none"
                          : "bg-white text-gray-800 border border-gray-200 rounded-tl-none"
                      }`}>
                        <p className="text-sm leading-relaxed whitespace-pre-line">{msg.text}</p>
                      </div>
                      
                      {msg.suggestions && msg.type === "bot" && (
                        <div className="flex flex-wrap gap-2 mt-3">
                          {msg.suggestions.map((suggestion, idx) => (
                            <button
                              key={idx}
                              onClick={() => handleSuggestionClick(suggestion)}
                              className="px-3 py-2 text-xs font-semibold bg-white border-2 border-blue-200 text-blue-700 rounded-xl hover:bg-blue-50 hover:border-blue-400 transition-all shadow-sm hover:shadow-md"
                            >
                              {suggestion}
                            </button>
                          ))}
                        </div>
                      )}
                      
                      <div className={`text-[10px] mt-1 ${
                        msg.type === "user" ? "text-right text-gray-400" : "text-gray-400"
                      }`}>
                        {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
              
              {isTyping && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex justify-start"
                >
                  <div className="flex gap-2">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-100 to-indigo-100 flex items-center justify-center shadow-md">
                      <Bot className="w-4 h-4 text-blue-600" />
                    </div>
                    <div className="px-4 py-3 bg-white border border-gray-200 rounded-2xl rounded-tl-none shadow-md">
                      <div className="flex gap-1">
                        {[0, 1, 2].map((i) => (
                          <motion.div
                            key={i}
                            className="w-2 h-2 bg-blue-400 rounded-full"
                            animate={{ y: [0, -5, 0] }}
                            transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.2 }}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
              
              <div ref={messagesEndRef}></div>
            </div>

            {/* Input */}
            <div className="px-4 py-4 bg-white border-t-2 border-gray-100">
              <div className="flex items-end gap-2">
                <textarea
                  ref={inputRef}
                  rows={1}
                  className="flex-1 border-2 border-gray-200 rounded-2xl px-4 py-3 text-sm focus:ring-2 focus:ring-blue-400 focus:border-blue-400 focus:outline-none resize-none max-h-24"
                  placeholder="Ask about courses, pricing, batches..."
                  value={userInput}
                  onChange={(e) => setUserInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  style={{ minHeight: "44px" }}
                />
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className={`p-3 rounded-xl shadow-lg transition-all ${
                    userInput.trim()
                      ? "bg-gradient-to-r from-blue-500 to-indigo-600 text-white"
                      : "bg-gray-200 text-gray-400 cursor-not-allowed"
                  }`}
                  onClick={() => handleSend()}
                  disabled={!userInput.trim()}
                >
                  <Send className="w-5 h-5" />
                </motion.button>
              </div>
              <p className="text-[10px] text-gray-400 text-center mt-2">
                💬 Answers based on My Language Guru website • Available 24/7
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default EnquireNow;