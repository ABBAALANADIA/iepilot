"use client";

import React, { useState, useEffect } from "react";
import StudentShell from "@/components/StudentShell";
import { useStudentPortal } from "@/context/StudentPortalContext";
import type { JournalEntry } from "@/types/student-portal";

export default function StudentJournalPage() {
  const { 
    studentProfile, 
    accessibilityProfile, 
    journalEntries, 
    addJournalEntry 
  } = useStudentPortal();

  // Reflection form states
  const [journalText, setJournalText] = useState("");
  const [selectedMood, setSelectedMood] = useState<JournalEntry['mood']>("great");
  const [isRecording, setIsRecording] = useState(false);
  const [recognition, setRecognition] = useState<any>(null);

  // guided prompts
  const prompts = [
    "What was the best part of today? ☀️",
    "What did you learn today? 🧠",
    "What was tricky or hard today? 🧩",
    "I want my teacher to know... 💬"
  ];

  // Initialize Speech Recognition API
  useEffect(() => {
    if (typeof window !== "undefined") {
      const SpeechRecognition = 
        (window as any).SpeechRecognition || 
        (window as any).webkitSpeechRecognition;
      
      if (SpeechRecognition) {
        const rec = new SpeechRecognition();
        rec.continuous = true;
        rec.interimResults = true;
        rec.lang = "en-US";

        rec.onresult = (event: any) => {
          let interimTranscript = "";
          let finalTranscript = "";

          for (let i = event.resultIndex; i < event.results.length; ++i) {
            if (event.results[i].isFinal) {
              finalTranscript += event.results[i][0].transcript;
            } else {
              interimTranscript += event.results[i][0].transcript;
            }
          }

          if (finalTranscript) {
            setJournalText((prev) => prev + " " + finalTranscript);
          }
        };

        rec.onerror = (e: any) => {
          console.error("Speech recognition error:", e);
          setIsRecording(false);
        };

        rec.onend = () => {
          setIsRecording(false);
        };

        setRecognition(rec);
      }
    }
  }, []);

  const toggleRecording = () => {
    if (!recognition) {
      alert("Speech recognition is not supported in this browser. Try Chrome or Safari.");
      return;
    }

    if (isRecording) {
      recognition.stop();
    } else {
      setIsRecording(true);
      recognition.start();
    }
  };

  const handlePromptClick = (prompt: string) => {
    setJournalText((prev) => {
      const separator = prev.trim() ? "\n\n" : "";
      return prev + separator + `Prompt: ${prompt}\n`;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!journalText.trim()) return;

    await addJournalEntry(journalText, selectedMood);
    
    // Reset form
    setJournalText("");
    setSelectedMood("great");
    if (isRecording && recognition) {
      recognition.stop();
    }
  };

  if (!studentProfile || !accessibilityProfile) return null;

  const { audioSupport, highContrast } = accessibilityProfile;

  const moods: { type: JournalEntry['mood']; emoji: string }[] = [
    { type: 'great', emoji: "😊" },
    { type: 'good', emoji: "🙂" },
    { type: 'okay', emoji: "😐" },
    { type: 'hard', emoji: "😟" },
    { type: 'tough', emoji: "😣" }
  ];

  return (
    <StudentShell>
      <div className="flex flex-col gap-lg pb-md">
        
        {/* Banner */}
        <div className="flex flex-col gap-xs text-left">
          <h2 className="font-display font-bold text-2xl text-[#0A0737] flex items-center gap-xs">
            <span>📓</span> My Reflection Journal
          </h2>
          <p className="text-sm text-on-surface-variant">
            Write down what you did today, express how you feel, or choose a prompt.
          </p>
        </div>

        {/* Guided prompt cards */}
        <div className="flex flex-col gap-sm">
          <span className="text-xs font-bold uppercase tracking-wider text-outline text-left">Choose a starting prompt:</span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-sm">
            {prompts.map((p, idx) => (
              <button
                key={idx}
                onClick={() => handlePromptClick(p)}
                className={`p-sm text-left rounded-2xl border cursor-pointer hover:scale-[1.01] active:scale-95 transition-all text-sm font-semibold bg-white ${
                  highContrast ? "border-black" : "border-outline-variant/30 hover:border-primary/50"
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        {/* Reflection Editor Form */}
        <form onSubmit={handleSubmit} className="bg-white border border-outline-variant/20 rounded-[32px] p-md md:p-lg shadow-sm flex flex-col gap-md">
          <div className="flex flex-col gap-2 text-left">
            <div className="flex justify-between items-center">
              <label htmlFor="journal-textarea" className="text-xs uppercase font-bold tracking-wider text-outline">
                Write your reflection:
              </label>
              {audioSupport && (
                <button
                  type="button"
                  onClick={toggleRecording}
                  className={`h-10 px-4 rounded-full flex items-center justify-center gap-1.5 cursor-pointer font-bold text-xs ${
                    isRecording 
                      ? "bg-error text-on-error animate-pulse" 
                      : "bg-[#F1EEFF] text-primary hover:bg-[#EBE9FE]"
                  }`}
                >
                  <span className="material-symbols-outlined text-sm">
                    {isRecording ? "mic_off" : "mic"}
                  </span>
                  {isRecording ? "Listening..." : "Speak Reflection"}
                </button>
              )}
            </div>

            <textarea
              id="journal-textarea"
              rows={4}
              placeholder="Start typing or tap a prompt above..."
              value={journalText}
              onChange={(e) => setJournalText(e.target.value)}
              className="w-full p-md rounded-2xl border-2 border-outline-variant/50 focus:outline-none focus:border-primary transition-colors text-base font-medium resize-y"
              required
            />
          </div>

          {/* Mood select inside editor */}
          <div className="flex flex-col gap-sm text-left">
            <span className="text-xs uppercase font-bold tracking-wider text-outline">Select your reflection mood:</span>
            <div className="flex gap-sm items-center">
              {moods.map((m) => (
                <button
                  key={m.type}
                  type="button"
                  onClick={() => setSelectedMood(m.type)}
                  className={`w-14 h-14 rounded-2xl border-2 cursor-pointer flex items-center justify-center text-3xl transition-all ${
                    selectedMood === m.type
                      ? "bg-primary-container border-primary scale-110"
                      : "bg-surface border-outline-variant/25 hover:border-outline-variant"
                  }`}
                  aria-label={`Mood ${m.type}`}
                >
                  {m.emoji}
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={!journalText.trim()}
            className="w-full h-[60px] bg-primary text-on-primary rounded-full font-bold text-base shadow-[0px_8px_24px_rgba(109,94,249,0.2)] hover:scale-[0.99] active:scale-95 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed border-none"
          >
            Save Journal Reflection ➔
          </button>
        </form>

        {/* History of reflections */}
        <div className="flex flex-col gap-sm">
          <h3 className="font-display font-bold text-lg md:text-xl text-[#0A0737] flex items-center gap-xs">
            <span>📚</span> Past Reflections
          </h3>

          {journalEntries.length === 0 ? (
            <div className="bg-white border border-outline-variant/20 rounded-[28px] p-lg text-center font-medium text-on-surface-variant">
              No entries saved yet. Save your first entry above! ✍️
            </div>
          ) : (
            <div className="flex flex-col gap-sm">
              {journalEntries.map((entry) => {
                const matchedMood = moods.find(m => m.type === entry.mood);
                return (
                  <div 
                    key={entry.id}
                    className="bg-white border border-outline-variant/20 rounded-[24px] p-sm flex items-start gap-md"
                  >
                    <div className="w-14 h-14 bg-surface-container rounded-2xl flex items-center justify-center text-3xl shrink-0">
                      {matchedMood?.emoji || "📝"}
                    </div>
                    <div className="flex-grow text-left">
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-primary">
                          Mood: {entry.mood}
                        </span>
                        <span className="text-xs text-outline-variant font-medium">
                          {entry.timestamp}
                        </span>
                      </div>
                      <p className="text-sm font-medium text-[#0A0737] leading-relaxed whitespace-pre-wrap">
                        {entry.text}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

      </div>
    </StudentShell>
  );
}
