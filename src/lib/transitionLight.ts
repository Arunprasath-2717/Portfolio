// A small GPU-rendered ambient reflection, used only during the short transition.
// The leaf sprites remain on the existing two canvas planes.
export function startTransitionLight(host:HTMLElement){
 const media=matchMedia('(prefers-reduced-motion: reduce)');
 if(media.matches)return ()=>{};
 const canvas=document.createElement('canvas');canvas.className='transition-light';canvas.setAttribute('aria-hidden','true');
 const gl=canvas.getContext('webgl',{alpha:true,antialias:false,depth:false,powerPreference:'low-power'});
 if(!gl)return ()=>{};
 const compile=(kind:number,source:string)=>{const sh=gl.createShader(kind);if(!sh)return null;gl.shaderSource(sh,source);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS)){gl.deleteShader(sh);return null;}return sh;};
 const v=compile(gl.VERTEX_SHADER,'attribute vec2 a;varying vec2 uv;void main(){uv=a*.5+.5;gl_Position=vec4(a,0.,1.);}');
 const f=compile(gl.FRAGMENT_SHADER,`precision mediump float;varying vec2 uv;uniform float t;uniform float aspect;
 void main(){vec2 p=(uv-.5)*vec2(aspect,1.);float side=smoothstep(.24,.95,abs(p.x));float beam=exp(-pow((p.y+.22*sin(p.x*2.4+t*.65)+.16)*2.6,2.));float sweep=.55+.45*sin(p.x*3.5+p.y*3.-t*1.4);float edge=exp(-pow((abs(p.x)-aspect*.48)*2.8,2.));vec3 c=vec3(.33,.012,.055)*beam*side*sweep+vec3(.25,.12,.027)*edge*.16;gl_FragColor=vec4(c,.8);}`);
 if(!v||!f){if(v)gl.deleteShader(v);if(f)gl.deleteShader(f);return ()=>{};}
 const program=gl.createProgram();if(!program){gl.deleteShader(v);gl.deleteShader(f);return ()=>{};}
 gl.attachShader(program,v);gl.attachShader(program,f);gl.linkProgram(program);gl.deleteShader(v);gl.deleteShader(f);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS)){gl.deleteProgram(program);return ()=>{};}
 const buffer=gl.createBuffer();if(!buffer){gl.deleteProgram(program);return ()=>{};}
 gl.useProgram(program);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
 const attr=gl.getAttribLocation(program,'a');gl.enableVertexAttribArray(attr);gl.vertexAttribPointer(attr,2,gl.FLOAT,false,0,0);
 const t=gl.getUniformLocation(program,'t'),aspect=gl.getUniformLocation(program,'aspect');let raf=0,disposed=false,last=-Infinity,start=performance.now();
 const resize=()=>{const w=Math.max(1,host.clientWidth),h=Math.max(1,host.clientHeight),dpr=Math.min(.65,Math.sqrt(190000/(w*h)));canvas.width=Math.max(1,Math.round(w*dpr));canvas.height=Math.max(1,Math.round(h*dpr));gl.viewport(0,0,canvas.width,canvas.height);gl.uniform1f(aspect,w/h);};
 const draw=(now:number)=>{raf=0;if(disposed||media.matches||document.hidden)return;if(now-last>=32){last=now;gl.uniform1f(t,(now-start)/1000);gl.drawArrays(gl.TRIANGLES,0,3);canvas.dataset.ready='true';}raf=requestAnimationFrame(draw);};
 const stop=()=>{if(disposed)return;disposed=true;cancelAnimationFrame(raf);ro.disconnect();media.removeEventListener('change',change);document.removeEventListener('visibilitychange',visibility);canvas.removeEventListener('webglcontextlost',stop);canvas.remove();gl.deleteBuffer(buffer);gl.deleteProgram(program);};
 const change=()=>{if(media.matches)stop();};const visibility=()=>{cancelAnimationFrame(raf);raf=0;if(!document.hidden&&!disposed)raf=requestAnimationFrame(draw);};
 const ro=new ResizeObserver(resize);host.prepend(canvas);resize();ro.observe(host);media.addEventListener('change',change);document.addEventListener('visibilitychange',visibility);canvas.addEventListener('webglcontextlost',stop);raf=requestAnimationFrame(draw);
 return stop;
}
