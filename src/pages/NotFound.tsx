import { EvidenceRails } from '../components/EvidenceRails';
import { useMeta } from '../lib/meta';
import { Link } from '../lib/router';

export default function NotFound() {
  useMeta('Not on the board | Arun Prasath P', 'This page does not exist.', null);
  return (
    <main id="main" tabIndex={-1} className="e-404-page e-wrap">
      <EvidenceRails />
      <section className="e-404-file" aria-labelledby="not-found-heading">
        <p className="e-label">404 / Unfiled address</p>
        <h1 id="not-found-heading">Not on the board</h1>
        <p>No strip matches this address. It may have been renamed.</p>
        <Link to="/" className="e-button">Back to the board <span aria-hidden="true">→</span></Link>
      </section>
    </main>
  );
}
