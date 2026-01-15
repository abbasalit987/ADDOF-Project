import { useEffect, useState, useCallback } from "react";
import { Routes, Route, useLocation, Navigate } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { MsalProvider } from "@azure/msal-react";
import { motion, useAnimationControls } from "framer-motion";
import Settings from "./pages/Settings";
import { createMsalInstance } from "./auth/msalConfig";
import RoleRoute from "./components/RoleRoute";
import Navbar from "./components/Navbar";



import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import ComparePage from "./pages/ComparePage";
import UserManagement from "./pages/UserManagement";
import Groups from "./pages/Groups";
import Reports from "./pages/Reports";
import Unauthorized from "./pages/Unauthorized";
import SetupWizard from "./pages/SetupWizard";

import { API_BASE_URL } from "./config/env";

const API_BASE = API_BASE_URL;




// Color Palette Constants
const COLORS = {
  primary: {
    main: "#857550",    // Brown/Gold
    light: "#a5926c",   // Lighter variant
    dark: "#6c5d40",    // Darker variant
  },
  secondary: {
    blue: "#00A0AF",    // Teal Blue
    brown: "#C68B66",   // Brown
    cream: "#FECB8B",   // Cream
  },
  neutral: {
    gray: "#76777A",    // Gray
    lightGray: "#f5f5f5",
    white: "#ffffff",
    text: "#333333",
    textLight: "#666666",
    border: "#e5e5e5",
  }
};

// Premium Loading Components with updated color palette
const CyberLoadingScreen = () => {
  const [progress, setProgress] = useState(0);
  
  useEffect(() => {
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + Math.random() * 10;
      });
    }, 100);
    
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-gray-50 via-white to-gray-50 overflow-hidden">
      {/* Animated grid background */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))]" 
          style={{ background: `radial-gradient(ellipse at center, ${COLORS.secondary.blue}08 0%, transparent 70%)` }} 
        />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#e5e5e5_1px,transparent_1px),linear-gradient(to_bottom,#e5e5e5_1px,transparent_1px)] bg-[size:64px_64px]" />
      </div>

      {/* Floating elements */}
      <motion.div
        className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full blur-3xl"
        animate={{
          x: [-50, 50, -50],
          y: [-30, 30, -30],
          scale: [1, 1.1, 1],
        }}
        transition={{
          duration: 20,
          repeat: Infinity,
          ease: "linear",
        }}
        style={{ background: `linear-gradient(to right, ${COLORS.primary.main}20, ${COLORS.secondary.blue}20)` }}
      />
      
      <motion.div
        className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full blur-3xl"
        animate={{
          x: [50, -50, 50],
          y: [30, -30, 30],
          scale: [1, 1.2, 1],
        }}
        transition={{
          duration: 25,
          repeat: Infinity,
          ease: "linear",
        }}
        style={{ background: `linear-gradient(to right, ${COLORS.secondary.brown}20, ${COLORS.secondary.cream}20)` }}
      />

      <div className="relative z-10 min-h-screen flex items-center justify-center p-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="max-w-2xl w-full"
        >
          {/* Glass card */}
          <div className="backdrop-blur-sm bg-white/90 border border-gray-200/50 rounded-2xl p-8 shadow-lg">
            <div className="flex flex-col items-center space-y-8">
              {/* Animated logo */}
              <motion.div
                className="relative"
                animate={{ rotate: 360 }}
                transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
              >
                <div className="w-32 h-32 rounded-full p-1"
                  style={{ background: `linear-gradient(135deg, ${COLORS.primary.main}20, ${COLORS.secondary.blue}20, ${COLORS.secondary.brown}20)` }}
                >
                  <div className="w-full h-full rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center">
                    <motion.div
                      className="text-4xl"
                      animate={{ scale: [1, 1.1, 1] }}
                      transition={{ duration: 2, repeat: Infinity }}
                    >
                      🔐
                    </motion.div>
                  </div>
                </div>
                
                {/* Orbiting dots */}
                {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
                  <motion.div
                    key={angle}
                    className="absolute w-4 h-4 rounded-full"
                    style={{
                      top: `calc(50% - 8px + 70px * sin(${angle}deg))`,
                      left: `calc(50% - 8px + 70px * cos(${angle}deg))`,
                      background: `linear-gradient(to right, ${COLORS.secondary.blue}, ${COLORS.primary.main})`
                    }}
                    animate={{
                      rotate: [angle, angle + 360],
                    }}
                    transition={{
                      duration: 3,
                      repeat: Infinity,
                      ease: "linear",
                    }}
                  />
                ))}
              </motion.div>

              {/* Content */}
              <div className="text-center space-y-4">
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.3 }}
                >
                  <h1 className="text-3xl font-bold text-gray-900">
                    Access Review Portal
                  </h1>
                  <p className="text-gray-600 mt-2">
                    Initializing Data...
                  </p>
                </motion.div>

                {/* Progress bar */}
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">System Integrity</span>
                    <motion.span className="font-mono"
                      style={{ color: COLORS.primary.main }}
                    >
                      {Math.round(progress)}%
                    </motion.span>
                  </div>
                  
                  <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                    <motion.div
                      className="h-full relative"
                      initial={{ width: "0%" }}
                      animate={{ width: `${progress}%` }}
                      transition={{ type: "spring", stiffness: 50 }}
                      style={{ background: `linear-gradient(to right, ${COLORS.primary.main}, ${COLORS.secondary.blue})` }}
                    >
                      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent animate-shimmer" />
                    </motion.div>
                  </div>

                  {/* Loading steps */}
                  <div className="flex justify-center gap-4 mt-6">
                    {[
                      { text: "Auth", color: COLORS.primary.main },
                      { text: "Crypto", color: COLORS.secondary.blue },
                      { text: "API", color: COLORS.secondary.brown },
                      { text: "UI", color: COLORS.neutral.gray },
                    ].map((step, i) => (
                      <motion.div
                        key={step.text}
                        initial={{ opacity: 0.3, scale: 0.8 }}
                        animate={{ 
                          opacity: progress >= (i + 1) * 25 ? 1 : 0.3,
                          scale: progress >= (i + 1) * 25 ? 1 : 0.8,
                        }}
                        className="flex items-center gap-2"
                      >
                        <div className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: step.color }}
                        />
                        <span className="text-xs text-gray-600">{step.text}</span>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Status messages */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="mt-8 text-center"
          >
            <div className="inline-flex items-center gap-3 px-4 py-2 bg-white/80 rounded-lg border border-gray-300/50">
              <div className="w-2 h-2 rounded-full animate-pulse"
                style={{ backgroundColor: COLORS.secondary.blue }}
              />
              <span className="text-sm text-gray-700">
                Establishing secure connection to backend services...
              </span>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
};

// Premium background with updated colors
const PremiumBackground = () => {
  const controls = useAnimationControls();
  
  useEffect(() => {
    const sequence = async () => {
      await controls.start({
        backgroundPosition: ["0% 0%", "100% 100%"],
        transition: { duration: 20, repeat: Infinity, ease: "linear" },
      });
    };
    sequence();
  }, [controls]);

  return (
    <>
      {/* Base gradient */}
      <div className="fixed inset-0 bg-gradient-to-br from-gray-50 via-white to-gray-50 -z-30" />
      
      {/* Animated gradient mesh */}
      <motion.div
        className="fixed inset-0 -z-20 opacity-20"
        animate={controls}
        style={{
          backgroundImage: `
            radial-gradient(circle at 20% 50%, ${COLORS.primary.main}20 0%, transparent 50%),
            radial-gradient(circle at 80% 20%, ${COLORS.secondary.blue}15 0%, transparent 50%),
            radial-gradient(circle at 40% 80%, ${COLORS.secondary.brown}15 0%, transparent 50%)
          `,
          backgroundSize: "200% 200%",
        }}
      />
      
      {/* Grid overlay */}
      <div className="fixed inset-0 -z-10 opacity-10">
        <div 
          className="absolute inset-0"
          style={{
            backgroundImage: `
              linear-gradient(rgba(133, 117, 80, 0.1) 1px, transparent 1px),
              linear-gradient(90deg, rgba(133, 117, 80, 0.1) 1px, transparent 1px)
            `,
            backgroundSize: '80px 80px',
          }}
        />
      </div>
      
      {/* Floating particles */}
      {[...Array(30)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute -z-10"
          initial={{
            x: Math.random() * window.innerWidth,
            y: Math.random() * window.innerHeight,
            scale: Math.random() * 0.5 + 0.5,
          }}
          animate={{
            y: [null, -100, 100, -50],
            x: [null, 50, -50, 0],
            rotate: 360,
          }}
          transition={{
            duration: 10 + Math.random() * 10,
            repeat: Infinity,
            delay: Math.random() * 5,
          }}
        >
          <div className="w-1 h-1 rounded-full"
            style={{ 
              backgroundColor: Math.random() > 0.5 
                ? `${COLORS.primary.main}30` 
                : `${COLORS.secondary.blue}30` 
            }}
          />
        </motion.div>
      ))}
      
      {/* Holographic lines */}
      <div className="fixed inset-0 -z-10 overflow-hidden">
        {[...Array(3)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute h-px"
            style={{
              top: `${(i + 1) * 25}%`,
              left: "-100%",
              width: "200%",
              background: `linear-gradient(to right, transparent, ${COLORS.primary.main}20, transparent)`
            }}
            animate={{
              x: ["0%", "100%"],
            }}
            transition={{
              duration: 15 + i * 5,
              repeat: Infinity,
              ease: "linear",
            }}
          />
        ))}
      </div>
    </>
  );
};

// Cyber status indicator with updated colors
const CyberStatusIndicator = ({ user }) => {
  const [status, setStatus] = useState("online");
  
  useEffect(() => {
    const statuses = ["online", "syncing", "secure"];
    let index = 0;
    
    const interval = setInterval(() => {
      index = (index + 1) % statuses.length;
      setStatus(statuses[index]);
    }, 3000);
    
    return () => clearInterval(interval);
  }, []);
  
  const getStatusColor = () => {
    switch(status) {
      case "online": return COLORS.secondary.blue;
      case "syncing": return COLORS.primary.main;
      case "secure": return COLORS.secondary.brown;
      default: return COLORS.secondary.blue;
    }
  };
  
  const getStatusText = () => {
    switch(status) {
      case "online": return "All Systems Online";
      case "syncing": return "Syncing Data";
      case "secure": return "Encryption Active";
      default: return "All Systems Online";
    }
  };
  
  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="fixed top-4 right-4 z-50"
    >
      <div className="flex items-center gap-3 px-4 py-2 bg-white/90 backdrop-blur-sm rounded-xl border border-gray-300 shadow-lg">
        <motion.div
          className="w-3 h-3 rounded-full"
          style={{ backgroundColor: getStatusColor() }}
          animate={{
            scale: [1, 1.2, 1],
            boxShadow: ["0 0 0 0 rgba(0, 160, 175, 0.7)", "0 0 0 10px rgba(0, 160, 175, 0)"],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
          }}
        />
        <div className="flex flex-col">
          <span className="text-xs text-gray-600">Status</span>
          <span className="text-sm font-medium text-gray-900">{getStatusText()}</span>
        </div>
        {user && (
          <div className="h-6 w-px bg-gray-300 mx-2" />
        )}
        {user && (
          <motion.div
            className="flex items-center gap-2"
            whileHover={{ scale: 1.05 }}
          >
            <div className="w-8 h-8 rounded-full flex items-center justify-center"
              style={{ background: `linear-gradient(135deg, ${COLORS.secondary.blue}, ${COLORS.primary.main})` }}
            >
              <span className="text-xs font-bold text-white">
                {user.name.split(' ').map(n => n[0]).join('').toUpperCase()}
              </span>
            </div>
            <div className="hidden md:block">
              <div className="text-xs text-gray-700">{user.name}</div>
              <div className="text-xs text-gray-500">{user.role}</div>
            </div>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
};

// Premium Footer with updated colors
const PremiumFooter = ({ user }) => (
  <motion.footer
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay: 0.8 }}
    className="mt-16"
  >
    <div className="border-t border-gray-300">
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="flex flex-col md:flex-row justify-between items-center gap-6">
          {/* Logo */}
          <motion.div
            className="flex items-center gap-3"
            whileHover={{ scale: 1.05 }}
          >
            <div className="relative">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                style={{ background: `linear-gradient(135deg, ${COLORS.primary.main}, ${COLORS.primary.dark})` }}
              >
                <span className="text-white font-bold">🔒</span>
              </div>
              <div className="absolute -inset-1 rounded-xl blur-sm"
                style={{ background: `linear-gradient(135deg, ${COLORS.primary.main}30, ${COLORS.primary.dark}30)` }}
              />
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-900">
                QuantumSecure
              </h3>
              <p className="text-xs text-gray-600">Enterprise Security Suite</p>
            </div>
          </motion.div>

          {/* Links */}
          <div className="flex items-center gap-6">
            {['Security', 'Privacy', 'Compliance', 'Support'].map((item) => (
              <motion.a
                key={item}
                href="#"
                className="text-sm text-gray-600 hover:text-gray-900 transition-colors"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
              >
                {item}
              </motion.a>
            ))}
          </div>

          {/* Stats */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full animate-pulse"
                style={{ backgroundColor: COLORS.secondary.blue }}
              />
              <span className="text-xs text-gray-600">v2.1.4</span>
            </div>
            <div className="text-xs text-gray-600">
              {new Date().toLocaleDateString('en-US', { 
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              })}
            </div>
          </div>
        </div>
        
        {/* Copyright */}
        <div className="mt-8 pt-6 border-t border-gray-300 text-center">
          <p className="text-xs text-gray-500">
            © 2024 QuantumSecure Inc. All rights reserved. | 
            <span className="mx-2">•</span>
            Enterprise-grade security platform
          </p>
        </div>
      </div>
    </div>
  </motion.footer>
);

// Page transition wrapper
const PageWrapper = ({ children }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -20 }}
    transition={{
      type: "spring",
      stiffness: 100,
      damping: 20,
      duration: 0.3,
    }}
    className="w-full"
  >
    {children}
  </motion.div>
);

export default function App() {
  const location = useLocation();
  const user = JSON.parse(localStorage.getItem("demoUser") || "null");

  // 🔹 SETUP + MSAL STATE
  const [loading, setLoading] = useState(true);
  const [configured, setConfigured] = useState(false);
  const [msalInstance, setMsalInstance] = useState(null);
  const [initStatus, setInitStatus] = useState({
    step: 1,
    totalSteps: 5,
    message: "Initializing security protocols..."
  });

  // 🔹 CHECK SETUP FIRST, THEN INIT MSAL
  useEffect(() => {
    async function init() {
      const steps = [
        "Checking system configuration...",
        "Loading security modules...",
        "Initializing encryption...",
        "Connecting to authentication service...",
        "Loading user interface..."
      ];
      
      for (let i = 0; i < steps.length; i++) {
        setInitStatus({
          step: i + 1,
          totalSteps: steps.length,
          message: steps[i]
        });
        
        // Simulate step delay
        await new Promise(resolve => setTimeout(resolve, 500));
        
        try {
          if (i === 0) {
            const res = await fetch(`${API_BASE}/api/setup/status`);
            const data = await res.json();
            
            if (!data.configured) {
              setConfigured(false);
              break;
            }
          } else if (i === 3) {
            const instance = await createMsalInstance();
            setMsalInstance(instance);
            setConfigured(true);
          }
        } catch (err) {
          console.error("Initialization error:", err);
          if (i === 0) setConfigured(false);
          break;
        }
      }
      
      setTimeout(() => setLoading(false), 300);
    }

    init();
  }, []);

  // 🔹 BLOCK APP UNTIL SETUP CHECK COMPLETES
  if (loading) {
    return <CyberLoadingScreen />;
  }

  // 🔹 FORCE SETUP FLOW (NO MSAL, NO NAVBAR)
  if (!configured) {
    return (
      <>
        <PremiumBackground />
        <Routes>
          <Route path="/setup" element={<SetupWizard />} />
          <Route path="*" element={<Navigate to="/setup" replace />} />
        </Routes>
      </>
    );
  }

  // 🔹 SAFETY: MSAL NOT READY YET
  if (!msalInstance) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <PremiumBackground />
        <div className="relative z-10 text-center">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            className="text-6xl mb-6"
          >
            🔐
          </motion.div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Authentication System Loading
          </h2>
          <p className="text-gray-600">
            Please wait while we secure your connection...
          </p>
        </div>
      </div>
    );
  }

  return (
    <MsalProvider instance={msalInstance}>
      <div className="min-h-screen w-full relative overflow-hidden">
        <PremiumBackground />
        
        {/* Cyber Status Indicator */}
        {location.pathname !== "/login" && user && (
          <CyberStatusIndicator user={user} />
        )}

        {/* Hide navbar on login */}
        {location.pathname !== "/login" && user && <Navbar />}

        {/* Main Content */}
        <div className={
          location.pathname === "/login"
            ? "relative z-10"
            : "relative z-10 pt-28 px-4 md:px-8 pb-8 max-w-7xl mx-auto"
        }>
          <AnimatePresence mode="wait">
            <Routes location={location} key={location.pathname}>
              {/* ⭐ ROOT REDIRECT */}
              <Route
                path="/"
                element={
                  !user ? (
                    <Navigate to="/login" replace />
                  ) : user.role === "Admin" ? (
                    <Navigate to="/dashboard" replace />
                  ) : user.role === "Security" ? (
                    <Navigate to="/user-management" replace />
                  ) : user.role === "Business" ? (
                    <Navigate to="/reports" replace />
                  ) : user.role === "ITAdmin" ? (
                    <Navigate to="/user-management" replace />
                  ) : (
                    <Navigate to="/unauthorized" replace />
                  )
                }
              />

              {/* ⭐ LOGIN */}
              <Route
                path="/login"
                element={
                  user ? (
                    user.role === "Admin" ? (
                      <Navigate to="/dashboard" replace />
                    ) : user.role === "Security" ? (
                      <Navigate to="/user-management" replace />
                    ) : user.role === "Business" ? (
                      <Navigate to="/reports" replace />
                    ) : user.role === "ITAdmin" ? (
                      <Navigate to="/user-management" replace />
                    ) : (
                      <Navigate to="/unauthorized" replace />
                    )
                  ) : (
                    <PageWrapper>
                      <Login />
                    </PageWrapper>
                  )
                }
              />

              {/* ⭐ ADMIN & APPLICATION */}
              <Route
                path="/dashboard"
                element={
                  <RoleRoute allowedRoles={["Admin", "Application"]}>
                    <PageWrapper>
                      <Dashboard />
                    </PageWrapper>
                  </RoleRoute>
                }
              />

              {/* ⭐ SECURITY & ITADMIN */}
              <Route
                path="/user-management"
                element={
                  <RoleRoute allowedRoles={["Security", "ITAdmin"]}>
                    <PageWrapper>
                      <UserManagement />
                    </PageWrapper>
                  </RoleRoute>
                }
              />

              {/* ⭐ BUSINESS */}
              <Route
                path="/reports"
                element={
                  <RoleRoute allowedRoles={["Business"]}>
                    <PageWrapper>
                      <Reports />
                    </PageWrapper>
                  </RoleRoute>
                }
              />

              {/* ⭐ SECURITY EXTRA */}
              <Route
                path="/accessreview"
                element={
                  <RoleRoute allowedRoles={["Security"]}>
                    <PageWrapper>
                      <ComparePage />
                    </PageWrapper>
                  </RoleRoute>
                }
              />

              {/* ⭐ GROUPS */}
              <Route
                path="/groups"
                element={
                  <RoleRoute allowedRoles={["Admin", "ITAdmin"]}>
                    <PageWrapper>
                      <Groups />
                    </PageWrapper>
                  </RoleRoute>
                }
              />

              {/* ⭐ UNAUTHORIZED */}
              <Route
                path="/unauthorized"
                element={
                  <PageWrapper>
                    <Unauthorized />
                  </PageWrapper>
                }
              />
<Route
  path="/settings"
  element={
    <RoleRoute allowedRoles={["Security"]}>
      <PageWrapper>
        <Settings />
      </PageWrapper>
    </RoleRoute>
  }
/>

              {/* ⭐ FALLBACK */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </AnimatePresence>
        </div>

        {/* Footer */}
        {location.pathname !== "/login" && user && (
          <PremiumFooter user={user} />
        )}

        {/* Floating CTA */}
        {location.pathname !== "/login" && user && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 1 }}
            className="fixed bottom-6 right-6 z-40"
          >
           
          </motion.div>
        )}
      </div>
    </MsalProvider>
  );
}