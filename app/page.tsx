"use client";
import { useEffect, useState } from "react";
import { applyRules, DECISIONS, Item, makeBrief, questions } from "@/lib/rules";

const SAMPLES = [
  { name: "Bakery website", text: "Need a modern website for my bakery. Add a menu and a contact form, maybe a blog later. Need it ASAP." },
  { name: "Canteen app", text: "I want a simple food ordering app for my canteen. Students should order food and pay online. Budget is around 20,000. Make it quickly." },
  { name: "College fest (Telugu mix)", text: "College fest ki oka website kavali. Event list and registration form undali. Design konchem modern ga, thondaraga cheyyandi. Fest January 20 na." },
];
const COLOR = {
  Confirmed: "bg-green-100", Unclear: "bg-amber-100", Missing: "bg-red-100", "Added by you": "bg-blue-100",
};
const button = "rounded bg-indigo-700 px-4 py-2 text-white disabled:opacity-50";
const box = "w-full rounded border border-slate-300 bg-white p-3";

function Highlighted({ text, items }: { text: string; items: Item[] }) {
  const quotes = items.filter((i) => i.quote).sort((a, b) => b.quote.length - a.quote.length);
  if (!quotes.length) return <>{text}</>;
  const pattern = quotes.map((i) => i.quote.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|");
  return text.split(new RegExp(`(${pattern})`, "gi")).map((part, n) => {
    const hit = quotes.find((i) => i.quote.toLowerCase() === part.toLowerCase());
    return hit ? <mark key={n} className={COLOR[hit.status]}>{part}</mark> : part;
  });
}

export default function Home() {
  const [message, setMessage] = useState("");
  const [reply, setReply] = useState("");
  const [items, setItems] = useState<Item[]>([]);
  const [brief, setBrief] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState("");
  const [busy, setBusy] = useState(false);
  const [manual, setManual] = useState(false);

  function update(next: Item[]) {
    setItems(next);
    setBrief(next.length ? makeBrief(next) : "");
  }

  function reset(text: string) {
    setMessage(text);
    setError("");
    setManual(false);
    update([]);
  }

  // bring back the last draft from this browser
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("draft-v2") ?? "null");
      if (saved) { setMessage(saved.message); update(saved.items); }
    } catch {}
  }, []);

  useEffect(() => {
    if (!items.length) return;
    try { localStorage.setItem("draft-v2", JSON.stringify({ message, items })); } catch {}
  }, [message, items]);

  async function analyze(text: string, keepEdits = false) {
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/analyze", { method: "POST", body: JSON.stringify({ message: text }) });
      const data = await res.json();
      if (!res.ok) return setError(data.error);
      const mine = keepEdits ? items.filter((i) => i.status === "Added by you") : [];
      update([...data.items.filter((i: Item) => !mine.some((m) => m.key === i.key)), ...mine]);
      setMessage(text);
      setReply("");
      setManual(false);
    } catch {
      setError("Could not reach the server. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  function edit(target: Item, value: string) {
    if (value === target.value) return;
    update(items.map((it): Item => it !== target ? it
      : { ...it, value, quote: "", status: value ? "Added by you" : "Missing", why: value ? "typed by you" : "left empty" }));
  }

  function copy(id: string, text: string) {
    navigator.clipboard.writeText(text).then(
      () => { setCopied(id); setTimeout(() => setCopied(""), 2000); },
      () => setError("Copy failed. Select the text and copy it.")
    );
  }

  const count = (s: string) => items.filter((i) => i.status === s).length;
  const ask = questions(items).map((q, n) => `${n + 1}. ${q}`).join("\n");

  // a plain function, not a component, so typing is not interrupted
  const section = (title: string, list: Item[]) => (
    <section>
      <h2 className="mb-2 font-bold">{title}</h2>
      {!list.length && <p className="text-slate-500">Nothing here.</p>}
      {list.map((it, n) => (
        <label key={`${it.key}-${n}-${it.value}`} className={`mb-2 block rounded p-2 ${COLOR[it.status]}`}>
          <b>{DECISIONS.find((d) => d.key === it.key)?.label}</b> · {it.status}
          <span className="block text-sm">{it.quote && `“${it.quote}” · `}{it.why}</span>
          <input className="mt-1 w-full rounded bg-white p-1" defaultValue={it.value} placeholder="To be confirmed"
            onBlur={(e) => edit(it, e.target.value.trim())} />
        </label>
      ))}
    </section>
  );

  return (
    <main className="mx-auto max-w-6xl p-4">
      <div className="print:hidden">
        <h1 className="text-3xl font-bold">BriefReady</h1>
        <p className="mb-3">No quote, no “Confirmed”. Turn a vague project request into a clear brief.</p>
        <div className="mb-2 flex flex-wrap gap-2">
          {SAMPLES.map((s) => (
            <button key={s.name} disabled={busy} className="rounded border border-indigo-700 px-3 py-1 text-indigo-700"
              onClick={() => { reset(s.text); analyze(s.text); }}>Try: {s.name}</button>
          ))}
        </div>
        <textarea className={box} rows={4} value={message} maxLength={3000} placeholder="Paste the client’s request"
          onChange={(e) => reset(e.target.value)} />
        <p className="text-sm text-slate-500">Emails and Indian mobile numbers are hidden from the AI. Do not paste secrets.</p>
        <button className={`${button} my-2`} disabled={busy} onClick={() => analyze(message)}>{busy ? "Reading…" : "Analyze"}</button>
        {error && (
          <div role="alert" className="mb-2 rounded bg-red-100 p-3">
            {error}
            {!items.length && message && (
              <button className="ml-3 underline" onClick={() => { update(applyRules(message, [])); setManual(true); setError(""); }}>
                Fill the checklist myself
              </button>
            )}
          </div>
        )}

        {items.length > 0 && (
          <>
            {manual && <p className="rounded bg-amber-100 p-2">The AI did not run. Nothing was checked; fill these yourself.</p>}
            <p className="my-3 font-bold">
              {count("Confirmed")} Confirmed · {count("Unclear")} Unclear · {count("Missing")} Missing
            </p>
            <div className={`${box} mb-4 whitespace-pre-wrap`}><Highlighted text={message} items={items} /></div>
            <div className="grid gap-4 md:grid-cols-3">
              {section("Confirmed requirements", items.filter((i) => i.status === "Confirmed" || i.status === "Added by you"))}
              {section("Missing / unclear details", items.filter((i) => i.status === "Unclear" || i.status === "Missing"))}
              <section>
                <h2 className="mb-2 font-bold">Questions to ask the client</h2>
                <pre className={`${box} mb-2 whitespace-pre-wrap font-sans`}>{ask || "No open questions."}</pre>
                <button className={button} disabled={!ask} onClick={() => copy("q", ask)}>
                  {copied === "q" ? "Copied ✓" : "Copy questions"}
                </button>
              </section>
            </div>

            <h2 className="mt-5 font-bold">Client replied?</h2>
            <textarea className={box} rows={2} value={reply} onChange={(e) => setReply(e.target.value)} />
            <button className={button} disabled={busy || !reply.trim()}
              onClick={() => analyze(`${message}\n\nClient reply: ${reply}`, true)}>Re-check</button>

            <h2 className="mt-5 font-bold">Editable brief</h2>
            <textarea className={`${box} mb-2`} rows={16} value={brief} onChange={(e) => setBrief(e.target.value)} />
            <div className="flex gap-3">
              <button className={button} onClick={() => copy("b", brief)}>{copied === "b" ? "Copied ✓" : "Copy Brief"}</button>
              <button className={button} onClick={() => window.print()}>Download PDF</button>
            </div>
          </>
        )}
      </div>
      <pre className="hidden whitespace-pre-wrap print:block">{brief}</pre>
    </main>
  );
}
