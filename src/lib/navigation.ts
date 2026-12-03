/** Native scrolling: no perpetual scroll RAF or synthetic wheel interception. */
export function prefersReducedMotion(){return typeof window!=='undefined'&&matchMedia('(prefers-reduced-motion: reduce)').matches;}
export function scrollToTop(){window.scrollTo({top:0,left:0,behavior:'instant'});}
export function scrollToTarget(target:string|HTMLElement){
 let el:HTMLElement|null=null;try{el=typeof target==='string'?(target.startsWith('#')?document.getElementById(decodeURIComponent(target.slice(1))):document.querySelector<HTMLElement>(target)):target;}catch{return;}if(!el)return;
 const nav=document.querySelector<HTMLElement>('.quiet-nav');
 const gap=el.id==='main'?0:Math.max(parseFloat(getComputedStyle(el).scrollMarginTop)||0,nav?nav.getBoundingClientRect().bottom+12:16);
 window.scrollTo({top:Math.max(0,window.scrollY+el.getBoundingClientRect().top-gap),behavior:prefersReducedMotion()?'instant':'smooth'});
}
export const stopScroll=()=>document.documentElement.classList.add('navigation-locked');
export const startScroll=()=>document.documentElement.classList.remove('navigation-locked');
