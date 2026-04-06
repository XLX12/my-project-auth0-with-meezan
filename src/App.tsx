import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Shield, 
  Scale, 
  Search, 
  Database, 
  Cpu, 
  Gavel, 
  AlertCircle, 
  ChevronRight,
  Loader2,
  Fingerprint,
  FileText,
  BrainCircuit,
  EyeOff,
  Eye,
  Settings,
  Server,
  Activity,
  Award,
  Globe,
  Lock,
  Unlock,
  Link as LinkIcon,
  Github,
  Calendar,
  Stethoscope
} from 'lucide-react';
import { processMeezanCase, MeezanResponse, MeezanConfig, testConnection } from './services/meezanService';
import * as auth0 from './services/auth0Service';

const MeezanApp: React.FC = () => {
  const [caseInput, setCaseInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState<MeezanResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [blindMode, setBlindMode] = useState<'strict' | 'off'>('strict');
  const [showSettings, setShowSettings] = useState(false);
  const [language, setLanguage] = useState<'EN' | 'AR'>('EN');
  const [connectionStatus, setConnectionStatus] = useState<'idle' | 'testing' | 'success' | 'failed'>('idle');

  // Auth0 Identity Layer State
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [externalSource, setExternalSource] = useState<'none' | 'google' | 'github' | 'medical'>('none');
  const [externalResource, setExternalResource] = useState('');
  
  // Onboarding State
  const [isOnboarded, setIsOnboarded] = useState(false);
  const [onboardingStep, setOnboardingStep] = useState<1 | 2 | 3>(1); // 1: Welcome, 2: Setup, 3: Done

  // Initialize Auth0 on mount
  const initAuth0Layer = async () => {
    const timeoutPromise = (ms: number) => new Promise((_, reject) => 
      setTimeout(() => reject(new Error('Auth0 Timeout')), ms)
    );

    try {
      // Race the initialization against a 3-second timeout
      await Promise.race([
        auth0.initAuth0(),
        timeoutPromise(3000)
      ]);

      // Race the authorization check against a 3-second timeout
      const authStatus = await Promise.race([
        auth0.checkAuthorization(),
        timeoutPromise(3000)
      ]) as boolean;

      setIsAuthenticated(authStatus);
      
      if (authStatus) {
        const user = await auth0.getUser();
        if (user) {
          const userKey = `meezan_onboarded_${user.sub}`;
          const userStatus = localStorage.getItem(userKey);
          
          if (userStatus === 'true') {
            setIsOnboarded(true);
            setOnboardingStep(3);
          } else {
            setIsOnboarded(false);
            setOnboardingStep(2);
          }
        } else {
          setIsOnboarded(false);
          setOnboardingStep(2);
        }
      } else {
        // If not authenticated, always show welcome screen
        setIsOnboarded(false);
        setOnboardingStep(1);
      }
    } catch (e) {
      console.error("Auth0 Init Failed or Timed Out:", e);
      // Fallback: show welcome screen
      setIsOnboarded(false);
      setOnboardingStep(1);
    } finally {
      setIsAuthLoading(false);
    }
  };

  React.useEffect(() => {
    initAuth0Layer();
  }, []);

  const handleLogin = async () => {
    try {
      await auth0.initAuth0();
      await auth0.login();
      const authStatus = await auth0.checkAuthorization();
      setIsAuthenticated(authStatus);
      if (authStatus) {
        setOnboardingStep(2);
      }
    } catch (e) {
      console.error("Login failed:", e);
      setError(`Auth0 Error: ${e instanceof Error ? e.message : 'Login failed. Check your credentials and DNS settings.'}`);
    }
  };

  const handleLogout = async () => {
    try {
      await auth0.logout();
      setIsAuthenticated(false);
    } catch (e) {
      console.error("Logout failed:", e);
    }
  };

  // New Configuration State
  const [domain, setDomain] = useState('Fragrance Analysis');
  const [appliedDomain, setAppliedDomain] = useState('Fragrance Analysis');
  const [autoGenerate, setAutoGenerate] = useState(false);
  const [output1Label, setOutput1Label] = useState('Medical & Chemical Impact');
  const [output2Label, setOutput2Label] = useState('Brutal Reality Check');
  const [output3Label, setOutput3Label] = useState('Expert Verdict & Smart Alternatives');

  const [appliedOutputs, setAppliedOutputs] = useState({
    out1: 'Medical & Chemical Impact',
    out2: 'Brutal Reality Check',
    out3: 'Expert Verdict & Smart Alternatives'
  });

  const handleApplySettings = () => {
    setAppliedDomain(domain);
    setAppliedOutputs({
      out1: output1Label,
      out2: output2Label,
      out3: output3Label
    });
    setShowSettings(false);
    
    // Mark as onboarded globally
    localStorage.setItem('meezan_onboarded', 'true');
    setIsOnboarded(true);
    setOnboardingStep(3);

    if (onboardingStep === 2) {
      auth0.getUser().then(user => {
        if (user) {
          const key = `meezan_onboarded_${user.sub}`;
          localStorage.setItem(key, 'true');
        }
      });
    }
  };

  const translations = {
    EN: {
      subtitle: "Sovereign Multi-Agent Framework",
      engine: "Engine",
      infra: "Ollama Infrastructure",
      endpoint: "Ollama Endpoint",
      test: "Test",
      testing: "Testing...",
      connected: "Connected",
      failed: "Failed",
      modelNote: "Ensure the model",
      modelNoteSuffix: "is pulled and running locally.",
      intake: "Intake",
      blindMode: "Blind Mode",
      strict: "Strict",
      off: "Off",
      placeholder: "Enter details for analysis...",
      initiate: "Initiate Protocol",
      distilling: "Distilling...",
      output1: "Output 1",
      output2: "Output 2",
      output3: "Output 3",
      verified: "Meezan Protocol Verified",
      authority: "Sovereign Authority",
      footer: "Precision • Accuracy • Authority",
      settings: "Configuration & Logic",
      domain: "Domain / Field",
      autoGen: "Auto-Generate Outputs",
      desiredOutput: "Desired Output",
      apply: "Apply Configuration"
    },
    AR: {
      subtitle: "إطار عمل السيادة متعدد الوكلاء",
      engine: "المحرك",
      infra: "بنية Ollama التحتية",
      endpoint: "نقطة نهاية Ollama",
      test: "اختبار",
      testing: "جاري الاختبار...",
      connected: "متصل",
      failed: "فشل",
      modelNote: "تأكد من أن النموذج",
      modelNoteSuffix: "تم سحبه ويعمل محلياً.",
      intake: "المدخلات",
      blindMode: "وضع العمى",
      strict: "صارم",
      off: "إيقاف",
      placeholder: "أدخل التفاصيل للتحليل...",
      initiate: "بدء البروتوكول",
      distilling: "جاري التقطير...",
      output1: "المخرج 1",
      output2: "المخرج 2",
      output3: "المخرج 3",
      verified: "تم التحقق من بروتوكول ميزان",
      authority: "سلطة سيادية",
      footer: "دقة • ضبط • سلطة",
      settings: "الإعدادات والمنطق",
      domain: "المجال / الحقل",
      autoGen: "توليد تلقائي للمخرجات",
      desiredOutput: "المخرج المطلوب",
      apply: "تطبيق الإعدادات"
    }
  };

  const t = translations[language];
  
  // Framework Config - Pure Ollama
  const [config, setConfig] = useState<MeezanConfig>({
    isBlindMode: true
  });

  const resultsRef = useRef<HTMLDivElement>(null);

  const handleTestConnection = async () => {
    setConnectionStatus('testing');
    const isOk = await testConnection(config);
    setConnectionStatus(isOk ? 'success' : 'failed');
    setTimeout(() => setConnectionStatus('idle'), 3000);
  };

  const handleProcess = async () => {
    if (!caseInput.trim()) return;
    
    setIsProcessing(true);
    setError(null);
    setResult(null);

    let externalData = '';
    if (externalSource !== 'none' && externalResource) {
      try {
        const data = await auth0.fetchExternalData(externalSource, externalResource);
        externalData = JSON.stringify(data);
      } catch (e) {
        setError(`Identity Layer Error: ${e instanceof Error ? e.message : 'Failed to fetch external data.'}`);
        setIsProcessing(false);
        return;
      }
    }

    const finalOut1 = autoGenerate ? `${appliedDomain} Analysis` : appliedOutputs.out1;
    const finalOut2 = autoGenerate ? `${appliedDomain} Reality Check` : appliedOutputs.out2;
    const finalOut3 = autoGenerate ? `${appliedDomain} Verdict` : appliedOutputs.out3;

    try {
      const response = await processMeezanCase(caseInput, { 
        ...config, 
        isBlindMode: blindMode !== 'off',
        domain: appliedDomain,
        autoGenerate,
        output1Label: finalOut1,
        output2Label: finalOut2,
        output3Label: finalOut3,
        externalData
      });
      setResult(response);
      setTimeout(() => {
        resultsRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred.');
    } finally {
      setIsProcessing(false);
    }
  };

  if (isAuthLoading) {
    return (
      <div className="min-h-screen bg-[#050505] flex items-center justify-center">
        <div className="flex flex-col items-center gap-8">
          <div className="relative">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
              className="absolute -inset-4 border border-[#D4AF37]/20 rounded-full"
            />
            <Shield className="w-16 h-16 text-[#D4AF37] animate-pulse" />
            <Scale className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-6 h-6 text-[#F9E2AF] opacity-50" />
          </div>
          <div className="flex flex-col items-center gap-3">
            <span className="text-[10px] uppercase text-[#D4AF37] font-black tracking-[0.6em] animate-pulse">Initializing Meezan Layer</span>
            <div className="w-48 h-[1px] bg-gradient-to-r from-transparent via-[#D4AF37]/30 to-transparent" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050505] text-[#E4E3E0] font-sans selection:bg-[#D4AF37]/30 selection:text-white">
      {/* Background Orbital Rings & Patterns */}
      <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none opacity-30">
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120vw] h-[120vw] border-[1px] border-[#D4AF37]/20 rounded-full shadow-[0_0_100px_rgba(212,175,55,0.1)] pointer-events-none"
        />
        <motion.div 
          animate={{ rotate: -360 }}
          transition={{ duration: 45, repeat: Infinity, ease: "linear" }}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[100vw] h-[100vw] border-[1px] border-[#D4AF37]/10 rounded-full opacity-50 shadow-[0_0_80px_rgba(212,175,55,0.05)] pointer-events-none"
        />
        {/* Subtle Saudi Pattern Overlay */}
        <div className="absolute inset-0 z-0 opacity-[0.03] bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] mix-blend-overlay pointer-events-none" />
        <div className="absolute inset-0 z-0 bg-radial-gradient from-transparent via-[#050505] to-[#050505] pointer-events-none" />
      </div>

      {/* Onboarding Overlay */}
      <AnimatePresence>
        {!isOnboarded && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-[#050505] pointer-events-auto">
            {/* Background for Onboarding */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-30 z-0">
              <motion.div 
                animate={{ rotate: 360 }}
                transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120vw] h-[120vw] border-[1px] border-[#D4AF37]/20 rounded-full shadow-[0_0_100px_rgba(212,175,55,0.1)] pointer-events-none"
              />
            </div>

            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="relative w-full max-w-2xl bg-[#0a0a0a] border border-[#D4AF37]/30 rounded-[2.5rem] p-8 sm:p-12 shadow-[0_0_100px_rgba(212,175,55,0.2)] overflow-hidden"
            >
              {/* Decorative gold glow */}
              <div className="absolute top-0 right-0 w-64 h-64 bg-[#D4AF37]/10 blur-[100px] -mr-32 -mt-32 rounded-full pointer-events-none" />
              
              <div className="relative z-10 text-center">
                <motion.div 
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="inline-flex items-center justify-center mb-8"
                >
                  <div className="relative">
                    <Shield className="w-20 h-20 text-[#D4AF37] drop-shadow-[0_0_20px_rgba(212,175,55,0.5)]" />
                    <Scale className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 text-[#F9E2AF] drop-shadow-[0_0_15px_rgba(249,226,175,0.5)]" />
                  </div>
                </motion.div>

                {onboardingStep === 1 ? (
                  <motion.div
                    key="step1"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                  >
                    <h2 className="text-3xl sm:text-5xl font-black tracking-tighter uppercase mb-4 text-white">
                      Welcome to Meezan
                    </h2>
                    <p className="text-white/50 text-sm sm:text-base mb-10 leading-relaxed max-w-md mx-auto">
                      The Meezan Framework provides a sophisticated logic distillation architecture for complex analysis. Connect your identity to begin.
                    </p>

                    <motion.button
                      whileHover={{ scale: 1.02, boxShadow: "0 0 30px rgba(212,175,55,0.4)" }}
                      whileTap={{ scale: 0.98 }}
                      onClick={handleLogin}
                      className="px-12 py-5 bg-[#D4AF37] text-black font-black uppercase tracking-[0.3em] text-xs rounded-2xl shadow-xl transition-all"
                    >
                      Login / Connect via Auth0
                    </motion.button>
                  </motion.div>
                ) : (
                  <motion.div
                    key="step2"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="text-left"
                  >
                    <h2 className="text-2xl sm:text-4xl font-black tracking-tighter uppercase mb-2 text-white text-center">
                      Initial Configuration
                    </h2>
                    <p className="text-white/40 text-[10px] uppercase tracking-[0.2em] mb-10 text-center">
                      Define your analysis parameters
                    </p>

                    <div className="grid grid-cols-1 gap-8">
                      {/* Domain Input */}
                      <div className="space-y-3">
                        <label className="block text-[10px] uppercase text-[#D4AF37]/60 font-bold tracking-[0.2em]">{t.domain}</label>
                        <input 
                          type="text" 
                          value={domain}
                          onChange={(e) => setDomain(e.target.value)}
                          className="w-full bg-black border border-[#D4AF37]/20 rounded-xl px-6 py-5 text-sm focus:outline-none focus:border-[#D4AF37]/60 transition-all text-white"
                          placeholder="e.g. Fragrance Analysis"
                        />
                      </div>

                      {/* Auto-Generate Toggle */}
                      <div className="flex items-center justify-between p-6 bg-black/40 border border-[#D4AF37]/10 rounded-2xl">
                        <div className="flex flex-col gap-1">
                          <span className="text-xs font-bold text-white/90 uppercase tracking-widest">{t.autoGen}</span>
                          <p className="text-[9px] text-white/30 uppercase tracking-widest">Automatically define outputs based on domain</p>
                        </div>
                        <div className="flex items-center gap-4">
                          <button 
                            onClick={() => setAutoGenerate(!autoGenerate)}
                            className={`relative w-14 h-7 rounded-full transition-all duration-300 ${autoGenerate ? 'bg-[#D4AF37] shadow-[0_0_20px_rgba(212,175,55,0.5)]' : 'bg-white/10'}`}
                          >
                            <motion.div 
                              animate={{ x: autoGenerate ? 30 : 4 }}
                              className="absolute top-1 w-5 h-5 bg-white rounded-full shadow-lg"
                            />
                          </button>
                        </div>
                      </div>

                      {/* Desired Outputs */}
                      {!autoGenerate && (
                        <div className="space-y-4">
                          {[1, 2, 3].map((num) => {
                            const val = num === 1 ? output1Label : num === 2 ? output2Label : output3Label;
                            const setVal = num === 1 ? setOutput1Label : num === 2 ? setOutput2Label : setOutput3Label;
                            return (
                              <div key={num} className="space-y-2">
                                <label className="block text-[9px] uppercase text-white/30 font-bold tracking-widest">
                                  {t.desiredOutput} {num}
                                </label>
                                <input 
                                  type="text" 
                                  value={val}
                                  onChange={(e) => setVal(e.target.value)}
                                  className="w-full bg-black/40 border border-[#D4AF37]/10 rounded-xl px-6 py-4 text-xs focus:outline-none focus:border-[#D4AF37]/50 text-white transition-all"
                                  placeholder={t.placeholder}
                                />
                              </div>
                            );
                          })}
                        </div>
                      )}

                      <motion.button
                        whileHover={{ scale: 1.02, boxShadow: "0 0 30px rgba(212,175,55,0.3)" }}
                        whileTap={{ scale: 0.98 }}
                        onClick={handleApplySettings}
                        className="w-full py-5 bg-[#D4AF37] text-black font-black uppercase tracking-[0.3em] text-xs rounded-2xl shadow-xl transition-all mt-4"
                      >
                        Complete Setup
                      </motion.button>
                    </div>
                  </motion.div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Header */}
      <header className="relative z-50 pt-12 pb-8 px-6 text-center pointer-events-auto" dir={language === 'AR' ? 'rtl' : 'ltr'}>
        <div className="absolute top-6 right-6 flex gap-4">
          <motion.button 
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setLanguage(language === 'EN' ? 'AR' : 'EN')}
            className="px-3 py-1 rounded-full border border-[#D4AF37]/30 bg-[#D4AF37]/10 text-[#D4AF37] text-[10px] font-bold uppercase tracking-widest hover:bg-[#D4AF37]/20 transition-all shadow-[0_0_15px_rgba(212,175,55,0.2)]"
          >
            {language === 'EN' ? 'AR' : 'EN'}
          </motion.button>
          <motion.button 
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowSettings(!showSettings)}
            className={`p-2 rounded-full border transition-all ${showSettings ? 'bg-[#D4AF37]/20 border-[#D4AF37]/50 text-[#D4AF37] shadow-[0_0_15px_rgba(212,175,55,0.3)]' : 'border-white/10 hover:bg-white/5 text-white/50'}`}
          >
            <Settings className="w-5 h-5" />
          </motion.button>
        </div>

        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center justify-center mb-6"
        >
          <div className="relative">
            <Shield className="w-16 h-16 text-[#D4AF37] drop-shadow-[0_0_20px_rgba(212,175,55,0.5)]" />
            <Scale className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-6 h-6 text-[#F9E2AF] drop-shadow-[0_0_15px_rgba(249,226,175,0.5)]" />
          </div>
        </motion.div>
        
        <motion.h1 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-4xl sm:text-6xl md:text-8xl font-black tracking-tighter uppercase mb-2 bg-gradient-to-b from-white via-white to-[#D4AF37]/40 bg-clip-text text-transparent drop-shadow-[0_0_30px_rgba(255,255,255,0.1)]"
          style={{ fontFamily: "'Inter', sans-serif" }}
        >
          Meezan
        </motion.h1>
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="flex flex-col items-center gap-3"
        >
          <p className="text-white/40 text-[10px] sm:text-sm tracking-[0.2em] sm:tracking-[0.3em] uppercase font-medium max-w-[280px] sm:max-w-none">
            {t.subtitle}
          </p>
        </motion.div>
      </header>

      <main className="relative z-50 max-w-4xl mx-auto px-6 pb-24 pointer-events-auto" dir={language === 'AR' ? 'rtl' : 'ltr'}>
        {/* Settings Modal Overlay */}
        <AnimatePresence>
          {showSettings && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 pointer-events-auto">
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setShowSettings(false)}
                className="absolute inset-0 bg-black/80 backdrop-blur-sm"
              />
              <motion.div 
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                className="relative w-full max-w-2xl bg-[#0a0a0a] border border-[#D4AF37]/30 rounded-[2rem] p-6 sm:p-12 shadow-[0_0_100px_rgba(212,175,55,0.15)] overflow-y-auto max-h-[90vh]"
              >
                {/* Decorative gold glow */}
                <div className="absolute top-0 right-0 w-64 h-64 bg-[#D4AF37]/10 blur-[100px] -mr-32 -mt-32 rounded-full pointer-events-none" />
                <div className="absolute bottom-0 left-0 w-64 h-64 bg-[#D4AF37]/5 blur-[100px] -ml-32 -mb-32 rounded-full pointer-events-none" />
  
                <div className="relative z-10">
                  <div className="flex items-center justify-between mb-10">
                    <div className="flex items-center gap-3 text-[#D4AF37]">
                      <Settings className="w-6 h-6" />
                      <h3 className="text-lg font-black uppercase tracking-[0.3em]">{t.settings}</h3>
                    </div>
                    <button 
                      onClick={() => setShowSettings(false)}
                      className="text-white/30 hover:text-white transition-colors"
                    >
                      <EyeOff className="w-6 h-6" />
                    </button>
                  </div>
  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* Domain Input */}
                    <div className="space-y-3">
                      <label className="block text-[10px] uppercase text-[#D4AF37]/60 font-bold tracking-[0.2em]">{t.domain}</label>
                      <input 
                        type="text" 
                        value={domain}
                        onChange={(e) => setDomain(e.target.value)}
                        className="w-full bg-black border border-[#D4AF37]/20 rounded-xl px-4 py-4 text-sm focus:outline-none focus:border-[#D4AF37]/60 transition-all text-white"
                        placeholder="e.g. Fragrance Analysis"
                      />
                    </div>
  
                    {/* Auto-Generate Toggle */}
                    <div className="space-y-3">
                      <label className="block text-[10px] uppercase text-[#D4AF37]/60 font-bold tracking-[0.2em]">{t.autoGen}</label>
                      <div className="flex items-center gap-4">
                        <button 
                          onClick={() => setAutoGenerate(!autoGenerate)}
                          className={`relative w-14 h-7 rounded-full transition-all duration-300 ${autoGenerate ? 'bg-[#D4AF37] shadow-[0_0_20px_rgba(212,175,55,0.5)]' : 'bg-white/10'}`}
                        >
                          <motion.div 
                            animate={{ x: autoGenerate ? 30 : 4 }}
                            className="absolute top-1 w-5 h-5 bg-white rounded-full shadow-lg"
                          />
                        </button>
                        <span className={`text-xs font-bold uppercase tracking-widest ${autoGenerate ? 'text-[#D4AF37]' : 'text-white/30'}`}>
                          {autoGenerate ? 'Enabled' : 'Disabled'}
                        </span>
                      </div>
                    </div>
  
                    {/* Desired Outputs */}
                    <div className="md:col-span-2 space-y-4 pt-6 border-t border-[#D4AF37]/10">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {[1, 2, 3].map((num) => {
                          const val = num === 1 ? output1Label : num === 2 ? output2Label : output3Label;
                          const setVal = num === 1 ? setOutput1Label : num === 2 ? setOutput2Label : setOutput3Label;
                          const autoVal = num === 1 ? `${domain} Analysis` : num === 2 ? `${domain} Reality Check` : `${domain} Verdict`;
                          
                          return (
                            <div key={num} className="space-y-2">
                              <label className="block text-[9px] uppercase text-white/30 font-bold tracking-widest">
                                {t.desiredOutput} {num}
                              </label>
                              <motion.input 
                                animate={{ 
                                  opacity: autoGenerate ? 0.6 : 1,
                                  backgroundColor: autoGenerate ? "rgba(212,175,55,0.05)" : "rgba(0,0,0,0.5)"
                                }}
                                type="text" 
                                disabled={autoGenerate}
                                value={autoGenerate ? autoVal : val}
                                onChange={(e) => setVal(e.target.value)}
                                className={`w-full border border-[#D4AF37]/10 rounded-xl px-4 py-4 text-xs focus:outline-none transition-all ${autoGenerate ? 'cursor-not-allowed text-[#D4AF37]/70' : 'focus:border-[#D4AF37]/50 text-white'}`}
                                placeholder={t.placeholder}
                              />
                            </div>
                          );
                        })}
                      </div>
                    </div>
  
                    {/* Identity Layer (Auth0 Token Vault) */}
                    <div className="md:col-span-2 pt-8 border-t border-[#D4AF37]/10">
                      <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center gap-2 text-[#D4AF37]">
                          <Lock className="w-4 h-4" />
                          <h3 className="text-[10px] font-bold uppercase tracking-widest">Auth0 Identity Layer</h3>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className={`w-2 h-2 rounded-full ${isAuthenticated ? 'bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.5)]' : 'bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.5)]'}`} />
                          <span className="text-[9px] uppercase font-bold text-white/40 tracking-widest">
                            {isAuthenticated ? 'Identity Verified' : 'Identity Unlinked'}
                          </span>
                        </div>
                      </div>

                      <div className="bg-black/40 border border-[#D4AF37]/10 rounded-2xl p-6 flex flex-col md:flex-row items-center justify-between gap-6">
                        <div className="flex flex-col gap-1">
                          <span className="text-xs font-bold text-white/90">Meezan Intermediary Agent</span>
                          <p className="text-[10px] text-white/40 max-w-md leading-relaxed">
                            Securely communicates with external APIs via Auth0 Token Vault. Tokens are never stored locally.
                          </p>
                        </div>
                        
                        {isAuthenticated ? (
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={handleLogout}
                            className="px-6 py-3 bg-red-500/10 border border-red-500/30 text-red-400 text-[10px] font-bold uppercase tracking-widest rounded-xl hover:bg-red-500/20 transition-all"
                          >
                            Unlink Identity
                          </motion.button>
                        ) : (
                          <motion.button
                            whileHover={{ scale: 1.05, boxShadow: "0 0 20px rgba(212,175,55,0.3)" }}
                            whileTap={{ scale: 0.95 }}
                            onClick={handleLogin}
                            className="px-8 py-3 bg-[#D4AF37] text-black text-[10px] font-black uppercase tracking-widest rounded-xl transition-all"
                          >
                            Connect via Auth0
                          </motion.button>
                        )}
                      </div>
                    </div>

                    {/* Infrastructure (Old Settings) */}
                    <div className="md:col-span-2 pt-8 border-t border-[#D4AF37]/10">
                      <div className="flex items-center gap-2 mb-4 text-[#D4AF37]/40">
                        <Server className="w-4 h-4" />
                        <h3 className="text-[10px] font-bold uppercase tracking-widest">{t.infra}</h3>
                      </div>
                      <div className="flex gap-3">
                        <div className="flex-1 bg-black/40 border border-[#D4AF37]/10 rounded-xl px-4 py-4 text-xs font-mono text-white/40">
                          http://localhost:11434 (Hardcoded)
                        </div>
                        <motion.button
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={handleTestConnection}
                          disabled={connectionStatus === 'testing'}
                          className={`px-6 py-4 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all ${
                            connectionStatus === 'success' ? 'bg-green-600 text-white shadow-[0_0_20px_rgba(22,163,74,0.4)]' :
                            connectionStatus === 'failed' ? 'bg-red-600 text-white shadow-[0_0_20px_rgba(220,38,38,0.4)]' :
                            'bg-[#D4AF37]/10 text-[#D4AF37] border border-[#D4AF37]/20 hover:bg-[#D4AF37]/20'
                          }`}
                        >
                          {connectionStatus === 'testing' ? t.testing : 
                           connectionStatus === 'success' ? t.connected :
                           connectionStatus === 'failed' ? t.failed : t.test}
                        </motion.button>
                      </div>
                    </div>

                    {/* Apply Button */}
                    <div className="md:col-span-2 pt-8">
                      <motion.button
                        whileHover={{ scale: 1.02, boxShadow: "0 0 30px rgba(212,175,55,0.3)" }}
                        whileTap={{ scale: 0.98 }}
                        onClick={handleApplySettings}
                        className="w-full py-5 bg-[#D4AF37] text-black font-black uppercase tracking-[0.3em] text-xs rounded-2xl shadow-xl transition-all"
                      >
                        {t.apply}
                      </motion.button>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Input Section */}
        <section className="mb-12">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-[#0a0a0a]/90 backdrop-blur-2xl border border-[#D4AF37]/20 rounded-[2rem] sm:rounded-[2.5rem] p-6 sm:p-10 shadow-[0_40px_100px_rgba(0,0,0,0.6)] relative overflow-hidden group"
          >
            {/* Animated border glow */}
            <div className="absolute inset-0 border-[1px] border-[#D4AF37]/10 rounded-[2rem] sm:rounded-[2.5rem] group-hover:border-[#D4AF37]/30 transition-all duration-700 pointer-events-none" />
            <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-[#D4AF37] to-transparent opacity-40 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
            
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 mb-10">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-[#D4AF37]/10 rounded-2xl border border-[#D4AF37]/20 shadow-[0_0_20px_rgba(212,175,55,0.1)]">
                  <Search className="w-6 h-6 text-[#D4AF37]" />
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] uppercase text-[#D4AF37] font-black tracking-[0.4em] mb-1">{appliedDomain}</span>
                  <h2 className="text-xl sm:text-2xl font-black tracking-tight uppercase text-white/90">{t.intake}</h2>
                </div>
              </div>
              
              {/* Blind Mode Toggle */}
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  const nextMode = blindMode === 'strict' ? 'off' : 'strict';
                  setBlindMode(nextMode);
                }}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-full border transition-all ${
                  blindMode === 'strict' 
                    ? 'bg-red-500/10 border-red-500/30 text-red-400 shadow-[0_0_15px_rgba(239,68,68,0.1)]' 
                    : 'bg-green-500/10 border-green-500/30 text-green-400 shadow-[0_0_15px_rgba(34,197,94,0.1)]'
                }`}
              >
                {blindMode === 'off' ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                <span className="text-[10px] font-bold uppercase tracking-[0.2em]">
                  {t.blindMode}: {blindMode === 'strict' ? t.strict : t.off}
                </span>
              </motion.button>
            </div>
            
            <textarea
              value={caseInput}
              onChange={(e) => setCaseInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  if (!isProcessing && caseInput.trim()) {
                    handleProcess();
                  }
                }
              }}
              placeholder={t.placeholder}
              className="w-full h-48 sm:h-64 bg-black/60 border border-[#D4AF37]/10 rounded-2xl sm:rounded-3xl p-6 sm:p-8 text-white placeholder-white/10 focus:outline-none focus:border-[#D4AF37]/40 transition-all resize-none mb-6 font-mono text-sm sm:text-base leading-relaxed shadow-inner"
            />

            {externalSource !== 'none' && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-10 flex flex-col gap-3"
              >
                <div className="flex items-center gap-2 text-[#D4AF37]/60">
                  <Unlock className="w-3 h-3" />
                  <span className="text-[10px] uppercase font-bold tracking-[0.2em]">Secure Resource Identifier (Token Vault Proxy)</span>
                </div>
                <input 
                  type="text"
                  value={externalResource}
                  onChange={(e) => setExternalResource(e.target.value)}
                  placeholder={`Enter ${externalSource} resource ID or URL...`}
                  className="w-full bg-black/40 border border-[#D4AF37]/20 rounded-xl px-6 py-4 text-sm text-white focus:outline-none focus:border-[#D4AF37]/60 transition-all"
                />
                {!isAuthenticated && (
                  <p className="text-[10px] text-red-400/80 italic">
                    * Identity verification required to fetch external data.
                  </p>
                )}
              </motion.div>
            )}

            <div className="flex justify-end">
              <motion.button
                whileHover={{ scale: 1.02, boxShadow: "0 0 40px rgba(212,175,55,0.5)" }}
                whileTap={{ scale: 0.98 }}
                onClick={handleProcess}
                disabled={isProcessing || !caseInput.trim()}
                className="group relative px-12 py-6 bg-[#D4AF37] text-black font-black uppercase tracking-[0.3em] text-[11px] rounded-[1.5rem] overflow-hidden transition-all disabled:opacity-50 shadow-[0_10px_30px_rgba(212,175,55,0.2)]"
              >
                <span className="relative z-10 flex items-center gap-4">
                  {isProcessing ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      {t.distilling}
                    </>
                  ) : (
                    <>
                      {t.initiate}
                      <ChevronRight className={`w-5 h-5 group-hover:translate-x-2 transition-transform ${language === 'AR' ? 'rotate-180' : ''}`} />
                    </>
                  )}
                </span>
                <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/40 to-white/0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-in-out pointer-events-none" />
              </motion.button>
            </div>
          </motion.div>
        </section>

        {/* Status / Error */}
        <AnimatePresence>
          {error && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-8 bg-red-900/20 border border-red-500/50 rounded-xl p-4 flex items-center gap-3 text-red-200"
            >
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              <p className="text-sm">{error}</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Results Section */}
        <div ref={resultsRef}>
          <AnimatePresence>
            {result && (
              <motion.div 
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-8"
              >
                {/* Output 1 */}
                <motion.div 
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  className="group bg-[#0a0a0a] border-l-[6px] border-[#D4AF37] p-6 sm:p-10 rounded-r-[2rem] sm:rounded-r-[2.5rem] shadow-[0_20px_60px_rgba(0,0,0,0.5)] hover:bg-[#D4AF37]/5 transition-all duration-700 border-t border-b border-r border-white/5"
                >
                  <div className="flex items-center gap-4 mb-8">
                    <div className="p-3 bg-[#D4AF37]/10 rounded-xl">
                      <BrainCircuit className="w-6 h-6 sm:w-7 sm:h-7 text-[#D4AF37]" />
                    </div>
                    <h3 className="text-lg sm:text-2xl font-black tracking-tight uppercase text-white/90">
                      {autoGenerate ? `Output 1: ${appliedDomain} Analysis` : appliedOutputs.out1}
                    </h3>
                  </div>
                  <div className="prose prose-invert max-w-none text-white/70 leading-relaxed text-base sm:text-lg font-medium">
                    {result.majorityConsensus.split('\n').map((line, i) => (
                      <p key={i} className="mb-6">{line}</p>
                    ))}
                  </div>
                </motion.div>

                {/* Output 2 */}
                <motion.div 
                  initial={{ opacity: 0, x: 20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  className="group bg-[#0a0a0a] border-l-[6px] border-[#F9E2AF] p-6 sm:p-10 rounded-r-[2rem] sm:rounded-r-[2.5rem] shadow-[0_20px_60px_rgba(0,0,0,0.5)] hover:bg-[#F9E2AF]/5 transition-all duration-700 border-t border-b border-r border-white/5"
                >
                  <div className="flex items-center gap-4 mb-8">
                    <div className="p-3 bg-[#F9E2AF]/10 rounded-xl">
                      <Fingerprint className="w-6 h-6 sm:w-7 sm:h-7 text-[#F9E2AF]" />
                    </div>
                    <h3 className="text-lg sm:text-2xl font-black tracking-tight uppercase text-white/90">
                      {autoGenerate ? `Output 2: ${appliedDomain} Reality Check` : appliedOutputs.out2}
                    </h3>
                  </div>
                  <div className="prose prose-invert max-w-none text-white/60 leading-relaxed font-mono text-xs sm:text-sm tracking-tight">
                    {result.strictInvestigation.split('\n').map((line, i) => (
                      <p key={i} className="mb-4 bg-white/5 p-4 rounded-xl border border-white/5">{line}</p>
                    ))}
                  </div>
                </motion.div>

                {/* Output 3 */}
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  className="group relative bg-[#0a0a0a] border border-white/10 p-8 sm:p-10 rounded-[2rem] sm:rounded-3xl shadow-[0_30px_60px_rgba(0,0,0,0.5)] overflow-hidden"
                >
                  {/* Decorative glow */}
                  <div className="absolute -top-24 -right-24 w-64 h-64 bg-[#D4AF37]/10 blur-[100px] rounded-full pointer-events-none" />
                  <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-[#D4AF37]/5 blur-[100px] rounded-full pointer-events-none" />
                  
                  <div className="flex items-center gap-4 mb-8">
                    <div className="p-3 bg-[#D4AF37]/10 rounded-xl">
                      <Gavel className="w-6 h-6 sm:w-8 sm:h-8 text-[#D4AF37]" />
                    </div>
                    <h3 className="text-xl sm:text-2xl font-black tracking-tighter uppercase text-white">
                      {autoGenerate ? `Output 3: ${appliedDomain} Verdict` : appliedOutputs.out3}
                    </h3>
                  </div>
                  
                  <div className="relative z-10 prose prose-invert max-w-none text-white leading-relaxed text-base sm:text-lg italic">
                    {result.rationalSynthesis.split('\n').map((line, i) => (
                      <p key={i} className="mb-6">{line}</p>
                    ))}
                  </div>

                  <div className="mt-8 pt-8 border-t border-white/5 flex flex-col sm:flex-row justify-between items-center gap-4 text-[9px] sm:text-[10px] tracking-[0.4em] uppercase text-white/20">
                    <span className="text-[#D4AF37]/50">{t.verified}</span>
                    <span className="text-[#D4AF37]/30">{t.authority}</span>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Footer Info */}
      <footer className="relative z-10 py-16 sm:py-24 px-6 border-t border-[#D4AF37]/10 text-center bg-gradient-to-b from-transparent to-black/40 overflow-hidden">
        {/* Saudi Made Logo in Left Corner - Responsive */}
        <div className="absolute bottom-4 left-4 sm:bottom-10 sm:left-10 flex items-center gap-2 sm:gap-3 opacity-40 hover:opacity-100 transition-opacity">
          <img 
            src="https://saudimade.sa/assets/images/logo-en.png" 
            alt="Saudi Made" 
            className="w-7 h-7 sm:w-12 sm:h-12 object-contain brightness-110"
            onError={(e) => {
              (e.target as HTMLImageElement).src = "https://upload.wikimedia.org/wikipedia/commons/thumb/0/0d/Saudi_Made_Logo.svg/200px-Saudi_Made_Logo.svg.png";
            }}
            referrerPolicy="no-referrer"
          />
          <div className="flex flex-col text-left">
            <span className="text-[6px] sm:text-[9px] uppercase text-[#D4AF37] font-black tracking-[0.2em]">Saudi Made</span>
            <span className="text-[5px] sm:text-[8px] uppercase text-white/40 font-bold tracking-[0.1em]">صناعة سعودية</span>
          </div>
        </div>

        <div className="flex justify-center gap-6 sm:gap-12 mb-10">
          <Cpu className="w-5 h-5 sm:w-6 sm:h-6 text-[#D4AF37] opacity-40 hover:opacity-100 transition-opacity" />
          <Database className="w-5 h-5 sm:w-6 sm:h-6 text-[#D4AF37] opacity-40 hover:opacity-100 transition-opacity" />
          <Scale className="w-5 h-5 sm:w-6 sm:h-6 text-[#D4AF37] opacity-40 hover:opacity-100 transition-opacity" />
          <Award className="w-5 h-5 sm:w-6 sm:h-6 text-[#D4AF37] opacity-40 hover:opacity-100 transition-opacity" />
          <Globe className="w-5 h-5 sm:w-6 sm:h-6 text-[#D4AF37] opacity-40 hover:opacity-100 transition-opacity" />
        </div>
        <div className="flex flex-col items-center gap-4">
          <p className="text-[9px] sm:text-[11px] tracking-[0.4em] sm:tracking-[0.6em] uppercase text-[#D4AF37]/40 font-black">
            {t.footer}
          </p>
        </div>
      </footer>
    </div>
  );
};

export default MeezanApp;
