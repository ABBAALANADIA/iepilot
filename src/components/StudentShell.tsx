"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useStudentPortal } from "@/context/StudentPortalContext";

interface StudentShellProps {
  children: React.ReactNode;
  title?: string;
}

export default function StudentShell({ children, title }: StudentShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { 
    studentProfile, 
    accessibilityProfile, 
    signOutStudent, 
    studentUser, 
    isLoading 
  } = useStudentPortal();

  // Text-To-Speech State
  const [isPlayingSpeech, setIsPlayingSpeech] = useState(false);
  const [speechUtterance, setSpeechUtterance] = useState<SpeechSynthesisUtterance | null>(null);

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isLoading && !studentUser) {
      router.push("/student");
    }
  }, [isLoading, studentUser, router]);

  // Handle TTS Read Aloud for the page
  const handleReadAloud = () => {
    if (typeof window === "undefined" || !window.speechSynthesis) return;

    if (isPlayingSpeech) {
      window.speechSynthesis.cancel();
      setIsPlayingSpeech(false);
      return;
    }

    // Extract all text content from the main element
    const mainElement = document.getElementById("student-main-content");
    if (!mainElement) return;

    const textToRead = mainElement.innerText || "";
    if (!textToRead.trim()) return;

    const utterance = new SpeechSynthesisUtterance(textToRead);
    utterance.onend = () => setIsPlayingSpeech(false);
    utterance.onerror = () => setIsPlayingSpeech(false);
    
    setSpeechUtterance(utterance);
    setIsPlayingSpeech(true);
    window.speechSynthesis.speak(utterance);
  };

  // Clean up speech on unmount
  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center">
        <div className="w-12 h-12 rounded-full border-4 border-primary border-t-transparent animate-spin mb-4"></div>
        <p className="text-on-surface-variant font-medium">Setting up your space...</p>
      </div>
    );
  }

  if (!studentProfile || !accessibilityProfile) return null;

  const {
    fontScale,
    highContrast,
    reducedMotion,
    simplifiedLayout,
    visualSupports,
    audioSupport,
    colorScheme,
    interactionStyle,
    visualMode
  } = accessibilityProfile;

  // Visual Styling Classes based on Accessibility Profile
  const themeClasses = {
    default: "bg-[#f8f9ff] text-[#0b1c30]",
    warm: "bg-[#FFF9E6] text-[#2c1f00]",
    cool: "bg-[#E0F2F1] text-[#003732]",
    muted: "bg-[#F3F4F6] text-[#1F2937]"
  }[colorScheme] || "bg-[#f8f9ff] text-[#0b1c30]";

  const fontScaleClass = {
    normal: "text-base",
    large: "text-lg",
    "x-large": "text-2xl"
  }[fontScale] || "text-base";

  const containerPadding = {
    "touch-standard": "p-md",
    "touch-large": "p-lg",
    "switch": "p-xl"
  }[interactionStyle] || "p-md";

  const targetHeight = {
    "touch-standard": "h-[48px] px-md",
    "touch-large": "h-[64px] px-lg text-lg",
    "switch": "h-[80px] px-xl text-xl"
  }[interactionStyle] || "h-[48px] px-md";

  const navItems = [
    { name: "My Day", href: "/student/my-day", icon: "home", emoji: "🏠" },
    { name: "My Goals", href: "/student/my-goals", icon: "target", emoji: "🎯" },
    { name: "Journal", href: "/student/my-journal", icon: "menu_book", emoji: "📓" },
    { name: "Help", href: "/student/help", icon: "help", emoji: "❓" },
  ];

  return (
    <div 
      className={`min-h-screen flex flex-col pb-24 ${themeClasses} ${fontScaleClass} ${reducedMotion ? 'motion-reduce' : ''} antialiased selection:bg-primary-container`}
      style={{
        fontSize: fontScale === 'large' ? '1.15rem' : fontScale === 'x-large' ? '1.35rem' : '1rem',
        filter: highContrast ? 'contrast(1.25) saturate(1.1)' : 'none'
      }}
    >
      {/* Header Panel */}
      <header className={`w-full py-4 border-b ${
        highContrast ? "border-black" : "border-outline-variant/20"
      } bg-white/70 backdrop-blur-md`}>
        <div className="max-w-[800px] mx-auto px-margin-mobile flex justify-between items-center">
          
          {/* Student Profile Info */}
          <div className="flex items-center gap-sm">
            <div className={`rounded-full overflow-hidden border-2 ${
              highContrast ? "border-black" : "border-primary"
            } w-12 h-12 md:w-14 md:h-14`}>
              <img 
                src={studentProfile.avatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150"} 
                alt={`${studentProfile.name}'s Avatar`}
                className="w-full h-full object-cover"
              />
            </div>
            <div>
              <p className="text-xs uppercase font-bold tracking-wider opacity-60">Student Portal</p>
              <h1 className="font-display font-bold text-xl md:text-2xl leading-none text-primary">
                {visualMode === 'playful' ? `Hi, ${studentProfile.name.split(" ")[0]}! 👋` : studentProfile.name}
              </h1>
            </div>
          </div>

          {/* Action buttons (TTS & Logout) */}
          <div className="flex items-center gap-xs">
            {/* Read Aloud Button */}
            {audioSupport && (
              <button
                onClick={handleReadAloud}
                aria-label={isPlayingSpeech ? "Stop speaking" : "Read page content"}
                className={`flex items-center justify-center w-12 h-12 rounded-full cursor-pointer transition-transform active:scale-95 ${
                  isPlayingSpeech 
                    ? "bg-error text-on-error animate-pulse" 
                    : highContrast 
                      ? "bg-black text-white" 
                      : "bg-primary-container text-on-primary-container hover:opacity-90"
                }`}
              >
                <span className="material-symbols-outlined text-2xl">
                  {isPlayingSpeech ? "volume_off" : "volume_up"}
                </span>
              </button>
            )}

            {/* Logout button */}
            <button
              onClick={signOutStudent}
              aria-label="Sign Out"
              className={`flex items-center justify-center w-12 h-12 rounded-full cursor-pointer transition-transform active:scale-95 ${
                highContrast 
                  ? "bg-white text-black border border-black" 
                  : "bg-surface-container hover:bg-surface-container-high text-on-surface"
              }`}
            >
              <span className="material-symbols-outlined text-2xl">logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* Visual Schedule Timeline (if enabled in accessibility profile) */}
      {visualSupports && (
        <section className={`w-full py-xs border-b ${
          highContrast ? "border-black" : "border-outline-variant/10"
        } bg-[#FFFDEB]`}>
          <div className="max-w-[800px] mx-auto px-margin-mobile flex gap-sm overflow-x-auto no-scrollbar items-center py-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#A26B00] shrink-0">Schedule:</span>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1 bg-white border border-[#A26B00]/25 rounded-full px-3 py-1 text-xs font-bold text-[#A26B00]">
                <span>🏫</span> Morning Meeting
              </div>
              <span className="text-[#A26B00]/40">➔</span>
              <div className="flex items-center gap-1 bg-white border border-[#A26B00]/25 rounded-full px-3 py-1 text-xs font-bold text-[#A26B00]">
                <span>📝</span> Writing / Reading
              </div>
              <span className="text-[#A26B00]/40">➔</span>
              <div className="flex items-center gap-1 bg-[#6D5EF9] text-white rounded-full px-3 py-1 text-xs font-bold shadow-sm">
                <span>🎯</span> My Goal Work
              </div>
              <span className="text-[#A26B00]/40">➔</span>
              <div className="flex items-center gap-1 bg-white border border-[#A26B00]/25 rounded-full px-3 py-1 text-xs font-bold text-[#A26B00]">
                <span>🍕</span> Lunch / Play
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Main Content Area */}
      <main 
        id="student-main-content" 
        className={`flex-grow max-w-[800px] w-full mx-auto ${containerPadding} focus:outline-none`}
        tabIndex={-1}
      >
        {children}
      </main>

      {/* Navigation (Bottom Bar) */}
      <nav className={`fixed bottom-0 left-0 w-full z-40 flex justify-around items-center px-4 pb-6 pt-2 shadow-[0px_-6px_24px_rgba(0,0,0,0.06)] bg-white border-t ${
        highContrast ? "border-black border-t-2" : "border-outline-variant/15"
      }`}>
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          
          return (
            <Link
              key={item.name}
              href={item.href}
              className={`flex flex-col items-center justify-center rounded-2xl transition-all duration-200 cursor-pointer ${
                isActive
                  ? highContrast
                    ? "bg-black text-white px-6 py-2"
                    : "bg-primary-container text-on-primary-container font-bold px-6 py-2 shadow-sm"
                  : highContrast
                    ? "text-black hover:bg-black/10 px-4 py-2"
                    : "text-on-surface-variant hover:bg-surface-container px-4 py-2"
              } ${
                interactionStyle === 'touch-large' 
                  ? "min-w-[84px] min-h-[56px]" 
                  : interactionStyle === 'switch' 
                    ? "min-w-[100px] min-h-[64px]" 
                    : "min-w-[72px] min-h-[48px]"
              }`}
            >
              {/* Playful emoji support vs clinical icons */}
              {visualMode === 'playful' ? (
                <span className="text-3xl mb-1 leading-none">{item.emoji}</span>
              ) : (
                <span className="material-symbols-outlined text-2xl mb-1">{item.icon}</span>
              )}
              <span className={`text-xs ${isActive ? "font-bold" : "font-medium"}`}>
                {item.name}
              </span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
