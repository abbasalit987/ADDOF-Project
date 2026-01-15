import React, { useEffect, useMemo, useState, useRef } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import PageWrapper from "../components/PageWrapper";
import {
  Users,
  FileText,
  Shield,
  CheckCircle,
  XCircle,
  Search,
  RefreshCw,
  Download,
  Filter,
  UserCheck,
  UserX,
  AlertCircle,
  ChevronRight,
  Calendar,
  Clock,
  BarChart,
  TrendingUp,
  Eye,
  EyeOff,
  ChevronDown,
  FileSpreadsheet,
  Database,
  FileJson,
  Printer,
  Mail,
  Copy,
  MoreVertical
} from "lucide-react";

import { API_BASE_URL } from "../config/env";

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

// CSV Helper Functions (same as before)
const convertToCSV = (data, columns) => {
  if (!data || data.length === 0) return "";
  
  const headers = columns.map(col => `"${col.header}"`).join(',');
  
  const rows = data.map(item => {
    return columns.map(col => {
      let value = col.accessor(item);
      if (value === null || value === undefined) {
        value = '';
      }
      return `"${String(value).replace(/"/g, '""')}"`;
    }).join(',');
  });
  
  return [headers, ...rows].join('\n');
};

const downloadCSV = (csvContent, filename) => {
  const BOM = '\uFEFF';
  const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  
  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }
};

export default function UserManagement() {
  const [apps, setApps] = useState([]);
  const [users, setUsers] = useState([]);
  const [selectedApp, setSelectedApp] = useState(null);
  const [loadingApps, setLoadingApps] = useState(true);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });
  const [actionLoading, setActionLoading] = useState({});
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");
  const [exportLoading, setExportLoading] = useState(false);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const exportMenuRef = useRef(null);
  
  const loggedInUser = JSON.parse(localStorage.getItem("demoUser") || "{}");

  // Close export menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (exportMenuRef.current && !exportMenuRef.current.contains(event.target)) {
        setShowExportMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    loadItAdminApps();
  }, []);

  useEffect(() => {
    if (!message.text) return;
    const timer = setTimeout(() => setMessage({ type: "", text: "" }), 5000);
    return () => clearTimeout(timer);
  }, [message]);

  const loadItAdminApps = async () => {
    setLoadingApps(true);
    try {
      const res = await axios.get(`${API_BASE}/api/accessreview/applications`, {
        params: { userEmail: loggedInUser.email }
      });
      setApps(res.data ?? []);
      showMessage("success", "Applications loaded successfully");
    } catch (err) {
      console.error(err);
      showMessage("error", "Failed to load applications");
      setApps([]);
    } finally {
      setLoadingApps(false);
    }
  };

  const showMessage = (type, text) => {
    setMessage({ type, text });
  };

  const loadUsersForApp = async (appName) => {
    setSelectedApp(appName);
    setLoadingUsers(true);
    setUsers([]);

    try {
      const res = await axios.get(
        `${API_BASE}/api/compare/itadmin/${encodeURIComponent(appName)}`,
        { params: { reviewerEmail: loggedInUser.email } }
      );

      setUsers(res.data.map((u, i) => ({
        id: u.employeeId || u.email || i,
        employeeId: String(u.employeeId || ""),
        name: u.name ?? "Unknown",
        email: u.email ?? "",
        role: u.role ?? "User",
        department: u.department || "N/A",
        apiStatus: u.apiStatus ?? u.status ?? null,
        status: (u.apiStatus ?? u.status ?? "").toLowerCase() === "approved"
          ? "approved"
          : (u.apiStatus ?? u.status ?? "").toLowerCase() === "revoked"
          ? "revoked"
          : "pending",
        lastUpdated: new Date().toISOString(),
        _raw: u
      })));

      showMessage("success", `Loaded ${res.data.length} users`);
    } catch (err) {
      console.error(err);
      showMessage("error", "Failed to load users");
    } finally {
      setLoadingUsers(false);
    }
  };

  // Export Functions (same as before)
  const exportUsersToCSV = (usersToExport, type = "filtered") => {
    if (!selectedApp) {
      showMessage("error", "Please select an application first");
      return;
    }

    if (usersToExport.length === 0) {
      showMessage("error", "No users to export");
      return;
    }

    setExportLoading(true);
    try {
      const columns = [
        { header: 'Employee ID', accessor: (user) => user.employeeId || 'N/A' },
        { header: 'Full Name', accessor: (user) => user.name },
        { header: 'Email', accessor: (user) => user.email },
        { header: 'Role', accessor: (user) => user.role },
        { header: 'Department', accessor: (user) => user.department },
        { header: 'API Status', accessor: (user) => user.apiStatus || 'N/A' },
        { header: 'Review Status', accessor: (user) => user.status.charAt(0).toUpperCase() + user.status.slice(1) },
        { header: 'Last Updated', accessor: (user) => new Date(user.lastUpdated).toLocaleString() },
        { header: 'Application', accessor: () => selectedApp },
        { header: 'Reviewer', accessor: () => loggedInUser.name || loggedInUser.email },
      ];

      const csvData = convertToCSV(usersToExport, columns);
      const today = new Date();
      const dateStr = today.toISOString().split('T')[0];
      const filename = `itadmin-users-${selectedApp.replace(/[^a-z0-9]/gi, '-').toLowerCase()}-${type}-${dateStr}.csv`;
      
      downloadCSV(csvData, filename);
      showMessage("success", `Exported ${usersToExport.length} users to CSV`);
    } catch (error) {
      console.error("Export failed:", error);
      showMessage("error", "Failed to export CSV");
    } finally {
      setExportLoading(false);
      setShowExportMenu(false);
    }
  };

  const exportAllUsersToCSV = () => {
    exportUsersToCSV(users, "all");
  };

  const exportFilteredUsersToCSV = () => {
    exportUsersToCSV(filteredUsers, "filtered");
  };

  const exportApplicationsToCSV = () => {
    if (apps.length === 0) {
      showMessage("error", "No applications to export");
      return;
    }

    setExportLoading(true);
    try {
      const columns = [
        { header: 'Application Name', accessor: (app) => app.applicationName },
        { header: 'Description', accessor: (app) => app.information || '' },
        { header: 'Admin Reviewer', accessor: (app) => app.reviewer || '' },
        { header: 'Business Reviewer', accessor: (app) => app.businessReviewer || '' },
        { header: 'IT Admin Reviewer', accessor: (app) => app.itAdminReviewer || '' },
        { header: 'Start Date', accessor: (app) => app.startDate || '' },
        { header: 'End Date', accessor: (app) => app.endDate || '' },
        { header: 'Review Duration (Days)', accessor: (app) => app.reviewDurationDays || '' },
        { header: 'Review Recurrence', accessor: (app) => app.reviewRecurrence || '' },
        { header: 'Status', accessor: (app) => {
          if (!app.startDate) return 'Not Started';
          const start = new Date(app.startDate);
          const end = app.endDate ? new Date(app.endDate) : null;
          const now = new Date();
          if (now < start) return 'Scheduled';
          if (end && now > end) return 'Completed';
          return 'Active';
        }},
      ];

      const csvData = convertToCSV(apps, columns);
      const today = new Date();
      const dateStr = today.toISOString().split('T')[0];
      const filename = `itadmin-applications-${dateStr}.csv`;
      
      downloadCSV(csvData, filename);
      showMessage("success", `Exported ${apps.length} applications to CSV`);
    } catch (error) {
      console.error("Export failed:", error);
      showMessage("error", "Failed to export applications");
    } finally {
      setExportLoading(false);
      setShowExportMenu(false);
    }
  };

  const exportToJSON = () => {
    if (!selectedApp) {
      showMessage("error", "Please select an application first");
      return;
    }

    const data = {
      exportDate: new Date().toISOString(),
      application: selectedApp,
      reviewer: {
        name: loggedInUser.name,
        email: loggedInUser.email
      },
      users: filteredUsers.map(user => ({
        employeeId: user.employeeId,
        name: user.name,
        email: user.email,
        role: user.role,
        department: user.department,
        apiStatus: user.apiStatus,
        reviewStatus: user.status,
        lastUpdated: user.lastUpdated
      }))
    };

    const jsonStr = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `itadmin-data-${selectedApp.replace(/[^a-z0-9]/gi, '-').toLowerCase()}-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    showMessage("success", `Exported ${filteredUsers.length} users to JSON`);
    setShowExportMenu(false);
  };

  const copyToClipboard = () => {
    const text = filteredUsers.map(user => 
      `${user.name} (${user.email}) - ${user.role} - ${user.status}`
    ).join('\n');
    
    navigator.clipboard.writeText(text)
      .then(() => showMessage("success", "Copied user list to clipboard"))
      .catch(() => showMessage("error", "Failed to copy to clipboard"));
    
    setShowExportMenu(false);
  };

  const handleApproveUser = async (userId) => {
    const user = users.find(u => u.id === userId);
    if (!user) return;

    const employeeId = user.employeeId || user._raw?.employeeId || user._raw?.employee_id;

    if (!employeeId) {
      showMessage("error", `EmployeeId missing for ${user.name}`);
      return;
    }

    setActionLoading(prev => ({ ...prev, [userId]: true }));

    try {
      const res = await axios.post(
        `${API_BASE}/api/access/approve`,
        { employeeId },
        { validateStatus: () => true }
      );

      if (res.status === 200) {
        setUsers(prev =>
          prev.map(u =>
            u.id === userId ? { ...u, status: "approved", lastUpdated: new Date().toISOString() } : u
          )
        );
        showMessage("success", `Approved ${user.name}`);
      } else {
        showMessage("error", res.data?.message || "Approval failed");
      }
    } finally {
      setActionLoading(prev => ({ ...prev, [userId]: false }));
    }
  };

  const handleRevokeUser = async (userId) => {
    const user = users.find(u => u.id === userId);
    if (!user) return;

    const employeeId = user.employeeId || user._raw?.employeeId || user._raw?.employee_id;

    if (!employeeId) {
      showMessage("error", `EmployeeId missing for ${user.name}`);
      return;
    }

    setActionLoading(prev => ({ ...prev, [userId]: true }));

    try {
      const res = await axios.post(
        `${API_BASE}/api/access/revoke`,
        { employeeId },
        { validateStatus: () => true }
      );

      if (res.status === 200) {
        setUsers(prev =>
          prev.map(u =>
            u.id === userId ? { ...u, status: "revoked", lastUpdated: new Date().toISOString() } : u
          )
        );
        showMessage("success", `Revoked ${user.name}`);
      } else {
        showMessage("error", res.data?.message || "Revoke failed");
      }
    } finally {
      setActionLoading(prev => ({ ...prev, [userId]: false }));
    }
  };

  const approveUser = (userId) => handleApproveUser(userId, 'approve');
  const revokeUser = (userId) => handleRevokeUser(userId, 'revoke');

  const stats = useMemo(() => {
    const today = new Date();
    const activeReviews = apps.filter(app => {
      if (!app.startDate) return false;
      const startDate = new Date(app.startDate);
      return startDate <= today && (!app.endDate || new Date(app.endDate) >= today);
    }).length;

    return {
      totalApps: apps.length,
      activeReviews,
      pendingReviews: users.filter(u => u.status === 'pending').length,
      approvedUsers: users.filter(u => u.status === 'approved').length,
      revokedUsers: users.filter(u => u.status === 'revoked').length,
      upcomingDeadlines: apps.filter(a => a.endDate && new Date(a.endDate) <= new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)).length,
    };
  }, [apps, users]);

  const filteredApps = useMemo(() => {
    if (!searchQuery) return apps;
    return apps.filter(app => 
      app.applicationName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.information?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [apps, searchQuery]);

  const filteredUsers = useMemo(() => {
    if (activeFilter === "all") return users;
    return users.filter(user => user.status === activeFilter);
  }, [users, activeFilter]);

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

  const getStatusColor = (status) => {
    switch(status) {
      case 'approved': 
        return {
          bg: "#d1fae5",
          text: "#065f46",
          border: "#a7f3d0"
        };
      case 'pending': 
        return {
          bg: "#fef3c7",
          text: "#92400e",
          border: "#fde68a"
        };
      case 'revoked': 
        return {
          bg: "#fee2e2",
          text: "#991b1b",
          border: "#fecaca"
        };
      default: 
        return {
          bg: "#f3f4f6",
          text: "#374151",
          border: "#e5e7eb"
        };
    }
  };

  const getStatusIcon = (status) => {
    switch(status) {
      case 'approved': return <CheckCircle className="w-3 h-3" />;
      case 'pending': return <AlertCircle className="w-3 h-3" />;
      case 'revoked': return <XCircle className="w-3 h-3" />;
      default: return null;
    }
  };

  return (
    <PageWrapper>
      {/* Light Background */}
      <div className="fixed inset-0 -z-10 bg-gradient-to-br from-gray-50 to-white">
        <div className="absolute inset-0 opacity-30">
          <div className="absolute top-0 left-0 w-64 h-64 bg-gradient-to-r from-blue-50 to-transparent rounded-full"></div>
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-gradient-to-l from-amber-50 to-transparent rounded-full"></div>
        </div>
      </div>

      {/* Main Container */}
      <div className="min-h-screen text-gray-800">
        {/* Header */}
        <div className="bg-white border-b border-gray-200 shadow-sm">
          <div className="px-4 py-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div 
                  className="w-10 h-10 rounded-lg flex items-center justify-center"
                  style={{ backgroundColor: COLORS.primary.main }}
                >
                  <Shield className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h1 className="text-lg font-bold text-gray-900">IT Admin Portal</h1>
                  <p className="text-xs text-gray-600">Manage application access and user permissions</p>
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
                    onClick={loadItAdminApps}
                    disabled={loadingApps}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 text-sm font-medium transition-colors disabled:opacity-50"
                  >
                    <RefreshCw className={`w-4 h-4 ${loadingApps ? 'animate-spin' : ''}`} />
                    Refresh
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <div 
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-white font-medium"
                    style={{ backgroundColor: COLORS.secondary.blue }}
                  >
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
                  : message.type === "success"
                  ? "bg-green-50 text-green-800 border-b border-green-200"
                  : "bg-blue-50 text-blue-800 border-b border-blue-200"
              }`}
            >
              <div className="max-w-7xl mx-auto flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {message.type === "error" ? <XCircle className="w-4 h-4" /> : 
                   message.type === "success" ? <CheckCircle className="w-4 h-4" /> : 
                   <AlertCircle className="w-4 h-4" />}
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
            
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              {[
                { 
                  label: "Assigned Apps", 
                  value: stats.totalApps, 
                  icon: FileText,
                  color: COLORS.primary.main,
                  description: "Applications to manage"
                },
                { 
                  label: "Active Reviews", 
                  value: stats.activeReviews, 
                  icon: Clock,
                  color: COLORS.secondary.blue,
                  description: "Currently active"
                },
                { 
                  label: "Pending Users", 
                  value: stats.pendingReviews, 
                  icon: AlertCircle,
                  color: COLORS.secondary.brown,
                  description: "Require approval"
                },
                { 
                  label: "Approved Users", 
                  value: stats.approvedUsers, 
                  icon: UserCheck,
                  color: COLORS.secondary.blue,
                  description: "Access granted"
                },
              ].map((stat, index) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-white rounded-xl border border-gray-200 shadow-sm p-4 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600 mb-1">{stat.label}</p>
                      <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                      <p className="text-xs text-gray-500">{stat.description}</p>
                    </div>
                    <div 
                      className="w-12 h-12 rounded-lg flex items-center justify-center"
                      style={{ backgroundColor: `${stat.color}15` }}
                    >
                      <stat.icon 
                        className="w-6 h-6" 
                        style={{ color: stat.color }}
                      />
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Main Content Area */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left Column - Applications */}
              <div className="lg:col-span-1">
                <div className="bg-white rounded-xl border border-gray-200 shadow-sm h-full">
                  <div className="px-4 py-3 border-b border-gray-200">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-sm font-semibold text-gray-900">Applications ({filteredApps.length})</h3>
                        <p className="text-xs text-gray-600">Select an application to manage users</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={loadItAdminApps}
                          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                          disabled={loadingApps}
                        >
                          <RefreshCw className={`w-4 h-4 text-gray-600 ${loadingApps ? 'animate-spin' : ''}`} />
                        </button>
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={exportApplicationsToCSV}
                          disabled={exportLoading || apps.length === 0}
                          className="p-2 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50"
                          title="Export Applications"
                        >
                          <Download className="w-4 h-4 text-gray-600" />
                        </motion.button>
                      </div>
                    </div>
                  </div>

                  <div className="overflow-y-auto max-h-[500px]">
                    {loadingApps ? (
                      <div className="p-8 text-center">
                        <RefreshCw className="w-6 h-6 animate-spin mx-auto text-gray-400" />
                        <p className="text-sm text-gray-600 mt-2">Loading applications...</p>
                      </div>
                    ) : filteredApps.length === 0 ? (
                      <div className="p-8 text-center">
                        <FileText className="w-12 h-12 mx-auto text-gray-300 mb-3" />
                        <p className="text-sm text-gray-600">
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
                              whileHover={{ backgroundColor: "rgba(133, 117, 80, 0.05)" }}
                              onClick={() => loadUsersForApp(app.applicationName)}
                              className={`p-4 cursor-pointer transition-all ${
                                isSelected ? "bg-blue-50 border-l-4" : "border-l-4 border-transparent"
                              }`}
                              style={{ borderLeftColor: isSelected ? COLORS.secondary.blue : 'transparent' }}
                            >
                              <div className="flex items-start gap-3">
                                <div 
                                  className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                                    isSelected 
                                      ? "text-white" 
                                      : "text-gray-400"
                                  }`}
                                  style={{ 
                                    backgroundColor: isSelected 
                                      ? COLORS.primary.main 
                                      : COLORS.neutral.lightGray 
                                  }}
                                >
                                  <FileText className="w-6 h-6" />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center gap-2">
                                    <h4 className="font-medium text-gray-900 truncate">{app.applicationName}</h4>
                                    {isSelected && (
                                      <span 
                                        className="px-2 py-1 rounded-full text-xs font-medium"
                                        style={{ 
                                          backgroundColor: `${COLORS.secondary.blue}15`,
                                          color: COLORS.secondary.blue
                                        }}
                                      >
                                        Selected
                                      </span>
                                    )}
                                  </div>
                                  <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                                    {app.information || "No description"}
                                  </p>
                                </div>
                                <ChevronRight className={`w-5 h-5 text-gray-400 transition-transform ${
                                  isSelected ? "rotate-90" : ""
                                }`} />
                              </div>
                            </motion.div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Right Column - Users Management */}
              <div className="lg:col-span-2">
                <div className="bg-white rounded-xl border border-gray-200 shadow-sm h-full">
                  <div className="px-4 py-3 border-b border-gray-200">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div 
                          className="w-10 h-10 rounded-lg flex items-center justify-center"
                          style={{ backgroundColor: `${COLORS.secondary.blue}15` }}
                        >
                          <Users className="w-5 h-5" style={{ color: COLORS.secondary.blue }} />
                        </div>
                        <div>
                          <h3 className="text-sm font-semibold text-gray-900">
                            {selectedApp ? `Users in ${selectedApp}` : "Select an Application"}
                          </h3>
                          <p className="text-xs text-gray-600">
                            {selectedApp ? `${users.length} users loaded` : "Choose an application to view users"}
                          </p>
                        </div>
                      </div>
                      
                      {selectedApp && (
                        <div className="flex items-center gap-3">
                          <div className="flex gap-1 p-1 bg-gray-100 rounded-lg">
                            {["all", "pending", "approved", "revoked"].map((filter) => (
                              <button
                                key={filter}
                                onClick={() => setActiveFilter(filter)}
                                className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                                  activeFilter === filter
                                    ? "text-white"
                                    : "text-gray-700 hover:text-gray-900 hover:bg-gray-200"
                                }`}
                                style={{ 
                                  backgroundColor: activeFilter === filter ? COLORS.primary.main : 'transparent' 
                                }}
                              >
                                {filter.charAt(0).toUpperCase() + filter.slice(1)}
                              </button>
                            ))}
                          </div>
                          
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={exportFilteredUsersToCSV}
                            disabled={exportLoading || filteredUsers.length === 0}
                            className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 text-xs font-medium transition-colors disabled:opacity-50"
                          >
                            <Download className={`w-3 h-3 ${exportLoading ? 'animate-spin' : ''}`} />
                            Export ({filteredUsers.length})
                          </motion.button>
                          
                          <button
                            onClick={() => loadUsersForApp(selectedApp)}
                            disabled={loadingUsers}
                            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                          >
                            <RefreshCw className={`w-4 h-4 text-gray-600 ${loadingUsers ? 'animate-spin' : ''}`} />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="overflow-y-auto max-h-[600px]">
                    {!selectedApp ? (
                      <div className="p-12 text-center">
                        <div 
                          className="w-16 h-16 rounded-xl flex items-center justify-center mx-auto mb-4"
                          style={{ backgroundColor: COLORS.neutral.lightGray }}
                        >
                          <Users className="w-8 h-8 text-gray-400" />
                        </div>
                        <h4 className="text-lg font-medium text-gray-900 mb-2">Select an Application</h4>
                        <p className="text-sm text-gray-600 max-w-md mx-auto">
                          Choose an application from the left panel to view and manage its users
                        </p>
                      </div>
                    ) : loadingUsers ? (
                      <div className="p-12 text-center">
                        <RefreshCw className="w-8 h-8 animate-spin mx-auto text-gray-400 mb-4" />
                        <p className="text-sm text-gray-600">Loading users...</p>
                      </div>
                    ) : filteredUsers.length === 0 ? (
                      <div className="p-12 text-center">
                        <div 
                          className="w-16 h-16 rounded-xl flex items-center justify-center mx-auto mb-4"
                          style={{ backgroundColor: COLORS.neutral.lightGray }}
                        >
                          <UserX className="w-8 h-8 text-gray-400" />
                        </div>
                        <h4 className="text-lg font-medium text-gray-900 mb-2">No Users Found</h4>
                        <p className="text-sm text-gray-600 max-w-md mx-auto">
                          {activeFilter !== "all" 
                            ? `No ${activeFilter} users found`
                            : "No users found for this application"}
                        </p>
                      </div>
                    ) : (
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
                          {filteredUsers.map((user, index) => {
                            const statusColors = getStatusColor(user.status);
                            return (
                            <motion.tr
                              key={user.id}
                              initial={{ opacity: 0, y: 20 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: index * 0.03 }}
                              className="hover:bg-gray-50 transition-colors"
                            >
                              <td className="px-6 py-4">
                                <div className="flex items-center gap-3">
                                  <div 
                                    className="w-10 h-10 rounded-full flex items-center justify-center text-white font-medium"
                                    style={{ backgroundColor: getRoleColor(user.role) }}
                                  >
                                    {getInitials(user.name)}
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <div className="font-medium text-gray-900">{user.name}</div>
                                    <div className="text-xs text-gray-600 truncate">{user.email}</div>
                                    <div className="text-xs text-gray-500 mt-1">ID: {user.employeeId || 'N/A'}</div>
                                  </div>
                                </div>
                              </td>
                              
                              <td className="px-6 py-4">
                                <span 
                                  className="inline-block px-3 py-1 rounded-full text-xs font-medium"
                                  style={{ 
                                    backgroundColor: `${getRoleColor(user.role)}15`,
                                    color: getRoleColor(user.role)
                                  }}
                                >
                                  {user.role}
                                </span>
                              </td>
                              
                              <td className="px-6 py-4">
                                <span 
                                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border"
                                  style={{
                                    backgroundColor: statusColors.bg,
                                    color: statusColors.text,
                                    borderColor: statusColors.border
                                  }}
                                >
                                  {getStatusIcon(user.status)}
                                  {user.apiStatus || user.status.charAt(0).toUpperCase() + user.status.slice(1)}
                                </span>
                              </td>
                              
                              <td className="px-6 py-4">
                                <div className="flex items-center gap-2">
                                  <motion.button
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    onClick={() => approveUser(user.id)}
                                    disabled={user.status === "approved" || actionLoading[user.id]}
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
                                    onClick={() => revokeUser(user.id)}
                                    disabled={user.status === "revoked" || actionLoading[user.id]}
                                    className={`px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 ${
                                      user.status === "revoked"
                                        ? "bg-red-100 text-red-800 cursor-not-allowed"
                                        : "border text-red-600 hover:bg-red-50"
                                    }`}
                                    style={user.status !== "revoked" ? { 
                                      borderColor: COLORS.secondary.brown,
                                      color: COLORS.secondary.brown
                                    } : {}}
                                  >
                                    <XCircle className="w-4 h-4" />
                                    {user.status === "revoked" ? "Revoked" : "Revoke"}
                                  </motion.button>
                                </div>
                              </td>
                            </motion.tr>
                          )})}
                        </tbody>
                      </table>
                    )}
                  </div>

                  {/* Footer Stats */}
                  {selectedApp && filteredUsers.length > 0 && (
                    <div className="px-6 py-4 border-t border-gray-200 bg-gray-50">
                      <div className="flex items-center justify-between">
                        <div className="text-sm text-gray-600">
                          Showing {filteredUsers.length} of {users.length} users •{" "}
                          <span className="text-amber-600 font-medium">{stats.pendingReviews} pending</span> •{" "}
                          <span className="text-green-600 font-medium">{stats.approvedUsers} approved</span> •{" "}
                          <span className="text-red-600 font-medium">{stats.revokedUsers} revoked</span>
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
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </PageWrapper>
  );
}