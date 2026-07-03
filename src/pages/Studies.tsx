import { useState } from "react";
import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import SectionLabel from "../components/SectionLabel";
import StarMark from "../components/StarMark";
import { studyGroups, type StudyGroup } from "../data/studies";

const FILTERS = [
  { key: "all", label: "All" },
  { key: "guys", label: "Guys" },
  { key: "girls", label: "Girls" },
  { key: "community", label: "Community" },
] as const;

type FilterKey = (typeof FILTERS)[number]["key"];

function formatLeaders(leaders: string[]): string {
  if (leaders.length <= 2) return leaders.join(" & ");
  return `${leaders.slice(0, -1).join(", ")} & ${leaders[leaders.length - 1]}`;
}

function GroupCard({ group }: { group: StudyGroup }) {
  const isRunClub = group.category === "community";
  return (
    <Link
      to={`/studies/${group.id}`}
      className="flex items-center justify-between gap-3 rounded-2xl border border-altar-line bg-white p-5 transition active:scale-[0.99]"
    >
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <p className="font-display text-lg uppercase tracking-wide text-altar-ink">
            {group.name}
          </p>
          <StarMark className="h-4 w-4 shrink-0 text-altar-red" />
        </div>
        {group.leaders.length > 0 ? (
          <p className="mt-2 font-body text-sm text-altar-grey">
            Led by {formatLeaders(group.leaders)}
          </p>
        ) : isRunClub ? (
          <p className="mt-2 font-body text-sm text-altar-grey">
            Open to everyone — high school &amp; college, girls &amp; guys.
          </p>
        ) : null}
      </div>
      <ChevronRight size={18} className="shrink-0 text-altar-grey" />
    </Link>
  );
}

export default function Studies() {
  const [filter, setFilter] = useState<FilterKey>("all");

  const visible =
    filter === "all" ? studyGroups : studyGroups.filter((g) => g.category === filter);

  return (
    <div className="px-5 pb-8 pt-6">
      <header className="text-center">
        <SectionLabel>Discipleship</SectionLabel>
        <h1 className="mt-2 font-display text-4xl uppercase tracking-wide text-altar-ink">
          Bible Study Groups
        </h1>
        <p className="mx-auto mt-3 max-w-xs font-body text-sm text-altar-grey">
          Discipleship starts through relationship and connection — time set aside to build
          community, share stories, and dive deep into the Word of God together.
        </p>
        <p className="mx-auto mt-2 max-w-xs font-body text-xs text-altar-grey">
          Tap a group to sign up.
        </p>
      </header>

      <div className="mt-6 flex flex-wrap justify-center gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`rounded-full border px-4 py-1.5 font-display text-xs uppercase tracking-[0.15em] transition-colors ${
              filter === f.key
                ? "border-altar-red bg-altar-red text-white"
                : "border-altar-line bg-white text-altar-grey"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="mt-6 space-y-3">
        {visible.map((group) => (
          <GroupCard key={group.id} group={group} />
        ))}
      </div>
    </div>
  );
}
