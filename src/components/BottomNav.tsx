import { NavLink } from "react-router-dom";
import { Home, BookOpen, HeartHandshake, Info } from "lucide-react";

const links = [
  { to: "/", label: "Home", icon: Home },
  { to: "/studies", label: "Studies", icon: BookOpen },
  { to: "/connect", label: "Connect", icon: HeartHandshake },
  { to: "/about", label: "About", icon: Info },
];

export default function BottomNav() {
  return (
    <div
      className="flex h-[74px] shrink-0 border-t border-altar-line bg-white pb-3"
      style={{ height: "calc(74px + env(safe-area-inset-bottom))", paddingBottom: "calc(0.75rem + env(safe-area-inset-bottom))" }}
    >
      {links.map((link) => (
        <NavLink
          key={link.to}
          to={link.to}
          end={link.to === "/"}
          className="relative flex flex-1 flex-col items-center justify-center gap-1 pt-2.5"
        >
          {({ isActive }) => (
            <>
              {isActive && (
                <span
                  className="absolute top-0 h-[3.5px] w-5 rounded-full bg-altar-red"
                  style={{ transform: "skewX(-12deg)" }}
                />
              )}
              <link.icon
                size={21}
                color={isActive ? "#cc0000" : "#5a5a62"}
                strokeWidth={isActive ? 2.4 : 2}
              />
              <span
                className={`font-body text-[10.5px] ${
                  isActive ? "font-bold text-altar-red" : "font-medium text-altar-grey"
                }`}
              >
                {link.label}
              </span>
            </>
          )}
        </NavLink>
      ))}
    </div>
  );
}
