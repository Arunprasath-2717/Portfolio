import {useEffect,useState} from 'react';
import {useRouter} from '../lib/router';

type Phase='idle'|'enter'|'exit';
let played=false;

export default function CinematicIntro(){
 const {path}=useRouter();
 const [phase,setPhase]=useState<Phase>('idle');
 useEffect(()=>{
  if(path!=='/'||played||window.location.hash||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  try{if(sessionStorage.getItem('arun-cinematic-v2'))return;}catch{}
  let alive=true,closing=false,exitTimer=0,cap=0,minimum=0;
  const start=performance.now();
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const root=document.documentElement;
  root.classList.add('cine-opening');
  setPhase('enter');
  const finish=()=>{if(!alive)return;root.classList.remove('cine-opening');setPhase('idle');};
  const close=()=>{if(!alive||closing)return;closing=true;played=true;try{sessionStorage.setItem('arun-cinematic-v2','1');}catch{};clearTimeout(cap);clearTimeout(minimum);root.classList.remove('cine-opening');setPhase('exit');exitTimer=window.setTimeout(finish,1050);};
  const onKey=(e:KeyboardEvent)=>{if(e.key==='Escape'||e.key==='Tab')close();};
  const onReduce=()=>{if(reduce.matches){closing=true;clearTimeout(cap);clearTimeout(minimum);clearTimeout(exitTimer);finish();}};
  const onSkip=()=>close();
  const onScroll=()=>{if(Math.abs(window.scrollY)>10)close();};
  window.addEventListener('keydown',onKey);window.addEventListener('scroll',onScroll,{passive:true});window.addEventListener('arun-skip-intro',onSkip);reduce.addEventListener('change',onReduce);
  cap=window.setTimeout(close,2600);
  Promise.resolve(document.fonts?.ready).then(()=>{if(alive&&!closing)minimum=window.setTimeout(close,Math.max(0,2050-(performance.now()-start)));}).catch(close);
  return()=>{alive=false;clearTimeout(cap);clearTimeout(minimum);clearTimeout(exitTimer);root.classList.remove('cine-opening');window.removeEventListener('keydown',onKey);window.removeEventListener('scroll',onScroll);window.removeEventListener('arun-skip-intro',onSkip);reduce.removeEventListener('change',onReduce);};
 },[path]);
 if(phase==='idle'||path!=='/')return null;
 return <div className={'cine-intro cine-'+phase}>
  <div className="cine-film-field" aria-hidden="true"><div className="cine-film-horizon"/><div className="cine-film-light"/><div className="cine-film-grain"/></div>
  <div className="cine-film-bar cine-film-bar-top" aria-hidden="true"/>
  <div className="cine-film-bar cine-film-bar-bottom" aria-hidden="true"/>
  <div className="cine-film-top" aria-hidden="true"><span>ARUN / INDEPENDENT PORTFOLIO</span><span>2026</span></div>
  <div className="cine-intro-center" aria-hidden="true">
   <p className="cine-film-prologue">SOFTWARE ENGINEERING &nbsp; / &nbsp; APPLIED AI</p>
   <div className="cine-intro-word"><span>ARUN PRASATH P<span className="cine-film-period">.</span></span></div>
   <div className="cine-intro-rule"><i/></div>
   <p className="cine-intro-sub">From information to understanding.</p>
  </div>
  <div className="cine-film-bottom" aria-hidden="true"><span>01 / INTRODUCTION</span><span className="cine-film-ready">Entering portfolio</span></div>
  <button type="button" className="cine-skip" onClick={()=>window.dispatchEvent(new Event('arun-skip-intro'))}>Skip intro <span aria-hidden="true">↗</span></button>
 </div>;
}
