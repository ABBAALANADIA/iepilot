"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useIePilot } from "@/context/IePilotContext";
import ShellLayout from "@/components/ShellLayout";

function ReportsContent() {
  const { students, currentUser } = useIePilot();
  const searchParams = useSearchParams();
  const preselectedStudent = searchParams.get("student") || "";
  const [selectedStudent, setSelectedStudent] = useState(preselectedStudent || (students[0]?.id || "leo-martinez"));

  useEffect(() => {
    if (preselectedStudent) {
      setSelectedStudent(preselectedStudent);
    }
  }, [preselectedStudent]);

  const [compilingType, setCompilingType] = useState<string | null>(null);
  const [compiledReport, setCompiledReport] = useState<{ title: string; text: string } | null>(null);

  const studentObj = students.find((s) => s.id === selectedStudent) || students[0];

  const handleCompile = (type: string) => {
    setCompilingType(type);
    setCompiledReport(null);

    // Simulate AI compiling
    setTimeout(() => {
      setCompilingType(null);
      let reportTitle = "";
      let reportText = "";

      if (type === "quarterly") {
        reportTitle = `Quarterly Progress Report: ${studentObj.name}`;
        reportText = `**Student**: ${studentObj.name}\n**Grade**: ${studentObj.grade}\n**Reporting Period**: Q2 Progress Summary\n\n**Goal Progression Overview**:\n1. **${studentObj.goals[0]?.area || "Reading Comprehension"}**: Current progress is measured at ${studentObj.goals[0]?.current || 65}%. The student demonstrates positive engagement during small group sessions. Recommending continuance of accommodations: ${studentObj.accommodations[0]}.\n\n2. **Goal 2**: Current mastery is at ${studentObj.goals[1]?.current || 80}%. Met requirements in 4 out of 5 observed classroom trials.\n\n**Teacher Observations Summary**:\nObservations logged indicate stable self-regulation habits. Sensory breaks have been utilized in transitions effectively.`;
      } else if (type === "parent") {
        reportTitle = `Parent Summary: ${studentObj.name}`;
        reportText = `Hi there!\n\nHere is a quick update on how ${studentObj.name} is doing in class. We've seen some wonderful strides recently:\n\n- **Strengths**: ${studentObj.name} has been showing great use of ${studentObj.strengths[0].toLowerCase()} and ${studentObj.strengths[1].toLowerCase()} during our lessons.\n- **What we are working on**: Our current focus is identifying main themes in short texts. We are using ${studentObj.preferences[2]?.toLowerCase() || "visual tools"} to support this.\n- **Accommodations**: To help in class, we make sure to provide ${studentObj.accommodations[2] || "regular sensory breaks"}.\n\nThank you for your continued support at home!`;
      } else if (type === "meeting") {
        reportTitle = `IEP Meeting Notes Draft: ${studentObj.name}`;
        reportText = `**IEP Team Meeting Notes**\n**Date**: October 24\n**Attendees**: ${currentUser?.displayName || "Teacher"} (Special Education Teacher), Parents of ${studentObj.name}, Speech-Language Pathologist\n\n**Discussion Points**:\n- Reviewed current placement and academic performance. ${studentObj.name} shows high confidence in class.\n- Discussed accommodation tweaks. Extended test-taking time is working well.\n- Formulated next steps: Speech therapist to increase focus on articulation markers.\n\n**Next Review**: Annual IEP scheduled for October next year.`;
      } else {
        reportTitle = `Annual Review Draft: ${studentObj.name}`;
        reportText = `**Annual IEP Review & Recommendations**\n\n**Student**: ${studentObj.name}\n**Current Classifications**: ${studentObj.classification.join(", ")}\n\n**Yearly Progression Summary**:\nDuring this academic year, ${studentObj.name} has shown a completion rate of ${studentObj.progress}% on standard goals. Accommodations (including ${studentObj.accommodations.join(", ")}) were successfully implemented and are recommended to continue next year.\n\n**Proposed Goals for Next IEP Period**:\n- Increase independent reading stamina by 15% using text-to-speech tools.\n- Formulate speech markers with high clarity in small group exercises.`;
      }

      setCompiledReport({ title: reportTitle, text: reportText });
    }, 2000);
  };

  return (
    <ShellLayout title="Reports & Documents - IEPilot">
      <div className="pb-24 md:pb-0 animate-slide-up-fade">
        <div className="mb-lg flex flex-col sm:flex-row sm:items-center sm:justify-between gap-md">
          <div>
            <h2 className="font-display text-display text-on-surface mb-xs">Reports & Documents</h2>
            <p className="text-on-surface-variant font-body-md text-body-md">
              Generate and manage official documentation.
            </p>
          </div>

          {/* Student Selector */}
          <div className="relative">
            <select
              value={selectedStudent}
              onChange={(e) => setSelectedStudent(e.target.value)}
              className="bg-surface-container-high text-on-surface font-label-md px-4 py-2.5 rounded-full border-none focus:ring-2 focus:ring-primary shadow-sm h-11 cursor-pointer pr-10 appearance-none min-w-[200px]"
            >
              {students.map((s) => (
                <option key={s.id} value={s.id}>
                  For {s.name}
                </option>
              ))}
            </select>
            <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-on-surface-variant">
              arrow_drop_down
            </span>
          </div>
        </div>

        {/* Compile Modal/State Overlay */}
        {compilingType && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
            <div className="bg-surface rounded-3xl p-lg max-w-[380px] w-full mx-4 text-center flex flex-col items-center gap-md shadow-2xl border border-outline-variant/20">
              <span className="material-symbols-outlined text-5xl text-primary animate-spin">
                sync
              </span>
              <h3 className="font-headline-md text-on-surface font-bold">Compiling Report</h3>
              <p className="font-body-md text-on-surface-variant">
                The Pilot is gathering classroom evidence and observations to compile this draft...
              </p>
            </div>
          </div>
        )}

        {/* Compiled Output Section */}
        {compiledReport && (
          <div className="mb-lg bg-surface rounded-3xl p-md border-2 border-primary/20 shadow-lg relative overflow-hidden animate-in fade-in zoom-in duration-300">
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-2xl pointer-events-none"></div>
            
            <div className="flex justify-between items-center mb-md pb-xs border-b border-outline-variant/20 z-10 relative">
              <h3 className="font-headline-md text-[18px] text-primary font-bold">{compiledReport.title}</h3>
              <button
                onClick={() => setCompiledReport(null)}
                className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-surface-container transition-colors"
              >
                <span className="material-symbols-outlined text-[20px] text-on-surface-variant">close</span>
              </button>
            </div>

            <div className="bg-surface-container-low rounded-2xl p-md font-body-md text-on-surface-variant max-h-[300px] overflow-y-auto z-10 relative whitespace-pre-line leading-relaxed">
              {compiledReport.text}
            </div>

            <div className="mt-md flex justify-end gap-sm z-10 relative">
              <button
                onClick={() => {
                  navigator.clipboard.writeText(compiledReport.text);
                  alert("Report draft copied to clipboard!");
                }}
                className="bg-primary/10 text-primary font-label-md px-6 py-2.5 rounded-full hover:bg-primary/20 transition-colors h-11 flex items-center justify-center gap-2 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">content_copy</span>
                Copy Draft
              </button>
              <button
                onClick={() => alert("Printing report...")}
                className="bg-primary text-on-primary font-label-md px-6 py-2.5 rounded-full hover:bg-surface-tint transition-colors h-11 flex items-center justify-center gap-2 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">print</span>
                Print / Export
              </button>
            </div>
          </div>
        )}

        {/* Reports Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-md">
          {/* Card 1: Quarterly Progress */}
          <div className="bg-surface rounded-3xl p-md border border-outline-variant/10 shadow-[0px_4px_20px_rgba(109,94,249,0.08)] flex flex-col justify-between hover:shadow-lg transition-shadow">
            <div>
              <div className="flex justify-between items-start mb-sm">
                <div className="w-10 h-10 rounded-full bg-primary-container/20 flex items-center justify-center text-primary">
                  <span className="material-symbols-outlined text-[22px]">analytics</span>
                </div>
                <span className="bg-surface-container-high text-on-surface-variant font-label-sm text-label-sm px-3 py-1 rounded-full">
                  Due in 5 days
                </span>
              </div>
              <h3 className="font-headline-md text-headline-md text-on-surface mb-xs font-bold">Quarterly Progress</h3>
              <p className="font-body-md text-body-md text-on-surface-variant mb-md leading-relaxed">
                Summarize student progress against current IEP goals for the grading period.
              </p>
            </div>
            
            <div className="flex flex-col gap-sm mt-auto">
              <button
                onClick={() => handleCompile("quarterly")}
                className="w-full bg-primary text-on-primary font-label-md text-label-md py-3 rounded-full hover:opacity-90 transition-opacity min-h-[48px] flex items-center justify-center gap-2 cursor-pointer shadow-sm"
              >
                <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                  auto_awesome
                </span>
                Generate Draft
              </button>
              <div className="flex gap-sm">
                <button
                  onClick={() => handleCompile("quarterly")}
                  className="flex-1 bg-primary/10 text-primary font-label-md text-label-md py-2.5 rounded-full hover:bg-primary/20 transition-all min-h-[44px] cursor-pointer"
                >
                  Preview
                </button>
                <button
                  onClick={() => alert("Downloading PDF...")}
                  className="flex-1 bg-surface text-primary border border-outline-variant font-label-md text-label-md py-2.5 rounded-full hover:bg-surface-container-low transition-all min-h-[44px] cursor-pointer"
                >
                  Export PDF
                </button>
              </div>
            </div>
          </div>

          {/* Card 2: Parent Summary */}
          <div className="bg-surface rounded-3xl p-md border border-outline-variant/10 shadow-[0px_4px_20px_rgba(109,94,249,0.08)] flex flex-col justify-between hover:shadow-lg transition-shadow">
            <div>
              <div className="flex justify-between items-start mb-sm">
                <div className="w-10 h-10 rounded-full bg-secondary-container/30 flex items-center justify-center text-secondary">
                  <span className="material-symbols-outlined text-[22px]">family_restroom</span>
                </div>
              </div>
              <h3 className="font-headline-md text-headline-md text-on-surface mb-xs font-bold">Parent Summary</h3>
              <p className="font-body-md text-body-md text-on-surface-variant mb-md leading-relaxed">
                Create a jargon-free overview of achievements and focus areas for home communication.
              </p>
            </div>
            
            <div className="flex flex-col gap-sm mt-auto">
              <button
                onClick={() => handleCompile("parent")}
                className="w-full bg-primary text-on-primary font-label-md text-label-md py-3 rounded-full hover:opacity-90 transition-opacity min-h-[48px] flex items-center justify-center gap-2 cursor-pointer shadow-sm"
              >
                <span className="material-symbols-outlined text-[20px]">edit_document</span>
                Start Summary
              </button>
              <div className="flex gap-sm">
                <button
                  onClick={() => handleCompile("parent")}
                  className="flex-1 bg-primary/10 text-primary font-label-md text-label-md py-2.5 rounded-full hover:bg-primary/20 transition-all min-h-[44px] cursor-pointer"
                >
                  Preview
                </button>
                <button
                  onClick={() => alert("Downloading PDF...")}
                  className="flex-1 bg-surface text-primary border border-outline-variant font-label-md text-label-md py-2.5 rounded-full hover:bg-surface-container-low transition-all min-h-[44px] cursor-pointer"
                >
                  Export PDF
                </button>
              </div>
            </div>
          </div>

          {/* Card 3: Meeting Notes */}
          <div className="bg-surface rounded-3xl p-md border border-outline-variant/10 shadow-[0px_4px_20px_rgba(109,94,249,0.08)] flex flex-col justify-between hover:shadow-lg transition-shadow">
            <div>
              <div className="flex justify-between items-start mb-sm">
                <div className="w-10 h-10 rounded-full bg-tertiary-container/20 flex items-center justify-center text-tertiary">
                  <span className="material-symbols-outlined text-[22px]">groups</span>
                </div>
              </div>
              <h3 className="font-headline-md text-headline-md text-on-surface mb-xs font-bold">Meeting Notes</h3>
              <p className="font-body-md text-body-md text-on-surface-variant mb-md leading-relaxed">
                Compile and format notes from recent IEP team or parent-teacher meetings.
              </p>
            </div>
            
            <div className="flex flex-col gap-sm mt-auto">
              <button
                onClick={() => handleCompile("meeting")}
                className="w-full bg-primary/10 text-primary hover:bg-primary/20 font-label-md text-label-md py-3 rounded-full transition-all min-h-[48px] flex items-center justify-center gap-2 cursor-pointer shadow-sm"
              >
                <span className="material-symbols-outlined text-[20px]">mic</span>
                Transcribe Audio
              </button>
              <div className="flex gap-sm">
                <button
                  onClick={() => handleCompile("meeting")}
                  className="flex-1 bg-primary/10 text-primary font-label-md text-label-md py-2.5 rounded-full hover:bg-primary/20 transition-all min-h-[44px] cursor-pointer"
                >
                  Preview
                </button>
                <button
                  onClick={() => alert("Downloading PDF...")}
                  className="flex-1 bg-surface text-primary border border-outline-variant font-label-md text-label-md py-2.5 rounded-full hover:bg-surface-container-low transition-all min-h-[44px] cursor-pointer"
                >
                  Export PDF
                </button>
              </div>
            </div>
          </div>

          {/* Card 4: Annual Review */}
          <div className="bg-surface rounded-3xl p-md border border-primary/20 shadow-[0px_4px_20px_rgba(109,94,249,0.08)] flex flex-col justify-between hover:shadow-lg transition-shadow relative overflow-hidden">
            <div className="absolute -right-8 -top-8 w-32 h-32 bg-primary/5 rounded-full blur-2xl pointer-events-none"></div>
            
            <div>
              <div className="flex justify-between items-start mb-sm relative z-10">
                <div className="w-10 h-10 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center shadow-sm">
                  <span className="material-symbols-outlined text-[22px]">star</span>
                </div>
                <span className="bg-error-container text-on-error-container font-label-sm text-label-sm px-2.5 py-1 rounded-full flex items-center gap-1 font-semibold animate-pulse">
                  <span className="material-symbols-outlined text-[14px]">warning</span> Action Required
                </span>
              </div>
              <h3 className="font-headline-md text-headline-md text-on-surface mb-xs font-bold relative z-10">
                Annual Review
              </h3>
              <p className="font-body-md text-body-md text-on-surface-variant mb-md leading-relaxed relative z-10">
                Comprehensive yearly summary, including standardized testing, goal progression, and new proposals.
              </p>
            </div>
            
            <div className="flex flex-col gap-sm mt-auto relative z-10">
              <button
                onClick={() => handleCompile("annual")}
                className="w-full ai-gradient text-white font-label-md text-label-md py-3 rounded-full hover:opacity-90 transition-opacity shadow-md min-h-[48px] flex items-center justify-center gap-2 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                  auto_awesome
                </span>
                Compile Full Report
              </button>
              <div className="flex gap-sm">
                <button
                  onClick={() => handleCompile("annual")}
                  className="flex-1 bg-primary/10 text-primary font-label-md text-label-md py-2.5 rounded-full hover:bg-primary/20 transition-all min-h-[44px] cursor-pointer"
                >
                  Preview
                </button>
                <button
                  onClick={() => alert("Downloading PDF...")}
                  className="flex-1 bg-surface text-primary border border-outline-variant font-label-md text-label-md py-2.5 rounded-full hover:bg-surface-container-low transition-all min-h-[44px] cursor-pointer"
                >
                  Export PDF
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </ShellLayout>
  );
}

export default function ReportsPage() {
  return (
    <Suspense fallback={<div className="p-xl text-center font-body-lg text-primary">Loading reports...</div>}>
      <ReportsContent />
    </Suspense>
  );
}
