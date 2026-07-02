type WordMarkProps = {
  size?: "sm" | "md" | "lg";
  color?: "cream" | "white";
};

const sizes = {
  sm: { the: "text-sm", altar: "text-2xl" },
  md: { the: "text-lg", altar: "text-4xl" },
  lg: { the: "text-2xl", altar: "text-6xl" },
};

/** Primary wordmark: wide-tracked "THE" (Jost) beside flowing script "Altar" (Beau Rivage). Always one color. */
export default function WordMark({ size = "md", color = "cream" }: WordMarkProps) {
  const textColor = color === "cream" ? "text-altar-cream" : "text-altar-white";
  const s = sizes[size];

  return (
    <div className={`flex items-baseline gap-2 ${textColor}`}>
      <span className={`font-display uppercase tracking-[0.35em] ${s.the}`}>The</span>
      <span className={`font-script leading-none ${s.altar}`}>Altar</span>
    </div>
  );
}
