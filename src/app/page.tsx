"use client";

import { FormEvent, useState } from "react";

type Message = {
  role: "user" | "assistant";
  content: string;
};

const starters = [
  "Plan a focused day for me",
  "Explain a concept simply",
  "Draft a project update",
];

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  async function sendMessage(event: FormEvent) {
    event.preventDefault();
    const prompt = input.trim();
    if (!prompt || loading) return;

    const nextMessages: Message[] = [...messages, { role: "user", content: prompt }];
    setMessages(nextMessages);
    setInput("");
    setLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: nextMessages }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Request failed");
      setMessages((current) => [
        ...current,
        { role: "assistant", content: data.message },
      ]);
    } catch (error) {
      setMessages((current) => [
        ...current,
        {
          role: "assistant",
          content:
            error instanceof Error
              ? error.message
              : "Something went wrong. Please try again.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function startConversation(prompt: string) {
    setInput(prompt);
  }

  return (
    <main className="min-h-screen bg-[#f7f7f4] text-[#1d1d1b]">
      <header className="flex h-[72px] items-center justify-between border-b border-black/8 px-6 md:px-10">
        <div className="flex items-center gap-3">
          <div className="grid h-9 w-9 place-items-center rounded-xl bg-[#272725] text-sm font-semibold text-white">
            Ai
          </div>
          <span className="text-sm font-semibold tracking-tight">AI Agent</span>
        </div>
        <button
          onClick={() => setMessages([])}
          className="rounded-lg border border-black/10 bg-white px-3 py-2 text-xs font-medium shadow-sm transition hover:bg-[#efefeb]"
        >
          New chat
        </button>
      </header>

      <section className="mx-auto flex min-h-[calc(100vh-72px)] w-full max-w-4xl flex-col px-5 pb-6 md:px-10">
        {messages.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center py-16 text-center">
            <div className="mb-6 grid h-14 w-14 place-items-center rounded-2xl border border-black/8 bg-white shadow-[0_12px_40px_rgba(0,0,0,.06)]">
              <span className="text-xl font-bold">A</span>
            </div>
            <h1 className="mb-3 text-3xl font-semibold tracking-tight md:text-4xl">
              How can I help?
            </h1>
            <p className="mb-9 max-w-md text-sm leading-6 text-black/55">
              Ask a question, develop an idea, or turn a rough thought into a clear plan.
            </p>
            <div className="grid w-full max-w-2xl gap-3 sm:grid-cols-3">
              {starters.map((starter) => (
                <button
                  key={starter}
                  onClick={() => startConversation(starter)}
                  className="rounded-xl border border-black/8 bg-white p-4 text-left text-sm leading-5 shadow-[0_4px_16px_rgba(0,0,0,.025)] transition hover:-translate-y-0.5 hover:border-black/15"
                >
                  {starter}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex-1 space-y-6 py-8">
            {messages.map((message, index) => (
              <div
                key={`${message.role}-${index}`}
                className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[82%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-6 ${
                    message.role === "user"
                      ? "bg-[#272725] text-white"
                      : "border border-black/8 bg-white"
                  }`}
                >
                  {message.content}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="rounded-2xl border border-black/8 bg-white px-4 py-3 text-sm text-black/45">
                  Thinking...
                </div>
              </div>
            )}
          </div>
        )}

        <form
          onSubmit={sendMessage}
          className="sticky bottom-6 flex items-end gap-2 rounded-2xl border border-black/10 bg-white p-2 shadow-[0_12px_40px_rgba(0,0,0,.08)]"
        >
          <textarea
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                event.currentTarget.form?.requestSubmit();
              }
            }}
            rows={1}
            placeholder="Message AI Agent..."
            className="max-h-32 flex-1 resize-none bg-transparent px-3 py-3 text-sm outline-none placeholder:text-black/35"
          />
          <button
            type="submit"
            disabled={!input.trim() || loading}
            className="mb-1 grid h-9 w-9 flex-none place-items-center rounded-xl bg-[#272725] text-white transition disabled:cursor-not-allowed disabled:opacity-30"
            aria-label="Send message"
          >
            ↑
          </button>
        </form>
      </section>
    </main>
  );
}
