import {
  ASSISTANT_GLOBAL,
  ASSISTANT_PAGES,
} from "@/lib/assistantKnowledge";

function norm(s) {
  return String(s || "")
    .toLowerCase()
    .replace(/[{}]/g, " ")
    .replace(/[^a-z0-9\s/.-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function scoreText(query, keywords, title) {
  const q = norm(query);
  if (!q) return 0;
  let score = 0;
  const tokens = q.split(" ").filter((t) => t.length > 1);

  if (title && q.includes(norm(title))) score += 12;

  for (const kw of keywords) {
    const k = norm(kw);
    if (!k) continue;
    if (q.includes(k)) score += Math.min(10, 3 + k.length / 4);
    for (const t of tokens) {
      if (k.includes(t) || t.includes(k)) score += 1.5;
    }
  }

  for (const t of tokens) {
    if (title && norm(title).includes(t)) score += 2;
  }

  return score;
}

function pagePayload(page) {
  return {
    kind: "page",
    pageId: page.id,
    title: page.title,
    route: page.route || null,
    summary: page.summary,
    actions: page.actions.map((a) => ({
      name: a.name,
      where: a.where || "",
      how: a.how,
      details: a.details || "",
    })),
    tips: page.tips || [],
  };
}

function actionPayload(page, action) {
  return {
    kind: "action",
    pageId: page.id,
    title: action.name,
    route: page.route || null,
    pageTitle: page.title,
    summary: page.summary,
    actions: [
      {
        name: action.name,
        where: action.where || "",
        how: action.how,
        details: action.details || "",
      },
    ],
    tips: page.tips?.slice(0, 2) || [],
  };
}

function textPayload(text, extras = {}) {
  return { kind: "text", text, ...extras };
}

export function listPageTopics() {
  return [
    { id: ASSISTANT_GLOBAL.id, title: ASSISTANT_GLOBAL.title },
    ...ASSISTANT_PAGES.map((p) => ({ id: p.id, title: p.title })),
  ];
}

export function getPageGuideById(id) {
  if (id === ASSISTANT_GLOBAL.id) return pagePayload(ASSISTANT_GLOBAL);
  const page = ASSISTANT_PAGES.find((p) => p.id === id);
  return page ? pagePayload(page) : null;
}

export function answerAssistantQuery(rawQuery) {
  const q = norm(rawQuery);
  if (!q) {
    return textPayload(
      "Ask about any page or control — for example “How do I create an invoice?” or pick a page chip above."
    );
  }

  if (
    /^(hi|hello|hey|help|what can you do|who are you)\b/.test(q) ||
    q === "help"
  ) {
    return {
      kind: "help",
      title: "FINXIS Assistant",
      summary:
        "I explain this demo page-by-page: screens, buttons, dialogs, filters, and chips. Answers stay local — no network.",
      actions: [
        {
          name: "Browse by page chip",
          where: "Top of chat",
          how: "Tap Shell, Home, Transactions, Alerts, and more for a full interactive guide.",
          details: "Each guide expands action cards one-by-one so you can drill into details.",
        },
        {
          name: "Guide for this page",
          where: "Header link",
          how: "Uses your current route and opens that page’s full usage map.",
          details: "",
        },
        {
          name: "Ask freely",
          where: "Composer",
          how: "Try “New Transaction”, “Pay Remaining Credit”, “Instant Email tokens”, “Stock In/Out”, “theme”.",
          details: "Duplicate questions are ignored so the thread doesn’t spam the same answer.",
        },
      ],
      tips: [
        "History keeps the latest 20 messages (plus welcome).",
        "This preview uses mock in-memory data only.",
      ],
    };
  }

  if (/what can i do (here|on this page)|this page|current page/.test(q)) {
    return textPayload("__CURRENT_PAGE__", { preferCurrent: true });
  }

  for (const page of [ASSISTANT_GLOBAL, ...ASSISTANT_PAGES]) {
    if (q === norm(page.title) || q === `about ${norm(page.title)}` || q === `explain ${norm(page.title)}`) {
      return pagePayload(page);
    }
  }

  let best = { score: 0, kind: null, page: null, action: null };

  const globalScore = scoreText(q, ASSISTANT_GLOBAL.keywords, ASSISTANT_GLOBAL.title);
  if (globalScore > best.score) {
    best = { score: globalScore, kind: "page", page: ASSISTANT_GLOBAL, action: null };
  }

  for (const page of ASSISTANT_PAGES) {
    const ps = scoreText(q, page.keywords, page.title);
    if (ps > best.score) {
      best = { score: ps, kind: "page", page, action: null };
    }

    for (const action of page.actions) {
      const aks = [
        action.name,
        ...(action.where ? [action.where] : []),
        ...String(action.how)
          .split(/\W+/)
          .filter((w) => w.length > 4)
          .slice(0, 8),
      ];
      const as = scoreText(q, aks, action.name) + ps * 0.25;
      if (as > best.score) {
        best = { score: as, kind: "action", page, action };
      }
    }
  }

  for (const action of ASSISTANT_GLOBAL.actions) {
    const as =
      scoreText(q, [action.name, action.where, ...ASSISTANT_GLOBAL.keywords], action.name) +
      globalScore * 0.2;
    if (as > best.score) {
      best = { score: as, kind: "action", page: ASSISTANT_GLOBAL, action };
    }
  }

  if (best.score < 3) {
    return {
      kind: "catalog",
      title: "Browse FINXIS topics",
      summary: "I couldn’t match that precisely. Open a topic card or ask again with a page/action name.",
      actions: ASSISTANT_PAGES.map((p) => ({
        name: p.title,
        where: p.route,
        how: p.summary,
        details: `${p.actions.length} documented actions on this page.`,
        pageId: p.id,
      })),
      tips: [
        `Also available: ${ASSISTANT_GLOBAL.title}`,
        "Examples: Receivable GST · Pay Remaining Credit · Instant Email",
      ],
    };
  }

  if (best.kind === "action" && best.action) {
    return actionPayload(best.page, best.action);
  }

  return pagePayload(best.page);
}

export function fingerprintAnswer(payload) {
  if (!payload) return "";
  if (payload.kind === "text") return `text:${norm(payload.text)}`;
  return `${payload.kind}:${payload.pageId || ""}:${norm(payload.title || "")}:${(payload.actions || []).length}`;
}
