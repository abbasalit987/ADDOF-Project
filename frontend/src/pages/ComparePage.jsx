import React, { useEffect, useState, useMemo } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import PageWrapper from "../components/PageWrapper";
import { 
  Users, 
  FileText, 
  Plus, 
  Edit2, 
  Search, 
  Download, 
  RefreshCw,
  Shield,
  Calendar,
  Mail,
  CheckCircle,
  XCircle,
  Trash2,
  BarChart,
  Clock,
  Repeat,
  User,
  Briefcase,
  Server,
  AlertCircle,
  ArrowRight,
  ChevronRight,
  Settings,
  Database,
  Cloud
} from "lucide-react";

import { API_BASE_URL } from "../config/env";

const API_BASE = API_BASE_URL;

const loggedInUser = JSON.parse(localStorage.getItem("demoUser") || "{}");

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

// CSV helpers remain the same
const convertAppsToCSV = (applications) => {
  if (!applications || applications.length === 0) return "";
  const safeToString = (value) => {
    if (value === null || value === undefined) return "";
    if (typeof value === "number" || typeof value === "boolean") return String(value);
    return String(value || "");
  };
  const headers = [
    "Application Name", "Description", "Admin Reviewer", "Business Reviewer", 
    "IT Admin Reviewer", "Fallback Reviewer", "Start Date", "End Date", 
    "Review Duration (days)", "Review Recurrence", "Recurrence End Type",
    "Recurrence End Date", "Recurrence End Occurrences", "Notifications Email"
  ];
  const rows = applications.map(app => {
    const values = [
      app.applicationName || "",
      app.information || "",
      app.reviewer || "",
      app.businessReviewer || "",
      app.itAdminReviewer || "",
      app.fallbackReviewer || "",
      app.startDate || "",
      app.endDate || "",
      safeToString(app.reviewDurationDays),
      app.reviewRecurrence || "",
      app.recurrenceEndType || "",
      app.recurrenceEndDate || "",
      safeToString(app.recurrenceEndOccurrences),
      app.sendNotificationsEmail || "",
    ];
    return values.map(value => `"${safeToString(value).replace(/"/g, '""')}"`).join(",");
  });
  return [headers.join(","), ...rows].join("\n");
};

const downloadCSV = (csvContent, filename) => {
  const BOM = "\uFEFF";
  const blob = new Blob([BOM + csvContent], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");
  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", filename);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }
};

export default function ComparePage() {
  const [users, setUsers] = useState([]);
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });
  const [searchQuery, setSearchQuery] = useState("");
  const [downloadingCSV, setDownloadingCSV] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [showCompareModal, setShowCompareModal] = useState(false);
  const [compareData, setCompareData] = useState([]);
  const [selectedApp, setSelectedApp] = useState(null);
  const [filterRole, setFilterRole] = useState("all");
  
  // Complete Create Form
  const [createForm, setCreateForm] = useState({
    applicationName: "",
    information: "",
    reviewer: "",
    businessReviewer: "",
    itAdminReviewer: "",
    fallbackReviewer: "",
    startDate: "",
    endDate: "",
    reviewDurationDays: "",
    reviewRecurrence: "OneTime",
    recurrenceEndType: "Never",
    recurrenceEndDate: "",
    recurrenceEndOccurrences: "",
    sendNotificationsEmail: ""
  });
  
  // Update state
  const [updateForm, setUpdateForm] = useState(null);
  const [updateSearchName, setUpdateSearchName] = useState("");

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (!message.text) return;
    const timer = setTimeout(() => setMessage({ type: "", text: "" }), 5000);
    return () => clearTimeout(timer);
  }, [message]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [usersRes, appsRes] = await Promise.all([
        axios.get(`${API_BASE}/api/accessreview/users`),
        axios.get(`${API_BASE}/api/accessreview/applications`, {
          params: loggedInUser.role?.toLowerCase() === "security" ? {} : { userEmail: loggedInUser.email }
        })
      ]);
      setUsers(usersRes.data ?? []);
      setApps(appsRes.data ?? []);
      showMessage("success", "Data loaded successfully");
    } catch (err) {
      showMessage("error", "Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  const showMessage = (type, text) => {
    setMessage({ type, text });
  };

  const handleCreateChange = (e) => {
    const { name, value } = e.target;
    setCreateForm(prev => ({ ...prev, [name]: value }));
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    if (!createForm.applicationName.trim()) {
      showMessage("error", "Application name is required");
      return;
    }
    
    setLoading(true);
    try {
      await axios.post(`${API_BASE}/api/accessreview/applications`, {
        ...createForm,
        reviewDurationDays: createForm.reviewDurationDays ? Number(createForm.reviewDurationDays) : null,
        recurrenceEndOccurrences: createForm.recurrenceEndOccurrences ? Number(createForm.recurrenceEndOccurrences) : null,
      });
      showMessage("success", "Access review created successfully");
      // Reset form
      setCreateForm({
        applicationName: "",
        information: "",
        reviewer: "",
        businessReviewer: "",
        itAdminReviewer: "",
        fallbackReviewer: "",
        startDate: "",
        endDate: "",
        reviewDurationDays: "",
        reviewRecurrence: "OneTime",
        recurrenceEndType: "Never",
        recurrenceEndDate: "",
        recurrenceEndOccurrences: "",
        sendNotificationsEmail: ""
      });
      setShowCreateModal(false);
      await loadData();
    } catch (err) {
      showMessage("error", err.response?.data?.message || "Failed to create access review");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateLoad = async () => {
    if (!updateSearchName.trim()) {
      showMessage("error", "Enter application name to load");
      return;
    }
    setLoading(true);
    try {
      const res = await axios.get(
        `${API_BASE}/api/accessreview/applications/${encodeURIComponent(updateSearchName)}`
      );
      setUpdateForm({
        ...res.data,
        reviewer: res.data.reviewer || "",
        businessReviewer: res.data.businessReviewer || "",
        itAdminReviewer: res.data.itAdminReviewer || "",
        fallbackReviewer: res.data.fallbackReviewer || "",
        startDate: res.data.startDate || "",
        endDate: res.data.endDate || "",
        reviewDurationDays: res.data.reviewDurationDays ?? "",
        recurrenceEndOccurrences: res.data.recurrenceEndOccurrences ?? "",
        sendNotificationsEmail: res.data.sendNotificationsEmail || ""
      });
      showMessage("success", "Application loaded successfully");
    } catch (err) {
      setUpdateForm(null);
      showMessage("error", "Application not found");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateChange = (e) => {
    const { name, value } = e.target;
    setUpdateForm(prev => ({ ...prev, [name]: value }));
  };

  const handleUpdateSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.put(
        `${API_BASE}/api/accessreview/applications/${encodeURIComponent(updateForm.applicationName)}`,
        {
          ...updateForm,
          reviewDurationDays: updateForm.reviewDurationDays ? Number(updateForm.reviewDurationDays) : 0,
          recurrenceEndOccurrences: updateForm.recurrenceEndOccurrences ? Number(updateForm.recurrenceEndOccurrences) : 0,
        }
      );
      showMessage("success", "Access review updated successfully");
      setShowUpdateModal(false);
      setUpdateForm(null);
      setUpdateSearchName("");
      await loadData();
    } catch (err) {
      showMessage("error", "Failed to update access review");
    } finally {
      setLoading(false);
    }
  };

  const handleCompare = async (appName) => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE}/api/compare`);
      setCompareData(Array.isArray(res.data) ? res.data : []);
      setSelectedApp(appName);
      setShowCompareModal(true);
      showMessage("success", `Comparing "${appName}" with Entra`);
    } catch (err) {
      showMessage("error", "Failed to compare with Entra");
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadCSV = () => {
    setDownloadingCSV(true);
    try {
      const csvContent = convertAppsToCSV(apps);
      const today = new Date();
      const filename = `access-reviews-${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}.csv`;
      downloadCSV(csvContent, filename);
      showMessage("success", `CSV exported with ${apps.length} applications`);
    } catch (error) {
      showMessage("error", "Failed to generate CSV");
    } finally {
      setDownloadingCSV(false);
    }
  };

  // Get user lists for dropdowns
  const adminUsers = useMemo(() => users.filter(u => u.role === "Admin"), [users]);
  const businessUsers = useMemo(() => users.filter(u => u.role === "Business"), [users]);
  const itAdminUsers = useMemo(() => users.filter(u => u.role === "ITAdmin"), [users]);

  const stats = useMemo(() => {
    const today = new Date();
    return {
      totalApps: apps.length,
      activeReviews: apps.filter(app => app.startDate && new Date(app.startDate) <= today).length,
      pendingReviews: apps.filter(app => app.startDate && new Date(app.startDate) > today).length,
      totalUsers: users.length,
      adminCount: users.filter(u => u.role === "Admin").length,
      businessCount: users.filter(u => u.role === "Business").length,
    };
  }, [apps, users]);

  const filteredApps = useMemo(() => {
    return apps.filter(app => {
      if (!searchQuery) return true;
      const query = searchQuery.toLowerCase();
      return app.applicationName?.toLowerCase().includes(query) || 
             app.information?.toLowerCase().includes(query) ||
             app.reviewer?.toLowerCase().includes(query);
    });
  }, [apps, searchQuery]);

  const filteredUsers = useMemo(() => {
    return users.filter(user => {
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        return user.name?.toLowerCase().includes(query) || user.email?.toLowerCase().includes(query);
      }
      if (filterRole !== "all") {
        return user.role === filterRole;
      }
      return true;
    });
  }, [users, searchQuery, filterRole]);

  const getInitials = (name = "") => {
    return name.split(" ").map(word => word.charAt(0)).join("").toUpperCase().slice(0, 2);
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

  return (
    <PageWrapper>
      {/* Light Background */}
      <div className="fixed inset-0 -z-10 bg-gradient-to-br from-gray-50 via-white to-gray-100">
        <div className="absolute inset-0 bg-[radial-gradient(#a5926c_1px,transparent_1px)] bg-[size:20px_20px] opacity-5"></div>
      </div>

      {/* Main Container - No scrolling needed */}
      <div className="min-h-screen overflow-hidden text-gray-900">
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
                  <h1 className="text-lg font-bold text-gray-900">Access Review Dashboard</h1>
                  <p className="text-xs text-gray-600">Real-time security compliance</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <div className="hidden md:flex items-center gap-2">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-9 pr-4 py-2 w-48 rounded-lg border border-gray-300 bg-white text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                    />
                  </div>
                  
                  <button
                    onClick={loadData}
                    disabled={loading}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 text-sm font-medium transition-colors"
                  >
                    <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                    Refresh
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleDownloadCSV}
                    disabled={downloadingCSV || apps.length === 0}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 text-sm font-medium transition-colors"
                  >
                    <Download className={`w-4 h-4 ${downloadingCSV ? 'animate-spin' : ''}`} />
                    Export
                  </button>

                  <button
                    onClick={() => setShowCreateModal(true)}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg text-white text-sm font-medium transition-colors"
                    style={{ backgroundColor: COLORS.primary.main }}
                  >
                    <Plus className="w-4 h-4" />
                    Create
                  </button>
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

        {/* Main Content Grid - Everything in view */}
        <div className="px-4 py-4 max-h-[calc(100vh-140px)] overflow-y-auto">
          <div className="grid grid-cols-12 gap-4">
            
            {/* Left Column - Stats and Quick Actions */}
            <div className="col-span-12 lg:col-span-4 xl:col-span-3 space-y-4">
              
              {/* Stats Cards */}
              <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
                <h3 className="text-sm font-semibold text-gray-700 mb-3">Overview</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg flex items-center justify-center"
                           style={{ backgroundColor: `${COLORS.primary.main}15` }}>
                        <FileText className="w-4 h-4" style={{ color: COLORS.primary.main }} />
                      </div>
                      <div>
                        <p className="text-xs text-gray-600">Applications</p>
                        <p className="font-bold text-gray-900">{stats.totalApps}</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg flex items-center justify-center"
                           style={{ backgroundColor: `${COLORS.secondary.blue}15` }}>
                        <Users className="w-4 h-4" style={{ color: COLORS.secondary.blue }} />
                      </div>
                      <div>
                        <p className="text-xs text-gray-600">Total Users</p>
                        <p className="font-bold text-gray-900">{stats.totalUsers}</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg flex items-center justify-center"
                           style={{ backgroundColor: `${COLORS.secondary.brown}15` }}>
                        <Clock className="w-4 h-4" style={{ color: COLORS.secondary.brown }} />
                      </div>
                      <div>
                        <p className="text-xs text-gray-600">Pending Reviews</p>
                        <p className="font-bold text-gray-900">{stats.pendingReviews}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
                <h3 className="text-sm font-semibold text-gray-700 mb-3">Quick Actions</h3>
                <div className="space-y-2">
                  <button
                    onClick={() => setShowCreateModal(true)}
                    className="w-full flex items-center gap-2 px-3 py-2.5 rounded-lg border border-gray-300 bg-white hover:bg-gray-50 text-sm font-medium text-gray-700 transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                    Create Review
                  </button>
                  <button
                    onClick={() => setShowUpdateModal(true)}
                    className="w-full flex items-center gap-2 px-3 py-2.5 rounded-lg border border-gray-300 bg-white hover:bg-gray-50 text-sm font-medium text-gray-700 transition-colors"
                  >
                    <Edit2 className="w-4 h-4" />
                    Update Review
                  </button>
                  <button
                    onClick={handleDownloadCSV}
                    disabled={apps.length === 0}
                    className="w-full flex items-center gap-2 px-3 py-2.5 rounded-lg border border-gray-300 bg-white hover:bg-gray-50 text-sm font-medium text-gray-700 transition-colors disabled:opacity-50"
                  >
                    <Download className="w-4 h-4" />
                    Export Data
                  </button>
                </div>
              </div>

              {/* User Filter */}
              <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
                <h3 className="text-sm font-semibold text-gray-700 mb-3">Filter Users</h3>
                <div className="flex flex-wrap gap-2">
                  {["all", "Admin", "Business", "ITAdmin", "User"].map((role) => (
                    <button
                      key={role}
                      onClick={() => setFilterRole(role)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                        filterRole === role
                          ? "text-white"
                          : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                      }`}
                      style={filterRole === role ? { backgroundColor: COLORS.primary.main } : {}}
                    >
                      {role === "all" ? "All" : role}
                    </button>
                  ))}
                </div>
              </div>

            </div>

            {/* Middle Column - Applications */}
            <div className="col-span-12 lg:col-span-5 xl:col-span-6">
              <div className="bg-white rounded-xl border border-gray-200 shadow-sm h-full">
                <div className="px-4 py-3 border-b border-gray-200 flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-semibold text-gray-900">Applications ({filteredApps.length})</h3>
                    <p className="text-xs text-gray-500">Access review applications</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="relative">
                      <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="text"
                        placeholder="Search apps..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-8 pr-3 py-1.5 w-40 rounded-lg border border-gray-300 bg-white text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-transparent text-sm"
                      />
                    </div>
                    <button
                      onClick={loadData}
                      className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors"
                      title="Refresh"
                    >
                      <RefreshCw className="w-4 h-4 text-gray-600" />
                    </button>
                  </div>
                </div>

                <div className="overflow-y-auto max-h-[calc(100vh-280px)]">
                  {loading ? (
                    <div className="p-8 text-center">
                      <RefreshCw className="w-6 h-6 animate-spin mx-auto text-gray-400" />
                    </div>
                  ) : filteredApps.length === 0 ? (
                    <div className="p-8 text-center">
                      <FileText className="w-12 h-12 mx-auto text-gray-300 mb-3" />
                      <p className="text-sm text-gray-600">
                        {searchQuery ? "No applications found" : "No applications yet"}
                      </p>
                    </div>
                  ) : (
                    <div className="divide-y divide-gray-200">
                      {filteredApps.map((app, index) => (
                        <div key={index} className="p-4 hover:bg-gray-50 transition-colors">
                          <div className="flex items-start justify-between">
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-3 mb-2">
                                <div className="w-10 h-10 rounded-lg flex items-center justify-center"
                                     style={{ backgroundColor: `${COLORS.primary.main}15` }}>
                                  <FileText className="w-5 h-5" style={{ color: COLORS.primary.main }} />
                                </div>
                                <div>
                                  <h4 className="font-medium text-gray-900 truncate">{app.applicationName}</h4>
                                  <p className="text-xs text-gray-600 truncate">
                                    {app.information || "No description"}
                                  </p>
                                </div>
                              </div>
                              
                              <div className="flex items-center gap-4 text-xs text-gray-500">
                                {app.reviewer && (
                                  <span className="flex items-center gap-1">
                                    <Shield className="w-3 h-3" style={{ color: COLORS.primary.main }} />
                                    {app.reviewer.split("@")[0]}
                                  </span>
                                )}
                                {app.startDate && (
                                  <span className="flex items-center gap-1">
                                    <Calendar className="w-3 h-3" style={{ color: COLORS.secondary.blue }} />
                                    {new Date(app.startDate).toLocaleDateString()}
                                  </span>
                                )}
                                {app.reviewRecurrence && app.reviewRecurrence !== "OneTime" && (
                                  <span className="flex items-center gap-1">
                                    <Repeat className="w-3 h-3" style={{ color: COLORS.secondary.brown }} />
                                    {app.reviewRecurrence}
                                  </span>
                                )}
                              </div>
                            </div>
                            
                            <div className="flex items-center gap-2 ml-4">
                              <button
                                onClick={() => handleCompare(app.applicationName)}
                                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                                title="Compare with Entra"
                              >
                                <BarChart className="w-4 h-4 text-gray-600" />
                              </button>
                              <button
                                onClick={() => {
                                  setUpdateForm(app);
                                  setUpdateSearchName(app.applicationName);
                                  setShowUpdateModal(true);
                                }}
                                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                                title="Edit"
                              >
                                <Edit2 className="w-4 h-4" style={{ color: COLORS.primary.main }} />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Right Column - Users */}
            <div className="col-span-12 lg:col-span-3 xl:col-span-3">
              <div className="bg-white rounded-xl border border-gray-200 shadow-sm h-full">
                <div className="px-4 py-3 border-b border-gray-200">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-semibold text-gray-900">Users ({filteredUsers.length})</h3>
                      <p className="text-xs text-gray-500">System users and roles</p>
                    </div>
                    <button
                      onClick={loadData}
                      className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors"
                      title="Refresh"
                    >
                      <RefreshCw className="w-4 h-4 text-gray-600" />
                    </button>
                  </div>
                </div>

                <div className="overflow-y-auto max-h-[calc(100vh-280px)]">
                  {loading ? (
                    <div className="p-8 text-center">
                      <RefreshCw className="w-6 h-6 animate-spin mx-auto text-gray-400" />
                    </div>
                  ) : filteredUsers.length === 0 ? (
                    <div className="p-8 text-center">
                      <Users className="w-12 h-12 mx-auto text-gray-300 mb-3" />
                      <p className="text-sm text-gray-600">No users found</p>
                    </div>
                  ) : (
                    <div className="divide-y divide-gray-200">
                      {filteredUsers.slice(0, 8).map((user, index) => (
                        <div key={index} className="p-4 hover:bg-gray-50 transition-colors">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-medium"
                                 style={{ background: getRoleGradient(user.role) }}>
                              {getInitials(user.name)}
                            </div>
                            <div className="flex-1 min-w-0">
                              <h4 className="font-medium text-gray-900 truncate">{user.name}</h4>
                              <p className="text-xs text-gray-600 truncate">{user.email}</p>
                            </div>
                            <div className="text-right">
                              <span className="inline-block px-2 py-1 rounded-full text-xs font-medium"
                                    style={{ 
                                      backgroundColor: `${getRoleColor(user.role)}15`,
                                      color: getRoleColor(user.role)
                                    }}>
                                {user.role}
                              </span>
                              <div className="w-2 h-2 rounded-full bg-green-500 mt-1 mx-auto"></div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* CREATE MODAL - Complete with all fields */}
        <AnimatePresence>
          {showCreateModal && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50"
              onClick={() => setShowCreateModal(false)}
            >
              <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
                className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden border border-gray-300"
              >
                <div className="px-6 py-4 border-b border-gray-200">
                  <h2 className="text-lg font-semibold text-gray-900">Create Access Review</h2>
                  <p className="text-sm text-gray-600 mt-1">Configure all parameters for the new access review</p>
                </div>
                
                <div className="overflow-y-auto max-h-[70vh]">
                  <form onSubmit={handleCreateSubmit} className="p-6">
                    <div className="space-y-6">
                      
                      {/* Basic Information */}
                      <div>
                        <h3 className="text-sm font-semibold text-gray-700 mb-4 flex items-center gap-2">
                          <FileText className="w-4 h-4" style={{ color: COLORS.primary.main }} />
                          Basic Information
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Application Name *
                            </label>
                            <input
                              required
                              name="applicationName"
                              value={createForm.applicationName}
                              onChange={handleCreateChange}
                              className="w-full px-3 py-2 rounded-lg border border-gray-300 bg-white text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                              placeholder="Enter application name"
                            />
                          </div>
                          <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Description
                            </label>
                            <textarea
                              name="information"
                              value={createForm.information}
                              onChange={handleCreateChange}
                              rows={3}
                              className="w-full px-3 py-2 rounded-lg border border-gray-300 bg-white text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                              placeholder="Enter application description"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Reviewers Section */}
                      <div>
                        <h3 className="text-sm font-semibold text-gray-700 mb-4 flex items-center gap-2">
                          <Users className="w-4 h-4" style={{ color: COLORS.secondary.blue }} />
                          Reviewers
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Admin Reviewer
                            </label>
                            <select
                              name="reviewer"
                              value={createForm.reviewer}
                              onChange={handleCreateChange}
                              className="w-full px-3 py-2 rounded-lg border border-gray-300 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            >
                              <option value="" className="bg-white">Select Admin Reviewer</option>
                              {adminUsers.map((u) => (
                                <option key={u.email} value={u.email} className="bg-white">
                                  {u.name} ({u.email})
                                </option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Business Reviewer
                            </label>
                            <select
                              name="businessReviewer"
                              value={createForm.businessReviewer}
                              onChange={handleCreateChange}
                              className="w-full px-3 py-2 rounded-lg border border-gray-300 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            >
                              <option value="" className="bg-white">Select Business Reviewer</option>
                              {businessUsers.map((u) => (
                                <option key={u.email} value={u.email} className="bg-white">
                                  {u.name} ({u.email})
                                </option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              IT Admin Reviewer
                            </label>
                            <select
                              name="itAdminReviewer"
                              value={createForm.itAdminReviewer}
                              onChange={handleCreateChange}
                              className="w-full px-3 py-2 rounded-lg border border-gray-300 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            >
                              <option value="" className="bg-white">Select IT Admin Reviewer</option>
                              {itAdminUsers.map((u) => (
                                <option key={u.email} value={u.email} className="bg-white">
                                  {u.name} ({u.email})
                                </option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Fallback Reviewer
                            </label>
                            <input
                              type="email"
                              name="fallbackReviewer"
                              value={createForm.fallbackReviewer}
                              onChange={handleCreateChange}
                              className="w-full px-3 py-2 rounded-lg border border-gray-300 bg-white text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                              placeholder="fallback@example.com"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Schedule Section */}
                      <div>
                        <h3 className="text-sm font-semibold text-gray-700 mb-4 flex items-center gap-2">
                          <Calendar className="w-4 h-4" style={{ color: COLORS.secondary.brown }} />
                          Schedule
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Start Date
                            </label>
                            <input
                              type="date"
                              name="startDate"
                              value={createForm.startDate}
                              onChange={handleCreateChange}
                              className="w-full px-3 py-2 rounded-lg border border-gray-300 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              End Date
                            </label>
                            <input
                              type="date"
                              name="endDate"
                              value={createForm.endDate}
                              onChange={handleCreateChange}
                              className="w-full px-3 py-2 rounded-lg border border-gray-300 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Review Duration (days)
                            </label>
                            <input
                              type="number"
                              name="reviewDurationDays"
                              value={createForm.reviewDurationDays}
                              onChange={handleCreateChange}
                              min="1"
                              className="w-full px-3 py-2 rounded-lg border border-gray-300 bg-white text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                              placeholder="7"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Review Recurrence
                            </label>
                            <select
                              name="reviewRecurrence"
                              value={createForm.reviewRecurrence}
                              onChange={handleCreateChange}
                              className="w-full px-3 py-2 rounded-lg border border-gray-300 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            >
                              <option value="OneTime" className="bg-white">One Time</option>
                              <option value="Weekly" className="bg-white">Weekly</option>
                              <option value="Monthly" className="bg-white">Monthly</option>
                              <option value="Quarterly" className="bg-white">Quarterly</option>
                              <option value="SemiAnnually" className="bg-white">Semi Annually</option>
                              <option value="Annually" className="bg-white">Annually</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Recurrence End Type
                            </label>
                            <select
                              name="recurrenceEndType"
                              value={createForm.recurrenceEndType}
                              onChange={handleCreateChange}
                              className="w-full px-3 py-2 rounded-lg border border-gray-300 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            >
                              <option value="Never" className="bg-white">Never</option>
                              <option value="EndDate" className="bg-white">End Date</option>
                              <option value="EndOccurrences" className="bg-white">End After Occurrences</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Recurrence End Date
                            </label>
                            <input
                              type="date"
                              name="recurrenceEndDate"
                              value={createForm.recurrenceEndDate}
                              onChange={handleCreateChange}
                              className="w-full px-3 py-2 rounded-lg border border-gray-300 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Recurrence End Occurrences
                            </label>
                            <input
                              type="number"
                              name="recurrenceEndOccurrences"
                              value={createForm.recurrenceEndOccurrences}
                              onChange={handleCreateChange}
                              min="1"
                              className="w-full px-3 py-2 rounded-lg border border-gray-300 bg-white text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                              placeholder="5"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Notifications */}
                      <div>
                        <h3 className="text-sm font-semibold text-gray-700 mb-4 flex items-center gap-2">
                          <Mail className="w-4 h-4" style={{ color: COLORS.neutral.gray }} />
                          Notifications
                        </h3>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Notifications Email
                          </label>
                          <input
                            type="email"
                            name="sendNotificationsEmail"
                            value={createForm.sendNotificationsEmail}
                            onChange={handleCreateChange}
                            className="w-full px-3 py-2 rounded-lg border border-gray-300 bg-white text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            placeholder="notifications@example.com"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="mt-8 pt-6 border-t border-gray-200 flex items-center justify-end gap-3">
                      <button
                        type="button"
                        onClick={() => setShowCreateModal(false)}
                        className="px-4 py-2 rounded-lg border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 text-sm font-medium transition-colors"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={loading}
                        className="px-6 py-2 rounded-lg text-white text-sm font-medium transition-colors"
                        style={{ backgroundColor: COLORS.primary.main }}
                      >
                        {loading ? "Creating..." : "Create Review"}
                      </button>
                    </div>
                  </form>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* UPDATE MODAL - Complete with all fields */}
        <AnimatePresence>
          {showUpdateModal && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50"
              onClick={() => {
                setShowUpdateModal(false);
                setUpdateForm(null);
                setUpdateSearchName("");
              }}
            >
              <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
                className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden border border-gray-300"
              >
                <div className="px-6 py-4 border-b border-gray-200">
                  <h2 className="text-lg font-semibold text-gray-900">
                    {updateForm ? "Update Access Review" : "Load Application"}
                  </h2>
                  <p className="text-sm text-gray-600 mt-1">
                    {updateForm ? `Editing: ${updateForm.applicationName}` : "Enter application name to load"}
                  </p>
                </div>
                
                {!updateForm ? (
                  <div className="p-6">
                    <div className="mb-6">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Application Name
                      </label>
                      <div className="flex gap-3">
                        <input
                          type="text"
                          placeholder="Enter application name"
                          value={updateSearchName}
                          onChange={(e) => setUpdateSearchName(e.target.value)}
                          className="flex-1 px-3 py-2 rounded-lg border border-gray-300 bg-white text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                        <button
                          onClick={handleUpdateLoad}
                          disabled={loading || !updateSearchName.trim()}
                          className="px-6 py-2 rounded-lg text-white text-sm font-medium transition-colors disabled:opacity-50"
                          style={{ backgroundColor: COLORS.primary.main }}
                        >
                          {loading ? "Loading..." : "Load"}
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="overflow-y-auto max-h-[70vh]">
                    <form onSubmit={handleUpdateSubmit} className="p-6">
                      <div className="space-y-6">
                        
                        {/* Basic Information */}
                        <div>
                          <h3 className="text-sm font-semibold text-gray-700 mb-4 flex items-center gap-2">
                            <FileText className="w-4 h-4" style={{ color: COLORS.primary.main }} />
                            Basic Information
                          </h3>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="md:col-span-2">
                              <label className="block text-sm font-medium text-gray-700 mb-2">
                                Application Name
                              </label>
                              <input
                                value={updateForm.applicationName}
                                disabled
                                className="w-full px-3 py-2 rounded-lg border border-gray-300 bg-gray-100 text-gray-600 cursor-not-allowed"
                              />
                            </div>
                            <div className="md:col-span-2">
                              <label className="block text-sm font-medium text-gray-700 mb-2">
                                Description
                              </label>
                              <textarea
                                name="information"
                                value={updateForm.information || ""}
                                onChange={handleUpdateChange}
                                rows={3}
                                className="w-full px-3 py-2 rounded-lg border border-gray-300 bg-white text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                placeholder="Enter application description"
                              />
                            </div>
                          </div>
                        </div>

                        {/* Reviewers Section */}
                        <div>
                          <h3 className="text-sm font-semibold text-gray-700 mb-4 flex items-center gap-2">
                            <Users className="w-4 h-4" style={{ color: COLORS.secondary.blue }} />
                            Reviewers
                          </h3>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-2">
                                Admin Reviewer
                              </label>
                              <select
                                name="reviewer"
                                value={updateForm.reviewer || ""}
                                onChange={handleUpdateChange}
                                className="w-full px-3 py-2 rounded-lg border border-gray-300 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                              >
                                <option value="" className="bg-white">Select Admin Reviewer</option>
                                {adminUsers.map((u) => (
                                  <option key={u.email} value={u.email} className="bg-white">
                                    {u.name} ({u.email})
                                  </option>
                                ))}
                              </select>
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-2">
                                Business Reviewer
                              </label>
                              <select
                                name="businessReviewer"
                                value={updateForm.businessReviewer || ""}
                                onChange={handleUpdateChange}
                                className="w-full px-3 py-2 rounded-lg border border-gray-300 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                              >
                                <option value="" className="bg-white">Select Business Reviewer</option>
                                {businessUsers.map((u) => (
                                  <option key={u.email} value={u.email} className="bg-white">
                                    {u.name} ({u.email})
                                  </option>
                                ))}
                              </select>
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-2">
                                IT Admin Reviewer
                              </label>
                              <select
                                name="itAdminReviewer"
                                value={updateForm.itAdminReviewer || ""}
                                onChange={handleUpdateChange}
                                className="w-full px-3 py-2 rounded-lg border border-gray-300 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                              >
                                <option value="" className="bg-white">Select IT Admin Reviewer</option>
                                {itAdminUsers.map((u) => (
                                  <option key={u.email} value={u.email} className="bg-white">
                                    {u.name} ({u.email})
                                  </option>
                                ))}
                              </select>
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-2">
                                Fallback Reviewer
                              </label>
                              <input
                                type="email"
                                name="fallbackReviewer"
                                value={updateForm.fallbackReviewer || ""}
                                onChange={handleUpdateChange}
                                className="w-full px-3 py-2 rounded-lg border border-gray-300 bg-white text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                placeholder="fallback@example.com"
                              />
                            </div>
                          </div>
                        </div>

                        {/* Schedule Section */}
                        <div>
                          <h3 className="text-sm font-semibold text-gray-700 mb-4 flex items-center gap-2">
                            <Calendar className="w-4 h-4" style={{ color: COLORS.secondary.brown }} />
                            Schedule
                          </h3>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-2">
                                Start Date
                              </label>
                              <input
                                type="date"
                                name="startDate"
                                value={updateForm.startDate || ""}
                                onChange={handleUpdateChange}
                                className="w-full px-3 py-2 rounded-lg border border-gray-300 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-2">
                                End Date
                              </label>
                              <input
                                type="date"
                                name="endDate"
                                value={updateForm.endDate || ""}
                                onChange={handleUpdateChange}
                                className="w-full px-3 py-2 rounded-lg border border-gray-300 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-2">
                                Review Duration (days)
                              </label>
                              <input
                                type="number"
                                name="reviewDurationDays"
                                value={updateForm.reviewDurationDays || ""}
                                onChange={handleUpdateChange}
                                min="1"
                                className="w-full px-3 py-2 rounded-lg border border-gray-300 bg-white text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                placeholder="7"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-2">
                                Review Recurrence
                              </label>
                              <select
                                name="reviewRecurrence"
                                value={updateForm.reviewRecurrence || "OneTime"}
                                onChange={handleUpdateChange}
                                className="w-full px-3 py-2 rounded-lg border border-gray-300 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                              >
                                <option value="OneTime" className="bg-white">One Time</option>
                                <option value="Weekly" className="bg-white">Weekly</option>
                                <option value="Monthly" className="bg-white">Monthly</option>
                                <option value="Quarterly" className="bg-white">Quarterly</option>
                                <option value="SemiAnnually" className="bg-white">Semi Annually</option>
                                <option value="Annually" className="bg-white">Annually</option>
                              </select>
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-2">
                                Recurrence End Type
                              </label>
                              <select
                                name="recurrenceEndType"
                                value={updateForm.recurrenceEndType || "Never"}
                                onChange={handleUpdateChange}
                                className="w-full px-3 py-2 rounded-lg border border-gray-300 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                              >
                                <option value="Never" className="bg-white">Never</option>
                                <option value="EndDate" className="bg-white">End Date</option>
                                <option value="EndOccurrences" className="bg-white">End After Occurrences</option>
                              </select>
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-2">
                                Recurrence End Date
                              </label>
                              <input
                                type="date"
                                name="recurrenceEndDate"
                                value={updateForm.recurrenceEndDate || ""}
                                onChange={handleUpdateChange}
                                className="w-full px-3 py-2 rounded-lg border border-gray-300 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-2">
                                Recurrence End Occurrences
                              </label>
                              <input
                                type="number"
                                name="recurrenceEndOccurrences"
                                value={updateForm.recurrenceEndOccurrences || ""}
                                onChange={handleUpdateChange}
                                min="1"
                                className="w-full px-3 py-2 rounded-lg border border-gray-300 bg-white text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                placeholder="5"
                              />
                            </div>
                          </div>
                        </div>

                        {/* Notifications */}
                        <div>
                          <h3 className="text-sm font-semibold text-gray-700 mb-4 flex items-center gap-2">
                            <Mail className="w-4 h-4" style={{ color: COLORS.neutral.gray }} />
                            Notifications
                          </h3>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Notifications Email
                            </label>
                            <input
                              type="email"
                              name="sendNotificationsEmail"
                              value={updateForm.sendNotificationsEmail || ""}
                              onChange={handleUpdateChange}
                              className="w-full px-3 py-2 rounded-lg border border-gray-300 bg-white text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                              placeholder="notifications@example.com"
                            />
                          </div>
                        </div>
                      </div>

                      <div className="mt-8 pt-6 border-t border-gray-200 flex items-center justify-between">
                        <button
                          type="button"
                          onClick={() => {
                            setShowUpdateModal(false);
                            setUpdateForm(null);
                            setUpdateSearchName("");
                          }}
                          className="px-4 py-2 rounded-lg border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 text-sm font-medium transition-colors"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          disabled={loading}
                          className="px-6 py-2 rounded-lg text-white text-sm font-medium transition-colors"
                          style={{ backgroundColor: COLORS.primary.main }}
                        >
                          {loading ? "Updating..." : "Update Review"}
                        </button>
                      </div>
                    </form>
                  </div>
                )}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Compare Modal */}
        <AnimatePresence>
          {showCompareModal && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50"
              onClick={() => setShowCompareModal(false)}
            >
              <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
                className="bg-white rounded-xl shadow-2xl w-full max-w-4xl border border-gray-300 mt-16"
              >
                <div className="px-6 py-4 border-b border-gray-200">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-lg font-semibold text-gray-900">Comparison Results</h2>
                      <p className="text-sm text-gray-600">Comparing "{selectedApp}" with Entra ID</p>
                    </div>
                    <button
                      onClick={() => setShowCompareModal(false)}
                      className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                      <XCircle className="w-5 h-5 text-gray-600" />
                    </button>
                  </div>
                </div>
                <div className="overflow-y-auto max-h-[60vh]">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">User</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">Role</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">Entra Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {compareData.slice(0, 10).map((user, index) => (
                        <tr key={index} className="hover:bg-gray-50 transition-colors">
                          <td className="px-6 py-2">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-medium"
                                   style={{ background: getRoleGradient(user.role) }}>
                                {getInitials(user.name)}
                              </div>
                              <div>
                                <div className="font-medium text-gray-900">{user.name}</div>
                                <div className="text-xs text-gray-600">{user.email}</div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-2">
                            <span className="inline-block px-2 py-1 rounded-full text-xs font-medium"
                                  style={{ 
                                    backgroundColor: `${getRoleColor(user.role)}15`,
                                    color: getRoleColor(user.role)
                                  }}>
                              {user.role}
                            </span>
                          </td>
                          <td className="px-6 py-2">
                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${
                              user.inEntra 
                                ? "bg-green-50 text-green-700 border border-green-200" 
                                : "bg-red-50 text-red-700 border border-red-200"
                            }`}>
                              <div className={`w-1.5 h-1.5 rounded-full ${user.inEntra ? 'bg-green-500' : 'bg-red-500'}`}></div>
                              {user.inEntra ? "In Entra" : "Not in Entra"}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
                  <div className="text-sm text-gray-600">
                    Showing {Math.min(compareData.length, 10)} of {compareData.length} users
                  </div>
                  <button
                    onClick={() => setShowCompareModal(false)}
                    className="px-4 py-2 rounded-lg text-white text-sm font-medium"
                    style={{ backgroundColor: COLORS.primary.main }}
                  >
                    Close
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </PageWrapper>
  );
}