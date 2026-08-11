"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import {
  ChevronDown,
  ChevronRight,
  Eraser,
  MessageCircle,
  Send,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { BrandWordmark } from "@/components/brand/BrandWordmark";
import {
  ASSISTANT_PAGES,
  ASSISTANT_STARTERS,
} from "@/lib/assistantKnowledge";
import {
  answerAssistantQuery,
  fingerprintAnswer,
  getPageGuideById,
  listPageTopics,
} from "@/lib/assistantEngine";
import { cn, uid } from "@/lib/utils";

const MAX_MESSAGES = 21; // welcome + 20
const WELCOME_ID = "welcome";

function routeToPageId(pathname) {
  if (!pathname) return "home";
  if (pathname.startsWith("/accounts/") && pathname !== "/accounts") {
    return "customer-detail";
  }
  const map = {
    "/home": "home",
    "/transactions": "transactions",
    "/accounts": "accounts",
    "/credit": "credit",
    "/inventory": "inventory",
    "/purchase-info": "purchase-info",
    "/reports": "reports",
    "/alerts": "alerts",
    "/company": "company",
  };
  return map[pathname] || "home";
}

function trimMessages(list) {
  if (list.length <= MAX_MESSAGES) return list;
  const welcome = list.find((m) => m.id === WELCOME_ID);
  const rest = list.filter((m) => m.id !== WELCOME_ID);
  const kept = rest.slice(-(MAX_MESSAGES - (welcome ? 1 : 0)));
  return welcome ? [welcome, ...kept] : kept;
}

function TypingDots() {
  return (
    <div className="fx-assist-typing flex items-center gap-1 px-1 py-1">
      <span className="h-1.5 w-1.5 rounded-full bg-primary-500" />
      <span className="h-1.5 w-1.5 rounded-full bg-primary-500" />
      <span className="h-1.5 w-1.5 rounded-full bg-primary-500" />
    </div>
  );
}

function ActionCard({ action, index, onOpenTopic }) {
  const [open, setOpen] = useState(false);
  const bodyRef = useRef(null);

  useEffect(() => {
    if (!bodyRef.current) return;
    if (open) {
      gsap.fromTo(
        bodyRef.current,
        { height: 0, opacity: 0 },
        { height: "auto", opacity: 1, duration: 0.28, ease: "power2.out" }
      );
    }
  }, [open]);

  return (
    <div
      className="fx-assist-action overflow-hidden rounded-[10px] border border-fx-border bg-fx-input/70"
      style={{ animationDelay: `${index * 70}ms` }}
    >
      <button
        type="button"
        className="flex w-full items-start gap-2 px-2.5 py-2 text-left cursor-pointer"
        onClick={() => setOpen((v) => !v)}
      >
        <ChevronRight
          className={cn(
            "mt-0.5 h-3.5 w-3.5 shrink-0 text-primary-500 transition-transform duration-200",
            open && "rotate-90"
          )}
        />
        <div className="min-w-0 flex-1">
          <div className="text-[12px] font-bold text-fx-text">{action.name}</div>
          {action.where ? (
            <div className="text-[10.5px] text-fx-muted">{action.where}</div>
          ) : null}
        </div>
      </button>
      {open ? (
        <div ref={bodyRef} className="border-t border-fx-border px-2.5 py-2">
          <div className="text-[12px] leading-relaxed text-fx-text">{action.how}</div>
          {action.details ? (
            <div className="mt-1.5 rounded-md bg-primary-500/10 px-2 py-1.5 text-[11.5px] leading-relaxed text-fx-muted">
              {action.details}
            </div>
          ) : null}
          {action.pageId ? (
            <button
              type="button"
              className="mt-2 text-[11px] font-bold text-primary-500 hover:underline cursor-pointer"
              onClick={() => onOpenTopic?.(action.pageId)}
            >
              Open full {action.name} guide →
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

function StructuredAnswer({ payload, onOpenTopic }) {
  const rootRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const cards = root.querySelectorAll(".fx-assist-action");
    gsap.fromTo(
      cards,
      { opacity: 0, y: 10, scale: 0.98 },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.32,
        stagger: 0.07,
        ease: "power2.out",
        overwrite: true,
      }
    );
  }, [payload]);

  if (payload.kind === "text") {
    return (
      <div className="text-[12.5px] leading-relaxed text-fx-text">{payload.text}</div>
    );
  }

  return (
    <div ref={rootRef} className="space-y-2">
      <div className="font-[family-name:var(--font-brand)] text-[15px] font-bold text-primary-500">
        {payload.title}
      </div>
      {payload.route ? (
        <div className="text-[10.5px] font-bold uppercase tracking-[0.6px] text-fx-muted">
          {payload.pageTitle ? `${payload.pageTitle} · ` : ""}
          {payload.route}
        </div>
      ) : null}
      {payload.summary ? (
        <div className="text-[12.5px] leading-relaxed text-fx-text">{payload.summary}</div>
      ) : null}

      {payload.actions?.length ? (
        <div className="space-y-1.5 pt-1">
          <div className="text-[10px] font-bold uppercase tracking-[0.7px] text-fx-muted">
            {payload.kind === "action" ? "Action detail" : "Tap to expand actions"}
          </div>
          {payload.actions.map((a, i) => (
            <ActionCard
              key={`${a.name}-${i}`}
              action={a}
              index={i}
              onOpenTopic={onOpenTopic}
            />
          ))}
        </div>
      ) : null}

      {payload.tips?.length ? (
        <div className="space-y-1 pt-1">
          <div className="text-[10px] font-bold uppercase tracking-[0.7px] text-fx-muted">
            Tips
          </div>
          {payload.tips.map((tip) => (
            <div
              key={tip}
              className="rounded-[8px] border border-primary-500/20 bg-primary-500/5 px-2 py-1.5 text-[11.5px] text-fx-muted"
            >
              {tip}
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}

const WELCOME_PAYLOAD = {
  kind: "help",
  title: "FINXIS Assistant",
  summary:
    "I float over the demo and explain every screen — buttons, dialogs, filters, and chips — with expandable action cards.",
  actions: [
    {
      name: "Page chips",
      where: "Top row",
      how: "Jump to Shell, Home, Transactions, Accounts, Credit, Inventory, and more.",
      details: "Guides are complete for all 10 demo areas plus the app shell.",
    },
    {
      name: "Guide for this page",
      where: "Header link",
      how: "Builds an interactive map for whatever route you are viewing.",
      details: "",
    },
    {
      name: "Starter prompts",
      where: "Above the composer",
      how: "One-tap questions for invoices, credit payments, alerts, stock, and theme.",
      details: "Repeating the same question won’t spam duplicate answers.",
    },
  ],
  tips: [
    "History keeps welcome + the latest 20 messages.",
    "Expand each action card for minute usage details.",
  ],
};

export function FinxisAssistant() {
  const pathname = usePathname();
  const pageId = routeToPageId(pathname);
  const topics = useMemo(() => listPageTopics(), []);
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [messages, setMessages] = useState(() => [
    { id: WELCOME_ID, role: "assistant", payload: WELCOME_PAYLOAD, fp: "welcome" },
  ]);
  const lastQueryRef = useRef("");
  const lastFpRef = useRef("welcome");
  const animatedIdsRef = useRef(new Set([WELCOME_ID]));
  const panelRef = useRef(null);
  const listRef = useRef(null);
  const inputRef = useRef(null);
  const fabRef = useRef(null);

  useEffect(() => {
    if (!listRef.current) return;
    listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [messages, open, busy]);

  useEffect(() => {
    const nodes = listRef.current?.querySelectorAll("[data-assist-msg]");
    if (!nodes) return;
    nodes.forEach((node) => {
      const id = node.getAttribute("data-assist-msg");
      if (!id || animatedIdsRef.current.has(id)) return;
      animatedIdsRef.current.add(id);
      gsap.fromTo(
        node,
        { opacity: 0, y: 14, scale: 0.96 },
        { opacity: 1, y: 0, scale: 1, duration: 0.3, ease: "power2.out" }
      );
    });
  }, [messages]);

  useEffect(() => {
    if (!fabRef.current || open) return;
    const tween = gsap.to(fabRef.current, {
      boxShadow: "0 12px 34px rgba(255,122,26,0.65)",
      scale: 1.04,
      duration: 1.1,
      yoyo: true,
      repeat: -1,
      ease: "sine.inOut",
    });
    return () => tween.kill();
  }, [open]);

  useEffect(() => {
    if (!open || !panelRef.current) return;
    gsap.fromTo(
      panelRef.current,
      { opacity: 0, y: 22, scale: 0.94, rotate: -0.4 },
      { opacity: 1, y: 0, scale: 1, rotate: 0, duration: 0.34, ease: "power3.out" }
    );
    const chips = panelRef.current.querySelectorAll("[data-assist-chip]");
    gsap.fromTo(
      chips,
      { opacity: 0, y: 8 },
      { opacity: 1, y: 0, stagger: 0.03, duration: 0.25, delay: 0.12, ease: "power2.out" }
    );
    const t = window.setTimeout(() => inputRef.current?.focus(), 240);
    return () => window.clearTimeout(t);
  }, [open]);

  function appendMessages(nextItems) {
    setMessages((prev) => trimMessages([...prev, ...nextItems]));
  }

  function resolvePayload(raw) {
    let payload = answerAssistantQuery(raw);
    if (payload.preferCurrent || payload.text === "__CURRENT_PAGE__") {
      payload = getPageGuideById(pageId) || {
        kind: "text",
        text: "Open a MENU page, then ask again.",
      };
    }
    return payload;
  }

  function ask(raw, { silentUser } = {}) {
    const q = String(raw || "").trim();
    if (!q || busy) return;

    const qKey = q.toLowerCase();
    if (qKey === lastQueryRef.current) {
      appendMessages([
        {
          id: uid("a"),
          role: "assistant",
          payload: {
            kind: "text",
            text: "Already answered that — scroll up, expand the action cards, or Clear chat for a fresh thread.",
          },
          fp: "dup-query",
        },
      ]);
      return;
    }

    lastQueryRef.current = qKey;
    setInput("");
    setBusy(true);

    if (!silentUser) {
      appendMessages([{ id: uid("u"), role: "user", text: q }]);
    }

    window.setTimeout(() => {
      const payload = resolvePayload(q);
      const fp = fingerprintAnswer(payload);

      if (fp && fp === lastFpRef.current && fp !== "dup-query") {
        setBusy(false);
        appendMessages([
          {
            id: uid("a"),
            role: "assistant",
            payload: {
              kind: "text",
              text: "Same guide is already in this thread. Expand the cards above, or pick another page chip.",
            },
            fp: "dup-answer",
          },
        ]);
        return;
      }

      lastFpRef.current = fp;
      setBusy(false);
      appendMessages([
        { id: uid("a"), role: "assistant", payload, fp },
      ]);
    }, 420);
  }

  function askCurrentPage() {
    ask("What can I do on this page?");
  }

  function openTopic(id) {
    const title =
      topics.find((t) => t.id === id)?.title ||
      ASSISTANT_PAGES.find((p) => p.id === id)?.title ||
      id;
    const payload = getPageGuideById(id);
    const fp = fingerprintAnswer(payload);
    if (fp && fp === lastFpRef.current) {
      appendMessages([
        {
          id: uid("a"),
          role: "assistant",
          payload: {
            kind: "text",
            text: `${title} is already open above — expand its action cards for details.`,
          },
          fp: "dup-topic",
        },
      ]);
      return;
    }
    lastQueryRef.current = `explain ${title}`.toLowerCase();
    lastFpRef.current = fp;
    setBusy(true);
    appendMessages([{ id: uid("u"), role: "user", text: `Explain ${title}` }]);
    window.setTimeout(() => {
      setBusy(false);
      appendMessages([
        {
          id: uid("a"),
          role: "assistant",
          payload: payload || { kind: "text", text: "Topic not found." },
          fp,
        },
      ]);
    }, 380);
  }

  function clearChat() {
    lastQueryRef.current = "";
    lastFpRef.current = "welcome";
    animatedIdsRef.current = new Set([WELCOME_ID]);
    setMessages([
      { id: WELCOME_ID, role: "assistant", payload: WELCOME_PAYLOAD, fp: "welcome" },
    ]);
  }

  const currentLabel =
    ASSISTANT_PAGES.find((p) => p.id === pageId)?.title || "Home";

  return (
    <div className="pointer-events-none fixed bottom-5 right-5 z-[70] flex flex-col items-end gap-3">
      {open ? (
        <div
          ref={panelRef}
          className="pointer-events-auto flex h-[min(580px,calc(100vh-100px))] w-[min(420px,calc(100vw-24px))] flex-col overflow-hidden rounded-[16px] fx-surface"
        >
          <div className="flex items-start justify-between gap-3 border-b border-fx-border bg-fx-secondary/40 px-4 py-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <BrandWordmark size="sm" />
                <div className="text-[12px] font-bold tracking-wide text-fx-muted">
                  Assistant
                </div>
              </div>
              <div className="mt-0.5 text-[11px] text-fx-muted">
                Interactive guide ·{" "}
                <span className="font-bold text-primary-300">{currentLabel}</span>
                <span className="text-fx-muted"> · max {MAX_MESSAGES - 1} msgs</span>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                aria-label="Clear chat"
                title="Clear chat"
                className="rounded-md p-1 text-fx-muted hover:bg-fx-secondary hover:text-fx-text cursor-pointer"
                onClick={clearChat}
              >
                <Eraser className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Close assistant"
                className="rounded-md p-1 text-fx-muted hover:bg-fx-secondary hover:text-fx-text cursor-pointer"
                onClick={() => setOpen(false)}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="border-b border-fx-border px-3 py-2">
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <div className="text-[10px] font-bold uppercase tracking-[0.7px] text-fx-muted">
                Pages
              </div>
              <button
                type="button"
                onClick={askCurrentPage}
                className="text-[11px] font-bold text-primary-500 hover:underline cursor-pointer"
              >
                Guide for this page
              </button>
            </div>
            <div className="flex gap-1.5 overflow-x-auto pb-1">
              {topics.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  data-assist-chip
                  onClick={() => openTopic(t.id)}
                  className={cn(
                    "shrink-0 rounded-[6px] border px-2.5 py-1 text-[11px] font-bold cursor-pointer transition hover:scale-[1.03]",
                    t.id === pageId ||
                      (pageId === "customer-detail" && t.id === "accounts")
                      ? "border-primary-500/50 bg-primary-500/15 text-primary-300"
                      : "border-fx-border bg-fx-secondary/60 text-fx-muted hover:text-fx-text"
                  )}
                >
                  {t.title === "App shell & demo basics" ? "Shell" : t.title}
                </button>
              ))}
            </div>
          </div>

          <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto px-3 py-3">
            {messages.map((m) => (
              <div
                key={m.id}
                data-assist-msg={m.id}
                className={cn(
                  "max-w-[96%] rounded-[12px] px-3 py-2.5",
                  m.role === "user"
                    ? "ml-auto bg-gradient-to-br from-[#FF8C2A] to-[#E65C00] text-white"
                    : "mr-auto border border-fx-border bg-fx-secondary/50"
                )}
              >
                {m.role === "user" ? (
                  <div className="text-[12.5px] font-bold leading-relaxed">{m.text}</div>
                ) : (
                  <StructuredAnswer payload={m.payload} onOpenTopic={openTopic} />
                )}
              </div>
            ))}
            {busy ? (
              <div className="mr-auto max-w-[120px] rounded-[12px] border border-fx-border bg-fx-secondary/50 px-3 py-2">
                <TypingDots />
              </div>
            ) : null}
          </div>

          <div className="border-t border-fx-border px-3 py-2">
            <div className="mb-2 flex gap-1.5 overflow-x-auto pb-0.5">
              {ASSISTANT_STARTERS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => ask(s)}
                  className="shrink-0 rounded-full border border-fx-border bg-fx-input px-2.5 py-1 text-[10.5px] font-bold text-fx-muted transition hover:scale-[1.03] hover:border-primary-500/40 hover:text-fx-text cursor-pointer"
                >
                  {s}
                </button>
              ))}
            </div>
            <form
              className="flex items-center gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                ask(input);
              }}
            >
              <Input
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about a page or action…"
                className="flex-1"
                disabled={busy}
              />
              <Button type="submit" size="icon" aria-label="Send" disabled={busy}>
                <Send className="h-4 w-4" />
              </Button>
            </form>
          </div>
        </div>
      ) : null}

      <button
        ref={fabRef}
        type="button"
        aria-label={open ? "Minimize FINXIS Assistant" : "Open FINXIS Assistant"}
        onClick={() => setOpen((v) => !v)}
        className={cn(
          "pointer-events-auto relative flex h-14 w-14 items-center justify-center rounded-full cursor-pointer",
          "bg-gradient-to-br from-[#FF8C2A] to-[#E65C00] text-white shadow-[0_12px_30px_rgba(230,92,0,0.45)]"
        )}
      >
        {open ? <ChevronDown className="h-6 w-6" /> : <MessageCircle className="h-6 w-6" />}
        {!open ? (
          <span className="absolute -left-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#0F2E1C] px-1 text-[10px] font-bold text-[#3DDC84] ring-2 ring-[#0F0F0F]">
            ?
          </span>
        ) : null}
      </button>
    </div>
  );
}
