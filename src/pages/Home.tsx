import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import altarMark from "../assets/altar-mark.png";
import WordMark from "../components/WordMark";
import SectionLabel from "../components/SectionLabel";
import InstagramIcon from "../components/icons/InstagramIcon";
import {
  CHAPEL_SESSION_ADDRESS,
  CHAPEL_SESSION_LOCATION,
  CHAPEL_SESSION_TIME,
  formatSessionDate,
  formatSessionDateShort,
  getUpcomingSessions,
} from "../data/sessions";

const ROTATING_LINES = [
  "Worship in spirit and in truth.",
  "To see Him rightly and to respond rightly.",
  "Jehovah Shammah — the Lord is there.",
  "The time is NOW. Gen Z will be a generation all in for the Lord.",
];

const WHAT_IFS = [
  "What if your dorm room became a place for God's presence to be housed?",
  "What if your friend group began to read the Bible together?",
  "What if your school knew the love of Jesus?",
  "What if we lived on mission?",
];

export default function Home() {
  const [lineIndex, setLineIndex] = useState(0);
  const sessions = getUpcomingSessions();
  const nextSession = sessions[0];

  useEffect(() => {
    const id = setInterval(() => {
      setLineIndex((i) => (i + 1) % ROTATING_LINES.length);
    }, 4500);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="px-5 pb-8 pt-6">
      {/* Hero */}
      <header className="flex flex-col items-center gap-3 text-center">
        <img src={altarMark} alt="The Altar" className="h-16 w-16" />
        <WordMark size="lg" />
        <p className="max-w-xs font-display text-sm uppercase tracking-[0.2em] text-altar-ink/70">
          A meeting place for God and Gen Z.
        </p>
        <p
          key={lineIndex}
          className="min-h-[2.5rem] max-w-xs font-body text-sm italic text-altar-grey transition-opacity duration-500"
        >
          {ROTATING_LINES[lineIndex]}
        </p>
      </header>

      {/* Next Chapel Session widget */}
      <section
        className="mt-8 rounded-2xl bg-altar-red p-6"
        style={{ boxShadow: "0 12px 22px -14px rgba(204,0,0,0.7)" }}
      >
        <SectionLabel color="cream">Next Chapel Session</SectionLabel>
        {nextSession ? (
          <>
            <p className="mt-3 font-display text-3xl uppercase tracking-wide text-white">
              {formatSessionDate(nextSession)}
            </p>
            <p className="mt-1 font-body text-white/90">
              {CHAPEL_SESSION_TIME} · {CHAPEL_SESSION_LOCATION}
            </p>
            <p className="mt-1 font-body text-sm text-white/70">{CHAPEL_SESSION_ADDRESS}</p>
          </>
        ) : (
          <p className="mt-3 font-body text-white/90">
            New dates coming soon — check back or follow @at.thealtar.
          </p>
        )}
        <Link
          to="/about"
          className="mt-4 inline-block font-display text-xs uppercase tracking-[0.2em] text-white underline underline-offset-4"
        >
          Chapel Session details →
        </Link>
      </section>

      {/* Upcoming dates */}
      {sessions.length > 0 && (
        <section className="mt-7">
          <SectionLabel>Upcoming Sessions</SectionLabel>
          <ul className="mt-3 divide-y divide-altar-line rounded-2xl border border-altar-line bg-white">
            {sessions.map((date, i) => (
              <li key={i} className="flex items-center justify-between px-4 py-3.5">
                <span className="font-body font-semibold text-altar-ink">
                  {formatSessionDateShort(date)}
                </span>
                <span className="font-display text-xs uppercase tracking-[0.15em] text-altar-grey">
                  {date.toLocaleDateString("en-US", { weekday: "short" })} · {CHAPEL_SESSION_TIME}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Quick links */}
      <section className="mt-7 grid grid-cols-2 gap-3">
        <Link
          to="/studies"
          className="rounded-2xl border border-altar-line bg-white p-5 transition active:scale-[0.99]"
        >
          <p className="font-display text-xl text-altar-ink">Groups</p>
          <p className="mt-1 font-body text-xs text-altar-grey">Find your Bible study</p>
        </Link>
        <Link
          to="/connect"
          className="rounded-2xl border border-altar-line bg-white p-5 transition active:scale-[0.99]"
        >
          <p className="font-display text-xl text-altar-ink">Connect</p>
          <p className="mt-1 font-body text-xs text-altar-grey">Prayer &amp; questions</p>
        </Link>
      </section>

      <a
        href="https://instagram.com/at.thealtar"
        target="_blank"
        rel="noopener noreferrer"
        className="mt-3 flex items-center justify-center gap-2 rounded-2xl border border-altar-line bg-white py-4 font-display text-xs uppercase tracking-[0.2em] text-altar-ink transition active:scale-[0.99]"
      >
        <InstagramIcon size={15} />
        Follow @at.thealtar
      </a>

      {/* What if */}
      <section className="mt-8">
        <SectionLabel>What If</SectionLabel>
        <ul className="mt-3 space-y-3 rounded-2xl border border-altar-line bg-white p-5">
          {WHAT_IFS.map((line) => (
            <li key={line} className="font-body text-altar-ink">
              {line}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
