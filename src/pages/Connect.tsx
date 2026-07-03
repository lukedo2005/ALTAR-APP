import { useState, type FormEvent } from "react";
import { Check } from "lucide-react";
import SectionLabel from "../components/SectionLabel";
import StarMark from "../components/StarMark";
import InstagramIcon from "../components/icons/InstagramIcon";
import { serveTeams } from "../data/serveTeams";

export default function Connect() {
  const [name, setName] = useState("");
  const [request, setRequest] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [joinedTeams, setJoinedTeams] = useState<Set<string>>(new Set());

  // Local-only toggle — no backend, so joining doesn't notify anyone yet.
  function toggleTeam(id: string) {
    setJoinedTeams((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  // No backend is wired up yet — this simulates submission locally so nothing
  // is transmitted or stored anywhere. Prayer requests must stay private by
  // default, so connect a private-only backend (e.g. Supabase/Airtable/webhook)
  // before shipping, never a public feed.
  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!request.trim()) return;
    setSubmitted(true);
    document.querySelector(".no-scrollbar")?.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <div className="px-5 pb-8 pt-6">
      <header className="text-center">
        <SectionLabel>Connect</SectionLabel>
        <h1 className="mt-2 font-display text-4xl uppercase tracking-wide text-altar-ink">
          Prayer Requests
        </h1>
        <p className="mx-auto mt-3 max-w-xs font-body text-sm text-altar-grey">
          Come as you are. Every request is kept private and seen only by our prayer team.
        </p>
      </header>

      {submitted ? (
        <div className="mt-8 flex flex-col items-center gap-3 rounded-2xl border border-altar-line bg-white py-10 text-center">
          <StarMark className="h-8 w-8 text-altar-red" />
          <p className="font-display text-lg uppercase tracking-wide text-altar-ink">Received</p>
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
              className="mt-2 w-full rounded-xl border border-altar-line bg-white px-4 py-3 font-body text-altar-ink placeholder:text-altar-grey/70 focus:border-altar-red focus:outline-none"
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
              className="mt-2 w-full rounded-xl border border-altar-line bg-white px-4 py-3 font-body text-altar-ink placeholder:text-altar-grey/70 focus:border-altar-red focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-altar-line bg-altar-mist px-4 py-3">
            <StarMark className="h-3.5 w-3.5 shrink-0 text-altar-red" />
            <p className="font-body text-xs text-altar-grey">
              Private by default — your request is never posted publicly.
            </p>
          </div>

          <button
            type="submit"
            className="mt-2 rounded-xl bg-altar-red py-3.5 font-display text-sm uppercase tracking-[0.2em] text-white transition-opacity active:opacity-90"
            style={{ boxShadow: "0 12px 22px -14px rgba(204,0,0,0.7)" }}
          >
            Send Request
          </button>
        </form>
      )}

      <section className="mt-10">
        <SectionLabel>Serve Teams</SectionLabel>
        <p className="mt-2 font-body text-sm text-altar-grey">
          Get plugged in and help make Chapel Sessions happen.
        </p>
        <div className="mt-3 space-y-3">
          {serveTeams.map((team) => {
            const joined = joinedTeams.has(team.id);
            return (
              <div
                key={team.id}
                className="flex items-start justify-between gap-3 rounded-2xl border border-altar-line bg-white p-5"
              >
                <div className="min-w-0">
                  <p className="font-display text-lg uppercase tracking-wide text-altar-ink">
                    {team.name}
                  </p>
                  <p className="mt-1 font-body text-sm text-altar-grey">{team.description}</p>
                </div>
                <button
                  onClick={() => toggleTeam(team.id)}
                  className={`flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 font-display text-xs uppercase tracking-[0.1em] transition-colors ${
                    joined
                      ? "bg-altar-red text-white"
                      : "border border-altar-line text-altar-red"
                  }`}
                >
                  {joined && <Check size={13} />}
                  {joined ? "Joined" : "Join"}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      <section className="mt-10">
        <SectionLabel>Reach Us</SectionLabel>
        <div className="mt-3 space-y-3">
          <a
            href="https://instagram.com/at.thealtar"
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-col gap-0.5 rounded-2xl border border-altar-line bg-white px-5 py-4 active:scale-[0.99]"
          >
            <span className="font-display text-[11px] uppercase tracking-[0.15em] text-altar-grey">
              Instagram
            </span>
            <span className="flex items-center gap-1.5 font-body font-semibold text-altar-red">
              <InstagramIcon size={14} /> @at.thealtar
            </span>
          </a>
          <a
            href="mailto:thealtar24@gmail.com"
            className="flex flex-col gap-0.5 rounded-2xl border border-altar-line bg-white px-5 py-4 active:scale-[0.99]"
          >
            <span className="font-display text-[11px] uppercase tracking-[0.15em] text-altar-grey">
              Email
            </span>
            <span className="font-body font-semibold text-altar-red">thealtar24@gmail.com</span>
          </a>
        </div>
      </section>
    </div>
  );
}
