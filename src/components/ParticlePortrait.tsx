import {useEffect,useRef,useState} from 'react';

const vertex=`
attribute vec2 aHome;
attribute vec3 aColor;
attribute float aSeed;
uniform vec2 uPointer;
uniform vec2 uExtent;
uniform float uAmount,uTime,uSize;
varying vec3 vColor;
void main(){
 // Signed rotation in y-up coordinates: inner clockwise, outer counterclockwise.
 vec2 delta=aHome-uPointer;
 float dist=length(delta);
 float radius=.35;
 float field=1.-smoothstep(.15,radius,dist);
 float inner=1.-smoothstep(.105,.145,dist);
 float signedSpeed=mix(1.5,-2.4,inner);
 float phase=atan(delta.y,delta.x);
 // Two curved arms, with a small radial seam between the opposing streams.
 float spin=uTime*signedSpeed+mix(.9,-1.2,inner)*dist/radius;
 float bend=.22*sin(2.*phase+spin)+.10*(aSeed-.5);
 float angle=phase+spin+bend;
 float scatter=dist+(.022+.036*aSeed)*field*smoothstep(.008,.12,dist);
 float ribbon=.012*sin(2.*angle+dist*14.)+.009*(aSeed-.5);
 vec2 orbit=vec2(cos(angle),sin(angle))*(scatter+ribbon);
 float blend=field*uAmount*.86;
 float depth=sin(2.*angle+dist*9.)*.035*blend;
 float perspective=1./(1.-depth);
 vec2 pos=aHome+blend*(orbit-delta);
 // Keep a small dispersed core, preventing an empty circular cutout.
 pos+=blend*.009*vec2(cos(aSeed*91.+uTime*2.),sin(aSeed*91.+uTime*2.));
 pos=uPointer+(pos-uPointer)*perspective;
 gl_Position=vec4(pos*uExtent,0.,1.);
 gl_PointSize=clamp(uSize*perspective*(.80+.38*aSeed),1.,8.);
 vColor=aColor;
}`;
const fragment=`
precision mediump float;
varying vec3 vColor;
void main(){float alpha=1.-smoothstep(.34,.5,length(gl_PointCoord-.5));if(alpha<.02)discard;gl_FragColor=vec4(vColor,alpha);}
`;

export default function ParticlePortrait(){
 const stage=useRef<HTMLButtonElement>(null),photo=useRef<HTMLImageElement>(null),surface=useRef<HTMLCanvasElement>(null);
 const [ready,setReady]=useState(false);
 useEffect(()=>{
  const host=stage.current,img=photo.current,canvas=surface.current;if(!host||!img||!canvas)return;
  const motion=matchMedia('(prefers-reduced-motion: reduce)'),touch=matchMedia('(pointer: coarse)');
  let disposed=false,initialized=false,release=()=>{},near=false;
  const allowed=()=>!document.hidden&&!document.documentElement.classList.contains('portfolio-boot')&&!document.documentElement.classList.contains('sakura-project-active');
  const decode=()=>img.decode().then(()=>true,()=>false);
  const init=async()=>{
   if(disposed||initialized||motion.matches||touch.matches||!allowed())return;
   initialized=true;
   if(!await decode()||disposed||!allowed()||motion.matches||touch.matches){initialized=false;return;}
   const gl=canvas.getContext('webgl',{alpha:true,antialias:false,premultipliedAlpha:false,powerPreference:'low-power'});if(!gl){initialized=false;return;}
   const shader=(kind:number,src:string)=>{const sh=gl.createShader(kind);if(!sh)return null;gl.shaderSource(sh,src);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS)){gl.deleteShader(sh);return null;}return sh;};
   const vs=shader(gl.VERTEX_SHADER,vertex),fs=shader(gl.FRAGMENT_SHADER,fragment);
   if(!vs||!fs){if(vs)gl.deleteShader(vs);if(fs)gl.deleteShader(fs);return;}
   const program=gl.createProgram();if(!program)return;gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);gl.deleteShader(vs);gl.deleteShader(fs);
   if(!gl.getProgramParameter(program,gl.LINK_STATUS)){gl.deleteProgram(program);return;}
   const cols=144,ratio=img.naturalHeight/img.naturalWidth,rows=Math.round(cols*ratio);
   const sample=document.createElement('canvas');sample.width=cols;sample.height=rows;const ctx=sample.getContext('2d',{willReadFrequently:true});if(!ctx){gl.deleteProgram(program);return;}
   ctx.drawImage(img,0,0,cols,rows);const pixels=ctx.getImageData(0,0,cols,rows).data,points:number[]=[];
   for(let i=0;i<cols*rows;i++){
    const k=i*4;if(pixels[k+3]<105)continue;
    const seed=((Math.sin(i*127.1+3.7)*43758.5453)%1+1)%1;
    points.push((i%cols+.5+Math.sin(i*41.7)*.24)/cols-.5,ratio*(.5-(Math.floor(i/cols)+.5+Math.cos(i*97.3)*.24)/rows),pixels[k]/255,pixels[k+1]/255,pixels[k+2]/255,seed);
   }
   const count=points.length/6,buffer=gl.createBuffer();if(!buffer){gl.deleteProgram(program);return;}
   gl.useProgram(program);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(points),gl.STATIC_DRAW);
   for(const [name,size,offset] of [['aHome',2,0],['aColor',3,8],['aSeed',1,20]] as const){const loc=gl.getAttribLocation(program,name);if(loc>=0){gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,size,gl.FLOAT,false,24,offset);}}
   const u=(n:string)=>gl.getUniformLocation(program,n);
   const pointerU=u('uPointer'),extentU=u('uExtent'),amountU=u('uAmount'),timeU=u('uTime'),sizeU=u('uSize');
   gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.clearColor(0,0,0,0);
   let raf=0,last=0,elapsed=0,amount=0,mix=0,x=0,y=0,px=0,py=0,active=false,pinned=false,visible=true,lost=false,frames=0;
   const draw=()=>{gl.clear(gl.COLOR_BUFFER_BIT);gl.uniform2f(pointerU,x,y);gl.uniform1f(amountU,amount);gl.uniform1f(timeU,elapsed);gl.drawArrays(gl.POINTS,0,count);};
   const resize=()=>{const r=canvas.getBoundingClientRect(),b=host.getBoundingClientRect();if(!r.width||!r.height||!b.width)return;const dpr=Math.min(devicePixelRatio||1,1.5,Math.sqrt(800000/(r.width*r.height)));canvas.width=Math.round(r.width*dpr);canvas.height=Math.round(r.height*dpr);gl.viewport(0,0,canvas.width,canvas.height);gl.uniform2f(extentU,2*b.width/r.width,2*b.height/(r.height*ratio));gl.uniform1f(sizeU,b.width/cols*dpr*1.35);draw();};
   const reset=()=>{cancelAnimationFrame(raf);raf=0;last=0;amount=mix=0;active=pinned=false;img.style.opacity='1';canvas.style.opacity='0';host.dataset.state='idle';host.setAttribute('aria-pressed','false');};
   const tick=(now:number)=>{raf=0;if(disposed||lost||!visible||!allowed()||motion.matches){reset();return;}const dt=Math.min(last?(now-last)/1000:1/60,.05);last=now;elapsed+=dt;const engaged=active||pinned;
    amount+=(Number(engaged)-amount)*(1-Math.exp(-dt*(engaged?7.5:8.5)));x+=(px-x)*(1-Math.exp(-dt*19));y+=(py-y)*(1-Math.exp(-dt*19));
    mix+=(Number(engaged||amount>.045)-mix)*(1-Math.exp(-dt*12));img.style.opacity=String(1-mix);canvas.style.opacity=String(mix);draw();
    if(++frames%6===0){host.dataset.renderFrames=String(frames);host.dataset.displacement=amount.toFixed(3);}
    if(!engaged&&mix<.012&&amount<.012){reset();return;}raf=requestAnimationFrame(tick);
   };
   const wake=()=>{if(!raf&&visible&&!lost&&allowed()&&!motion.matches){last=0;raf=requestAnimationFrame(tick);}};
   const update=(e:PointerEvent)=>{if(e.pointerType==='touch'||!allowed())return;const r=host.getBoundingClientRect();px=(e.clientX-r.left)/r.width-.5;py=(.5-(e.clientY-r.top)/r.height)*ratio;if(!active&&!pinned){x=px;y=py;if(amount<.015)elapsed=0;}active=true;host.dataset.state='scatter';wake();};
   const leave=()=>{active=pinned=false;host.setAttribute('aria-pressed','false');host.dataset.state='return';wake();};
   const toggle=(event:MouseEvent)=>{if(event.detail!==0)return;if(pinned){pinned=false;active=false;host.dataset.state='return';}else{pinned=true;px=x=0;py=y=-ratio*.10;host.dataset.state='scatter';}host.setAttribute('aria-pressed',String(pinned));wake();};
   const blur=()=>{if(pinned){pinned=false;host.setAttribute('aria-pressed','false');}leave();};
   const ro=new ResizeObserver(resize);ro.observe(host);
   const io=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(!visible)reset();});io.observe(host);
   const pause=()=>{if(!allowed())reset();};
   const onScroll=()=>{if(active||pinned||raf)reset();};window.addEventListener('scroll',onScroll,{passive:true});const gate=new MutationObserver(pause);gate.observe(document.documentElement,{attributes:true,attributeFilter:['class']});document.addEventListener('visibilitychange',pause);
   const onLost=(e:Event)=>{e.preventDefault();lost=true;reset();setReady(false);};canvas.addEventListener('webglcontextlost',onLost);
   host.addEventListener('pointermove',update,{passive:true});host.addEventListener('pointerleave',leave);host.addEventListener('click',toggle);host.addEventListener('blur',blur);
   resize();canvas.style.opacity='0';host.dataset.points=String(count);host.dataset.warmed='true';host.dataset.effect='counter-rotating-vortex';host.dataset.state='idle';setReady(true);
   release=()=>{window.removeEventListener('scroll',onScroll);reset();ro.disconnect();io.disconnect();gate.disconnect();document.removeEventListener('visibilitychange',pause);host.removeEventListener('pointermove',update);host.removeEventListener('pointerleave',leave);host.removeEventListener('click',toggle);host.removeEventListener('blur',blur);canvas.removeEventListener('webglcontextlost',onLost);gl.deleteBuffer(buffer);gl.deleteProgram(program);delete host.dataset.warmed;};
  };
  const prepare=()=>{if(near&&allowed()&&!motion.matches&&!touch.matches)void init();};
  const observer=new IntersectionObserver(([entry])=>{near=entry.isIntersecting;prepare();},{rootMargin:'180px'});observer.observe(host);
  const gate=new MutationObserver(prepare);gate.observe(document.documentElement,{attributes:true,attributeFilter:['class']});document.addEventListener('visibilitychange',prepare);
  const change=()=>{if(motion.matches||touch.matches){release();release=()=>{};initialized=false;setReady(false);}else prepare();};motion.addEventListener('change',change);touch.addEventListener('change',change);
  return()=>{disposed=true;observer.disconnect();gate.disconnect();document.removeEventListener('visibilitychange',prepare);motion.removeEventListener('change',change);touch.removeEventListener('change',change);release();};
 },[]);
 return <figure className="portrait-feature"><button className="portrait-stage" ref={stage} type="button" disabled={!ready} aria-label="Portrait of Arun Prasath P; activate counter-rotating particle effect" aria-pressed={false} tabIndex={ready?0:-1} data-interactive={ready}>
  <img ref={photo} src="/portrait-720.webp?v=clear-cutout-2" srcSet="/portrait-360.webp?v=clear-cutout-2 360w, /portrait-720.webp?v=clear-cutout-2 720w, /portrait-1004.webp?v=clear-cutout-2 1004w, /portrait-1440.webp?v=clear-cutout-2 1440w" sizes="(max-width: 480px) 160px, (max-width: 900px) 260px, 400px" alt="Arun Prasath P in a charcoal suit" width="720" height="828" loading="eager" fetchPriority="high" decoding="async"/>
  <canvas ref={surface} className="portrait-points" aria-hidden="true"/>
 </button></figure>;
}
