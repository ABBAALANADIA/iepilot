import { NextRequest, NextResponse } from "next/server";
import { createEvent, InMemorySessionService, Runner } from "@google/adk";
import { createPilotAgent } from "@/agents/pilotAgent";
import { adminAuth } from "@/lib/firebase-admin";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const { message, chatHistory } = await req.json();

    // ── API Key check ──────────────────────────────────────────────
    const apiKey =
      process.env.GEMINI_API_KEY ||
      process.env.GOOGLE_GENAI_API_KEY ||
      process.env.GOOGLE_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        {
          error: "API Key Missing",
          message:
            "Please set GEMINI_API_KEY or GOOGLE_API_KEY in your local .env.local file to activate the real AI Copilot.",
        },
        { status: 400 }
      );
    }

    // Ensure the Google Gen AI SDK has its required env vars populated
    if (!process.env.GEMINI_API_KEY) {
      process.env.GEMINI_API_KEY = apiKey;
    }
    if (!process.env.GOOGLE_GENAI_API_KEY) {
      process.env.GOOGLE_GENAI_API_KEY = apiKey;
    }

    // ── Authenticate the calling user ──────────────────────────────
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return NextResponse.json(
        { error: "Unauthorized", message: "Missing or invalid Authorization header." },
        { status: 401 }
      );
    }

    const idToken = authHeader.split("Bearer ")[1];
    let uid: string;

    try {
      const decoded = await adminAuth.verifyIdToken(idToken);
      uid = decoded.uid;
    } catch (verifyErr: any) {
      console.error("Token verification failed:", verifyErr);
      return NextResponse.json(
        { error: "Unauthorized", message: "Invalid or expired Firebase ID token." },
        { status: 401 }
      );
    }

    // ── Create agent scoped to this user's Firestore data ──────────
    const agent = createPilotAgent(uid);
    const sessionService = new InMemorySessionService();
    const runner = new Runner({
      appName: "iep-pilot-app",
      agent,
      sessionService,
    });

    const sessionId = "current-session";
    const userId = uid;

    const session = await sessionService.createSession({
      appName: "iep-pilot-app",
      userId,
      sessionId,
    });

    // Populate conversation history in session
    if (chatHistory && Array.isArray(chatHistory)) {
      const validHistory = chatHistory.filter(
        (msg: any) => msg.id !== "msg-1"
      );

      for (const msg of validHistory) {
        const event = createEvent({
          author: msg.sender === "user" ? "user" : agent.name,
          content: {
            role: msg.sender === "user" ? "user" : "model",
            parts: [{ text: msg.text }],
          },
          invocationId: "init",
        });
        await sessionService.appendEvent({ session, event });
      }
    }

    const stream = runner.runAsync({
      userId,
      sessionId,
      newMessage: {
        role: "user",
        parts: [{ text: message }],
      },
    });

    const encoder = new TextEncoder();
    const customReadableStream = new ReadableStream({
      async start(controller) {
        try {
          for await (const event of stream) {
            if (event.content && event.content.parts) {
              for (const part of event.content.parts) {
                if (part.text) {
                  controller.enqueue(encoder.encode(part.text));
                }
              }
            }
          }
          controller.close();
        } catch (err: any) {
          console.error("Stream execution error:", err);
          controller.enqueue(
            encoder.encode(`\n\n[Error running agent: ${err.message}]`)
          );
          controller.close();
        }
      },
    });

    return new Response(customReadableStream, {
      headers: {
        "Content-Type": "text/event-stream; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
        Connection: "keep-alive",
      },
    });
  } catch (error: any) {
    console.error("Chat API error:", error);
    return NextResponse.json(
      { error: error.message || "An error occurred" },
      { status: 500 }
    );
  }
}
