import { PROFILE } from '../content';

export function EvidenceRails() {
  return (
    <div className="e-margin-rails" aria-hidden="true">
      <div className="e-margin-rail e-margin-rail--left">
        <span>{PROFILE.base}</span><i /><span>Backend + applied AI</span>
      </div>
      <div className="e-margin-rail e-margin-rail--right">
        <span>Input</span><i /><span>Process</span><i /><span>Decision</span>
      </div>
    </div>
  );
}
