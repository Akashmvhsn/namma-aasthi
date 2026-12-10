/**
 * Hero banner art: an adult's hands passing a piece of land (with a home, a tree and the Kannada flag)
 * to a child's hands at sunrise over Karnataka fields: "ನಮ್ಮ ಆಸ್ತಿ", property handed to the next generation.
 * Original inline SVG: no image download, scales to any width.
 */
export default function HeroIllustration({ className = '' }) {
  return (
    <svg
      className={className}
      viewBox="0 0 720 330"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label="Hands passing a piece of land with a home and a tree to a child at sunrise"
    >
      <defs>
        <linearGradient id="ha-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffe9a8" />
          <stop offset="0.55" stopColor="#ffc56b" />
          <stop offset="1" stopColor="#f39149" />
        </linearGradient>
        <radialGradient id="ha-glow" cx="560" cy="150" r="190" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#fffbe6" stopOpacity="1" />
          <stop offset="0.25" stopColor="#fff1b8" stopOpacity="0.85" />
          <stop offset="1" stopColor="#ffc56b" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="ha-soil" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#a86b37" />
          <stop offset="1" stopColor="#6e4220" />
        </linearGradient>
        <linearGradient id="ha-skin" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#d49a6a" />
          <stop offset="1" stopColor="#b0754a" />
        </linearGradient>
        <linearGradient id="ha-skin-child" x1="1" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e3b087" />
          <stop offset="1" stopColor="#c58e63" />
        </linearGradient>
      </defs>

      {/* sky + sun */}
      <rect width="720" height="330" fill="url(#ha-sky)" />
      <rect width="720" height="330" fill="url(#ha-glow)" />
      <circle cx="560" cy="150" r="36" fill="#fff8dc" />
      <g fill="none" stroke="#8a5a2b" strokeWidth="2" strokeLinecap="round" opacity="0.55">
        <path d="M120 62 q7 -7 14 0 q7 -7 14 0" />
        <path d="M156 84 q5 -5 10 0 q5 -5 10 0" />
        <path d="M612 60 q6 -6 12 0 q6 -6 12 0" />
      </g>

      {/* hills and fields */}
      <path d="M0 196 C80 172 150 182 220 190 C300 176 380 166 460 182 C540 194 620 172 720 184 V330 H0Z" fill="#e7a35f" opacity="0.65" />
      <g fill="#7c8f3a" opacity="0.8">
        <path d="M640 196 q2 -26 -6 -46 M640 196" stroke="#6b4b2a" strokeWidth="3" fill="none" />
        <path d="M634 150 q-16 -6 -26 6 q14 -4 26 -2 q-10 -14 -24 -14 q16 2 24 10 q4 -14 18 -18 q-8 10 -10 20 q14 -6 26 2 q-14 -2 -24 4 q12 4 16 16 q-10 -8 -20 -10z" />
        <path d="M676 200 q3 -22 -3 -40" stroke="#6b4b2a" strokeWidth="3" fill="none" />
        <path d="M673 160 q-14 -5 -22 5 q12 -3 22 -1 q-8 -12 -20 -12 q14 2 20 8 q4 -12 15 -15 q-7 8 -8 17 q12 -5 22 2 q-12 -2 -20 3 q10 3 13 13 q-8 -7 -17 -8z" />
      </g>
      <path d="M0 224 C100 204 180 218 260 224 C360 208 460 214 540 226 C620 214 680 216 720 222 V330 H0Z" fill="#8db255" />
      <path d="M0 254 C150 240 300 248 420 246 C540 242 640 248 720 244 V330 H0Z" fill="#6e9e3f" />
      <g fill="none" stroke="#5c8a34" strokeWidth="2" opacity="0.55">
        <path d="M0 270 C160 258 320 266 720 258" />
        <path d="M0 286 C180 276 360 284 720 276" /><path d="M0 306 C200 296 400 304 720 296" />
      </g>

      {/* adult forearm + sleeve (left) */}
      <path d="M124 330 C158 290 196 258 232 244 L262 276 C236 290 212 308 192 330Z" fill="#a9150f" />
      <path d="M226 246 L234 242 L265 272 L258 277Z" fill="#7d0f0a" />
      {/* child forearm + sleeve (right) */}
      <path d="M616 330 C578 296 540 266 506 254 L488 280 C514 292 540 310 562 330Z" fill="#2f6fb0" />
      <path d="M508 254 L501 252 L484 278 L490 281Z" fill="#245a91" />

      {/* the piece of land */}
      <g>
        <path d="M244 146 C248 178 288 206 362 214 C436 206 472 178 476 146 C436 164 286 164 244 146Z" fill="url(#ha-soil)" />
        <path d="M256 166 C300 182 420 182 466 166" fill="none" stroke="#5a3418" strokeWidth="2" opacity="0.45" />
        <path d="M286 192 C330 202 396 202 440 190" fill="none" stroke="#5a3418" strokeWidth="2" opacity="0.4" />
        <g fill="#c9925a" opacity="0.7">
          <ellipse cx="300" cy="176" rx="6" ry="3.5" />
          <ellipse cx="410" cy="184" rx="5" ry="3" />
          <ellipse cx="356" cy="198" rx="4" ry="2.5" />
        </g>
        <g fill="none" stroke="#6e4220" strokeWidth="1.6" strokeLinecap="round" opacity="0.7">
          <path d="M350 213 q-2 10 -8 16" />
          <path d="M372 212 q4 9 2 18" />
        </g>
        <ellipse cx="360" cy="146" rx="117" ry="23" fill="#79b043" />
        <ellipse cx="346" cy="140" rx="92" ry="13" fill="#9bcb63" opacity="0.75" />

        {/* path to the door */}
        <path d="M402 148 C398 156 390 162 384 168 L396 168 C402 162 410 156 410 148Z" fill="#dcb67c" />
        {/* tree */}
        <path d="M318 146 L322 100 L329 100 L332 146Z" fill="#6d4c2f" />
        <circle cx="312" cy="96" r="20" fill="#2e7d32" />
        <circle cx="336" cy="90" r="22" fill="#388e3c" />
        <circle cx="324" cy="74" r="20" fill="#43a047" />
        <circle cx="347" cy="104" r="14" fill="#2e7d32" />
        <circle cx="303" cy="110" r="13" fill="#388e3c" />
        <circle cx="318" cy="70" r="8" fill="#66bb6a" opacity="0.8" />
        {/* home */}
        <rect x="380" y="114" width="50" height="34" rx="2" fill="#fff3cc" stroke="#e2c27a" />
        <path d="M372 117 L405 90 L438 117Z" fill="#d7261e" />
        <path d="M372 117 L405 90 L408 92 L377 118Z" fill="#a9150f" opacity="0.5" />
        <rect x="399" y="126" width="12" height="22" rx="1.5" fill="#a9150f" />
        <rect x="385" y="122" width="10" height="9" fill="#8fcbe8" stroke="#e2c27a" />
        <rect x="416" y="122" width="10" height="9" fill="#8fcbe8" stroke="#e2c27a" />
        {/* Kannada flag */}
        <line x1="456" y1="148" x2="456" y2="104" stroke="#8a6a3a" strokeWidth="2.4" strokeLinecap="round" />
        <rect x="457" y="104" width="24" height="8" fill="#ffc72c" />
        <rect x="457" y="112" width="24" height="8" fill="#d7261e" />
      </g>

      {/* adult hand holding the land from below-left */}
      <path
        d="M230 244 C250 224 284 212 322 212 C340 212 350 218 350 226 C350 234 338 238 322 238 C300 240 282 250 262 276Z"
        fill="url(#ha-skin)"
      />
      <g fill="url(#ha-skin)" stroke="#a46a40" strokeWidth="1.2">
        <path d="M268 220 C262 206 262 192 270 182 C276 176 284 178 284 186 C282 196 284 206 290 214Z" />
        <path d="M290 212 C286 198 288 186 296 178 C302 172 310 176 308 184 C305 194 306 204 312 210Z" />
        <path d="M312 210 C310 198 314 188 322 182 C328 178 334 184 330 190 C326 198 328 204 332 210Z" />
      </g>
      <path d="M322 238 C336 236 348 232 350 226" fill="none" stroke="#a46a40" strokeWidth="1.2" />

      {/* child's hands reaching from the right */}
      <path
        d="M504 256 C492 236 470 222 446 216 C434 213 426 218 428 224 C430 230 440 232 452 234 C468 238 480 250 488 280Z"
        fill="url(#ha-skin-child)"
      />
      <g fill="url(#ha-skin-child)" stroke="#b07a50" strokeWidth="1.1">
        <path d="M452 214 C452 202 448 192 440 186 C435 183 430 187 433 192 C437 198 438 206 436 214Z" />
        <path d="M436 216 C434 205 430 197 423 193 C418 191 414 196 418 200 C422 205 422 211 421 218Z" />
        <path d="M466 220 C468 210 466 200 460 194 C456 190 450 194 453 199 C456 204 456 212 454 218Z" />
      </g>
    </svg>
  );
}
