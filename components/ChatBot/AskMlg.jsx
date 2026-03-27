"use client";
 
import React, { useState, useRef, useEffect } from "react";
import { MessageCircle, Send, X, Bot, User, Loader2, Sparkles, AlertCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const API_BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL;
const CHATBOT_API_ENDPOINT = `${API_BASE_URL}/chat/message`; 

// Enhanced fallback responses with better context
const getFallbackReply = (userMessage) => {
  const msg = userMessage.toLowerCase().trim();
  
  // Greetings
  if (/^(hi|hello|hey|good morning|good afternoon|good evening|namaste|namaskar)/.test(msg)) {
    return {
      text: "Hello! 👋 Welcome to My Language Guru. I'm here to help you find the perfect language course. What would you like to know about?",
      suggestions: ["View Courses", "Pricing Info", "DELF/DALF Exam", "Free Trial"]
    };
  }
  
  // Course inquiries
  if (/(course|class|learn|study|training|program)/.test(msg)) {
    return {
      text: "Great! We offer comprehensive language courses in French, German, Spanish, Japanese, English, and more. Our courses include:\n\n• Live interactive classes with native teachers\n• Self-paced learning modules\n• Exam preparation (DELF, DALF, TEF, TCF, IELTS, TestDaF)\n• Certification programs\n\nWould you like to know more about a specific language or exam?",
      suggestions: ["French Courses", "German Courses", "IELTS Preparation", "View All Courses"]
    };
  }
  
  // Pricing inquiries
  if (/(price|cost|fee|payment|pricing|how much|affordable|cheap|expensive)/.test(msg)) {
    return {
      text: "Our courses are competitively priced with flexible payment options. We offer:\n\n• Free trial classes\n• Monthly and full course payment plans\n• Special discounts for students\n• Corporate training packages\n\nWould you like to see detailed pricing for a specific course?",
      suggestions: ["View Pricing", "Book Free Trial", "Contact Sales", "View Courses"]
    };
  }
  
  // Exam preparation
  if (/(delf|dalf|tef|tcf|ielts|testdaf|goethe|exam|test|certification)/.test(msg)) {
    return {
      text: "We specialize in exam preparation! Our expert teachers help you prepare for:\n\n• DELF/DALF (French)\n• TEF/TCF (French)\n• IELTS (English)\n• TestDaF/Goethe (German)\n• JLPT (Japanese)\n\nOur programs include mock tests, personalized feedback, and proven strategies. Ready to ace your exam?",
      suggestions: ["DELF/DALF Prep", "IELTS Prep", "TEF/TCF Prep", "Book Demo"]
    };
  }
  
  // Contact/support
  if (/(contact|help|support|assistance|talk|speak|call|phone|email|whatsapp)/.test(msg)) {
    return {
      text: "I'm here to help! For immediate assistance, you can:\n\n• WhatsApp us: +91 99109 11940\n• Email: info@mylanguageguru.com\n• Book a free consultation call\n• Visit our contact page\n\nWhat would you like help with?",
      suggestions: ["Book Consultation", "WhatsApp Us", "View Contact", "Free Trial"]
    };
  }
  
  // Enrollment/signup
  if (/(signup|sign up|register|enroll|enrollment|join|start|begin|get started)/.test(msg)) {
    return {
      text: "Excited to have you join us! 🎉\n\nTo get started:\n1. Browse our courses\n2. Book a free trial class\n3. Choose your learning path (Live or Self-paced)\n4. Enroll and start learning!\n\nWould you like to explore our courses or book a free trial?",
      suggestions: ["View Courses", "Book Free Trial", "Sign Up", "View Pricing"]
    };
  }
  
  // Default fallback
  return {
    text: "I'd be happy to help you with that! 😊\n\nI can assist with:\n• Course information & schedules\n• Pricing & payment options\n• Exam preparation (DELF, DALF, TEF, TCF, IELTS)\n• Free trial classes\n• Enrollment process\n\nWhat would you like to know more about?",
    suggestions: ["View Courses", "Pricing Info", "Book Free Trial", "Contact Us"]
  };
};

const AskMlg = () => {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    { 
      type: "bot", 
      text: "Hello! 👋 I'm your Language Learning Assistant. How can I help you today?",
      suggestions: ["Explore Courses", "Pricing Info", "DELF/DALF Exam", "Free Trial"],
      timestamp: new Date()
    }
  ]);
  const [userInput, setUserInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [error, setError] = useState(null);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // Auto-scroll to bottom
  useEffect(() => {
    if (open && messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, open, isTyping]);

  // Focus input when opened
  useEffect(() => {
    if (open && inputRef.current) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [open]);

  // Show notification dot when closed
  useEffect(() => {
    if (!open && messages.length > 1) {
      const lastMessage = messages[messages.length - 1];
      if (lastMessage.type === "bot") {
        setUnreadCount(prev => prev + 1);
      }
    }
  }, [messages, open]);

  const handleSend = async (text = userInput.trim()) => {
    if (!text) return;
    
    // Add user message
    setMessages((msgs) => [
      ...msgs,
      { type: "user", text, timestamp: new Date() }
    ]);
    setUserInput("");
    setIsTyping(true);
    setError(null);
    
    try {
      // Get authentication token if available
      const token = localStorage.getItem('access_token') || localStorage.getItem('authToken');
      
      // Prepare request headers
      const headers = {
        'Content-Type': 'application/json',
      };
      
      // Add authorization header if token exists
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
      
      // Create AbortController for timeout
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout
      
      // Call chatbot API
      const response = await fetch(CHATBOT_API_ENDPOINT, {
        method: 'POST',
        headers: headers,
        signal: controller.signal,
        body: JSON.stringify({
          message: text,
          conversation_id: null,
        }),
      });
      
      clearTimeout(timeoutId);
      
      // Check if response is ok
      if (!response.ok) {
        // Try to parse error response
        let errorMessage = `Unable to connect to chatbot service`;
        try {
          const errorData = await response.json();
          errorMessage = errorData.detail || errorData.message || errorData.error || errorMessage;
        } catch (e) {
          // If JSON parsing fails, use status text
          errorMessage = response.statusText || errorMessage;
        }
        
        // For 404 or 500 errors, use fallback without showing error
        if (response.status === 404 || response.status >= 500) {
          throw new Error('API_UNAVAILABLE');
        }
        
        throw new Error(errorMessage);
      }
      
      // Parse response
      let data;
      try {
        data = await response.json();
      } catch (parseError) {
        throw new Error('Invalid response from server');
      }
      
      // Handle different API response formats
      const botResponse = {
        text: data.text || 
              data.message || 
              data.response || 
              data.answer ||
              data.data?.text || 
              data.data?.message || 
              data.data?.response ||
              null,
        suggestions: data.suggestions || 
                     data.data?.suggestions || 
                     data.quick_replies ||
                     data.data?.quick_replies ||
                     null
      };
      
      // If no text in response, use fallback
      if (!botResponse.text) {
        throw new Error('API_UNAVAILABLE');
      }
      
      setIsTyping(false);
      setMessages((msgs) => [
        ...msgs,
        { 
          type: "bot", 
          text: botResponse.text,
          suggestions: botResponse.suggestions || ["View Courses", "Pricing", "Free Trial", "Contact Us"],
          timestamp: new Date()
        }
      ]);
    } catch (err) {
      setIsTyping(false);
      
      // Handle different error types
      if (err.name === 'AbortError') {
        setError('Request timed out. Please try again.');
      } else if (err.message === 'API_UNAVAILABLE' || err.message.includes('Failed to fetch') || err.message.includes('NetworkError')) {
        // Network errors - use fallback seamlessly
        setError(null); // Don't show error for network issues
      } else {
        // Other errors - show briefly then clear
        setError(err.message || 'Unable to connect. Using smart responses.');
        setTimeout(() => setError(null), 3000);
      }
      
      // Always use fallback response (seamlessly, without error note)
      const fallbackResponse = getFallbackReply(text);
      setMessages((msgs) => [
        ...msgs,
        { 
          type: "bot", 
          text: fallbackResponse.text,
          suggestions: fallbackResponse.suggestions,
          timestamp: new Date()
        }
      ]);
    }
  };

  const handleSuggestionClick = (suggestion) => {
    handleSend(suggestion);
  };

  const handleInputKey = (e) => {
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
      <AnimatePresence>
        {!open && (
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            className="fixed bottom-4 right-6 z-50"
          >
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              aria-label="Chat with us"
              className="relative rounded-full bg-gradient-to-br from-blue-600 via-purple-600 to-indigo-600 text-white shadow-2xl hover:shadow-blue-500/50 transition-all p-4 flex items-center gap-3 font-bold text-base group"
              onClick={handleOpenChat}
            >
              <MessageCircle className="w-6 h-6" />
              <span className="hidden sm:inline">Ask MLG</span>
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

      {/* ChatBot Popup */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ scale: 0.8, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.8, opacity: 0, y: 20 }}
            transition={{ type: "spring", damping: 25 }}
            className="fixed bottom-6 right-6 z-50 w-[380px] max-w-[calc(100vw-3rem)] bg-white shadow-2xl rounded-3xl overflow-hidden border-2 border-blue-100"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center">
                  <Bot className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <div className="font-bold text-white text-lg">Language Guru AI</div>
                  <div className="flex items-center gap-2 text-xs text-blue-100">
                    <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                    <span>Online now</span>
                  </div>
                </div>
              </div>
              <button
                aria-label="Close chatbot"
                className="rounded-full p-2 hover:bg-white/20 transition-colors"
                onClick={() => setOpen(false)}
              >
                <X className="w-5 h-5 text-white" />
              </button>
            </div>

            {/* Error Banner - Only show for non-network errors */}
            {error && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="px-4 py-2 bg-yellow-50 border-b border-yellow-200 flex items-center gap-2 text-xs text-yellow-800"
              >
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span className="flex-1">{error}</span>
                <button
                  onClick={() => setError(null)}
                  className="text-yellow-600 hover:text-yellow-800 transition-colors"
                >
                  <X className="w-3 h-3" />
                </button>
              </motion.div>
            )}

            {/* Messages */}
            <div 
              className="overflow-y-auto px-4 py-4 space-y-4 bg-gradient-to-b from-gray-50 to-white" 
              style={{ height: "420px" }}
            >
              {messages.map((msg, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className={`flex ${msg.type === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div className={`flex gap-2 max-w-[85%] ${msg.type === "user" ? "flex-row-reverse" : "flex-row"}`}>
                    {/* Avatar */}
                    <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                      msg.type === "user" 
                        ? "bg-gradient-to-br from-blue-500 to-purple-500" 
                        : "bg-gradient-to-br from-gray-100 to-gray-200"
                    }`}>
                      {msg.type === "user" ? (
                        <User className="w-4 h-4 text-white" />
                      ) : (
                        <Bot className="w-4 h-4 text-blue-600" />
                      )}
                    </div>
                    
                    {/* Message bubble */}
                    <div>
                      <div className={`px-4 py-3 rounded-2xl shadow-md ${
                        msg.type === "user"
                          ? "bg-gradient-to-br from-blue-500 to-purple-500 text-white rounded-tr-none"
                          : "bg-white text-gray-800 border border-gray-200 rounded-tl-none"
                      }`}>
                        <p className="text-sm leading-relaxed whitespace-pre-line">{msg.text}</p>
                      </div>
                      
                      {/* Suggestions */}
                      {msg.suggestions && msg.type === "bot" && (
                        <div className="flex flex-wrap gap-2 mt-3">
                          {msg.suggestions.map((suggestion, idx) => (
                            <button
                              key={idx}
                              onClick={() => handleSuggestionClick(suggestion)}
                              className="px-3 py-1.5 text-xs font-medium bg-white border-2 border-blue-200 text-blue-700 rounded-full hover:bg-blue-50 hover:border-blue-300 transition-all shadow-sm"
                            >
                              {suggestion}
                            </button>
                          ))}
                        </div>
                      )}
                      
                      {/* Timestamp */}
                      <div className={`text-[10px] mt-1 ${
                        msg.type === "user" ? "text-right text-gray-400" : "text-gray-400"
                      }`}>
                        {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
              
              {/* Typing indicator */}
              {isTyping && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex justify-start"
                >
                  <div className="flex gap-2">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
                      <Bot className="w-4 h-4 text-blue-600" />
                    </div>
                    <div className="px-4 py-3 bg-white border border-gray-200 rounded-2xl rounded-tl-none shadow-md">
                      <div className="flex gap-1 items-center">
                        <Loader2 className="w-4 h-4 text-blue-600 animate-spin" />
                        <span className="text-xs text-gray-500 ml-2">AI is thinking...</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
              
              <div ref={messagesEndRef}></div>
            </div>

            {/* Input */}
            <div className="px-4 py-4 bg-white border-t border-gray-200">
              <div className="flex items-end gap-2">
                <textarea
                  ref={inputRef}
                  rows={1}
                  className="flex-1 border-2 border-gray-200 rounded-2xl px-4 py-3 text-sm focus:ring-2 focus:ring-blue-400 focus:border-blue-400 focus:outline-none resize-none max-h-24"
                  placeholder="Type your message..."
                  value={userInput}
                  onChange={(e) => {
                    setUserInput(e.target.value);
                    // Auto-resize textarea
                    e.target.style.height = 'auto';
                    e.target.style.height = `${Math.min(e.target.scrollHeight, 96)}px`;
                  }}
                  onKeyDown={handleInputKey}
                  style={{ minHeight: "44px" }}
                />
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className={`p-3 rounded-xl shadow-lg transition-all ${
                    userInput.trim()
                      ? "bg-gradient-to-r from-blue-500 to-purple-500 text-white"
                      : "bg-gray-200 text-gray-400 cursor-not-allowed"
                  }`}
                  onClick={() => handleSend()}
                  aria-label="Send"
                  disabled={!userInput.trim()}
                >
                  <Send className="w-5 h-5" />
                </motion.button>
              </div>
              <p className="text-[10px] text-gray-400 text-center mt-2">
                Powered by Language Guru AI • Available 24/7
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default AskMlg;
