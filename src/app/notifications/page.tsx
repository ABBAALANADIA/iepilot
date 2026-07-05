"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useIePilot } from "@/context/IePilotContext";
import ShellLayout from "@/components/ShellLayout";

export default function NotificationsPage() {
  const router = useRouter();
  const { notifications, clearNotifications, markNotificationAsRead } = useIePilot();
  const [filter, setFilter] = useState<"all" | "meeting" | "action">("all");

  const filteredNotifs = notifications.filter((notif) => {
    if (filter === "all") return true;
    if (filter === "meeting") return notif.type === "event";
    if (filter === "action") return notif.type === "alert";
    return true;
  });

  const getBorderColor = (type: string) => {
    if (type === "alert") return "border-l-4 border-error";
    if (type === "event") return "border-l-4 border-tertiary-fixed-dim";
    return "border-l-4 border-secondary";
  };

  const getIcon = (type: string) => {
    if (type === "alert") return "warning";
    if (type === "event") return "event";
    return "task_alt";
  };

  const getIconBg = (type: string) => {
    if (type === "alert") return "bg-error-container text-error";
    if (type === "event") return "bg-surface-container text-tertiary";
    return "bg-secondary-container text-on-secondary-container";
  };

  const handleAction = (id: string, actionType: string) => {
    markNotificationAsRead(id);
    if (actionType === "review") {
      router.push("/reports");
    } else if (actionType === "log") {
      router.push("/capture");
    }
  };

  return (
    <ShellLayout title="Notifications - IEPilot">
      <div className="pb-24 md:pb-0 animate-slide-up-fade">
        {/* Controls */}
        <div className="flex justify-between items-center mb-lg flex-wrap gap-md">
          <div className="flex gap-sm overflow-x-auto pb-2 scrollbar-hide">
            <button
              onClick={() => setFilter("all")}
              className={`px-4 py-2 rounded-full font-label-md text-label-md whitespace-nowrap cursor-pointer transition-all ${
                filter === "all"
                  ? "bg-primary-container text-on-primary-container"
                  : "bg-surface-container hover:bg-surface-container-high text-on-surface-variant"
              }`}
            >
              All
            </button>
            <button
              onClick={() => setFilter("meeting")}
              className={`px-4 py-2 rounded-full font-label-md text-label-md whitespace-nowrap cursor-pointer transition-all ${
                filter === "meeting"
                  ? "bg-primary-container text-on-primary-container"
                  : "bg-surface-container hover:bg-surface-container-high text-on-surface-variant"
              }`}
            >
              Meetings
            </button>
            <button
              onClick={() => setFilter("action")}
              className={`px-4 py-2 rounded-full font-label-md text-label-md whitespace-nowrap cursor-pointer transition-all ${
                filter === "action"
                  ? "bg-primary-container text-on-primary-container"
                  : "bg-surface-container hover:bg-surface-container-high text-on-surface-variant"
              }`}
            >
              Action Required
            </button>
          </div>
          
          <button
            onClick={clearNotifications}
            className="text-primary font-label-md text-label-md hover:opacity-80 transition-opacity whitespace-nowrap cursor-pointer"
          >
            Mark all read
          </button>
        </div>

        {/* Notification List */}
        <div className="flex flex-col gap-sm">
          {filteredNotifs.length > 0 ? (
            filteredNotifs.map((notif) => (
              <div
                key={notif.id}
                onClick={() => markNotificationAsRead(notif.id)}
                className={`bg-surface rounded-3xl p-md border border-outline-variant/10 shadow-[0px_4px_20px_rgba(109,94,249,0.08)] flex gap-md items-start active:scale-[0.98] transition-transform duration-200 cursor-pointer ${getBorderColor(
                  notif.type
                )} ${notif.read ? "opacity-70" : "opacity-100"}`}
              >
                <div className={`w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 ${getIconBg(notif.type)}`}>
                  <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 0" }}>
                    {getIcon(notif.type)}
                  </span>
                </div>
                
                <div className="flex-1">
                  <div className="flex justify-between items-start mb-xs">
                    <h3 className="font-headline-md text-headline-md text-on-surface font-bold">
                      {notif.title}
                    </h3>
                    <span className="font-label-sm text-label-sm text-on-surface-variant shrink-0 ml-2">
                      {notif.time}
                    </span>
                  </div>
                  <p className="font-body-md text-body-md text-on-surface-variant mb-md leading-relaxed">
                    {notif.description}
                  </p>
                  
                  {/* Quick Action buttons */}
                  {!notif.read && (
                    <div className="flex gap-sm">
                      {notif.type === "event" && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleAction(notif.id, "review");
                          }}
                          className="px-4 py-2 rounded-full bg-primary text-on-primary font-label-md text-label-md hover:opacity-90 transition-opacity flex items-center gap-2 cursor-pointer shadow-sm"
                        >
                          <span className="material-symbols-outlined text-[18px]">description</span>
                          Review Draft
                        </button>
                      )}
                      {notif.type === "alert" && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleAction(notif.id, "log");
                          }}
                          className="px-4 py-2 rounded-full bg-primary text-on-primary font-label-md text-label-md hover:opacity-90 transition-opacity flex items-center gap-2 cursor-pointer shadow-sm"
                        >
                          <span className="material-symbols-outlined text-[18px]">add</span>
                          Log Data
                        </button>
                      )}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          markNotificationAsRead(notif.id);
                        }}
                        className="px-4 py-2 rounded-full bg-surface-container text-primary font-label-md text-label-md hover:bg-surface-container-high transition-colors cursor-pointer"
                      >
                        Dismiss
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-xl text-on-surface-variant font-body-lg">
              No notifications found matching this filter.
            </div>
          )}

          {/* Older Notifications Divider */}
          <div className="flex items-center gap-md py-sm">
            <div className="h-px bg-outline-variant flex-1 opacity-30"></div>
            <span className="font-label-sm text-label-sm text-on-surface-variant">Older</span>
            <div className="h-px bg-outline-variant flex-1 opacity-30"></div>
          </div>

          {/* Older static mock items */}
          <div className="bg-surface rounded-3xl p-md border border-outline-variant/10 opacity-60 flex gap-md items-start cursor-pointer hover:opacity-100 transition-opacity">
            <div className="w-12 h-12 rounded-full bg-surface-container flex items-center justify-center flex-shrink-0 text-on-surface-variant">
              <span className="material-symbols-outlined">update</span>
            </div>
            <div className="flex-1">
              <div className="flex justify-between items-start mb-xs">
                <h3 className="font-body-lg text-body-lg text-on-surface font-medium">System Update</h3>
                <span className="font-label-sm text-label-sm text-on-surface-variant">Oct 12</span>
              </div>
              <p className="font-body-md text-body-md text-on-surface-variant">
                IEPilot has been updated with new goal templates.
              </p>
            </div>
          </div>
        </div>
      </div>
    </ShellLayout>
  );
}
