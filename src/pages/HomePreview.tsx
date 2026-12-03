import {HOME_TITLE,HOME_DESCRIPTION} from '../lib/discoverability';
import HeroEntrance from '../components/HeroEntrance';
import LiquidMetal from '../components/LiquidMetal';
import {useMeta} from '../lib/meta';
import {Link} from '../lib/router';
import {PROFILE} from '../content';
import HomeEditorial from './HomeEditorial';

export default function HomePreview(){
  useMeta(HOME_TITLE,HOME_DESCRIPTION,'/');
  return (
    <main id="main" tabIndex={-1} className="e-home mv-home iris-home chapter-home">
      <div className="elite-hero-stage">
        <section className="mv-hero hero-recut elite-hero" aria-labelledby="home-heading">
          <LiquidMetal/><HeroEntrance/>
          <div className="mv-hero-inner">
            <div className="mv-hero-copy">
              <h1 id="home-heading" className="recut-name"><span className="prism-name">ARUN PRASATH P</span></h1>
              <p className="elite-specialty">Backend engineering <span>/</span> Cloud <span>/</span> MLOps <span>/</span> Applied AI</p>
              <p className="recut-description">Building Python backends and intelligent systems, with a focus on MLOps, DevOps and reliable AI deployment.</p>
              <div className="recut-actions">
                <Link to="/#flagships" className="recut-work">Explore projects <span aria-hidden="true">↗</span></Link>
                <Link to="/#contact" className="recut-contact">Get in touch <span aria-hidden="true">→</span></Link>
              </div>
            </div>
          </div>
          <div className="recut-footer"><span>{PROFILE.base}</span><Link to="/#about" className="recut-scroll" aria-label="Scroll to about"><span aria-hidden="true">↓</span></Link><span>{PROFILE.availability}</span></div>
        </section>
      </div>
      <HomeEditorial/>
    </main>
  );
}
