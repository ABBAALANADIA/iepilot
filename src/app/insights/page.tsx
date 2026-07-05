"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import ShellLayout from "@/components/ShellLayout";

export default function InsightsPage() {
  const router = useRouter();

  return (
    <ShellLayout title="AI Insights - IEPilot">
      <div className="pb-24 md:pb-0 animate-slide-up-fade">
        <div className="mb-8">
          <h2 className="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-primary flex items-center gap-2">
            <span
              className="material-symbols-outlined text-secondary text-3xl"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              auto_awesome
            </span>
            Your AI noticed...
          </h2>
          <p className="font-body-md text-body-md text-on-surface-variant mt-2">
            Here are proactive insights and suggested activities based on recent observations.
          </p>
        </div>

        {/* Bento Grid Layout for Insights */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Insight Card 1: Improving Rapidly */}
          <div className="bg-surface rounded-3xl p-6 border border-outline-variant/10 shadow-[0px_4px_20px_rgba(109,94,249,0.08)] flex flex-col relative overflow-hidden group hover:scale-[0.99] transition-transform duration-200">
            <div className="absolute -right-4 -top-4 w-24 h-24 bg-secondary-container rounded-full opacity-55 blur-2xl group-hover:scale-150 transition-transform duration-500"></div>
            <div className="flex items-start justify-between mb-4 relative z-10">
              <div className="w-12 h-12 bg-secondary-container text-on-secondary-container rounded-full flex items-center justify-center">
                <span
                  className="material-symbols-outlined text-2xl"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  trending_up
                </span>
              </div>
              <span className="px-3 py-1 bg-surface-container-high text-on-surface-variant rounded-full font-label-sm text-label-sm">
                Sarah M.
              </span>
            </div>
            <h3 className="font-headline-md text-headline-md text-on-surface mb-2 relative z-10 font-bold">
              Reading improving rapidly
            </h3>
            <p className="font-body-sm text-on-surface-variant mb-6 flex-1 relative z-10">
              Sarah has met her fluency goal for 3 consecutive sessions. She's showing increased confidence with
              multisyllabic words.
            </p>
            <div className="mt-auto relative z-10 pt-4 border-t border-outline-variant/30">
              <p className="font-label-sm text-label-sm text-primary mb-3 flex items-center gap-1">
                <span className="material-symbols-outlined text-[16px]">lightbulb</span>
                Recommended activity
              </p>
              <button
                onClick={() => router.push("/goals")}
                className="w-full py-3 bg-primary-container text-on-primary-container rounded-full font-label-md text-label-md hover:opacity-90 transition-opacity flex items-center justify-center gap-2 cursor-pointer"
              >
                Introduce Advanced Phonics Pack
                <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
              </button>
            </div>
          </div>

          {/* Insight Card 2: Plateaued */}
          <div className="bg-surface rounded-3xl p-6 border border-outline-variant/10 shadow-[0px_4px_20px_rgba(109,94,249,0.08)] flex flex-col relative overflow-hidden group hover:scale-[0.99] transition-transform duration-200">
            <div className="absolute -left-4 -bottom-4 w-32 h-32 bg-surface-container-highest rounded-full opacity-55 blur-2xl group-hover:scale-150 transition-transform duration-500"></div>
            <div className="flex items-start justify-between mb-4 relative z-10">
              <div className="w-12 h-12 bg-surface-container-high text-on-surface-variant rounded-full flex items-center justify-center">
                <span className="material-symbols-outlined text-2xl">trending_flat</span>
              </div>
              <span className="px-3 py-1 bg-surface-container-high text-on-surface-variant rounded-full font-label-sm text-label-sm">
                Leo D.
              </span>
            </div>
            <h3 className="font-headline-md text-headline-md text-on-surface mb-2 relative z-10 font-bold">
              Communication plateaued
            </h3>
            <p className="font-body-sm text-on-surface-variant mb-6 flex-1 relative z-10">
              Leo's use of expressive language markers has remained static over the last two weeks. He might need a new
              stimulus to encourage verbalization.
            </p>
            <div className="mt-auto relative z-10 pt-4 border-t border-outline-variant/30">
              <p className="font-label-sm text-label-sm text-primary mb-3 flex items-center gap-1">
                <span className="material-symbols-outlined text-[16px]">lightbulb</span>
                Recommended activity
              </p>
              <button
                onClick={() => router.push("/goals")}
                className="w-full py-3 bg-[#f1f5f9] text-primary rounded-full font-label-md text-label-md hover:bg-surface-container-highest transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                Try Peer-Pairing Exercise
                <span className="material-symbols-outlined text-[16px]">group_add</span>
              </button>
            </div>
          </div>

          {/* Insight Card 3: Needs Observation */}
          <div className="bg-surface rounded-3xl p-6 border border-outline-variant/10 shadow-[0px_4px_20px_rgba(109,94,249,0.08)] flex flex-col relative overflow-hidden md:col-span-2 group hover:scale-[0.99] transition-transform duration-200 border-l-4 border-primary">
            <div className="flex items-start justify-between mb-4 relative z-10">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-primary/10 text-primary rounded-full flex items-center justify-center">
                  <span
                    className="material-symbols-outlined text-2xl animate-pulse"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                  >
                    visibility
                  </span>
                </div>
                <div>
                  <h3 className="font-headline-md text-headline-md text-on-surface font-bold">
                    Needs one more observation
                  </h3>
                  <p className="font-body-sm text-on-surface-variant">To finalize Q2 Progress Report</p>
                </div>
              </div>
              <span className="px-3 py-1 bg-error-container text-on-error-container rounded-full font-label-sm text-label-sm font-bold animate-pulse">
                Due Soon
              </span>
            </div>

            <div className="bg-surface-container p-4 rounded-2xl mb-6 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-tertiary-container text-on-tertiary-container flex items-center justify-center font-bold">
                  AJ
                </div>
                <div>
                  <p className="font-label-md text-label-md text-on-surface font-bold">Aiden J.</p>
                  <p className="font-label-sm text-label-sm text-on-surface-variant">Behavioral Goal #2</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-headline-md text-headline-md text-primary">2/3</p>
                <p className="font-label-sm text-label-sm text-on-surface-variant">Observed</p>
              </div>
            </div>

            <div className="mt-auto relative z-10 flex flex-col sm:flex-row gap-3">
              <Link
                href="/capture"
                className="flex-1 py-3 bg-gradient-to-r from-primary to-surface-tint text-on-primary rounded-full font-label-md text-label-md hover:opacity-90 transition-opacity flex items-center justify-center gap-2 shadow-md"
              >
                <span className="material-symbols-outlined text-[20px]">edit_document</span>
                Log Quick Observation Now
              </Link>
              <button
                onClick={() => router.push("/dashboard")}
                className="px-6 py-3 bg-transparent border border-outline text-on-surface-variant rounded-full font-label-md text-label-md hover:bg-surface-container-high transition-colors cursor-pointer"
              >
                Schedule Reminder
              </button>
            </div>
          </div>
        </div>
      </div>
    </ShellLayout>
  );
}
