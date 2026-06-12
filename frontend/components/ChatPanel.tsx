"use client";

import { FormEvent, useRef, useState } from "react";
import { Bot, Send, UserRound } from "lucide-react";
import { askPolicy, type ChatMessage } from "@/lib/api";

const STARTERS = [
  "What is covered?",
  "What is not covered?",
  "How do I file a claim?",
  "What should I be careful about?",
];

export function ChatPanel({ policyId }: { policyId: string }) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content: "Ask me anything about this policy. I will answer from the uploaded PDF.",
    },
  ]);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  async function sendMessage(message: string) {
    const trimmed = message.trim();
    if (!trimmed || isSending) return;

    setMessages((current) => [...current, { role: "user", content: trimmed }]);
    setInput("");
    setIsSending(true);

    try {
      const answer = await askPolicy(policyId, trimmed);
      setMessages((current) => [...current, { role: "assistant", content: answer }]);
    } catch (error) {
      setMessages((current) => [
        ...current,
        {
          role: "assistant",
          content: error instanceof Error ? error.message : "Something went wrong.",
        },
      ]);
    } finally {
      setIsSending(false);
      inputRef.current?.focus();
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void sendMessage(input);
  }

  return (
    <section className="flex h-full min-h-[620px] flex-col rounded-lg border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-200 p-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-ink text-white">
            <Bot className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-semibold text-ink">Chat With Policy</h2>
            <p className="text-sm text-slate-500">Grounded answers from the uploaded PDF</p>
          </div>
        </div>
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto p-5">
        {messages.map((message, index) => {
          const isUser = message.role === "user";
          return (
            <div key={`${message.role}-${index}`} className={`flex gap-3 ${isUser ? "justify-end" : ""}`}>
              {!isUser && (
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-mint text-ocean">
                  <Bot className="h-4 w-4" />
                </div>
              )}
              <div
                className={`max-w-[86%] whitespace-pre-wrap rounded-lg px-4 py-3 text-sm leading-6 ${
                  isUser ? "bg-ink text-white" : "bg-slate-100 text-slate-700"
                }`}
              >
                {message.content}
              </div>
              {isUser && (
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-slate-100 text-slate-600">
                  <UserRound className="h-4 w-4" />
                </div>
              )}
            </div>
          );
        })}
        {isSending && <div className="text-sm text-slate-500">Reading the policy...</div>}
      </div>

      <div className="border-t border-slate-200 p-4">
        <div className="mb-3 flex flex-wrap gap-2">
          {STARTERS.map((starter) => (
            <button
              key={starter}
              type="button"
              onClick={() => void sendMessage(starter)}
              className="rounded-full border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:border-ocean hover:text-ocean"
            >
              {starter}
            </button>
          ))}
        </div>
        <form onSubmit={handleSubmit} className="flex gap-2">
          <input
            ref={inputRef}
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="Ask about coverage, exclusions, claims..."
            className="min-w-0 flex-1 rounded-md border border-slate-200 px-4 py-3 text-sm outline-none focus:border-ocean focus:ring-2 focus:ring-ocean/15"
          />
          <button
            type="submit"
            disabled={isSending || !input.trim()}
            className="inline-flex items-center justify-center rounded-md bg-ocean px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:bg-slate-300"
            aria-label="Send message"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
    </section>
  );
}

