import { useEffect, useState } from "react";
import axios from "axios";
import { 
  Save,
  Settings as SettingsIcon,
  Database,
  Shield,
  Users,
  Key,
  Lock,
  Building2,
  FolderTree,
  UserCog,
  Briefcase,
  UserCircle,
  CheckCircle,
  Loader2,
  RefreshCw,
  Eye,
  EyeOff,
  Cpu as CpuIcon,
  Shield as ShieldIcon,
  Database as DatabaseIcon,
  Check,
  X,
  ChevronRight,
  Wifi,
  Server,
  Trash2,
  ShieldCheck,
  LayoutGrid,
  Download
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

import { API_BASE_URL } from "../config/env";

const API_BASE = API_BASE_URL;


const GRADIENTS = {
  storage: "from-cyan-500 to-blue-500",
  auth: "from-blue-500 to-indigo-500",
  access: "from-purple-500 to-pink-500",
  success: "from-emerald-500 to-teal-500",
  warning: "from-amber-500 to-orange-500",
  error: "from-rose-500 to-red-500"
};

// Simple Success Modal Component
const SuccessModal = ({ isOpen, onClose, data }) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 z-50"
          />

          {/* Modal */}
          <div className="fixed inset-0 flex items-center justify-center p-4 z-50">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="bg-white rounded-2xl shadow-xl max-w-md w-full overflow-hidden"
            >
              {/* Header */}
              <div className="p-6 border-b border-gray-100">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center">
                      <CheckCircle className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">Configuration Saved</h3>
                      <p className="text-gray-600 text-sm">Your settings have been updated successfully</p>
                    </div>
                  </div>
                  <button
                    onClick={onClose}
                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    <X className="w-5 h-5 text-gray-500" />
                  </button>
                </div>
              </div>

              {/* Content */}
              <div className="p-6">
                <div className="mb-6">
                  <h4 className="font-semibold text-gray-900 mb-3">Summary</h4>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Storage</span>
                      <span className={`font-medium ${data.azureDataLake.accountName ? "text-emerald-600" : "text-gray-400"}`}>
                        {data.azureDataLake.accountName ? "Configured" : "Not configured"}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Authentication</span>
                      <span className={`font-medium ${data.azureAd.tenantId ? "text-emerald-600" : "text-gray-400"}`}>
                        {data.azureAd.tenantId ? "Configured" : "Not configured"}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Access Control</span>
                      <span className={`font-medium ${data.graph.securityAdmin ? "text-emerald-600" : "text-gray-400"}`}>
                        {data.graph.securityAdmin ? "Configured" : "Not configured"}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={() => {
                      const configStr = JSON.stringify(data, null, 2);
                      const blob = new Blob([configStr], { type: 'application/json' });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement('a');
                      a.href = url;
                      a.download = `security-config-${new Date().toISOString().split('T')[0]}.json`;
                      a.click();
                    }}
                    className="flex-1 py-3 px-4 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded-lg transition-colors flex items-center justify-center gap-2"
                  >
                    <Download className="w-4 h-4" />
                    Export
                  </button>
                  <button
                    onClick={onClose}
                    className="flex-1 py-3 px-4 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white font-medium rounded-lg transition-all flex items-center justify-center gap-2"
                  >
                    <Check className="w-4 h-4" />
                    Continue
                  </button>
                </div>
              </div>

              {/* Footer */}
              <div className="px-6 py-4 bg-gray-50 border-t border-gray-100">
                <p className="text-xs text-gray-500 text-center">
                  Configuration saved at {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
};

export default function Settings() {
  const [form, setForm] = useState({
    azureDataLake: { accountName: "", accountKey: "", fileSystem: "" },
    azureAd: { clientId: "", clientSecret: "", tenantId: "" },
    graph: { securityAdmin: "", applicationAdmin: "", itAdmin: "", businessAdmin: "", hrGroupId: "" },
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });
  const [showSecrets, setShowSecrets] = useState({});
  const [activeTab, setActiveTab] = useState("storage");
  const [testResults, setTestResults] = useState({});
  const [testing, setTesting] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  useEffect(() => {
    loadConfiguration();
  }, []);

  const loadConfiguration = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE}/api/setup`);
      setForm(res.data);
      showMessage("success", "Configuration loaded successfully");
    } catch {
      showMessage("error", "Failed to load configuration");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (section, field, value) => {
    setForm(prev => ({
      ...prev,
      [section]: { ...prev[section], [field]: value }
    }));
  };

  const toggleSecretVisibility = (field) => {
    setShowSecrets(prev => ({
      ...prev,
      [field]: !prev[field]
    }));
  };

  const showMessage = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: "", text: "" }), 4000);
  };

  const save = async () => {
    setSaving(true);
    showMessage("", "");

    try {
      await axios.put(`${API_BASE}/api/setup`, form);
      setShowSuccessModal(true);
    } catch {
      showMessage("error", "Failed to save configuration");
    } finally {
      setSaving(false);
    }
  };

  const testConnection = async (type) => {
    setTesting(true);
    try {
      const res = await axios.post(`${API_BASE}/api/setup/test`, { type });
      setTestResults(prev => ({ ...prev, [type]: res.data }));
      showMessage("success", `${type.charAt(0).toUpperCase() + type.slice(1)} connection test passed`);
    } catch {
      setTestResults(prev => ({ ...prev, [type]: { success: false, message: "Connection test failed" } }));
      showMessage("error", `${type.charAt(0).toUpperCase() + type.slice(1)} connection test failed`);
    } finally {
      setTesting(false);
    }
  };

  // Input Component
  const ConfigInput = ({ label, value, onChange, icon: Icon, type = "text", placeholder, field, section, description }) => {
    const isConfigured = value.length > 0;
    const isPassword = type === 'password';
    
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition-shadow">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center bg-gradient-to-br ${GRADIENTS[section]}`}>
              <Icon className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">{label}</h3>
              {description && (
                <p className="text-xs text-gray-500 mt-1">{description}</p>
              )}
            </div>
          </div>
          
          {isPassword && (
            <button
              onClick={() => toggleSecretVisibility(field)}
              className="p-2 hover:bg-gray-100 rounded-lg"
            >
              {showSecrets[field] ? (
                <EyeOff className="w-4 h-4 text-gray-500" />
              ) : (
                <Eye className="w-4 h-4 text-gray-500" />
              )}
            </button>
          )}
        </div>

        <div className="relative">
          <input
            type={isPassword && !showSecrets[field] ? "password" : "text"}
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          {isConfigured && (
            <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
              <Check className="w-4 h-4 text-green-500" />
            </div>
          )}
        </div>
      </div>
    );
  };

  // Tab Button
  const TabButton = ({ tab, isActive }) => {
    return (
      <button
        onClick={() => setActiveTab(tab.id)}
        className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
          isActive 
            ? `bg-gradient-to-r ${GRADIENTS[tab.id]} text-white` 
            : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-200'
        }`}
      >
        <tab.icon className="w-5 h-5" />
        <span className="font-medium">{tab.label}</span>
        {isActive && (
          <ChevronRight className="w-4 h-4 ml-auto" />
        )}
      </button>
    );
  };

  const tabs = [
    { 
      id: "storage", 
      label: "Storage", 
      icon: Database, 
      fields: [
        { label: "Account Name", field: "accountName", icon: DatabaseIcon, placeholder: "storage-account-name", description: "Azure storage account" },
        { label: "Access Key", field: "accountKey", type: "password", icon: Key, placeholder: "••••••••••••••••", description: "Secret access key" },
        { label: "Container", field: "fileSystem", icon: FolderTree, placeholder: "container-name", description: "Data container" }
      ]
    },
    { 
      id: "auth", 
      label: "Authentication", 
      icon: Shield, 
      fields: [
        { label: "Client ID", field: "clientId", icon: UserCircle, placeholder: "00000000-0000-0000-0000-000000000000", description: "Application ID" },
        { label: "Client Secret", field: "clientSecret", type: "password", icon: Lock, placeholder: "••••••••••••••••", description: "Application secret" },
        { label: "Tenant ID", field: "tenantId", icon: Building2, placeholder: "00000000-0000-0000-0000-000000000000", description: "Directory ID" }
      ]
    },
    { 
      id: "access", 
      label: "Access Control", 
      icon: Users, 
      fields: [
        { label: "Security Admins", field: "securityAdmin", icon: ShieldIcon, placeholder: "security-group-id", description: "Security admin group" },
        { label: "App Admins", field: "applicationAdmin", icon: UserCog, placeholder: "app-group-id", description: "Application admin group" },
        { label: "IT Admins", field: "itAdmin", icon: CpuIcon, placeholder: "it-group-id", description: "IT admin group" },
        { label: "Business Admins", field: "businessAdmin", icon: Briefcase, placeholder: "business-group-id", description: "Business admin group" },
        { label: "HR Group", field: "hrGroupId", icon: Users, placeholder: "hr-group-id", description: "HR access group" }
      ]
    }
  ];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="w-16 h-16 rounded-xl mx-auto mb-4 flex items-center justify-center bg-gradient-to-br from-blue-500 to-indigo-600">
            <SettingsIcon className="w-8 h-8 text-white" />
          </div>
          <p className="text-gray-700 font-medium">Loading Configuration</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 py-8">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-gradient-to-br from-blue-500 to-indigo-600">
                  <SettingsIcon className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">Security Configuration</h1>
                  <p className="text-gray-600 text-sm">Manage your security settings</p>
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.location.href = "/accessreview"}
                  className="px-3 py-2 rounded-lg bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 text-sm font-medium transition-colors flex items-center gap-2"
                >
                  <LayoutGrid className="w-4 h-4" />
                  Dashboard
                </button>
                <button
                  onClick={loadConfiguration}
                  className="p-2 rounded-lg bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="flex flex-col lg:flex-row gap-6">
            {/* Sidebar */}
            <div className="lg:w-1/4">
              <div className="bg-white rounded-xl border border-gray-200 p-4">
                <h3 className="font-semibold text-gray-900 mb-3">Configuration Sections</h3>
                <div className="space-y-2">
                  {tabs.map((tab) => (
                    <TabButton key={tab.id} tab={tab} isActive={activeTab === tab.id} />
                  ))}
                </div>
              </div>
            </div>

            {/* Main Panel */}
            <div className="lg:w-3/4">
              <div className="bg-white rounded-xl border border-gray-200 p-6">
                {/* Tab Header */}
                <div className="mb-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-xl font-bold text-gray-900 mb-1">
                        {tabs.find(t => t.id === activeTab)?.label} Configuration
                      </h2>
                      <p className="text-gray-600 text-sm">
                        Configure your {tabs.find(t => t.id === activeTab)?.label.toLowerCase()} settings
                      </p>
                    </div>
                    <button
                      onClick={() => testConnection(activeTab)}
                      disabled={testing}
                      className={`px-3 py-2 rounded-lg text-sm font-medium ${
                        GRADIENTS[activeTab]
                      } text-white hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center gap-2`}
                    >
                      <Wifi className="w-4 h-4" />
                      {testing ? "Testing..." : "Test"}
                    </button>
                  </div>
                </div>

                {/* Configuration Inputs */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                  {tabs
                    .find(t => t.id === activeTab)
                    ?.fields.map((item) => (
                      <ConfigInput
                        key={item.field}
                        label={item.label}
                        value={form[activeTab === "storage" ? "azureDataLake" : activeTab === "auth" ? "azureAd" : "graph"][item.field]}
                        onChange={(e) => handleChange(
                          activeTab === "storage" ? "azureDataLake" : 
                          activeTab === "auth" ? "azureAd" : "graph", 
                          item.field, 
                          e.target.value
                        )}
                        icon={item.icon}
                        type={item.type}
                        placeholder={item.placeholder}
                        field={item.field}
                        section={activeTab}
                        description={item.description}
                      />
                    ))}
                </div>

                {/* Test Result */}
                {testResults[activeTab] && (
                  <div className={`mb-4 p-3 rounded-lg ${
                    testResults[activeTab].success 
                      ? "bg-emerald-50 border border-emerald-200" 
                      : "bg-rose-50 border border-rose-200"
                  }`}>
                    <div className="flex items-center gap-2">
                      {testResults[activeTab].success ? (
                        <Check className="w-4 h-4 text-emerald-600" />
                      ) : (
                        <X className="w-4 h-4 text-rose-600" />
                      )}
                      <p className={`text-sm font-medium ${
                        testResults[activeTab].success ? "text-emerald-800" : "text-rose-800"
                      }`}>
                        {testResults[activeTab].message}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Message Display */}
              {message.text && (
                <div className={`mt-4 p-3 rounded-lg border ${
                  message.type === "error" 
                    ? "border-rose-300 bg-rose-50" 
                    : "border-emerald-300 bg-emerald-50"
                }`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {message.type === "error" ? (
                        <X className="w-4 h-4 text-rose-600" />
                      ) : (
                        <Check className="w-4 h-4 text-emerald-600" />
                      )}
                      <p className={`text-sm font-medium ${
                        message.type === "error" ? "text-rose-800" : "text-emerald-800"
                      }`}>
                        {message.text}
                      </p>
                    </div>
                    <button 
                      onClick={() => setMessage({ type: "", text: "" })}
                      className="p-1 hover:opacity-70"
                    >
                      <X className="w-3 h-3 text-gray-500" />
                    </button>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      setForm({
                        azureDataLake: { accountName: "", accountKey: "", fileSystem: "" },
                        azureAd: { clientId: "", clientSecret: "", tenantId: "" },
                        graph: { securityAdmin: "", applicationAdmin: "", itAdmin: "", businessAdmin: "", hrGroupId: "" },
                      });
                      showMessage("info", "Configuration reset to defaults");
                    }}
                    className="px-4 py-2 rounded-lg border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 text-sm font-medium transition-colors flex items-center gap-2"
                  >
                    <Trash2 className="w-4 h-4" />
                    Reset All
                  </button>
                  
                  <button
                    onClick={() => {
                      const allTests = ["storage", "auth", "access"];
                      allTests.forEach(testConnection);
                    }}
                    disabled={testing}
                    className="px-4 py-2 rounded-lg border border-blue-300 bg-blue-50 text-blue-700 hover:bg-blue-100 text-sm font-medium transition-colors disabled:opacity-50 flex items-center gap-2"
                  >
                    <Server className="w-4 h-4" />
                    Test All
                  </button>
                </div>
                
                <button
                  onClick={save}
                  disabled={saving}
                  className="px-6 py-3 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold text-sm hover:from-blue-700 hover:to-indigo-700 transition-all disabled:opacity-70 flex items-center gap-2"
                >
                  {saving ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4" />
                      Save Configuration
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Simple Success Modal */}
      <SuccessModal 
        isOpen={showSuccessModal} 
        onClose={() => setShowSuccessModal(false)}
        data={form}
      />
    </>
  );
}