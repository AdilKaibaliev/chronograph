/* Chronograph · Earth and Moon. Entry is always an explicit action. */
(function chronographSplash() {
 'use strict';
 const TAU=Math.PI*2, rad=Math.PI/180;
 const words={
   en:{brand:'CHRONOGRAPH',subtitle:'Historical atlas',heading:'One planet.<br>Thousands of histories.',enter:'Open atlas',drag:'Drag to rotate Earth',play:'Resume motion',pause:'Pause motion',error:'Could not load the atlas.',retry:'Retry',canvas:'Earth and Moon. Drag to rotate or use the arrow keys. Home resets the view.'},
   ru:{brand:'ХРОНОГРАФ',subtitle:'Исторический атлас',heading:'Одна планета.<br>Тысячи историй.',enter:'Открыть атлас',drag:'Вращайте Землю',play:'Продолжить движение',pause:'Остановить движение',error:'Не удалось загрузить атлас.',retry:'Повторить',canvas:'Земля и Луна. Поворачивайте глобус мышью, пальцем или стрелками. Home возвращает исходный вид.'},
   ky:{brand:'ХРОНОГРАФ',subtitle:'Тарыхый атлас',heading:'Бир планета.<br>Миңдеген тарыхтар.',enter:'Атласты ачуу',drag:'Жерди айлантыңыз',play:'Кыймылды улантуу',pause:'Кыймылды токтотуу',error:'Атлас жүктөлгөн жок.',retry:'Кайталоо',canvas:'Жер жана Ай. Глобусту чычкан, манжа же жебелер менен айлантыңыз. Home баскычы баштапкы көрүнүшкө кайтарат.'}
 };
 const clamp=(x,l,h)=>Math.min(h,Math.max(l,x));
 function language(){
   let saved;try{saved=localStorage.getItem('chronograph.language')}catch{}
   return [new URLSearchParams(location.search).get('lang'),saved,window.chronographRegionalLanguage,document.documentElement.lang,'en'].find(k=>Object.hasOwn(words,k));
 }
 function mount(){
   const root=document.getElementById('atlasBootScreen');
   if(!root)return;
   const app=document.querySelector('.app'), oldInert=app?.inert;
   const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)');
   let done=false,ready=false,lang='',status,retry,renderer,frame=0,last=null,motion=0,dirty=true;
   let paused=!!reduced?.matches,drag=null,lon=0,lat=0,width=0,height=0,scale=1,radius=0,cx=0,cy=0;
   const observers=[],maps=[],query=s=>root.querySelector(s);
   root.dataset.localeOwned='true'; root.dataset.earthReady='false';
   root.removeAttribute('aria-hidden');root.setAttribute('role','region');
   root.innerHTML=`<header class="cs-header"><div class="cs-brand"><img width="52" height="52" src="/logo.svg" alt=""><div><span data-copy="brand"></span><small data-copy="subtitle"></small></div></div></header>
   <div class="cs-copy"><h1 data-copy="heading"></h1>
     <div class="cs-controls">
       <button type="button" class="cs-enter"><span data-copy="enter"></span><svg viewBox="0 0 26 18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 9h21m-7-7 7 7-7 7"/></svg></button>
       <span class="cs-drag"><svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="16" cy="16" r="12"/><ellipse cx="16" cy="16" rx="5.2" ry="12"/><path d="M4 16h24M6 9.5Q16 14 26 9.5M6 22.5Q16 18 26 22.5"/></svg><span data-copy="drag"></span></span>
     </div></div>
   <canvas class="cs-sphere cs-earth" role="group" tabindex="0"></canvas>
   <footer class="cs-foot"><button type="button" class="cs-motion"><svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path/></svg></button>
     <span class="cs-credits">NASA · JPL · LRO · ESA/Gaia</span>
     <div class="cs-status"><span role="status" aria-live="polite"></span><button type="button" class="cs-retry" data-copy="retry" hidden></button></div>
   </footer>`;
   let canvas=query('.cs-sphere');
   const turn=query('.cs-motion'),enter=query('.cs-enter'),again=query('.cs-retry');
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
     canvas.setAttribute('aria-label',copy.canvas);
     if(retry)query('.cs-status span').textContent=copy.error;
     motionLabel();
   }
   function finish(event){
     if(done)return;
     releaseAtlas();
     done=true;cancelAnimationFrame(frame);
     for(const item of observers)item.disconnect();
     document.removeEventListener('keydown',keys,true);
     document.removeEventListener('visibilitychange',visibility);
     reduced?.removeEventListener?.('change',motionPreference);
     // Keyboard users need the focus handoff. A pointer click need not
     // synchronously lay out a newly revealed globe just to focus it.
     const focus=!event?.detail&&root.contains(document.activeElement);
     for(const img of maps)img.onload=img.onerror=null;
     if(app)app.inert=oldInert;
     root.remove();
     if(window.CHRONOGRAPH_SPLASH===api)delete window.CHRONOGRAPH_SPLASH;
     renderer?.dispose?.();renderer=null;
     if(focus&&ready){
       const target=document.querySelector('#atlasGlobeStage:not([hidden]) #atlasGlobeMap')||document.querySelector('#yearSlider');
       target?.focus({preventScroll:true});
     }
   }
   function setReady(){
     if(done||ready)return;
     ready=true;retry=null;root.dataset.state='ready';again.hidden=true;query('.cs-status span').textContent='';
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
     if(e.target===enter||e.target===turn||e.target===again||e.target?.closest?.('#atlasClock'))return;
     if(e.target===canvas){
       const d={ArrowLeft:[-14,0],ArrowRight:[14,0],ArrowUp:[0,9],ArrowDown:[0,-9]}[e.key];
       if(d){lon+=d[0];lat=clamp(lat+d[1],-120,120);}
       else if(e.key==='Home'){lon=lat=0;}
       else if(e.key===' '||e.key==='Enter')turn.click();
       else if(e.key==='Tab')return;
       e.preventDefault();dirty=true;startFrame();
     }
     if(!e.altKey&&!e.ctrlKey&&!e.metaKey&&e.key!=='Tab')e.stopPropagation();
   }
   function motionPreference(){paused=reduced.matches;motionLabel();last=null;dirty=true;startFrame();}
   function visibility(){last=null;dirty=true;if(document.hidden){cancelAnimationFrame(frame);frame=0;}else startFrame();}
   // Let the atlas use the connection immediately on entry, on image error
   // or once the first texture is present. The loader also caps the wait.
   let releaseAtlas;
   const firstTexture=new Promise(resolve=>{releaseAtlas=resolve;});
   const api={ready:setReady,error:fail,firstTexture};
   window.CHRONOGRAPH_SPLASH=api;
   enter.addEventListener('click',finish);
   again.addEventListener('click',()=>{const action=retry;again.disabled=true;action?.();});
   turn.addEventListener('click',()=>{paused=!paused;last=null;dirty=true;motionLabel();startFrame();});
   document.addEventListener('keydown',keys,true);
   document.addEventListener('visibilitychange',visibility);
   reduced?.addEventListener?.('change',motionPreference);
   watch(document.documentElement,{attributes:true,attributeFilter:['lang']},localize);
   document.getElementById('atlasLocale')?.addEventListener('load',localize,{once:true});
   watch(document.body,{attributes:true,attributeFilter:['data-atlas-ready']},sync);
   discover();
   if(!status){const observer=watch(document.body,{childList:true},()=>{discover();if(status)observer.disconnect();});}
   localize();sync();
   root.dataset.splash='earth';
   if(app)app.inert=true;
   function size(){
     width=canvas.clientWidth;height=canvas.clientHeight;if(!width||!height)return;
     scale=Math.min(devicePixelRatio||1,1.75,Math.sqrt(1250000/(width*height)));
     // Even assigning the same size clears a canvas on the first ResizeObserver callback.
     const w=Math.round(width*scale),h=Math.round(height*scale);
     if(canvas.width!==w)canvas.width=w;
     if(canvas.height!==h)canvas.height=h;
     const tall=width<=height;
     cx=width*(tall?.50:.705);cy=height*(tall?.538:.5);
     radius=tall?Math.min(width*.327,height*.174):Math.min(width*.184,height*.354);
     dirty=true;startFrame();
   }
   const photos=['/assets/globe/earth.jpg','/assets/globe/lights-orbit.jpg','/assets/globe/clouds-orbit.jpg','/assets/globe/moon-orbit.jpg','/assets/globe/milky-way.jpg'];
   let optionalPending=photos.length-1,firstDrawAt=null;
   function startFrame(){if(!done&&!frame&&!document.hidden)frame=requestAnimationFrame(tick);}
   function tick(now){
     frame=0;if(done||document.hidden)return;
     // Coalesce nearly simultaneous texture arrivals into the first real
     // scene. A stalled optional image must never block the globe or entry.
     if(renderer&&root.dataset.earthReady!=='true'&&optionalPending){
       if(firstDrawAt===null)firstDrawAt=now;
       if(now-firstDrawAt<120){startFrame();return;}
     }
     const delta=last===null?0:Math.max(0,now-last);
     if(dirty||!paused&&delta>=(renderer?.cpu?67:31)){
       if(!paused)motion+=delta*.36;
       last=now;dirty=false;
       if(renderer&&radius){
         const scene=viewAt(motion,lon,lat);
         renderer.draw({...scene,w:width,h:height,r:radius*scene.zoom,scale,x:cx,y:cy});
         if(root.dataset.earthReady!=='true')root.dataset.earthReady='true';
       }
     }
     if(!paused&&renderer)startFrame();
   }
   function connect(){
     canvas.addEventListener('pointerdown',e=>{
       if(done||drag||e.button!==0||!radius)return;
       drag={id:e.pointerId,x:e.clientX,y:e.clientY,lon,lat};canvas.setPointerCapture(e.pointerId);
     });
     canvas.addEventListener('pointermove',e=>{
       if(!drag||e.pointerId!==drag.id)return;
       lon=drag.lon-(e.clientX-drag.x)*90/radius;lat=clamp(drag.lat+(e.clientY-drag.y)*68/radius,-120,120);dirty=true;startFrame();
     });
     const release=e=>{if(e.pointerId===drag?.id){drag=null;dirty=true;startFrame();}};
     for(const key of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(key,release);
     canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();if(!done)fallback();},{once:true});
   }
   function fallback(){
     if(done||renderer?.cpu)return;
     root.dataset.earthReady='false';
     const fresh=canvas.cloneNode(false);canvas.replaceWith(fresh);canvas=fresh;drag=null;
     connect();resize.disconnect();resize.observe(canvas);size();
     try{renderer=software(canvas,maps);}catch{renderer=null;}
     last=null;dirty=true;startFrame();
   }
   connect();
   const resize=new ResizeObserver(()=>{last=null;dirty=true;size();});resize.observe(canvas);observers.push(resize);
   size();startFrame();
   photos.forEach((url,i)=>{
     const img=new Image();maps.push(img);img.decoding='async';
     img.onload=()=>{
       if(done)return;
       if(i===0){
         releaseAtlas();
         try{renderer=webgl(canvas,maps);}catch{fallback();}
       }else{
         optionalPending--;
         renderer?.upload?.(i,img);
       }
       last=null;dirty=true;startFrame();
     };
     if(i===0){img.fetchPriority='high';img.onerror=releaseAtlas;}
     else img.onerror=()=>{if(!done){optionalPending--;startFrame();}};
     img.src=url;
   });
 }
 // ICRF axes, kilometres and seconds. Initial states from JPL Horizons DE441,
 // geocentric vectors at 2025-09-29 01:00 TDB. See sky-sources.json.
 const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
 const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 const unit=a=>{const len=Math.hypot(...a);return a.map(x=>x/len);};
 const combine=(a,b,c,d)=>a.map((v,i)=>v*b+c[i]*d);
 const north=[0,0,1],earthRadius=6371.0084,moonRadius=1737.4;
 function lunarTrajectory(){
   const p=[-33857.291119,-351077.787275,-191945.966526],v=[.972321800115,-.049758479883,-.005692315451];
   const mu=398600.435507+4902.800118,r=Math.hypot(...p);
   const h=cross(p,v),ecc=combine(cross(v,h),1/mu,p,-1/r);
   const e=Math.hypot(...ecc),a=1/(2/r-dot(v,v)/mu),n=Math.sqrt(mu/(a*a*a));
   const first=unit(ecc),second=unit(cross(h,first));
   const start=Math.atan2(dot(p,v)/Math.sqrt(mu*a),1-r/a);
   const mean=start-e*Math.sin(start);
   return seconds=>{
     const m=(mean+n*seconds)%TAU;
     let anomaly=m;
     for(let j=0;j<4;j++)anomaly-=(anomaly-e*Math.sin(anomaly)-m)/(1-e*Math.cos(anomaly));
     return combine(first,a*(Math.cos(anomaly)-e),second,a*Math.sqrt(1-e*e)*Math.sin(anomaly));
   };
 }
 const moonAt=lunarTrajectory();
 const sun0=unit([-149104732.188,-13895270.621,-6022964.545]);
 const orbitPole=unit(cross(sun0,[3.50436007,-27.08935926,-11.74258632])),sun90=cross(orbitPole,sun0);
 // Virtual tracking shot. The Moon's apparent position and size follow the
 // camera projection. Moving the globe by hand never changes orbital time.
 function viewAt(seconds,turn,tilt){
   const days=seconds/86400,age=days*240;
   const moon=moonAt(seconds),dir=unit(moon),away=dir.map(x=>-x);
   const east=unit(cross(north,away)),up=cross(away,east);
   const travel=1-Math.exp(-age/28),lean=Math.sin(turn*rad),pitch=Math.sin(tilt*rad);
   const x=-.020-.009*travel-.003*lean, y=.030-.006*travel+.002*pitch;
   const back=unit(combine(combine(away,1,east,x),1,up,y));
   const right=unit(cross(north,back)),top=cross(back,right);
   const roll=(4.5+8.5*(1-Math.exp(-age/12))+2.6*Math.sin(age*.053)+5.8*lean+2*pitch)*rad;
   const X=combine(right,Math.cos(roll),top,-Math.sin(roll)),Y=cross(back,X);
   const inView=a=>[dot(a,X),dot(a,Y),dot(a,back)];
   const distance=82-8*travel+1.7*Math.sin(age*.049);
   const f=Math.sqrt(distance*distance-1),p=inView(moon);
   const depth=distance*earthRadius-p[2];
   const annual=TAU*days/365.256;
   const sun=inView(combine(sun0,Math.cos(annual),sun90,Math.sin(annual)));
   const meridian=22.4321685*rad+TAU*days/.99726968;
   const moonNorth=inView(orbitPole);
   return {
     mx:f*p[0]/depth,my:f*p[1]/depth,mr:f*moonRadius/Math.sqrt(depth*depth-moonRadius*moonRadius),
     moonAngle:Math.atan2(-moonNorth[0],moonNorth[1]),axis:roll,
     lon:Math.atan2(back[1],back[0])-meridian+turn*rad,
     lat:clamp(Math.asin(back[2])+tilt*rad,-1.54,1.54),
     sun,eye:[...X,...Y,...back],cloudShift:days*.012,
     zoom:1+.057*travel-.012*Math.sin(age*.049),skyFocus:2.65-.29*travel+.09*lean
   };
 }
 // Place the diffuse Gaia panorama and fine point highlights in the same
 // celestial coordinates, so they stay together across a pan and the RA seam.
 function makeSky(photo,edge){
   const tile=document.createElement('canvas'),w=tile.width=Math.min(edge,3072),h=tile.height=w/2;
   const c=tile.getContext('2d',{alpha:false});
   c.drawImage(photo,0,0,w,h);
   let seed=826541;
   const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
   const palette=['#fff4db','#bed9ff','#ffce92','#e9f2ff','#d7e3ff'];
   for(let i=0;i<21000;i++){
     const x=random()*w,y=(.5+Math.asin(2*random()-1)/Math.PI)*h,p=random()**14;
     c.fillStyle=palette[i%5];c.globalAlpha=.28+.71*random();
     const r=.27+p*.94;
     c.fillRect(x-r*.5,y-r*.5,r,r);
     if(p>.89){c.globalAlpha=.18;c.fillRect(x-1.3,y-1.3,2.6,2.6);}
   }
   return tile;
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
   uniform sampler2D planet,lights,clouds,lunar,sky,stars;
   uniform vec3 globe,sun;
   uniform vec4 moon,rotation;
   uniform mat3 camera;
   uniform vec2 weather;
   const float pi=3.14159265;
   vec2 uv(vec3 p,vec2 a){
     float c=cos(a.y),s=sin(a.y);
     return vec2(fract(.5+(atan(p.x,p.z*c-p.y*s)+a.x)/(2.*pi)),.5+asin(clamp(p.y*c+p.z*s,-1.,1.))/pi);
   }
   vec3 aligned(vec3 n,float angle){
     float c=cos(angle),s=sin(angle);
     return vec3(c*n.x+s*n.y,c*n.y-s*n.x,n.z);
   }
   vec3 heavens(vec2 p){
     vec3 ray=normalize(camera*vec3(p,-weather.x));
     vec2 st=vec2(fract(.5-atan(ray.y,ray.x)/(2.*pi)),.5+asin(clamp(ray.z,-1.,1.))/pi);
     vec3 dust=texture2D(sky,st).rgb;
     vec3 faint=max(dust-vec3(.095,.087,.078),vec3(0.));
     // Two densities on the sky sphere keep distant stars sharp when panning.
     vec3 detail=texture2D(stars,st*vec2(5.,2.5)).rgb;
     vec3 fine=texture2D(stars,st*vec2(12.,6.)+.23).rgb;
     float grain=detail.b+fine.b-1.;
     vec3 field=faint*(vec3(.76,.86,1.)+.36*faint)*max(.44,1.+grain*.39);
     vec3 points=vec3(1.,.925,.79)*detail.r+vec3(.72,.86,1.)*detail.g+vec3(.68,.78,1.)*(fine.r+fine.g)*.62;
     return vec3(.004,.011,.026)+field+points*(.89+faint.r);
   }
   void main(){
     vec2 p=(gl_FragCoord.xy-globe.xy)/globe.z;
     float r=length(p);
     vec3 light=sun;
     if(r>1.){
       vec2 q=(p-moon.xy)/moon.z;
       float m=length(q);
       vec3 background=heavens(p);
       if(m<1.){
         vec3 n=vec3(q,sqrt(max(0.,1.-m*m)));
         float albedo=texture2D(lunar,uv(aligned(n,moon.w),vec2(0.))).r;
         float incidence=max(0.,dot(n,light));
         float disk=.052+1.44*incidence/(incidence+.62*n.z+.055)+.50*incidence;
         vec3 moonColor=vec3(.003,.006,.011)+vec3(1.02,.995,.946)*albedo*disk;
         background=mix(background,moonColor,smoothstep(0.,1.15,(1.-m)*moon.z*globe.z));
       }
       float edge=smoothstep(-.23,.68,dot(vec3(p/r,0.),light));
       float a=(.63*exp(-135.*(r-1.))+.107*exp(-28.*(r-1.)))*(.085+.915*edge);
       gl_FragColor=vec4(background+vec3(.18,.53,1.)*a,1.);return;
     }
     vec3 n=vec3(p,sqrt(max(0.,1.-r*r)));
     vec2 st=uv(aligned(n,rotation.z),rotation.xy);
     vec3 land=texture2D(planet,st).rgb;
     float radiance=texture2D(lights,st).r;
     vec2 drift=vec2(fract(st.x-weather.y),st.y);
     float cl=texture2D(clouds,drift).r;
     float sea=smoothstep(.04,.20,land.b-land.r);
     float d=dot(light,n);
     float twilight=smoothstep(-.145,.21,d);
     vec3 day=mix(land,land*.84+vec3(.025,.143,.34),sea*.60);
     float shadow=texture2D(clouds,drift+light.xy*.0018).r;
     day*=1.-.28*shadow;
     day=mix(day,vec3(.995,.996,1.),min(.975,cl*1.08));
     day*=.37+.87*pow(max(0.,d),.52);
     vec3 dark=vec3(.002,.008,.019)+land*vec3(.075,.112,.135)+vec3(.086,.13,.205)*cl;
     float b=pow(smoothstep(.025,.40,radiance),.57);
     dark+=mix(vec3(1.,.47,.105),vec3(1.,.83,.51),smoothstep(.31,.78,radiance))*(b*1.18+.44*radiance)*(1.-.41*cl);
     vec3 color=mix(dark,day,twilight);
     color+=vec3(.17,.425,.87)*pow(1.-n.z,3.05)*(.18+.96*twilight);
     color+=vec3(.51,.76,1.)*exp(-214.*(1.-r))*(.16+.58*twilight);
     color+=vec3(.88,.90,1.)*sea*(1.-cl)*pow(max(0.,dot(n,normalize(light+vec3(0.,0.,1.)))),86.)*.36;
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
     if(i===4)img=makeSky(img,gl.getParameter(gl.MAX_TEXTURE_SIZE));
     const format=i>0&&i<4?gl.LUMINANCE:gl.RGB;
     gl.texImage2D(gl.TEXTURE_2D,0,format,format,gl.UNSIGNED_BYTE,img);
   }
   ['planet','lights','clouds','lunar','sky'].forEach((key,i)=>{
     const t=gl.createTexture();textures.push(t);gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);
     gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
     gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
     gl.uniform1i(at(key),i);
     if(maps[i]?.naturalWidth)upload(i,maps[i]);else gl.texImage2D(gl.TEXTURE_2D,0,gl.LUMINANCE,1,1,0,gl.LUMINANCE,gl.UNSIGNED_BYTE,new Uint8Array([i===3?118:0]));
   });
   // A repeatable, fixed sky tile. Red and green hold warm and cool stars,
   // blue holds low-amplitude stellar dust. It is never regenerated per frame.
   const N=1024,grain=new Uint8Array(N*N*3),starTexture=gl.createTexture();
   let seed=801231;
   const next=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
   for(let i=2;i<grain.length;i+=3){
     seed=(Math.imul(1664525,seed)+1013904223)>>>0;grain[i]=seed>>>24;
   }
   for(let i=0;i<6900;i++){
     const index=3*Math.floor(next()*(N*N))+(next()<.55?0:1);
     grain[index]=45+209*next()**2;
   }
   gl.activeTexture(gl.TEXTURE5);gl.bindTexture(gl.TEXTURE_2D,starTexture);
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,N,N,0,gl.RGB,gl.UNSIGNED_BYTE,grain);
   gl.generateMipmap(gl.TEXTURE_2D);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
   gl.uniform1i(at('stars'),5);textures.push(starTexture);
   const e=at('globe'),m=at('moon'),a=at('rotation'),light=at('sun'),cam=at('camera'),w=at('weather');
   return {upload,draw(s){
     gl.viewport(0,0,canvas.width,canvas.height);
     gl.uniform3f(e,s.x*s.scale,canvas.height-s.y*s.scale,s.r*s.scale);
     gl.uniform4f(m,s.mx,s.my,s.mr,s.moonAngle);
     gl.uniform4f(a,s.lon,s.lat,s.axis,0);gl.uniform3fv(light,s.sun);
     gl.uniformMatrix3fv(cam,false,s.eye);gl.uniform2f(w,s.skyFocus,s.cloudShift);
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
   let sky;
   const ctx=canvas.getContext('2d'),tmp=document.createElement('canvas'),c=tmp.getContext('2d'),atlas=[];
   if(!ctx||!c)throw Error('canvas');
   function upload(i,img){
     if(i===4){sky=makeSky(img,2048);return;}
     const w=tmp.width=img.naturalWidth,h=tmp.height=img.naturalHeight;
     c.drawImage(img,0,0);atlas[i]={px:c.getImageData(0,0,w,h).data,w,h};
   }
   maps.forEach((img,i)=>{if(img.naturalWidth)upload(i,img);});
   const offset=(map,u,v)=>4*((map.w*u|0)+map.w*Math.min(map.h-1,map.h*v|0));
   function disc(s,moon){
     const x=s.x+(moon?s.r*s.mx:0),y=s.y-(moon?s.r*s.my:0),r=moon?s.r*s.mr:s.r;
     const N=Math.ceil(Math.min(moon?92:286,2*r*s.scale));
     tmp.width=tmp.height=N;
     const f=c.createImageData(N,N),pixels=f.data;
     const map=atlas[moon?3:0],cloud=atlas[2],light=atlas[1],cl=moon?1:Math.cos(s.lat),sl=moon?0:Math.sin(s.lat);
     const angle=moon?s.moonAngle:s.axis,ca=Math.cos(angle),sa=Math.sin(angle);
     for(let j=0;j<N;j++)for(let i=0;i<N;i++){
       const nx=(i+.5)*2/N-1,ny=1-(j+.5)*2/N,X=ca*nx+sa*ny,Y=ca*ny-sa*nx,d=1-X*X-Y*Y;if(d<0)continue;
       const Z=Math.sqrt(d),u=(2.5+(Math.atan2(X,Z*cl-Y*sl)+(moon?0:s.lon%TAU))/TAU)%1;
       const v=.5-Math.asin(clamp(Y*cl+Z*sl,-1,1))/Math.PI,k=4*(j*N+i),p=map?offset(map,u,v):0;
       const sun=s.sun[0]*nx+s.sun[1]*ny+s.sun[2]*Z,t=clamp((sun+.17)*2.25,0,1);
       const l=!moon&&light?clamp((light.px[offset(light,u,v)]-5)/62,0,1)*(1-t):0;
       const b=moon?.13+1.5*Math.sqrt(Math.max(0,sun)):.12+t*(.29+.88*Math.sqrt(Math.max(0,sun)));
       const clouds=!moon&&cloud?cloud.px[offset(cloud,(1+u-s.cloudShift%1)%1,v)]/255:0;
       for(let a=0;a<3;a++)pixels[k+a]=b*((map?map.px[p+a]:118)*(1-clouds)+clouds*248)+(moon?0:((1-Z)**3*(32+67*a)+l*(a===0?305:a===1?175:46)+5*a));
       pixels[k+3]=255;
     }
     c.putImageData(f,0,0);ctx.drawImage(tmp,x-r,y-r,2*r,2*r);
   }
   return {cpu:true,upload,draw(s){
     ctx.setTransform(s.scale,0,0,s.scale,0,0);ctx.clearRect(0,0,s.w,s.h);
     if(sky){
       const distance=s.r*s.skyFocus,span=distance*TAU;
       const ra=Math.atan2(-s.eye[7],-s.eye[6])/TAU,dec=Math.asin(-s.eye[8]);
       const x=(ra-.5)*span,y=-(Math.PI/2+dec)*distance;
       ctx.save();ctx.translate(s.x,s.y);ctx.rotate(-s.axis);ctx.globalAlpha=.68;
       for(let i=-1;i<=2;i++)ctx.drawImage(sky,x+i*span,y,span,span*.5);
       ctx.restore();
     }
     disc(s,true);disc(s,false);
   }};
 }
 if(document.readyState==='loading'&&!document.getElementById('atlasBootScreen'))document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();
