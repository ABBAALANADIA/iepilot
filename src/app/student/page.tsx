"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useStudentPortal } from "@/context/StudentPortalContext";

export default function StudentLoginPage() {
  const router = useRouter();
  const { 
    studentUser, 
    studentProfile, 
    redeemInviteCode, 
    signInWithStudentEmail, 
    isLoading, 
    error 
  } = useStudentPortal();

  // Mode: 'code' | 'email'
  const [loginMode, setLoginMode] = useState<"code" | "email">("code");

  // Form fields
  const [inviteCode, setInviteCode] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Redirection when student is loaded
  useEffect(() => {
    if (studentUser && studentProfile) {
      router.push("/student/my-day");
    }
  }, [studentUser, studentProfile, router]);

  const handleCodeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteCode.trim() || inviteCode.length !== 6) return;
    
    setIsSubmitting(true);
    try {
      await redeemInviteCode(inviteCode);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) return;

    setIsSubmitting(true);
    try {
      await signInWithStudentEmail(email, password);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const isPending = isLoading || isSubmitting;

  return (
    <div className="min-h-screen bg-[#FFFDF0] text-[#0A0737] flex flex-col items-center justify-center p-md select-none font-body-md relative overflow-hidden">
      {/* Decorative floating blobs */}
      <div className="absolute top-[-10%] left-[-10%] w-[300px] h-[300px] bg-[#6D5EF9]/10 rounded-full blur-[80px] pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[400px] h-[400px] bg-[#AED581]/15 rounded-full blur-[100px] pointer-events-none"></div>

      <div className="w-full max-w-[460px] bg-white border border-[#EBE9FE] rounded-[36px] p-lg md:p-xl shadow-[0px_24px_64px_-16px_rgba(109,94,249,0.12)] relative z-10 flex flex-col gap-lg text-center">
        
        {/* App Logo */}
        <div className="flex flex-col items-center gap-xs">
          <div className="w-16 h-16 rounded-full bg-[#EBE9FE] flex items-center justify-center shadow-inner">
            <span className="text-4xl">🚀</span>
          </div>
          <h1 className="font-display font-bold text-3xl tracking-tight text-primary mt-2">
            IEPilot Portal
          </h1>
          <p className="text-sm font-medium text-on-surface-variant max-w-[300px]">
            Welcome to your daily workspace. Let's get started!
          </p>
        </div>

        {/* Tab Selector */}
        <div className="grid grid-cols-2 bg-[#F1EEFF] p-1 rounded-2xl">
          <button
            onClick={() => { setInviteCode(""); setLoginMode("code"); }}
            className={`py-3 rounded-xl font-bold text-sm cursor-pointer transition-colors ${
              loginMode === "code" 
                ? "bg-[#6D5EF9] text-white shadow-sm" 
                : "text-primary/75 hover:text-primary"
            }`}
          >
            🔑 Use Code
          </button>
          <button
            onClick={() => { setEmail(""); setPassword(""); setLoginMode("email"); }}
            className={`py-3 rounded-xl font-bold text-sm cursor-pointer transition-colors ${
              loginMode === "email" 
                ? "bg-[#6D5EF9] text-white shadow-sm" 
                : "text-primary/75 hover:text-primary"
            }`}
          >
            📧 Use Email
          </button>
        </div>

        {/* Form area */}
        {loginMode === "code" ? (
          <form onSubmit={handleCodeSubmit} className="flex flex-col gap-md">
            <div className="flex flex-col gap-2">
              <label 
                htmlFor="code-input" 
                className="text-xs uppercase font-bold tracking-wider text-outline text-left"
              >
                Enter your 6-digit invite code:
              </label>
              <input
                id="code-input"
                type="text"
                maxLength={6}
                placeholder="111111"
                value={inviteCode}
                onChange={(e) => setInviteCode(e.target.value.replace(/[^0-9]/g, ""))}
                disabled={isPending}
                className="w-full text-center h-[72px] text-3xl font-bold tracking-[6px] rounded-2xl border-2 border-outline-variant bg-surface placeholder:text-outline/40 focus:outline-none focus:border-primary transition-colors uppercase"
                required
              />
            </div>

            {error && (
              <div className="p-sm bg-error-container/30 border border-error-container text-error rounded-2xl text-xs font-semibold flex items-center justify-center gap-xs">
                <span>⚠️ {error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isPending || inviteCode.length !== 6}
              className="w-full h-[64px] flex items-center justify-center bg-[#6D5EF9] text-white rounded-full font-bold text-lg shadow-[0px_8px_24px_rgba(109,94,249,0.25)] hover:scale-[0.99] active:scale-95 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed border-none"
            >
              {isPending ? "Connecting..." : "Go to my workspace ➔"}
            </button>
          </form>
        ) : (
          <form onSubmit={handleEmailSubmit} className="flex flex-col gap-sm">
            <div className="flex flex-col gap-2 text-left">
              <label 
                htmlFor="email-input" 
                className="text-xs uppercase font-bold tracking-wider text-outline"
              >
                Student Email:
              </label>
              <input
                id="email-input"
                type="email"
                placeholder="student@iepilot.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isPending}
                className="w-full h-[54px] px-md rounded-2xl border-2 border-outline-variant bg-surface focus:outline-none focus:border-primary transition-colors text-sm"
                required
              />
            </div>

            <div className="flex flex-col gap-2 text-left">
              <label 
                htmlFor="password-input" 
                className="text-xs uppercase font-bold tracking-wider text-outline"
              >
                Password:
              </label>
              <input
                id="password-input"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isPending}
                className="w-full h-[54px] px-md rounded-2xl border-2 border-outline-variant bg-surface focus:outline-none focus:border-primary transition-colors text-sm"
                required
              />
            </div>

            {error && (
              <div className="p-sm bg-error-container/30 border border-error-container text-error rounded-2xl text-xs font-semibold flex items-center justify-center gap-xs">
                <span>⚠️ {error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isPending || !email || !password}
              className="w-full h-[64px] mt-sm flex items-center justify-center bg-[#6D5EF9] text-white rounded-full font-bold text-lg shadow-[0px_8px_24px_rgba(109,94,249,0.25)] hover:scale-[0.99] active:scale-95 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed border-none"
            >
              {isPending ? "Signing in..." : "Go to my workspace ➔"}
            </button>
          </form>
        )}

        <div className="mt-2 text-xs font-medium text-on-surface-variant">
          Need help logging in? Ask your teacher or parent.
        </div>
      </div>
    </div>
  );
}
