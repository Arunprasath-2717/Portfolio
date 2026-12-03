import LiquidGlassNav from './LiquidGlassNav';
import Journey from './Journey';
import {ScrollFloat} from './ScrollTypography';
import { useEffect, useState, useRef, type FormEvent } from 'react';
import { Link, useRouter } from '../lib/router';
import { LINKS, PROFILE, JOURNAL } from '../content';
import { Arrow } from './Icons';

const NAV = [
 {label:'About',to:'/#about',id:'about'},
 {label:'Work',to:'/#flagships',id:'flagships'},
 {label:'Skills',to:'/#skills',id:'skills'},
 {label:'Archive',to:'/#work',id:'work'},
 {label:'Journey',to:'/#path',id:'path'},
];
function ResumeLinks({onSelect}:{onSelect?:()=>void}){
 return <span className="resume-links" role="group" aria-label="Resume">
  <span className="resume-label">Résumé</span>
  <a href={PROFILE.resume} target="_blank" rel="noopener noreferrer" onClick={onSelect} aria-label="View résumé (PDF)">View ↗</a>
  <a href={PROFILE.resume} download="Arun_Prasath_P_Resume.pdf" onClick={onSelect} aria-label="Download résumé (PDF)">Download ↓</a>
 </span>;
}
export function Nav(){
 const {path}=useRouter();const [open,setOpen]=useState(false);const [active,setActive]=useState('');
 const ref=useRef<HTMLElement>(null);
 useEffect(()=>{setOpen(false);},[path]);
 useEffect(()=>{
  if(path!=='/')return;
  let frame=0,positions:{id:string;y:number}[]=[],current='';
  const update=()=>{frame=0;const nav=ref.current;const scrolled=scrollY>innerHeight*.72?'true':'false';if(nav&&nav.dataset.scrolled!==scrolled)nav.dataset.scrolled=scrolled;const top=scrollY+innerHeight*.38;let next='';for(const item of positions)if(item.y<=top)next=item.id;
   if(next!==current){current=next;setActive(next);}
  };
  const measure=()=>{positions=NAV.flatMap(item=>{const el=document.getElementById(item.id);return el?[{id:item.id,y:scrollY+el.getBoundingClientRect().top}]:[];});update();};
  const schedule=()=>{if(!frame)frame=requestAnimationFrame(update);};
  measure();const ro=new ResizeObserver(measure);const main=document.getElementById('main');const footer=document.querySelector('.studio-footer');if(main)ro.observe(main);if(footer)ro.observe(footer);
  window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',measure);
  return()=>{cancelAnimationFrame(frame);ro.disconnect();window.removeEventListener('scroll',schedule);window.removeEventListener('resize',measure);};
 },[path]);
 useEffect(()=>{
  const links=ref.current?.querySelector<HTMLElement>('.quiet-links');if(!links)return;
  let frame=0;
  const measure=()=>{frame=0;const selected=links.querySelector<HTMLElement>('.quiet-link[aria-current="location"]');
   if(!selected||!links.clientWidth){links.style.setProperty('--selector-opacity','0');return;}
   links.style.setProperty('--selector-x',selected.offsetLeft+'px');links.style.setProperty('--selector-y',selected.offsetTop+'px');links.style.setProperty('--selector-w',selected.offsetWidth+'px');links.style.setProperty('--selector-h',selected.offsetHeight+'px');links.style.setProperty('--selector-opacity','1');
  };
  const schedule=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(measure);};
  measure();const ro=new ResizeObserver(schedule);ro.observe(links);links.querySelectorAll('.quiet-link').forEach(el=>ro.observe(el));window.addEventListener('resize',schedule);
  return()=>{cancelAnimationFrame(frame);ro.disconnect();window.removeEventListener('resize',schedule);};
 },[active,path,open]);
 useEffect(()=>{if(!open)return;const close=(e:KeyboardEvent)=>{if(e.key==='Escape'){setOpen(false);ref.current?.querySelector<HTMLButtonElement>('.quiet-toggle')?.focus();}};const outside=(e:PointerEvent)=>{if(!ref.current?.contains(e.target as Node))setOpen(false);};window.addEventListener('keydown',close);document.addEventListener('pointerdown',outside);return()=>{window.removeEventListener('keydown',close);document.removeEventListener('pointerdown',outside);};},[open]);
 return <header className="nav quiet-nav" ref={ref}>
  <LiquidGlassNav host={ref}/>
  <Link to="/" className="quiet-brand" aria-label="Arun Prasath P, home" onClick={()=>setOpen(false)}><span className="quiet-brand-word">AP<span className="quiet-brand-dot">.</span></span></Link>
  <nav className="quiet-links" id="quiet-links" aria-label="Primary navigation" data-open={open} data-lenis-prevent>
   <span className="quiet-selector" aria-hidden="true"/>
   {NAV.map(item=><Link key={item.id} to={item.to} className="quiet-link" aria-current={path==='/'&&active===item.id?'location':undefined} onClick={()=>setOpen(false)}>{item.label}</Link>)}
   <a className="quiet-resume" href={PROFILE.resume} target="_blank" rel="noopener noreferrer" onClick={()=>setOpen(false)}>Resume <span aria-hidden="true">↗</span></a>
  </nav>
  <Link to="/#contact" className="quiet-contact" onClick={()=>setOpen(false)}>Contact <Arrow dir="out"/></Link>
  <button type="button" className="quiet-toggle" aria-expanded={open} aria-controls="quiet-links" aria-label={open?'Close navigation':'Open navigation'} onClick={()=>setOpen(v=>!v)}><span/><span/></button>
 </header>;
}

type Status = 'idle' | 'opened' | 'copied' | 'error';

// No backend: the form composes a pre-filled email and hands it to the visitor's mail app.
export function ContactStrip() {
  const [status, setStatus] = useState<Status>('idle');
  const [msg, setMsg] = useState('');

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const name = data.name?.trim() ?? '';
    const message = data.message?.trim() ?? '';
    if (!name || message.length < 10) {
      setStatus('error');
      setMsg('Add your name and a message of at least 10 characters.');
      return;
    }
    const subject = data.subject?.trim() || `Hello from ${name}`;
    const body = `${message}\n\n- ${name}`;
    window.location.href = `mailto:${PROFILE.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setStatus('opened');
    setMsg(`Your mail app should open with the message ready. If nothing happened, email ${PROFILE.email}.`);
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setStatus('copied');
      setMsg('Email address copied.');
    } catch {
      setStatus('error');
      setMsg(`Copy failed. The address is ${PROFILE.email}.`);
    }
  }

  return (
    <form className="strip strip--form" onSubmit={submit} noValidate>

      <div className="strip-body form-grid">
        <label className="field">
          <span className="field-k">Your name</span>
          <input name="name" autoComplete="name" required maxLength={80} enterKeyHint="next" />
        </label>
        <label className="field">
          <span className="field-k">Subject</span>
          <input name="subject" maxLength={120} placeholder="Internship opportunity" enterKeyHint="next" />
        </label>
        <label className="field field--wide">
          <span className="field-k">Message</span>
          <textarea name="message" rows={4} required maxLength={3000} placeholder="Role, team, or what you'd like to build" />
        </label>
        <div className="form-foot">
          <p className="form-status" role="status" aria-live="polite" data-state={status}>{msg}</p>
          <div className="form-acts">
            <button className="btn btn--ghost" type="button" onClick={copy}>Copy email</button>
            <button className="btn btn--ink" type="submit">Open in mail app <Arrow /></button>
          </div>
        </div>
      </div>
    </form>
  );
}

export function Footer({year}:{year:number}){
 const {path}=useRouter(),home=path==='/';
 return <footer className="journal-footer studio-footer" aria-label="Experience and contact">
 {home&&<Journey/>}
 <section id="contact" className="studio-contact" aria-labelledby="contact-h"><div className="studio-section"><div className="studio-section-top"><span>{home?'07 — Contact':'Contact'}</span><span>{PROFILE.base}</span></div><div className="studio-contact-layout"><div><span className="contact-availability"><i aria-hidden="true"/> Open to internships</span><ScrollFloat id="contact-h">Let's build something that matters.</ScrollFloat><p>{JOURNAL.contactIntro}</p><a className="studio-email" href={'mailto:'+PROFILE.email}>{PROFILE.email} ↗</a><div className="studio-actions">{LINKS.filter(l=>l.label!=='Email').map(l=><Link key={l.label} to={l.href}>{l.label} ↗</Link>)}</div></div><div className="journal-compose studio-compose"><h3>Send a message.</h3><p>Opens your email app with the details ready.</p><ContactStrip/></div></div><div className="journal-bottom"><span>© {year} {PROFILE.name}</span><span>{PROFILE.base}</span><ResumeLinks/><Link to="/">Back to top ↑</Link></div></div></section>
 </footer>;
}
