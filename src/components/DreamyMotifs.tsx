import React from 'react';

interface ButterflyProps {
  className?: string;
  color?: 'rose' | 'lavender' | 'gold';
  size?: number;
}

export const FloatingButterfly: React.FC<ButterflyProps> = ({
  className = '',
  color = 'rose',
  size = 34,
}) => {
  const palette = {
    rose: { outer: '#E5A3B3', inner: '#F7D6E0', vein: '#9E5866' },
    lavender: { outer: '#B8A2DC', inner: '#E5DCF6', vein: '#6F5899' },
    gold: { outer: '#D9A78C', inner: '#F6E0D3', vein: '#8E5A47' },
  }[color];

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`pointer-events-none select-none ${className}`}
      aria-hidden="true"
    >
      <g className="animate-butterfly-wing">
        {/* Left Upper Wing */}
        <path
          d="M31 32C22 15 6 12 8 26C9.5 34 21 36 31 34Z"
          fill={palette.outer}
          fillOpacity="0.82"
          stroke={palette.vein}
          strokeWidth="0.9"
        />
        <path
          d="M28 31C22 20 12 18 13 26C14 31 21 32 28 31Z"
          fill={palette.inner}
          fillOpacity="0.7"
        />
        {/* Left Lower Wing */}
        <path
          d="M31 34C22 36 13 44 18 50C23 55 29 45 31 36Z"
          fill={palette.outer}
          fillOpacity="0.74"
          stroke={palette.vein}
          strokeWidth="0.9"
        />
        {/* Right Upper Wing */}
        <path
          d="M33 32C42 15 58 12 56 26C54.5 34 43 36 33 34Z"
          fill={palette.outer}
          fillOpacity="0.82"
          stroke={palette.vein}
          strokeWidth="0.9"
        />
        <path
          d="M36 31C42 20 52 18 51 26C50 31 43 32 36 31Z"
          fill={palette.inner}
          fillOpacity="0.7"
        />
        {/* Right Lower Wing */}
        <path
          d="M33 34C42 36 51 44 46 50C41 55 35 45 33 36Z"
          fill={palette.outer}
          fillOpacity="0.74"
          stroke={palette.vein}
          strokeWidth="0.9"
        />
      </g>
      {/* Body & Antennae */}
      <ellipse cx="32" cy="34" rx="1.6" ry="8.5" fill={palette.vein} />
      <path
        d="M31.5 26C30 21 27 18 24 17.5M32.5 26C34 21 37 18 40 17.5"
        stroke={palette.vein}
        strokeWidth="1"
        strokeLinecap="round"
      />
    </svg>
  );
};

export const SparkleStar: React.FC<{
  className?: string;
  size?: number;
  color?: string;
}> = ({ className = '', size = 16, color = '#D29B7B' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    className={`pointer-events-none select-none ${className}`}
    aria-hidden="true"
  >
    <path
      d="M12 2L14.2 9.8L22 12L14.2 14.2L12 22L9.8 14.2L2 12L9.8 9.8L12 2Z"
      fill={color}
      fillOpacity="0.85"
    />
  </svg>
);

export const SoftCloud: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 240 90"
    fill="none"
    className={`pointer-events-none select-none ${className}`}
    aria-hidden="true"
  >
    <path
      d="M34 74H202C217 74 228 63 228 49C228 36 218 25 204 24C198 11 184 3 169 3C155 3 142 10 135 21C128 15 119 11 108 11C88 11 72 25 70 44C66 42 61 41 56 41C40 41 27 52 27 66C27 69 29 74 34 74Z"
      fill="url(#cloudGrad)"
      fillOpacity="0.72"
    />
    <defs>
      <linearGradient id="cloudGrad" x1="120" y1="3" x2="120" y2="74" gradientUnits="userSpaceOnUse">
        <stop stopColor="#FFFFFF" />
        <stop offset="1" stopColor="#F5E9F3" stopOpacity="0.55" />
      </linearGradient>
    </defs>
  </svg>
);

export const FloatingBalloon: React.FC<{
  className?: string;
  tone?: 'pink' | 'lavender' | 'rosegold';
  size?: number;
}> = ({ className = '', tone = 'pink', size = 76 }) => {
  const colors = {
    pink: { main: '#F2B8C6', highlight: '#FCE4EA', stroke: '#D38B9E' },
    lavender: { main: '#CEC0EA', highlight: '#EFE9FB', stroke: '#9E8CC7' },
    rosegold: { main: '#DFB0A3', highlight: '#F8E6DF', stroke: '#BA7B6E' },
  }[tone];

  return (
    <svg
      width={size}
      height={size * 1.85}
      viewBox="0 0 80 148"
      fill="none"
      className={`pointer-events-none select-none ${className}`}
      aria-hidden="true"
    >
      {/* Silk ribbon */}
      <path
        d="M40 84C36 98 46 112 38 126C33 135 39 143 41 147"
        stroke={colors.stroke}
        strokeWidth="1.2"
        strokeOpacity="0.7"
        strokeLinecap="round"
      />
      {/* Knot */}
      <path d="M36 82L44 82L40 77Z" fill={colors.main} />
      {/* Balloon body */}
      <ellipse
        cx="40"
        cy="42"
        rx="29"
        ry="36"
        fill={colors.main}
        fillOpacity="0.88"
        stroke={colors.stroke}
        strokeWidth="1"
        strokeOpacity="0.45"
      />
      {/* Soft matte sheen */}
      <ellipse
        cx="29"
        cy="28"
        rx="7"
        ry="13"
        transform="rotate(-22 29 28)"
        fill={colors.highlight}
        fillOpacity="0.65"
      />
    </svg>
  );
};

interface CakeProps {
  candlesLit: boolean;
  onToggleCandles: () => void;
}

export const BirthdayCakeIllustration: React.FC<CakeProps> = ({
  candlesLit,
  onToggleCandles,
}) => {
  return (
    <div className="relative flex flex-col items-center">
      <button
        type="button"
        onClick={onToggleCandles}
        className="group relative cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b8736a] rounded-3xl p-2 transition-transform duration-300 hover:scale-[1.015]"
        aria-label={candlesLit ? 'Make a wish and blow out the candles' : 'Relight the birthday candles'}
        title={candlesLit ? 'Tap to make a wish & blow out candles' : 'Tap to relight candles'}
      >
        <svg
          width="290"
          height="285"
          viewBox="0 0 300 295"
          fill="none"
          className="w-[240px] sm:w-[280px] h-auto drop-shadow-[0_18px_35px_rgba(150,82,75,0.14)]"
        >
          {/* Ambient candle glow */}
          {candlesLit && (
            <ellipse
              cx="150"
              cy="64"
              rx="86"
              ry="42"
              fill="url(#candleGlow)"
              className="transition-opacity duration-500"
            />
          )}

          {/* Cake stand */}
          <ellipse cx="150" cy="256" rx="108" ry="15" fill="#F2E2DC" stroke="#D7B4AA" strokeWidth="1.2" />
          <path d="M134 256H166L160 278H140L134 256Z" fill="#E8CEC5" />
          <ellipse cx="150" cy="280" rx="46" ry="7" fill="#DEC0B7" />

          {/* Bottom Tier */}
          <rect
            x="58"
            y="182"
            width="184"
            height="70"
            rx="14"
            fill="#F9E3EA"
            stroke="#DFB5C2"
            strokeWidth="1.2"
          />
          {/* Bottom Tier Cream Drip */}
          <path
            d="M58 188C58 182 64 178 70 178H230C236 178 242 182 242 188V198C236 205 228 205 224 196C220 188 212 190 208 201C204 210 194 209 190 198C186 189 178 190 174 200C169 211 159 209 155 198C151 189 144 189 140 199C135 210 125 208 121 198C117 188 109 189 104 200C99 211 89 208 85 197C81 188 73 190 69 198C65 205 58 204 58 198V188Z"
            fill="#FFFBF7"
          />
          {/* Subtle pearl dots along base */}
          {[76, 94, 112, 130, 150, 170, 188, 206, 224].map((cx) => (
            <circle key={cx} cx={cx} cy="245" r="3.2" fill="#FFFBF7" stroke="#E5C0CC" strokeWidth="0.8" />
          ))}

          {/* Middle Tier */}
          <rect
            x="82"
            y="124"
            width="136"
            height="58"
            rx="12"
            fill="#EFE8F7"
            stroke="#CBBCE2"
            strokeWidth="1.2"
          />
          <path
            d="M82 130C82 124 87 120 93 120H207C213 120 218 124 218 130V139C212 146 205 145 201 137C197 129 190 131 186 141C182 150 173 148 169 138C165 129 158 131 154 140C150 149 141 148 137 138C133 129 125 131 121 140C117 149 108 147 104 137C100 129 93 131 89 139C86 145 82 144 82 139V130Z"
            fill="#FFFBF7"
          />

          {/* Top Tier */}
          <rect
            x="108"
            y="78"
            width="84"
            height="46"
            rx="10"
            fill="#FCE8EE"
            stroke="#E3B9C6"
            strokeWidth="1.2"
          />
          <path
            d="M108 83C108 78 112 75 117 75H183C188 75 192 78 192 83V91C187 96 181 95 178 89C174 83 168 84 165 92C162 98 155 97 152 90C149 84 143 84 140 91C137 98 130 97 127 90C124 84 118 85 115 91C112 95 108 95 108 91V83Z"
            fill="#FFFBF7"
          />

          {/* Delicate rose-gold bow ribbon on middle tier */}
          <path
            d="M150 156C140 148 131 152 134 160C137 167 147 162 150 158C153 162 163 167 166 160C169 152 160 148 150 156Z"
            fill="#D4958A"
          />
          <circle cx="150" cy="157" r="3" fill="#B8736A" />

          {/* 3 Candles */}
          {[126, 150, 174].map((x, idx) => (
            <g key={x}>
              {/* Candle stick */}
              <rect
                x={x - 3.5}
                y={idx === 1 ? 38 : 44}
                width="7"
                height={idx === 1 ? 38 : 32}
                rx="3.5"
                fill={idx === 1 ? '#D4958A' : '#E7C8D2'}
              />
              {/* Candle stripes */}
              <line
                x1={x - 3}
                y1={idx === 1 ? 49 : 54}
                x2={x + 3}
                y2={idx === 1 ? 46 : 51}
                stroke="#FFFBF7"
                strokeWidth="1.2"
              />
              <line
                x1={x - 3}
                y1={idx === 1 ? 61 : 64}
                x2={x + 3}
                y2={idx === 1 ? 58 : 61}
                stroke="#FFFBF7"
                strokeWidth="1.2"
              />
              {/* Wick */}
              <line
                x1={x}
                y1={idx === 1 ? 33 : 39}
                x2={x}
                y2={idx === 1 ? 38 : 44}
                stroke="#5C4B56"
                strokeWidth="1.3"
                strokeLinecap="round"
              />
              {/* Flame */}
              {candlesLit && (
                <g className="animate-candle-flicker" style={{ animationDelay: `${idx * 0.25}s` }}>
                  <path
                    d={`M${x} ${idx === 1 ? 15 : 21}C${x + 5.5} ${idx === 1 ? 23 : 29} ${x + 5} ${idx === 1 ? 33 : 39} ${x} ${idx === 1 ? 34 : 40}C${x - 5} ${idx === 1 ? 33 : 39} ${x - 5.5} ${idx === 1 ? 23 : 29} ${x} ${idx === 1 ? 15 : 21}Z`}
                    fill="url(#flameOuter)"
                  />
                  <path
                    d={`M${x} ${idx === 1 ? 22 : 28}C${x + 2.6} ${idx === 1 ? 26 : 32} ${x + 2.4} ${idx === 1 ? 32 : 38} ${x} ${idx === 1 ? 33 : 39}C${x - 2.4} ${idx === 1 ? 32 : 38} ${x - 2.6} ${idx === 1 ? 26 : 32} ${x} ${idx === 1 ? 22 : 28}Z`}
                    fill="#FFF9DB"
                  />
                </g>
              )}
            </g>
          ))}

          <defs>
            <radialGradient id="candleGlow" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(150 48) scale(86 42)">
              <stop stopColor="#FFE8B0" stopOpacity="0.6" />
              <stop offset="1" stopColor="#FFE8B0" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="flameOuter" x1="0" y1="0" x2="0" y2="1">
              <stop stopColor="#FFD269" />
              <stop offset="1" stopColor="#F08B64" />
            </linearGradient>
          </defs>
        </svg>
      </button>
      <p className="mt-1 text-xs tracking-wide text-[#867480]">
        {candlesLit ? 'Tap the cake to make a wish' : 'Make a wish — tap again to relight'}
      </p>
    </div>
  );
};

export const LotusAndFeatherMotif: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 260 150"
    fill="none"
    className={`pointer-events-none select-none ${className}`}
    aria-hidden="true"
  >
    {/* Subtle Golden Halo */}
    <circle cx="130" cy="76" r="56" fill="url(#sacredGlow)" />

    {/* Peacock Feather (Mor Pankh) gracefully angled behind lotus */}
    <g transform="translate(132, 16) rotate(22)">
      {/* Quill shaft */}
      <path
        d="M14 96C16 66 20 38 28 12"
        stroke="#C59B57"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      {/* Delicate outer barbs */}
      <ellipse cx="26" cy="24" rx="18" ry="24" fill="#3B7A75" fillOpacity="0.18" />
      <ellipse cx="26" cy="23" rx="13" ry="18" fill="#5D9B8B" fillOpacity="0.35" />
      <ellipse cx="26" cy="22" rx="9" ry="13" fill="#C7A254" fillOpacity="0.65" />
      <ellipse cx="26" cy="22" rx="5.5" ry="8" fill="#2A547E" fillOpacity="0.88" />
      <circle cx="26" cy="21" r="2.6" fill="#172B49" />
    </g>

    {/* Sacred Lotus Flower */}
    <g transform="translate(130, 95)">
      {/* Outer petals */}
      <path
        d="M0 16C-22 14 -42 0 -46 -18C-30 -16 -14 -4 0 16Z"
        fill="#F6D6E0"
        stroke="#D495A8"
        strokeWidth="1"
      />
      <path
        d="M0 16C22 14 42 0 46 -18C30 -16 14 -4 0 16Z"
        fill="#F6D6E0"
        stroke="#D495A8"
        strokeWidth="1"
      />
      {/* Middle petals */}
      <path
        d="M0 16C-18 8 -28 -12 -24 -30C-12 -20 -4 -4 0 16Z"
        fill="#FAE5EC"
        stroke="#D495A8"
        strokeWidth="1"
      />
      <path
        d="M0 16C18 8 28 -12 24 -30C12 -20 4 -4 0 16Z"
        fill="#FAE5EC"
        stroke="#D495A8"
        strokeWidth="1"
      />
      {/* Center petal */}
      <path
        d="M0 16C-11 2 -12 -22 0 -38C12 -22 11 2 0 16Z"
        fill="#FFFBF7"
        stroke="#D495A8"
        strokeWidth="1.1"
      />
      {/* Lotus pad / water ripple */}
      <ellipse cx="0" cy="22" rx="54" ry="7" fill="#C9A86A" fillOpacity="0.16" />
    </g>

    <defs>
      <radialGradient id="sacredGlow" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(130 76) scale(56)">
        <stop stopColor="#F5D78E" stopOpacity="0.45" />
        <stop offset="1" stopColor="#F5D78E" stopOpacity="0" />
      </radialGradient>
    </defs>
  </svg>
);
