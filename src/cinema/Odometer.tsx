const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0];
const STEP = 100 / DIGITS.length;
const smooth = (x: number) => {
  const t = Math.min(1, Math.max(0, x));
  return t * t * (3 - 2 * t);
};

/** Strip offset (in digits) for column k. `mechanical` makes higher columns carry only at the end of each decade, like a real odometer. */
export function odoOffset(value: number, k: number, mechanical: boolean) {
  const raw = value / 10 ** k;
  if (!mechanical || k === 0) return ((raw % 10) + 10) % 10;
  const base = Math.floor(raw);
  const carry = smooth((raw - base - 0.7) / 0.3);
  return (((base + carry) % 10) + 10) % 10;
}

/** Move an already-rendered odometer without re-rendering React: call it every frame. */
export function paintOdometer(root: HTMLElement | null, value: number, mechanical = true) {
  if (!root) return;
  const strips = root.querySelectorAll<HTMLElement>('.odo-strip');
  const n = strips.length;
  strips.forEach((s, i) => {
    s.style.transform = `translateY(${-odoOffset(value, n - 1 - i, mechanical) * STEP}%)`;
  });
}

/**
 * Rolling-digit counter. `value` can be fractional: each column sits between
 * two digits while the number is moving, like a mechanical odometer.
 * Decorative: pair it with real text for assistive tech.
 */
export function Odometer({
  value,
  digits,
  className,
  mechanical = false,
}: {
  value: number;
  digits: number;
  className?: string;
  mechanical?: boolean;
}) {
  const cols = Array.from({ length: digits }, (_, i) => digits - 1 - i);
  return (
    <span className={['odo', className].filter(Boolean).join(' ')} aria-hidden="true">
      {cols.map((k) => (
        <span className="odo-col" key={k}>
          <span className="odo-strip" style={{ transform: `translateY(${-odoOffset(value, k, mechanical) * STEP}%)` }}>
            {DIGITS.map((d, i) => (
              <b key={i}>{d}</b>
            ))}
          </span>
        </span>
      ))}
    </span>
  );
}

const easeOut = (t: number) => 1 - (1 - Math.min(1, Math.max(0, t))) ** 4;

/**
 * Roll each column to its own digit of `target`, like a slot reel settling:
 * the right-hand columns spin a few extra turns and land last, so no column
 * ever moves faster than the eye can follow. `p` runs 0 to 1.
 */
export function paintRoll(root: HTMLElement | null, target: number, p: number) {
  if (!root) return;
  const strips = root.querySelectorAll<HTMLElement>('.odo-strip');
  const n = strips.length;
  strips.forEach((s, i) => {
    const k = n - 1 - i; // 0 = rightmost
    const digit = Math.floor(target / 10 ** k) % 10;
    const laps = Math.max(0, 2 - k); // rightmost 2 turns, then 1, then 0
    const start = i * 0.08; // left columns start first
    const end = 0.62 + (1 - k / Math.max(1, n - 1)) * 0.38; // rightmost lands at the end
    const local = easeOut((p - start) / Math.max(0.01, end - start));
    const off = (local * (laps * 10 + digit)) % 10;
    s.style.transform = `translateY(${-off * STEP}%)`;
  });
}
