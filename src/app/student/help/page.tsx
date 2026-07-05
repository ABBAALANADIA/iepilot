"use client";

import React, { useState, useEffect, useRef } from "react";
import StudentShell from "@/components/StudentShell";
import { useStudentPortal } from "@/context/StudentPortalContext";

export default function StudentHelpPage() {
  const { studentProfile, accessibilityProfile, requestTeacherHelp } = useStudentPortal();

  // Teacher notification states
  const [helpSent, setHelpSent] = useState(false);
  const [helpMessage, setHelpMessage] = useState("I need help with my work.");

  // Timer states
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [timerActive, setTimerActive] = useState(false);
  const [initialSeconds, setInitialSeconds] = useState(0);
  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const handleRequestHelp = async () => {
    await requestTeacherHelp(helpMessage);
    setHelpSent(true);
    // Reset notification badge after 4 seconds
    setTimeout(() => {
      setHelpSent(false);
    }, 4000);
  };

  // Timer functions
  const startTimer = (mins: number) => {
    const totalSecs = mins * 60;
    setTimerSeconds(totalSecs);
    setInitialSeconds(totalSecs);
    setTimerActive(true);
  };

  const stopTimer = () => {
    setTimerActive(false);
    setTimerSeconds(0);
  };

  useEffect(() => {
    if (timerActive && timerSeconds > 0) {
      timerIntervalRef.current = setInterval(() => {
        setTimerSeconds((prev) => prev - 1);
      }, 1000);
    } else if (timerSeconds === 0 && timerActive) {
      setTimerActive(false);
      // Play a gentle ding sound or trigger visual celebration when complete
      if (typeof window !== "undefined") {
        try {
          const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
          const osc = audioContext.createOscillator();
          const gain = audioContext.createGain();
          osc.connect(gain);
          gain.connect(audioContext.destination);
          osc.type = "sine";
          osc.frequency.setValueAtTime(587.33, audioContext.currentTime); // D5 note
          gain.gain.setValueAtTime(0.1, audioContext.currentTime);
          osc.start();
          osc.stop(audioContext.currentTime + 0.35);
        } catch (e) {
          // Fallback if audio context is blocked
          console.warn("Could not play ding sound:", e);
        }
      }
    }

    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    };
  }, [timerActive, timerSeconds]);

  if (!studentProfile || !accessibilityProfile) return null;

  const { highContrast } = accessibilityProfile;

  // Custom coping strategies based on actual student profiles
  const copingStrategies = [
    { title: "🎧 Quiet Space", desc: "Put on your noise-cancelling headphones." },
    { title: "🌬️ Deep Breaths", desc: "Breathe in through your nose, out through your mouth 3 times." },
    { title: "💧 Hydrate", desc: "Get a water break from the fountain." },
    { title: "🚶 Movement", desc: "Stand up and stretch for 30 seconds." }
  ];

  // Helper formatting for timer mm:ss
  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remSecs = secs % 60;
    return `${mins}:${remSecs < 10 ? "0" : ""}${remSecs}`;
  };

  // Progress percentage calculation
  const progressPercent = initialSeconds > 0 ? (timerSeconds / initialSeconds) * 100 : 0;

  return (
    <StudentShell>
      <div className="flex flex-col gap-lg pb-md">
        
        {/* Banner */}
        <div className="flex flex-col gap-xs text-left">
          <h2 className="font-display font-bold text-2xl text-[#0A0737] flex items-center gap-xs">
            <span>❓</span> Help & Coping Center
          </h2>
          <p className="text-sm text-on-surface-variant">
            Reach out to your teacher or use these tools to feel focused and calm.
          </p>
        </div>

        {/* 1. Request Teacher Assistance card */}
        <div className="bg-white border-2 border-primary/20 rounded-[32px] p-md md:p-lg shadow-sm flex flex-col gap-sm">
          <h3 className="font-display font-bold text-lg md:text-xl text-[#0A0737] text-left">
            🚨 Ask your teacher for help
          </h3>

          {helpSent ? (
            <div className="bg-[#AED581]/15 border border-[#AED581] text-[#006C47] p-md rounded-2xl text-center font-bold animate-breathe">
              📬 Request sent to your teacher! They will visit you shortly.
            </div>
          ) : (
            <div className="flex flex-col gap-sm">
              <div className="flex gap-2">
                <button
                  onClick={() => setHelpMessage("I need help with my work.")}
                  className={`flex-1 py-3 text-xs font-bold rounded-xl border cursor-pointer ${
                    helpMessage === "I need help with my work." ? "bg-[#EBE9FE] border-primary text-primary" : "bg-surface border-outline-variant/30 text-on-surface"
                  }`}
                >
                  📝 Help with work
                </button>
                <button
                  onClick={() => setHelpMessage("I need a break / cool down.")}
                  className={`flex-1 py-3 text-xs font-bold rounded-xl border cursor-pointer ${
                    helpMessage === "I need a break / cool down." ? "bg-[#EBE9FE] border-primary text-primary" : "bg-surface border-outline-variant/30 text-on-surface"
                  }`}
                >
                  🧘 Need a break
                </button>
              </div>

              <button
                onClick={handleRequestHelp}
                className="w-full h-[60px] bg-error text-on-error rounded-full font-bold text-base shadow-[0px_8px_24px_rgba(186,26,26,0.2)] hover:scale-[0.99] active:scale-95 transition-all cursor-pointer border-none"
              >
                Tap to Call Teacher ➔
              </button>
            </div>
          )}
        </div>

        {/* 2. Visual Transition Timer */}
        <div className="bg-white border border-outline-variant/20 rounded-[32px] p-md md:p-lg shadow-sm flex flex-col gap-md">
          <h3 className="font-display font-bold text-lg md:text-xl text-[#0A0737] text-left">
            ⏳ Visual Activity Timer
          </h3>
          
          {timerActive ? (
            <div className="flex flex-col items-center gap-md my-sm">
              {/* Dynamic Progress Indicator */}
              <div className="relative w-40 h-40 rounded-full flex items-center justify-center border-4 border-surface-container bg-[#FFFDEB] shadow-inner overflow-hidden">
                <div 
                  className="absolute bottom-0 left-0 w-full bg-[#FFE082]/40 transition-all duration-1000"
                  style={{ height: `${progressPercent}%` }}
                ></div>
                <span className="font-display font-bold text-4xl text-[#815400] relative z-10">
                  {formatTime(timerSeconds)}
                </span>
              </div>

              <button
                onClick={stopTimer}
                className="h-[54px] px-lg bg-surface border-2 border-outline hover:bg-surface-container-high rounded-full font-bold text-sm cursor-pointer"
              >
                Stop Timer
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-sm">
              <p className="text-sm font-semibold text-on-surface-variant text-left">
                Select a duration for your sensory or goal break:
              </p>
              <div className="grid grid-cols-3 gap-sm">
                <button
                  onClick={() => startTimer(1)}
                  className="py-4 rounded-2xl border-2 border-primary/25 hover:border-primary bg-white cursor-pointer font-bold text-base text-primary flex flex-col items-center justify-center gap-1"
                >
                  <span className="text-xl">⭐</span> 1 Min
                </button>
                <button
                  onClick={() => startTimer(2)}
                  className="py-4 rounded-2xl border-2 border-primary/25 hover:border-primary bg-white cursor-pointer font-bold text-base text-primary flex flex-col items-center justify-center gap-1"
                >
                  <span className="text-xl">⭐⭐</span> 2 Mins
                </button>
                <button
                  onClick={() => startTimer(5)}
                  className="py-4 rounded-2xl border-2 border-primary/25 hover:border-primary bg-white cursor-pointer font-bold text-base text-primary flex flex-col items-center justify-center gap-1"
                >
                  <span className="text-xl">🖐️</span> 5 Mins
                </button>
              </div>
            </div>
          )}
        </div>

        {/* 3. Sensory Coping Cards */}
        <div className="flex flex-col gap-sm">
          <h3 className="font-display font-bold text-lg md:text-xl text-[#0A0737] text-left">
            🌟 Strategies to feel good
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-sm">
            {copingStrategies.map((s, idx) => (
              <div 
                key={idx}
                className="bg-white border border-outline-variant/20 rounded-[24px] p-md flex flex-col gap-xs text-left shadow-xs"
              >
                <h4 className="font-display font-bold text-base text-primary">
                  {s.title}
                </h4>
                <p className="text-sm font-medium text-on-surface-variant leading-relaxed">
                  {s.desc}
                </p>
              </div>
            ))}
          </div>
        </div>

      </div>
    </StudentShell>
  );
}
