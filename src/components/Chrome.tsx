import {ClaimChip} from './ClaimChip';
import {ScrollFloat} from './ScrollTypography';
import { useEffect, useState, useRef, type FormEvent } from 'react';
import { Link, useRouter } from '../lib/router';
import { LINKS, PROFILE, RAIL, JOURNAL } from '../content';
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
  let frame=0;const update=()=>{frame=0;const r=document.querySelector('.journal-lab')?.getBoundingClientRect();const n=ref.current?.getBoundingClientRect();if(ref.current)ref.current.dataset.notebook=String(!!(r&&n&&r.top<n.bottom&&r.bottom>n.top));if(path!=='/')return;
   let next='';for(const item of NAV){const el=document.getElementById(item.id);if(el&&el.getBoundingClientRect().top<=innerHeight*.38)next=item.id;}
   setActive(next);
  };
  const schedule=()=>{if(!frame)frame=requestAnimationFrame(update);};
  update();window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule);
  return()=>{cancelAnimationFrame(frame);window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule);};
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
  <Link to="/" className="quiet-brand" aria-label="Arun Prasath P, home" onClick={()=>setOpen(false)}>AP<span>.</span></Link>
  <nav className="quiet-links" id="quiet-links" aria-label="Primary navigation" data-open={open} data-lenis-prevent>
   <span className="quiet-selector" aria-hidden="true"/>
   {NAV.map(item=><Link key={item.id} to={item.to} className="quiet-link" aria-current={path==='/'&&active===item.id?'location':undefined} onClick={()=>setOpen(false)}>{item.label}</Link>)}
   <a className="quiet-link" href="/ops">Ops</a><a className="quiet-link" href="/notes">Notes</a><ResumeLinks onSelect={()=>setOpen(false)}/>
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
 const education=RAIL.filter(x=>x.kind==='edu'),experience=RAIL.filter(x=>x.kind==='work'),events=RAIL.filter(x=>x.kind==='event');
 return <footer className="journal-footer studio-footer" aria-label="Experience and contact">
 {home&&<section className="studio-section studio-journey" id="path" aria-labelledby="path-heading"><div className="studio-section-top"><span>05 — Journey</span><span>2024 — Present</span></div><div className="studio-heading-row"><ScrollFloat id="path-heading">Learning by building.</ScrollFloat><p>Education, internships and technical events.</p></div><div className="studio-journey-grid"><div className="studio-education" data-slide="left"><span className="studio-meta">Education</span>{education.map(x=><article key={x.what}><h3>{x.what}</h3><p>{x.where}</p><strong><ClaimChip id="cgpa"/> <small>CGPA</small></strong><p>2024 — 2028</p></article>)}</div><div className="studio-experience"><span className="studio-meta">Internships</span>{experience.map(x=><article key={x.what}><span>{x.when}</span><div><h3>{x.what}</h3><p>{x.where}</p><p>{x.detail}</p></div></article>)}</div></div><div className="studio-events"><h3>Beyond coursework</h3><div>{events.map(x=><article key={x.what}><span className="studio-meta">{x.when}</span><h4>{x.what.startsWith('2nd place')?<><ClaimChip id="code-rush"/> — Code Rush</>:x.what}</h4><p>{x.where} — {x.detail}</p></article>)}</div></div></section>}
 <section id="contact" className="studio-contact" aria-labelledby="contact-h"><div className="studio-section"><div className="studio-section-top"><span>{home?'06 — Contact':'Contact'}</span><span>{PROFILE.base}</span></div><div className="studio-contact-layout"><div><ScrollFloat id="contact-h">Let's get to work.</ScrollFloat><p>{JOURNAL.contactIntro}</p><a className="studio-email" href={'mailto:'+PROFILE.email}>{PROFILE.email} ↗</a><div className="studio-actions">{LINKS.filter(l=>l.label!=='Email').map(l=><Link key={l.label} to={l.href}>{l.label} ↗</Link>)}</div></div><div className="journal-compose studio-compose"><h3>Send a message.</h3><p>Opens your email app with the details ready.</p><ContactStrip/></div></div><div className="journal-bottom"><span>© {year} {PROFILE.name}</span><span>{PROFILE.base}</span><ResumeLinks/><Link to="/">Back to top ↑</Link></div></div></section>
 </footer>;
}
