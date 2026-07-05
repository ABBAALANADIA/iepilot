"use client";

import React, { useState } from "react";
import { useIePilot } from "@/context/IePilotContext";
import ShellLayout from "@/components/ShellLayout";

export default function GoalsProgressPage() {
  const { students } = useIePilot();
  const [selectedStudentId, setSelectedStudentId] = useState<string>("all");

  const getProgressStroke = (percentage: number) => {
    const radius = 40;
    const circumference = 2 * Math.PI * radius; // ~251.2
    return {
      strokeDasharray: circumference,
      strokeDashoffset: circumference - (percentage / 100) * circumference,
    };
  };

  const selectedStudent = students.find((s) => s.id === selectedStudentId);
  const activeGoals = selectedStudent
    ? selectedStudent.goals
    : students.flatMap((s) => s.goals.map((g) => ({ ...g, studentName: s.name })));

  return (
    <ShellLayout title="Goals & Progress - IEPilot">
      <div className="pb-24 md:pb-0 animate-slide-up-fade">
        <div className="mb-lg flex flex-col sm:flex-row sm:items-center sm:justify-between gap-md">
          <div>
            <h2 className="font-display text-display text-on-surface mb-xs">Goal Progress</h2>
            <p className="font-body-md text-body-md text-on-surface-variant">
              Tracking milestones and IEP progress metrics.
            </p>
          </div>
          
          {/* Dropdown Selector */}
          <div className="relative">
            <select
              value={selectedStudentId}
              onChange={(e) => setSelectedStudentId(e.target.value)}
              className="bg-surface-container-high text-on-surface font-label-md px-4 py-2.5 rounded-full border-none focus:ring-2 focus:ring-primary shadow-sm h-11 cursor-pointer pr-10 appearance-none min-w-[200px]"
            >
              <option value="all">All Students</option>
              {students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
            <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-on-surface-variant">
              arrow_drop_down
            </span>
          </div>
        </div>

        {/* Goals Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-md">
          {activeGoals.map((goal: any, index) => {
            const strokeData = getProgressStroke(goal.current);
            const trend = goal.current >= 75 ? "up" : goal.current <= 30 ? "down" : "flat";
            const confidence = goal.current >= 75 ? "High" : goal.current <= 30 ? "Needs Attention" : "Moderate";

            return (
              <div
                key={goal.id || index}
                className="bg-surface rounded-3xl border border-outline-variant/10 shadow-[0px_4px_20px_rgba(109,94,249,0.08)] p-md transition-all hover:shadow-lg flex flex-col justify-between"
              >
                <div>
                  <div className="flex justify-between items-start mb-md">
                    <div>
                      <div
                        className={`inline-flex items-center gap-2 px-3 py-1 rounded-full mb-3 font-label-sm text-label-sm ${
                          confidence === "High"
                            ? "bg-secondary-container text-on-secondary-container"
                            : confidence === "Needs Attention"
                            ? "bg-error-container text-on-error-container"
                            : "bg-tertiary-fixed text-on-tertiary-fixed-variant"
                        }`}
                      >
                        <span className="material-symbols-outlined text-[16px]">
                          {confidence === "High" ? "check_circle" : confidence === "Needs Attention" ? "warning" : "info"}
                        </span>
                        <span>{confidence} Confidence</span>
                      </div>
                      
                      {goal.studentName && (
                        <p className="font-label-sm text-outline text-[11px] uppercase tracking-wider mb-1">
                          {goal.studentName}
                        </p>
                      )}
                      
                      <h3 className="font-headline-md text-headline-md text-on-surface">{goal.area}</h3>
                    </div>
                  </div>

                  <p className="font-body-md text-on-surface-variant mb-md leading-relaxed">
                    {goal.description}
                  </p>

                  <div className="flex items-center justify-between mb-lg">
                    {/* Progress Ring */}
                    <div className="relative w-24 h-24">
                      <svg className="w-full h-full" viewBox="0 0 100 100">
                        <circle
                          className="text-surface-variant stroke-current"
                          cx="50"
                          cy="50"
                          fill="transparent"
                          r="40"
                          strokeWidth="8"
                        ></circle>
                        <circle
                          className={`stroke-current progress-ring__circle ${
                            goal.color === "primary" ? "text-primary" : goal.color === "secondary" ? "text-secondary" : "text-tertiary"
                          }`}
                          cx="50"
                          cy="50"
                          fill="transparent"
                          r="40"
                          strokeDasharray={strokeData.strokeDasharray}
                          strokeDashoffset={strokeData.strokeDashoffset}
                          strokeLinecap="round"
                          strokeWidth="8"
                        ></circle>
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="font-headline-md text-headline-md text-on-surface">{goal.current}%</span>
                      </div>
                    </div>

                    <div className="flex flex-col gap-3 text-right">
                      <div>
                        <p className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider text-[10px]">
                          Trend
                        </p>
                        <div
                          className={`flex items-center justify-end gap-1 font-semibold ${
                            trend === "up" ? "text-secondary" : trend === "down" ? "text-error" : "text-on-surface-variant"
                          }`}
                        >
                          <span className="material-symbols-outlined text-[20px]">
                            {trend === "up" ? "trending_up" : trend === "down" ? "trending_down" : "trending_flat"}
                          </span>
                          <span className="font-label-md text-label-md">
                            {trend === "up" ? "+5%" : trend === "down" ? "-2%" : "Stable"}
                          </span>
                        </div>
                      </div>
                      <div>
                        <p className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider text-[10px]">
                          Evidence
                        </p>
                        <p className="font-label-md text-label-md text-on-surface">
                          {goal.current >= 75 ? "12 Artifacts" : goal.current <= 30 ? "2 Observations" : "4 Artifacts"}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Suggested Next Activity (AI Action) */}
                <div className="bg-surface-container rounded-2xl p-sm flex items-center justify-between mt-sm border border-outline-variant/10">
                  <div className="flex items-center gap-sm">
                    <div className="w-8 h-8 rounded-full bg-primary-container flex items-center justify-center text-on-primary-container shrink-0">
                      <span className="material-symbols-outlined text-[18px]">auto_awesome</span>
                    </div>
                    <div>
                      <p className="font-label-sm text-label-sm text-on-surface-variant text-[10px]">Suggested Activity</p>
                      <p className="font-label-md text-label-md text-on-surface font-semibold text-[14px]">
                        {goal.area.includes("Reading")
                          ? "Sight Word Flashcards"
                          : goal.area.includes("Math")
                          ? "Math Word Scavenger Hunt"
                          : goal.area.includes("Language")
                          ? "Picture Description Task"
                          : "Visual planner review"}
                      </p>
                    </div>
                  </div>
                  <button className="w-10 h-10 rounded-full bg-surface text-primary shadow-sm flex items-center justify-center hover:bg-surface-container-highest transition-colors active:scale-95 cursor-pointer">
                    <span className="material-symbols-outlined">play_arrow</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </ShellLayout>
  );
}
