import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import StarMark from "../components/StarMark";
import WordMark from "../components/WordMark";
import SectionLabel from "../components/SectionLabel";
import {
  CHAPEL_SESSION_ADDRESS,
  CHAPEL_SESSION_LOCATION,
  CHAPEL_SESSION_TIME,
  formatSessionDate,
  formatSessionDateShort,
  getUpcomingThursdays,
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
  const sessions = getUpcomingThursdays(4);
  const nextSession = sessions[0];

  useEffect(() => {
    const id = setInterval(() => {
      setLineIndex((i) => (i + 1) % ROTATING_LINES.length);
    }, 4500);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="px-5 pb-28 pt-10">
      {/* Hero */}
      <header className="flex flex-col items-center gap-4 text-center">
        <StarMark className="h-12 w-12 text-altar-red" />
        <WordMark size="lg" />
        <p className="max-w-xs font-display text-sm uppercase tracking-[0.2em] text-altar-cream/80">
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
      <section className="mt-10 rounded-2xl bg-altar-red p-6">
        <SectionLabel color="cream">Next Chapel Session</SectionLabel>
        <p className="mt-3 font-display text-3xl uppercase tracking-wide text-altar-cream">
          {formatSessionDate(nextSession)}
        </p>
        <p className="mt-1 font-body text-altar-white/90">
          {CHAPEL_SESSION_TIME} · {CHAPEL_SESSION_LOCATION}
        </p>
        <p className="mt-1 font-body text-sm text-altar-white/70">{CHAPEL_SESSION_ADDRESS}</p>
        <Link
          to="/about"
          className="mt-4 inline-block font-display text-xs uppercase tracking-[0.2em] text-altar-cream underline underline-offset-4"
        >
          Chapel Session details →
        </Link>
      </section>

      {/* Upcoming dates */}
      <section className="mt-8">
        <SectionLabel>Upcoming Sessions</SectionLabel>
        <ul className="mt-3 divide-y divide-white/10 rounded-2xl border border-white/10">
          {sessions.map((date, i) => (
            <li key={i} className="flex items-center justify-between px-4 py-3">
              <span className="font-body text-altar-white">{formatSessionDateShort(date)}</span>
              <span className="font-display text-xs uppercase tracking-[0.15em] text-altar-grey">
                Thursday · {CHAPEL_SESSION_TIME}
              </span>
            </li>
          ))}
        </ul>
      </section>

      {/* Quick links */}
      <section className="mt-8 grid grid-cols-2 gap-3">
        <Link
          to="/studies"
          className="rounded-2xl border border-white/10 p-5 transition-colors active:bg-white/5"
        >
          <p className="font-script text-3xl text-altar-cream">Groups</p>
          <p className="mt-1 font-body text-xs text-altar-grey">Find your Bible study</p>
        </Link>
        <Link
          to="/connect"
          className="rounded-2xl border border-white/10 p-5 transition-colors active:bg-white/5"
        >
          <p className="font-script text-3xl text-altar-cream">Connect</p>
          <p className="mt-1 font-body text-xs text-altar-grey">Prayer &amp; questions</p>
        </Link>
      </section>

      <a
        href="https://instagram.com/at.thealtar"
        target="_blank"
        rel="noopener noreferrer"
        className="mt-3 flex items-center justify-center gap-2 rounded-2xl border border-white/10 py-4 font-display text-xs uppercase tracking-[0.2em] text-altar-white transition-colors active:bg-white/5"
      >
        Follow @at.thealtar
      </a>

      {/* What if */}
      <section className="mt-10">
        <SectionLabel>What If</SectionLabel>
        <ul className="mt-3 space-y-3">
          {WHAT_IFS.map((line) => (
            <li key={line} className="font-body text-altar-cream/90">
              {line}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
