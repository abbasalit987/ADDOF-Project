import { useMsal } from "@azure/msal-react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ShieldCheck,
  Users,
  CheckCircle,
  LogIn,
  Globe,
  Shield,
  Fingerprint,
  Lock,
  Settings,
  Crown,
  Briefcase,
  AlertCircle,
  Cpu,
  Rocket,
  Zap,
  Sparkles,
  Database,
  CloudCog,
  UsersRound,
  Building2,
  ChevronRight,
  Loader2,
  X,
  Key,
  LockKeyhole,
  Server,
  Network,
  Activity,
  ShieldAlert,
  Binary,
  HardDrive,
  Scan,
  ShieldOff,
  ShieldPlus,
  Unplug,
  GlobeLock,
  BellRing,
  Radar,
  Building,
  FolderTree,
  UserCog,
  BadgeCheck,
  ArrowRight,
  Cctv
} from "lucide-react";

import { API_BASE_URL } from "../config/env";

const API_BASE = API_BASE_URL;

// Color Palette Constants
const COLORS = {
  primary: {
    main: "#857550",    // Brown/Gold
    light: "#a5926c",   // Lighter variant
    dark: "#6c5d40",    // Darker variant
    subtle: "rgba(133, 117, 80, 0.15)",
  },
  secondary: {
    blue: "#00A0AF",    // Teal Blue
    brown: "#C68B66",   // Brown
    cream: "#FECB8B",   // Cream
    blueLight: "rgba(0, 160, 175, 0.15)",
    brownLight: "rgba(198, 139, 102, 0.15)",
    creamLight: "rgba(254, 203, 139, 0.15)",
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

export default function Login() {
  const { instance } = useMsal();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [activeRole, setActiveRole] = useState(null);
  const [hoveredRole, setHoveredRole] = useState(null);
  const [scanProgress, setScanProgress] = useState(0);

  const canvasRef = useRef(null);
  const scanlineRef = useRef(null);

  // Enhanced Background particle effect with new colors
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const particles = Array.from({ length: 60 }).map(() => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      s: Math.random() * 1.5 + 0.5,
      dx: Math.random() * 0.3 - 0.15,
      dy: Math.random() * 0.3 - 0.15,
      color: Math.random() > 0.5 ? COLORS.primary.main : COLORS.secondary.blue,
      alpha: Math.random() * 0.3 + 0.1
    }));

    const connections = [];

    let frame;
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // Draw connections
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const p1 = particles[i];
          const p2 = particles[j];
          const dx = p1.x - p2.x;
          const dy = p1.y - p2.y;
          const distance = Math.sqrt(dx * dx + dy * dy);
          
          if (distance < 100) {
            ctx.beginPath();
            ctx.strokeStyle = `${p1.color}${Math.floor((1 - distance/100) * 30).toString(16).padStart(2, '0')}`;
            ctx.lineWidth = 0.3;
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();
          }
        }
      }
      
      // Draw particles
      particles.forEach(p => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.s, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.alpha;
        ctx.fill();
        ctx.globalAlpha = 1;
        
        // Glow effect
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.s * 3, 0, Math.PI * 2);
        const gradient = ctx.createRadialGradient(p.x, p.y, p.s, p.x, p.y, p.s * 3);
        gradient.addColorStop(0, p.color + '20');
        gradient.addColorStop(1, 'transparent');
        ctx.fillStyle = gradient;
        ctx.fill();
        
        // Movement
        p.x += p.dx;
        p.y += p.dy;
        
        // Bounce off edges
        if (p.x <= 0 || p.x >= canvas.width) p.dx *= -1;
        if (p.y <= 0 || p.y >= canvas.height) p.dy *= -1;
      });
      
      frame = requestAnimationFrame(draw);
    };
    draw();
    
    // Handle resize
    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);
    
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  // Scanline animation
  useEffect(() => {
    const interval = setInterval(() => {
      setScanProgress(prev => {
        if (prev >= 100) return 0;
        return prev + 0.5;
      });
    }, 30);
    return () => clearInterval(interval);
  }, []);

  const handleLogin = async () => {
    setLoading(true);
    setMessage("");
    setError("");

    try {
      const res = await instance.loginPopup({
        scopes: ["openid", "profile", "email", "User.Read"]
      });

      const oid = res?.account?.idTokenClaims?.oid;
      if (!oid) throw new Error("OID missing");

      const roleRes = await axios.get(`${API_BASE}/api/user/role?oid=${oid}`);

      const role = roleRes.data.role;

      if (!role || role === "Unauthorized") {
        navigate("/unauthorized");
        return;
      }

      localStorage.setItem(
        "demoUser",
        JSON.stringify({
          name: res.account.name,
          email: res.account.username,
          role,
          oid
        })
      );

      setActiveRole(role);
      setMessage(`Secure access granted — Welcome ${res.account.name}`);

      setTimeout(() => {
        navigate(
          role === "Admin"
            ? "/dashboard"
            : role === "Security"
            ? "/accessreview"
            : role === "ITAdmin"
            ? "/user-management"
            : "/reports",
          { replace: true }
        );
      }, 1800);
    } catch (err) {
      setError("Authentication failed. Please try again.");
      localStorage.removeItem("demoUser");
    } finally {
      setLoading(false);
    }
  };

  const roles = [
    { 
      role: "Security Admin", 
      icon: ShieldCheck, 
      color: COLORS.secondary.blue, 
      badge: "🔐 Top Tier",
      description: "Full security permissions, audit logs, threat detection",
      permissions: ["Access Reviews", "Security Alerts", "Policy Management", "Audit Logs"],
      gradient: `linear-gradient(135deg, ${COLORS.secondary.blue}, ${COLORS.primary.main})`
    },
    { 
      role: "IT Admin", 
      icon: Settings, 
      color: COLORS.primary.main, 
      badge: "⚙️ Core Systems",
      description: "Infrastructure management, system configuration",
      permissions: ["System Configuration", "User Management", "Infrastructure"],
      gradient: `linear-gradient(135deg, ${COLORS.primary.main}, ${COLORS.secondary.brown})`
    },
    { 
      role: "System Admin", 
      icon: Crown, 
      color: COLORS.secondary.blue, 
      badge: "👑 Elevated",
      description: "Highest privileges, system-wide controls",
      permissions: ["System Settings", "Global Configuration", "Elevated Access"],
      gradient: `linear-gradient(135deg, ${COLORS.secondary.blue}, ${COLORS.neutral.gray})`
    },
    { 
      role: "Business", 
      icon: Briefcase, 
      color: COLORS.secondary.brown, 
      badge: "📈 Insights",
      description: "Business analytics, reporting access",
      permissions: ["Reports", "Analytics", "Business Data"],
      gradient: `linear-gradient(135deg, ${COLORS.secondary.brown}, ${COLORS.secondary.cream})`
    }
  ];

  const securityFeatures = [
    { icon: Shield, label: "Zero Trust", status: "active", color: COLORS.secondary.blue },
    { icon: Fingerprint, label: "MFA Ready", status: "enabled", color: COLORS.secondary.blue },
    { icon: Lock, label: "Encrypted", status: "256-bit", color: COLORS.primary.main },
    { icon: Database, label: "Secure DB", status: "online", color: COLORS.secondary.blue },
    { icon: Network, label: "Network", status: "protected", color: COLORS.secondary.brown },
    { icon: Cctv, label: "Monitoring", status: "24/7", color: COLORS.primary.main }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100 text-gray-900 relative overflow-hidden">
      <canvas ref={canvasRef} className="absolute inset-0" />
      
      {/* Grid Pattern */}
      <div className="absolute inset-0 opacity-10"
           style={{
             backgroundImage: `linear-gradient(rgba(133, 117, 80, 0.1) 1px, transparent 1px),
                              linear-gradient(90deg, rgba(133, 117, 80, 0.1) 1px, transparent 1px)`,
             backgroundSize: '50px 50px'
           }}></div>
      
      {/* Scanline Effect */}
      <div 
        ref={scanlineRef}
        className="absolute left-0 right-0 h-px z-20"
        style={{
          top: `${scanProgress}%`,
          background: `linear-gradient(to right, transparent, ${COLORS.secondary.blue}60, transparent)`,
          boxShadow: `0 0 20px ${COLORS.secondary.blue}40`
        }}
      ></div>
      
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 rounded-full"
             style={{ 
               background: `radial-gradient(circle, ${COLORS.secondary.blueLight} 0%, transparent 70%)`,
               filter: 'blur(60px)'
             }}></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 rounded-full"
             style={{ 
               background: `radial-gradient(circle, ${COLORS.primary.subtle} 0%, transparent 70%)`,
               filter: 'blur(60px)'
             }}></div>
      </div>

      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
        }
        
        @keyframes shimmer {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
        
        @keyframes pulse-glow {
          0%, 100% { opacity: 0.6; transform: scale(1); }
          50% { opacity: 0.9; transform: scale(1.05); }
        }
        
        @keyframes scanline {
          0% { transform: translateY(-100%); }
          100% { transform: translateY(100%); }
        }
        
        .float-animation {
          animation: float 6s ease-in-out infinite;
        }
        
        .shimmer-effect {
          animation: shimmer 2s infinite;
        }
        
        .pulse-glow {
          animation: pulse-glow 2s ease-in-out infinite;
        }
        
        .scanline {
          animation: scanline 8s linear infinite;
        }
        
        .glass-panel {
          background: linear-gradient(135deg, rgba(255, 255, 255, 0.9) 0%, rgba(245, 245, 245, 0.95) 100%);
          backdrop-filter: blur(20px);
          border: 1px solid rgba(255, 255, 255, 0.2);
          box-shadow: 
            0 20px 40px rgba(0, 0, 0, 0.1),
            0 8px 16px rgba(0, 0, 0, 0.08),
            0 4px 8px rgba(0, 0, 0, 0.06),
            inset 0 1px 0 rgba(255, 255, 255, 0.5),
            inset 0 -1px 0 rgba(0, 0, 0, 0.1);
        }
        
        .cyber-border {
          position: relative;
          border: 1px solid ${COLORS.secondary.blue}30;
        }
        
        .cyber-border::before {
          content: '';
          position: absolute;
          top: -2px;
          left: -2px;
          right: -2px;
          bottom: -2px;
          border: 2px solid transparent;
          background: linear-gradient(45deg, ${COLORS.primary.main}, ${COLORS.secondary.blue}) border-box;
          -webkit-mask: 
            linear-gradient(#fff 0 0) padding-box, 
            linear-gradient(#fff 0 0);
          mask: 
            linear-gradient(#fff 0 0) padding-box, 
            linear-gradient(#fff 0 0);
          -webkit-mask-composite: xor;
          mask-composite: exclude;
          border-radius: inherit;
          opacity: 0;
          transition: opacity 0.3s;
        }
        
        .cyber-border:hover::before {
          opacity: 0.5;
        }
        
        .gradient-text {
          background: linear-gradient(135deg, ${COLORS.primary.main}, ${COLORS.secondary.blue});
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        
        .role-card-hover {
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }
        
        .role-card-hover:hover {
          transform: translateY(-4px) scale(1.02);
        }
      `}</style>

      <div className="container mx-auto px-4 py-8 relative z-10">
        {/* Enhanced HEADER */}
        <div className="flex items-center justify-between mb-10">
          <div className="flex items-center gap-4">
            <div className="relative group">
              <div className="absolute -inset-3 rounded-2xl blur-xl opacity-70 group-hover:opacity-100 transition-opacity"
                   style={{ background: `linear-gradient(to right, ${COLORS.primary.main}20, ${COLORS.secondary.blue}20)` }}></div>
              <div className="relative w-14 h-14 rounded-xl flex items-center justify-center overflow-hidden"
                   style={{ 
                     background: `linear-gradient(135deg, ${COLORS.primary.main}, ${COLORS.secondary.blue})`,
                     boxShadow: `0 12px 30px ${COLORS.primary.main}30`
                   }}>
                <ShieldCheck size={24} className="text-white relative z-10" />
                <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/30 to-transparent"></div>
              </div>
              <div className="absolute -top-1 -right-1 w-6 h-6 rounded-full flex items-center justify-center"
                   style={{ 
                     background: COLORS.secondary.blue,
                     border: '3px solid white'
                   }}>
                <Zap size={10} className="text-white" />
              </div>
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-gray-900">
                ACCESS INTELLIGENCE
              </h1>
              <p className="text-gray-600 text-sm tracking-wide flex items-center gap-2">
                <span className="flex items-center gap-1">
                  <Globe size={12} className="text-gray-600" />
                  Enterprise Security Platform
                </span>
                <span className="w-1 h-1 rounded-full bg-gray-400"></span>
                <span className="text-xs px-2 py-0.5 rounded-full font-medium bg-gray-100 text-gray-700 border border-gray-300">
                  v3.0 — Next Gen
                </span>
              </p>
            </div>
          </div>

          <div className="hidden lg:flex items-center gap-4">
            <div className="flex -space-x-2">
              <div className="w-8 h-8 rounded-full border-2 border-white flex items-center justify-center"
                   style={{ background: COLORS.secondary.blue }}>
                <Cpu size={12} className="text-white" />
              </div>
              <div className="w-8 h-8 rounded-full border-2 border-white flex items-center justify-center"
                   style={{ background: COLORS.primary.main }}>
                <CloudCog size={12} className="text-white" />
              </div>
              <div className="w-8 h-8 rounded-full border-2 border-white flex items-center justify-center"
                   style={{ background: COLORS.secondary.brown }}>
                <ShieldCheck size={12} className="text-white" />
              </div>
            </div>
            <div className="px-4 py-2 rounded-xl glass-panel border border-gray-300">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-green-500 pulse-glow"></div>
                <Globe size={16} className="text-gray-700" />
                <span className="text-sm font-medium text-gray-900">Microsoft Entra ID</span>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid lg:grid-cols-2 gap-8">
          {/* LEFT — Enhanced ROLES Section */}
          <div>
            <div className="flex items-center gap-3 mb-6">
              <div className="relative">
                <Users className="text-gray-900" size={28} />
                <div className="absolute -inset-2 rounded-full blur-sm"
                     style={{ background: `${COLORS.secondary.blue}20` }}></div>
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Role-Based Access</h2>
                <p className="text-gray-600 text-sm">Select your access level for enterprise security</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {roles.map(r => {
                const RoleIcon = r.icon;
                const isActive = activeRole === r.role;
                const isHovered = hoveredRole === r.role;
                
                return (
                  <motion.div
                    key={r.role}
                    className={`glass-panel p-5 rounded-2xl cursor-pointer role-card-hover cyber-border relative overflow-hidden group ${
                      isActive ? 'ring-2 ring-gray-300' : ''
                    }`}
                    onClick={() => setActiveRole(r.role)}
                    onMouseEnter={() => setHoveredRole(r.role)}
                    onMouseLeave={() => setHoveredRole(null)}
                    whileHover={{ scale: 1.02 }}
                    style={{
                      borderLeft: `4px solid ${r.color}`,
                      background: `linear-gradient(135deg, ${r.color}10, ${r.color}05)`
                    }}
                  >
                    {/* Shimmer effect */}
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
                    
                    <div className="relative z-10">
                      <div className="flex justify-between items-start mb-3">
                        <div className="flex gap-3 items-center">
                          <div className="w-12 h-12 rounded-xl flex items-center justify-center"
                               style={{ 
                                 background: isActive ? r.gradient : `${r.color}10`,
                                 border: `1px solid ${r.color}30`
                               }}>
                            <RoleIcon size={20} style={{ color: isActive ? 'white' : r.color }} />
                          </div>
                          <div>
                            <h3 className="font-bold text-gray-900 text-lg">{r.role}</h3>
                            <p className="text-xs text-gray-600">{r.badge}</p>
                          </div>
                        </div>
                        {isActive && (
                          <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            className="w-6 h-6 rounded-full flex items-center justify-center"
                            style={{ background: COLORS.secondary.blue }}
                          >
                            <CheckCircle size={14} className="text-white" />
                          </motion.div>
                        )}
                      </div>
                      
                      {/* Role description */}
                      <p className="text-sm text-gray-700 mb-3 line-clamp-2">{r.description}</p>
                      
                      {/* Permissions tags */}
                      <div className="flex flex-wrap gap-1.5">
                        {r.permissions.slice(0, 2).map((perm, idx) => (
                          <span
                            key={idx}
                            className="text-xs px-2 py-1 rounded-full bg-gray-100 text-gray-700 border border-gray-300"
                          >
                            {perm}
                          </span>
                        ))}
                        {r.permissions.length > 2 && (
                          <span className="text-xs px-2 py-1 rounded-full bg-gray-100 text-gray-600">
                            +{r.permissions.length - 2} more
                          </span>
                        )}
                      </div>
                    </div>
                    
                    {/* Hover tooltip */}
                    {isHovered && !isActive && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="absolute -top-2 right-4 px-3 py-2 rounded-lg text-xs bg-white border border-gray-300 shadow-lg z-20"
                      >
                        Click to select
                        <div className="absolute -bottom-1 right-1/2 transform translate-x-1/2 w-2 h-2 rotate-45 bg-white border-b border-r border-gray-300"></div>
                      </motion.div>
                    )}
                  </motion.div>
                );
              })}
            </div>
          </div>

          {/* RIGHT — Reduced Height LOGIN BOX */}
          <div className="w-full flex justify-center items-start">
            <div className="glass-panel p-6 rounded-2xl cyber-border max-w-md w-full" style={{ marginTop: "18%" }}>
              {/* Header with animation */}
              <div className="text-center mb-5 relative">
                <div className="relative w-16 h-16 mx-auto mb-3 rounded-2xl flex items-center justify-center overflow-hidden float-animation"
                     style={{ 
                       background: `linear-gradient(135deg, ${COLORS.primary.main}, ${COLORS.secondary.blue})`,
                       boxShadow: `0 15px 30px ${COLORS.primary.main}30`
                     }}>
                  <LogIn size={24} className="text-white relative z-10" />
                  <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/30 to-transparent"></div>
                </div>
                <h2 className="text-xl font-bold text-gray-900 mb-1">
                  <span className="gradient-text">SECURE LOGIN</span>
                </h2>
                <p className="text-gray-600 text-xs tracking-wide">Authentication via Microsoft Entra ID</p>
              </div>

              {/* Messages */}
              <AnimatePresence>
                {message && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="mb-4 p-3 rounded-xl border"
                    style={{ 
                      borderColor: `${COLORS.secondary.blue}40`,
                      background: `linear-gradient(135deg, ${COLORS.secondary.blueLight}, rgba(255, 255, 255, 0.9))`
                    }}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0"
                           style={{ 
                             background: `${COLORS.secondary.blue}20`,
                             border: `1px solid ${COLORS.secondary.blue}40`
                           }}>
                        <CheckCircle size={14} style={{ color: COLORS.secondary.blue }} />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">{message}</p>
                        <p className="text-xs text-gray-600">Redirecting to dashboard...</p>
                      </div>
                    </div>
                  </motion.div>
                )}
                
                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="mb-4 p-3 rounded-xl border"
                    style={{ 
                      borderColor: `${COLORS.secondary.brown}40`,
                      background: `linear-gradient(135deg, ${COLORS.secondary.brownLight}, rgba(255, 255, 255, 0.9))`
                    }}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0"
                           style={{ 
                             background: `${COLORS.secondary.brown}20`,
                             border: `1px solid ${COLORS.secondary.brown}40`
                           }}>
                        <AlertCircle size={14} style={{ color: COLORS.secondary.brown }} />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900">{error}</p>
                      </div>
                      <button
                        onClick={() => setError("")}
                        className="p-1 hover:bg-gray-200 rounded-lg transition-colors"
                      >
                        <X size={14} className="text-gray-600" />
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Login Button */}
              <motion.button
                onClick={handleLogin}
                disabled={loading}
                whileHover={{ scale: loading ? 1 : 1.02 }}
                whileTap={{ scale: loading ? 1 : 0.98 }}
                className="w-full py-3 rounded-xl text-sm font-bold transition-all duration-300 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-3 relative overflow-hidden group mb-4"
                style={{ 
                  background: `linear-gradient(135deg, ${COLORS.primary.main}, ${COLORS.secondary.blue})`,
                  color: 'white',
                  boxShadow: `0 6px 24px ${COLORS.primary.main}30`
                }}
              >
                {/* Shimmer effect */}
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent shimmer-effect"></div>
                
                {loading ? (
                  <>
                    <Loader2 size={18} className="animate-spin relative z-10" />
                    <span className="relative z-10">Authenticating...</span>
                  </>
                ) : (
                  <>
                    <div className="relative z-10 flex items-center gap-3">
                      <div className="w-7 h-7 rounded-lg flex items-center justify-center bg-white/20">
                        <Globe size={14} />
                      </div>
                      <span>Sign in with Microsoft</span>
                    </div>
                    <ChevronRight size={16} className="relative z-10 group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </motion.button>

              {/* Role Selection Info */}
              {activeRole && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="mb-4 p-3 rounded-xl border"
                  style={{ 
                    borderColor: `${COLORS.primary.main}40`,
                    background: `linear-gradient(135deg, ${COLORS.primary.subtle}, rgba(255, 255, 255, 0.9))`
                  }}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0"
                         style={{ 
                           background: `${COLORS.primary.main}20`,
                           border: `1px solid ${COLORS.primary.main}40`
                         }}>
                      <CheckCircle size={14} style={{ color: COLORS.primary.main }} />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        Selected: <span className="text-gray-700">{activeRole}</span>
                      </p>
                      <p className="text-xs text-gray-600">Ready for secure authentication</p>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Encryption Status */}
              <div className="p-3 rounded-xl border text-center"
                   style={{ 
                     borderColor: `${COLORS.primary.main}40`,
                     background: `linear-gradient(135deg, ${COLORS.primary.subtle}, rgba(255, 255, 255, 0.9))`
                   }}>
                <div className="flex items-center justify-center gap-2 mb-1">
                  <LockKeyhole size={12} className="text-gray-700" />
                  <span className="text-xs text-gray-700">End-to-End Encryption</span>
                </div>
                <div className="flex items-center justify-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-green-500 pulse-glow"></div>
                  <span className="text-xs text-gray-700">AES-256 Bit Security</span>
                  <div className="w-2 h-2 rounded-full bg-green-500 pulse-glow"></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Enhanced FOOTER */}
        <div className="mt-8">
          <div className="flex flex-col items-center">
            <div className="glass-panel px-6 py-3 rounded-full flex items-center gap-6 mb-4 cyber-border">
              <div className="flex items-center gap-2">
                <Cpu size={16} className="text-gray-700" />
                <span className="text-sm font-medium text-gray-900">Powered by Microsoft Entra ID</span>
              </div>
              <div className="w-px h-4 bg-gray-300"></div>
              <div className="flex items-center gap-2">
                <Rocket size={16} className="text-gray-700" />
                <span className="text-sm font-medium text-gray-900">v3.0 — Next Gen Security</span>
              </div>
              <div className="w-px h-4 bg-gray-300"></div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-green-500 pulse-glow"></div>
                <span className="text-sm text-gray-600">System Operational</span>
              </div>
            </div>
            
            <div className="flex items-center gap-6">
              {[
                { label: "GDPR Compliant", color: COLORS.secondary.blue },
                { label: "HIPAA Ready", color: COLORS.primary.main },
                { label: "ISO 27001", color: COLORS.secondary.brown },
                { label: "SOC 2 Type II", color: COLORS.primary.dark }
              ].map((item, idx) => (
                <div key={idx} className="flex items-center gap-2 group relative">
                  <div className="w-2 h-2 rounded-full pulse-glow" style={{ background: item.color }}></div>
                  <span className="text-xs text-gray-600 font-medium">{item.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}