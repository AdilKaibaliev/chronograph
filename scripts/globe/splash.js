/* Chronograph · a 15-second cinematic intro, independent of map hydration. */
(function chronographSplash() {
 'use strict';
 const DURATION=15000, TAU=Math.PI*2, rad=Math.PI/180;
 const words={
   en:{brand:'CHRONOGRAPH',subtitle:'Historical atlas',heading:'One planet.<br>Thousands of histories.',skip:'Skip intro',drag:'Drag to rotate Earth',play:'Resume motion',pause:'Pause motion',error:'Could not load the atlas.',retry:'Retry',canvas:'Earth and Moon. Drag to rotate or use the arrow keys. Home resets the view.',time:'Intro duration'},
   ru:{brand:'ХРОНОГРАФ',subtitle:'Исторический атлас',heading:'Одна планета.<br>Тысячи историй.',skip:'Пропустить',drag:'Вращайте Землю',play:'Продолжить движение',pause:'Остановить движение',error:'Не удалось загрузить атлас.',retry:'Повторить',canvas:'Земля и Луна. Поворачивайте глобус мышью, пальцем или стрелками. Home возвращает исходный вид.',time:'Время заставки'},
   ky:{brand:'ХРОНОГРАФ',subtitle:'Тарыхый атлас',heading:'Бир планета.<br>Миңдеген тарыхтар.',skip:'Өткөрүү',drag:'Жерди айлантыңыз',play:'Кыймылды улантуу',pause:'Кыймылды токтотуу',error:'Атлас жүктөлгөн жок.',retry:'Кайталоо',canvas:'Жер жана Ай. Глобусту чычкан, манжа же жебелер менен айлантыңыз. Home баскычы баштапкы көрүнүшкө кайтарат.',time:'Башталыш убактысы'}
 };
 const clamp=(x,l,h)=>Math.min(h,Math.max(l,x));
 function language(){
   let saved;try{saved=localStorage.getItem('chronograph.language')}catch{}
   return [new URLSearchParams(location.search).get('lang'),saved,window.chronographRegionalLanguage,document.documentElement.lang,'en'].find(k=>Object.hasOwn(words,k));
 }
 function mount(){
   const root=document.getElementById('atlasBootScreen');
   if(!root||document.body.dataset.atlasReady==='true')return;
   const started=performance.now(), app=document.querySelector('.app'), oldInert=app?.inert;
   const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)');
   let done=false,ready=false,lang='',status,retry,renderer,frame=0,deadline=0,last=0,motion=0;
   let paused=!!reduced?.matches,drag=null,lon=0,lat=0,rotation=0,width=0,height=0,scale=1,radius=0,remaining=-1;
   const observers=[],maps=[],query=s=>root.querySelector(s);
   root.dataset.localeOwned='true'; root.dataset.earthReady='false';
   root.removeAttribute('aria-hidden');root.setAttribute('role','region');
   root.innerHTML=`<div class="cs-sky" aria-hidden="true"><canvas class="cs-stars"></canvas></div>
   <div class="cs-placeholder" aria-hidden="true"></div>
   <header class="cs-header"><div class="cs-brand"><img width="52" height="52" src="/logo.svg" alt=""><div><span data-copy="brand"></span><small data-copy="subtitle"></small></div></div>
     <button type="button" class="cs-skip"><span data-copy="skip"></span><svg viewBox="0 0 24 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M1 8H22M15 1l7 7-7 7"/></svg></button></header>
   <div class="cs-copy"><h1 data-copy="heading"></h1>
     <div class="cs-controls"><div class="cs-progress" role="progressbar" aria-valuemin="0" aria-valuemax="15"><span class="cs-progress-fill"></span></div>
       <div class="cs-meta"><span class="cs-drag"><svg viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10Q18-1 33 10M3 5v5h5M33 5v5h-5M14 23V12a2 2 0 0 1 4.8 0v8-3a2 2 0 0 1 4 0v3-1.5a2 2 0 0 1 4 0V21a2 2 0 0 1 4 0v3Q31 33 24 33h-4q-4 0-7-4l-5-6a2 2 0 0 1 3-3z"/></svg><span data-copy="drag"></span></span>
       <span class="cs-timer" aria-hidden="true">0:15</span></div>
     </div></div>
   <canvas class="cs-sphere cs-earth" role="group" tabindex="0"></canvas>
   <footer class="cs-foot"><button type="button" class="cs-motion"><svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path/></svg></button>
     <span class="cs-credits">NASA · Blue Marble / Black Marble · LRO · ESA/Gaia</span>
     <div class="cs-status"><span role="status" aria-live="polite"></span><button type="button" class="cs-retry" data-copy="retry" hidden></button></div>
   </footer>`;
   let canvas=query('.cs-sphere');
   const turn=query('.cs-motion'),skip=query('.cs-skip'),again=query('.cs-retry'),bar=query('.cs-progress'),fill=query('.cs-progress-fill'),time=query('.cs-timer');
   function motionLabel(){
     const label=paused?words[lang].play:words[lang].pause;
     turn.setAttribute('aria-label',label);turn.title=label;
     query('.cs-motion path').setAttribute('d',paused?'M3 1L15 8L3 15Z':'M3 1H7V15H3ZM10 1H14V15H10Z');
   }
   function localize(){
     const next=language();if(done||next===lang)return;
     lang=next;const copy=words[lang];root.lang=lang;root.setAttribute('aria-label',copy.brand);
     root.querySelectorAll('[data-copy]').forEach(node=>{
       const key=node.dataset.copy;if(key==='heading')node.innerHTML=copy.heading;
       else node.textContent=copy[key];
     });
     canvas.setAttribute('aria-label',copy.canvas);bar.setAttribute('aria-label',copy.time);
     if(retry)query('.cs-status span').textContent=copy.error;
     motionLabel();
   }
   function finish(){
     if(done)return;
     done=true;clearTimeout(deadline);cancelAnimationFrame(frame);
     for(const item of observers)item.disconnect();
     document.removeEventListener('keydown',keys,true);
     document.removeEventListener('visibilitychange',visibility);
     reduced?.removeEventListener?.('change',motionPreference);
     const focus=root.contains(document.activeElement);
     for(const img of maps)img.onload=img.onerror=null;
     if(app)app.inert=oldInert;
     root.remove();
     if(window.CHRONOGRAPH_SPLASH===api)delete window.CHRONOGRAPH_SPLASH;
     renderer?.dispose?.();renderer=null;
     if(focus&&ready)document.querySelector('#atlasGlobeMap:not([aria-hidden=true]),#yearSlider,.app button')?.focus({preventScroll:true});
   }
   function setReady(){
     if(done||ready)return;
     ready=true;retry=null;root.dataset.state='ready';again.hidden=true;query('.cs-status span').textContent='';
     if(performance.now()-started>=DURATION)finish();
   }
   function fail(fn){
     if(done||ready)return;
     root.dataset.state='error';retry=fn;again.hidden=false;again.disabled=false;query('.cs-status span').textContent=words[lang].error;
   }
   function sync(){
     if(done)return;
     localize();
     if(document.body.dataset.atlasReady==='true'){setReady();return;}
     if(!status||status.hidden||status.disabled){
       if(retry){again.hidden=true;retry=null;query('.cs-status span').textContent='';}
       root.dataset.state='loading';
     }else fail(()=>status.click());
   }
   function watch(node,options,callback){
     const observer=new MutationObserver(callback);observer.observe(node,options);observers.push(observer);return observer;
   }
   function discover(){
     const el=document.getElementById('atlasLoadStatus');if(!el||status||done)return;
     status=el;watch(el,{attributes:true,attributeFilter:['hidden','disabled'],childList:true},sync);sync();
   }
   function keys(e){
     if(e.key==='Escape'){e.preventDefault();e.stopPropagation();finish();return;}
     if(e.target===canvas){
       const d={ArrowLeft:[-14,0],ArrowRight:[14,0],ArrowUp:[0,9],ArrowDown:[0,-9]}[e.key];
       if(d){lon+=d[0];lat=clamp(lat+d[1],-100,60);}
       else if(e.key==='Home'){lon=lat=rotation=0;}
       else if(e.key===' '||e.key==='Enter')turn.click();
       else if(e.key==='Tab')return;
       e.preventDefault();startFrame();
     }
     if(!e.altKey&&!e.ctrlKey&&!e.metaKey&&e.key!=='Tab')e.stopPropagation();
   }
   function motionPreference(){paused=reduced.matches;motionLabel();last=0;startFrame();}
   function visibility(){last=0;if(document.hidden){cancelAnimationFrame(frame);frame=0;}else startFrame();}
   const api={ready:setReady,error:fail,skip:finish};
   window.CHRONOGRAPH_SPLASH=api;
   skip.addEventListener('click',finish);
   again.addEventListener('click',()=>{const action=retry;again.disabled=true;action?.();});
   turn.addEventListener('click',()=>{paused=!paused;last=0;motionLabel();startFrame();});
   document.addEventListener('keydown',keys,true);
   document.addEventListener('visibilitychange',visibility);
   reduced?.addEventListener?.('change',motionPreference);
   watch(document.documentElement,{attributes:true,attributeFilter:['lang']},localize);
   watch(document.body,{attributes:true,attributeFilter:['data-atlas-ready']},sync);
   discover();
   if(!status){const observer=watch(document.body,{childList:true},()=>{discover();if(status)observer.disconnect();});}
   localize();sync();
   // No network, image decoding, animation or load event can hold the skip button hostage.
   deadline=setTimeout(finish,Math.max(0,DURATION-(performance.now()-started)));
   root.dataset.splash='earth';
   if(app)app.inert=true;
   function size(){
     width=canvas.clientWidth;height=canvas.clientHeight;if(!width||!height)return;
     scale=Math.min(devicePixelRatio||1,1.75,Math.sqrt(1250000/(width*height)));
     canvas.width=Math.round(width*scale);canvas.height=Math.round(height*scale);
     radius=Math.min(width*.319,height*.386);
     const sky=query('.cs-stars'),ctx=sky.getContext('2d');
     if(ctx){
       const w=sky.width=sky.clientWidth,h=sky.height=sky.clientHeight;
       let seed=1761;
       const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
       for(let i=0;i<w*h/156;i++){
         const x=random()*w,y=random()*h,b=random()**8;
         ctx.fillStyle=i%7===0?'#ffd7a1':i%5===0?'#8dbaf9':'#e6ecff';ctx.globalAlpha=.18+.62*random();
         ctx.beginPath();ctx.arc(x,y,.22+.63*b,0,TAU);ctx.fill();
         if(b>.972){ctx.globalAlpha=.12;ctx.beginPath();ctx.arc(x,y,2.2,0,TAU);ctx.fill();}
       }
     }
     startFrame();
   }
   function startFrame(){if(!done&&!frame&&!document.hidden)frame=requestAnimationFrame(tick);}
   function tick(now){
     frame=0;if(done||document.hidden)return;
     const elapsed=clamp(performance.now()-started,0,DURATION);
     if(elapsed>=DURATION){finish();return;}
     const seconds=Math.ceil((DURATION-elapsed)/1000);
     if(seconds!==remaining){
       remaining=seconds;time.textContent='0:'+String(seconds).padStart(2,'0');
       bar.setAttribute('aria-valuenow',String(15-seconds));
     }
     const delta=last?Math.max(0,now-last):0;
     if(!last||delta>(renderer?.cpu?66:31)||drag){
       fill.style.transform='scaleX('+(elapsed/DURATION)+')';
       if(!paused){motion+=delta;if(!drag)rotation+=delta*.00265;}
       if(renderer&&radius&&(!paused||!last||drag)){
         const phase=-2.63+TAU*motion/DURATION;
         const u=1.365*Math.cos(phase),v=.84*Math.sin(phase)-.12;
         const scene={w:width,h:height,r:radius,scale,x:width*.5,y:height*.5,
           mx:u*.97014-v*.24254,my:u*.24254+v*.97014,mr:.18-.035*Math.sin(phase),
           front:Math.sin(phase)<0,lon:(39+rotation+lon)*rad,lat:clamp(31+lat,-84,84)*rad,
           sun:-.08+.4*Math.sin(motion*TAU/DURATION)};
         renderer.draw(scene);
         root.dataset.longitude=((39+lon+rotation)%360).toFixed(1);
         root.dataset.latitude=(scene.lat/rad).toFixed(1);
       }
       last=now;
     }
     startFrame();
   }
   function connect(){
     canvas.addEventListener('pointerdown',e=>{
       if(done||drag||e.button!==0||!radius)return;
       drag={id:e.pointerId,x:e.clientX,y:e.clientY,lon,lat};canvas.setPointerCapture(e.pointerId);
     });
     canvas.addEventListener('pointermove',e=>{
       if(!drag||e.pointerId!==drag.id)return;
       lon=drag.lon-(e.clientX-drag.x)*90/radius;lat=clamp(drag.lat+(e.clientY-drag.y)*68/radius,-100,60);startFrame();
     });
     const release=e=>{if(e.pointerId===drag?.id){drag=null;last=0;startFrame();}};
     for(const key of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(key,release);
     canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();if(!done)fallback();},{once:true});
   }
   function fallback(){
     if(done||renderer?.cpu)return;
     const fresh=canvas.cloneNode(false);canvas.replaceWith(fresh);canvas=fresh;drag=null;
     connect();resize.disconnect();resize.observe(canvas);size();
     try{renderer=software(canvas,maps);}catch{renderer=null;root.dataset.earthReady='false';}
     last=0;startFrame();
   }
   connect();
   const resize=new ResizeObserver(()=>{last=0;size();});resize.observe(canvas);observers.push(resize);
   size();startFrame();
   const photos=['/assets/globe/earth.jpg','/assets/globe/lights-orbit.jpg','/assets/globe/clouds-orbit.jpg','/assets/globe/moon-orbit.jpg'];
   // Optional textures never delay the first frame of the globe.
   photos.forEach((url,i)=>{
     const img=new Image();maps.push(img);img.decoding='async';
     img.onload=()=>{
       if(done)return;
       if(i===0){
         try{renderer=webgl(canvas,maps);}catch{fallback();}
         root.dataset.earthReady=String(!!renderer);
       }else renderer?.upload?.(i,img);
       last=0;startFrame();
     };
     img.src=url;
   });
 }
 function webgl(canvas,maps){
   const gl=canvas.getContext('webgl',{alpha:true,antialias:false,premultipliedAlpha:false,depth:false,powerPreference:'low-power'});
   if(!gl)throw Error('WebGL');
   const program=gl.createProgram();
   function shader(type,code){
     const s=gl.createShader(type);gl.shaderSource(s,code);gl.compileShader(s);
     if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
     gl.attachShader(program,s);gl.deleteShader(s);
   }
   shader(gl.VERTEX_SHADER,'attribute vec2 position;void main(){gl_Position=vec4(position,0.,1.);}');
   shader(gl.FRAGMENT_SHADER,`precision highp float;
   uniform sampler2D planet,lights,clouds,lunar;
   uniform vec3 globe;
   uniform vec4 moon;
   uniform vec2 rotation;
   uniform float sun;
   const float pi=3.14159265;
   vec2 uv(vec3 p,vec2 a){
     float c=cos(a.y),s=sin(a.y);
     return vec2(fract(.5+(atan(p.x,p.z*c-p.y*s)+a.x)/(2.*pi)),.5+asin(clamp(p.y*c+p.z*s,-1.,1.))/pi);
   }
   void main(){
     vec2 p=(gl_FragCoord.xy-globe.xy)*vec2(1.,-1.)/globe.z;
     float r=length(p);
     vec2 q=(p-moon.xy)/moon.z;
     float m=length(q);
     vec3 light=normalize(vec3(.94,.27,sun));
     if(m<=1.&&(moon.w>0.||r>1.)){
       vec3 n=vec3(q.x,-q.y,sqrt(max(0.,1.-m*m)));
       float lum=texture2D(lunar,uv(n,vec2(.02,-.06))).r;
       float value=.135+1.61*pow(max(0.,dot(light,n)),.46);
       gl_FragColor=vec4(vec3(1.03,1.,.96)*lum*value+vec3(.006,.009,.012),smoothstep(0.,1.25,(1.-m)*moon.z*globe.z));return;
     }
     vec2 arc=vec2(dot(p,vec2(.97014,.24254)),dot(p,vec2(-.24254,.97014))+.12)/vec2(1.365,.84);
     float orbit=(1.-smoothstep(.05,1.06,abs(length(arc)-1.)*globe.z))*(arc.y<0.?.62:.31);
     vec3 gold=vec3(.94,.74,.4);
     if(r>1.){
       float h=(.52*exp(-90.*(r-1.))+.12*exp(-18.*(r-1.)))*(.57+.37*p.x-.11*p.y);
       gl_FragColor=vec4(mix(vec3(.12,.51,1.),gold,orbit/max(.0001,h+orbit)),min(1.,h+orbit));return;
     }
     vec3 n=vec3(p.x,-p.y,sqrt(max(0.,1.-r*r)));
     vec2 st=uv(n,rotation);
     vec3 land=texture2D(planet,st).rgb;
     float radiance=texture2D(lights,st).r;
     float cl=texture2D(clouds,st).r;
     float sea=smoothstep(.04,.20,land.b-land.r);
     float d=dot(light,n);
     float twilight=smoothstep(-.19,.27,d);
     vec3 day=mix(land,land*.79+vec3(.045,.21,.46),sea*.61);
     day=mix(day,vec3(.99,.995,1.),min(.96,cl*1.02));
     day*=.36+.92*pow(max(0.,d),.55);
     vec3 dark=vec3(.005,.016,.034)+land*vec3(.10,.128,.155)+vec3(.14,.20,.28)*cl;
     float b=pow(smoothstep(.025,.36,radiance),.56);
     dark+=mix(vec3(1.,.48,.1),vec3(1.,.84,.52),smoothstep(.29,.75,radiance))*(b*1.43+.45*radiance)*(1.-.29*cl);
     vec3 color=mix(dark,day,twilight);
     vec2 grid=abs(fract(st*vec2(12.,6.)+.5)-.5);
     float lines=1.-smoothstep(0.,1.35,min(grid.x,grid.y)*.52*globe.z);
     color=mix(color,gold,.17*lines*n.z*(1.-twilight));
     color+=vec3(.16,.49,.98)*pow(1.-n.z,3.2)*(.28+.83*twilight);
     color+=vec3(.45,.71,.95)*exp(-185.*(1.-r))*(.32+.46*twilight);
     color+=vec3(.58,.82,1.)*sea*pow(max(0.,dot(n,normalize(light+vec3(0.,0.,1.)))),90.)*.29;
     if(arc.y<0.)color=mix(color,gold,.51*orbit);
     gl_FragColor=vec4(color,1.);
   }`);
   gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('link');
   gl.useProgram(program);
   const buffer=gl.createBuffer(),location=gl.getAttribLocation(program,'position'),at=name=>gl.getUniformLocation(program,name);
   gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
   gl.enableVertexAttribArray(location);gl.vertexAttribPointer(location,2,gl.FLOAT,false,0,0);
   const textures=[];
   gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
   function upload(i,img){
     gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,textures[i]);
     const format=i?gl.LUMINANCE:gl.RGB;
     gl.texImage2D(gl.TEXTURE_2D,0,format,format,gl.UNSIGNED_BYTE,img);
   }
   ['planet','lights','clouds','lunar'].forEach((key,i)=>{
     const t=gl.createTexture();textures.push(t);gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);
     gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
     gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
     gl.uniform1i(at(key),i);
     if(maps[i]?.naturalWidth)upload(i,maps[i]);else gl.texImage2D(gl.TEXTURE_2D,0,gl.LUMINANCE,1,1,0,gl.LUMINANCE,gl.UNSIGNED_BYTE,new Uint8Array([i===3?118:0]));
   });
   const e=at('globe'),m=at('moon'),a=at('rotation'),light=at('sun');
   return {upload,draw(s){
     gl.viewport(0,0,canvas.width,canvas.height);
     gl.uniform3f(e,canvas.width/2,canvas.height/2,s.r*s.scale);
     gl.uniform4f(m,s.mx,s.my,s.mr,s.front?1:0);
     gl.uniform2f(a,s.lon,s.lat);gl.uniform1f(light,s.sun);
     gl.drawArrays(gl.TRIANGLES,0,3);
   },dispose(){
     for(const t of textures)gl.deleteTexture(t);
     gl.deleteBuffer(buffer);gl.deleteProgram(program);
     gl.getExtension('WEBGL_lose_context')?.loseContext();
   }};
 }
 // On devices without WebGL the same longitude/latitude and orbit drive a
 // small CPU-rendered sphere. Texture lookups are bounded by the disc size.
 function software(canvas,maps){
   const ctx=canvas.getContext('2d'),tmp=document.createElement('canvas'),c=tmp.getContext('2d'),atlas=[];
   if(!ctx||!c)throw Error('canvas');
   function upload(i,img){
     const w=tmp.width=img.naturalWidth,h=tmp.height=img.naturalHeight;
     c.drawImage(img,0,0);atlas[i]={px:c.getImageData(0,0,w,h).data,w,h};
   }
   maps.forEach((img,i)=>{if(img.naturalWidth)upload(i,img);});
   const offset=(map,u,v)=>4*((map.w*u|0)+map.w*Math.min(map.h-1,map.h*v|0));
   function disc(s,moon){
     const x=s.x+(moon?s.r*s.mx:0),y=s.y+(moon?s.r*s.my:0),r=moon?s.r*s.mr:s.r;
     const N=Math.ceil(Math.min(moon?92:286,2*r*s.scale));
     tmp.width=tmp.height=N;
     const f=c.createImageData(N,N),pixels=f.data;
     const map=atlas[moon?3:0],cloud=atlas[2],light=atlas[1],cl=moon?1:Math.cos(s.lat),sl=moon?0:Math.sin(s.lat);
     for(let j=0;j<N;j++)for(let i=0;i<N;i++){
       const X=(i+.5)*2/N-1,Y=1-(j+.5)*2/N,d=1-X*X-Y*Y;if(d<0)continue;
       const Z=Math.sqrt(d),u=(2.5+(Math.atan2(X,Z*cl-Y*sl)+(moon?0:s.lon%TAU))/TAU)%1;
       const v=.5-Math.asin(clamp(Y*cl+Z*sl,-1,1))/Math.PI,k=4*(j*N+i),p=map?offset(map,u,v):0;
       const sun=.94*X+.27*Y+s.sun*Z,t=clamp((sun+.17)*2.25,0,1);
       const l=!moon&&light?clamp((light.px[offset(light,u,v)]-5)/62,0,1)*(1-t):0;
       const b=moon?.13+1.5*Math.sqrt(Math.max(0,sun)):.12+t*(.29+.88*Math.sqrt(Math.max(0,sun)));
       const clouds=!moon&&cloud?cloud.px[offset(cloud,u,v)]/255:0;
       for(let a=0;a<3;a++)pixels[k+a]=b*((map?map.px[p+a]:118)*(1-clouds)+clouds*248)+(moon?0:((1-Z)**3*(32+67*a)+l*(a===0?305:a===1?175:46)+5*a));
       pixels[k+3]=255;
     }
     c.putImageData(f,0,0);ctx.drawImage(tmp,x-r,y-r,2*r,2*r);
   }
   return {cpu:true,upload,draw(s){
     ctx.setTransform(s.scale,0,0,s.scale,0,0);ctx.clearRect(0,0,s.w,s.h);
     ctx.beginPath();ctx.ellipse(s.x+.0291*s.r,s.y-.1164*s.r,1.365*s.r,.84*s.r,.245,0,TAU);
     ctx.strokeStyle='#daba7377';ctx.stroke();
     if(!s.front)disc(s,true);disc(s,false);if(s.front)disc(s,true);
   }};
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();
