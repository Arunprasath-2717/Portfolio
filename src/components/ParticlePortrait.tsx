import {useEffect,useRef,useState} from 'react';

const SOURCE='/portrait-cutout.png';
let threeModule:Promise<typeof import('three')>|undefined;
const prepareThree=()=>threeModule??=import('three').catch(error=>{threeModule=undefined;throw error;});
const vertex=`
 attribute vec3 aColor;
 varying vec3 vColor;
 uniform float uSize;
 uniform float uCameraZ;
 void main(){
  vColor=aColor;
  vec4 mv=modelViewMatrix*vec4(position,1.);
  gl_Position=projectionMatrix*mv;
  gl_PointSize=clamp(uSize*uCameraZ/max(.35,-mv.z),1.,12.);
 }
`;
const fragment=`
 varying vec3 vColor;
 void main(){
  float r=length(gl_PointCoord-.5);
  float alpha=1.-smoothstep(.37,.5,r);
  if(alpha<.02)discard;
  gl_FragColor=vec4(vColor,alpha);
 }
`;

export default function ParticlePortrait(){
 const stage=useRef<HTMLDivElement>(null),photo=useRef<HTMLImageElement>(null);
 const engine=useRef<{toggle:()=>void;reset:()=>void}|null>(null);
 const [ready,setReady]=useState(false),[engaged,setEngaged]=useState(false);
 useEffect(()=>{
  const host=stage.current,img=photo.current;if(!host||!img)return;
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  let disposed=false,started=false,near=false,release=()=>{};
  let pendingPointer:PointerEvent|null=null;
  const remember=(event:PointerEvent)=>{if(event.pointerType!=='touch')pendingPointer=event;};
  const forget=()=>{pendingPointer=null;};
  host.addEventListener('pointermove',remember,{passive:true});host.addEventListener('pointerleave',forget);
  // Decode the PNG immediately, but postpone GPU setup until the opening is finished.
  const decoded=img.decode().then(()=>true,()=>false);
  const allowed=()=>!document.documentElement.classList.contains('portfolio-boot')&&!document.documentElement.classList.contains('sakura-project-active')&&!document.hidden;

  const init=async()=>{
   if(disposed||started||motion.matches||!allowed())return;started=true;
   let THREE:typeof import('three');
   try{const result=await Promise.all([prepareThree(),decoded]);THREE=result[0];if(!result[1])await img.decode();}catch{started=false;return;}
   if(disposed||motion.matches||!allowed()){started=false;return;}
   const sample=document.createElement('canvas');
   const cols=window.matchMedia('(max-width:740px)').matches?112:148;
   const ratio=img.naturalHeight/img.naturalWidth,rows=Math.round(cols*ratio);
   sample.width=cols;sample.height=rows;const ctx=sample.getContext('2d',{willReadFrequently:true});if(!ctx)return;
   ctx.drawImage(img,0,0,cols,rows);const pixels=ctx.getImageData(0,0,cols,rows).data;
   const selected:number[]=[];for(let i=0;i<cols*rows;i++)if(pixels[i*4+3]>100)selected.push(i);const count=selected.length;
   let renderer:import('three').WebGLRenderer;
   try{renderer=new THREE.WebGLRenderer({alpha:true,antialias:false,powerPreference:'low-power'});}catch{return;}
   const canvas=renderer.domElement;canvas.className='portrait-points';canvas.setAttribute('aria-hidden','true');
   renderer.setClearColor(0,0);host.append(canvas);
   const original=new Float32Array(count*3),positions=new Float32Array(count*3),velocity=new Float32Array(count*3),colors=new Float32Array(count*3),seeds=new Float32Array(count),radii=new Float32Array(count),force=new Float32Array(count),depth=new Float32Array(count),rotation=new Float32Array(count);
   for(let i=0;i<count;i++){
    const source=selected[i],x=source%cols,y=Math.floor(source/cols),j=i*3,k=source*4;
    original[j]=(x+.5)/cols-.5;original[j+1]=ratio*(.5-(y+.5)/rows);
    original[j]+=(Math.sin(source*41.7)*.32)/cols;original[j+1]+=(Math.cos(source*97.3)*.32)/cols;
    colors[j]=pixels[k]/255;colors[j+1]=pixels[k+1]/255;colors[j+2]=pixels[k+2]/255;
    seeds[i]=((Math.sin(i*127.1+3.7)*43758.5453)%1+1)%1;
    const seed=seeds[i],anchor=seed<.055?.25:1;
    radii[i]=.24+seed*.15;force[i]=(.17+seed*.34)*anchor;depth[i]=(seed-.38)*.46*anchor;rotation[i]=(seed-.5)*1.65;

   }
   positions.set(original);
   const geometry=new THREE.BufferGeometry();
   const buffer=new THREE.BufferAttribute(positions,3);buffer.setUsage(THREE.DynamicDrawUsage);
   geometry.setAttribute('position',buffer);geometry.setAttribute('aColor',new THREE.BufferAttribute(colors,3));
   const material=new THREE.ShaderMaterial({vertexShader:vertex,fragmentShader:fragment,transparent:true,depthWrite:false,uniforms:{uSize:{value:2},uCameraZ:{value:3}}});
   const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(35,1,.1,30),points=new THREE.Points(geometry,material);points.frustumCulled=false;scene.add(points);
   let raf=0,previous=0,mix=0,amount=0,active=false,pinned=false,visible=true,lost=false;
   let px=0,py=0,cx=0,cy=0,elapsed=0,frames=0;
   const resize=()=>{
    const r=canvas.getBoundingClientRect(),b=host.getBoundingClientRect();if(!r.width||!r.height||!b.width)return;
    const dpr=Math.min(window.devicePixelRatio||1,host.clientWidth<330?1.4:1.75);
    renderer.setPixelRatio(dpr);renderer.setSize(r.width,r.height,false);
    camera.aspect=r.width/r.height;camera.position.z=(r.height/b.height)*ratio/(2*Math.tan(35*Math.PI/360));camera.updateProjectionMatrix();
    material.uniforms.uCameraZ.value=camera.position.z;material.uniforms.uSize.value=b.width/cols*dpr*1.35;
   };
   const tick=(now:number)=>{
    raf=0;if(disposed||lost||!visible||motion.matches||!allowed()){previous=0;return;}
    const dt=Math.min(previous?(now-previous)/1000:1/60,.045);previous=now;elapsed+=dt;
    const engaged=active||pinned;amount+=(Number(engaged)-amount)*(1-Math.exp(-dt*11));
    cx+=(px-cx)*(1-Math.exp(-dt*15));cy+=(py-cy)*(1-Math.exp(-dt*15));
    let movement=0;const damping=Math.exp(-dt*13);
    for(let i=0;i<count;i++){
     const j=i*3,dx=original[j]-cx,dy=original[j+1]-cy,dist2=dx*dx+dy*dy,radius=radii[i];
     let tx=original[j],ty=original[j+1],tz=0;
     // Only the cursor's local field needs trigonometry; all other points spring home.
     if(amount>.001&&dist2<radius*radius){
      const d=Math.sqrt(dist2),push=(1-d/radius)*amount;
      const angle=rotation[i]+Math.sin(elapsed*3+seeds[i]*20)*.18;
      const cos=Math.cos(angle),sin=Math.sin(angle),inv=1/Math.max(.001,d);
      const travel=push*force[i];
      tx+=(dx*cos-dy*sin)*inv*travel;ty+=(dx*sin+dy*cos)*inv*travel;tz=push*depth[i];
     }
     velocity[j]=(velocity[j]+(tx-positions[j])*dt*75)*damping;
     velocity[j+1]=(velocity[j+1]+(ty-positions[j+1])*dt*75)*damping;
     velocity[j+2]=(velocity[j+2]+(tz-positions[j+2])*dt*75)*damping;
     positions[j]+=velocity[j]*dt;positions[j+1]+=velocity[j+1]*dt;positions[j+2]+=velocity[j+2]*dt;
     movement=Math.max(movement,Math.abs(positions[j]-original[j])+Math.abs(positions[j+1]-original[j+1])+Math.abs(positions[j+2]));
    }
    const target=engaged||movement>.003?1:0;
    mix+=(target-mix)*(1-Math.exp(-dt*10));
    img.style.opacity=String(1-mix);canvas.style.opacity=String(mix);
    buffer.needsUpdate=true;renderer.render(scene,camera);
    if(++frames%6===0||frames===1){host.dataset.displacement=movement.toFixed(4);host.dataset.renderFrames=String(frames);}
    if(!engaged&&movement<.001&&mix<.012&&amount<.01){positions.set(original);img.style.opacity='1';canvas.style.opacity='0';host.dataset.displacement='0';host.dataset.state='idle';previous=0;return;}
    raf=requestAnimationFrame(tick);
   };
   const wake=()=>{if(!raf&&visible&&!lost&&!motion.matches&&allowed()){previous=0;raf=requestAnimationFrame(tick);}};
   const setActive=(v:boolean)=>{if(active!==v){active=v;host.dataset.state=v||pinned?'scatter':'return';if(v)setEngaged(true);else if(!pinned)setEngaged(false);}wake();};
   const pointer=(e:PointerEvent)=>{if(e.pointerType==='touch'||!allowed())return;const r=host.getBoundingClientRect();px=(e.clientX-r.left)/r.width-.5;py=(.5-(e.clientY-r.top)/r.height)*ratio;setActive(true);};
   const leave=()=>{setActive(false);};
   const reset=()=>{active=false;pinned=false;setEngaged(false);host.dataset.state='return';wake();};
   const toggle=()=>{if(pinned||active){reset();return;}px=0;py=-ratio*.12;cx=px;cy=py;pinned=true;host.dataset.state='scatter';setEngaged(true);wake();};
   const ro=new ResizeObserver(()=>{resize();if(active||pinned||mix>.01)wake();});ro.observe(host);
   const io=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(!visible){cancelAnimationFrame(raf);raf=0;active=pinned=false;positions.set(original);velocity.fill(0);amount=mix=0;img.style.opacity='1';canvas.style.opacity='0';host.dataset.state='idle';setEngaged(false);}else if(active||pinned)wake();});io.observe(host);
   const onLost=(e:Event)=>{e.preventDefault();lost=true;cancelAnimationFrame(raf);raf=0;img.style.opacity='1';canvas.style.opacity='0';setReady(false);};
   const onRestore=()=>{lost=false;positions.set(original);velocity.fill(0);amount=mix=0;resize();renderer.render(scene,camera);setReady(true);};
   host.addEventListener('pointermove',pointer,{passive:true});host.addEventListener('pointerleave',leave);
   canvas.addEventListener('webglcontextlost',onLost);canvas.addEventListener('webglcontextrestored',onRestore);
   engine.current={toggle,reset};resize();canvas.style.opacity='0';
   // Warm shader compilation and GPU buffer upload before the first interaction.
   renderer.compile(scene,camera);renderer.render(scene,camera);
   host.dataset.points=String(count);host.dataset.state='idle';host.dataset.warmed='true';setReady(true);
   const suspend=()=>{if(!allowed()){cancelAnimationFrame(raf);raf=0;previous=0;active=pinned=false;positions.set(original);velocity.fill(0);amount=mix=0;img.style.opacity='1';canvas.style.opacity='0';host.dataset.state='idle';setEngaged(false);}};
   const gate=new MutationObserver(suspend);gate.observe(document.documentElement,{attributes:true,attributeFilter:['class']});document.addEventListener('visibilitychange',suspend);
   if(pendingPointer&&host.matches(':hover'))pointer(pendingPointer);

   release=()=>{cancelAnimationFrame(raf);ro.disconnect();io.disconnect();gate.disconnect();document.removeEventListener('visibilitychange',suspend);host.removeEventListener('pointermove',pointer);host.removeEventListener('pointerleave',leave);canvas.removeEventListener('webglcontextlost',onLost);canvas.removeEventListener('webglcontextrestored',onRestore);geometry.dispose();material.dispose();renderer.dispose();canvas.remove();img.style.opacity='1';engine.current=null;};
  };
  const observer=new IntersectionObserver(([entry])=>{near=entry.isIntersecting;if(near)void init();},{rootMargin:'700px'});observer.observe(host);
  const prepare=()=>{if(allowed()&&!motion.matches){void prepareThree().catch(()=>{});if(near)void init();}};
  const gate=new MutationObserver(prepare);gate.observe(document.documentElement,{attributes:true,attributeFilter:['class']});document.addEventListener('visibilitychange',prepare);
  const change=()=>{if(motion.matches){release();release=()=>{};started=false;setReady(false);setEngaged(false);}else prepare();};motion.addEventListener('change',change);prepare();
  return()=>{disposed=true;observer.disconnect();gate.disconnect();document.removeEventListener('visibilitychange',prepare);motion.removeEventListener('change',change);host.removeEventListener('pointermove',remember);host.removeEventListener('pointerleave',forget);release();};
 },[]);
 return <figure className="portrait-feature">
  <div className="portrait-topline"><span>Portrait</span><span>Arun Prasath P</span></div>
  <div className="portrait-stage" ref={stage}>
   <img ref={photo} src={SOURCE} alt="Arun Prasath P in a charcoal suit" width="720" height="828" loading="eager" fetchPriority="low" decoding="async"/>
  </div>
  <figcaption className="portrait-caption"><span>{ready?'Hover to repel the particles':'Personal portrait'}</span>{ready&&<button type="button" aria-pressed={engaged} onClick={()=>engine.current?.toggle()}>{engaged?'Reassemble':'Scatter'} <span aria-hidden="true">{engaged?'↺':'↗'}</span></button>}</figcaption>
 </figure>;
}
