export function Arrow({ dir = "right", className = "" }: { dir?: "right" | "up-right" | "left" | "down"; className?: string }) {
  const rotate = { right: 0, "up-right": -45, left: 180, down: 90 }[dir];
  return (
    <svg
      className={className}
      width="14"
      height="14"
      viewBox="0 0 14 14"
      fill="none"
      aria-hidden="true"
      style={{ transform: `rotate(${rotate}deg)` }}
    >
      <path d="M1 7h11M7.5 2.5 12 7l-4.5 4.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="square" />
    </svg>
  );
}
