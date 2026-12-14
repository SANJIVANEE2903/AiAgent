import { NextResponse } from "next/server";

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const messages = body.messages as ChatMessage[] | undefined;

    if (!Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json(
        { error: "Please provide at least one message." },
        { status: 400 },
      );
    }

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      const prompt = messages[messages.length - 1]?.content?.trim();
      return NextResponse.json({
        message: `I’m ready to help with "${prompt}". Add an OPENAI_API_KEY and restart the app to connect this chat to a live AI model.`,
      });
    }

    const baseUrl = (
      process.env.OPENAI_BASE_URL || "https://api.openai.com/v1"
    ).replace(/\/$/, "");
    const response = await fetch(
      `${baseUrl}/chat/completions`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: process.env.OPENAI_MODEL || "gpt-4o-mini",
          messages: [
            {
              role: "system",
              content:
                "You are a concise, practical AI assistant. Give clear, useful answers and ask a focused follow-up question when needed.",
            },
            ...messages,
          ],
          temperature: 0.7,
        }),
      },
    );

    if (!response.ok) {
      const details = await response.text();
      console.error("AI provider request failed:", details);
      return NextResponse.json(
        { error: "The AI provider could not complete your request." },
        { status: 502 },
      );
    }

    const data = await response.json();
    const message =
      data.choices?.[0]?.message?.content ||
      data.choices?.[0]?.text ||
      "I could not generate a response.";

    return NextResponse.json({ message });
  } catch (error) {
    console.error("Chat route failed:", error);
    return NextResponse.json(
      { error: "The request could not be processed." },
      { status: 500 },
    );
  }
}
