"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useIePilot } from "@/context/IePilotContext";
import PilotChatOverlay from "./PilotChatOverlay";

interface ShellLayoutProps {
  children: React.ReactNode;
  title?: string;
  showBack?: boolean;
  backUrl?: string;
}

export default function ShellLayout({
  children,
  title = "IEPilot",
  showBack = false,
  backUrl = "/dashboard",
}: ShellLayoutProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { notifications, currentUser, isLoading } = useIePilot();
  const [isChatOpen, setIsChatOpen] = useState(false);

  // Auth guard — redirect to login if not authenticated
  useEffect(() => {
    if (!isLoading && !currentUser) {
      router.push("/");
    }
  }, [isLoading, currentUser, router]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const navItems = [
    { name: "Home", href: "/dashboard", icon: "home" },
    { name: "Students", href: "/students", icon: "group" },
    { name: "Capture", href: "/capture", icon: "add_circle" },
    { name: "Progress", href: "/goals", icon: "analytics" },
    { name: "Settings", href: "/settings", icon: "settings" },
  ];

  // Use Google profile photo or fallback to a default avatar
  const profilePhotoUrl = currentUser?.photoURL || undefined;
  const profileInitial = currentUser?.displayName?.charAt(0)?.toUpperCase() || "T";

  return (
    <div className="min-h-screen flex flex-col pb-24 md:pb-0 bg-background text-on-background">
      {/* Top App Bar */}
      <header className="w-full top-0 sticky z-40 bg-background/95 backdrop-blur-md border-b border-outline-variant/10">
        <div className="flex justify-between items-center px-margin-mobile md:px-margin-desktop py-base w-full max-w-[1200px] mx-auto">
          <div className="flex items-center gap-sm">
            {showBack && (
              <Link
                href={backUrl}
                className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-surface-container transition-colors md:hidden mr-1"
              >
                <span className="material-symbols-outlined text-primary text-[24px]">arrow_back</span>
              </Link>
            )}
            <Link href="/dashboard" className="flex items-center gap-2 cursor-pointer">
              <div className="w-10 h-10 rounded-full bg-surface-container-high overflow-hidden ambient-shadow-lvl1 flex items-center justify-center">
                {profilePhotoUrl ? (
                  <img
                    className="object-cover w-full h-full"
                    alt={`${currentUser?.displayName || "User"} profile`}
                    src={profilePhotoUrl}
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <span className="text-primary font-bold text-lg">{profileInitial}</span>
                )}
              </div>
              <h1 className="font-display text-display text-primary tracking-tight hidden md:block">
                IEPilot
              </h1>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-lg">
            {navItems.map((item) => {
              const isActive = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href));
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`font-label-md text-label-md transition-all pb-1 border-b-2 hover:opacity-80 ${
                    isActive
                      ? "text-primary font-bold border-primary"
                      : "text-on-surface-variant border-transparent"
                  }`}
                >
                  {item.name}
                </Link>
              );
            })}
          </nav>

          {/* Notification Button */}
          <Link
            href="/notifications"
            className="w-12 h-12 flex items-center justify-center rounded-full hover:bg-surface-container-high transition-colors relative"
            aria-label="Notifications"
          >
            <span
              className="material-symbols-outlined text-primary text-[26px]"
              style={{ fontVariationSettings: "'FILL' 0" }}
            >
              notifications
            </span>
            {unreadCount > 0 && (
              <span className="absolute top-2 right-2 min-w-5 h-5 flex items-center justify-center rounded-full bg-error text-on-error text-[10px] font-bold px-1 ring-2 ring-background">
                {unreadCount}
              </span>
            )}
          </Link>
        </div>
      </header>

      {/* Main Canvas */}
      <main className="flex-1 w-full max-w-[1200px] mx-auto px-margin-mobile md:px-margin-desktop py-md">
        {children}
      </main>

      {/* Floating AI Assistant Trigger */}
      <button
        onClick={() => setIsChatOpen(true)}
        aria-label="Open AI Assistant"
        className="fixed bottom-24 md:bottom-8 right-margin-mobile md:right-margin-desktop w-14 h-14 rounded-full ai-gradient text-white flex items-center justify-center shadow-lg hover:scale-105 active:scale-95 transition-transform z-40 cursor-pointer group"
      >
        <span
          className="material-symbols-outlined text-3xl group-hover:animate-pulse"
          style={{ fontVariationSettings: "'FILL' 1" }}
        >
          psychiatry
        </span>
      </button>

      {/* Slide-out AI Assistant Chat Drawer */}
      <PilotChatOverlay isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} />

      {/* Bottom NavBar (Mobile Only) */}
      <nav className="fixed bottom-0 left-0 w-full z-40 flex justify-around items-center px-4 pb-4 pt-2 shadow-[0px_-4px_20px_rgba(109,94,249,0.08)] bg-surface border-t border-outline-variant/10 rounded-t-2xl md:hidden">
        {navItems.map((item) => {
          const isActive = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href));
          return (
            <Link
              key={item.name}
              href={item.href}
              className={`flex flex-col items-center justify-center rounded-xl transition-all duration-200 min-w-[64px] min-h-[48px] ${
                isActive
                  ? "bg-primary-container text-on-primary-container font-bold px-4 py-1"
                  : "text-on-surface-variant hover:bg-surface-container-high px-2 py-1"
              }`}
            >
              <span
                className="material-symbols-outlined text-[24px]"
                style={{ fontVariationSettings: isActive ? "'FILL' 1" : "'FILL' 0" }}
              >
                {item.icon}
              </span>
              <span className={`font-label-md text-[10px] mt-1 ${isActive ? "block" : "hidden"}`}>
                {item.name}
              </span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
