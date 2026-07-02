type StarMarkProps = {
  className?: string;
  color?: string;
};

/** The Altar's 8-point star mark, recreated as inline SVG for crisp scaling. */
export default function StarMark({ className, color = "currentColor" }: StarMarkProps) {
  return (
    <svg
      viewBox="0 0 100 140"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M50,10 L61.3,43.7 L95,55 L61.3,66.3 L50,135 L38.7,66.3 L5,55 L38.7,43.7 Z"
        fill={color}
      />
    </svg>
  );
}
