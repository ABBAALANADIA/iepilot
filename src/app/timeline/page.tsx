"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useIePilot } from "@/context/IePilotContext";
import ShellLayout from "@/components/ShellLayout";

export default function TimelineFeedPage() {
  const { observations } = useIePilot();
  const [filter, setFilter] = useState<"all" | "academic" | "behavior" | "speech">("all");

  const filteredObservations = observations.filter((obs) => {
    if (filter === "all") return true;
    return obs.category.toLowerCase() === filter.toLowerCase();
  });

  return (
    <ShellLayout title="Evidence Timeline - IEPilot">
      <div className="pb-24 md:pb-0 animate-slide-up-fade">
        
        {/* Header Section */}
        <div className="mb-lg flex justify-between items-end">
          <div>
            <h2 className="font-headline-lg-mobile text-headline-lg-mobile md:font-headline-lg md:text-headline-lg text-on-surface mb-xs">
              Timeline
            </h2>
            <p className="font-body-md text-body-md text-on-surface-variant">
              Classroom evidence & observations
            </p>
          </div>
          <Link
            href="/capture"
            className="bg-primary text-on-primary rounded-full px-md py-sm font-label-md text-label-md flex items-center gap-xs shadow-lg hover:shadow-xl transition-shadow active:scale-95 min-h-[48px] cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">add</span>
            <span className="hidden sm:inline">New Entry</span>
          </Link>
        </div>

        {/* Filters */}
        <div className="flex gap-sm mb-lg overflow-x-auto no-scrollbar pb-xs">
          <button
            onClick={() => setFilter("all")}
            className={`whitespace-nowrap px-md py-sm rounded-full font-label-sm text-label-sm min-h-[48px] cursor-pointer active:scale-95 transition-all ${
              filter === "all"
                ? "bg-primary-container text-on-primary-container"
                : "bg-surface-container text-on-surface-variant hover:bg-surface-container-high"
            }`}
          >
            All Evidence
          </button>
          <button
            onClick={() => setFilter("academic")}
            className={`whitespace-nowrap px-md py-sm rounded-full font-label-sm text-label-sm min-h-[48px] cursor-pointer active:scale-95 transition-all ${
              filter === "academic"
                ? "bg-primary-container text-on-primary-container"
                : "bg-surface-container text-on-surface-variant hover:bg-surface-container-high"
            }`}
          >
            Academic
          </button>
          <button
            onClick={() => setFilter("behavior")}
            className={`whitespace-nowrap px-md py-sm rounded-full font-label-sm text-label-sm min-h-[48px] cursor-pointer active:scale-95 transition-all ${
              filter === "behavior"
                ? "bg-primary-container text-on-primary-container"
                : "bg-surface-container text-on-surface-variant hover:bg-surface-container-high"
            }`}
          >
            Behavioral
          </button>
          <button
            onClick={() => setFilter("speech")}
            className={`whitespace-nowrap px-md py-sm rounded-full font-label-sm text-label-sm min-h-[48px] cursor-pointer active:scale-95 transition-all ${
              filter === "speech"
                ? "bg-primary-container text-on-primary-container"
                : "bg-surface-container text-on-surface-variant hover:bg-surface-container-high"
            }`}
          >
            Speech/Language
          </button>
        </div>

        {/* Timeline Feed */}
        <div className="space-y-xl">
          <div>
            <h3 className="font-label-md text-label-md text-outline mb-md sticky top-[64px] bg-background/90 backdrop-blur-sm py-xs z-10 font-bold uppercase tracking-wider text-[11px]">
              Observations Feed
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-md">
              {filteredObservations.length > 0 ? (
                filteredObservations.map((obs) => (
                  <div
                    key={obs.id}
                    className="timeline-card bg-surface rounded-3xl border border-outline-variant/10 p-md flex flex-col justify-between relative overflow-hidden group cursor-pointer"
                  >
                    <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-bl-full -mr-8 -mt-8 z-0 pointer-events-none"></div>
                    
                    <div>
                      <div className="flex justify-between items-start z-10 mb-sm">
                        <div className="flex items-center gap-xs">
                          <div className="w-8 h-8 rounded-full bg-surface-container flex items-center justify-center text-primary">
                            <span className="material-symbols-outlined text-[16px]">
                              {obs.category === "Behavioral" || obs.category === "Behavior" ? "psychology" : obs.category === "Academic" ? "school" : "forum"}
                            </span>
                          </div>
                          <span className="font-label-sm text-label-sm text-on-surface-variant">
                            {obs.timestamp}
                          </span>
                        </div>
                        <span
                          className={`px-3 py-1 rounded-full font-label-sm text-[10px] uppercase tracking-wider font-semibold ${
                            obs.category === "Behavioral" || obs.category === "Behavior"
                              ? "bg-secondary-container text-on-secondary-container"
                              : obs.category === "Academic"
                              ? "bg-tertiary-fixed text-on-tertiary-fixed-variant"
                              : "bg-primary-fixed text-on-primary-fixed-variant"
                          }`}
                        >
                          {obs.category}
                        </span>
                      </div>
                      
                      <div className="z-10 mt-xs mb-sm">
                        <h4 className="font-headline-md text-headline-md text-on-surface mb-xs font-bold">
                          {obs.studentName}
                        </h4>
                        <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
                          {obs.text}
                        </p>
                      </div>
                    </div>

                    <div className="mt-sm pt-sm border-t border-outline-variant/20 flex items-center gap-xs text-[12px] text-on-surface-variant z-10">
                      <span className="material-symbols-outlined text-[14px]">person</span>
                      <span>Logged by {obs.author}</span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="col-span-2 text-center py-xl text-on-surface-variant font-body-lg">
                  No observations found matching this category filter.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </ShellLayout>
  );
}
