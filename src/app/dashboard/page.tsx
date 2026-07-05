"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useIePilot, Student } from "@/context/IePilotContext";
import ShellLayout from "@/components/ShellLayout";

export default function DashboardPage() {
  const router = useRouter();
  const { students, tasks, toggleTask, observations, currentUser, isLoading } = useIePilot();

  // Auth guard
  useEffect(() => {
    if (!isLoading && !currentUser) {
      router.push("/");
    }
  }, [isLoading, currentUser, router]);

  const firstName = currentUser?.displayName?.split(" ")[0] || "Teacher";

  // Find students that need attention or have updates
  const leo = students.find((s) => s.id === "leo-martinez") || students[0];
  const samir = students.find((s) => s.id === "samir-patel") || students[1];
  const maya = students.find((s) => s.id === "maya-johnson") || students[2];

  // Find the student with an upcoming meeting
  const upcomingStudent = students.find((s) => s.meetingSoon);
  
  // Compute display details for the upcoming review
  const upcomingReviewDetails = upcomingStudent 
    ? {
        name: upcomingStudent.name,
        initial: upcomingStudent.name.charAt(0).toUpperCase(),
        date: upcomingStudent.id === "maya-johnson" 
          ? "Oct 14" 
          : upcomingStudent.id === "emma-wilson" 
            ? "Oct 16" 
            : upcomingStudent.id === "liam-connor" 
              ? "Oct 15" 
              : "Oct 20",
        relative: upcomingStudent.id === "maya-johnson" 
          ? "in 2 days" 
          : upcomingStudent.id === "emma-wilson" 
            ? "in 4 days" 
            : upcomingStudent.id === "liam-connor" 
              ? "in 3 days" 
              : "soon",
        type: "Annual IEP Review",
        clickUrl: `/students/${upcomingStudent.id}`,
        cursorStyle: "cursor-pointer"
      }
    : {
        name: "No upcoming reviews",
        initial: "✓",
        date: "All set",
        relative: "0 scheduled",
        type: "All reviews up to date",
        clickUrl: "/students",
        cursorStyle: "cursor-pointer"
      };

  // Helper to draw progress ring SVG path
  const getProgressStroke = (percentage: number) => {
    const radius = 20;
    const circumference = 2 * Math.PI * radius; // ~125.6
    return {
      strokeDasharray: circumference,
      strokeDashoffset: circumference - (percentage / 100) * circumference,
    };
  };

  const handleCardClick = (id: string) => {
    router.push(`/students/${id}`);
  };

  return (
    <ShellLayout title="IEPilot - Home Dashboard">
      <div className="pb-24 md:pb-0 animate-slide-up-fade">
        {/* Greeting */}
        <div className="mb-lg">
          <h2 className="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-on-surface mb-xs">
            Good Morning {firstName} 👋
          </h2>
          <p className="font-body-md text-body-md text-on-surface-variant">
            Here is your co-pilot summary for today.
          </p>
        </div>

        {/* Today's Overview Chips */}
        <div className="flex flex-wrap gap-base mb-xl">
          <Link
            href="/students"
            className="bg-surface-container-high hover:bg-surface-container-highest transition-colors rounded-full px-4 py-2 flex items-center gap-2 ambient-shadow-lvl1 cursor-pointer"
          >
            <span className="material-symbols-outlined text-primary text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>
              group
            </span>
            <span className="font-label-md text-label-md text-on-surface">{students.length} Students</span>
          </Link>
          
          <Link
            href="/goals"
            className="bg-error-container hover:bg-error-container/80 transition-colors rounded-full px-4 py-2 flex items-center gap-2 ambient-shadow-lvl1 cursor-pointer"
          >
            <span className="material-symbols-outlined text-error text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>
              assignment_late
            </span>
            <span className="font-label-md text-label-md text-on-error-container">3 Goals Need Evidence</span>
          </Link>

          <Link
            href="/reports"
            className="bg-secondary-container hover:bg-secondary-container/80 transition-colors rounded-full px-4 py-2 flex items-center gap-2 ambient-shadow-lvl1 cursor-pointer"
          >
            <span className="material-symbols-outlined text-on-secondary-container text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>
              event
            </span>
            <span className="font-label-md text-label-md text-on-secondary-container">1 Meeting Tomorrow</span>
          </Link>
        </div>

        {/* Bento Grid Layout */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter">
          {/* Today's Tasks */}
          <section className="bg-surface rounded-3xl p-md border border-outline-variant/10 ambient-shadow-lvl1 flex flex-col gap-sm">
            <div className="flex items-center gap-2 mb-sm">
              <span className="material-symbols-outlined text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>
                checklist
              </span>
              <h3 className="font-headline-md text-headline-md text-on-surface">Today's Tasks</h3>
            </div>
            
            <div className="flex flex-col gap-base">
              {tasks.map((task) => (
                <label
                  key={task.id}
                  className="flex items-start gap-sm p-sm rounded-xl hover:bg-surface-container-low transition-colors cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={task.completed}
                    onChange={() => toggleTask(task.id)}
                    className="mt-1 rounded border-outline-variant text-primary focus:ring-primary h-5 w-5 bg-surface"
                  />
                  <div>
                    <p className={`font-body-md text-body-md leading-tight ${task.completed ? "line-through text-on-surface-variant/60" : "text-on-surface"}`}>
                      {task.text}
                    </p>
                    <p className="font-label-sm text-label-sm text-on-surface-variant mt-1">
                      {task.time}
                    </p>
                  </div>
                </label>
              ))}
            </div>
          </section>

          {/* Upcoming Reviews */}
          <section
            onClick={() => router.push(upcomingReviewDetails.clickUrl)}
            className={`bg-surface rounded-3xl p-md border border-outline-variant/10 ambient-shadow-lvl1 flex flex-col justify-between card-hover ${upcomingReviewDetails.cursorStyle}`}
          >
            <div className="flex justify-between items-center mb-sm">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-tertiary" style={{ fontVariationSettings: "'FILL' 1" }}>
                  schedule
                </span>
                <h3 className="font-headline-md text-headline-md text-on-surface">Upcoming Reviews</h3>
              </div>
              <span className="material-symbols-outlined text-on-surface-variant text-[20px]">arrow_forward_ios</span>
            </div>

            <div className="bg-surface-container-lowest rounded-2xl p-sm border border-outline-variant/30 flex justify-between items-center">
              <div className="flex items-center gap-sm">
                <div className="w-10 h-10 rounded-full bg-secondary-container flex items-center justify-center text-on-secondary-container font-headline-md">
                  {upcomingReviewDetails.initial}
                </div>
                <div>
                  <p className="font-body-md text-body-md font-medium text-on-surface">{upcomingReviewDetails.name}</p>
                  <p className="font-label-sm text-label-sm text-on-surface-variant">{upcomingReviewDetails.type}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-body-md text-body-md text-on-surface">{upcomingReviewDetails.date}</p>
                <p className={`font-label-sm text-label-sm ${upcomingStudent ? "text-error" : "text-secondary"}`}>
                  {upcomingReviewDetails.relative}
                </p>
              </div>
            </div>
          </section>

          {/* Recent AI Suggestions */}
          <section className="bg-surface rounded-3xl p-md border border-outline-variant/10 ambient-shadow-lvl1 flex flex-col gap-sm md:col-span-2 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-2xl -mr-10 -mt-10 pointer-events-none"></div>
            
            <div className="flex items-center gap-2 mb-sm relative z-10">
              <span className="material-symbols-outlined text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>
                auto_awesome
              </span>
              <h3 className="font-headline-md text-headline-md text-on-surface">Recent AI Suggestions</h3>
            </div>
            
            <div className="bg-surface-container-low rounded-2xl p-sm flex flex-col md:flex-row gap-sm items-start md:items-center justify-between relative z-10">
              <p className="font-body-md text-body-md text-on-surface max-w-[80%]">
                "Based on Leo's recent observation notes, consider updating his sensory break frequency goal to 'every 45 minutes'."
              </p>
              <Link
                href="/goals"
                className="bg-primary/10 hover:bg-primary/20 text-primary font-label-md text-label-md px-4 py-2 rounded-full whitespace-nowrap transition-colors h-12 min-w-[120px] flex items-center justify-center"
              >
                Review Goal
              </Link>
            </div>
          </section>

          {/* Student Highlights (Memory Cards) */}
          <section className="md:col-span-2 mt-sm">
            <div className="flex items-center gap-2 mb-md">
              <span className="material-symbols-outlined text-secondary" style={{ fontVariationSettings: "'FILL' 1" }}>
                star
              </span>
              <h3 className="font-headline-md text-headline-md text-on-surface">Student Highlights</h3>
            </div>
            
            <div className="flex gap-gutter overflow-x-auto pb-sm snap-x no-scrollbar">
              {students.map((student) => {
                const strokeData = getProgressStroke(student.progress);
                return (
                  <div
                    key={student.id}
                    onClick={() => handleCardClick(student.id)}
                    className="min-w-[290px] bg-surface rounded-3xl p-md border border-outline-variant/10 ambient-shadow-lvl1 snap-start card-hover cursor-pointer shrink-0"
                  >
                    <div className="flex justify-between items-start mb-sm">
                      <div>
                        <p className="font-headline-md text-headline-md text-on-surface">{student.name}</p>
                        <div className="bg-surface-container-high text-on-surface-variant font-label-sm text-label-sm px-2.5 py-1 rounded-full inline-block mt-2">
                          {student.category[0]}
                        </div>
                      </div>
                      
                      {/* SVG Progress Ring */}
                      <div className="relative w-12 h-12">
                        <svg className="w-12 h-12 transform -rotate-90">
                          <circle
                            className="text-surface-container-high"
                            cx="24"
                            cy="24"
                            fill="transparent"
                            r="20"
                            stroke="currentColor"
                            strokeWidth="4"
                          />
                          <circle
                            className="text-secondary"
                            cx="24"
                            cy="24"
                            fill="transparent"
                            r="20"
                            stroke="currentColor"
                            strokeDasharray={strokeData.strokeDasharray}
                            strokeDashoffset={strokeData.strokeDashoffset}
                            strokeWidth="4"
                          />
                        </svg>
                        <div className="absolute inset-0 flex items-center justify-center">
                          <span className="font-label-sm text-[11px] font-bold text-secondary">
                            {student.progress}%
                          </span>
                        </div>
                      </div>
                    </div>
                    <p className="font-body-md text-body-md text-on-surface-variant line-clamp-2">
                      {student.id === "leo-martinez"
                        ? "Great progress on self-regulation techniques this week."
                        : student.id === "maya-johnson"
                        ? "Needs 2 more observation logs for articulation goal."
                        : "Consistently checks planner before class transitions."}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </ShellLayout>
  );
}
