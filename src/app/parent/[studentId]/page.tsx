"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { db, auth } from "@/lib/firebase";
import { signInAnonymously } from "firebase/auth";
import { doc, getDoc, collection, query, where, getDocs } from "firebase/firestore";
import type { StudentProfileDoc, JournalEntry } from "@/types/student-portal";
import Link from "next/link";

export default function ParentDashboardPage() {
  const params = useParams();
  const router = useRouter();
  const studentId = params?.studentId as string;

  // States
  const [profile, setProfile] = useState<StudentProfileDoc | null>(null);
  const [journals, setJournals] = useState<JournalEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Access verification with invite code
  const [isVerified, setIsVerified] = useState(false);
  const [verificationCode, setVerificationCode] = useState("");
  const [verifying, setVerifying] = useState(false);

  useEffect(() => {
    // If already authenticated and verified, fetch details
    if (auth.currentUser && isVerified) {
      fetchParentData();
    } else {
      setIsLoading(false);
    }
  }, [studentId, isVerified]);

  const fetchParentData = async () => {
    setIsLoading(true);
    try {
      const docRef = doc(db, "studentProfiles", studentId);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        const data = docSnap.data() as StudentProfileDoc;
        setProfile(data);

        // Fetch student journal logs
        const journalsRef = collection(db, "studentJournals");
        const q = query(journalsRef, where("studentId", "==", studentId));
        const qSnap = await getDocs(q);
        
        const list: JournalEntry[] = [];
        qSnap.forEach((d) => list.push(d.data() as JournalEntry));
        setJournals(list.sort((a, b) => b.id.localeCompare(a.id)));
      } else {
        setError("Student profile not found.");
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to load child's data.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!verificationCode.trim()) return;

    setVerifying(true);
    setError(null);
    try {
      // Validate invite code matches the studentId
      const codeRef = doc(db, "studentInvites", verificationCode.trim());
      const codeSnap = await getDoc(codeRef);

      if (!codeSnap.exists()) {
        throw new Error("Invalid access code.");
      }

      const codeData = codeSnap.data();
      if (codeData.studentId !== studentId) {
        throw new Error("Access code does not match this student.");
      }

      // Log in anonymously to satisfy Firestore rules
      if (!auth.currentUser) {
        await signInAnonymously(auth);
      }

      setIsVerified(true);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Access verification failed.");
    } finally {
      setVerifying(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#F8F9FF] flex flex-col items-center justify-center">
        <div className="w-12 h-12 rounded-full border-4 border-primary border-t-transparent animate-spin mb-4"></div>
        <p className="text-on-surface-variant font-medium">Securing connection...</p>
      </div>
    );
  }

  // 1. Verification view if not unlocked
  if (!isVerified) {
    return (
      <div className="min-h-screen bg-[#F0F4FF] text-[#0A0737] flex flex-col items-center justify-center p-md">
        <div className="w-full max-w-[420px] bg-white border border-[#EBE9FE] rounded-[36px] p-lg md:p-xl shadow-md text-center flex flex-col gap-md">
          <div className="w-16 h-16 rounded-full bg-[#E5EEFF] flex items-center justify-center mx-auto">
            <span className="text-4xl">🛡️</span>
          </div>
          <div>
            <h1 className="font-display font-bold text-2xl text-primary">Parent Verification</h1>
            <p className="text-xs font-medium text-on-surface-variant mt-2 leading-relaxed">
              For security, please enter your child's 6-digit invite code to view their dashboard.
            </p>
          </div>

          <form onSubmit={handleVerifyCode} className="flex flex-col gap-sm">
            <input
              type="text"
              maxLength={6}
              placeholder="111111"
              value={verificationCode}
              onChange={(e) => setVerificationCode(e.target.value.replace(/[^0-9]/g, ""))}
              disabled={verifying}
              className="w-full text-center h-[60px] text-2xl font-bold tracking-[4px] rounded-2xl border-2 border-outline-variant bg-surface placeholder:text-outline/40 focus:outline-none focus:border-primary uppercase"
              required
            />
            {error && (
              <span className="text-xs font-semibold text-error">⚠️ {error}</span>
            )}
            <button
              type="submit"
              disabled={verifying || verificationCode.length !== 6}
              className="w-full h-[54px] bg-primary text-on-primary rounded-full font-bold text-sm cursor-pointer disabled:opacity-50"
            >
              {verifying ? "Verifying..." : "View Child's Progress ➔"}
            </button>
          </form>

          <Link href="/" className="text-xs font-semibold text-primary hover:underline mt-2">
            Back to IEPilot Home
          </Link>
        </div>
      </div>
    );
  }

  if (!profile) return null;

  return (
    <div className="min-h-screen bg-[#F8F9FF] text-[#0b1c30] pb-12">
      {/* Header */}
      <header className="bg-white border-b border-outline-variant/10 py-6 px-margin-mobile">
        <div className="max-w-[800px] mx-auto flex flex-col sm:flex-row justify-between sm:items-center gap-sm">
          <div className="flex items-center gap-sm text-left">
            <div className="w-14 h-14 rounded-full overflow-hidden border border-primary">
              <img src={profile.avatar} alt={profile.name} className="w-full h-full object-cover" />
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-primary">Parent Connection</span>
              <h1 className="font-display font-bold text-2xl text-[#0A0737] leading-none">{profile.name}</h1>
            </div>
          </div>
          <span className="px-4 py-1.5 rounded-full bg-secondary-container text-on-secondary-container font-bold text-xs w-fit">
            {profile.grade} Caseload
          </span>
        </div>
      </header>

      <main className="max-w-[800px] mx-auto p-md flex flex-col gap-lg mt-md">
        
        {/* Progress Summary Card */}
        <div className="bg-gradient-to-r from-primary to-[#006C47] text-white p-6 rounded-[32px] shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-md select-none text-left">
          <div className="flex flex-col gap-xs">
            <h2 className="font-display font-bold text-xl md:text-2xl">IEP Goals Progress</h2>
            <p className="text-sm font-medium opacity-90">
              Tracking core learning milestones and accommodations.
            </p>
          </div>
          <div className="flex items-center gap-sm">
            <div className="w-16 h-16 rounded-full bg-white/10 flex items-center justify-center border border-white/20">
              <span className="text-2xl">📈</span>
            </div>
            <div className="flex flex-col">
              <span className="text-3xl font-bold font-display">{profile.progress || 0}%</span>
              <span className="text-[10px] font-bold uppercase tracking-wider opacity-85">Average Progress</span>
            </div>
          </div>
        </div>

        {/* Dynamic Goal cards */}
        <div className="flex flex-col gap-sm text-left">
          <h3 className="font-display font-bold text-lg md:text-xl text-[#0A0737]">🎯 IEP Goal Milestones</h3>
          <div className="flex flex-col gap-sm">
            {((profile as any).goals || []).map((goal: any) => (
              <div key={goal.id} className="bg-white border border-outline-variant/20 rounded-[24px] p-6 shadow-sm flex flex-col gap-sm">
                <div className="flex justify-between items-center">
                  <span className="px-3 py-1 rounded-full bg-[#EBE9FE] text-primary font-bold text-xs uppercase">
                    {goal.area}
                  </span>
                  <span className="text-xs font-bold text-outline">Target: {goal.target}</span>
                </div>
                <p className="font-display font-bold text-base text-[#0A0737]">
                  {goal.description}
                </p>
                <div className="flex flex-col gap-1">
                  <div className="w-full bg-surface-container rounded-full h-3 overflow-hidden">
                    <div className="bg-[#6D5EF9] h-full rounded-full" style={{ width: `${goal.current}%` }}></div>
                  </div>
                  <div className="flex justify-between text-[10px] font-bold text-outline-variant uppercase mt-1">
                    <span>Start</span>
                    <span>Current: {goal.current}%</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Accommodations List */}
        <div className="flex flex-col gap-sm text-left">
          <h3 className="font-display font-bold text-lg md:text-xl text-[#0A0737]">🛡️ Accommodations & Supports</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-sm">
            {(profile.accommodations || []).map((acc, index) => (
              <div key={index} className="bg-white border border-outline-variant/15 p-md rounded-2xl font-medium text-sm text-on-surface flex items-center gap-2">
                <span className="text-primary text-xl">✓</span>
                <span>{acc}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Student Journal Reflection History */}
        <div className="flex flex-col gap-sm text-left">
          <h3 className="font-display font-bold text-lg md:text-xl text-[#0A0737]">📓 Recent Reflection Journal</h3>
          {journals.length === 0 ? (
            <div className="bg-white border border-outline-variant/20 rounded-[24px] p-lg text-center font-medium text-on-surface-variant">
              No journal reflections logged.
            </div>
          ) : (
            <div className="flex flex-col gap-sm">
              {journals.map((j) => (
                <div key={j.id} className="bg-white border border-outline-variant/20 rounded-[20px] p-sm flex items-start gap-md">
                  <div className="w-12 h-12 bg-surface-container rounded-xl flex items-center justify-center text-2xl shrink-0">
                    {j.mood === "great" ? "😊" : j.mood === "good" ? "🙂" : j.mood === "okay" ? "😐" : j.mood === "hard" ? "😟" : "😣"}
                  </div>
                  <div className="flex-grow">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-primary">Mood: {j.mood}</span>
                      <span className="text-xs text-outline-variant font-medium">{j.timestamp}</span>
                    </div>
                    <p className="text-sm font-medium text-[#0A0737] leading-relaxed whitespace-pre-wrap">{j.text}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Contact teacher card */}
        <div className="bg-white border border-outline-variant/20 rounded-[28px] p-md text-center flex flex-col gap-sm items-center">
          <span className="text-3xl">📧</span>
          <h4 className="font-display font-bold text-lg text-[#0A0737]">Have questions about your child's progress?</h4>
          <p className="text-xs text-on-surface-variant max-w-[400px] leading-relaxed">
            Reach out directly to their Special Education teacher for feedback, questions, or goal updates.
          </p>
          <a 
            href={`mailto:teacher@iepilot.com?subject=IEP Progress Inquiry: ${profile.name}`}
            className="mt-sm px-6 h-[48px] inline-flex items-center justify-center bg-primary text-on-primary rounded-full font-bold text-sm shadow-sm hover:scale-[1.01] active:scale-95 transition-transform"
          >
            Email Teacher
          </a>
        </div>

      </main>
    </div>
  );
}
