// Bol vu de dessus, dessiné en SVG. Chaque plat a sa propre composition (selon son id),
// en attendant de vraies photos.
const TOPPINGS = ["#e4573d", "#ff9f1c", "#8bc34a", "#9b3d7a", "#4f9d3a", "#d9a066", "#f2c94c"];

function hash(str: string) {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0;
  return h;
}

export default function BowlArt({ seed, className = "" }: { seed: string; className?: string }) {
  const h = hash(seed);
  const n = 5;
  const start = (h % 360) * (Math.PI / 180);
  const cx = 50, cy = 50, r = 35, gap = 0.06;

  const slices = Array.from({ length: n }, (_, i) => {
    const a0 = start + (i * 2 * Math.PI) / n;
    const a1 = a0 + (2 * Math.PI) / n - gap;
    const p = (a: number) => `${(cx + r * Math.cos(a)).toFixed(2)} ${(cy + r * Math.sin(a)).toFixed(2)}`;
    return {
      d: `M${cx} ${cy} L${p(a0)} A${r} ${r} 0 0 1 ${p(a1)} Z`,
      color: TOPPINGS[(h + i * 3) % TOPPINGS.length],
    };
  });

  return (
    <svg viewBox="0 0 100 100" className={className} role="img" aria-label="Bowl">
      <circle cx="50" cy="52" r="47" fill="#0f2a1f" opacity="0.12" />
      <circle cx="50" cy="50" r="47" fill="#fff" stroke="#0f2a1f" strokeWidth="2.5" />
      <circle cx="50" cy="50" r="40" fill="#f7f4ea" />
      {slices.map((s, i) => (
        <path key={i} d={s.d} fill={s.color} stroke="#f7f4ea" strokeWidth="2" strokeLinejoin="round" />
      ))}
      <circle cx="50" cy="50" r="12" fill="#f7f4ea" />
      <circle cx="50" cy="50" r="6.5" fill="#ffb21c" />
      <circle cx="48" cy="48" r="1.8" fill="#fff" opacity="0.7" />
    </svg>
  );
}
