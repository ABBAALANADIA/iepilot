"use client";

import React from "react";
import { StudentPortalProvider } from "@/context/StudentPortalContext";

export default function StudentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <StudentPortalProvider>
      {children}
    </StudentPortalProvider>
  );
}
