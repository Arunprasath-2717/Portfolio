// A two-plane canvas storm, driven by elapsed time rather than frame count.
// Keeps the original CSS leaves as a fallback until textures are decoded.
const urls=['/sakura-petal.svg?v=dark-cherry-4','/sakura-petal-2.svg?v=dark-cherry-4','/sakura-petal-3.svg?v=dark-cherry-4'];
let textures:Promise<HTMLCanvasElement[]>|undefined;
function loadTextures(){
 return textures??=Promise.all(urls.map(src=>new Promise<HTMLCanvasElement>((resolve,reject)=>{
  const image=new Image();image.onload=()=>{const sprite=document.createElement('canvas');sprite.width=sprite.height=128;const ctx=sprite.getContext('2d');if(!ctx){reject(new Error('Canvas unavailable'));return;}ctx.drawImage(image,0,0,128,128);resolve(sprite);};image.onerror=reject;image.src=src;
 }))).catch(e=>{textures=undefined;throw e;});
}
export function preloadPetalTextures(){return loadTextures().then(()=>true,()=>false);}
type Leaf={x:number;y:number;size:number;speed:number;wind:number;spin:number;angle:number;phase:number;opacity:number;variant:number;near:boolean};
function random(seed:number){return ()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296;};}
export function startPetalStorm(host:HTMLElement,onReady?:()=>void){
 const media=matchMedia('(prefers-reduced-motion: reduce)');
 let disposed=false,raf=0,active=false,notified=false;
 const notify=()=>{if(!disposed&&!notified){notified=true;onReady?.();}};
 const planes:Array<{layer:HTMLElement;canvas:HTMLCanvasElement;ctx:CanvasRenderingContext2D;leaves:Leaf[]}>= [];
 let width=0,height=0,dpr=1,last=0,elapsed=0,frames=0;
 const stop=()=>{
  cancelAnimationFrame(raf);raf=0;active=false;
  for(const p of planes)p.canvas.remove();
  planes.length=0;host.classList.remove('storm-rendering');delete host.dataset.stormFrames;
 };
 const resize=()=>{
  width=host.clientWidth;height=host.clientHeight;
  dpr=Math.min(window.devicePixelRatio||1,width<=600?1.2:1.5,Math.sqrt(1400000/Math.max(1,width*height)));
  for(const p of planes){
   p.canvas.width=Math.max(1,Math.round(width*dpr));p.canvas.height=Math.max(1,Math.round(height*dpr));
   p.ctx.setTransform(dpr,0,0,dpr,0,0);
  }
 };
 const start=async()=>{
  if(disposed||active)return;if(media.matches){notify();return;}
  let images:HTMLCanvasElement[];
  try{images=await loadTextures();}catch{notify();return;}
  if(disposed||media.matches||active)return;
  const mobile=host.clientWidth<=600;
  const seed=random(711);
  for(const front of [false,true]){
   const layer=host.querySelector<HTMLElement>(front?'.opening-petals-front':'.opening-petals-back');
   if(!layer){stop();notify();return;}
   const canvas=document.createElement('canvas');canvas.className='storm-canvas';canvas.setAttribute('aria-hidden','true');
   const ctx=canvas.getContext('2d',{alpha:true});if(!ctx){stop();notify();return;}
   const leaves:Leaf[]=[];
   const count=front?(mobile?22:45):(mobile?38:75);
   for(let i=0;i<count;i++){
    const near=front&&i%3!==0;
    leaves.push({x:front&&i<6?.16+i*.12:seed()*1.28-.14,y:front&&i<6?-.25+i*.12:seed()*1.28-.14,size:near?28+seed()*32:front?17+seed()*16:7+seed()*19,speed:(near?.29:.13)+seed()*.19,wind:.065+seed()*.11,spin:(seed()>.5?1:-1)*(.7+seed()*2.2),angle:seed()*Math.PI*2,phase:seed()*Math.PI*2,opacity:near?.91:front?.76+seed()*.2:.32+seed()*.46,variant:i%3,near});
   }
   layer.append(canvas);planes.push({layer,canvas,ctx,leaves});
  }
  resize();active=true;host.dataset.stormCount=String(planes.reduce((n,p)=>n+p.leaves.length,0));last=0;elapsed=0;frames=0;
  const tick=(now:number)=>{
   if(disposed||!active)return;
   if(!last)last=now;
   const dt=Math.min((now-last)/1000,.05);last=now;elapsed+=dt;
   
   // Wind accelerates in waves; tumbling uses a continuous phase.
   const gust=.6+.32*Math.sin(elapsed*2.1)+.16*Math.sin(elapsed*4.7);
   for(const p of planes){
    const ctx=p.ctx;ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,width,height);
    for(const l of p.leaves){
     l.y+=l.speed*dt;l.x+=l.wind*gust*dt;l.angle+=l.spin*dt;
     if(l.y>1.16){l.y=-.16;l.x=seed()*1.18-.14;}
     if(l.x>1.16)l.x=-.16;
     const turn=Math.cos(elapsed*(l.near?3.3:2.2)+l.phase);
     const x=l.x*width+Math.sin(elapsed*1.7+l.phase)*(l.near?24:11);
     const y=l.y*height;
     const size=l.size*(width<=600?.82:1)*(l.near?1.08:1);
     const angle=l.angle+Math.sin(elapsed*1.9+l.phase)*.18,cos=Math.cos(angle),sin=Math.sin(angle),flip=Math.max(.12,Math.abs(turn))*(turn<0?-1:1);
     ctx.setTransform(dpr*cos*flip,dpr*sin*flip,-dpr*sin,dpr*cos,x*dpr,y*dpr);
     ctx.globalAlpha=l.opacity*(.78+.22*Math.abs(turn));
     ctx.drawImage(images[l.variant],-size/2,-size/2,size,size);
    }
   }
   frames++;if(frames===1){host.classList.add('storm-rendering');host.dataset.stormFrames='1';notify();}else if(frames%12===0)host.dataset.stormFrames=String(frames);
   raf=requestAnimationFrame(tick);
  };
  raf=requestAnimationFrame(tick);
 };
 const ro=new ResizeObserver(()=>{if(active)resize();});ro.observe(host);
 const change=()=>{if(media.matches){stop();notify();}else void start();};
 media.addEventListener('change',change);void start();
 return ()=>{disposed=true;ro.disconnect();media.removeEventListener('change',change);stop();};
}

