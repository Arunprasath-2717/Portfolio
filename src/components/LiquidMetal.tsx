import {useEffect,useRef} from 'react';

const vertex=`attribute vec2 aUV;
varying vec2 vUV;
void main(){vUV=aUV;gl_Position=vec4(aUV*2.-1.,0.,1.);}`;
const fragment=`precision highp float;
uniform float uTime,uAspect,uHover;
uniform vec2 uCursor;
varying vec2 vUV;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453123);}
float noise(vec2 p){
 vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);
}
float field(vec2 p){
 float t=uTime*.18;
 p+=vec2(noise(p*1.6+vec2(t,-t*.7)),noise(p*1.8+vec2(-t*.5,t)))*.74;
 float v=sin(p.x*4.2+p.y*2.2+sin(p.y*4.6-t)*1.3+t);
 v+=.43*sin(p.x*8.3-p.y*3.2+sin(p.x*2.+t)*1.6-t*.7);
 v+=.14*sin(p.x*17.+p.y*9.0+t*.6);
 return v;
}
void main(){
 vec2 uv=vUV,p=(uv-.5)*vec2(uAspect,1.);
 // Static, diagonally mounted beveled glass fins; liquid flows behind them.
 vec2 q=vec2(p.x-.58*p.y,p.y+.58*p.x);
 float span=.155;
 float pane=floor(q.x/span),f=fract(q.x/span);
 float bevel=exp(-pow((f-.035)*42.,2.));
 float shadow=exp(-pow((f-.965)*30.,2.));
 float bulge=sin(f*3.14159);
 vec2 r=q+vec2((bulge-.5)*.070+pane*.013,cos(f*3.14159)*.028);
 r*=2.5;
 float d=.004;
 float gx=(field(r+vec2(d,0.))-field(r-vec2(d,0.)))/(2.*d);
 float gy=(field(r+vec2(0.,d))-field(r-vec2(0.,d)))/(2.*d);
 vec3 n=normalize(vec3(-gx*.26,-gy*.26,1.));
 vec3 refl=reflect(vec3(0.,0.,-1.),n);
 float stream=pow(.5+.5*sin(refl.x*3.5+refl.y*2.9+uTime*.13),2.7);
 float glint=exp(-pow((refl.y+.32+.19*refl.x)*7.,2.));
 float chrome=exp(-pow((refl.y-.54+.20*refl.x)*10.,2.));
 float side=smoothstep(.23,.91,abs(q.x)/(uAspect*.5+.10));
 float pulse=.76+.24*sin(pane*.78+uTime*.15);
 float illumination=(.035+.965*side)*pulse;
 vec3 base=vec3(.033,.033,.039);
 vec3 red=vec3(.39,.018,.058)*stream+vec3(.48,.031,.082)*glint*.48;
 red=min(red,vec3(.53,.046,.115));
 // Illuminate existing red reflections only. Keep black panes and the text region dark.
 vec2 cursorDistance=(uv-uCursor)*vec2(uAspect,1.);
 float hotspot=exp(-dot(cursorDistance,cursorDistance)*26.);
 float redMask=smoothstep(.025,.28,red.r)*smoothstep(.12,.68,side);
 red*=1.+.27*uHover*hotspot*redMask;
 vec3 col=base+(red+vec3(.61,.40,.17)*chrome*.19)*illumination*(.68+.32*bulge);
 col+=vec3(.13,.11,.12)*bevel*(.40+.60*side);
 col*=1.-shadow*.54;
 float grain=hash(gl_FragCoord.xy)-.5;
 gl_FragColor=vec4(col+grain*.004,1.);
}`;

export default function LiquidMetal(){
 const ref=useRef<HTMLCanvasElement>(null);
 useEffect(()=>{
  const canvas=ref.current;if(!canvas)return;
  delete canvas.dataset.ready;canvas.dataset.renderer='pending';
  const unavailable=()=>{delete canvas.dataset.ready;canvas.dataset.renderer='unavailable';};
  const gl=canvas.getContext('webgl',{alpha:true,antialias:false,premultipliedAlpha:false,powerPreference:'low-power'});if(!gl){unavailable();return;}
  const compile=(kind:number,src:string)=>{const sh=gl.createShader(kind);if(!sh)return null;gl.shaderSource(sh,src);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS)){gl.deleteShader(sh);return null;}return sh;};
  const vs=compile(gl.VERTEX_SHADER,vertex),fs=compile(gl.FRAGMENT_SHADER,fragment);
  if(!vs||!fs){if(vs)gl.deleteShader(vs);if(fs)gl.deleteShader(fs);unavailable();return;}
  const program=gl.createProgram();if(!program){gl.deleteShader(vs);gl.deleteShader(fs);unavailable();return;}
  gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)){gl.deleteProgram(program);gl.deleteShader(vs);gl.deleteShader(fs);unavailable();return;}
  const vertices=[0,0,2,0,0,2],indices=[0,1,2];
  const vbo=gl.createBuffer(),ibo=gl.createBuffer();
  gl.useProgram(program);gl.bindBuffer(gl.ARRAY_BUFFER,vbo);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STATIC_DRAW);
  const attr=gl.getAttribLocation(program,'aUV');gl.enableVertexAttribArray(attr);gl.vertexAttribPointer(attr,2,gl.FLOAT,false,0,0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ibo);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),gl.STATIC_DRAW);
  const time=gl.getUniformLocation(program,'uTime'),aspect=gl.getUniformLocation(program,'uAspect'),hover=gl.getUniformLocation(program,'uHover'),cursor=gl.getUniformLocation(program,'uCursor');
  gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let raf=0,last=0,elapsed=0,frames=0,visible=true,lost=false;
  let px=.5,py=.5,x=.5,y=.5,amount=0,target=0,scrollTimer=0,scrolling=false;
  const hero=canvas.closest<HTMLElement>('.elite-hero');
  const move=(event:PointerEvent)=>{
    if(reduced.matches||!['mouse','pen'].includes(event.pointerType))return;
    const rect=canvas.getBoundingClientRect();if(!rect.width||!rect.height)return;
    px=Math.max(0,Math.min(1,(event.clientX-rect.left)/rect.width));py=Math.max(0,Math.min(1,1-(event.clientY-rect.top)/rect.height));
    if(amount<.01){x=px;y=py;}target=1;
  };
  const leave=()=>{target=0;};
  const resize=()=>{const area=Math.max(1,canvas.clientWidth*canvas.clientHeight);const dpr=Math.min(devicePixelRatio||1,innerWidth<700?1:1.5,Math.sqrt(950000/area));canvas.width=Math.max(1,Math.round(canvas.clientWidth*dpr));canvas.height=Math.max(1,Math.round(canvas.clientHeight*dpr));gl.viewport(0,0,canvas.width,canvas.height);};
  const blocked=()=>{const c=document.documentElement.classList;return (c.contains('portfolio-boot')&&!c.contains('portfolio-prewarm'))||c.contains('sakura-project-active');};
  const draw=(now:number)=>{raf=0;if(!visible||document.hidden||lost||blocked()||scrolling)return;
    const dt=last?Math.min((now-last)/1000,.05):0;last=now;if(!reduced.matches)elapsed+=dt;
    const enabled=!reduced.matches;
    if(!enabled){target=amount=0;}else{const follow=1-Math.exp(-dt*12);x+=(px-x)*follow;y+=(py-y)*follow;amount+=(target-amount)*(1-Math.exp(-dt*9));}
    gl.uniform1f(hover,amount);gl.uniform2f(cursor,x,y);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniform1f(time,reduced.matches?0:elapsed);gl.uniform1f(aspect,canvas.width/canvas.height);
    gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0);if(++frames===1||frames%30===0||reduced.matches){canvas.dataset.ready='true';canvas.dataset.renderer='ready';canvas.dataset.time=elapsed.toFixed(3);canvas.dataset.hover=amount.toFixed(3);}
    if(!reduced.matches)raf=requestAnimationFrame(draw);
  };
  const wake=()=>{cancelAnimationFrame(raf);last=0;if(visible&&!document.hidden&&!lost&&!blocked()&&!scrolling)raf=requestAnimationFrame(draw);};
  hero?.addEventListener('pointermove',move,{passive:true});hero?.addEventListener('pointerleave',leave);
  const onScroll=()=>{if(!visible)return;scrolling=true;cancelAnimationFrame(raf);raf=0;last=0;clearTimeout(scrollTimer);scrollTimer=window.setTimeout(()=>{scrolling=false;wake();},100);};
  window.addEventListener('scroll',onScroll,{passive:true});
  const gate=new MutationObserver(wake);gate.observe(document.documentElement,{attributes:true,attributeFilter:['class']});
  const ro=new ResizeObserver(()=>{resize();wake();});ro.observe(canvas);
  const io=new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(visible)wake();else{target=amount=0;cancelAnimationFrame(raf);}});io.observe(canvas);
  const onLost=(e:Event)=>{e.preventDefault();lost=true;cancelAnimationFrame(raf);unavailable();};
  canvas.addEventListener('webglcontextlost',onLost);document.addEventListener('visibilitychange',wake);reduced.addEventListener('change',wake);resize();wake();
  return()=>{delete canvas.dataset.ready;delete canvas.dataset.renderer;clearTimeout(scrollTimer);window.removeEventListener('scroll',onScroll);hero?.removeEventListener('pointermove',move);hero?.removeEventListener('pointerleave',leave);cancelAnimationFrame(raf);ro.disconnect();io.disconnect();gate.disconnect();canvas.removeEventListener('webglcontextlost',onLost);document.removeEventListener('visibilitychange',wake);reduced.removeEventListener('change',wake);gl.deleteBuffer(vbo);gl.deleteBuffer(ibo);gl.deleteProgram(program);gl.deleteShader(vs);gl.deleteShader(fs);};
 },[]);
 return <div className="liquid-metal" aria-hidden="true"><div className="liquid-metal-fallback"/><canvas ref={ref}/><div className="liquid-metal-veil"/></div>;
}
