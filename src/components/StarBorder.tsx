import {useEffect,useRef} from 'react';
// StarBorder-inspired perimeter trail. A single normalized SVG path replaces the
// supplied canvas renderer to avoid a render loop for every card.
export default function StarBorder(){
 const ref=useRef<SVGSVGElement>(null);
 useEffect(()=>{
  const svg=ref.current,root=svg?.parentElement;if(!svg||!root)return;
  const rect=svg.querySelector('rect');if(!rect)return;
  const resize=()=>{const w=root.clientWidth,h=root.clientHeight;svg.setAttribute('viewBox','0 0 '+w+' '+h);rect.setAttribute('width',String(Math.max(0,w-1)));rect.setAttribute('height',String(Math.max(0,h-1)));rect.setAttribute('rx',String(Math.max(0,parseFloat(getComputedStyle(root).borderTopLeftRadius)||0)));};
  const ro=new ResizeObserver(resize);ro.observe(root);resize();
  return()=>ro.disconnect();
 },[]);
 return <svg ref={ref} className="star-border-track" aria-hidden="true"><rect x=".5" y=".5" pathLength="100" fill="none" stroke="currentColor" strokeWidth="1.4" strokeDasharray="18 82" vectorEffect="non-scaling-stroke"/></svg>;
}

