import {useEffect,useRef} from 'react';

export default function SignalSculpture(){
 const ref=useRef<HTMLDivElement>(null);
 useEffect(()=>{
  const host=ref.current;if(!host)return;
  let cancelled=false, dispose=()=>{};
  void import('three').then(T=>{
   if(cancelled)return;
   let renderer: import('three').WebGLRenderer;
   try{renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});}catch{return;}
   renderer.setPixelRatio(Math.min(devicePixelRatio,matchMedia('(pointer:coarse)').matches||innerWidth<701?1:1.4));
   renderer.setClearColor(0x000000,0);renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.25;
   host.appendChild(renderer.domElement);
   const scene=new T.Scene(), camera=new T.PerspectiveCamera(35,1,.1,60);
   camera.position.set(0,1.4,10);camera.lookAt(0,0,0);
   const root=new T.Group();scene.add(root);
   const env=new T.Scene();env.background=new T.Color(0x111116);
   const panel=(color:number,x:number,y:number,z:number,w:number,h:number)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color,side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);env.add(m);};
   panel(0xffffff,-4,3,2,2,5);panel(0xff1644,4,0,2,2,7);panel(0x8a96ad,0,-4,2,6,1);panel(0xffffff,0,4,-4,5,1);
   const pmrem=new T.PMREMGenerator(renderer), map=pmrem.fromScene(env,.04);scene.environment=map.texture;
   const glass=new T.MeshPhysicalMaterial({color:0xc9ced8,metalness:.17,roughness:.13,transmission:.7,thickness:.75,ior:1.48,clearcoat:1,clearcoatRoughness:.08,envMapIntensity:2});
   const chrome=new T.MeshPhysicalMaterial({color:0xdadce3,metalness:1,roughness:.18,envMapIntensity:2.4});
   const red=new T.MeshStandardMaterial({color:0xd2042d,emissive:0xd2042d,emissiveIntensity:1.5,metalness:.3,roughness:.28});
   const plates:import('three').Group[]=[];
   for(let i=0;i<5;i++){
    const g=new T.Group();const size=2.6-i*.22;
    const outer=new T.Shape();outer.moveTo(-size/2,-size/2);outer.lineTo(size/2,-size/2);outer.lineTo(size/2,size/2);outer.lineTo(-size/2,size/2);outer.closePath();
    const hole=new T.Path();const h=size*.34;hole.moveTo(-h,-h);hole.lineTo(-h,h);hole.lineTo(h,h);hole.lineTo(h,-h);hole.closePath();outer.holes.push(hole);
    const geo=new T.ExtrudeGeometry(outer,{depth:.15,bevelEnabled:true,bevelThickness:.10,bevelSize:.10,bevelSegments:3,steps:1});geo.center();
    g.add(new T.Mesh(geo,i===2?chrome:glass));
    const beam=new T.Mesh(new T.BoxGeometry(size*.85,.035,.035),red);beam.position.set(0,size*.47,.16);g.add(beam);
    g.position.z=(i-2)*.48;g.rotation.z=(i-2)*.13;root.add(g);plates.push(g);
   }
   const core=new T.Mesh(new T.OctahedronGeometry(.52),chrome);root.add(core);
   scene.add(new T.AmbientLight(0xffffff,.7));
   const key=new T.DirectionalLight(0xffffff,3);key.position.set(-3,4,5);scene.add(key);const rim=new T.DirectionalLight(0xd2042d,4);rim.position.set(3,-1,-2);scene.add(rim);
   const reduced=matchMedia('(prefers-reduced-motion:reduce)'), coarse=matchMedia('(pointer:coarse)');
   let frame=0,visible=true,px=0,py=0,mx=0,my=0;const start=performance.now();
   const resize=()=>{const w=Math.max(1,host.clientWidth),h=Math.max(1,host.clientHeight);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();};
   const move=(e:PointerEvent)=>{if(coarse.matches)return;mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5;};
   const draw=(now:number)=>{frame=0;if(!visible||document.hidden)return;const t=reduced.matches?0:(now-start)/1000;px+=(mx-px)*.045;py+=(my-py)*.045;root.rotation.set(.32+Math.sin(t*.6)*.17+(reduced.matches?0:py*.35),-.5+Math.sin(t*.42)*.35+(reduced.matches?0:px*.55),.24+t*.12);plates.forEach((g,i)=>{g.rotation.z=(i-2)*.16+Math.sin(t*.8+i*.7)*.2;g.position.z=(i-2)*(.47+Math.sin(t*.7)*.09);});core.rotation.set(t*.5,t*.7,0);renderer.render(scene,camera);host.dataset.ready='true';if(!reduced.matches)frame=requestAnimationFrame(draw);};
   const wake=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(draw);};
   const ro=new ResizeObserver(()=>{resize();wake();});ro.observe(host);const io=new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(visible)wake();else cancelAnimationFrame(frame);});io.observe(host);
   window.addEventListener('pointermove',move,{passive:true});document.addEventListener('visibilitychange',wake);reduced.addEventListener('change',wake);
   resize();wake();
   dispose=()=>{cancelAnimationFrame(frame);ro.disconnect();io.disconnect();window.removeEventListener('pointermove',move);document.removeEventListener('visibilitychange',wake);reduced.removeEventListener('change',wake);scene.traverse(o=>{if(o instanceof T.Mesh)o.geometry.dispose()});env.traverse(o=>{if(o instanceof T.Mesh){o.geometry.dispose();o.material.dispose();}});glass.dispose();chrome.dispose();red.dispose();map.dispose();pmrem.dispose();renderer.dispose();renderer.domElement.remove();delete host.dataset.ready;};
  }).catch(()=>{});
  return()=>{cancelled=true;dispose();};
 },[]);
 return <div ref={ref} className="signal-sculpture" aria-hidden="true"><div className="signal-fallback"><i/><i/><i/></div></div>;
}

