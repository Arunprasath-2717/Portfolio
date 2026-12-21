import { BRAND } from '../design/theme';

/**
 * The identity mark: an editor's citation bracket ⌜ ⌟ around the initials.
 * The same geometry is used for the favicon (public/favicon.svg).
 */
export function Mark({ className }: { className?: string }) {
  return (
    <svg className={['mark', className].filter(Boolean).join(' ')} viewBox="0 0 40 40" aria-hidden="true" focusable="false">
      <path className="mark-bracket" d="M3 14V3h11M37 26v11H26" fill="none" strokeWidth="3" strokeLinecap="square" />
      <text x="20" y="27.5" textAnchor="middle" className="mark-text">
        {BRAND.initials}
      </text>
    </svg>
  );
}
