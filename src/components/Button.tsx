import type { MouseEvent, ReactNode } from 'react';
import { Link } from '../lib/router';

type Icon = '→' | '↗' | '↓' | '←';
type Common = { label: string; icon?: Icon; variant?: 'solid' | 'line'; className?: string };

/**
 * The button family. Every variant shares the same anatomy:
 * a fill that enters from the side the pointer crossed, a label that rolls to
 * an identical copy, an icon that leaves and re-enters, and an ink offset that
 * collapses on press. Focus gets the citation bracket.
 */
function Body({ label, icon, loading }: { label: string; icon?: Icon; loading?: boolean }) {
  return (
    <>
      <span className="btn-fill" aria-hidden="true" />
      <span className="btn-label">
        <span className="btn-roll" data-text={label}>
          {label}
        </span>
      </span>
      {icon && (
        <span className={'btn-icon btn-icon--' + iconName(icon)} aria-hidden="true">
          <i>{icon}</i>
          <i>{icon}</i>
        </span>
      )}
      {loading && <span className="btn-busy" aria-hidden="true" />}
    </>
  );
}

const iconName = (i: Icon) => ({ '→': 'next', '↗': 'out', '↓': 'down', '←': 'back' })[i];

export function ButtonLink({
  to,
  download,
  label,
  icon,
  variant = 'solid',
  className,
  onClick,
  ...rest
}: Common & { to: string; download?: boolean; onClick?: (e: MouseEvent<HTMLAnchorElement>) => void; 'aria-label'?: string }) {
  const cls = ['btn', 'btn--' + variant, className].filter(Boolean).join(' ');
  if (download)
    return (
      <a href={to} download className={cls} {...rest}>
        <Body label={label} icon={icon} />
      </a>
    );
  return (
    <Link to={to} className={cls} onClick={onClick} {...rest}>
      <Body label={label} icon={icon} />
    </Link>
  );
}

export function Button({
  label,
  icon,
  variant = 'line',
  className,
  onClick,
  loading,
  done,
  children,
}: Common & { onClick: () => void; loading?: boolean; done?: boolean; children?: ReactNode }) {
  return (
    <button
      type="button"
      className={['btn', 'btn--' + variant, className].filter(Boolean).join(' ')}
      onClick={onClick}
      aria-busy={loading || undefined}
      data-done={done || undefined}
    >
      <Body label={label} icon={icon} loading={loading} />
      {children}
    </button>
  );
}
