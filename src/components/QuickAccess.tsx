import {useEffect,useState} from 'react';
import {PROFILE} from '../content';
export function QuickAccess(){
 const [visible,setVisible]=useState(false);
 useEffect(()=>{let raf=0;const update=()=>{raf=0;setVisible(scrollY>innerHeight*.85);};const scroll=()=>{if(!raf)raf=requestAnimationFrame(update);};update();window.addEventListener('scroll',scroll,{passive:true});return()=>{window.removeEventListener('scroll',scroll);cancelAnimationFrame(raf);};},[]);
 return visible?<nav className="quick-access" aria-label="Quick access"><a href={PROFILE.resume} target="_blank" rel="noopener noreferrer">Résumé ↗</a><a href={PROFILE.github} target="_blank" rel="noopener noreferrer">GitHub ↗</a><a href={'mailto:'+PROFILE.email}>Email ↗</a></nav>:null;
}
