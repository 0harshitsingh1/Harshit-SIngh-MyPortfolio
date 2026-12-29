"use client";

import { useState, useRef, useEffect, useCallback, FormEvent, KeyboardEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { X, Send } from "lucide-react";

const AgentIcon = ({ className }: { className?: string }) => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    {/* Short rounded antenna */}
    <rect x="10.8" y="2.4" width="2.4" height="4.4" rx="1.2" />
    {/* Left & right ears */}
    <rect x="2.1" y="9.8" width="2.4" height="6.2" rx="1.1" />
    <rect x="19.5" y="9.8" width="2.4" height="6.2" rx="1.1" />
    {/* Rounded head with transparent round eye cutouts */}
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M8.4 6.2H15.6C17.3673 6.2 18.8 7.63269 18.8 9.4V15.6C18.8 17.3673 17.3673 18.8 15.6 18.8H8.4C6.63269 18.8 5.2 17.3673 5.2 15.6V9.4C5.2 7.63269 6.63269 6.2 8.4 6.2ZM9.5 10.95C8.58873 10.95 7.85 11.6887 7.85 12.6C7.85 13.5113 8.58873 14.25 9.5 14.25C10.4113 14.25 11.15 13.5113 11.15 12.6C11.15 11.6887 10.4113 10.95 9.5 10.95ZM14.5 10.95C13.5887 10.95 12.85 11.6887 12.85 12.6C12.85 13.5113 13.5887 14.25 14.5 14.25C15.4113 14.25 16.15 13.5113 16.15 12.6C16.15 11.6887 15.4113 10.95 14.5 10.95Z"
    />
  </svg>
);

const CONTACT_EMAIL = "harshitsingh.vtu@gmail.com";
const MAX_MESSAGE_LENGTH = 500;
const MAX_HISTORY_MESSAGES = 6;

const SUGGESTED_QUESTIONS = [
  "What are his skills?",
  "What projects has he built?",
  "How can I contact him?",
];

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  isError?: boolean;
}

function renderTextWithEmail(text: string) {
  const parts = text.split(CONTACT_EMAIL);
  if (parts.length === 1) {
    return text;
  }

  return parts.map((part, index) => (
    <span key={index}>
      {part}
      {index < parts.length - 1 && (
        <a
          href={`mailto:${CONTACT_EMAIL}`}
          className="underline decoration-[#FF2E43]/70 underline-offset-2 hover:text-white transition-colors inline-block [overflow-wrap:anywhere]"
        >
          {CONTACT_EMAIL}
        </a>
      )}
    </span>
  ));
}

export default function ChatAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  const toggleButtonRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const idCounterRef = useRef(0);

  const nextId = () => {
    idCounterRef.current += 1;
    return `msg-${idCounterRef.current}`;
  };

  const closePanel = useCallback(() => {
    setIsOpen(false);
    // Return focus to the launcher button after closing
    requestAnimationFrame(() => {
      toggleButtonRef.current?.focus();
    });
  }, []);

  useEffect(() => {
    if (isOpen) {
      const timer = requestAnimationFrame(() => {
        inputRef.current?.focus();
      });
      return () => cancelAnimationFrame(timer);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const handleGlobalKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closePanel();
      }
    };

    window.addEventListener("keydown", handleGlobalKeyDown);
    return () => window.removeEventListener("keydown", handleGlobalKeyDown);
  }, [isOpen, closePanel]);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({
        behavior: prefersReducedMotion ? "auto" : "smooth",
      });
    }
  }, [messages, isLoading, isOpen, prefersReducedMotion]);

  // Auto-grow composer textarea as text wraps or spans multiple lines
  useEffect(() => {
    const textarea = inputRef.current;
    if (!textarea) return;

    const maxHeight = 120;
    textarea.style.height = "auto";
    const nextHeight = Math.min(textarea.scrollHeight, maxHeight);
    textarea.style.height = `${nextHeight}px`;
    textarea.style.overflowY = textarea.scrollHeight > maxHeight ? "auto" : "hidden";
  }, [input, isOpen]);

  const sendMessage = useCallback(
    async (rawText: string) => {
      const trimmed = rawText.trim();
      if (!trimmed || isLoading) return;

      const capped = trimmed.slice(0, MAX_MESSAGE_LENGTH);
      const userMessage: ChatMessage = {
        id: nextId(),
        role: "user",
        content: capped,
      };

      const nextHistory = [...messages.filter((m) => !m.isError), userMessage].slice(
        -MAX_HISTORY_MESSAGES
      );

      setMessages((prev) => [...prev, userMessage].slice(-MAX_HISTORY_MESSAGES));
      setInput("");
      setIsLoading(true);

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            messages: nextHistory.map(({ role, content }) => ({
              role,
              content: role === "assistant" ? content.slice(0, 2000) : content.slice(0, MAX_MESSAGE_LENGTH),
            })),
          }),
        });

        let data: { reply?: unknown; error?: unknown } = {};
        try {
          data = (await res.json()) as { reply?: unknown; error?: unknown };
        } catch {
          // Handled by fallback error below
        }

        if (!res.ok || typeof data.reply !== "string" || !data.reply.trim()) {
          const fallbackError =
            typeof data.error === "string" && data.error.trim()
              ? data.error.trim()
              : `Sorry, something went wrong. Please try again or email Harshit at ${CONTACT_EMAIL}.`;

          setMessages((prev) =>
            [
              ...prev,
              {
                id: nextId(),
                role: "assistant" as const,
                content: fallbackError,
                isError: true,
              },
            ].slice(-MAX_HISTORY_MESSAGES)
          );
          return;
        }

        setMessages((prev) =>
          [
            ...prev,
            {
              id: nextId(),
              role: "assistant" as const,
              content: data.reply as string,
            },
          ].slice(-MAX_HISTORY_MESSAGES)
        );
      } catch {
        setMessages((prev) =>
          [
            ...prev,
            {
              id: nextId(),
              role: "assistant" as const,
              content: `Sorry, I couldn't connect right now. Please try again or email Harshit directly at ${CONTACT_EMAIL}.`,
              isError: true,
            },
          ].slice(-MAX_HISTORY_MESSAGES)
        );
      } finally {
        setIsLoading(false);
        requestAnimationFrame(() => {
          inputRef.current?.focus();
        });
      }
    },
    [isLoading, messages]
  );

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    void sendMessage(input);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      void sendMessage(input);
    }
  };

  const remaining = MAX_MESSAGE_LENGTH - input.length;

  return (
    <>
      {/* Floating launcher button */}
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            ref={toggleButtonRef}
            type="button"
            onClick={() => setIsOpen(true)}
            aria-label="Ask about me"
            aria-expanded={isOpen}
            aria-controls="portfolio-chat-panel"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: 12, scale: 0.95 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.2, ease: "easeOut" }}
            className="fixed bottom-5 right-5 z-[60] inline-flex items-center gap-2.5 rounded-full bg-transparent focus-visible:outline-none group cursor-pointer"
          >
            <span className="hidden sm:inline-flex items-center rounded-full border border-[#FF2E43] bg-[#17171C] px-3.5 py-1.5 text-xs font-medium text-white shadow-[0_6px_20px_rgba(0,0,0,0.45)] whitespace-nowrap group-hover:bg-[#1f1f26] group-focus-visible:ring-2 group-focus-visible:ring-white motion-safe:transition-colors">
              Ask about me
            </span>
            <span className="inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#FF2E43] text-white shadow-[0_8px_30px_rgba(255,46,67,0.4)] group-hover:bg-[#e62639] group-focus-visible:ring-2 group-focus-visible:ring-white group-focus-visible:ring-offset-2 group-focus-visible:ring-offset-[#0a0a0f] motion-safe:transition-all motion-safe:duration-200 motion-safe:group-hover:-translate-y-0.5">
              <AgentIcon className="h-7 w-7 shrink-0" />
            </span>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Dark chat panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            id="portfolio-chat-panel"
            role="dialog"
            aria-modal="false"
            aria-labelledby="chat-panel-title"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: 20, scale: 0.98 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.22, ease: "easeOut" }}
            className="fixed inset-x-0 bottom-0 z-[60] flex h-[82dvh] max-h-[82dvh] w-full flex-col overflow-hidden rounded-t-2xl border border-white/10 bg-[#17171C] text-gray-100 shadow-[0_20px_60px_rgba(0,0,0,0.65)] sm:inset-x-auto sm:bottom-5 sm:right-5 sm:h-[540px] sm:max-h-[calc(100dvh-2.5rem)] sm:w-[380px] sm:max-w-[calc(100vw-2.5rem)] sm:rounded-2xl"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-3 border-b border-white/10 bg-[#17171C] px-4 py-3.5">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <AgentIcon className="h-4 w-4 shrink-0 text-[#FF2E43]" />
                  <h2 id="chat-panel-title" className="text-sm font-semibold text-white truncate">
                    Ask about me
                  </h2>
                  <span className="inline-flex items-center rounded-full border border-[#FF2E43]/40 bg-[#FF2E43]/15 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#ff707e]">
                    AI
                  </span>
                </div>
                <p className="mt-1 text-[11px] leading-snug text-gray-400">
                  AI assistant — can make mistakes. Answers only from portfolio info.
                </p>
              </div>
              <button
                type="button"
                onClick={closePanel}
                aria-label="Close chat"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-gray-400 hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF2E43] transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Messages area */}
            <div
              role="log"
              aria-live="polite"
              aria-label="Chat conversation"
              className="flex-1 overflow-y-auto px-4 py-4 space-y-3"
            >
              {messages.length === 0 && !isLoading && (
                <div className="space-y-4">
                  <div className="rounded-2xl rounded-tl-sm border border-white/10 bg-white/[0.05] px-3.5 py-3 text-sm leading-relaxed text-gray-200">
                    Hi! I&apos;m Harshit&apos;s AI assistant. Ask me anything about his skills, projects, education, certifications, or how to reach him.
                  </div>

                  <div className="space-y-2">
                    <p className="text-[11px] font-medium uppercase tracking-wider text-gray-400">
                      Suggested questions
                    </p>
                    <div className="flex flex-col gap-2">
                      {SUGGESTED_QUESTIONS.map((question) => (
                        <button
                          key={question}
                          type="button"
                          onClick={() => void sendMessage(question)}
                          className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-left text-sm text-gray-200 hover:border-[#FF2E43] hover:bg-[#FF2E43]/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF2E43] motion-safe:transition-colors cursor-pointer"
                        >
                          {question}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap break-words ${
                      message.role === "user"
                        ? "rounded-tr-sm bg-[#FF2E43] text-white"
                        : message.isError
                          ? "rounded-tl-sm border border-[#FF2E43]/40 bg-[#FF2E43]/10 text-gray-100"
                          : "rounded-tl-sm border border-white/10 bg-white/[0.06] text-gray-100"
                    }`}
                  >
                    {renderTextWithEmail(message.content)}
                  </div>
                </div>
              ))}

              {isLoading && (
                <div className="flex justify-start">
                  <div
                    role="status"
                    aria-label="Assistant is typing"
                    className="inline-flex items-center gap-1.5 rounded-2xl rounded-tl-sm border border-white/10 bg-white/[0.06] px-4 py-3"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-gray-300 motion-safe:animate-bounce motion-safe:[animation-delay:-0.3s]" />
                    <span className="h-1.5 w-1.5 rounded-full bg-gray-300 motion-safe:animate-bounce motion-safe:[animation-delay:-0.15s]" />
                    <span className="h-1.5 w-1.5 rounded-full bg-gray-300 motion-safe:animate-bounce" />
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Composer */}
            <form
              onSubmit={handleSubmit}
              className="border-t border-white/10 bg-[#17171C] px-3.5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
            >
              <div className="flex items-end gap-2 rounded-2xl border border-white/12 bg-[#1F1F26] py-1.5 pl-3.5 pr-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.03)] focus-within:border-[#FF2E43]/75 focus-within:ring-2 focus-within:ring-[#FF2E43]/20 motion-safe:transition-[border-color,box-shadow]">
                <textarea
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value.slice(0, MAX_MESSAGE_LENGTH))}
                  onKeyDown={handleKeyDown}
                  maxLength={MAX_MESSAGE_LENGTH}
                  rows={1}
                  wrap="soft"
                  placeholder="Ask about Harshit..."
                  aria-label="Ask a question about Harshit"
                  disabled={isLoading}
                  className="max-h-[120px] min-h-[36px] flex-1 resize-none overflow-hidden bg-transparent py-2 text-sm leading-5 text-white placeholder:text-gray-500 [overflow-wrap:anywhere] focus:outline-none disabled:opacity-60"
                />
                <button
                  type="submit"
                  disabled={isLoading || !input.trim()}
                  aria-label="Send message"
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#FF2E43] text-white hover:bg-[#e62639] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white disabled:cursor-not-allowed disabled:opacity-40 motion-safe:transition-colors cursor-pointer"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              <div className="mt-1.5 flex items-center justify-between px-1 text-[11px] text-gray-500">
                <span>Enter to send · Shift+Enter for new line</span>
                <span className={remaining <= 50 ? "text-[#ff707e]" : "text-gray-500"}>
                  {input.length}/{MAX_MESSAGE_LENGTH}
                </span>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
