"use client";

import React, { useState } from "react";
import StudentShell from "@/components/StudentShell";
import { useStudentPortal } from "@/context/StudentPortalContext";

export default function StudentGoalsPage() {
  const { studentProfile, accessibilityProfile, goals } = useStudentPortal();

  // Carousel index for simplified layout
  const [activeGoalIndex, setActiveGoalIndex] = useState(0);

  if (!studentProfile || !accessibilityProfile) return null;

  const { simplifiedLayout, visualSupports } = accessibilityProfile;

  // Fallback if no goals are retrieved yet (e.g. loading or seed mismatch)
  const displayGoals = goals.length > 0 ? goals : [
    {
      id: "mock-1",
      area: "Reading Comprehension",
      description: "Leo will identify the main idea and supporting details in 4 out of 5 trials.",
      target: "80%",
      current: 65,
      color: "primary" as const
    }
  ];

  // Helper: map percentage (0-100) to stars (0-5)
  const renderStars = (current: number) => {
    const starCount = Math.round((current / 100) * 5);
    return (
      <div className="flex gap-xs items-center justify-center my-md">
        {[1, 2, 3, 4, 5].map((s) => (
          <span 
            key={s} 
            className={`text-5xl transition-all duration-300 ${
              s <= starCount ? "text-[#FFB74D] scale-110 drop-shadow-sm" : "text-outline-variant/30"
            }`}
          >
            ★
          </span>
        ))}
      </div>
    );
  };

  const getEncouragementText = (current: number) => {
    if (current >= 90) return "Incredible job! You've almost mastered this! 🏆";
    if (current >= 75) return "Fantastic progress! Keep shining bright! 🌟";
    if (current >= 50) return "You're more than halfway there! You've got this! 🎉";
    if (current >= 30) return "Making steady progress. Every step counts! 🚀";
    return "Let's keep working hard together! 🧸";
  };

  const handleNext = () => {
    setActiveGoalIndex((prev) => (prev + 1) % displayGoals.length);
  };

  const handlePrev = () => {
    setActiveGoalIndex((prev) => (prev - 1 + displayGoals.length) % displayGoals.length);
  };

  return (
    <StudentShell>
      <div className="flex flex-col gap-lg select-none pb-md">
        
        {/* Banner header */}
        <div className="flex flex-col gap-xs text-left">
          <h2 className="font-display font-bold text-2xl text-[#0A0737] flex items-center gap-xs">
            <span>🎯</span> My Learning Goals
          </h2>
          <p className="text-sm text-on-surface-variant">
            See how much you are learning and growing every day!
          </p>
        </div>

        {/* Carousel View (Simplified layout - focus on 1 goal at a time) */}
        {simplifiedLayout ? (
          <div className="flex flex-col gap-md">
            
            {/* Goal card */}
            <div className="bg-white border-2 border-primary/25 rounded-[32px] p-lg md:p-xl shadow-sm text-center flex flex-col gap-md relative">
              <span className="absolute top-4 right-6 text-xs font-bold uppercase tracking-wider text-primary opacity-60">
                Goal {activeGoalIndex + 1} of {displayGoals.length}
              </span>

              <div className="flex flex-col gap-xs mt-2">
                <span className="w-fit mx-auto px-4 py-1.5 rounded-full bg-[#EBE9FE] text-primary font-bold text-sm tracking-wide uppercase">
                  {displayGoals[activeGoalIndex].area}
                </span>
                <p className="font-display font-bold text-xl md:text-2xl text-[#0A0737] px-md leading-relaxed">
                  {displayGoals[activeGoalIndex].description}
                </p>
              </div>

              {/* Progress Display */}
              <div className="my-sm">
                {visualSupports ? (
                  renderStars(displayGoals[activeGoalIndex].current)
                ) : (
                  <div className="flex flex-col gap-2 max-w-[400px] mx-auto">
                    <div className="w-full bg-surface-container rounded-full h-6 overflow-hidden border border-outline-variant/30">
                      <div 
                        className="bg-primary h-full rounded-full transition-all duration-500" 
                        style={{ width: `${displayGoals[activeGoalIndex].current}%` }}
                      ></div>
                    </div>
                    <div className="flex justify-between text-xs font-bold text-outline uppercase tracking-wider px-1">
                      <span>Start</span>
                      <span>Progress: {displayGoals[activeGoalIndex].current}%</span>
                      <span>Target: {displayGoals[activeGoalIndex].target}</span>
                    </div>
                  </div>
                )}
                
                <p className="text-sm font-bold text-primary mt-4">
                  {getEncouragementText(displayGoals[activeGoalIndex].current)}
                </p>
              </div>
            </div>

            {/* Navigation buttons for Carousel */}
            {displayGoals.length > 1 && (
              <div className="flex justify-between items-center gap-md">
                <button
                  onClick={handlePrev}
                  className="flex-1 h-[56px] flex items-center justify-center gap-1 bg-surface-container hover:bg-surface-container-high rounded-full font-bold text-sm cursor-pointer border-none"
                >
                  <span className="material-symbols-outlined text-[20px]">arrow_back</span>
                  Previous
                </button>
                <button
                  onClick={handleNext}
                  className="flex-1 h-[56px] flex items-center justify-center gap-1 bg-[#6D5EF9] text-white rounded-full font-bold text-sm cursor-pointer border-none"
                >
                  Next
                  <span className="material-symbols-outlined text-[20px]">arrow_forward</span>
                </button>
              </div>
            )}

          </div>
        ) : (
          /* Standard Caseload Goals List (Multi-goal view) */
          <div className="flex flex-col gap-md">
            {displayGoals.map((goal) => (
              <div 
                key={goal.id}
                className="bg-white border border-outline-variant/20 rounded-[28px] p-6 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-md"
              >
                <div className="flex-1 flex flex-col gap-2 text-left">
                  <div className="flex items-center gap-xs">
                    <span className="px-3 py-1 rounded-full bg-[#EBE9FE] text-primary font-bold text-xs tracking-wide uppercase">
                      {goal.area}
                    </span>
                    <span className="text-xs font-bold text-outline-variant">➔ Target: {goal.target}</span>
                  </div>
                  <h4 className="font-display font-bold text-lg md:text-xl text-[#0A0737] leading-relaxed">
                    {goal.description}
                  </h4>
                </div>

                <div className="w-full md:w-[220px] flex flex-col gap-2 shrink-0">
                  <div className="flex justify-between text-xs font-bold text-outline-variant uppercase">
                    <span>Progress</span>
                    <span>{goal.current}%</span>
                  </div>
                  <div className="w-full bg-surface-container rounded-full h-4 overflow-hidden border border-outline-variant/20">
                    <div 
                      className="bg-primary h-full rounded-full transition-all duration-500" 
                      style={{ width: `${goal.current}%` }}
                    ></div>
                  </div>
                  <span className="text-[11px] font-semibold text-primary italic leading-none">
                    {getEncouragementText(goal.current)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

      </div>
    </StudentShell>
  );
}
