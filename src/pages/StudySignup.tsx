import { useState, type FormEvent } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import SectionLabel from "../components/SectionLabel";
import StarMark from "../components/StarMark";
import { getStudyGroup } from "../data/studies";

// No backend is wired up yet — this simulates submission locally so nothing
// is transmitted or stored anywhere. Wire up a private-only backend (e.g.
// Supabase/Airtable/webhook) before shipping, and route each submission to
// that group's actual leader(s).
export default function StudySignup() {
  const { groupId } = useParams();
  const group = groupId ? getStudyGroup(groupId) : undefined;

  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [school, setSchool] = useState("");
  const [testimony, setTestimony] = useState("");
  const [howFound, setHowFound] = useState("");
  const [phone, setPhone] = useState("");
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim() || !age.trim() || !testimony.trim() || !howFound.trim() || !phone.trim()) {
      return;
    }
    setSubmitted(true);
    document.querySelector(".no-scrollbar")?.scrollTo({ top: 0, behavior: "smooth" });
  }

  if (!group) {
    return (
      <div className="flex flex-col items-center gap-4 px-5 pb-8 pt-16 text-center">
        <p className="font-display text-lg text-altar-ink">Group not found</p>
        <Link to="/studies" className="font-body text-sm font-semibold text-altar-red">
          ← Back to Bible Study Groups
        </Link>
      </div>
    );
  }

  return (
    <div className="px-5 pb-8 pt-6">
      <Link
        to="/studies"
        className="mb-6 flex items-center gap-1.5 font-body text-sm font-semibold text-altar-red"
      >
        <ArrowLeft size={16} /> Studies
      </Link>

      {submitted ? (
        <div className="mt-4 flex flex-col items-center gap-3 rounded-2xl border border-altar-line bg-white py-10 text-center">
          <StarMark className="h-8 w-8 text-altar-red" />
          <p className="font-display text-lg uppercase tracking-wide text-altar-ink">
            You're Signed Up
          </p>
          <p className="max-w-xs font-body text-sm leading-relaxed text-altar-grey">
            Thank you! We believe God has something special in store for you through biblical
            community. Your Bible study leader will reach out to you via text soon with more
            information and next steps. We can't wait to connect with you!
          </p>
          <Link
            to="/studies"
            className="mt-2 font-display text-xs uppercase tracking-[0.2em] text-altar-red underline underline-offset-4"
          >
            Back to Groups
          </Link>
        </div>
      ) : (
        <>
          <header>
            <SectionLabel>Sign Up</SectionLabel>
            <h1 className="mt-2 font-display text-3xl uppercase tracking-wide text-altar-ink">
              {group.name}
            </h1>
            <p className="mt-2 font-body text-sm text-altar-grey">
              Fill this out and your leader will follow up with next steps.
            </p>
          </header>

          <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
            <div>
              <label className="font-display text-xs uppercase tracking-[0.15em] text-altar-grey">
                Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="First and last name"
                className="mt-2 w-full rounded-xl border border-altar-line bg-white px-4 py-3 font-body text-altar-ink placeholder:text-altar-grey/70 focus:border-altar-red focus:outline-none"
              />
            </div>

            <div>
              <label className="font-display text-xs uppercase tracking-[0.15em] text-altar-grey">
                Age
              </label>
              <input
                type="number"
                inputMode="numeric"
                min={0}
                value={age}
                onChange={(e) => setAge(e.target.value)}
                placeholder="17"
                className="mt-2 w-full rounded-xl border border-altar-line bg-white px-4 py-3 font-body text-altar-ink placeholder:text-altar-grey/70 focus:border-altar-red focus:outline-none"
              />
            </div>

            <div>
              <label className="font-display text-xs uppercase tracking-[0.15em] text-altar-grey">
                School <span className="normal-case tracking-normal">(if applicable)</span>
              </label>
              <input
                type="text"
                value={school}
                onChange={(e) => setSchool(e.target.value)}
                placeholder="High school or college"
                className="mt-2 w-full rounded-xl border border-altar-line bg-white px-4 py-3 font-body text-altar-ink placeholder:text-altar-grey/70 focus:border-altar-red focus:outline-none"
              />
            </div>

            <div>
              <label className="font-display text-xs uppercase tracking-[0.15em] text-altar-grey">
                Brief Testimony
              </label>
              <textarea
                value={testimony}
                onChange={(e) => setTestimony(e.target.value)}
                placeholder="Share a little about your story with Jesus..."
                rows={4}
                className="mt-2 w-full rounded-xl border border-altar-line bg-white px-4 py-3 font-body text-altar-ink placeholder:text-altar-grey/70 focus:border-altar-red focus:outline-none"
              />
            </div>

            <div>
              <label className="font-display text-xs uppercase tracking-[0.15em] text-altar-grey">
                How did you hear about The Altar?
              </label>
              <input
                type="text"
                value={howFound}
                onChange={(e) => setHowFound(e.target.value)}
                placeholder="A friend, Instagram, school, Chapel Session..."
                className="mt-2 w-full rounded-xl border border-altar-line bg-white px-4 py-3 font-body text-altar-ink placeholder:text-altar-grey/70 focus:border-altar-red focus:outline-none"
              />
            </div>

            <div>
              <label className="font-display text-xs uppercase tracking-[0.15em] text-altar-grey">
                Phone Number
              </label>
              <input
                type="tel"
                inputMode="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="(555) 123-4567"
                className="mt-2 w-full rounded-xl border border-altar-line bg-white px-4 py-3 font-body text-altar-ink placeholder:text-altar-grey/70 focus:border-altar-red focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="mt-2 rounded-xl bg-altar-red py-3.5 font-display text-sm uppercase tracking-[0.2em] text-white transition-opacity active:opacity-90"
              style={{ boxShadow: "0 12px 22px -14px rgba(204,0,0,0.7)" }}
            >
              Submit
            </button>
          </form>
        </>
      )}
    </div>
  );
}
