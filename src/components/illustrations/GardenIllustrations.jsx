/**
 * Handcrafted SVG botanical illustrations for MindBridge ("The Illustrated Garden").
 * Restrained ink-and-watercolor motif; always decorative (aria-hidden) and never
 * placed behind text or interactive controls.
 */

export function GardenHeroScene({ className = '' }) {
  return (
    <svg
      viewBox="0 0 360 260"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Soft watercolor wash shapes */}
      <ellipse cx="185" cy="145" rx="126" ry="88" fill="#DCE5D9" fillOpacity="0.65" />
      <circle cx="258" cy="76" r="34" fill="#F1DEA2" fillOpacity="0.72" />
      <ellipse cx="122" cy="176" rx="68" ry="42" fill="#E8AD83" fillOpacity="0.22" />
      <ellipse cx="242" cy="182" rx="62" ry="34" fill="#D9A9A0" fillOpacity="0.24" />

      {/* Tiny sun rays & gentle cloud */}
      <g stroke="#667B59" strokeWidth="1.4" strokeLinecap="round" opacity="0.8">
        <line x1="258" y1="30" x2="258" y2="22" />
        <line x1="292" y1="45" x2="298" y2="39" />
        <line x1="304" y1="76" x2="312" y2="76" />
        <line x1="224" y1="45" x2="218" y2="39" />
      </g>
      <path
        d="M84 82 C84 72 95 66 105 70 C110 61 124 61 130 70 C139 69 146 76 144 84 C144 88 139 91 134 91 L92 91 C86 91 84 87 84 82 Z"
        fill="#FCF9F2"
        stroke="#667B59"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />

      {/* Small bird in flight */}
      <path
        d="M188 64 C194 58 201 59 204 65 C208 59 215 58 221 63"
        stroke="#354638"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      {/* Small stars */}
      <path
        d="M152 48 L154 53 L159 55 L154 57 L152 62 L150 57 L145 55 L150 53 Z"
        fill="#E8AD83"
        fillOpacity="0.8"
      />
      <circle cx="295" cy="116" r="2.2" fill="#667B59" />

      {/* Ground line */}
      <path
        d="M46 214 Q180 202 316 215"
        stroke="#667B59"
        strokeWidth="1.6"
        strokeLinecap="round"
      />

      {/* Left wildflower stem & leaves */}
      <path
        d="M116 211 C114 176 122 146 130 118"
        stroke="#354638"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M118 182 C100 176 92 163 97 154 C107 157 115 168 118 182 Z"
        fill="#A8B69A"
        stroke="#354638"
        strokeWidth="1.4"
      />
      <path
        d="M122 158 C139 152 148 140 143 132 C133 134 126 145 122 158 Z"
        fill="#A8B69A"
        stroke="#354638"
        strokeWidth="1.4"
      />
      {/* Apricot blossom */}
      <g transform="translate(130 112)">
        <circle cx="-7" cy="-3" r="6.5" fill="#E8AD83" fillOpacity="0.88" />
        <circle cx="7" cy="-3" r="6.5" fill="#E8AD83" fillOpacity="0.88" />
        <circle cx="-4" cy="6" r="6.5" fill="#E8AD83" fillOpacity="0.88" />
        <circle cx="4" cy="6" r="6.5" fill="#E8AD83" fillOpacity="0.88" />
        <circle cx="0" cy="-7" r="6.5" fill="#E8AD83" fillOpacity="0.88" />
        <circle cx="0" cy="1" r="4" fill="#F1DEA2" stroke="#354638" strokeWidth="1.2" />
      </g>

      {/* Centre tall botanical stem */}
      <path
        d="M184 209 C185 170 181 132 186 94"
        stroke="#354638"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      <path
        d="M184 176 C167 166 159 152 166 144 C176 148 182 162 184 176 Z"
        fill="#667B59"
        fillOpacity="0.72"
        stroke="#354638"
        strokeWidth="1.4"
      />
      <path
        d="M184 152 C202 142 211 129 204 121 C194 125 188 138 184 152 Z"
        fill="#A8B69A"
        stroke="#354638"
        strokeWidth="1.4"
      />
      {/* Butter yellow bloom */}
      <circle cx="186" cy="88" r="11" fill="#F1DEA2" stroke="#354638" strokeWidth="1.4" />
      <circle cx="186" cy="88" r="4.2" fill="#E8AD83" />

      {/* Right dusty rose wildflower */}
      <path
        d="M244 211 C246 184 240 158 232 136"
        stroke="#354638"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <path
        d="M242 178 C258 172 266 160 260 152 C250 155 245 166 242 178 Z"
        fill="#A8B69A"
        stroke="#354638"
        strokeWidth="1.3"
      />
      <g transform="translate(231 131)">
        <ellipse cx="-6" cy="0" rx="6" ry="8" fill="#D9A9A0" fillOpacity="0.88" />
        <ellipse cx="6" cy="0" rx="6" ry="8" fill="#D9A9A0" fillOpacity="0.88" />
        <ellipse cx="0" cy="-6" rx="6" ry="8" fill="#D9A9A0" fillOpacity="0.88" />
        <circle cx="0" cy="1" r="3.8" fill="#F1DEA2" stroke="#354638" strokeWidth="1.2" />
      </g>

      {/* Grass strokes */}
      <path
        d="M90 213 Q84 198 78 190 M152 211 Q154 194 160 186 M214 210 Q218 194 224 188 M274 213 Q280 198 286 192"
        stroke="#667B59"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
    </svg>
  )
}

export function BotanicalSprig({ variant = 'sage', className = '' }) {
  const accentMap = {
    sage: '#A8B69A',
    butter: '#F1DEA2',
    apricot: '#E8AD83',
    rose: '#D9A9A0',
  }
  const fill = accentMap[variant] || accentMap.sage

  return (
    <svg
      viewBox="0 0 64 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle cx="42" cy="16" r="11" fill={fill} fillOpacity="0.55" />
      <path
        d="M14 40 C22 30 30 22 44 14"
        stroke="#354638"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M24 30 C18 23 19 16 26 16 C29 21 28 26 24 30 Z"
        fill="#A8B69A"
        stroke="#354638"
        strokeWidth="1.2"
      />
      <path
        d="M32 23 C39 27 46 25 46 19 C40 17 35 19 32 23 Z"
        fill={fill}
        stroke="#354638"
        strokeWidth="1.2"
      />
      <circle cx="45" cy="13" r="3.5" fill={fill} stroke="#354638" strokeWidth="1.2" />
    </svg>
  )
}

export function StemDivider({ className = '' }) {
  return (
    <svg
      viewBox="0 0 280 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M8 12 H112 M168 12 H272"
        stroke="#CFD8C9"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <path
        d="M126 15 C134 9 146 9 154 15"
        stroke="#667B59"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <circle cx="140" cy="10" r="3" fill="#E8AD83" stroke="#354638" strokeWidth="1.1" />
    </svg>
  )
}
