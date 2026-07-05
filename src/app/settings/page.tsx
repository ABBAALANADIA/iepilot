"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import ShellLayout from "@/components/ShellLayout";
import { useIePilot } from "@/context/IePilotContext";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

function CustomModal({ isOpen, onClose, title, children }: ModalProps) {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-md">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-300"
        onClick={onClose}
      />
      {/* Dialog Panel */}
      <div className="relative w-full max-w-[450px] bg-surface rounded-[32px] p-lg shadow-[0px_32px_64px_-12px_rgba(109,94,249,0.2)] border border-outline-variant/10 z-10 animate-slide-up-fade text-on-surface">
        <div className="flex justify-between items-center mb-md">
          <h3 className="font-display text-[22px] font-bold text-primary">{title}</h3>
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-surface-container transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-outline">close</span>
          </button>
        </div>
        <div className="font-body-md text-on-surface-variant leading-relaxed">
          {children}
        </div>
      </div>
    </div>
  );
}

export default function SettingsPage() {
  const router = useRouter();
  const { currentUser, signOut } = useIePilot();
  const [darkMode, setDarkMode] = useState(false);
  const [activeModal, setActiveModal] = useState<"profile" | "district" | "privacy" | "support" | "logout" | null>(null);

  // Initialize theme status on component mount
  useEffect(() => {
    if (typeof window !== "undefined") {
      const isDark = document.documentElement.classList.contains("dark");
      setDarkMode(isDark);
    }
  }, []);

  const toggleDarkMode = () => {
    const nextDark = !darkMode;
    setDarkMode(nextDark);
    if (nextDark) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  };

  const handleLogoutConfirm = async () => {
    setActiveModal(null);
    await signOut();
    router.push("/");
  };

  return (
    <ShellLayout title="Settings - IEPilot">
      <div className="pb-24 md:pb-8 animate-slide-up-fade">
        <header className="mb-lg">
          <h2 className="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-on-surface mb-xs">
            Settings
          </h2>
          <p className="font-body-md text-body-md text-on-surface-variant">
            Manage your preferences and account.
          </p>
        </header>

        <div className="flex flex-col gap-md">
          {/* Account Group */}
          <section>
            <h3 className="font-label-md text-label-md text-primary mb-sm uppercase tracking-wider ml-sm text-[11px] font-bold">
              Account
            </h3>
            
            <div className="bg-surface shadow-[0px_4px_20px_rgba(109,94,249,0.08)] rounded-3xl overflow-hidden flex flex-col border border-outline-variant/10">
              <div
                onClick={() => setActiveModal("profile")}
                className="flex items-center justify-between p-md hover:bg-surface-container-low transition-colors active:scale-[0.99] cursor-pointer bg-surface"
              >
                <div className="flex items-center gap-md">
                  <div className="w-10 h-10 rounded-full bg-primary-container/20 text-primary flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined">person</span>
                  </div>
                  <div>
                    <div className="font-body-lg text-body-lg text-on-surface font-semibold">Profile</div>
                    <div className="font-label-sm text-label-sm text-on-surface-variant">
                      {currentUser?.displayName || "Teacher"}, {currentUser?.email || ""}
                    </div>
                  </div>
                </div>
                <span className="material-symbols-outlined text-outline">chevron_right</span>
              </div>

              <div
                onClick={() => setActiveModal("district")}
                className="flex items-center justify-between p-md border-t border-outline-variant/10 hover:bg-surface-container-low transition-colors active:scale-[0.99] cursor-pointer bg-surface"
              >
                <div className="flex items-center gap-md">
                  <div className="w-10 h-10 rounded-full bg-surface-container-high text-primary flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined">school</span>
                  </div>
                  <div>
                    <div className="font-body-lg text-body-lg text-on-surface font-semibold">School District</div>
                    <div className="font-label-sm text-label-sm text-on-surface-variant">Springfield Unified</div>
                  </div>
                </div>
                <span className="material-symbols-outlined text-outline">chevron_right</span>
              </div>
            </div>
          </section>

          {/* Preferences Group */}
          <section>
            <h3 className="font-label-md text-label-md text-primary mb-sm uppercase tracking-wider ml-sm text-[11px] font-bold">
              Preferences
            </h3>
            
            <div className="bg-surface shadow-[0px_4px_20px_rgba(109,94,249,0.08)] rounded-3xl overflow-hidden flex flex-col border border-outline-variant/10">
              <Link
                href="/notifications"
                className="flex items-center justify-between p-md hover:bg-surface-container-low transition-colors active:scale-[0.99] cursor-pointer bg-surface"
              >
                <div className="flex items-center gap-md">
                  <div className="w-10 h-10 rounded-full bg-surface-container-high text-primary flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined">notifications</span>
                  </div>
                  <div>
                    <div className="font-body-lg text-body-lg text-on-surface font-semibold">Notifications</div>
                    <div className="font-label-sm text-label-sm text-on-surface-variant">Alerts, reminders</div>
                  </div>
                </div>
                <span className="material-symbols-outlined text-outline">chevron_right</span>
              </Link>

              <div className="flex items-center justify-between p-md border-t border-outline-variant/10 bg-surface">
                <div className="flex items-center gap-md">
                  <div className="w-10 h-10 rounded-full bg-surface-container-high text-primary flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined">dark_mode</span>
                  </div>
                  <div>
                    <div className="font-body-lg text-body-lg text-on-surface font-semibold">Dark Mode</div>
                  </div>
                </div>
                <button
                  role="switch"
                  aria-checked={darkMode}
                  onClick={toggleDarkMode}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-primary ${
                    darkMode ? "bg-primary" : "bg-outline-variant"
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                      darkMode ? "translate-x-5" : "translate-x-0"
                    }`}
                  />
                </button>
              </div>
            </div>
          </section>

          {/* System Group */}
          <section>
            <h3 className="font-label-md text-label-md text-primary mb-sm uppercase tracking-wider ml-sm text-[11px] font-bold">
              System
            </h3>
            
            <div className="bg-surface shadow-[0px_4px_20px_rgba(109,94,249,0.08)] rounded-3xl overflow-hidden flex flex-col border border-outline-variant/10">
              <Link
                href="/insights"
                className="flex items-center justify-between p-md hover:bg-surface-container-low transition-colors active:scale-[0.99] cursor-pointer bg-surface"
              >
                <div className="flex items-center gap-md">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-secondary text-white flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                      auto_awesome
                    </span>
                  </div>
                  <div>
                    <div className="font-body-lg text-body-lg text-on-surface font-semibold">AI Preferences</div>
                    <div className="font-label-sm text-label-sm text-on-surface-variant">Tuning, suggestions</div>
                  </div>
                </div>
                <span className="material-symbols-outlined text-outline">chevron_right</span>
              </Link>

              <div
                onClick={() => setActiveModal("privacy")}
                className="flex items-center justify-between p-md border-t border-outline-variant/10 hover:bg-surface-container-low transition-colors active:scale-[0.99] cursor-pointer bg-surface"
              >
                <div className="flex items-center gap-md">
                  <div className="w-10 h-10 rounded-full bg-surface-container-high text-primary flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined">lock</span>
                  </div>
                  <div>
                    <div className="font-body-lg text-body-lg text-on-surface font-semibold">Privacy</div>
                    <div className="font-label-sm text-label-sm text-on-surface-variant">Data controls</div>
                  </div>
                </div>
                <span className="material-symbols-outlined text-outline">chevron_right</span>
              </div>

              <div
                onClick={() => setActiveModal("support")}
                className="flex items-center justify-between p-md border-t border-outline-variant/10 hover:bg-surface-container-low transition-colors active:scale-[0.99] cursor-pointer bg-surface"
              >
                <div className="flex items-center gap-md">
                  <div className="w-10 h-10 rounded-full bg-surface-container-high text-primary flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined">help</span>
                  </div>
                  <div>
                    <div className="font-body-lg text-body-lg text-on-surface font-semibold">Help & Support</div>
                  </div>
                </div>
                <span className="material-symbols-outlined text-outline">chevron_right</span>
              </div>
            </div>
          </section>

          <div className="flex justify-center mt-md mb-xl">
            <button
              onClick={() => setActiveModal("logout")}
              className="font-label-md text-label-md text-error px-xl py-3 rounded-full hover:bg-error-container/20 transition-colors min-h-[48px] cursor-pointer border border-error/20 bg-surface shadow-sm font-bold"
            >
              Log Out
            </button>
          </div>
        </div>
      </div>

      {/* Modals */}
      <CustomModal
        isOpen={activeModal === "profile"}
        onClose={() => setActiveModal(null)}
        title="User Profile"
      >
        <div className="flex flex-col items-center gap-sm text-center">
          <div className="w-20 h-20 rounded-full bg-primary-container/20 text-primary flex items-center justify-center mb-xs overflow-hidden">
            {currentUser?.photoURL ? (
              <img src={currentUser.photoURL} alt="Profile" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
            ) : (
              <span className="material-symbols-outlined text-5xl">person</span>
            )}
          </div>
          <div>
            <h4 className="font-display text-lg font-bold text-on-surface">{currentUser?.displayName || "Teacher"}</h4>
            <p className="text-sm text-on-surface-variant mt-1">{currentUser?.email || ""}</p>
          </div>
          <div className="w-full border-t border-outline-variant/20 pt-sm mt-xs text-left flex flex-col gap-2">
            <div className="flex justify-between text-sm">
              <span className="font-semibold text-on-surface-variant">Role:</span>
              <span className="text-on-surface font-medium">Special Education Specialist</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="font-semibold text-on-surface-variant">School:</span>
              <span className="text-on-surface font-medium">Springfield Elementary</span>
            </div>
          </div>
        </div>
      </CustomModal>

      <CustomModal
        isOpen={activeModal === "district"}
        onClose={() => setActiveModal(null)}
        title="School District"
      >
        <div className="flex flex-col gap-sm">
          <div className="flex items-center gap-md mb-xs">
            <div className="w-12 h-12 rounded-2xl bg-primary-container/10 flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-primary text-2xl">school</span>
            </div>
            <div>
              <h4 className="font-display text-[16px] font-bold text-on-surface">Springfield Unified</h4>
              <p className="text-xs text-on-surface-variant">District ID: SUSD-90210</p>
            </div>
          </div>
          <p className="text-sm">
            You are currently connected to the Springfield Unified School District production tenant. Data synchronization is active and secure.
          </p>
        </div>
      </CustomModal>

      <CustomModal
        isOpen={activeModal === "privacy"}
        onClose={() => setActiveModal(null)}
        title="Privacy & Data Control"
      >
        <div className="flex flex-col gap-sm text-left">
          <div className="flex items-center gap-sm mb-xs text-secondary">
            <span className="material-symbols-outlined">gpp_good</span>
            <span className="font-bold text-sm">HIPAA & FERPA Compliant</span>
          </div>
          <p className="text-sm">
            All student data and observation records are securely encrypted in transit and at rest.
          </p>
          <p className="text-sm">
            No personally identifiable student records (PII) are shared or used to train external model sets. IEPilot strictly conforms to privacy standards.
          </p>
        </div>
      </CustomModal>

      <CustomModal
        isOpen={activeModal === "support"}
        onClose={() => setActiveModal(null)}
        title="Help & Support"
      >
        <div className="flex flex-col gap-sm">
          <p className="text-sm">
            Need help? Our dedicated support team is available from 8:00 AM to 6:00 PM EST, Monday through Friday.
          </p>
          <div className="bg-surface-container-low rounded-2xl p-sm border border-outline-variant/10 flex items-center justify-between text-sm mt-xs">
            <div className="flex items-center gap-xs text-primary font-bold">
              <span className="material-symbols-outlined text-[20px]">mail</span>
              <span>support@iepilot.ai</span>
            </div>
            <span className="text-xs text-on-surface-variant font-medium">SLA: &lt; 2 hours</span>
          </div>
        </div>
      </CustomModal>

      <CustomModal
        isOpen={activeModal === "logout"}
        onClose={() => setActiveModal(null)}
        title="Confirm Log Out"
      >
        <div className="flex flex-col gap-md text-center">
          <p className="text-sm text-on-surface-variant">
            Are you sure you want to log out of your session on IEPilot? Any unsaved workspace state will be cleared.
          </p>
          <div className="flex gap-sm justify-center mt-xs">
            <button
              onClick={() => setActiveModal(null)}
              className="flex-1 min-h-[48px] rounded-full border border-outline-variant hover:bg-surface-container-high transition-colors font-bold text-sm cursor-pointer"
            >
              Cancel
            </button>
            <button
              onClick={handleLogoutConfirm}
              className="flex-1 min-h-[48px] rounded-full bg-error text-white hover:bg-error/90 transition-colors font-bold text-sm cursor-pointer"
            >
              Log Out
            </button>
          </div>
        </div>
      </CustomModal>
    </ShellLayout>
  );
}

