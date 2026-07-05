"use client";

import React, { useState, useEffect, useRef, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useIePilot } from "@/context/IePilotContext";
import ShellLayout from "@/components/ShellLayout";

function CaptureScreenContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { students, addObservation } = useIePilot();

  const preselectedStudent = searchParams.get("student") || "";

  const [studentId, setStudentId] = useState(preselectedStudent || (students[0]?.id || ""));
  const [category, setCategory] = useState("Behavioral");
  const [text, setText] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [transcriptionIndex, setTranscriptionIndex] = useState(0);

  // Redesign additional states
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [isOcrOpen, setIsOcrOpen] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [ocrSuccess, setOcrSuccess] = useState(false);

  const transcripts = [
    "Leo independently identified 12 sight words with one verbal prompt.",
    "Maya completed her read aloud passage with high accuracy today.",
    "Samir Patel logged his daily class assignments in his planner successfully.",
  ];

  const recognitionRef = useRef<any>(null);
  const timerIntervalRef = useRef<any>(null);

  // Sync state if param changes
  useEffect(() => {
    if (preselectedStudent) {
      setStudentId(preselectedStudent);
    }
  }, [preselectedStudent]);

  // Handle active recording timer
  useEffect(() => {
    if (isRecording) {
      setTimerSeconds(0);
      timerIntervalRef.current = setInterval(() => {
        setTimerSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
      }
      setTimerSeconds(0);
    }
    return () => {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
      }
    };
  }, [isRecording]);

  // Format timer seconds to mm:ss
  const formatTime = (totalSecs: number) => {
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
  };

  // Initialize Speech Recognition
  useEffect(() => {
    if (typeof window !== "undefined") {
      const SpeechRecognition =
        (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        const rec = new SpeechRecognition();
        rec.continuous = true;
        rec.interimResults = true;
        rec.lang = "en-US";

        rec.onstart = () => {
          setIsRecording(true);
        };

        rec.onresult = (event: any) => {
          let finalTranscript = "";
          for (let i = event.resultIndex; i < event.results.length; ++i) {
            const transcript = event.results[i][0].transcript;
            if (event.results[i].isFinal) {
              finalTranscript += transcript;
            }
          }
          if (finalTranscript) {
            setText((prev) => {
              const cleanedPrev = prev.trim();
              return cleanedPrev ? `${cleanedPrev} ${finalTranscript.trim()}` : finalTranscript.trim();
            });
          }
        };

        rec.onerror = (e: any) => {
          console.warn("Speech recognition failed or permission denied, using simulation fallback.", e);
          // Fallback to simulation
          setIsRecording(true);
          setTimeout(() => {
            setText((prev) => {
              const randomIdx = Math.floor(Math.random() * transcripts.length);
              const sample = transcripts[randomIdx];
              const cleanedPrev = prev.trim();
              return cleanedPrev ? `${cleanedPrev} ${sample}` : sample;
            });
            setIsRecording(false);
          }, 3000);
        };

        rec.onend = () => {
          setIsRecording(false);
        };

        recognitionRef.current = rec;
      }
    }
  }, []);

  const toggleRecording = () => {
    if (!recognitionRef.current) {
      // Fallback to simulation if SpeechRecognition is not supported
      if (!isRecording) {
        setIsRecording(true);
        setTimeout(() => {
          setText((prev) => {
            const sample = transcripts[transcriptionIndex];
            setTranscriptionIndex((prevIdx) => (prevIdx + 1) % transcripts.length);
            const cleanedPrev = prev.trim();
            return cleanedPrev ? `${cleanedPrev} ${sample}` : sample;
          });
          setIsRecording(false);
        }, 3000);
      } else {
        setIsRecording(false);
      }
      return;
    }

    if (!isRecording) {
      try {
        recognitionRef.current.start();
      } catch (err) {
        console.error("Failed to start speech recognition", err);
      }
    } else {
      try {
        recognitionRef.current.stop();
      } catch (err) {
        console.error("Failed to stop speech recognition", err);
      }
    }
  };

  const handleSave = () => {
    if (!studentId || !text.trim()) return;
    addObservation(studentId, category, text);
    router.push("/timeline");
  };

  const handleOcrScan = () => {
    setIsScanning(true);
    setOcrSuccess(false);
    
    // Simulate OCR scanning duration
    setTimeout(() => {
      setIsScanning(false);
      setOcrSuccess(true);
      
      const ocrResult = "Math Worksheet Assessment: Maya completed 9 out of 10 long-division problems independently, showing strong retention of remainder calculations but needing prompts to double-check quotients.";
      setText((prev) => {
        const cleanedPrev = prev.trim();
        return cleanedPrev ? `${cleanedPrev}\n\n[Scanned Note]: ${ocrResult}` : `[Scanned Note]: ${ocrResult}`;
      });

      // Close modal after showing success
      setTimeout(() => {
        setIsOcrOpen(false);
        setOcrSuccess(false);
      }, 1500);
    }, 2500);
  };

  // Word count helper
  const getWordCount = (val: string) => {
    const words = val.trim().split(/\s+/);
    return val.trim() === "" ? 0 : words.length;
  };

  return (
    <StyledKeyframes>
      <ShellLayout title="Capture Observation - IEPilot">
        <div className="max-w-2xl mx-auto flex flex-col min-h-[calc(100vh-140px)] pb-32 animate-slide-up-fade relative">
          
          {/* Header Controls Container */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-md mb-lg pb-md border-b border-outline-variant/10">
            {/* Student Dropdown Selector */}
            <div className="flex items-center gap-2 bg-surface-container px-4 py-2 rounded-2xl border border-outline-variant/10 shadow-sm shrink-0 w-fit">
              <span className="material-symbols-outlined text-[20px] text-primary">person</span>
              <select
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                className="bg-transparent border-none text-on-surface font-label-md pr-8 py-0 focus:ring-0 cursor-pointer appearance-none text-sm font-semibold select-none h-6"
              >
                <option value="" disabled>Choose a student...</option>
                {students.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.grade})
                  </option>
                ))}
              </select>
            </div>

            {/* Category Ribbon */}
            <div className="flex items-center gap-xs overflow-x-auto pb-1 scrollbar-hide shrink-0">
              {["Behavioral", "Academic", "Speech", "Executive Function"].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`h-9 px-4 rounded-full font-label-md text-xs transition-all cursor-pointer border ${
                    category === cat
                      ? "bg-primary-container text-on-primary-container border-primary font-bold shadow-sm"
                      : "bg-[#F1F5F9] text-on-surface-variant hover:bg-[#E2E8F0] border-transparent"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Optional OCR Trigger link */}
          <div className="mb-md">
            <button
              onClick={() => setIsOcrOpen(true)}
              className="inline-flex items-center gap-2 text-primary font-label-md hover:underline cursor-pointer bg-primary/10 px-4 py-2 rounded-full text-xs font-bold"
            >
              <span className="material-symbols-outlined text-[16px]">document_scanner</span>
              Scan Worksheet / Photo
            </button>
          </div>

          {/* Minimalist Writing Canvas */}
          <div className="flex-1 flex flex-col bg-transparent relative z-10">
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Start typing or dictate voice note to capture your classroom observation..."
              className="w-full bg-transparent text-[#0A0737] font-body-lg text-[20px] leading-relaxed border-0 focus:ring-0 focus:outline-none resize-none flex-grow min-h-[350px] placeholder:text-outline-variant placeholder:italic"
            ></textarea>
            
            <div className="flex justify-between items-center font-label-sm text-[12px] text-on-surface-variant mt-2 border-t border-outline-variant/10 pt-sm px-1">
              <span>Student: <strong className="text-on-surface">{students.find(s => s.id === studentId)?.name || "Select"}</strong></span>
              <span>{getWordCount(text)} words | {text.length} characters</span>
            </div>
          </div>

          {/* Floating Glassmorphic Dictation Island */}
          <div className={`fixed bottom-24 left-1/2 -translate-x-1/2 z-40 w-[92%] max-w-[480px] bg-white/80 dark:bg-black/85 backdrop-blur-xl border border-white/50 dark:border-white/10 rounded-[32px] p-3 shadow-[0px_24px_48px_rgba(109,94,249,0.16)] flex items-center justify-between gap-3 transition-all duration-300 ${
            isRecording ? "scale-102 border-error/25 bg-white/90" : ""
          }`}>
            
            {/* Left: Action controls toggling dynamically */}
            <div className="flex items-center gap-3">
              <button
                onClick={toggleRecording}
                className={`w-12 h-12 rounded-full flex items-center justify-center shadow-[inset_0px_2px_4px_rgba(255,255,255,0.8),_0px_8px_16px_rgba(109,94,249,0.15)] hover:scale-95 transition-transform duration-200 cursor-pointer ${
                  isRecording ? "bg-error text-white animate-pulse" : "bg-primary text-white"
                }`}
              >
                <span className="material-symbols-outlined text-[24px]">
                  {isRecording ? "stop" : "mic"}
                </span>
              </button>

              {/* Status and reactive waveforms */}
              {isRecording ? (
                <div className="flex items-center gap-md select-none">
                  <span className="font-label-md text-sm text-error font-bold tracking-wider animate-pulse">
                    {formatTime(timerSeconds)}
                  </span>
                  
                  {/* Waveform graphic matching the redesign */}
                  <div className="flex items-end gap-1.5 h-6">
                    <div className="w-1 bg-error rounded-full h-full animate-[bounce_1.5s_infinite_100ms]"></div>
                    <div className="w-1 bg-error rounded-full h-2/3 animate-[bounce_1.5s_infinite_300ms]"></div>
                    <div className="w-1 bg-error rounded-full h-5/6 animate-[bounce_1.5s_infinite_150ms]"></div>
                    <div className="w-1 bg-error rounded-full h-1/2 animate-[bounce_1.5s_infinite_400ms]"></div>
                    <div className="w-1 bg-error rounded-full h-2/3 animate-[bounce_1.5s_infinite_250ms]"></div>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col text-left">
                  <span className="font-label-md text-xs text-on-surface font-semibold select-none leading-none">
                    Voice Dictation
                  </span>
                  <span className="text-[11px] text-on-surface-variant font-medium select-none">
                    Tap to speak observation
                  </span>
                </div>
              )}
            </div>

            {/* Right: Submit Button */}
            <div className="flex gap-2">
              {isRecording && (
                <button
                  onClick={() => setIsRecording(false)}
                  className="px-4 py-2.5 rounded-2xl bg-surface-container hover:bg-surface-container-high text-on-surface-variant font-label-md text-xs cursor-pointer transition-colors font-bold"
                >
                  Cancel
                </button>
              )}
              <button
                onClick={handleSave}
                disabled={!studentId || !text.trim() || isRecording}
                className="px-5 py-2.5 rounded-2xl bg-primary text-on-primary font-label-md text-xs cursor-pointer transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-sm font-bold"
              >
                Save Note
              </button>
            </div>
          </div>

          {/* OCR Scanner Dialog Modal */}
          {isOcrOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
              <div className="bg-surface rounded-[32px] p-lg max-w-[420px] w-full mx-4 shadow-2xl border border-outline-variant/10 text-center relative overflow-hidden flex flex-col gap-md">
                
                <h3 className="font-headline-md text-on-surface font-bold text-xl">Worksheet Document Scanner</h3>
                <p className="font-body-md text-on-surface-variant text-sm">
                  Upload or drop an assessment worksheet photo. The AI will extract and transcribe progress text automatically.
                </p>

                {/* Sweeping Laser Scan box */}
                <div className="relative border-2 border-dashed border-primary/20 rounded-2xl h-44 bg-surface-container-low flex flex-col items-center justify-center overflow-hidden group">
                  
                  {isScanning ? (
                    <>
                      {/* Laser Line */}
                      <div className="absolute left-0 w-full h-[3px] bg-green-500 shadow-[0_0_12px_#22c55e] animate-scan-laser z-20"></div>
                      
                      {/* Scanning mockup text */}
                      <div className="text-[10px] text-outline/50 flex flex-col gap-1 p-md text-left select-none opacity-50">
                        <span>[OCR ENGAGE...]</span>
                        <span>[ROW 1]: MASTERY=85% TRIAL_COUNT=10</span>
                        <span>[ROW 2]: MATH_REMAINDER_DIVISION_SUCCESS</span>
                      </div>
                    </>
                  ) : ocrSuccess ? (
                    <div className="flex flex-col items-center gap-sm">
                      <div className="w-12 h-12 rounded-full bg-secondary-container text-secondary flex items-center justify-center shadow-md animate-bounce">
                        <span className="material-symbols-outlined text-[24px]">check</span>
                      </div>
                      <span className="font-label-md text-xs text-secondary font-bold">Transcription Complete!</span>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-sm cursor-pointer p-md" onClick={handleOcrScan}>
                      <span className="material-symbols-outlined text-[36px] text-primary/60">cloud_upload</span>
                      <span className="font-label-md text-xs text-on-surface font-semibold">
                        Click here to select math_quiz_maya.png
                      </span>
                      <span className="text-[10px] text-on-surface-variant">PNG or JPEG up to 5MB</span>
                    </div>
                  )}
                </div>

                {/* Cancel / Close controls */}
                {!isScanning && (
                  <button
                    onClick={() => setIsOcrOpen(false)}
                    className="w-full h-11 rounded-2xl bg-surface-container text-primary font-label-md hover:bg-surface-container-high transition-colors cursor-pointer font-bold text-xs"
                  >
                    Close
                  </button>
                )}
              </div>
            </div>
          )}

        </div>
      </ShellLayout>
    </StyledKeyframes>
  );
}

export default function CaptureScreenPage() {
  return (
    <Suspense fallback={<div className="p-xl text-center font-body-lg text-primary">Loading capture details...</div>}>
      <CaptureScreenContent />
    </Suspense>
  );
}

// Inline component to render style animations since Tailwind config keyframes are parsed
function StyledKeyframes({ children }: { children: React.ReactNode }) {
  return (
    <>
      <style>{`
        .pulse-ring {
          animation: pulse-ring 2s cubic-bezier(0.215, 0.61, 0.355, 1) infinite;
        }
        .pulse-ring-delay {
          animation: pulse-ring 2s cubic-bezier(0.215, 0.61, 0.355, 1) infinite;
          animation-delay: 1s;
        }
        @keyframes pulse-ring {
          0% { transform: scale(1); opacity: 0.6; }
          100% { transform: scale(1.6); opacity: 0; }
        }
        .animate-scan-laser {
          animation: scan-laser 2s ease-in-out infinite;
        }
        @keyframes scan-laser {
          0% { top: 0%; }
          50% { top: 100%; }
          100% { top: 0%; }
        }
      `}</style>
      {children}
    </>
  );
}
