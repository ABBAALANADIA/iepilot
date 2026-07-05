"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useIePilot, Student } from "@/context/IePilotContext";
import ShellLayout from "@/components/ShellLayout";

export default function StudentsDirectoryPage() {
  const router = useRouter();
  const { students } = useIePilot();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<"all" | "attention" | "meeting">("all");

  const filteredStudents = students.filter((student) => {
    const matchesSearch = student.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      student.classification.some((c) => c.toLowerCase().includes(searchQuery.toLowerCase())) ||
      student.category.some((cat) => cat.toLowerCase().includes(searchQuery.toLowerCase()));

    if (activeFilter === "attention") {
      return matchesSearch && student.attentionNeeded;
    }
    if (activeFilter === "meeting") {
      return matchesSearch && student.meetingSoon;
    }
    return matchesSearch;
  });

  const getProgressStroke = (percentage: number) => {
    const radius = 15.9155;
    const circumference = 2 * Math.PI * radius; // ~100
    return {
      strokeDasharray: `${percentage}, 100`,
    };
  };

  return (
    <ShellLayout title="Student Directory - IEPilot">
      <div className="pb-24 md:pb-0 animate-slide-up-fade flex flex-col gap-lg">
        {/* Search & Filter Area */}
        <section className="flex flex-col gap-sm">
          {/* Search Bar */}
          <div className="relative w-full">
            <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-outline">
              search
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search students..."
              className="w-full bg-[#F1F5F9] focus:bg-white text-on-surface font-body-md pl-12 pr-4 py-3 rounded-full border-none focus:ring-2 focus:ring-primary focus:outline-none transition-all placeholder:text-outline shadow-sm h-[48px]"
            />
          </div>

          {/* Filter Chips */}
          <div className="flex gap-sm overflow-x-auto pb-xs scrollbar-hide snap-x">
            <button
              onClick={() => setActiveFilter("all")}
              className={`snap-start shrink-0 h-[36px] px-4 rounded-full font-label-md flex items-center gap-xs shadow-sm active:scale-95 transition-all cursor-pointer ${
                activeFilter === "all"
                  ? "bg-primary-container text-on-primary-container"
                  : "bg-surface-container-high text-on-surface-variant hover:bg-surface-container-highest"
              }`}
            >
              All
            </button>
            <button
              onClick={() => setActiveFilter("attention")}
              className={`snap-start shrink-0 h-[36px] px-4 rounded-full font-label-md flex items-center gap-xs shadow-sm active:scale-95 transition-all cursor-pointer ${
                activeFilter === "attention"
                  ? "bg-error-container text-on-error-container font-semibold"
                  : "bg-surface-container-high text-on-surface-variant hover:bg-surface-container-highest"
              }`}
            >
              Needs Attention
            </button>
            <button
              onClick={() => setActiveFilter("meeting")}
              className={`snap-start shrink-0 h-[36px] px-4 rounded-full font-label-md flex items-center gap-xs shadow-sm active:scale-95 transition-all cursor-pointer ${
                activeFilter === "meeting"
                  ? "bg-tertiary-container text-on-tertiary-container font-semibold"
                  : "bg-surface-container-high text-on-surface-variant hover:bg-surface-container-highest"
              }`}
            >
              Meeting Soon
            </button>
          </div>
        </section>

        {/* Student Directory Grid */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-md w-full">
          {filteredStudents.length > 0 ? (
            filteredStudents.map((student) => (
              <div
                key={student.id}
                onClick={() => router.push(`/students/${student.id}`)}
                className="bg-surface rounded-3xl border border-outline-variant/10 shadow-[0px_4px_20px_rgba(109,94,249,0.08)] p-md flex flex-col gap-md cursor-pointer hover:shadow-lg active:scale-[0.98] transition-all relative overflow-hidden group"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-transparent to-surface-container-low opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"></div>
                
                <div className="flex justify-between items-start z-10">
                  <div className="flex items-center gap-sm">
                    <img
                      className="w-[56px] h-[56px] rounded-full object-cover shadow-sm border border-outline-variant/20"
                      alt={student.name}
                      src={student.avatar}
                    />
                    <div className="flex flex-col">
                      <h3 className="font-headline-md text-headline-md text-on-surface">{student.name}</h3>
                      <p className="font-body-md text-on-surface-variant">
                        {student.grade} • {student.classification[0]}
                      </p>
                    </div>
                  </div>
                  
                  {/* Status Indicator */}
                  {student.attentionNeeded && (
                    <div className="w-3 h-3 rounded-full bg-error mt-2 shadow-[0_0_8px_rgba(186,26,26,0.4)]"></div>
                  )}
                  {student.meetingSoon && (
                    <span className="material-symbols-outlined text-tertiary-container mt-1" style={{ fontVariationSettings: "'FILL' 1" }}>
                      event_upcoming
                    </span>
                  )}
                </div>

                {/* Categories */}
                <div className="flex items-center gap-sm mt-xs z-10 flex-wrap">
                  {student.category.map((cat) => (
                    <div
                      key={cat}
                      className="h-[28px] px-3 rounded-full bg-surface-container-highest text-on-surface font-label-sm flex items-center"
                    >
                      {cat}
                    </div>
                  ))}
                </div>

                {/* Footer details & progress */}
                <div className="flex items-end justify-between mt-sm z-10">
                  <div className="flex flex-col gap-xs">
                    <span className="font-label-sm text-outline text-[11px] uppercase tracking-wide">Today's Goal</span>
                    <div className="flex items-center gap-xs">
                      {student.todayGoalCompleted ? (
                        <span className="material-symbols-outlined text-secondary text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                          check_circle
                        </span>
                      ) : (
                        <span className="material-symbols-outlined text-outline text-[20px]">
                          radio_button_unchecked
                        </span>
                      )}
                      <span className="font-body-md text-on-surface">{student.todayGoal}</span>
                    </div>
                  </div>
                  
                  {/* Progress Gauge */}
                  <div className="relative w-[64px] h-[64px] flex items-center justify-center">
                    <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                      <path
                        className="text-surface-container-highest"
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="3.8"
                      />
                      <path
                        className="text-secondary"
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                        fill="none"
                        stroke="currentColor"
                        strokeDasharray={getProgressStroke(student.progress).strokeDasharray}
                        strokeLinecap="round"
                        strokeWidth="3.8"
                      />
                    </svg>
                    <div className="absolute flex flex-col items-center justify-center">
                      <span className="font-headline-md text-label-md text-on-surface">{student.progress}%</span>
                    </div>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-2 text-center py-xl text-on-surface-variant font-body-lg">
              No students found matching "{searchQuery}"
            </div>
          )}
        </section>
      </div>
    </ShellLayout>
  );
}
