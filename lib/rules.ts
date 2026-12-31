export type Status = "Confirmed" | "Unclear" | "Missing" | "Added by you";
export type Item = { key: string; value: string; quote: string; status: Status; why: string };
export type Point = { key: string; quote: string; status: "Confirmed" | "Unclear" };

// Listed in the order we ask the client: blockers first.
export const DECISIONS = [
  { key: "features", label: "Features", question: "What must it do?" },
  { key: "pages", label: "Pages / screens", question: "Which pages or screens do you need?" },
  { key: "deadline", label: "Deadline", question: "By what date do you need it?" },
  { key: "budget", label: "Budget", question: "What budget do you have in mind?" },
  { key: "content", label: "Content", question: "Who will give the text, images and data?" },
  { key: "done", label: "Definition of done", question: "What must work for you to call it finished?" },
  { key: "design", label: "Design", question: "Can you share an example whose style you like?" },
];

// includes a few Telugu / Hindi words typed in English
const VAGUE = /\b(modern|simple|asap|quickly|soon|nice|good|clean|basic|some|etc|around|approx|konchem|jaldi|thondaraga)\b/;
const HEDGE = /\b(maybe|might|not|no|don't|without|later|if possible)\b/;

const norm = (s: string) => s.toLowerCase().replace(/[’‘]/g, "'").replace(/\s+/g, " ").trim();

// hide emails and Indian mobile numbers before text leaves our server
export const mask = (s: string) =>
  s.replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, "[email]").replace(/(\+91[\s-]?)?\b[6-9]\d{4}[\s-]?\d{5}\b/g, "[phone]");

export function applyRules(message: string, points: Point[]): Item[] {
  // split into small parts, so "maybe a blog" does not affect "add a menu" (20,000 stays whole)
  const parts = message.split(/[.!?;\n]+|,(?!\d)/).map(norm);

  return DECISIONS.flatMap(({ key }): Item[] => {
    // keep a point only if its quote really is in the message
    const proven = points.filter(
      (p) => p.key === key && norm(p.quote) && norm(message).includes(norm(p.quote))
    );
    if (proven.length === 0) {
      return [{ key, value: "", quote: "", status: "Missing", why: "no matching words found" }];
    }
    return proven.map((p) => {
      const quote = norm(p.quote);
      const part = parts.find((s) => s.includes(quote)) ?? quote;
      const vague = quote.match(VAGUE)?.[0];
      const hedge = part.match(HEDGE)?.[0];
      const unclear = Boolean(vague || hedge) || p.status === "Unclear";
      const why = vague ? `vague word “${vague}”`
        : hedge ? `not certain: “${hedge}”`
        : unclear ? "AI found it not specific"
        : "found word-for-word";
      // value is the client's own words, never the AI's
      return { key, value: p.quote, quote: p.quote, status: unclear ? "Unclear" : "Confirmed", why };
    });
  });
}

export function questions(items: Item[]) {
  return DECISIONS.flatMap((d) => {
    const mine = items.filter((i) => i.key === d.key);
    const vague = mine.find((i) => i.status === "Unclear");
    if (vague) return [`You wrote "${vague.quote}". ${d.question}`];
    return mine.some((i) => i.status === "Missing") ? [d.question] : [];
  }).slice(0, 5);
}

export function makeBrief(items: Item[]) {
  const sure = items.filter((i) => i.status === "Confirmed" || i.status === "Added by you");
  const lines = DECISIONS.map((d) => {
    const values = sure.filter((i) => i.key === d.key).map((i) => i.value);
    return `${d.label}: ${values.join("; ") || "To be confirmed"}`;
  });
  const todo = sure.filter((i) => i.key === "features" || i.key === "pages").map((i) => `[ ] ${i.value}`);
  const ask = questions(items).map((q, n) => `${n + 1}. ${q}`);
  return ["PROJECT BRIEF", ...lines, "", "DELIVERABLES", ...todo, "", "QUESTIONS", ...ask].join("\n");
}
