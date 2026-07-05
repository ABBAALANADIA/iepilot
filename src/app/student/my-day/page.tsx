"use client";

import React, { useState } from "react";
import StudentShell from "@/components/StudentShell";
import { useStudentPortal } from "@/context/StudentPortalContext";

export default function StudentMyDayPage() {
  const { 
    studentProfile, 
    accessibilityProfile,
    todayGoal,
    todayGoalCompleted,
    toggleTodayGoal,
    logMood
  } = useStudentPortal();

  // Mood selection feedback
  const [selectedMood, setSelectedMood] = useState<string | null>(null);

  if (!studentProfile || !accessibilityProfile) return null;

  const { visualMode, simplifiedLayout, visualSupports } = accessibilityProfile;

  const moods: { type: 'great' | 'good' | 'okay' | 'hard' | 'tough'; label: string; emoji: string; color: string }[] = [
    { type: 'great', label: "Great!", emoji: "😊", color: "bg-[#AED581]/20 border-[#AED581]" },
    { type: 'good', label: "Good", emoji: "🙂", color: "bg-[#D4E157]/20 border-[#D4E157]" },
    { type: 'okay', label: "Okay", emoji: "😐", color: "bg-[#FFE082]/20 border-[#FFE082]" },
    { type: 'hard', label: "Hard", emoji: "😟", color: "bg-[#FFB74D]/20 border-[#FFB74D]" },
    { type: 'tough', label: "Tough", emoji: "😣", color: "bg-[#FF8A65]/20 border-[#FF8A65]" },
  ];

  const handleMoodSelect = async (mood: typeof moods[0]['type']) => {
    setSelectedMood(mood);
    await logMood(mood);
    // Auto reset selection feedback after 2s
    setTimeout(() => {
      setSelectedMood(null);
    }, 2000);
  };

  return (
    <StudentShell>
      <div className="flex flex-col gap-lg pb-md">
        
        {/* Playful Greeting Banner */}
        {visualMode === 'playful' ? (
          <div className="bg-gradient-to-r from-[#6D5EF9] to-[#006C47] text-white p-6 rounded-[32px] shadow-sm relative overflow-hidden flex flex-col gap-xs select-none">
            {/* Visual backdrop sparks */}
            <div className="absolute right-[-20px] top-[-20px] w-24 h-24 rounded-full bg-white/10 blur-xl"></div>
            <h2 className="font-display font-bold text-2xl md:text-3xl leading-snug">
              Let's make today awesome! ✨
            </h2>
            <p className="text-sm font-medium opacity-90">
              Welcome back to your workspace. Check out your tasks below!
            </p>
          </div>
        ) : (
          <div className="bg-white border border-outline-variant/20 p-6 rounded-2xl flex flex-col gap-xs">
            <h2 className="font-display font-bold text-2xl text-primary">
              Today's Dashboard
            </h2>
            <p className="text-sm text-on-surface-variant">
              Track your daily goals, check in your emotional status, and view your schedule.
            </p>
          </div>
        )}

        {/* Today's Goal Card */}
        <div className="flex flex-col gap-sm">
          <h3 className="font-display font-bold text-lg md:text-xl text-[#0A0737] flex items-center gap-2">
            <span>🎯</span> Today's Target Goal
          </h3>
          
          <div 
            onClick={toggleTodayGoal}
            className={`w-full p-6 md:p-8 rounded-[32px] border-2 cursor-pointer transition-all active:scale-[0.99] flex items-center justify-between gap-md ${
              todayGoalCompleted
                ? "bg-[#AED581]/10 border-[#AED581] shadow-inner"
                : "bg-white border-primary/25 hover:border-primary shadow-sm"
            }`}
          >
            <div className="flex items-center gap-md flex-1">
              {/* Massive accessible checkbox */}
              <div className={`w-12 h-12 rounded-2xl border-2 flex items-center justify-center shrink-0 transition-colors ${
                todayGoalCompleted
                  ? "bg-[#AED581] border-[#AED581] text-white"
                  : "border-primary/45 bg-surface"
              }`}>
                {todayGoalCompleted && (
                  <span className="material-symbols-outlined text-3xl font-bold">check</span>
                )}
              </div>

              {/* Goal Description Text */}
              <div className="flex flex-col gap-1 text-left">
                <span className="text-xs font-bold uppercase tracking-wider text-primary opacity-60">Focus Task</span>
                <p className={`font-display font-bold text-xl md:text-2xl ${
                  todayGoalCompleted ? "line-through opacity-55 text-on-surface-variant" : "text-[#0A0737]"
                }`}>
                  {todayGoal}
                </p>
              </div>
            </div>

            {/* Achievement Spark */}
            {todayGoalCompleted && (
              <span className="text-4xl animate-bounce shrink-0">🌟</span>
            )}
          </div>
        </div>

        {/* Mood Check-In Widget */}
        <div className="flex flex-col gap-sm">
          <h3 className="font-display font-bold text-lg md:text-xl text-[#0A0737] flex items-center gap-2">
            <span>🧠</span> How are you feeling right now?
          </h3>

          {selectedMood ? (
            <div className="bg-white border border-[#EBE9FE] rounded-[32px] p-xl text-center flex flex-col items-center justify-center gap-sm animate-breathe">
              <span className="text-7xl">
                {moods.find(m => m.type === selectedMood)?.emoji}
              </span>
              <h4 className="font-display font-bold text-2xl text-[#0A0737]">
                Logged feeling "{moods.find(m => m.type === selectedMood)?.label}"!
              </h4>
              <p className="text-sm font-medium text-on-surface-variant">
                Your teacher has been notified of your status. Thank you for checking in!
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-sm">
              {moods.map((mood) => (
                <button
                  key={mood.type}
                  onClick={() => handleMoodSelect(mood.type)}
                  className={`w-full py-6 rounded-[24px] border-2 cursor-pointer transition-all hover:scale-[1.03] active:scale-[0.97] flex flex-col items-center justify-center gap-2 ${mood.color} shadow-sm`}
                >
                  <span className="text-4xl md:text-5xl leading-none">{mood.emoji}</span>
                  <span className="text-xs uppercase font-bold tracking-wider text-on-surface">
                    {mood.label}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Simplified View support banner */}
        {simplifiedLayout && (
          <div className="bg-[#eff4ff] border border-outline-variant/10 p-sm rounded-2xl text-center text-xs font-semibold text-primary">
            ℹ️ You are in Simplified Layout mode for focused learning.
          </div>
        )}

      </div>
    </StudentShell>
  );
}
