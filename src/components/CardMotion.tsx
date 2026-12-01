import {useEffect} from 'react';
import {useRouter} from '../lib/router';
import './CardMotion.css';
export default function CardMotion(){
 const {path}=useRouter();
 useEffect(()=>{
  const media=matchMedia('(prefers-reduced-motion: no-preference) and (min-width: 901px) and (pointer: fine)');if(!media.matches)return;
  const animations=new Set<Animation>();
  const io=new IntersectionObserver(entries=>{for(const e of entries){if(!e.isIntersecting)continue;io.unobserve(e.target);const el=e.target as HTMLElement;const a=el.animate([{transform:'translate3d(0,10px,0)',opacity:.92},{transform:'translate3d(0,0,0)',opacity:1}],{duration:340,easing:'cubic-bezier(.2,.7,.2,1)'});animations.add(a);a.finished.then(()=>animations.delete(a),()=>animations.delete(a));}}, {threshold:.08});
  document.querySelectorAll('[data-slide]').forEach(el=>io.observe(el));
  const stop=()=>{io.disconnect();animations.forEach(a=>a.cancel());animations.clear();};
  const change=()=>{if(!media.matches)stop();};media.addEventListener('change',change);
  return()=>{stop();media.removeEventListener('change',change);};
 },[path]);
 return null;
}
