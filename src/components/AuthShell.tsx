import type { ReactNode } from "react";

function StatusBar() {
  return (
    <div className="relative flex h-11 items-center justify-between bg-white px-5 text-altar-ink">
      <span className="font-display text-[13px]">9:41</span>
      <div className="absolute left-1/2 top-2 h-5 w-24 -translate-x-1/2 rounded-full bg-altar-bezel" />
      <span className="text-[11px] font-medium">5G &nbsp;100%</span>
    </div>
  );
}

/** Same device bezel as PhoneFrame, but full-bleed (no header, no tab bar) — used for the pre-auth flow. */
export default function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-altar-mist p-3 sm:p-6">
      <div
        className="relative overflow-hidden bg-white"
        style={{
          width: "min(412px, 100%)",
          height: "min(860px, 94vh)",
          borderRadius: 38,
          border: "10px solid var(--color-altar-bezel)",
          boxShadow: "0 40px 80px -30px rgba(0,0,0,0.45)",
        }}
      >
        <StatusBar />
        <div className="absolute inset-x-0 bottom-0" style={{ top: 44 }}>
          {children}
        </div>
      </div>
    </div>
  );
}
