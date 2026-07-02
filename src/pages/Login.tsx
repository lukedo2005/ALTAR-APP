import { useState, type FormEvent } from "react";
import { ArrowRight, Eye, EyeOff, Fingerprint } from "lucide-react";
import altarMark from "../assets/altar-mark-white.png";
import WordMark from "../components/WordMark";

type Step = "welcome" | "signin" | "signup";

// No backend is wired up yet — sign in, sign up, and Face ID are all
// simulated locally (loading spinner then onComplete). Wire up real auth
// before shipping.
export default function Login({ onComplete }: { onComplete: () => void }) {
  const [step, setStep] = useState<Step>("welcome");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!email || !password || (step === "signup" && !name)) return;
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      onComplete();
    }, 1000);
  }

  function faceId() {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      onComplete();
    }, 900);
  }

  if (step === "welcome") {
    return (
      <div className="flex h-full flex-col bg-altar-black">
        <div
          className="flex flex-1 flex-col items-center justify-center px-8 pb-6"
          style={{ background: "linear-gradient(160deg, #000000 0%, #1a0000 55%, #cc0000 140%)" }}
        >
          <div className="flex flex-col items-center text-center">
            <img src={altarMark} alt="" className="mb-8 h-20 w-20" />
            <WordMark size="lg" color="white" />
            <p className="mt-4 max-w-[260px] font-body text-[15px] leading-relaxed text-white/70">
              A meeting place for God and Gen Z. Worship, prayer, and community — together.
            </p>
          </div>
        </div>

        <div className="space-y-3 bg-white px-6 pb-7 pt-5">
          <button
            onClick={() => setStep("signin")}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-altar-red py-4 font-display text-sm uppercase tracking-[0.15em] text-white"
            style={{ boxShadow: "0 12px 24px -12px rgba(204,0,0,0.7)" }}
          >
            Sign In <ArrowRight size={18} />
          </button>
          <button
            onClick={onComplete}
            className="w-full rounded-xl bg-altar-mist py-3.5 font-body font-semibold text-[14.5px] text-altar-grey"
          >
            Continue as Guest
          </button>
          <p className="pt-1 text-center font-body text-[11.5px] text-altar-grey">
            New here?{" "}
            <button onClick={() => setStep("signup")} className="font-semibold text-altar-red">
              Create an account →
            </button>
          </p>
        </div>
      </div>
    );
  }

  const isSignup = step === "signup";

  return (
    <div className="flex h-full flex-col bg-white px-6 pb-7 pt-6">
      <button
        onClick={() => setStep("welcome")}
        className="mb-6 self-start font-body text-[14px] font-semibold text-altar-red"
      >
        ← Back
      </button>

      <h2 className="mb-1.5 font-display text-[28px] text-altar-ink">
        {isSignup ? "Join The Altar." : "Welcome back."}
      </h2>
      <p className="mb-7 font-body text-[14px] text-altar-grey">
        {isSignup ? "Create your account to get started." : "Sign in to your account."}
      </p>

      <form onSubmit={submit} className="space-y-3.5">
        {isSignup && (
          <div>
            <label className="mb-1.5 block font-display text-[11.5px] uppercase tracking-wide text-altar-grey">
              Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="First name"
              className="w-full rounded-xl border border-altar-line px-4 py-3.5 font-body text-[15px] text-altar-ink outline-none transition focus:border-altar-red"
              autoComplete="given-name"
            />
          </div>
        )}
        <div>
          <label className="mb-1.5 block font-display text-[11.5px] uppercase tracking-wide text-altar-grey">
            Email
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@email.com"
            className="w-full rounded-xl border border-altar-line px-4 py-3.5 font-body text-[15px] text-altar-ink outline-none transition focus:border-altar-red"
            autoComplete="email"
          />
        </div>
        <div>
          <label className="mb-1.5 block font-display text-[11.5px] uppercase tracking-wide text-altar-grey">
            Password
          </label>
          <div className="relative">
            <input
              type={showPw ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-altar-line px-4 py-3.5 pr-12 font-body text-[15px] text-altar-ink outline-none transition focus:border-altar-red"
              autoComplete={isSignup ? "new-password" : "current-password"}
            />
            <button
              type="button"
              onClick={() => setShowPw((s) => !s)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-altar-grey"
            >
              {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>
        {!isSignup && (
          <button type="button" className="self-start font-body text-[13.5px] font-semibold text-altar-red">
            Forgot password?
          </button>
        )}

        <button
          type="submit"
          disabled={loading}
          className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-altar-red py-4 font-display text-sm uppercase tracking-[0.15em] text-white transition disabled:opacity-70"
          style={{ boxShadow: "0 12px 24px -12px rgba(204,0,0,0.7)" }}
        >
          {loading ? (
            <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
          ) : (
            <>
              {isSignup ? "Create Account" : "Sign In"} <ArrowRight size={18} />
            </>
          )}
        </button>
      </form>

      {!isSignup && (
        <>
          <div className="relative mt-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-altar-line" />
            <span className="font-body text-[12px] text-altar-grey">or</span>
            <div className="h-px flex-1 bg-altar-line" />
          </div>

          <button
            onClick={faceId}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-altar-line py-3.5 font-body text-[15px] font-semibold text-altar-ink"
          >
            <Fingerprint size={18} /> Sign in with Face ID
          </button>
        </>
      )}

      <p className="mt-auto pt-6 text-center font-body text-[11.5px] leading-relaxed text-altar-grey">
        By continuing you agree to The Altar's
        <br />
        <span className="text-altar-red">Privacy Policy</span> and{" "}
        <span className="text-altar-red">Terms of Service</span>.
      </p>
    </div>
  );
}
