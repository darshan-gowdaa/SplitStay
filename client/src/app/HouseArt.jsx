export function HouseArt() {
  return (
    <svg
      className="art"
      preserveAspectRatio="xMaxYMax meet"
      viewBox="0 0 440 226"
      aria-hidden="true"
    >
      <circle cx="286" cy="137" r="126" fill="var(--sun)" />
      <g fill="var(--paper)">
        <path d="M20 68q3-12 24-12a27 27 0 0152 3q18 0 21 9zM333 43q7-13 20-9a17 17 0 0133 2q14-1 19 7z" />
      </g>
      <path fill="var(--hill)" d="M0 226Q75 106 211 173T440 104V226" />
      <path fill="var(--leaf)" d="M100 226Q330 165 440 134V226" />
      <g fill="var(--ink)" stroke="var(--ink)" strokeWidth="3">
        {[65, 394, 361].map((x, i) => (
          <g
            key={x}
            transform={"translate(" + x + " " + (i === 1 ? 96 : 132) + ")"}
          >
            <ellipse
              rx="21"
              ry="49"
              fill={i === 1 ? "var(--leaf)" : "var(--ink)"}
              stroke="none"
            />
            <path d="M0 -30V110M0 2L-12 -12M0 17L14 -1" stroke="var(--hill)" />
          </g>
        ))}
      </g>
      <path fill="var(--paper)" d="M108 226V113L162 64L216 113V226" />
      <path fill="var(--peach)" d="M213 226V72H335V226" />
      <path
        fill="var(--roof)"
        d="M99 113L162 54H279L336 113H215L162 68L111 116Z"
      />
      <path fill="var(--paper)" d="M214 226V62L275 18L337 62V226" />
      <path fill="var(--ink)" d="M203 64L275 9L349 64L343 72L275 23L209 72Z" />
      <g fill="var(--ink)">
        {[131, 174, 235, 285].map((x) => (
          <g key={x}>
            <rect x={x} y="128" width="22" height="27" rx="3" />
            <path
              stroke="var(--sun)"
              strokeWidth="2"
              d={"M" + (x + 11) + " 128v27"}
            />
          </g>
        ))}
        <path d="M141 226V192a20 20 0 0140 0V226Z" />
        <rect x="236" y="174" width="77" height="52" />
        <rect x="244" y="62" width="62" height="42" rx="4" />
      </g>
      <path d="M275 62V104M275 174V226" stroke="var(--paper)" strokeWidth="4" />
      <path d="M224 87H327V111H224ZM222 204H326V226H222Z" fill="var(--peach)" />
      <path d="M224 87H327M222 204H326" stroke="var(--roof)" strokeWidth="5" />
      <g fill="var(--leaf)">
        {[227, 239, 249, 302, 317].map((x) => (
          <circle key={x} cx={x} cy={81} r={9} />
        ))}
      </g>
      <path
        fill="var(--ink)"
        d="M10 226Q10 193 39 201Q56 170 87 188Q128 169 136 226ZM305 226Q318 170 354 193Q380 154 407 186Q433 170 440 181V226"
      />
      <path
        d="M103 23q12-1 16 9q5-10 15-10M147 9q7 0 10 6q4-6 11-7"
        stroke="var(--ink)"
        fill="none"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}
