import {useEffect,useRef,type RefObject} from 'react';

const FILTER_ID='nav-fluid-refraction';
// Reverse ray mapping of a thick cylindrical liquid lens with spherical ends.
// Water-like IOR, central convergence and a curved return meniscus at the rim.
function makeMap(w:number,h:number){
 const canvas=document.createElement('canvas');
 canvas.width=Math.ceil(w);canvas.height=Math.ceil(h);
 const ctx=canvas.getContext('2d');if(!ctx)return null;
 const data=ctx.createImageData(canvas.width,canvas.height),radius=h*.5,half=Math.max(0,w*.5-radius),ior=1.333,scale=44;
 for(let y=0;y<canvas.height;y++)for(let x=0;x<canvas.width;x++){
  const px=x+.5-w*.5,py=y+.5-h*.5;
  const qx=px-Math.max(-half,Math.min(half,px));
  const r=Math.hypot(qx,py)/radius;
  let dx=0,dy=0;
  if(r>0&&r<1){
   const theta=Math.asin(Math.min(.995,r));
   const refracted=Math.asin(Math.sin(theta)/ior);
   const bend=Math.tan(theta-refracted);
   // Positive center power magnifies; the returning curved rim reverses power.
   const meniscus=1-2.8*Math.pow(r,4);
   const t=Math.min(1,Math.max(0,(1-r)/.17));
   const edge=t*t*(3-2*t);
   const shift=-Math.min(radius*.48,radius*.88*bend)*meniscus*edge;
   dx=qx/(r*radius)*shift;dy=py/(r*radius)*shift;
  }
  const i=(y*canvas.width+x)*4;
  data.data[i]=Math.round(255*Math.max(0,Math.min(1,.5+dx/scale)));
  data.data[i+1]=Math.round(255*Math.max(0,Math.min(1,.5+dy/scale)));
  data.data[i+2]=128;data.data[i+3]=255;
 }
 ctx.putImageData(data,0,0);
 return canvas.toDataURL('image/png');
}

export default function NavRefraction({host}:{host:RefObject<HTMLElement|null>}){
 const filter=useRef<SVGFilterElement>(null),image=useRef<SVGFEImageElement>(null);
 useEffect(()=>{
  const el=host.current,f=filter.current,img=image.current;if(!el||!f||!img)return;
  // The arbitrary DOM backdrop is available through the compositor, not
  // through a WebGL texture. Non-supporting engines keep a neutral glass fill.
  const chromium=/Chrome|Chromium|Edg\//.test(navigator.userAgent)&&!/CriOS|FxiOS/.test(navigator.userAgent);
  if(!chromium||!CSS.supports('backdrop-filter','url(#'+FILTER_ID+')'))return;
  let prev='',raf=0,alive=true;
  const update=()=>{
   raf=0;if(!alive)return;
   const w=el.clientWidth,h=el.clientHeight,key=w+'x'+h;
   if(!w||!h||prev===key)return;prev=key;
   const map=makeMap(w,h);if(!map)return;
   for(const node of [f,img]){node.setAttribute('width',String(w));node.setAttribute('height',String(h));}
   img.setAttribute('href',map);
   el.style.setProperty('--nav-lens','url(#'+FILTER_ID+')');
   el.dataset.refraction='true';
  };
  const ro=new ResizeObserver(()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(update);});
  ro.observe(el);update();
  return()=>{alive=false;cancelAnimationFrame(raf);ro.disconnect();el.style.removeProperty('--nav-lens');delete el.dataset.refraction;};
 },[host]);
 return <svg aria-hidden="true" className="nav-refraction-defs" width="0" height="0"><defs><filter ref={filter} id={FILTER_ID} x="0" y="0" width="1" height="1" filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" colorInterpolationFilters="sRGB"><feImage ref={image} x="0" y="0" width="1" height="1" preserveAspectRatio="none" result="lensMap"/><feDisplacementMap in="SourceGraphic" in2="lensMap" scale="44" xChannelSelector="R" yChannelSelector="G"/></filter></defs></svg>;
}
