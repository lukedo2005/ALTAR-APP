import { useState, type FormEvent } from "react";
import SectionLabel from "../components/SectionLabel";
import StarMark from "../components/StarMark";

export default function Connect() {
  const [name, setName] = useState("");
  const [request, setRequest] = useState("");
  const [submitted, setSubmitted] = useState(false);

  // No backend is wired up yet — this simulates submission locally so nothing
  // is transmitted or stored anywhere. Prayer requests must stay private by
  // default, so connect a private-only backend (e.g. Supabase/Airtable/webhook)
  // before shipping, never a public feed.
  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!request.trim()) return;
    setSubmitted(true);
  }

  return (
    <div className="px-5 pb-28 pt-10">
      <header className="text-center">
        <SectionLabel>Connect</SectionLabel>
        <h1 className="mt-2 font-script text-5xl text-altar-cream">Prayer Requests</h1>
        <p className="mx-auto mt-3 max-w-xs font-body text-sm text-altar-grey">
          Come as you are. Every request is kept private and seen only by our prayer team.
        </p>
      </header>

      {submitted ? (
        <div className="mt-8 flex flex-col items-center gap-3 rounded-2xl border border-white/10 py-10 text-center">
          <StarMark className="h-8 w-8 text-altar-red" />
          <p className="font-display text-lg uppercase tracking-wide text-altar-white">
            Received
          </p>
          <p className="max-w-xs font-body text-sm text-altar-grey">
            We're praying with you. Thank you for trusting us with this.
          </p>
          <button
            onClick={() => {
              setSubmitted(false);
              setName("");
              setRequest("");
            }}
            className="mt-2 font-display text-xs uppercase tracking-[0.2em] text-altar-red underline underline-offset-4"
          >
            Submit another
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-4">
          <div>
            <label className="font-display text-xs uppercase tracking-[0.15em] text-altar-grey">
              Name <span className="normal-case tracking-normal">(optional)</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="First name"
              className="mt-2 w-full rounded-xl border border-white/15 bg-transparent px-4 py-3 font-body text-altar-white placeholder:text-altar-grey focus:border-altar-red focus:outline-none"
            />
          </div>

          <div>
            <label className="font-display text-xs uppercase tracking-[0.15em] text-altar-grey">
              Your Request
            </label>
            <textarea
              required
              value={request}
              onChange={(e) => setRequest(e.target.value)}
              placeholder="Share what's on your heart..."
              rows={5}
              className="mt-2 w-full rounded-xl border border-white/15 bg-transparent px-4 py-3 font-body text-altar-white placeholder:text-altar-grey focus:border-altar-red focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-white/10 px-4 py-3">
            <StarMark className="h-3.5 w-3.5 shrink-0 text-altar-red" />
            <p className="font-body text-xs text-altar-grey">
              Private by default — your request is never posted publicly.
            </p>
          </div>

          <button
            type="submit"
            className="mt-2 rounded-xl bg-altar-red py-3.5 font-display text-sm uppercase tracking-[0.2em] text-altar-cream transition-opacity active:opacity-80"
          >
            Send Request
          </button>
        </form>
      )}

      <section className="mt-12">
        <SectionLabel>Reach Us</SectionLabel>
        <div className="mt-3 space-y-3">
          <a
            href="https://instagram.com/at.thealtar"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between rounded-2xl border border-white/10 px-5 py-4 active:bg-white/5"
          >
            <span className="font-body text-altar-white">Instagram</span>
            <span className="font-display text-xs uppercase tracking-[0.15em] text-altar-red">
              @at.thealtar
            </span>
          </a>
          <a
            href="mailto:thealtar24@gmail.com"
            className="flex items-center justify-between rounded-2xl border border-white/10 px-5 py-4 active:bg-white/5"
          >
            <span className="font-body text-altar-white">Email</span>
            <span className="font-display text-xs uppercase tracking-[0.15em] text-altar-red">
              thealtar24@gmail.com
            </span>
          </a>
        </div>
      </section>
    </div>
  );
}
