import { useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ShieldCheck,
  LogOut,
  ChevronDown,
  User,
  Settings,
  Bell,
  Search,
  Globe,
  Cpu,
  Cloud,
  Zap,
  Sparkles
} from "lucide-react";

export default function Navbar() {
  const { pathname } = useLocation();

  const user = JSON.parse(localStorage.getItem("demoUser") || "{}");
  const role = user?.role || "User";
  const userName = user?.name || "User";

  const COLORS = {
    primary: { 
      main: "#857550",
      light: "#a5926c",
      dark: "#6c5d40"
    },
    secondary: {
      blue: "#00A0AF",
      brown: "#C68B66",
      cream: "#FECB8B"
    },
    neutral: {
      gray: "#76777A",
      lightGray: "#f5f5f5",
      white: "#ffffff",
      text: "#333333",
      border: "#e5e5e5"
    }
  };

  const getRoleColor = () => {
    switch (role.toLowerCase()) {
      case "security": return COLORS.secondary.blue;
      case "admin": return COLORS.primary.main;
      case "business": return COLORS.secondary.blue;
      case "itadmin": return COLORS.secondary.blue;
      case "user": return COLORS.neutral.gray;
      default: return COLORS.secondary.blue;
    }
  };

  const getRoleGradient = () => {
    const roleColor = getRoleColor();
    return {
      background: `linear-gradient(135deg, ${roleColor}, ${roleColor}dd)`,
    };
  };

  const getInitials = (name = "") => {
    return name
      .split(" ")
      .map(word => word.charAt(0))
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <motion.header
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: "spring", damping: 20, stiffness: 100 }}
      className="fixed top-0 left-0 w-full z-50 bg-white/95 backdrop-blur-sm border-b border-gray-200 shadow-sm"
    >
      <div className="relative max-w-7xl mx-auto flex items-center justify-between px-6 py-4">
        {/* Brand Section */}
        <motion.div 
          whileHover={{ scale: 1.02 }}
          className="relative flex items-center gap-4 group"
        >
          <div className="relative">
            <div 
              className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold shadow-md"
              style={{ backgroundColor: COLORS.primary.main }}
            >
              <ShieldCheck size={22} />
            </div>
            <motion.div 
              initial={false}
              animate={{ scale: 1 }}
              whileHover={{ scale: 1.1 }}
              className="absolute inset-0 rounded-xl border-2"
              style={{ borderColor: `${COLORS.primary.main}40` }}
            />
          </div>
          
          <div>
            <h1 className="text-xl font-bold text-gray-900">
              Access Intelligence
            </h1>
            <div className="flex items-center gap-2 mt-0.5">
              <div className="relative">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75"
                    style={{ backgroundColor: COLORS.secondary.blue }}
                  ></span>
                  <span className="relative inline-flex rounded-full h-2 w-2"
                    style={{ backgroundColor: COLORS.secondary.blue }}
                  ></span>
                </span>
              </div>
              <p className="text-xs text-gray-600">
                {role} Portal • Enterprise Security
              </p>
            </div>
          </div>
        </motion.div>

        {/* Actions Section */}
        <div className="flex items-center gap-4">
          {/* Action Buttons */}
          <div className="hidden md:flex items-center gap-2">
            <motion.button 
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="p-2.5 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <Search size={18} className="text-gray-600" />
            </motion.button>
            <motion.button 
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="p-2.5 rounded-lg hover:bg-gray-100 transition-colors relative"
            >
              <Bell size={18} className="text-gray-600" />
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-red-500"></span>
            </motion.button>
          {role?.toLowerCase() === "security" && (
  <motion.button 
    whileHover={{ scale: 1.05 }}
    whileTap={{ scale: 0.95 }}
    className="p-2.5 rounded-lg hover:bg-gray-100 transition-colors"
    onClick={() => window.location.href = "/settings"}
  >
    <Settings size={18} className="text-gray-600" />
  </motion.button>
)}
          </div>

          {/* Role Badge */}
          <motion.div 
            whileHover={{ scale: 1.05 }}
            className="relative group"
          >
            <div 
              className="px-4 py-1.5 rounded-lg text-xs font-semibold border"
              style={{
                backgroundColor: `${getRoleColor()}15`,
                color: getRoleColor(),
                borderColor: `${getRoleColor()}30`
              }}
            >
              {role}
            </div>
          </motion.div>

          {/* Profile Card */}
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="relative z-20 flex items-center gap-3 
                      px-4 py-2 rounded-lg 
                      bg-white shadow-sm border border-gray-200"
          >
            <div className="text-right">
              <div className="text-sm font-medium text-gray-900 truncate max-w-[160px]">
                {userName}
              </div>
              <div className="text-xs text-gray-600 truncate max-w-[160px]">
                {user?.email}
              </div>
            </div>

            <div className="relative">
              <div 
                className="w-10 h-10 rounded-lg flex items-center justify-center text-white font-bold shadow-sm"
                style={getRoleGradient()}
              >
                {getInitials(userName)}
              </div>
              <div className="absolute -bottom-1 -right-1 w-3 h-3 rounded-full bg-green-400 border-2 border-white"></div>
            </div>

            <motion.button 
              whileHover={{ backgroundColor: COLORS.neutral.lightGray }}
              className="p-1.5 rounded-md transition-colors"
            >
              <ChevronDown size={16} className="text-gray-500" />
            </motion.button>
          </motion.div>

          {/* Logout Button */}
          <div className="border-l border-gray-200 pl-4">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => {
                localStorage.removeItem("demoUser");
                window.location.href = "/login";
              }}
              className="px-5 py-2.5 rounded-lg text-sm font-medium text-white flex items-center gap-2 relative overflow-hidden"
              style={{ backgroundColor: COLORS.secondary.brown }}
            >
              <LogOut size={16} className="relative z-10" />
              <span className="relative z-10">Logout</span>
            </motion.button>
          </div>
        </div>
      </div>
    </motion.header>
  );
}