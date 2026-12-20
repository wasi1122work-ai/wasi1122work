/* Rescue Shield logo chosen by Wasi 2026-12-20:
   shield outline in Sunset gradient, "1122" in Cinzel, warm dark plum. */
export default function RescueShield({
  className = "h-10 w-10",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 100 100"
      className={`${className} shrink-0`}
      role="img"
      aria-label="Rescue 1122 shield logo"
    >
      <defs>
        <linearGradient id="rescue-shield-grad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ff512f" />
          <stop offset="1" stopColor="#dd2476" />
        </linearGradient>
      </defs>
      <rect width="100" height="100" rx="24" fill="#180c12" />
      <path
        d="M50 8 L86 20 V50 C86 73 69 87 50 94 C31 87 14 73 14 50 V20 Z"
        fill="#221019"
        stroke="url(#rescue-shield-grad)"
        strokeWidth="5"
        strokeLinejoin="round"
      />
      <text
        x="50"
        y="61"
        textAnchor="middle"
        fontFamily="Cinzel, 'Times New Roman', serif"
        fontSize="23"
        fontWeight="800"
        letterSpacing="1"
        fill="#ffffff"
      >
        1122
      </text>
    </svg>
  );
}
