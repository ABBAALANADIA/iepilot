"use client";

import React, { useState, useRef, useEffect } from "react";
import { useIePilot } from "@/context/IePilotContext";

interface PilotChatOverlayProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function PilotChatOverlay({ isOpen, onClose }: PilotChatOverlayProps) {
  const { chatMessages, addChatMessage } = useIePilot();
  const [inputValue, setInputValue] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const handleSend = () => {
    if (!inputValue.trim()) return;
    addChatMessage(inputValue);
    setInputValue("");
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSend();
    }
  };

  useEffect(() => {
    if (isOpen) {
      // Lock body scroll
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages, isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity duration-300"
        onClick={onClose}
      />

      {/* Drawer Panel */}
      <div className="relative w-full max-w-[500px] h-full bg-surface shadow-2xl flex flex-col z-10 transition-transform duration-300 animate-in slide-in-from-right">
        {/* Header */}
        <div className="flex justify-between items-center px-md py-sm border-b border-outline-variant/20 bg-background">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-primary-container flex items-center justify-center">
              <span className="material-symbols-outlined text-white text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>smart_toy</span>
            </div>
            <div>
              <h2 className="font-headline-md text-[18px] text-primary">The Pilot</h2>
              <p className="font-label-sm text-[10px] text-on-surface-variant leading-none">Co-Navigator Active</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-surface-container transition-colors"
          >
            <span className="material-symbols-outlined text-on-surface-variant">close</span>
          </button>
        </div>

        {/* Message History */}
        <div className="flex-1 overflow-y-auto px-md py-md flex flex-col gap-sm no-scrollbar">
          {chatMessages.map((msg) => {
            const isUser = msg.sender === "user";
            return (
              <div key={msg.id} className={`flex w-full ${isUser ? "justify-end" : "justify-start"}`}>
                <div className="flex items-end gap-xs max-w-[85%]">
                  {!isUser && (
                    <div className="w-6 h-6 rounded-full bg-primary-container flex items-center justify-center flex-shrink-0 shadow-sm">
                      <span className="material-symbols-outlined text-white text-[12px]" style={{ fontVariationSettings: "'FILL' 1" }}>smart_toy</span>
                    </div>
                  )}
                  <div
                    className={`rounded-2xl px-4 py-2 text-body-md ${
                      isUser
                        ? "bg-primary-container text-on-primary-container rounded-tr-sm"
                        : "bg-surface-container-high text-on-surface rounded-tl-sm shadow-[0px_4px_16px_rgba(109,94,249,0.04)]"
                    }`}
                  >
                    <p className="whitespace-pre-line">{msg.text}</p>
                    <span className="block text-[9px] text-right mt-1 opacity-70">
                      {msg.timestamp}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}

          {/* Preset Recommendations Demo Card (Show if only initial message exists) */}
          {chatMessages.length === 1 && (
            <div className="mt-md flex flex-col gap-sm">
              <span className="font-label-sm text-outline uppercase tracking-wider text-[11px]">Recommended Actions</span>
              <div className="grid grid-cols-1 gap-sm">
                <div
                  onClick={() => addChatMessage("Draft IEP goal for Leo Martinez")}
                  className="bg-surface-container-low rounded-xl p-sm shadow-sm flex flex-col gap-xs border border-outline-variant/30 hover:scale-[0.98] transition-transform cursor-pointer"
                >
                  <div className="flex items-center gap-xs text-primary">
                    <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>lightbulb</span>
                    <h3 className="font-label-md text-label-md">Goal Drafting</h3>
                  </div>
                  <p className="font-body-md text-on-surface text-[14px]">Draft Reading Comprehension IEP goal for Leo</p>
                </div>
                
                <div
                  onClick={() => addChatMessage("What should Noah work on tomorrow?")}
                  className="bg-surface-container-low rounded-xl p-sm shadow-sm flex flex-col gap-xs border border-outline-variant/30 hover:scale-[0.98] transition-transform cursor-pointer"
                >
                  <div className="flex items-center gap-xs text-secondary">
                    <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>extension</span>
                    <h3 className="font-label-md text-label-md">Activity Suggestion</h3>
                  </div>
                  <p className="font-body-md text-on-surface text-[14px]">Suggest tomorrow's activities based on observations</p>
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Bar */}
        <div className="p-sm bg-background border-t border-outline-variant/25 flex items-center gap-sm">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask Copilot..."
            className="flex-1 bg-surface-container-low focus:bg-white text-on-surface rounded-full py-2 px-md font-body-md text-body-md border-0 focus:ring-2 focus:ring-primary shadow-inner placeholder:text-outline h-11"
          />
          <button
            onClick={handleSend}
            className="w-11 h-11 rounded-full bg-primary text-white flex items-center justify-center hover:bg-surface-tint active:scale-95 transition-all shadow-md shrink-0 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]">send</span>
          </button>
        </div>
      </div>
    </div>
  );
}
