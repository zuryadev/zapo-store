const stroke = "#c084fc";
const bright = "#e9d5ff";
const body = "#1b1030";
const deep = "#0d0718";
const accent = "#e879f9";

function Shell({ slug, children }: { slug: string; children: React.ReactNode }) {
  return (
    <svg viewBox="0 0 400 300" role="img" aria-label="Technical diagram of the kit" focusable="false">
      <defs>
        <linearGradient id={`${slug}-plate`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#2c1b48" />
          <stop offset="100%" stopColor="#100a1d" />
        </linearGradient>
        <linearGradient id={`${slug}-glow`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={accent} stopOpacity="0.5" />
          <stop offset="100%" stopColor={stroke} stopOpacity="0" />
        </linearGradient>
      </defs>
      <ellipse cx="200" cy="258" rx="138" ry="14" fill={`url(#${slug}-glow)`} />
      {children}
    </svg>
  );
}

function Wheel({ x, y, r = 31 }: { x: number; y: number; r?: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill={deep} stroke={stroke} strokeWidth="2" />
      <circle cx={x} cy={y} r={r - 8} fill="none" stroke="#7e22ce" strokeWidth="1.5" />
      <circle cx={x} cy={y} r="6" fill={accent} opacity="0.8" />
    </g>
  );
}

function Board({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="6" fill="#241642" stroke={bright} strokeWidth="1.6" />
      <rect x={x + 10} y={y + 10} width="26" height="18" rx="3" fill="#0e0819" stroke={stroke} />
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={x + 46 + i * 9} y={y + 11} width="5" height="16" rx="1" fill={accent} opacity="0.75" />
      ))}
      <circle cx={x + w - 13} cy={y + h - 12} r="4" fill={accent} />
    </g>
  );
}

function LineFollowerArt() {
  return (
    <Shell slug="lf">
      <path d="M40 272h320" stroke="#4c1d95" strokeWidth="3" strokeDasharray="10 8" />
      <rect x="72" y="104" width="256" height="96" rx="18" fill="url(#lf-plate)" stroke={stroke} strokeWidth="2" />
      <path d="M92 122h216M92 182h216" stroke="#6b21a8" strokeWidth="1.5" />
      <Board x={156} y={118} w={92} h={48} />
      <path d="M156 150h-38v34M248 150h40v34" stroke={accent} strokeWidth="2" fill="none" />
      <rect x="96" y="176" width="40" height="20" rx="5" fill={deep} stroke={bright} />
      <rect x="264" y="176" width="40" height="20" rx="5" fill={deep} stroke={bright} />
      <circle cx="116" cy="186" r="5" fill={accent} />
      <circle cx="284" cy="186" r="5" fill={accent} />
      <Wheel x={110} y={210} />
      <Wheel x={290} y={210} />
      <path d="M200 104V86m-12 0h24" stroke={bright} strokeWidth="2" />
    </Shell>
  );
}

function RoverArt() {
  return (
    <Shell slug="rv">
      <rect x="58" y="118" width="284" height="82" rx="16" fill="url(#rv-plate)" stroke={stroke} strokeWidth="2" />
      <path d="M78 138h244M78 180h244" stroke="#6b21a8" strokeWidth="1.5" />
      <Board x={146} y={130} w={106} h={46} />
      <rect x="176" y="82" width="48" height="32" rx="6" fill={deep} stroke={bright} strokeWidth="1.6" />
      <circle cx="200" cy="98" r="9" fill={accent} opacity="0.85" />
      <path d="M200 82V68" stroke={bright} strokeWidth="2" />
      <path d="M90 150h40M270 150h40" stroke={accent} strokeWidth="2" />
      <Wheel x={96} y={216} r={27} />
      <Wheel x={304} y={216} r={27} />
      <Wheel x={152} y={222} r={21} />
      <Wheel x={248} y={222} r={21} />
    </Shell>
  );
}

function ArmArt() {
  return (
    <Shell slug="arm">
      <ellipse cx="200" cy="244" rx="92" ry="18" fill={body} stroke={stroke} strokeWidth="2" />
      <path d="M132 244h136" stroke={accent} strokeWidth="2" />
      <rect x="186" y="176" width="28" height="62" rx="6" fill="url(#arm-plate)" stroke={bright} strokeWidth="1.8" />
      <circle cx="200" cy="174" r="15" fill={deep} stroke={stroke} strokeWidth="2" />
      <path d="M200 160 148 96" stroke={stroke} strokeWidth="12" strokeLinecap="round" />
      <path d="M200 160 148 96" stroke="#38107a" strokeWidth="4" strokeLinecap="round" />
      <circle cx="148" cy="96" r="12" fill={deep} stroke={accent} strokeWidth="2" />
      <path d="M148 96 218 64" stroke={stroke} strokeWidth="10" strokeLinecap="round" />
      <path d="M148 96 218 64" stroke="#38107a" strokeWidth="3" strokeLinecap="round" />
      <circle cx="218" cy="64" r="10" fill={deep} stroke={bright} strokeWidth="2" />
      <path d="m218 64 22-12m-22 12 22 12" stroke={stroke} strokeWidth="4" strokeLinecap="round" />
      <path d="M234 50v-10m8 18 8-6" stroke={accent} strokeWidth="2" />
      <rect x="152" y="214" width="34" height="20" rx="4" fill={deep} stroke={bright} />
      <circle cx="169" cy="224" r="4" fill={accent} />
    </Shell>
  );
}

function ObstacleArt() {
  return (
    <Shell slug="ob">
      <path d="M40 272h320" stroke="#4c1d95" strokeWidth="3" strokeDasharray="10 8" />
      <rect x="80" y="110" width="240" height="94" rx="18" fill="url(#ob-plate)" stroke={stroke} strokeWidth="2" />
      <Board x={164} y={124} w={88} h={44} />
      <circle cx="134" cy="112" r="17" fill={deep} stroke={bright} strokeWidth="2" />
      <circle cx="190" cy="112" r="17" fill={deep} stroke={bright} strokeWidth="2" />
      <circle cx="134" cy="112" r="6" fill={accent} />
      <circle cx="190" cy="112" r="6" fill={accent} />
      <path d="M110 86a38 38 0 0 1 48 0M214 86a38 38 0 0 1 48 0" stroke={accent} strokeWidth="2" fill="none" opacity="0.85" />
      <path d="M98 72a56 56 0 0 1 72 0M228 72a56 56 0 0 1 72 0" stroke={stroke} strokeWidth="1.5" fill="none" opacity="0.6" />
      <Wheel x={120} y={214} />
      <Wheel x={280} y={214} />
    </Shell>
  );
}

function IotArt() {
  return (
    <Shell slug="iot">
      <rect x="78" y="118" width="244" height="88" rx="16" fill="url(#iot-plate)" stroke={stroke} strokeWidth="2" />
      <Board x={140} y={132} w={100} h={44} />
      <path d="M240 148h36m-36 12h36" stroke={accent} strokeWidth="2" />
      <rect x="276" y="140" width="28" height="28" rx="4" fill={deep} stroke={bright} />
      <path d="M190 132V88" stroke={bright} strokeWidth="2" />
      <circle cx="190" cy="82" r="5" fill={accent} />
      <path d="M174 88a24 24 0 0 1 32 0M164 76a38 38 0 0 1 52 0" stroke={accent} strokeWidth="1.6" fill="none" opacity="0.75" />
      <Wheel x={120} y={216} />
      <Wheel x={280} y={216} />
      <path d="M96 206h24M280 206h24" stroke={stroke} strokeWidth="2" />
    </Shell>
  );
}

const artBySlug: Record<string, () => React.JSX.Element> = {
  "line-follower": LineFollowerArt,
  "rover-scout": RoverArt,
  "robot-arm": ArmArt,
  "obstacle-avoider": ObstacleArt,
  "iot-home-bot": IotArt,
};

export function ProductArt({ slug }: { slug: string }) {
  const Art = artBySlug[slug] ?? LineFollowerArt;
  return <Art />;
}
