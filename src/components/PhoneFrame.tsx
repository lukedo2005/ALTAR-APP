import type { ReactNode } from "react";
import StarMark from "./StarMark";
import BottomNav from "./BottomNav";

function StatusBar() {
  return (
    <div className="relative flex h-11 items-center justify-between bg-white px-5 text-altar-ink">
      <span className="font-display text-[13px]">9:41</span>
      <div className="absolute left-1/2 top-2 h-5 w-24 -translate-x-1/2 rounded-full bg-altar-bezel" />
      <span className="text-[11px] font-medium">5G &nbsp;100%</span>
    </div>
  );
}

function Header() {
  return (
    <div className="flex h-[52px] items-center justify-center gap-2 border-b border-altar-line bg-white px-[18px]">
      <StarMark className="h-4 w-4 text-altar-red" />
      <span className="font-display text-sm tracking-wide text-altar-ink">The Altar</span>
    </div>
  );
}

export default function PhoneFrame({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-altar-mist p-3 sm:p-6">
      <div
        className="relative overflow-hidden bg-altar-mist"
        style={{
          width: "min(412px, 100%)",
          height: "min(860px, 94vh)",
          borderRadius: 38,
          border: "10px solid var(--color-altar-bezel)",
          boxShadow: "0 40px 80px -30px rgba(0,0,0,0.45)",
        }}
      >
        <StatusBar />
        <Header />
        <div
          className="no-scrollbar absolute inset-x-0 bottom-[74px] overflow-y-auto"
          style={{ top: 96 }}
        >
          {children}
        </div>
        <BottomNav />
      </div>
    </div>
  );
}
