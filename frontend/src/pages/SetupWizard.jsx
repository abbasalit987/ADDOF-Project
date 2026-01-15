import { useState, useEffect } from "react";
import axios from "axios";
import { 
  CheckCircle, 
  Cloud, 
  Lock, 
  Users, 
  Settings,
  Shield,
  Database,
  Key,
  Building,
  FolderTree,
  UserCog,
  BadgeCheck,
  AlertCircle,
  Loader2,
  ChevronRight,
  ArrowRight,
  Sparkles,
  Zap,
  Globe,
  Cpu,
  ShieldCheck,
  LockKeyhole,
  DatabaseZap,
  CloudCog,
  UsersRound,
  Building2,
  Briefcase,
  UserCircle,
  X
} from "lucide-react";

import { API_BASE_URL } from "../config/env";

const API_BASE = API_BASE_URL;



// Updated Color Palette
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

export default function SetupWizard() {
  const [form, setForm] = useState({
    azureDataLake: { accountName: "", accountKey: "", fileSystem: "" },
    azureAd: { clientId: "", clientSecret: "", tenantId: "" },
    graph: { securityAdmin: "", applicationAdmin: "", itAdmin: "", businessAdmin: "", hrGroupId: "" }
  });

  const [activeStep, setActiveStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [hoveredStep, setHoveredStep] = useState(null);

  const steps = [
    { 
      id: 1, 
      title: "Welcome", 
      subtitle: "Platform Overview",
      icon: Sparkles,
      gradient: `linear-gradient(135deg, ${COLORS.secondary.blue}, ${COLORS.primary.main})`,
      accent: COLORS.secondary.blue
    },
    { 
      id: 2, 
      title: "Storage", 
      subtitle: "Azure Data Lake",
      icon: CloudCog,
      gradient: `linear-gradient(135deg, ${COLORS.secondary.blue}, ${COLORS.primary.main})`,
      accent: COLORS.secondary.blue
    },
    { 
      id: 3, 
      title: "Authentication", 
      subtitle: "Azure AD Setup",
      icon: LockKeyhole,
      gradient: `linear-gradient(135deg, ${COLORS.primary.main}, ${COLORS.secondary.brown})`,
      accent: COLORS.primary.main
    },
    { 
      id: 4, 
      title: "Access", 
      subtitle: "Security Groups",
      icon: UsersRound,
      gradient: `linear-gradient(135deg, ${COLORS.secondary.brown}, ${COLORS.secondary.cream})`,
      accent: COLORS.secondary.brown
    },
    { 
      id: 5, 
      title: "Complete", 
      subtitle: "Final Review",
      icon: ShieldCheck,
      gradient: `linear-gradient(135deg, ${COLORS.primary.main}, ${COLORS.secondary.blue})`,
      accent: COLORS.primary.main
    }
  ];

  const handleChange = (section, field, value) => {
    setForm(prev => ({
      ...prev,
      [section]: { ...prev[section], [field]: value }
    }));
  };

  const isValid = () => {
    const a = form.azureDataLake;
    const ad = form.azureAd;
    const g = form.graph;

    return (
      a.accountName &&
      a.accountKey &&
      a.fileSystem &&
      ad.clientId &&
      ad.clientSecret &&
      ad.tenantId &&
      g.securityAdmin &&
      g.applicationAdmin &&
      g.itAdmin &&
      g.businessAdmin &&
      g.hrGroupId
    );
  };

  useEffect(() => {
    axios.get(`${API_BASE}/api/setup/status`)
      .then(res => {
        if (res.data.configured) {
          window.location.href = "/login";
        }
      })
      .catch(err => console.error("Status check failed", err));
  }, []);

  const submit = async () => {
    setError("");

    if (!isValid()) {
      setError("⚠ Please fill all required fields before completing setup.");
      return;
    }

    setLoading(true);

    try {
      await axios.post(`${API_BASE}/api/setup`, form);
      window.location.href = "/login";
    } catch (err) {
      console.error("Setup failed:", err);
      setError("❌ Setup failed. Please verify all values and try again.");
      setLoading(false);
    }
  };

  const handleNext = () => {
    if (activeStep < steps.length - 1) {
      setActiveStep(prev => prev + 1);
    } else {
      submit();
    }
  };

  const handleBack = () => {
    if (activeStep > 0) {
      setActiveStep(prev => prev - 1);
    }
  };

  const StepIcon = steps[activeStep].icon;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100 text-gray-900 relative overflow-hidden flex flex-col items-center justify-center">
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
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-full max-w-4xl h-px"
             style={{ 
               background: `linear-gradient(90deg, transparent, ${COLORS.secondary.blue}30, transparent)`
             }}></div>
        
        {/* Grid Pattern */}
        <div className="absolute inset-0 opacity-10"
             style={{
               backgroundImage: `linear-gradient(rgba(133, 117, 80, 0.1) 1px, transparent 1px),
                                linear-gradient(90deg, rgba(133, 117, 80, 0.1) 1px, transparent 1px)`,
               backgroundSize: '50px 50px'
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
        
        @keyframes slide-up {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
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
        
        .slide-up {
          animation: slide-up 0.3s ease-out forwards;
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
        
        .input-focus-ring:focus {
          box-shadow: 
            0 0 0 4px ${COLORS.secondary.blue}20,
            0 8px 20px rgba(0, 0, 0, 0.15);
          outline: none;
          border-color: ${COLORS.secondary.blue};
        }
        
        .card-hover {
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }
        
        .card-hover:hover {
          transform: translateY(-2px);
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.15);
        }
        
        .gradient-text {
          background: ${steps[activeStep].gradient};
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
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
      `}</style>

      <div className="w-full max-w-4xl relative z-10 px-4 py-8">
        {/* Enhanced Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <div className="relative group">
              <div className="absolute -inset-3 rounded-2xl blur-xl opacity-70 group-hover:opacity-100 transition-opacity"
                   style={{ background: `linear-gradient(to right, ${COLORS.primary.main}20, ${COLORS.secondary.blue}20)` }}></div>
              <div className="relative w-14 h-14 rounded-xl flex items-center justify-center overflow-hidden"
                   style={{ 
                     background: steps[0].gradient,
                     boxShadow: `0 12px 30px ${COLORS.primary.main}30`
                   }}>
                <Shield size={24} className="text-white relative z-10" />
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
              <h1 className="text-2xl font-bold text-gray-900 tracking-tight">SECURITY CONFIGURATION</h1>
              <p className="text-sm text-gray-600 tracking-wide flex items-center gap-2">
                <span className="flex items-center gap-1">
                  <Globe size={12} className="text-gray-600" />
                  Enterprise Platform Setup
                </span>
                <span className="w-1 h-1 rounded-full bg-gray-400"></span>
                <span className="text-xs px-2 py-0.5 rounded-full font-medium bg-gray-100 text-gray-700 border border-gray-300">
                  {steps[activeStep].title}
                </span>
              </p>
            </div>
          </div>
          
          <div className="hidden md:flex items-center gap-3">
            <div className="flex -space-x-2">
              <div className="w-8 h-8 rounded-full border-2 border-white flex items-center justify-center"
                   style={{ background: COLORS.secondary.blue }}>
                <Cpu size={12} className="text-white" />
              </div>
              <div className="w-8 h-8 rounded-full border-2 border-white flex items-center justify-center"
                   style={{ background: COLORS.primary.main }}>
                <DatabaseZap size={12} className="text-white" />
              </div>
              <div className="w-8 h-8 rounded-full border-2 border-white flex items-center justify-center"
                   style={{ background: COLORS.secondary.brown }}>
                <ShieldCheck size={12} className="text-white" />
              </div>
            </div>
          </div>
        </div>

        {/* Enhanced Progress Bar - Elegant Stepper */}
        <div className="mb-10 slide-up">
          <div className="relative">
            {/* Progress track with glow effect */}
            <div className="absolute top-4 left-0 right-0 h-1 bg-gray-200 rounded-full overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-gray-300 to-transparent shimmer-effect"></div>
            </div>
            
            {/* Progress fill with animated glow */}
            <div 
              className="absolute top-4 left-0 h-1 rounded-full transition-all duration-700 ease-out"
              style={{
                width: `${(activeStep / (steps.length - 1)) * 100}%`,
                background: steps[activeStep].gradient,
                boxShadow: `0 0 20px ${steps[activeStep].accent}40`
              }}
            >
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent shimmer-effect"></div>
            </div>

            {/* Step indicators */}
            <div className="relative flex justify-between">
              {steps.map((step, index) => {
                const isActive = index === activeStep;
                const isCompleted = index < activeStep;
                const isUpcoming = index > activeStep;
                const StepIcon = step.icon;

                return (
                  <div
                    key={step.id}
                    className="flex flex-col items-center relative"
                    onMouseEnter={() => setHoveredStep(index)}
                    onMouseLeave={() => setHoveredStep(null)}
                  >
                    {/* Step connector lines */}
                    {index > 0 && (
                      <div 
                        className="absolute top-4 -left-1/2 w-full h-1 transition-all duration-300"
                        style={{
                          background: isCompleted 
                            ? steps[index - 1].gradient
                            : 'transparent',
                          opacity: hoveredStep === index ? 0.8 : 1
                        }}
                      ></div>
                    )}

                    {/* Step circle */}
                    <div
                      className={`relative w-10 h-10 rounded-full flex items-center justify-center mb-3 cursor-pointer 
                        transition-all duration-300 transform ${
                        isActive ? 'scale-125' : isCompleted ? 'scale-110' : ''
                      } ${hoveredStep === index ? 'scale-110' : ''}`}
                      onClick={() => !loading && setActiveStep(index)}
                      style={{
                        background: isCompleted || isActive
                          ? step.gradient
                          : COLORS.neutral.lightGray,
                        color: isCompleted || isActive ? 'white' : COLORS.neutral.gray,
                        border: `2px solid ${isCompleted || isActive ? 'transparent' : COLORS.neutral.border}`,
                        boxShadow: isActive
                          ? `0 0 0 8px ${step.accent}30, 0 12px 24px rgba(0, 0, 0, 0.15)`
                          : isCompleted
                          ? `0 8px 20px ${step.accent}30`
                          : '0 4px 12px rgba(0, 0, 0, 0.1)',
                        zIndex: 10
                      }}
                    >
                      {isCompleted ? (
                        <CheckCircle size={18} />
                      ) : (
                        <StepIcon size={18} />
                      )}
                      
                      {/* Active indicator ring */}
                      {isActive && (
                        <div className="absolute -inset-2 rounded-full border-2 border-dashed opacity-30"
                             style={{ borderColor: step.accent }}></div>
                      )}
                    </div>

                    {/* Step labels */}
                    <div className="text-center">
                      <div className={`text-xs font-semibold mb-1 transition-colors ${
                        isActive ? 'text-gray-900' : isCompleted ? 'text-gray-700' : 'text-gray-500'
                      }`}>
                        {step.title}
                      </div>
                      <div className="text-xs text-gray-500">
                        Step {step.id}
                      </div>
                    </div>

                    {/* Hover tooltip */}
                    {hoveredStep === index && index !== activeStep && (
                      <div className="absolute -top-16 left-1/2 transform -translate-x-1/2 px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap"
                           style={{
                             background: 'white',
                             color: 'gray-900',
                             border: `1px solid ${step.accent}30`,
                             boxShadow: `0 8px 20px ${step.accent}30`,
                             backdropFilter: 'blur(10px)'
                           }}>
                        {step.subtitle}
                        <div className="absolute -bottom-1 left-1/2 transform -translate-x-1/2 w-2 h-2 rotate-45"
                             style={{ background: 'white' }}></div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Enhanced Main Card */}
        <div className="glass-panel rounded-2xl overflow-hidden slide-up" style={{ minHeight: '420px' }}>
          {/* Card Header with Enhanced Design */}
          <div className="relative px-8 py-6 border-b border-gray-200">
            {/* Scanline effect */}
            <div className="absolute top-0 left-0 right-0 h-px scanline"
                 style={{ background: `linear-gradient(to right, transparent, ${COLORS.secondary.blue}60, transparent)` }}></div>
            
            {/* Accent gradient bar */}
            <div className="absolute top-0 left-0 w-full h-1.5"
                 style={{ 
                   background: steps[activeStep].gradient,
                   boxShadow: `0 4px 12px ${steps[activeStep].accent}40`
                 }}>
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent shimmer-effect"></div>
            </div>
            
            {/* Header content with floating effect */}
            <div className="relative flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="relative">
                  <div className="absolute -inset-3 rounded-xl"
                       style={{ 
                         background: steps[activeStep].gradient,
                         opacity: 0.1,
                         filter: 'blur(12px)'
                       }}></div>
                  <div className="relative w-12 h-12 rounded-xl flex items-center justify-center"
                       style={{ 
                         background: steps[activeStep].gradient,
                         boxShadow: `0 8px 24px ${steps[activeStep].accent}40`
                       }}>
                    <StepIcon size={20} className="text-white relative z-10" />
                    <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/20 to-transparent"></div>
                  </div>
                </div>
                
                <div>
                  <div className="flex items-center gap-3 mb-1">
                    <h2 className="font-bold text-gray-900 text-xl gradient-text">
                      {steps[activeStep].title}
                    </h2>
                    <div className="px-2 py-1 rounded-md text-xs font-bold uppercase tracking-wider bg-gray-100 text-gray-700 border border-gray-300">
                      {activeStep === steps.length - 1 ? 'Final Step' : `Step ${activeStep + 1}`}
                    </div>
                  </div>
                  <p className="text-sm text-gray-600 flex items-center gap-2">
                    <span>{steps[activeStep].subtitle}</span>
                    <span className="w-1 h-1 rounded-full bg-gray-400"></span>
                    <span className="flex items-center gap-1">
                      <div className="w-2 h-2 rounded-full pulse-glow"
                           style={{ background: steps[activeStep].accent }}></div>
                      {activeStep < steps.length - 1 ? `${steps.length - activeStep - 1} steps remaining` : 'Ready to complete'}
                    </span>
                  </p>
                </div>
              </div>
              
              <div className="hidden lg:block">
                <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-gray-100 border border-gray-300 backdrop-blur-sm">
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1">
                      <div className="w-2 h-2 rounded-full bg-green-500"></div>
                      <span className="text-xs font-medium text-gray-700">Secure</span>
                    </div>
                    <div className="w-px h-3 bg-gray-300"></div>
                    <div className="flex items-center gap-1">
                      <div className="w-2 h-2 rounded-full" style={{ background: COLORS.secondary.blue }}></div>
                      <span className="text-xs font-medium text-gray-700">Encrypted</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Enhanced Content Area */}
          <div className="px-8 py-6" style={{ height: '280px', overflowY: 'auto' }}>
            {activeStep === 0 && (
              <div className="space-y-6 slide-up">
                <div className="text-center max-w-2xl mx-auto">
                  <div className="relative w-24 h-24 mx-auto rounded-2xl flex items-center justify-center mb-6 overflow-hidden float-animation"
                       style={{ 
                         background: steps[0].gradient,
                         boxShadow: `0 20px 40px ${COLORS.primary.main}40`
                       }}>
                    <Sparkles size={32} className="text-white relative z-10" />
                    <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/30 to-transparent"></div>
                    <div className="absolute -inset-4 rounded-full border-2 border-dashed opacity-20"
                         style={{ borderColor: COLORS.secondary.blue }}></div>
                  </div>
                  <h3 className="font-bold text-gray-900 mb-3 text-2xl">
                    Welcome to <span className="gradient-text">Enterprise Security</span>
                  </h3>
                  <p className="text-gray-700 px-6 leading-relaxed">
                    Configure your enterprise-grade security platform with our guided setup. 
                    All settings are encrypted with military-grade security and automatically synchronized.
                  </p>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  {[
                    {
                      title: "Azure Storage",
                      subtitle: "Data Lake Gen2",
                      icon: CloudCog,
                      color: COLORS.secondary.blue,
                      features: ["256-bit encryption", "Geo-redundant", "Automatic backup"]
                    },
                    {
                      title: "Azure AD",
                      subtitle: "Authentication",
                      icon: LockKeyhole,
                      color: COLORS.primary.main,
                      features: ["OAuth 2.0", "Multi-factor", "Single Sign-On"]
                    }
                  ].map((service, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-xl border card-hover group cursor-pointer cyber-border"
                      style={{ 
                        borderColor: `${service.color}30`,
                        background: `linear-gradient(135deg, ${service.color}10, ${service.color}05)`,
                        borderLeft: `4px solid ${service.color}`
                      }}
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0"
                             style={{ 
                               background: `${service.color}20`,
                               border: `1px solid ${service.color}40`
                             }}>
                          <service.icon size={20} style={{ color: service.color }} />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-2">
                            <div>
                              <p className="font-semibold text-gray-900">{service.title}</p>
                              <p className="text-xs" style={{ color: service.color }}>{service.subtitle}</p>
                            </div>
                            <ChevronRight size={16} className="text-gray-500 group-hover:translate-x-1 transition-transform" />
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {service.features.map((feature, i) => (
                              <span
                                key={i}
                                className="text-xs px-2 py-1 rounded-full bg-gray-100 text-gray-700 border border-gray-300"
                              >
                                {feature}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeStep === 1 && (
              <div className="space-y-5 slide-up">
                <div className="mb-6">
                  <div className="flex items-center gap-2 mb-2">
                    <DatabaseZap size={18} style={{ color: COLORS.secondary.blue }} />
                    <h4 className="font-semibold text-gray-900">Azure Data Lake Storage</h4>
                  </div>
                  <p className="text-sm text-gray-600">
                    Configure your storage account credentials. These will be securely encrypted and stored.
                  </p>
                </div>
                
                {[
                  { 
                    label: "Storage Account Name", 
                    field: "accountName", 
                    icon: Database, 
                    color: COLORS.secondary.blue,
                    description: "Your Azure storage account name"
                  },
                  { 
                    label: "Account Key", 
                    field: "accountKey", 
                    type: "password", 
                    icon: Key, 
                    color: COLORS.secondary.blue,
                    description: "Primary or secondary access key"
                  },
                  { 
                    label: "File System", 
                    field: "fileSystem", 
                    icon: FolderTree, 
                    color: COLORS.secondary.blue,
                    description: "Container name for data storage"
                  }
                ].map((item) => (
                  <div key={item.field} className="group">
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-sm font-medium text-gray-700 tracking-wide">
                        {item.label}
                      </label>
                      <span className="text-xs text-gray-500">{item.description}</span>
                    </div>
                    <div className="relative">
                      <input
                        type={item.type || "text"}
                        value={form.azureDataLake[item.field]}
                        onChange={(e) => handleChange("azureDataLake", item.field, e.target.value)}
                        className="w-full px-5 pl-12 py-3.5 text-sm rounded-xl border input-focus-ring transition-all duration-300 group-hover:shadow-md bg-white text-gray-900 placeholder-gray-500"
                        style={{ 
                          borderColor: `${item.color}40`,
                          background: `linear-gradient(135deg, ${item.color}10, ${item.color}05)`,
                          borderLeft: `4px solid ${item.color}`
                        }}
                        placeholder={`Enter ${item.label.toLowerCase()}`}
                      />
                      <div className="absolute left-4 top-1/2 transform -translate-y-1/2 group-hover:scale-110 transition-transform">
                        <item.icon size={18} style={{ color: item.color }} />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeStep === 2 && (
              <div className="space-y-5 slide-up">
                <div className="mb-6">
                  <div className="flex items-center gap-2 mb-2">
                    <ShieldCheck size={18} style={{ color: COLORS.primary.main }} />
                    <h4 className="font-semibold text-gray-900">Azure Active Directory</h4>
                  </div>
                  <p className="text-sm text-gray-600">
                    Set up authentication for your enterprise applications with Azure AD.
                  </p>
                </div>
                
                {[
                  { 
                    label: "Client ID", 
                    field: "clientId", 
                    icon: Key, 
                    color: COLORS.primary.main,
                    description: "Application (client) ID from Azure AD"
                  },
                  { 
                    label: "Client Secret", 
                    field: "clientSecret", 
                    type: "password", 
                    icon: Lock, 
                    color: COLORS.primary.main,
                    description: "Secret value for authentication"
                  },
                  { 
                    label: "Tenant ID", 
                    field: "tenantId", 
                    icon: Building2, 
                    color: COLORS.primary.main,
                    description: "Directory (tenant) ID"
                  }
                ].map((item) => (
                  <div key={item.field} className="group">
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-sm font-medium text-gray-700 tracking-wide">
                        {item.label}
                      </label>
                      <span className="text-xs text-gray-500">{item.description}</span>
                    </div>
                    <div className="relative">
                      <input
                        type={item.type || "text"}
                        value={form.azureAd[item.field]}
                        onChange={(e) => handleChange("azureAd", item.field, e.target.value)}
                        className="w-full px-5 pl-12 py-3.5 text-sm rounded-xl border input-focus-ring transition-all duration-300 group-hover:shadow-md bg-white text-gray-900 placeholder-gray-500"
                        style={{ 
                          borderColor: `${item.color}40`,
                          background: `linear-gradient(135deg, ${item.color}10, ${item.color}05)`,
                          borderLeft: `4px solid ${item.color}`
                        }}
                        placeholder={`Enter ${item.label.toLowerCase()}`}
                      />
                      <div className="absolute left-4 top-1/2 transform -translate-y-1/2 group-hover:scale-110 transition-transform">
                        <item.icon size={18} style={{ color: item.color }} />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeStep === 3 && (
              <div className="space-y-5 slide-up">
                <div className="mb-6">
                  <div className="flex items-center gap-2 mb-2">
                    <UsersRound size={18} style={{ color: COLORS.secondary.brown }} />
                    <h4 className="font-semibold text-gray-900">Security Group Configuration</h4>
                  </div>
                  <p className="text-sm text-gray-600">
                    Define Azure AD groups for role-based access control.
                  </p>
                </div>
                
                {[
                  { label: "Security Admin Group", field: "securityAdmin", color: COLORS.secondary.blue, icon: Shield, role: "Full security permissions" },
                  { label: "Application Admin Group", field: "applicationAdmin", color: COLORS.primary.main, icon: UserCog, role: "Application management" },
                  { label: "IT Admin Group", field: "itAdmin", color: COLORS.neutral.gray, icon: Settings, role: "Infrastructure management" },
                  { label: "Business Admin Group", field: "businessAdmin", color: COLORS.secondary.brown, icon: Briefcase, role: "Business operations" },
                  { label: "HR Group", field: "hrGroupId", color: COLORS.primary.main, icon: UserCircle, role: "Human resources access" }
                ].map((item) => (
                  <div key={item.field} className="group">
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2">
                        <label className="text-sm font-medium text-gray-700">
                          {item.label}
                        </label>
                        <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100"
                              style={{ 
                                color: item.color,
                                border: `1px solid ${item.color}40`
                              }}>
                          {item.role}
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        <div className="w-2 h-2 rounded-full pulse-glow" style={{ background: item.color }}></div>
                        <item.icon size={14} style={{ color: item.color }} />
                      </div>
                    </div>
                    <input
                      type="text"
                      value={form.graph[item.field]}
                      onChange={(e) => handleChange("graph", item.field, e.target.value)}
                      className="w-full px-5 py-3.5 text-sm rounded-xl border input-focus-ring transition-all duration-300 group-hover:shadow-md bg-white text-gray-900 placeholder-gray-500"
                      style={{ 
                        borderColor: `${item.color}40`,
                        background: `linear-gradient(135deg, ${item.color}10, ${item.color}05)`,
                        borderLeft: `4px solid ${item.color}`
                      }}
                      placeholder="Enter Azure AD Group Object ID"
                    />
                  </div>
                ))}
              </div>
            )}

            {activeStep === 4 && (
              <div className="space-y-6 h-full flex flex-col justify-center slide-up">
                <div className="text-center max-w-lg mx-auto">
                  <h3 className="font-bold text-gray-900 mb-3 text-2xl">
                    Ready to <span className="gradient-text">Complete Setup</span>
                  </h3>
                  <p className="text-gray-700 leading-relaxed mb-6">
                    Your enterprise security platform is configured and ready. Review the settings below before finalizing.
                  </p>
                </div>

                <div className="p-5 rounded-xl border cyber-border"
                     style={{ 
                       borderColor: `${COLORS.secondary.blue}30`,
                       background: `linear-gradient(135deg, ${COLORS.secondary.blueLight}, ${COLORS.primary.subtle})`,
                       boxShadow: '0 8px 32px rgba(0,0,0,0.1)'
                     }}>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {[
                      { 
                        title: "Storage", 
                        icon: Database, 
                        color: COLORS.secondary.blue,
                        value: form.azureDataLake.accountName ? 'Configured' : 'Pending',
                        valid: form.azureDataLake.accountName
                      },
                      { 
                        title: "Authentication", 
                        icon: Lock, 
                        color: COLORS.primary.main,
                        value: form.azureAd.tenantId ? 'Configured' : 'Pending',
                        valid: form.azureAd.tenantId
                      },
                      { 
                        title: "Security Groups", 
                        icon: Users, 
                        color: COLORS.secondary.brown,
                        value: form.graph.securityAdmin ? 'Configured' : 'Pending',
                        valid: form.graph.securityAdmin
                      }
                    ].map((item, idx) => (
                      <div key={idx} className="p-3 rounded-lg flex items-center gap-3 bg-white/80 border border-gray-300">
                        <div className="w-10 h-10 rounded-lg flex items-center justify-center"
                             style={{ 
                               background: `${item.color}20`,
                               border: `1px solid ${item.color}40`
                             }}>
                          <item.icon size={18} style={{ color: item.color }} />
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-medium text-gray-900">{item.title}</p>
                          <div className="flex items-center gap-2">
                            <div className={`w-2 h-2 rounded-full ${item.valid ? 'bg-green-500' : 'bg-amber-500'}`}></div>
                            <span className="text-xs text-gray-700">
                              {item.value}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {error && (
              <div className="mt-4 p-4 rounded-xl border slide-up cyber-border"
                   style={{ 
                     borderColor: `${COLORS.secondary.brown}40`,
                     background: `linear-gradient(135deg, ${COLORS.secondary.brownLight}, rgba(255, 255, 255, 0.9))`,
                     boxShadow: '0 8px 24px rgba(198, 139, 102, 0.1)'
                   }}>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 bg-gray-100 border border-gray-300">
                    <AlertCircle size={16} className="text-amber-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">{error}</p>
                  </div>
                  <button
                    onClick={() => setError("")}
                    className="ml-auto p-1 hover:bg-gray-200 rounded-lg transition-colors"
                  >
                    <X size={16} className="text-gray-600" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Enhanced Footer Navigation */}
          <div className="border-t border-gray-300 px-8 py-5 bg-white/50 backdrop-blur-sm">
            <div className="flex items-center justify-between">
              <button
                onClick={handleBack}
                disabled={activeStep === 0 || loading}
                className="px-5 py-3 rounded-xl text-sm font-medium transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 cyber-border bg-gray-100 hover:bg-gray-200"
                style={{ 
                  color: COLORS.neutral.gray,
                  borderColor: COLORS.neutral.border,
                }}
              >
                <ChevronRight size={18} className="rotate-180 group-hover:-translate-x-1 transition-transform" />
                Back
              </button>

              <div className="text-center hidden md:block">
                <div className="flex items-center justify-center gap-3 mb-2">
                  {steps.map((step, index) => (
                    <div 
                      key={index}
                      className={`w-2 h-2 rounded-full transition-all duration-300 ${
                        index === activeStep ? 'w-6' : ''
                      }`}
                      style={{
                        background: index <= activeStep 
                          ? step.accent
                          : `${COLORS.neutral.gray}30`,
                        opacity: index === activeStep ? 1 : index < activeStep ? 0.8 : 0.4
                      }}
                    ></div>
                  ))}
                </div>
                <p className="text-xs text-gray-600 font-medium">
                  {activeStep === steps.length - 1 
                    ? 'All set! Ready to complete' 
                    : `${activeStep + 1} of ${steps.length} completed`}
                </p>
              </div>

              <button
                onClick={handleNext}
                disabled={loading}
                className="px-6 py-3 rounded-xl text-sm font-bold transition-all duration-300 hover:scale-[1.02] hover:shadow-xl disabled:opacity-70 disabled:cursor-not-allowed flex items-center gap-2 group relative overflow-hidden cyber-border"
                style={{ 
                  background: steps[activeStep].gradient,
                  color: 'white',
                  boxShadow: `0 8px 32px ${steps[activeStep].accent}40`,
                  border: 'none'
                }}
              >
                {/* Shimmer effect overlay */}
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent shimmer-effect"></div>
                
                {loading ? (
                  <>
                    <Loader2 size={18} className="animate-spin relative z-10" />
                    <span className="relative z-10">Processing...</span>
                  </>
                ) : activeStep === steps.length - 1 ? (
                  <>
                    <span className="relative z-10">Complete Setup</span>
                    <ArrowRight size={18} className="relative z-10 group-hover:translate-x-1 transition-transform" />
                  </>
                ) : (
                  <>
                    <span className="relative z-10">Continue</span>
                    <ChevronRight size={18} className="relative z-10 group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Enhanced Bottom Status */}
        <div className="mt-6 flex flex-col items-center">
          <div className="flex items-center gap-6 mb-3">
            {[
              { 
                label: "Azure Secure", 
                icon: Shield, 
                color: COLORS.secondary.blue,
                tooltip: "256-bit encryption"
              },
              { 
                label: "Enterprise Grade", 
                icon: Building2, 
                color: COLORS.primary.main,
                tooltip: "SLA 99.9%"
              },
              { 
                label: "Auto-Redirect", 
                icon: ArrowRight, 
                color: COLORS.primary.main,
                tooltip: "Seamless login"
              },
              { 
                label: "Compliance", 
                icon: BadgeCheck, 
                color: COLORS.secondary.blue,
                tooltip: "GDPR, HIPAA"
              }
            ].map((item, idx) => (
              <div key={idx} className="flex items-center gap-2 group relative">
                <div className="w-2 h-2 rounded-full pulse-glow" style={{ background: item.color }}></div>
                <span className="text-xs text-gray-600 font-medium">{item.label}</span>
                <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 px-2 py-1 rounded text-xs bg-white border border-gray-300 text-gray-900 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap shadow-lg">
                  {item.tooltip}
                  <div className="absolute -bottom-1 left-1/2 transform -translate-x-1/2 w-2 h-2 rotate-45 bg-white border-b border-r border-gray-300"></div>
                </div>
              </div>
            ))}
          </div>
          
          <div className="text-xs text-gray-500 flex items-center gap-2">
            <span className="flex items-center gap-1">
              <Lock size={10} className="text-gray-500" />
              All data is encrypted end-to-end
            </span>
            <span className="w-1 h-1 rounded-full bg-gray-400"></span>
            <span className="flex items-center gap-1">
              <Database size={10} className="text-gray-500" />
              No data stored locally
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}