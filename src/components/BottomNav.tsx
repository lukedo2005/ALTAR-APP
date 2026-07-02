import { NavLink } from "react-router-dom";
import StarMark from "./StarMark";

const links = [
  { to: "/", label: "Home" },
  { to: "/studies", label: "Studies" },
  { to: "/connect", label: "Connect" },
  { to: "/about", label: "About" },
];

export default function BottomNav() {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-white/10 bg-altar-black/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[560px] items-stretch justify-between px-2 pb-[env(safe-area-inset-bottom)]">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.to === "/"}
            className={({ isActive }) =>
              `flex flex-1 flex-col items-center gap-1 py-3 font-display text-[11px] uppercase tracking-[0.15em] transition-colors ${
                isActive ? "text-altar-red" : "text-altar-grey"
              }`
            }
          >
            {({ isActive }) => (
              <>
                <StarMark className={`h-4 w-4 ${isActive ? "opacity-100" : "opacity-50"}`} />
                {link.label}
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
