"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useIePilot } from "@/context/IePilotContext";

export default function SplashPage() {
  const router = useRouter();
  const { 
    currentUser, 
    signInWithGoogle, 
    signInWithEmail, 
    createAccountWithEmail, 
    isLoading, 
    authError 
  } = useIePilot();

  // Mode state: 'signin' | 'signup'
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  
  // Mobile navigation state: false shows splash screen, true shows auth forms
  const [showMobileAuth, setShowMobileAuth] = useState(false);

  // Form fields state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fullName, setFullName] = useState("");

  // Validation & status state
  const [localError, setLocalError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Redirect to dashboard if already authenticated
  useEffect(() => {
    if (currentUser) {
      router.push("/dashboard");
    }
  }, [currentUser, router]);

  const validateForm = () => {
    setLocalError(null);

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setLocalError("Please enter a valid email address.");
      return false;
    }

    // Password validation
    if (password.length < 6) {
      setLocalError("Password must be at least 6 characters.");
      return false;
    }

    if (mode === "signup") {
      // Name validation
      if (!fullName.trim()) {
        setLocalError("Please enter your name.");
        return false;
      }

      // Password match validation
      if (password !== confirmPassword) {
        setLocalError("Passwords do not match.");
        return false;
      }
    }

    return true;
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);
    setLocalError(null);
    try {
      if (mode === "signin") {
        await signInWithEmail(email, password);
      } else {
        await createAccountWithEmail(email, password, fullName);
      }
    } catch (err: any) {
      console.error("Auth action failed:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setLocalError(null);
    try {
      await signInWithGoogle();
    } catch (err) {
      console.error("Google sign-in failed:", err);
    }
  };

  const toggleMode = () => {
    setMode(mode === "signin" ? "signup" : "signin");
    setLocalError(null);
    setPassword("");
    setConfirmPassword("");
  };

  const activeError = localError || authError;
  const isPending = isLoading || isSubmitting;

  return (
    <div className="relative min-h-screen bg-background text-on-background flex flex-col md:flex-row font-body-md overflow-hidden antialiased">
      
      {/* 1. LEFT PANEL: Visuals & Quote (Desktop only, ≥768px) */}
      <section className="hidden md:flex md:w-[50%] lg:w-[55%] flex-col items-center justify-center p-lg relative bg-surface-container-lowest border-r border-outline-variant/10 overflow-hidden animate-slide-in-left">
        {/* Concentric rings pattern background */}
        <div className="absolute top-[10%] left-[5%] w-[400px] h-[400px] rounded-full border border-primary/5 pointer-events-none"></div>
        <div className="absolute bottom-[5%] right-[5%] w-[500px] h-[500px] rounded-full border border-primary/5 pointer-events-none"></div>

        {/* Ambient Blur Layer behind elements */}
        <div className="absolute top-[30%] left-[20%] w-[350px] h-[350px] bg-primary-container blur-[120px] opacity-15 rounded-full pointer-events-none"></div>
        <div className="absolute bottom-[20%] right-[10%] w-[400px] h-[400px] bg-secondary-container blur-[130px] opacity-15 rounded-full pointer-events-none"></div>

        <div className="w-full max-w-[500px] flex flex-col items-center gap-lg relative z-10">
          {/* Hero Image */}
          <div className="w-full aspect-[4/3] relative rounded-3xl overflow-hidden shadow-[0px_16px_48px_rgba(109,94,249,0.12)] border border-white/20 transition-all hover:scale-[1.01] hover:shadow-[0px_20px_56px_rgba(109,94,249,0.18)] duration-300">
            <img
              className="w-full h-full object-cover"
              alt="Empathetic Special Education teacher working with engaged young students with AI charts and helper spark"
              src="/hero-illustration.png"
            />
          </div>

          {/* Quote Card */}
          <div className="w-full bg-white/75 backdrop-blur-md border border-white/40 rounded-[32px] p-6 lg:p-8 shadow-[0px_32px_64px_-12px_rgba(109,94,249,0.12)] relative text-left overflow-hidden flex flex-col gap-4">
            {/* Quote Icon */}
            <div className="w-12 h-12 rounded-full bg-[#EBE9FE] flex items-center justify-center shadow-[inset_0px_2px_4px_rgba(255,255,255,0.8),_0px_8px_16px_rgba(109,94,249,0.1)] flex-shrink-0">
              <span className="material-symbols-outlined text-primary text-[28px] font-bold" style={{ fontVariationSettings: "'FILL' 1" }}>
                format_quote
              </span>
            </div>

            {/* Typography */}
            <div className="flex flex-col gap-2 relative z-10">
              <h2 className="text-[28px] lg:text-[34px] font-bold text-[#0A0737] tracking-tight leading-[1.15] font-display">
                Empower<br />Every Student
              </h2>
              <p className="text-[16px] lg:text-[18px] text-[#474555] font-medium leading-normal">
                <span className="text-primary font-bold">AI-assisted</span> special education, simplified.
              </p>
            </div>

            {/* Bottom Capsule Badge */}
            <div className="inline-flex items-center gap-2 bg-[#F1EEFF] px-4 py-2 rounded-full w-fit relative z-10">
              <span className="material-symbols-outlined text-primary text-[16px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                auto_awesome
              </span>
              <span className="text-[11px] font-bold text-primary/80 tracking-wide font-body-md uppercase">
                Built for educators. Designed for impact.
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. RIGHT PANEL: Auth / Mobile Splash Panel */}
      <main className="w-full md:w-[50%] lg:w-[45%] min-h-screen flex flex-col justify-between px-margin-mobile md:px-margin-desktop py-lg relative z-10 bg-background overflow-y-auto animate-slide-in-right">
        
        {/* Logo Header */}
        <header className="w-full flex justify-between items-center pt-md md:pt-xs">
          <div className="flex items-center gap-xs">
            <span className="material-symbols-outlined text-primary text-4xl" style={{ fontVariationSettings: "'FILL' 1" }}>
              temp_preferences_custom
            </span>
            <span className="font-display text-display text-primary tracking-tight font-bold">IEPilot</span>
          </div>
          {/* Back button on mobile when in auth view */}
          {showMobileAuth && (
            <button
              onClick={() => setShowMobileAuth(false)}
              className="md:hidden text-primary font-bold text-sm flex items-center gap-1 hover:underline cursor-pointer bg-transparent border-none"
            >
              <span className="material-symbols-outlined text-[18px]">arrow_back</span>
              Back
            </button>
          )}
        </header>

        {/* MOBILE SPLASH VIEW (Only visible on mobile when showMobileAuth is false) */}
        {!showMobileAuth && (
          <div className="flex-grow flex flex-col justify-center items-center max-w-[420px] w-full mx-auto my-lg gap-md md:hidden">
            {/* Hero Image */}
            <div className="w-full aspect-[4/3] relative rounded-3xl overflow-hidden shadow-[0px_12px_32px_rgba(109,94,249,0.15)] border border-white/20">
              <img
                className="w-full h-full object-cover"
                alt="Empathetic Special Education teacher working with engaged young students with AI charts and helper spark"
                src="/hero-illustration.png"
              />
            </div>

            {/* Quote Card */}
            <div className="w-full bg-white/75 backdrop-blur-md border border-white/40 rounded-[32px] p-6 shadow-[0px_32px_64px_-12px_rgba(109,94,249,0.12)] relative text-left overflow-hidden flex flex-col gap-4">
              <div className="w-12 h-12 rounded-full bg-[#EBE9FE] flex items-center justify-center shadow-[inset_0px_2px_4px_rgba(255,255,255,0.8),_0px_8px_16px_rgba(109,94,249,0.1)]">
                <span className="material-symbols-outlined text-primary text-[28px] font-bold" style={{ fontVariationSettings: "'FILL' 1" }}>
                  format_quote
                </span>
              </div>
              <div className="flex flex-col gap-2">
                <h2 className="text-2xl font-bold text-[#0A0737] tracking-tight leading-[1.15] font-display">
                  Empower<br />Every Student
                </h2>
                <p className="text-[15px] text-[#474555] font-medium">
                  <span className="text-primary font-bold">AI-assisted</span> special education, simplified.
                </p>
              </div>
            </div>

            <button
              onClick={() => setShowMobileAuth(true)}
              className="w-full h-[56px] mt-sm flex items-center justify-center bg-primary text-on-primary rounded-full font-label-md text-label-md shadow-[0px_8px_24px_rgba(109,94,249,0.25)] hover:scale-[0.99] transition-all cursor-pointer border-none"
            >
              Get Started
            </button>
          </div>
        )}

        {/* AUTH PANEL CONTENT (Always visible on desktop, visible on mobile when showMobileAuth is true) */}
        <div className={`flex-grow flex flex-col justify-center max-w-[420px] w-full mx-auto my-lg gap-md ${!showMobileAuth ? 'hidden md:flex' : 'flex'}`}>
          <div className="flex flex-col gap-2">
            <h1 className="text-2xl md:text-3xl font-display font-bold text-[#0A0737] tracking-tight">
              {mode === "signin" ? "Welcome back" : "Create your account"}
            </h1>
            <p className="text-sm text-[#474555] font-medium">
              {mode === "signin" 
                ? "Sign in to access your student portfolios and documentation." 
                : "Get started to streamline your Special Education workspace."}
            </p>
          </div>

          {/* Social Auth (Google) */}
          <button
            onClick={handleGoogleSignIn}
            disabled={isPending}
            className="w-full h-[54px] flex items-center justify-center gap-3 bg-surface-container-low hover:bg-surface-container-high border border-outline-variant/35 text-on-surface rounded-full font-label-md text-label-md hover:scale-[0.99] transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <svg width="20" height="20" viewBox="0 0 48 48" className="shrink-0">
              <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
              <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
              <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
              <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
            </svg>
            Continue with Google
          </button>

          {/* Separator Divider */}
          <div className="flex items-center gap-xs w-full my-xs">
            <div className="h-[1px] flex-grow bg-outline-variant/30"></div>
            <span className="text-[11px] font-bold text-outline uppercase tracking-wider px-2">or use email</span>
            <div className="h-[1px] flex-grow bg-outline-variant/30"></div>
          </div>

          {/* Authentication Form */}
          <form onSubmit={handleEmailAuth} className="flex flex-col gap-sm">
            {mode === "signup" && (
              <div className="flex flex-col gap-1">
                <label htmlFor="fullName" className="text-xs font-bold text-outline uppercase tracking-wider">Full Name</label>
                <input
                  id="fullName"
                  type="text"
                  placeholder="e.g., Sarah Jenkins"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  disabled={isPending}
                  className="w-full h-[50px] px-md rounded-2xl border border-outline-variant bg-surface text-on-surface placeholder:text-outline/70 focus:outline-none focus:border-primary transition-colors text-sm"
                  required
                />
              </div>
            )}

            <div className="flex flex-col gap-1">
              <label htmlFor="email" className="text-xs font-bold text-outline uppercase tracking-wider">Email Address</label>
              <input
                id="email"
                type="email"
                placeholder="e.g., teacher@iepilot.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isPending}
                className="w-full h-[50px] px-md rounded-2xl border border-outline-variant bg-surface text-on-surface placeholder:text-outline/70 focus:outline-none focus:border-primary transition-colors text-sm"
                required
              />
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="password" className="text-xs font-bold text-outline uppercase tracking-wider">Password</label>
              <input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isPending}
                className="w-full h-[50px] px-md rounded-2xl border border-outline-variant bg-surface text-on-surface placeholder:text-outline/70 focus:outline-none focus:border-primary transition-colors text-sm"
                required
              />
            </div>

            {mode === "signup" && (
              <div className="flex flex-col gap-1">
                <label htmlFor="confirmPassword" className="text-xs font-bold text-outline uppercase tracking-wider">Confirm Password</label>
                <input
                  id="confirmPassword"
                  type="password"
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  disabled={isPending}
                  className="w-full h-[50px] px-md rounded-2xl border border-outline-variant bg-surface text-on-surface placeholder:text-outline/70 focus:outline-none focus:border-primary transition-colors text-sm"
                  required
                />
              </div>
            )}

            {/* Error Message Alert */}
            {activeError && (
              <div className="mt-xs p-sm bg-error-container/30 border border-error-container text-error rounded-2xl text-xs font-medium flex items-center gap-xs">
                <span className="material-symbols-outlined text-[18px]">error</span>
                <span>{activeError}</span>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isPending}
              className="w-full h-[54px] mt-sm flex items-center justify-center bg-primary text-on-primary rounded-full font-label-md text-label-md shadow-[0px_8px_24px_rgba(109,94,249,0.25)] hover:scale-[0.99] transition-all duration-200 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed border-none"
            >
              {isPending 
                ? "Please wait..." 
                : mode === "signin" 
                  ? "Sign In" 
                  : "Create Account"}
            </button>
          </form>

          {/* Toggle mode link */}
          <div className="text-center mt-sm">
            <button
              onClick={toggleMode}
              disabled={isPending}
              className="text-sm font-medium text-primary hover:underline transition-all bg-transparent border-none cursor-pointer"
            >
              {mode === "signin" 
                ? "Don't have an account? Create one" 
                : "Already have an account? Sign in"}
            </button>
          </div>
        </div>

        {/* Footer / Branding */}
        <footer className="w-full text-center md:text-left mt-md">
          <p className="text-xs text-outline/80 font-medium">
            © {new Date().getFullYear()} IEPilot. Empowering Special Education Teachers.
          </p>
        </footer>
      </main>

      {/* Ambient background decoration blobs (for mobile view background) */}
      <div className="fixed top-0 left-0 w-full h-full overflow-hidden pointer-events-none -z-10 md:hidden">
        <div className="absolute top-[-20%] left-[-20%] w-[80%] h-[50%] bg-surface-container-high rounded-full blur-[100px] opacity-60"></div>
        <div className="absolute bottom-[-20%] right-[-20%] w-[90%] h-[60%] bg-surface-variant rounded-full blur-[120px] opacity-40"></div>
      </div>
    </div>
  );
}
