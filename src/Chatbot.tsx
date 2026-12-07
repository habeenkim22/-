import React, { useEffect, useRef, useState } from "react";
import { MessageCircle, X } from "lucide-react";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
}

const INITIAL_MESSAGE: ChatMessage = {
  id: "welcome",
  role: "assistant",
  text: "안녕하세요! 무엇이든 물어보세요.",
};

const STEP_LABELS: Record<string, string> = {
  start: "시작 화면",
  q: "1단계 경험 진단",
  profile: "2단계 강점 프로필",
  cond: "3단계 희망 조건 설정",
  jobs: "4단계 추천 직업 목록",
  plan: "5단계 실행 계획",
};

const WAGE_LABELS: Record<string, string> = {
  lt200: "200만 원 미만",
  "200-250": "200~250만 원",
  "250+": "250만 원 이상",
  any: "상관없음",
};

function readCurrentPageContext() {
  try {
    const raw = localStorage.getItem("expCareer_v2");
    const parsed = raw ? (JSON.parse(raw) as Record<string, unknown>) : {};
    const step = typeof parsed.step === "string" ? parsed.step : "start";
    const region =
      parsed.region === "any"
        ? "서울 전체"
        : typeof parsed.region === "string"
        ? parsed.region
        : undefined;
    const wage =
      typeof parsed.wage === "string" ? WAGE_LABELS[parsed.wage] : undefined;
    const planTitle =
      step === "plan"
        ? document.getElementById("t-plan")?.textContent?.replace(", 이렇게 시작해 보세요", "").trim()
        : undefined;

    return {
      stepName: STEP_LABELS[step] || step,
      regionLabel: region,
      wageLabel: wage,
      selectedJobName: planTitle || undefined,
    };
  } catch {
    return {};
  }
}

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_MESSAGE]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [hasBottomDock, setHasBottomDock] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const dock = document.getElementById("dock");
    if (!dock) return;

    const updateDockState = () => {
      setHasBottomDock(!dock.hidden);
    };

    updateDockState();
    const observer = new MutationObserver(updateDockState);
    observer.observe(dock, { attributes: true, attributeFilter: ["hidden"] });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isLoading, isOpen]);

  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        inputRef.current?.focus();
      }, 60);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        setIsOpen(false);
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  async function sendMessage() {
    const trimmed = input.trim();
    if (!trimmed || isLoading) return;

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      text: trimmed,
    };

    const nextMessages = [...messages, userMessage];
    setMessages(nextMessages);
    setInput("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: nextMessages.map((m) => ({
            role: m.role,
            text: m.text,
          })),
          pageContext: readCurrentPageContext(),
        }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        reply?: string;
        error?: string;
      };

      if (!response.ok || !data.reply) {
        throw new Error(
          data.error || "답변을 가져오는 중 문제가 생겼어요. 잠시 후 다시 시도해 주세요."
        );
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `bot-${Date.now()}`,
          role: "assistant",
          text: data.reply as string,
        },
      ]);
    } catch (err: unknown) {
      const errorText =
        err instanceof Error
          ? err.message
          : "답변을 가져오는 중 문제가 생겼어요. 잠시 후 다시 시도해 주세요.";

      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: "assistant",
          text: errorText,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    void sendMessage();
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" && !e.nativeEvent.isComposing) {
      e.preventDefault();
      void sendMessage();
    }
  }

  const buttonBottomClass = hasBottomDock ? "bottom-[104px]" : "bottom-5";
  const windowBottomClass = hasBottomDock ? "bottom-[168px]" : "bottom-[84px]";

  return (
    <>
      {isOpen && (
        <section
          aria-label="안내 챗봇 대화창"
          className={`fixed left-3 right-3 sm:left-auto sm:right-[18px] sm:w-[380px] ${windowBottomClass} z-30 flex flex-col overflow-hidden rounded-[22px] border-2 border-[var(--line)] bg-[var(--card)] text-[var(--ink)] shadow-[0_14px_38px_rgba(20,26,40,0.22)] transition-[bottom] duration-200 ${
            hasBottomDock
              ? "max-h-[min(460px,calc(100dvh-190px))]"
              : "max-h-[min(540px,calc(100dvh-110px))]"
          }`}
        >
          <div className="flex items-center justify-between border-b border-[var(--line)] bg-[var(--navy)] px-4 py-3 text-[var(--bg)]">
            <div className="flex items-center gap-2">
              <MessageCircle className="h-5 w-5 text-[#FFC9B8]" aria-hidden="true" />
              <span className="text-[16px] font-bold leading-none">안내 챗봇</span>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="챗봇 창 닫기"
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[var(--bg)]/85 transition-colors hover:bg-white/15 hover:text-[var(--bg)]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto bg-[var(--bg)] px-4 py-4">
            {messages.map((msg) => {
              const isUser = msg.role === "user";
              return (
                <div
                  key={msg.id}
                  className={`flex ${isUser ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[85%] rounded-[18px] px-3.5 py-2.5 text-[15px] leading-[1.55] whitespace-pre-wrap break-keep ${
                      isUser
                        ? "rounded-br-[6px] bg-[var(--accent)] text-[var(--accentInk)]"
                        : "rounded-bl-[6px] border border-[var(--line)] bg-[var(--card)] text-[var(--ink)]"
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              );
            })}

            {isLoading && (
              <div className="flex justify-start" aria-live="polite">
                <div className="max-w-[85%] rounded-[18px] rounded-bl-[6px] border border-[var(--line)] bg-[var(--soft)] px-3.5 py-2.5 text-[15px] leading-[1.55] text-[var(--sub)]">
                  답변을 준비하고 있어요…
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-[var(--line)] bg-[var(--card)] p-3"
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="궁금한 점을 입력해 주세요"
              aria-label="질문 입력창"
              className="min-h-[44px] flex-1 rounded-[12px] border-2 border-[var(--line)] bg-[var(--bg)] px-3.5 text-[15px] text-[var(--ink)] placeholder:text-[var(--sub)] focus:border-[var(--navy)] focus:outline-none"
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="min-h-[44px] shrink-0 cursor-pointer rounded-[12px] bg-[var(--accent)] px-4 text-[15px] font-bold text-[var(--accentInk)] transition-opacity disabled:cursor-not-allowed disabled:bg-[var(--line)] disabled:text-[var(--sub)]"
            >
              전송
            </button>
          </form>
        </section>
      )}

      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-label={isOpen ? "챗봇 닫기" : "챗봇 열기"}
        className={`fixed right-[18px] ${buttonBottomClass} z-30 flex min-h-[52px] cursor-pointer items-center gap-2 rounded-full bg-[var(--accent)] px-5 text-[16px] font-bold text-[var(--accentInk)] shadow-[0_6px_20px_rgba(47,62,92,0.24)] transition-[bottom,transform] duration-200 hover:scale-[1.03] active:scale-[0.98]`}
      >
        <MessageCircle className="h-5 w-5" aria-hidden="true" />
        <span>챗봇</span>
      </button>
    </>
  );
}
