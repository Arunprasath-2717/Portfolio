import ProjectCover from './ProjectCover';

/**
 * A screenshot in the evidence frame: two citation brackets that close in on
 * hover/focus while the image settles. `flip` marks the route-flight source,
 * `flipTarget` the case-study landing spot.
 */
export default function Frame({
  slug,
  alt,
  featured,
  caseStudy,
  flip,
  flipTarget,
  className,
}: {
  slug: string;
  alt: string;
  featured?: boolean;
  caseStudy?: boolean;
  flip?: string;
  flipTarget?: boolean;
  className?: string;
}) {
  return (
    <div className={['frame', className].filter(Boolean).join(' ')} data-flip={flip} data-flip-target={flipTarget ? '' : undefined}>
      <ProjectCover slug={slug} alt={alt} featured={featured} caseStudy={caseStudy} />
      <span className="frame-bracket frame-bracket--a" aria-hidden="true" />
      <span className="frame-bracket frame-bracket--b" aria-hidden="true" />
    </div>
  );
}
