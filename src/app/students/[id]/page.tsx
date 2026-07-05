"use client";

import React from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useIePilot } from "@/context/IePilotContext";
import ShellLayout from "@/components/ShellLayout";

export default function StudentProfilePage() {
  const params = useParams();
  const router = useRouter();
  const { students, observations } = useIePilot();

  const id = params.id as string;
  const student = students.find((s) => s.id === id);

  if (!student) {
    return (
      <ShellLayout title="Student Not Found" showBack backUrl="/students">
        <div className="text-center py-xl">
          <h2 className="font-headline-lg text-on-surface mb-md">Student Not Found</h2>
          <p className="font-body-md text-on-surface-variant mb-lg">
            We couldn't find a student profile matching "{id}".
          </p>
          <Link href="/students" className="bg-primary text-on-primary px-6 py-2.5 rounded-full font-label-md">
            Back to Directory
          </Link>
        </div>
      </ShellLayout>
    );
  }

  // Draw progress ring svg path
  const getProgressStroke = (percentage: number) => {
    const radius = 40;
    const circumference = 2 * Math.PI * radius; // ~251.2
    return {
      strokeDasharray: circumference,
      strokeDashoffset: circumference - (percentage / 100) * circumference,
    };
  };

  return (
    <ShellLayout title={`${student.name} Profile`} showBack backUrl="/students">
      <div className="animate-slide-up-fade flex flex-col gap-lg pb-24 md:pb-0">
        
        {/* Header Profile Section */}
        <section className="relative rounded-3xl overflow-hidden shadow-[0px_4px_20px_rgba(109,94,249,0.08)] bg-surface min-h-[260px] flex flex-col justify-end p-lg">
          <div
            className="absolute inset-0 bg-cover bg-center opacity-30"
            style={{
              backgroundImage:
                "url('https://lh3.googleusercontent.com/aida-public/AB6AXuA0sUhR7Ge2wgJOXqsNAGVW17TKqabdXhsrNXs3jt2Ff4ODbsRHmEVJUmkmMzZ1Jjq1DAr-NcYCc840Le6_F_WJC3A4bVC21y_N94vssvhrvZCsLivL5M7KRaeAt_owgeLpu-JGw9alrnyMd-n05JaHyiepKhb6BL3-SqRxlIZMGxsBhWK4GH5MeIoXZFEuHeogclYal_hWW5Vmba6afStEy7ekOAZ_XxnVRkrmDA6LaWhZC8lzsX1zNwqfq1cnlO-ffuRmo5RsmzNZ')",
            }}
          ></div>
          <div className="absolute inset-0 bg-gradient-to-t from-surface via-surface/85 to-transparent"></div>
          
          <div className="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-md">
            <div className="flex items-end gap-md">
              <div className="w-24 h-24 md:w-32 md:h-32 rounded-2xl bg-surface-container overflow-hidden shadow-lg border-4 border-surface shrink-0">
                <img className="w-full h-full object-cover" alt={student.name} src={student.avatar} />
              </div>
              <div className="pb-2">
                <h2 className="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-on-surface mb-1">
                  {student.name}
                </h2>
                <p className="font-body-md text-body-md text-on-surface-variant">
                  {student.grade} • Age {student.age}
                </p>
              </div>
            </div>
            
            <div className="flex gap-sm w-full md:w-auto">
              <Link
                href={`/reports?student=${student.id}`}
                className="flex-1 md:flex-none h-12 px-6 rounded-full bg-primary text-on-primary font-label-md text-label-md shadow-md hover:opacity-90 transition-opacity active:scale-[0.98] flex items-center justify-center gap-2"
              >
                <span className="material-symbols-outlined text-[20px]">description</span>
                Generate Report
              </Link>
              <Link
                href={`/capture?student=${student.id}`}
                className="w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center shadow-sm hover:bg-primary/20 transition-colors active:scale-[0.98]"
              >
                <span className="material-symbols-outlined">add_circle</span>
              </Link>
            </div>
          </div>
        </section>

        {/* Bento Grid Layout */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-md">
          {/* Details Column */}
          <div className="flex flex-col gap-md">
            
            {/* Status Card */}
            <div className="bg-surface rounded-3xl p-md border border-outline-variant/10 shadow-[0px_4px_20px_rgba(109,94,249,0.08)]">
              <h3 className="font-headline-md text-headline-md text-on-surface mb-md">Overview</h3>
              
              <div className="flex flex-col gap-sm mb-md">
                <span className="font-label-sm text-label-sm text-outline uppercase tracking-wider text-[11px]">
                  Classification
                </span>
                <div className="flex flex-wrap gap-2">
                  {student.classification.map((c) => (
                    <span
                      key={c}
                      className="px-3 py-1 rounded-full bg-surface-container-highest text-on-surface font-label-sm text-label-sm"
                    >
                      {c}
                    </span>
                  ))}
                </div>
              </div>
              
              <div className="flex flex-col gap-sm">
                <span className="font-label-sm text-label-sm text-outline uppercase tracking-wider text-[11px]">
                  Accommodations
                </span>
                <ul className="flex flex-col gap-2">
                  {student.accommodations.map((acc, index) => (
                    <li key={index} className="flex items-start gap-2 font-body-md text-body-md text-on-surface-variant">
                      <span className="material-symbols-outlined text-[20px] text-primary mt-[2px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                        check_circle
                      </span>
                      <span>{acc}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Student & Parent Portal Connection Card */}
            <div className="bg-surface rounded-3xl p-md border border-outline-variant/10 shadow-[0px_4px_20px_rgba(109,94,249,0.08)] flex flex-col gap-sm">
              <h3 className="font-headline-md text-headline-md text-on-surface">Portal Connection</h3>
              
              <div className="bg-surface-container-low p-sm rounded-2xl flex flex-col gap-xs text-left">
                <span className="text-[10px] font-bold uppercase tracking-wider text-primary">Student Invite Code</span>
                <span className="font-display font-bold text-2xl tracking-[2px] text-primary">
                  {({
                    "leo-martinez": "111111",
                    "maya-johnson": "222222",
                    "samir-patel": "333333",
                    "aiden-brooks": "444444",
                    "liam-connor": "555551",
                    "sophia-taylor": "555552",
                    "jackson-davis": "555553",
                    "emma-wilson": "555554",
                    "noah-martinez": "555555",
                    "olivia-smith": "555556"
                  } as Record<string, string>)[student.id] || "Pending"}
                </span>
                <p className="text-[11px] font-medium text-on-surface-variant leading-normal mt-1">
                  Share this code with the student to log in at <Link href="/student" className="text-primary hover:underline">/student</Link>.
                </p>
              </div>

              <div className="flex flex-col gap-2 w-full">
                <Link
                  href={`/parent/${student.id}`}
                  className="w-full h-11 rounded-xl bg-primary/10 hover:bg-primary/20 text-primary font-label-md text-xs flex items-center justify-center gap-1.5 transition-colors border-none"
                >
                  <span className="material-symbols-outlined text-[16px]">parents</span>
                  View Parent Portal
                </Link>
              </div>
            </div>

            {/* Progress Ring Card */}
            <div className="bg-surface rounded-3xl p-md border border-outline-variant/10 shadow-[0px_4px_20px_rgba(109,94,249,0.08)] flex flex-col items-center text-center">
              <h3 className="font-headline-md text-headline-md text-on-surface mb-sm w-full text-left">
                Overall Progress
              </h3>
              
              <div className="relative w-32 h-32 my-sm">
                <svg className="w-full h-full" viewBox="0 0 100 100">
                  {/* Background circle */}
                  <circle
                    className="text-surface-container-high stroke-current"
                    cx="50"
                    cy="50"
                    fill="transparent"
                    r="40"
                    strokeWidth="8"
                  ></circle>
                  {/* Progress circle */}
                  <circle
                    className="text-secondary stroke-current progress-ring__circle"
                    cx="50"
                    cy="50"
                    fill="transparent"
                    r="40"
                    strokeDasharray={getProgressStroke(student.progress).strokeDasharray}
                    strokeDashoffset={getProgressStroke(student.progress).strokeDashoffset}
                    strokeLinecap="round"
                    strokeWidth="8"
                  ></circle>
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="font-display text-[28px] font-bold text-on-surface leading-none">
                    {student.progress}%
                  </span>
                  <span className="font-label-sm text-label-sm text-on-surface-variant mt-1">
                    On Track
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Main Content Column (Spans 2) */}
          <div className="md:col-span-2 flex flex-col gap-md">
            
            {/* Current Goals */}
            <div className="bg-surface rounded-3xl p-md border border-outline-variant/10 shadow-[0px_4px_20px_rgba(109,94,249,0.08)]">
              <div className="flex justify-between items-center mb-md">
                <h3 className="font-headline-md text-headline-md text-on-surface">Active IEP Goals</h3>
                <Link href="/goals" className="text-primary font-label-md text-label-md hover:underline">
                  View All
                </Link>
              </div>
              
              <div className="flex flex-col gap-md">
                {student.goals.map((goal) => (
                  <div
                    key={goal.id}
                    className="flex flex-col gap-2 p-sm rounded-xl hover:bg-surface-container-low transition-colors cursor-pointer"
                  >
                    <div className="flex justify-between items-start">
                      <span className={`font-label-sm text-label-sm uppercase tracking-wider text-[11px] font-semibold ${
                        goal.color === "primary" ? "text-primary" : goal.color === "secondary" ? "text-secondary" : "text-tertiary"
                      }`}>
                        {goal.area}
                      </span>
                      <span className="font-label-sm text-label-sm text-on-surface-variant">
                        Target: {goal.target}
                      </span>
                    </div>
                    <p className="font-body-md text-body-md text-on-surface mb-1">
                      {goal.description}
                    </p>
                    <div className="w-full h-2 bg-surface-container-high rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          goal.color === "primary" ? "bg-primary" : goal.color === "secondary" ? "bg-secondary" : "bg-tertiary"
                        }`}
                        style={{ width: `${goal.current}%` }}
                      ></div>
                    </div>
                    <span className="font-label-sm text-label-sm text-on-surface-variant text-right">
                      Current: {goal.current}%
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Traits Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-md">
              <div className="bg-surface rounded-3xl p-md border border-outline-variant/10 shadow-[0px_4px_20px_rgba(109,94,249,0.08)]">
                <h3 className="font-headline-md text-headline-md text-on-surface mb-sm">Strengths</h3>
                <div className="flex flex-wrap gap-2">
                  {student.strengths.map((str) => (
                    <span
                      key={str}
                      className="px-3 py-1.5 rounded-full border border-outline-variant text-on-surface-variant font-label-sm text-label-sm"
                    >
                      {str}
                    </span>
                  ))}
                </div>
              </div>
              
              <div className="bg-surface rounded-3xl p-md border border-outline-variant/10 shadow-[0px_4px_20px_rgba(109,94,249,0.08)]">
                <h3 className="font-headline-md text-headline-md text-on-surface mb-sm">Preferences</h3>
                <div className="flex flex-wrap gap-2">
                  {student.preferences.map((pref) => (
                    <span
                      key={pref}
                      className="px-3 py-1.5 rounded-full bg-surface-container text-on-surface font-label-sm text-label-sm flex items-center gap-1"
                    >
                      <span className="material-symbols-outlined text-[16px]">
                        {pref.includes("Auditory")
                          ? "headphones"
                          : pref.includes("Groups")
                          ? "groups"
                          : "draw"}
                      </span>
                      {pref}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Observations & Portal Reflections Feed */}
            <div className="bg-surface rounded-3xl p-md border border-outline-variant/10 shadow-[0px_4px_20px_rgba(109,94,249,0.08)]">
              <div className="flex justify-between items-center mb-md">
                <h3 className="font-headline-md text-headline-md text-on-surface">Recent Observations & Logs</h3>
                <Link href={`/capture?student=${student.id}`} className="text-primary font-label-md text-label-md hover:underline">
                  Add Log
                </Link>
              </div>

              {observations.filter(o => o.studentId === student.id).length === 0 ? (
                <p className="font-body-md text-body-md text-on-surface-variant text-center py-md">
                  No observations or portal logs recorded yet.
                </p>
              ) : (
                <div className="flex flex-col gap-sm">
                  {observations
                    .filter(o => o.studentId === student.id)
                    .slice(0, 4)
                    .map((obs) => (
                      <div 
                        key={obs.id} 
                        className="p-sm rounded-2xl bg-surface-container-low border border-outline-variant/5 text-left flex flex-col gap-xs"
                      >
                        <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-wider text-outline">
                          <span>{obs.category}</span>
                          <span>{obs.timestamp}</span>
                        </div>
                        <p className="font-body-md text-sm text-on-surface leading-relaxed">
                          {obs.text}
                        </p>
                        <span className="text-[10px] font-semibold text-primary/80 self-end">
                          Logged by: {obs.author}
                        </span>
                      </div>
                    ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </ShellLayout>
  );
}
