import {RecruiterSummary} from '../components/Recruiter';
import {ROLES,useRole,RoleSwitch} from '../lib/role';
import LiquidMetal from '../components/LiquidMetal';
import {useMeta} from '../lib/meta';
import {Link} from '../lib/router';
import {PROFILE} from '../content';
import HomeEditorial from './HomeEditorial';

export default function HomePreview(){
  const {role}=useRole();
  useMeta('Arun Prasath P | Backend Engineering, MLOps & Applied AI','Portfolio of Arun Prasath P, a CSE student building Python backends and applied AI systems, with a growing focus on MLOps, DevOps and reliable deployment.','/');
  return (
    <main id="main" className="e-home mv-home iris-home chapter-home">
      <div className="elite-hero-stage">
        <section className="mv-hero hero-recut elite-hero" aria-labelledby="home-heading">
          <LiquidMetal/>
          <div className="mv-hero-inner">
            <div className="mv-hero-copy">
              <h1 id="home-heading" className="recut-name"><span className="prism-name">ARUN PRASATH P</span></h1>
              <p className="elite-specialty">Backend engineering <span>/</span> MLOps <span>/</span> Applied AI</p>
              <p className="recut-description">{ROLES[role].line}</p>
              <RoleSwitch/><div className="recut-actions">
                <Link to="/#flagships" className="recut-work">Explore projects <span aria-hidden="true">↗</span></Link>
                <Link to="/#contact" className="recut-contact">Get in touch <span aria-hidden="true">→</span></Link>
              </div>
            </div>
          </div>
          <div className="recut-footer"><span>{PROFILE.base}</span><Link to="/#about" className="recut-scroll" aria-label="Scroll to about"><span aria-hidden="true">↓</span></Link><span>Open to backend, MLOps &amp; AI internships</span></div>
        </section>
      </div>
      <RecruiterSummary/><HomeEditorial/>
    </main>
  );
}
