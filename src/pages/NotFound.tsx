import { useMeta } from '../lib/meta';
import { ButtonLink } from '../components/Button';

export default function NotFound() {
  useMeta('Not found | Arun Prasath P', 'This page does not exist.', null);
  return (
    <main id="main" tabIndex={-1} className="lost">
      <h1 className="lost-title">No record at this address</h1>
      <p>The page may have moved, or the link has a typo.</p>
      <ButtonLink to="/" label="Back to the home page" icon="←" />
    </main>
  );
}
