import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Mail, Lock, User, ShieldAlert, ShieldCheck, Check, 
  ArrowRight, Eye, EyeOff, Sparkles, LogIn, UserPlus, Info,
  Building, ChevronDown, Plus
} from 'lucide-react';
import { isFirebaseAvailable, auth, googleProvider, signInWithPopup } from '../firebase';

interface LoginProps {
  onLogin: (user: any, role: 'admin' | 'user') => void;
  initialUsers: any[];
}

export default function Login({ onLogin, initialUsers }: LoginProps) {
  // Tabs: 'login' | 'signup'
  const [activeTab, setActiveTab] = useState<'login' | 'signup'>('login');
  // Role: 'user' | 'admin'
  const [selectedRole, setSelectedRole] = useState<'user' | 'admin'>('user');
  const [selectedCompany, setSelectedCompany] = useState<string>('Tata Consultancy Services');
  const [companies, setCompanies] = useState<string[]>([
    'Tata Consultancy Services',
    'Infosys',
    'Wipro',
    'HCL Technologies',
    'Tech Mahindra',
    'WATConsult',
    'Schbang',
    'Social Beat',
    'Techmagnate',
    'AdLift',
    'Deloitte India',
    'PwC India',
    'Ernst & Young India',
    'KPMG India',
    'Grant Thornton Bharat',
    'BDO India',
    'HDFC Bank',
    'State Bank of India',
    'ICICI Bank',
    'Axis Bank',
    'Kotak Mahindra Bank',
    'Punjab National Bank',
    'Bank of Baroda',
    'IndusInd Bank',
    'IDFC FIRST BANK'
  ]);
  const [customCompany, setCustomCompany] = useState<string>('');
  const [loginStep, setLoginStep] = useState<'company' | 'auth'>('company');
  
  // Input fields
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [agreeTerms, setAgreeTerms] = useState(true);
  const [adminSecret, setAdminSecret] = useState(''); // Extra field for admins
  
  // UI states
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Load any custom accounts from localStorage or fall back to pre-defined accounts
  const getPersistedAccounts = () => {
    try {
      const stored = localStorage.getItem('agentos_accounts');
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {
      console.error(e);
    }
    return [];
  };

  const savePersistedAccount = (newAcc: any) => {
    try {
      const current = getPersistedAccounts();
      localStorage.setItem('agentos_accounts', JSON.stringify([...current, newAcc]));
    } catch (e) {
      console.error(e);
    }
  };

  // Quick Login using predefined profiles or simulated registration
  const handleQuickLogin = (profile: any, role: 'admin' | 'user') => {
    setIsLoading(true);
    setTimeout(() => {
      onLogin({
        uid: profile.id || `demo-${Date.now()}`,
        email: profile.email,
        displayName: profile.name,
        role: role,
        company: selectedCompany
      }, role);
      setIsLoading(false);
    }, 600);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    // If Admin Console selected, login purely with Security PIN
    if (selectedRole === 'admin') {
      if (!adminSecret) {
        setError("Please enter the Admin Security PIN.");
        return;
      }
      if (adminSecret !== 'admin123') {
        setError("Invalid Admin Security PIN. Please enter 'admin123' to proceed.");
        return;
      }

      setIsLoading(true);
      setTimeout(() => {
        setSuccess("Admin authorized. Redirecting to terminal...");
        setTimeout(() => {
          onLogin({
            uid: `admin-${selectedCompany.toLowerCase().replace(/[^a-z0-9]/g, '')}`,
            email: `admin@${selectedCompany.toLowerCase().replace(/[^a-z0-9]/g, '') || 'company'}.com`,
            displayName: `${selectedCompany} Admin`,
            role: 'admin',
            company: selectedCompany
          }, 'admin');
          setIsLoading(false);
        }, 800);
      }, 1000);
      return;
    }

    // Form validations for normal users
    if (!email) {
      setError("Please enter your email address.");
      return;
    }
    if (!password) {
      setError("Please enter your password.");
      return;
    }

    if (activeTab === 'signup') {
      if (!username) {
        setError("Please enter a username.");
        return;
      }
      if (password !== confirmPassword) {
        setError("Passwords do not match.");
        return;
      }
      if (!agreeTerms) {
        setError("You must agree to the Terms & Conditions.");
        return;
      }
    }

    setIsLoading(true);

    // Simulate network authentication delay
    setTimeout(() => {
      if (activeTab === 'signup') {
        // Create new account
        const newUser = {
          email,
          username,
          password,
          role: selectedRole,
          displayName: username
        };
        
        savePersistedAccount(newUser);
        setSuccess("Account created successfully!");
        
        setTimeout(() => {
          onLogin({
            uid: `usr-${Date.now()}`,
            email: email,
            displayName: username,
            role: selectedRole,
            company: selectedCompany
          }, selectedRole);
          setIsLoading(false);
        }, 800);

      } else {
        // Login Flow
        // Check pre-defined and custom accounts
        const customAccounts = getPersistedAccounts();
        const customMatch = customAccounts.find((a: any) => a.email.toLowerCase() === email.toLowerCase() && a.password === password);
        const demoMatch = initialUsers.find((u: any) => u.email.toLowerCase() === email.toLowerCase());

        if (customMatch) {
          // Found custom account
          if (customMatch.role !== selectedRole) {
            setError(`Account exists but not as an ${selectedRole.toUpperCase()}. Select correct role.`);
            setIsLoading(false);
            return;
          }
          setSuccess("Logging you in...");
          setTimeout(() => {
            onLogin({
              uid: `usr-custom`,
              email: customMatch.email,
              displayName: customMatch.username,
              role: selectedRole,
              company: selectedCompany
            }, selectedRole);
            setIsLoading(false);
          }, 800);
        } else if (demoMatch) {
          // Logging in with a demo account (any password accepted for ease of testing)
          setSuccess(`Access granted. Welcome back, ${demoMatch.name}!`);
          setTimeout(() => {
            onLogin({
              uid: demoMatch.id,
              email: demoMatch.email,
              displayName: demoMatch.name,
              role: selectedRole,
              company: selectedCompany
            }, selectedRole);
            setIsLoading(false);
          }, 800);
        } else {
          // Create instant dynamic demo login if it doesn't match to make it frictionless
          setSuccess("Demo login authorized. Welcome back!");
          setTimeout(() => {
            onLogin({
              uid: `usr-demo-${Date.now()}`,
              email: email,
              displayName: email.split('@')[0],
              role: selectedRole,
              company: selectedCompany
            }, selectedRole);
            setIsLoading(false);
          }, 800);
        }
      }
    }, 1000);
  };

  // Google Single Sign-On Support
  const handleGoogleSignIn = async () => {
    if (!isFirebaseAvailable) {
      // Offline Simulation of Google Login
      setIsLoading(true);
      setTimeout(() => {
        onLogin({
          uid: 'google-mock-123',
          email: 'thepruthvik67@gmail.com',
          displayName: 'Pruthvik (Google Auth)',
          role: selectedRole,
          company: selectedCompany
        }, selectedRole);
        setIsLoading(false);
      }, 800);
      return;
    }

    try {
      setIsLoading(true);
      setError(null);
      const result = await signInWithPopup(auth, googleProvider);
      onLogin({
        uid: result.user.uid,
        email: result.user.email,
        displayName: result.user.displayName,
        role: selectedRole,
        company: selectedCompany
      }, selectedRole);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Google Sign-In failed.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div 
      className="min-h-screen w-full flex items-center justify-center p-4 sm:p-6 relative overflow-hidden"
      style={{
        backgroundImage: `linear-gradient(rgba(15, 23, 42, 0.75), rgba(15, 23, 42, 0.85)), url('https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=1920&auto=format&fit=crop')`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      {/* Background ambient lighting effects */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-500/10 rounded-full blur-[120px] pointer-events-none animate-pulse"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-[120px] pointer-events-none animate-pulse delay-700"></div>

      {/* Main glass card wrapper */}
      <div className="relative z-10 max-w-5xl w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        
        {/* Left Side: Brand Concept & Hero (CodingNepal Styled Branding) */}
        <div className="lg:col-span-5 text-white space-y-6 hidden lg:block text-left p-6">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-600 text-white p-3 rounded-2xl shadow-lg shadow-indigo-500/20 flex items-center justify-center">
              <Sparkles className="w-8 h-8" />
            </div>
            <div>
              <h2 className="text-3xl font-extrabold tracking-tight">AgentOS</h2>
              <p className="text-xs text-indigo-300 font-medium">Enterprise AI Workforce Gateway</p>
            </div>
          </div>
          
          <div className="space-y-4 pt-4">
            <h1 className="text-4xl font-bold leading-tight text-white">
              Manage your <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-emerald-400">digital workforce</span> intelligently.
            </h1>
            <p className="text-slate-300 text-sm leading-relaxed">
              Experience the next generation of workspace automation. Real-time Slack routing, ClickUp analytics, and unified Hermes AI controls.
            </p>
          </div>

          <div className="border-t border-white/10 pt-6 space-y-3">
            <div className="flex items-start gap-3">
              <div className="mt-1 p-1 bg-indigo-500/20 text-indigo-400 rounded-lg">
                <Check className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-sm font-semibold text-white">Secure Zero-Trust Authentication</h4>
                <p className="text-xs text-slate-400">Role-specific access controls for employees and admins.</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="mt-1 p-1 bg-emerald-500/20 text-emerald-400 rounded-lg">
                <Check className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-sm font-semibold text-white">Live Hermes AI Sandbox</h4>
                <p className="text-xs text-slate-400">Interact with model routing and prompt engineers immediately.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: CodingNepal Interactive Form */}
        <div className="lg:col-span-7 flex flex-col items-center">
          
          {/* Main Form Container */}
          <div className="w-full max-w-md bg-white/10 backdrop-blur-xl border border-white/15 shadow-2xl rounded-2xl p-6 sm:p-8 relative">
            
            {loginStep === 'company' ? (
              <div className="space-y-6">
                {/* Top Brand Tag with Prompt for Selection */}
                <div className="flex flex-col items-center gap-1.5 justify-center mb-6 text-center border-b border-white/5 pb-4">
                  <div className="flex items-center gap-2 justify-center">
                    <div className="bg-indigo-600 text-white p-1.5 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/35">
                      <Sparkles className="w-5 h-5 text-indigo-200" />
                    </div>
                    <span className="font-extrabold text-xl text-white tracking-tight uppercase">AgentOS Portal</span>
                  </div>
                  <p className="text-xs text-slate-300 font-medium">Select or create your corporate workspace environment</p>
                </div>

                {/* Company / Workspace Selector Dropdown with Custom Add Option */}
                <div className="space-y-4 p-4 bg-black/25 rounded-2xl border border-white/5 text-left">
                  <div>
                    <label className="text-[10px] font-extrabold text-indigo-300 tracking-wider block mb-2 text-center uppercase">SELECT YOUR COMPANY WORKSPACE</label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-indigo-400 pointer-events-none">
                        <Building className="w-4 h-4" />
                      </span>
                      <select
                        value={selectedCompany}
                        onChange={(e) => setSelectedCompany(e.target.value)}
                        className="w-full pl-10 pr-10 py-2.5 bg-black/30 hover:bg-black/40 focus:bg-black/50 border border-white/10 focus:border-indigo-500/80 rounded-xl text-xs font-semibold text-white appearance-none outline-none transition cursor-pointer"
                      >
                        {companies.map((company) => (
                          <option key={company} value={company} className="bg-slate-900 text-white">
                            {company}
                          </option>
                        ))}
                      </select>
                      <span className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 pointer-events-none">
                        <ChevronDown className="w-4 h-4" />
                      </span>
                    </div>
                  </div>

                  {/* Add Custom Company text block & action button */}
                  <div className="space-y-1.5 pt-3 border-t border-white/5">
                    <label className="text-[10px] font-extrabold text-slate-300 tracking-wider uppercase block">Add Custom Company</label>
                    <div className="flex gap-2">
                      <div className="relative flex-grow">
                        <span className="absolute inset-y-0 left-0 pl-2.5 flex items-center text-slate-400 pointer-events-none">
                          <Building className="w-3.5 h-3.5" />
                        </span>
                        <input
                          type="text"
                          placeholder="Add in your company name..."
                          value={customCompany}
                          onChange={(e) => setCustomCompany(e.target.value)}
                          className="w-full pl-8 pr-2.5 py-1.5 bg-black/25 focus:bg-black/40 border border-white/10 focus:border-indigo-500/60 rounded-lg text-xs font-medium text-white placeholder-slate-500 outline-none transition"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const trimmed = customCompany.trim();
                          if (trimmed) {
                            // Avoid duplication
                            if (!companies.includes(trimmed)) {
                              setCompanies(prev => [...prev, trimmed]);
                            }
                            setSelectedCompany(trimmed);
                            setCustomCompany('');
                          }
                        }}
                        className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-extrabold rounded-lg transition shadow flex items-center gap-1 cursor-pointer shrink-0"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add & Select</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Big Next Button */}
                <button
                  type="button"
                  onClick={() => setLoginStep('auth')}
                  className="w-full py-3 px-4 bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 text-white text-xs font-extrabold rounded-xl transition duration-200 shadow-lg shadow-indigo-500/20 active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Proceed to Portal Login</span>
                  <ArrowRight className="w-4 h-4 text-indigo-200" />
                </button>
              </div>
            ) : (
              <div>
                {/* Top Brand Tag with Dynamic Selected Company Name */}
                <div className="flex flex-col items-center gap-1.5 justify-center mb-6 text-center border-b border-white/5 pb-4">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 mb-1 rounded-full bg-indigo-500/20 border border-indigo-500/40 text-[11px] font-extrabold text-indigo-300 uppercase tracking-wider shadow-sm">
                    <Building className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                    <span>{selectedCompany}</span>
                  </div>
                  <div className="flex items-center gap-2 justify-center">
                    <div className={`p-1.5 rounded-xl flex items-center justify-center shadow-lg ${
                      selectedRole === 'admin' ? 'bg-purple-600 shadow-purple-500/35' : 'bg-indigo-600 shadow-indigo-500/35'
                    }`}>
                      <Sparkles className={`w-5 h-5 ${selectedRole === 'admin' ? 'text-purple-200' : 'text-indigo-200'}`} />
                    </div>
                    <span className="font-extrabold text-xl text-white tracking-tight uppercase">
                      {selectedRole === 'admin' ? 'Admin Console' : 'AgentOS Portal'}
                    </span>
                  </div>
                </div>

                {/* Portal Role Selector (Port Type Selection) */}
                <div className="mb-6 text-left bg-black/20 p-3 rounded-2xl border border-white/5">
                  <label className="text-[10px] font-extrabold text-indigo-300 tracking-wider block mb-2 text-center uppercase">PORTAL TYPE</label>
                  <div className="grid grid-cols-2 gap-2 bg-black/30 p-1 rounded-xl border border-white/5">
                    <button
                      type="button"
                      onClick={() => { setSelectedRole('user'); setError(null); setSuccess(null); }}
                      className={`py-2 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1 cursor-pointer ${
                        selectedRole === 'user'
                          ? 'bg-indigo-600 text-white shadow'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      Employee Portal
                    </button>
                    <button
                      type="button"
                      onClick={() => { setSelectedRole('admin'); setError(null); setSuccess(null); }}
                      className={`py-2 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1 cursor-pointer ${
                        selectedRole === 'admin'
                          ? 'bg-purple-600 text-white shadow'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      Admin Console
                    </button>
                  </div>
                </div>

                {/* Notifications Section */}
                <AnimatePresence mode="wait">
                  {error && (
                    <motion.div 
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="bg-rose-500/25 border border-rose-500/40 text-rose-200 p-3 rounded-xl text-xs mb-4 flex items-start gap-2 text-left"
                    >
                      <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                      <span>{error}</span>
                    </motion.div>
                  )}
                  {success && (
                    <motion.div 
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="bg-emerald-500/25 border border-emerald-500/40 text-emerald-200 p-3 rounded-xl text-xs mb-4 flex items-start gap-2 text-left"
                    >
                      <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{success}</span>
                    </motion.div>
                  )}
                </AnimatePresence>

                {selectedRole === 'admin' ? (
                  <div>
                    {/* Admin Token/PIN Form */}
                    <form onSubmit={handleSubmit} className="space-y-4 text-left">
                      <div className="space-y-1">
                        <div className="flex justify-between items-center">
                          <label className="text-[11px] font-bold text-purple-300 uppercase tracking-wider flex items-center gap-1">
                            Admin Security PIN
                          </label>
                          <span className="text-[10px] text-purple-400 font-semibold font-mono">Use 'admin123'</span>
                        </div>
                        <div className="relative">
                          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                            <ShieldCheck className="w-4 h-4 text-purple-400" />
                          </span>
                          <input 
                            type="password"
                            value={adminSecret}
                            onChange={(e) => setAdminSecret(e.target.value)}
                            placeholder="Enter admin security PIN"
                            className="w-full pl-10 pr-4 py-2.5 bg-black/25 hover:bg-black/40 focus:bg-black/50 border border-purple-500/20 focus:border-purple-500/80 rounded-xl text-sm text-white placeholder-slate-500 outline-none transition"
                            required
                          />
                        </div>
                      </div>

                      {/* Submit Button */}
                      <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full py-3 px-4 rounded-xl font-bold text-sm text-white shadow-lg transition duration-200 flex items-center justify-center gap-2 cursor-pointer bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 active:scale-[0.98]"
                      >
                        {isLoading ? (
                          <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                        ) : (
                          <>
                            <LogIn className="w-4 h-4" />
                            <span>Sign In as Admin</span>
                          </>
                        )}
                      </button>
                    </form>
                  </div>
                ) : (
                  <div>
                    {/* Input Form Fields */}
                    <form onSubmit={handleSubmit} className="space-y-4 text-left">
                      
                      {/* Email Input */}
                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-slate-300 uppercase tracking-wider">Email Address</label>
                        <div className="relative">
                          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                            <Mail className="w-4 h-4" />
                          </span>
                          <input 
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="Enter email address"
                            className="w-full pl-10 pr-4 py-2.5 bg-black/25 hover:bg-black/40 focus:bg-black/50 border border-white/10 focus:border-indigo-500/80 rounded-xl text-sm text-white placeholder-slate-500 outline-none transition"
                            required
                          />
                        </div>
                      </div>

                      {/* Password Input */}
                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-slate-300 uppercase tracking-wider">Password</label>
                        <div className="relative">
                          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                            <Lock className="w-4 h-4" />
                          </span>
                          <input 
                            type={showPassword ? "text" : "password"}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Enter password"
                            className="w-full pl-10 pr-10 py-2.5 bg-black/25 hover:bg-black/40 focus:bg-black/50 border border-white/10 focus:border-indigo-500/80 rounded-xl text-sm text-white placeholder-slate-500 outline-none transition"
                            required
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-white cursor-pointer"
                          >
                            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>

                      {/* Remember Me / Forget password - Login only */}
                      <div className="flex items-center justify-between text-xs pt-1">
                        <label className="flex items-center gap-2 text-slate-300 font-medium cursor-pointer select-none">
                          <input 
                            type="checkbox"
                            checked={rememberMe}
                            onChange={(e) => setRememberMe(e.target.checked)}
                            className="rounded border-white/20 bg-black/20 text-indigo-600 focus:ring-indigo-500 focus:ring-offset-black"
                          />
                          Remember me
                        </label>
                        <button 
                          type="button"
                          onClick={() => alert("Password reset link has been dispatched to simulated system administration queue.")}
                          className="text-indigo-400 hover:text-indigo-300 font-semibold transition"
                        >
                          Forgot password?
                        </button>
                      </div>

                      {/* Submit Button */}
                      <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full py-3 px-4 rounded-xl font-bold text-sm text-white shadow-lg transition duration-200 flex items-center justify-center gap-2 cursor-pointer bg-indigo-600 hover:bg-indigo-500 active:scale-[0.98]"
                      >
                        {isLoading ? (
                          <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                        ) : (
                          <>
                            <LogIn className="w-4 h-4" />
                            <span>Login Account</span>
                          </>
                        )}
                      </button>

                      {/* Divider */}
                      <div className="relative my-6 flex items-center justify-center">
                        <div className="border-t border-white/10 w-full"></div>
                        <span className="absolute bg-slate-900/40 backdrop-blur-md px-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                          OR CONTINUE WITH
                        </span>
                      </div>

                      {/* Google Sign-In button */}
                      <button
                        type="button"
                        onClick={handleGoogleSignIn}
                        className="w-full py-2.5 px-4 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 rounded-xl text-xs font-semibold text-white transition flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                          <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                          <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l3.66-2.85z" fill="#FBBC05" />
                          <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.85c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" stroke="none" />
                        </svg>
                        <span>Sign in with Google Account</span>
                      </button>

                    </form>
                  </div>
                )}

                {/* Back to Workspace Selection Button */}
                <div className="mt-6 pt-4 border-t border-white/5 text-center">
                  <button
                    type="button"
                    onClick={() => { setLoginStep('company'); setError(null); setSuccess(null); }}
                    className="text-xs font-semibold text-slate-400 hover:text-white transition flex items-center justify-center gap-1.5 mx-auto cursor-pointer"
                  >
                    <Building className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>← Back to Company Workspace Selection</span>
                  </button>
                </div>
              </div>
            )}

          </div>
          
        </div>

      </div>
    </div>
  );
}
