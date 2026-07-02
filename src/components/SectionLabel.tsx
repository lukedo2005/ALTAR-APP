type SectionLabelProps = {
  children: React.ReactNode;
  color?: "red" | "cream";
};

/** Small all-caps eyebrow label, per brand hierarchy guidance. */
export default function SectionLabel({ children, color = "red" }: SectionLabelProps) {
  return (
    <p
      className={`font-display text-xs uppercase tracking-[0.3em] ${
        color === "red" ? "text-altar-red" : "text-altar-cream"
      }`}
    >
      {children}
    </p>
  );
}
