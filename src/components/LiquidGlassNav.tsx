import NavRefraction from './NavRefraction';
import {useEffect,useRef,type RefObject} from 'react';

// WebGL volume lighting over the compositor-refracted live backdrop.
const vertex='attribute vec2 a;varying vec2 uv;void main(){uv=a*.5+.5;gl_Position=vec4(a,0.,1.);}';
const fragment=`precision mediump float;
varying vec2 uv;
uniform float aspect;
uniform vec2 cursor;
uniform float energy,time;
void main(){
 vec2 p=(uv-.5)*vec2(aspect,1.);
 float halfSpan=max(0.,aspect*.5-.49);
 vec2 q=p-vec2(clamp(p.x,-halfSpan,halfSpan),0.);
 float r=length(q)/.49;
 float mask=1.-smoothstep(.91,1.006,r);
 // A curved capsule normal with a localized, damped liquid surface wave.
 float z=sqrt(max(.001,1.-min(r*r,.999)));
 vec2 d=(uv-cursor)*vec2(aspect,1.);
 float influence=exp(-dot(d,d)*1.7);
 float wave=sin(length(d)*8.-time*5.);
 float slope=energy*influence*.11*wave;
 vec3 n=normalize(vec3(q/.49+vec2(slope,slope*.7),z));
 // Schlick's Fresnel approximation for a water-like dielectric.
 float f0=.0204;
 float fres=f0+(1.-f0)*pow(1.-max(n.z,0.),5.);
 vec3 reflected=reflect(vec3(0.,0.,-1.),n);
 float softbox=exp(-pow((reflected.y-.66)*2.6,2.));
 float meniscus=exp(-pow((r-.76)*4.8,2.));
 float upper=smoothstep(-.8,.8,n.y);
 float transmission=exp(-pow((uv.y-.62)*2.2,2.));
 float caustic=exp(-pow((uv.y-.19-.035*cos(p.x*1.25+energy*wave))*9.,2.));
 float glint=energy*influence*(.55+.45*wave);
 float light=.14*transmission+.20*softbox*upper+.18*meniscus*upper+.11*caustic+.16*glint+.08*fres;
 float alpha=mask*(.04+.095*transmission+.10*softbox*upper+.09*meniscus*upper+.065*caustic+.07*glint+.06*fres);
 vec3 colour=vec3(clamp(.42+light*1.45,0.,1.));
 gl_FragColor=vec4(colour,clamp(alpha,0.,.72));
}`;
export default function LiquidGlassNav({host}:{host:RefObject<HTMLElement|null>}){
 const ref=useRef<HTMLCanvasElement>(null);
 useEffect(()=>{
  const canvas=ref.current,el=host.current;if(!canvas||!el)return;
  const gl=canvas.getContext('webgl',{alpha:true,antialias:false,depth:false,premultipliedAlpha:false,powerPreference:'low-power'});if(!gl)return;
  const compile=(kind:number,source:string)=>{const shader=gl.createShader(kind);if(!shader)return null;gl.shaderSource(shader,source);gl.compileShader(shader);if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)){gl.deleteShader(shader);return null;}return shader;};
  const v=compile(gl.VERTEX_SHADER,vertex),f=compile(gl.FRAGMENT_SHADER,fragment);
  if(!v||!f){if(v)gl.deleteShader(v);if(f)gl.deleteShader(f);return;}
  const program=gl.createProgram();if(!program){gl.deleteShader(v);gl.deleteShader(f);return;}
  gl.attachShader(program,v);gl.attachShader(program,f);gl.linkProgram(program);gl.deleteShader(v);gl.deleteShader(f);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)){gl.deleteProgram(program);return;}
  const buffer=gl.createBuffer();if(!buffer){gl.deleteProgram(program);return;}
  gl.useProgram(program);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  const attr=gl.getAttribLocation(program,'a');gl.enableVertexAttribArray(attr);gl.vertexAttribPointer(attr,2,gl.FLOAT,false,0,0);
  const aspect=gl.getUniformLocation(program,'aspect'),cursor=gl.getUniformLocation(program,'cursor'),energy=gl.getUniformLocation(program,'energy'),time=gl.getUniformLocation(program,'time');
  const media=matchMedia('(prefers-reduced-motion: reduce)');
  let raf=0,last=0,x=.5,y=.5,tx=.5,ty=.5,amount=0,target=0,dead=false,lost=false,lastMove=0;
  const render=(now:number)=>{
   if(dead||lost||document.hidden)return;
   gl.uniform2f(cursor,x,y);gl.uniform1f(energy,amount);gl.uniform1f(time,now/1000);
   gl.drawArrays(gl.TRIANGLES,0,3);canvas.dataset.ready='true';canvas.dataset.energy=amount.toFixed(3);
  };
  const tick=(now:number)=>{
   raf=0;if(dead||lost||document.hidden)return;
   const dt=Math.min(.05,(now-(last||now-16))/1000);last=now;if(now-lastMove>220)target=0;
   if(media.matches){amount=target=0;render(0);return;}
   const k=1-Math.exp(-dt*12);x+=(tx-x)*k;y+=(ty-y)*k;amount+=(target-amount)*k;
   render(now);
   if(target||amount>.015||Math.abs(tx-x)+Math.abs(ty-y)>.015)raf=requestAnimationFrame(tick);
   else{amount=0;last=0;canvas.dataset.active='false';render(0);}
  };
  const wake=()=>{if(!raf&&!dead&&!lost&&!document.hidden){canvas.dataset.active='true';raf=requestAnimationFrame(tick);}};
  const resize=()=>{if(dead||lost)return;const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;const dpr=Math.min(devicePixelRatio||1,1.5,Math.sqrt(95000/(w*h)));canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);gl.viewport(0,0,canvas.width,canvas.height);gl.uniform1f(aspect,w/h);render(0);};
  const move=(e:PointerEvent)=>{if(media.matches||e.pointerType==='touch')return;const r=el.getBoundingClientRect();tx=Math.min(1,Math.max(0,(e.clientX-r.left)/r.width));ty=1-Math.min(1,Math.max(0,(e.clientY-r.top)/r.height));lastMove=performance.now();target=1;wake();};
  const leave=()=>{target=0;if(amount>.015)wake();};
  // Keep the effect static during scroll, even if the pointer sits over it.
  const scroll=()=>{if(!raf&&!target)return;target=amount=0;cancelAnimationFrame(raf);raf=0;last=0;canvas.dataset.active='false';render(0);};
  const change=()=>{if(media.matches)scroll();};
  const visibility=()=>{if(document.hidden)scroll();else render(0);};
  const contextLost=()=>{lost=true;cancelAnimationFrame(raf);raf=0;delete canvas.dataset.ready;canvas.dataset.active='false';};
  const contextRestored=()=>{canvas.style.display='none';}; // CSS optical fallback on context loss.
  const ro=new ResizeObserver(resize);ro.observe(el);resize();
  el.addEventListener('pointermove',move,{passive:true});el.addEventListener('pointerleave',leave);window.addEventListener('scroll',scroll,{passive:true});media.addEventListener('change',change);document.addEventListener('visibilitychange',visibility);canvas.addEventListener('webglcontextlost',contextLost);canvas.addEventListener('webglcontextrestored',contextRestored);
  return()=>{dead=true;cancelAnimationFrame(raf);ro.disconnect();el.removeEventListener('pointermove',move);el.removeEventListener('pointerleave',leave);window.removeEventListener('scroll',scroll);media.removeEventListener('change',change);document.removeEventListener('visibilitychange',visibility);canvas.removeEventListener('webglcontextlost',contextLost);canvas.removeEventListener('webglcontextrestored',contextRestored);gl.deleteBuffer(buffer);gl.deleteProgram(program);};
 },[host]);
 return <><NavRefraction host={host}/><canvas ref={ref} className="nav-liquid-glass" aria-hidden="true"/></>;
}
