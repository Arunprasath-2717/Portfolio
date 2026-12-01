import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
gsap.registerPlugin(ScrollTrigger);

export function prefersReducedMotion(){return typeof window!=='undefined'&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;}
let lenis:Lenis|null=null;
export const scrollMotion={velocity:0};
let frame=0;
let cleanup:()=>void=()=>{};
export function initSmoothScroll(){
 if(typeof window==='undefined'||lenis||prefersReducedMotion())return;
 lenis=new Lenis({lerp:.12,smoothWheel:true,syncTouch:false,prevent:node=>!!node.closest('.nav-links[data-open="true"],textarea,select,[data-lenis-prevent]')});
 const tick=(t:number)=>{lenis?.raf(t);frame=requestAnimationFrame(tick);};
 const onScroll=(l:Lenis)=>{scrollMotion.velocity=l.velocity;ScrollTrigger.update();};
 lenis.on('scroll',onScroll);frame=requestAnimationFrame(tick);
 cleanup=()=>{cancelAnimationFrame(frame);lenis?.off('scroll',onScroll);lenis?.destroy();lenis=null;scrollMotion.velocity=0;};
}
export function destroySmoothScroll(){cleanup();cleanup=()=>{};}
export function scrollToTop(){if(lenis)lenis.scrollTo(0,{immediate:true,force:true});else window.scrollTo({top:0,behavior:'instant'});}
export function scrollToTarget(target:string|HTMLElement){
 let el:HTMLElement|null=null;try{el=typeof target==='string'?document.querySelector<HTMLElement>(target):target;}catch{return;}
 if(!el)return;
 const nav=document.querySelector<HTMLElement>('.quiet-nav');
 const offset=el.id==='main'?0:-Math.max(parseFloat(getComputedStyle(el).scrollMarginTop)||0,nav?nav.getBoundingClientRect().bottom+12:16);
 if(lenis)lenis.scrollTo(window.scrollY+el.getBoundingClientRect().top+offset,{duration:.72,easing:t=>1-Math.pow(1-t,4),force:true});
 else el.scrollIntoView({behavior:prefersReducedMotion()?'instant':'smooth',block:'start'});
}
export const stopScroll=()=>lenis?.stop();
export const startScroll=()=>lenis?.start();
export {gsap,ScrollTrigger};
