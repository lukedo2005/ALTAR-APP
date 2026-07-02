type WordMarkProps = {
  size?: "sm" | "md" | "lg";
  color?: "cream" | "white";
};

const sizes = {
  sm: "text-2xl",
  md: "text-4xl",
  lg: "text-6xl",
};

/** Primary wordmark: "THE" and "Altar", same font/size/color. */
export default function WordMark({ size = "md", color = "white" }: WordMarkProps) {
  const textColor = color === "cream" ? "text-altar-cream" : "text-altar-white";
  const s = sizes[size];

  return (
    <div className={`flex items-baseline gap-2 ${textColor}`}>
      <span className={`font-display leading-none ${s}`}>The</span>
      <span className={`font-display leading-none ${s}`}>Altar</span>
    </div>
  );
}
