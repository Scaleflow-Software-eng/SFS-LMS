"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import AskMlg from "./AskMlg";
import WhatsApp from "./WhatsApp";
import PhoneCallButton from "./Phone";
import { motion, AnimatePresence } from "framer-motion";

// ---- Notification Setup as per FreeResources ---- //
// Names (maybe later you want to centralize!)
const names = [
  // Indian names
  "Priya Sharma", "Rahul Patel", "Anjali Singh", "Vikram Kumar", "Kavita Reddy",
  "Arjun Mehta", "Sneha Desai", "Rohan Joshi", "Meera Iyer", "Aman Gupta",
  "Divya Nair", "Karan Malhotra", "Pooja Agarwal", "Ravi Shah", "Neha Kapoor",
  "Siddharth Rao", "Ananya Menon", "Aditya Verma", "Shreya Banerjee", "Rishabh Tiwari",
  "Sajal Jain", "Rajesh Kumar", "Sanjay Singh", "Gaurav Gupta", "Mohit Devda","Garvit Jain",

  "Emma Johnson", "James Wilson", "Sophie Martin", "Oliver Brown", "Isabella Garcia",
  "Lucas Anderson", "Charlotte Taylor", "Noah Martinez", "Amelia White", "William Thompson",
  // European names
  "Mia Harris", "Benjamin Clark", "Olivia Lewis", "Henry Walker", "Ava Hall",
  "Alexander Young", "Grace King", "Daniel Wright", "Lily Lopez", "Matthew Hill"
];

// Resource types (same as FreeResources)
const resourceTypes = [
  "French Grammar Guide", "TEF Practice Test", "German Vocabulary List", 
  "IELTS Writing Tips", "Spanish Conversation Guide", "TCF Exam Prep",
  "English Grammar Rules", "DELF Study Material", "Goethe Test Prep",
  "Japanese Grammar Guide", "Japanese Vocabulary List", "Japanese Practice Test",
  "Japanese Hiragana Chart", "Business French Guide", "TestDaF Resources"
];

// Notification UI (minimal, as in FreeResources)
const Notification = ({ notification, onClose }) => {
  if (!notification) return null;
  return (
    <motion.div
      initial={{ opacity: 0, x: 300, scale: 0.8 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 300, scale: 0.8 }}
      transition={{ type: "spring", stiffness: 300, damping: 25 }}
      className="bg-white rounded-xl shadow-2xl border border-gray-200 p-4 mb-3 max-w-sm relative overflow-hidden z-[110]"
    >
      <div className="relative z-10">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 via-purple-500 to-indigo-500 flex items-center justify-center flex-shrink-0 shadow-lg">
            <span className="text-white font-bold text-sm">
              {notification.name.split(' ').map(n => n[0]).join('')}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className="w-4 h-4 text-blue-500 inline-block">&#10003;</span>
              <p className="text-sm font-semibold text-gray-800 truncate">
                {notification.name}
              </p>
            </div>
            <p className="text-xs text-gray-600 leading-relaxed">
              just downloaded <span className="font-semibold text-blue-600">{notification.resource}</span>
            </p>
            <p className="text-xs text-gray-400 mt-1">
              {notification.time}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors flex-shrink-0"
            aria-label="Close"
          >
            <span className="w-4 h-4">&times;</span>
          </button>
        </div>
      </div>
      <motion.div
        className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 via-purple-500 to-indigo-500"
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ duration: 0.5 }}
      />
    </motion.div>
  );
};
// ----------- End notification stuff -------------- //

// Public routes that don't require login
const publicRoutes = [
  '/',
  '/login',
  '/signup',
  '/about',
  '/contactus',
  '/faqs',
  '/privacy-policies',
  '/terms-condition',
  '/shop',
  '/resources',
  '/blogs',
  '/successstories',
  '/ambassadors',
  '/corporateprograms',
  '/courses',
  '/landingpages',
  '/coming-soon'
];

// Check if current path is a public route
const isPublicRoute = (pathname) => {
  if (!pathname) return false;
  // Check exact matches
  if (publicRoutes.includes(pathname)) return true;
  // Check if path starts with any public route prefix
  return publicRoutes.some(route => {
    // For routes like /landingpages, /courses, /blogs, check if pathname starts with them
    if (route.includes('/') && route !== '/') {
      return pathname.startsWith(route);
    }
    return false;
  });
};

// Check if path requires authentication (starts with /admin, /teacher, /student)
const isAuthRequiredRoute = (pathname) => {
  if (!pathname) return false;
  return pathname.startsWith('/admin') || 
         pathname.startsWith('/teacher') || 
         pathname.startsWith('/student');
};

export default function ConditionalChatBots() {
  const pathname = usePathname();
  const [shouldShow, setShouldShow] = useState(false);
  const [showNotification, setShowNotification] = useState(false);

  // Notifications state ("last 3" as in FreeResources)
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    const isPublic = isPublicRoute(pathname);
    const isAuthRequired = isAuthRequiredRoute(pathname);
    // Show chatbots on public route OR if not auth-required
    setShouldShow(isPublic || !isAuthRequired);
    // Always show notification on public routes
    setShowNotification(isPublic);
  }, [pathname]);

  // Notification generation as per FreeResources
  useEffect(() => {
    if (!showNotification) return;

    let timeouts = [];
    let intervals = [];

    const generateNotification = () => {
      const name = names[Math.floor(Math.random() * names.length)];
      const resource = resourceTypes[Math.floor(Math.random() * resourceTypes.length)];
      const timeOptions = ["just now", "1 min ago", "2 mins ago", "3 mins ago", "5 mins ago"];
      const time = timeOptions[Math.floor(Math.random() * timeOptions.length)];
      const newNotification = {
        id: Date.now() + Math.random(),
        name,
        resource,
        time
      };
      setNotifications(prev => {
        // Keep only last 3 notifications
        const updated = [newNotification, ...prev].slice(0, 3);
        return updated;
      });
      // Remove after 8 seconds
      const timeoutId = setTimeout(() => {
        setNotifications(prev => prev.filter(n => n.id !== newNotification.id));
      }, 8000);
      timeouts.push(timeoutId);
    };

    // initial notification after 3s
    const firstTimeout = setTimeout(generateNotification, 3000);
    timeouts.push(firstTimeout);
    // repeating notifications (space out randomly 10-19s as UX-friendly for main site)
    const tick = () => {
      generateNotification();
      const delay = 100000 + Math.random() * 90000;
      const id = setTimeout(tick, delay);
      intervals.push(id);
    };
    const starter = setTimeout(tick, 13000);
    intervals.push(starter);

    return () => {
      timeouts.forEach(clearTimeout);
      intervals.forEach(clearTimeout);
    };
  }, [showNotification]);

  const removeNotification = (id) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  // Show nothing if not allowed
  if (!shouldShow && !showNotification) {
    return null;
  }

  return (
    <>
      {/* Notification should be visible on public routes */}
      {showNotification && (
        <div className="fixed bottom-4 right-4 z-[110] w-full max-w-sm px-4 sm:px-0 pointer-events-none">
          <AnimatePresence mode="popLayout">
            {notifications.map(notification => (
              <div key={notification.id} className="pointer-events-auto">
                <Notification
                  notification={notification}
                  onClose={() => removeNotification(notification.id)}
                />
              </div>
            ))}
          </AnimatePresence>
        </div>
      )}
      {/* Chatbots are visible on allowed pages */}
      {shouldShow && (
        <>
          <AskMlg />
          <WhatsApp />
          <PhoneCallButton />
        </>
      )}
    </>
  );
}
