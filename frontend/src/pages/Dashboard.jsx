import { useEffect, useMemo, useState, useRef } from "react";
import axios from "axios";
import PageWrapper from "../components/PageWrapper";
import { motion, AnimatePresence } from "framer-motion";
import {
  FileText,
  Users,
  Shield,
  Briefcase,
  User,
  Search,
  RefreshCw,
  Download,
  Plus,
  Calendar,
  Clock,
  CheckCircle,
  XCircle,
  BarChart,
  AlertCircle,
  ChevronRight,
  Filter,
  MoreVertical,
  ExternalLink,
  TrendingUp,
  Loader2,
  Eye,
  EyeOff,
  UserCheck,
  UserX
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

export default function Dashboard() {
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedApp, setSelectedApp] = useState(null);
  const [odbcUsers, setOdbcUsers] = useState([]);
  const [odbcLoading, setOdbcLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });
  const [activeFilter, setActiveFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [showUserPanel, setShowUserPanel] = useState(false);
  const [hoveredCard, setHoveredCard] = useState(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  
  const loggedInUser = JSON.parse(localStorage.getItem("demoUser") || "{}");
  const containerRef = useRef(null);

  useEffect(() => {
    loadApplications();
  }, []);

  useEffect(() => {
    if (!message.text) return;
    const timer = setTimeout(() => setMessage({ type: "", text: "" }), 5000);
    return () => clearTimeout(timer);
  }, [message]);

  const downloadCsv = (rows) => {
    if (!rows || rows.length === 0) return;

    const headers = [
      "Employee ID",
      "Name",
      "Email",
      "Role",
      "Status"
    ];

    const csvRows = [];
    csvRows.push(headers.join(","));

    rows.forEach(u => {
      csvRows.push([
        `"${u.employeeId || ""}"`,
        `"${u.name || ""}"`,
        `"${u.email || ""}"`,
        `"${u.role || ""}"`,
        `"${u.status || ""}"`
      ].join(","));
    });

    const csvContent = csvRows.join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = window.URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = `external_users_${selectedApp}.csv`;
    a.click();

    window.URL.revokeObjectURL(url);
  };

  const loadApplications = async () => {
    setLoading(true);
    try {
      let res;
      if (loggedInUser.role?.toLowerCase().includes("security")) {
        res = await axios.get(`${API_BASE}/api/accessreview/applications`);
      } else {
        res = await axios.get(`${API_BASE}/api/accessreview/applications`, {
          params: { userEmail: loggedInUser.email }
        });
      }
      setApps(res.data ?? []);
      showMessage("success", "Applications loaded successfully");
    } catch (err) {
      setApps([]);
      showMessage("error", "Failed to load applications");
    } finally {
      setLoading(false);
    }
  };

  const showMessage = (type, text) => {
    setMessage({ type, text });
  };

  const loadOdbcData = async (appName) => {
    if (!appName) return;
    setOdbcLoading(true);
    setSelectedApp(appName);
    setShowUserPanel(true);
    
    try {
      let rawData = [];
      const res = await axios.get(`${API_BASE}/api/accessreview/fetch-odbc`, {
        params: { applicationName: appName }
      });
      rawData = res.data ?? [];

      const mapped = rawData.map((u) => ({
        id: u.employee_id,
        employeeId: String(u.employee_id),
        name: `${u.emp_firstname} ${u.emp_lastname}`.trim(),
        email: `${u.employee_id}@company.com`,
        role: typeof u.custom7 === "string" ? u.custom7 : "User",
        status: u.custom2?.toLowerCase() === "active"
          ? "approved"
          : u.custom2?.toLowerCase() === "inactive"
          ? "revoked"
          : "pending",
      }));

      setOdbcUsers(mapped);
      showMessage("success", `Loaded ${mapped.length} users from ${appName}`);
    } catch (err) {
      setOdbcUsers([]);
      showMessage("error", "Failed to load external users");
    } finally {
      setOdbcLoading(false);
    }
  };

  const handleApproveUser = async (userId) => {
    const user = odbcUsers.find(u => u.id === userId);
    if (!user) return;

    const res = await axios.post(
      `${API_BASE}/api/access/approve`,
      { employeeId: user.employeeId },
      { validateStatus: () => true }
    );

    if (res.status === 200) {
      setOdbcUsers(prev =>
        prev.map(u =>
          u.id === userId ? { ...u, status: "approved" } : u
        )
      );
      showMessage("success", `Approved ${user.name}`);
    } else {
      const msg = res.data?.message || res.data || "Approval failed";
      showMessage("error", `${msg} (${user.employeeId})`);
      console.warn("Approve failed:", res);
    }
  };

  const handleRevokeUser = async (userId) => {
    const user = odbcUsers.find(u => u.id === userId);
    if (!user) return;

    const res = await axios.post(
      `${API_BASE}/api/access/revoke`,
      { employeeId: user.employeeId },
      { validateStatus: () => true }
    );

    if (res.status === 200) {
      setOdbcUsers(prev =>
        prev.map(u =>
          u.id === userId ? { ...u, status: "revoked" } : u
        )
      );
      showMessage("success", `Revoked ${user.name}`);
    } else {
      const msg = res.data?.message || res.data || "Revoke failed";
      showMessage("error", `${msg} (${user.employeeId})`);
      console.warn("Revoke failed:", res);
    }
  };

  const filteredApps = useMemo(() => {
    let filtered = [...apps];
    
    if (searchQuery) {
      filtered = filtered.filter(app => 
        app.applicationName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        app.information?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    if (activeFilter !== "all") {
      filtered = filtered.filter(app => {
        const userEmail = loggedInUser.email?.toLowerCase();
        switch(activeFilter) {
          case "admin": return app.reviewer?.toLowerCase() === userEmail;
          case "business": return app.businessReviewer?.toLowerCase() === userEmail;
          case "fallback": return app.fallbackReviewer?.toLowerCase() === userEmail;
          default: return true;
        }
      });
    }
    
    return filtered;
  }, [apps, searchQuery, activeFilter, loggedInUser.email]);

  const stats = useMemo(() => {
    const today = new Date();
    const activeReviews = apps.filter(app => 
      app.startDate && new Date(app.startDate) <= today && 
      (!app.endDate || new Date(app.endDate) >= today)
    ).length;
    
    const pendingReviews = apps.filter(app => 
      app.startDate && new Date(app.startDate) > today
    ).length;

    return {
      totalApps: apps.length,
      activeReviews,
      pendingReviews,
      adminReviewer: apps.filter(a => a.reviewer?.toLowerCase() === loggedInUser.email?.toLowerCase()).length,
      businessReviewer: apps.filter(a => a.businessReviewer?.toLowerCase() === loggedInUser.email?.toLowerCase()).length,
      fallbackReviewer: apps.filter(a => a.fallbackReviewer?.toLowerCase() === loggedInUser.email?.toLowerCase()).length,
      pendingUsers: odbcUsers.filter(u => u.status === "pending").length,
      approvedUsers: odbcUsers.filter(u => u.status === "approved").length,
      revokedUsers: odbcUsers.filter(u => u.status === "revoked").length,
      upcomingDeadlines: apps.filter(a => a.endDate && new Date(a.endDate) <= new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)).length,
    };
  }, [apps, odbcUsers, loggedInUser.email]);

  const getInitials = (name = "") => {
    return name
      .split(' ')
      .map(word => word.charAt(0))
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const getRoleColor = (role) => {
    const colors = {
      admin: COLORS.secondary.blue,
      business: COLORS.secondary.brown,
      security: COLORS.primary.main,
      itadmin: COLORS.secondary.blue,
      user: COLORS.neutral.gray,
    };
    return colors[role?.toLowerCase()] || COLORS.neutral.gray;
  };

  const getRoleGradient = (role) => {
    const color = getRoleColor(role);
    return `linear-gradient(135deg, ${color}, ${color}dd)`;
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'approved': return {
        bg: "#d1fae5",
        text: "#065f46",
        border: "#a7f3d0"
      };
      case 'reviewed': return {
        bg: "#dbeafe",
        text: "#1e40af",
        border: "#93c5fd"
      };
      case 'pending': return {
        bg: "#fef3c7",
        text: "#92400e",
        border: "#fde68a"
      };
      case 'revoked': return {
        bg: "#fee2e2",
        text: "#991b1b",
        border: "#fecaca"
      };
      default: return {
        bg: "#f3f4f6",
        text: "#374151",
        border: "#e5e7eb"
      };
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "No date";
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      year: 'numeric'
    });
  };

  const getTimeRemaining = (endDate) => {
    if (!endDate) return null;
    const now = new Date();
    const end = new Date(endDate);
    const diff = end.getTime() - now.getTime();
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
    return days > 0 ? `${days} days` : "Expired";
  };

  return (
    <PageWrapper>
      {/* Light Background */}
      <div className="fixed inset-0 -z-10 bg-gradient-to-br from-gray-50 via-white to-gray-100">
        <div className="absolute inset-0 bg-[radial-gradient(#a5926c_1px,transparent_1px)] bg-[size:20px_20px] opacity-5"></div>
      </div>

      {/* Main Container */}
      <div className="min-h-screen text-gray-900">
        {/* Header */}
        <div className="bg-white border-b border-gray-200 shadow-sm">
          <div className="px-4 py-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg flex items-center justify-center"
                     style={{ backgroundColor: COLORS.primary.main }}>
                  <Shield className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h1 className="text-lg font-bold text-gray-900">Access Dashboard</h1>
                  <p className="text-xs text-gray-600">Monitor and manage access reviews</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <div className="hidden md:flex items-center gap-2">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search applications..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-9 pr-4 py-2 w-48 rounded-lg border border-gray-300 bg-white text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                    />
                  </div>
                  
                  <button
                    onClick={loadApplications}
                    disabled={loading}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 text-sm font-medium transition-colors"
                  >
                    <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                    Refresh
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white font-medium"
                       style={{ background: getRoleGradient(loggedInUser.role || "user") }}>
                    {getInitials(loggedInUser.name || loggedInUser.email)}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Notification */}
        <AnimatePresence>
          {message.text && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className={`px-4 py-2 ${
                message.type === "error" 
                  ? "bg-red-50 text-red-800 border-b border-red-200" 
                  : "bg-green-50 text-green-800 border-b border-green-200"
              }`}
            >
              <div className="max-w-7xl mx-auto flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {message.type === "error" ? <XCircle className="w-4 h-4" /> : <CheckCircle className="w-4 h-4" />}
                  <span className="text-sm font-medium">{message.text}</span>
                </div>
                <button onClick={() => setMessage({ type: "", text: "" })} className="p-1 hover:opacity-70">
                  <XCircle className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main Content */}
        <div className="px-4 py-4 max-h-[calc(100vh-140px)] overflow-y-auto">
          <div className="max-w-7xl mx-auto">
            
            {/* Quick Stats  */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-xl border border-gray-200 shadow-sm p-4"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Total Applications</p>
                    <p className="text-2xl font-bold text-gray-900">{stats.totalApps}</p>
                    <p className="text-xs text-gray-500">Managed in system</p>
                  </div>
                  <div className="w-12 h-12 rounded-lg flex items-center justify-center"
                       style={{ backgroundColor: `${COLORS.primary.main}15` }}>
                    <FileText className="w-6 h-6" style={{ color: COLORS.primary.main }} />
                  </div>
                </div>
                <div className="mt-3 pt-3 border-t border-gray-200">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-gray-600">Active</span>
                    <span className="text-green-600 font-medium">{stats.activeReviews}</span>
                  </div>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-white rounded-xl border border-gray-200 shadow-sm p-4"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Pending Reviews</p>
                    <p className="text-2xl font-bold text-gray-900">{stats.pendingReviews}</p>
                    <p className="text-xs text-gray-500">Require attention</p>
                  </div>
                  <div className="w-12 h-12 rounded-lg flex items-center justify-center"
                       style={{ backgroundColor: `${COLORS.secondary.brown}15` }}>
                    <Clock className="w-6 h-6" style={{ color: COLORS.secondary.brown }} />
                  </div>
                </div>
                <div className="mt-3 pt-3 border-t border-gray-200">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-gray-600">Deadlines</span>
                    <span className="text-amber-600 font-medium">{stats.upcomingDeadlines} soon</span>
                  </div>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-white rounded-xl border border-gray-200 shadow-sm p-4"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600 mb-1">My Assignments</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {stats.adminReviewer + stats.businessReviewer + stats.fallbackReviewer}
                    </p>
                    <p className="text-xs text-gray-500">Total responsibilities</p>
                  </div>
                  <div className="w-12 h-12 rounded-lg flex items-center justify-center"
                       style={{ backgroundColor: `${COLORS.secondary.blue}15` }}>
                    <User className="w-6 h-6" style={{ color: COLORS.secondary.blue }} />
                  </div>
                </div>
                <div className="mt-3 pt-3 border-t border-gray-200">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-gray-600">Admin</span>
                    <span className="text-blue-600 font-medium">{stats.adminReviewer}</span>
                  </div>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="bg-white rounded-xl border border-gray-200 shadow-sm p-4"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600 mb-1">External Users</p>
                    <p className="text-2xl font-bold text-gray-900">{odbcUsers.length}</p>
                    <p className="text-xs text-gray-500">Currently loaded</p>
                  </div>
                  <div className="w-12 h-12 rounded-lg flex items-center justify-center"
                       style={{ backgroundColor: `${COLORS.primary.main}15` }}>
                    <Users className="w-6 h-6" style={{ color: COLORS.primary.main }} />
                  </div>
                </div>
                <div className="mt-3 pt-3 border-t border-gray-200">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-gray-600">Approved</span>
                    <span className="text-green-600 font-medium">{stats.approvedUsers}</span>
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Main Content Area */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left Column - Applications */}
              <div className="lg:col-span-2">
                <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
                  <div className="px-4 py-3 border-b border-gray-200 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg flex items-center justify-center"
                           style={{ backgroundColor: `${COLORS.secondary.blue}15` }}>
                        <FileText className="w-5 h-5" style={{ color: COLORS.secondary.blue }} />
                      </div>
                      <div>
                        <h3 className="text-sm font-semibold text-gray-900">Applications ({filteredApps.length})</h3>
                        <p className="text-xs text-gray-500">Your assigned access reviews</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <div className="flex gap-1 p-1 bg-gray-100 rounded-lg">
                        {["all", "admin", "business", "fallback"].map((filter) => (
                          <button
                            key={filter}
                            onClick={() => setActiveFilter(filter)}
                            className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                              activeFilter === filter
                                ? "text-white"
                                : "text-gray-600 hover:text-gray-900 hover:bg-gray-200"
                            }`}
                            style={activeFilter === filter ? { backgroundColor: COLORS.primary.main } : {}}
                          >
                            {filter === "all" ? "All" : filter}
                          </button>
                        ))}
                      </div>
                      <button
                        onClick={loadApplications}
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                        title="Refresh"
                      >
                        <RefreshCw className="w-4 h-4 text-gray-600" />
                      </button>
                    </div>
                  </div>

                  <div className="overflow-y-auto max-h-[500px]">
                    {loading ? (
                      <div className="p-8 text-center">
                        <RefreshCw className="w-6 h-6 animate-spin mx-auto text-gray-400" />
                        <p className="text-sm text-gray-500 mt-2">Loading applications...</p>
                      </div>
                    ) : filteredApps.length === 0 ? (
                      <div className="p-8 text-center">
                        <FileText className="w-12 h-12 mx-auto text-gray-300 mb-3" />
                        <p className="text-sm text-gray-500">
                          {searchQuery ? "No applications found" : "No applications assigned"}
                        </p>
                      </div>
                    ) : (
                      <div className="divide-y divide-gray-200">
                        {filteredApps.map((app, index) => {
                          const isSelected = selectedApp === app.applicationName;
                          return (
                            <motion.div
                              key={index}
                              initial={{ opacity: 0, y: 20 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: index * 0.05 }}
                              whileHover={{ backgroundColor: `${COLORS.primary.main}08` }}
                              onClick={() => loadOdbcData(app.applicationName)}
                              className={`p-4 cursor-pointer transition-all ${
                                isSelected ? "bg-blue-50 border-l-4" : "border-l-4 border-transparent"
                              }`}
                              style={{ borderLeftColor: isSelected ? COLORS.secondary.blue : 'transparent' }}
                            >
                              <div className="flex items-start justify-between">
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center gap-3 mb-3">
                                    <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                                      isSelected 
                                        ? "text-white" 
                                        : "text-gray-400"
                                    }`}
                                    style={{ 
                                      backgroundColor: isSelected 
                                        ? COLORS.primary.main 
                                        : `${COLORS.primary.main}15` 
                                    }}>
                                      <FileText className="w-6 h-6" />
                                    </div>
                                    <div className="flex-1">
                                      <div className="flex items-center gap-2">
                                        <h4 className="font-medium text-gray-900 truncate">{app.applicationName}</h4>
                                        {isSelected && (
                                          <span className="px-2 py-1 rounded-full text-xs font-medium"
                                                style={{ 
                                                  backgroundColor: `${COLORS.secondary.blue}15`,
                                                  color: COLORS.secondary.blue
                                                }}>
                                            Selected
                                          </span>
                                        )}
                                      </div>
                                      <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                                        {app.information || "No description"}
                                      </p>
                                    </div>
                                  </div>
                                  
                                  <div className="flex flex-wrap gap-3">
                                    {app.reviewer && (
                                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium"
                                            style={{ 
                                              backgroundColor: `${COLORS.secondary.blue}15`,
                                              color: COLORS.secondary.blue
                                            }}>
                                        <Shield className="w-3 h-3" />
                                        Admin: {app.reviewer.split('@')[0]}
                                      </span>
                                    )}
                                    {app.businessReviewer && (
                                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium"
                                            style={{ 
                                              backgroundColor: `${COLORS.secondary.brown}15`,
                                              color: COLORS.secondary.brown
                                            }}>
                                        <Briefcase className="w-3 h-3" />
                                        Business: {app.businessReviewer.split('@')[0]}
                                      </span>
                                    )}
                                  </div>
                                </div>
                                
                                <div className="ml-4 flex items-center">
                                  <ChevronRight className={`w-5 h-5 text-gray-400 transition-transform ${
                                    isSelected ? "rotate-90" : ""
                                  }`} />
                                </div>
                              </div>
                            </motion.div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Right Column - User Profile & Quick Actions */}
              <div className="space-y-6">
                {/* User Profile Card */}
                <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-14 h-14 rounded-xl flex items-center justify-center text-white font-bold text-lg"
                         style={{ background: getRoleGradient(loggedInUser.role || "user") }}>
                      {getInitials(loggedInUser.name || loggedInUser.email)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-bold text-gray-900 truncate">{loggedInUser.name}</h4>
                      <p className="text-sm text-gray-600 truncate">{loggedInUser.email}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="px-2 py-1 rounded-full text-xs font-medium"
                              style={{ 
                                backgroundColor: `${getRoleColor(loggedInUser.role)}15`,
                                color: getRoleColor(loggedInUser.role)
                              }}>
                          {loggedInUser.role || "User"}
                        </span>
                        <div className="w-2 h-2 rounded-full bg-green-500"></div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-3 gap-3">
                    <div className="text-center">
                      <div className="text-xl font-bold text-gray-900">{stats.adminReviewer}</div>
                      <div className="text-xs text-gray-600">Admin</div>
                    </div>
                    <div className="text-center">
                      <div className="text-xl font-bold text-gray-900">{stats.businessReviewer}</div>
                      <div className="text-xs text-gray-600">Business</div>
                    </div>
                    <div className="text-center">
                      <div className="text-xl font-bold text-gray-900">{stats.fallbackReviewer}</div>
                      <div className="text-xs text-gray-600">Fallback</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ODBC Users Panel */}
        <AnimatePresence>
          {showUserPanel && selectedApp && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-start justify-center pt-24 p-4 z-50"
              onClick={() => setShowUserPanel(false)}
            >
              <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
                className="bg-white rounded-xl shadow-2xl w-full max-w-6xl max-h-[90vh] overflow-hidden border border-gray-300"
              >
                {/* Panel Header */}
                <div className="px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-white">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-lg flex items-center justify-center"
                           style={{ backgroundColor: COLORS.primary.main }}>
                        <Users className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <h2 className="text-lg font-semibold text-gray-900">
                          External Users - <span style={{ color: COLORS.secondary.blue }}>{selectedApp}</span>
                        </h2>
                        <p className="text-sm text-gray-600">Manage user access and permissions</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3">
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => downloadCsv(odbcUsers)}
                        disabled={odbcUsers.length === 0}
                        className="px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                      >
                        <Download className="w-4 h-4" />
                        Download CSV
                      </motion.button>

                      <button
                        onClick={() => loadOdbcData(selectedApp)}
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                        disabled={odbcLoading}
                      >
                        <RefreshCw className={`w-4 h-4 text-gray-600 ${odbcLoading ? 'animate-spin' : ''}`} />
                      </button>

                      <button
                        onClick={() => {
                          setShowUserPanel(false);
                          setSelectedApp(null);
                          setOdbcUsers([]);
                        }}
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                      >
                        <XCircle className="w-4 h-4 text-gray-600" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Users Table */}
                <div className="overflow-y-auto max-h-[58vh]">
                  <table className="w-full">
                    <thead className="bg-gray-50 sticky top-0">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">User</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">Role</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">Status</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {odbcLoading ? (
                        <tr>
                          <td colSpan={4} className="px-6 py-12">
                            <div className="flex items-center justify-center gap-3">
                              <RefreshCw className="w-6 h-6 animate-spin text-gray-400" />
                              <p className="text-gray-600">Loading users...</p>
                            </div>
                          </td>
                        </tr>
                      ) : odbcUsers.length === 0 ? (
                        <tr>
                          <td colSpan={4} className="px-6 py-12">
                            <div className="text-center">
                              <Users className="w-12 h-12 mx-auto text-gray-300 mb-3" />
                              <p className="text-gray-600">No external users found</p>
                            </div>
                          </td>
                        </tr>
                      ) : (
                        odbcUsers.map((user, index) => {
                          const statusColors = getStatusColor(user.status);
                          return (
                            <motion.tr
                              key={user.id}
                              initial={{ opacity: 0, y: 20 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: index * 0.03 }}
                              className="hover:bg-gray-50 transition-colors"
                            >
                              <td className="px-6 py-2">
                                <div className="flex items-center gap-3">
                                  <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-medium"
                                       style={{ background: getRoleGradient(user.role) }}>
                                    {getInitials(user.name)}
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <div className="font-medium text-gray-900">{user.name}</div>
                                    <div className="text-xs text-gray-600 truncate">{user.email}</div>
                                  </div>
                                </div>
                              </td>
                              
                              <td className="px-6 py-2">
                                <span className="inline-block px-3 py-1 rounded-full text-xs font-medium"
                                      style={{ 
                                        backgroundColor: `${getRoleColor(user.role)}15`,
                                        color: getRoleColor(user.role)
                                      }}>
                                  {user.role}
                                </span>
                              </td>
                              
                              <td className="px-6 py-2">
                                <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border`}
                                      style={{
                                        backgroundColor: statusColors.bg,
                                        color: statusColors.text,
                                        borderColor: statusColors.border
                                      }}>
                                  <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: statusColors.text }}></div>
                                  {user.status.charAt(0).toUpperCase() + user.status.slice(1)}
                                </span>
                              </td>
                              
                              <td className="px-6 py-2">
                                <div className="flex items-center gap-2">
                                  <motion.button
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    onClick={() => handleApproveUser(user.id)}
                                    disabled={user.status === "approved"}
                                    className={`px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 ${
                                      user.status === "approved"
                                        ? "bg-green-100 text-green-800 cursor-not-allowed"
                                        : "text-white"
                                    }`}
                                    style={user.status !== "approved" ? { backgroundColor: COLORS.secondary.blue } : {}}
                                  >
                                    <CheckCircle className="w-4 h-4" />
                                    {user.status === "approved" ? "Approved" : "Approve"}
                                  </motion.button>
                                  
                                  <motion.button
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    onClick={() => handleRevokeUser(user.id)}
                                    className="px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 border text-red-600 hover:bg-red-50"
                                    style={{ 
                                      borderColor: COLORS.secondary.brown,
                                      color: COLORS.secondary.brown
                                    }}
                                  >
                                    <XCircle className="w-4 h-4" />
                                    Revoke
                                  </motion.button>
                                </div>
                              </td>
                            </motion.tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Panel Footer */}
                {odbcUsers.length > 0 && (
                  <div className="px-6 py-4 border-t border-gray-200 bg-gray-50">
                    <div className="flex items-center justify-between">
                      <div className="text-sm text-gray-600">
                        Showing {odbcUsers.length} users • <span className="text-amber-600 font-medium">{stats.pendingUsers} pending</span> • <span className="text-green-600 font-medium">{stats.approvedUsers} approved</span> • <span className="text-red-600 font-medium">{stats.revokedUsers} revoked</span>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full bg-amber-500"></div>
                          <span className="text-xs text-gray-600">Pending</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full bg-green-500"></div>
                          <span className="text-xs text-gray-600">Approved</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full bg-red-500"></div>
                          <span className="text-xs text-gray-600">Revoked</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </PageWrapper>
  );
}