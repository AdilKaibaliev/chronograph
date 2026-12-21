/* Echo of Centuries. The tower runs on the audio clock, independently of the historical timeline. */
(function chronographClock(){
 'use strict';
 const url='/assets/globe/echo-clock.mp3';
 const Audio=window.AudioContext||window.webkitAudioContext;
 if((!Audio&&!window.Audio)||window.self!==window.top)return;
 const words={
  en:['Unmute sound','Mute sound','Volume','Clock volume','Retry clock sound','Clock sound unavailable','Sound starts on your first interaction.'],
  ru:['Включить звук','Отключить звук','Громкость','Громкость часов','Повторить загрузку звука','Звук часов недоступен','Звук начнётся при первом действии на странице.'],
  ky:['Үндү күйгүзүү','Үндү өчүрүү','Үн деңгээли','Сааттын үнүнүн деңгээли','Үндү кайра жүктөө','Сааттын үнү жеткиликсиз','Экранды биринчи басканда үн чыгат.']
 };
 const byId=id=>document.getElementById(id);
 const storageKey='chronograph.clock.v1';
 const firstTouch={en:'Touch Earth to hear the clock',ru:'Коснитесь Земли, чтобы услышать часы',ky:'Сааттын үнүн угуу үчүн Жерге тийиңиз'};
 function mount(){
  let splash=byId('atlasBootScreen');
  const header=splash?.querySelector('.cs-header'),enter=splash?.querySelector('.cs-enter'),brand=document.querySelector('.topbar .atlas-brand-group');
  if(!header||!enter||!brand||byId('atlasClock'))return;
  let volume=65,enabled=true;
  try{
   const saved=JSON.parse(localStorage.getItem(storageKey));
   // Start each new visit with sound requested. Keep mute for the lifetime
   // of this page, including backgrounding and switching views.
   if(Number.isInteger(saved?.volume)&&saved.volume>0&&saved.volume<=100)volume=saved.volume;
  }catch{}
  function save(){try{localStorage.setItem(storageKey,JSON.stringify({volume}))}catch{}}
  const box=document.createElement('div');
  box.id='atlasClock';box.dataset.localeOwned='true';
  box.innerHTML='<button type="button" class="echo-toggle"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3Z"/><path class="echo-on" d="M15.5 8.5a5 5 0 0 1 0 7M18 5a9 9 0 0 1 0 14"/><path class="echo-off" d="m16 10 5 5m0-5-5 5"/></svg><span></span></button>'
   +'<button type="button" class="echo-expand" aria-expanded="false" aria-controls="echoLevel"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4 6 4 4 4-4"/></svg></button>'
   +'<div id="echoLevel" hidden><label><span></span><output aria-hidden="true"></output><input id="echoVolume" type="range" min="0" max="100" step="1"></label></div><span class="echo-status" id="echoStatus" role="status"></span>';
  const get=s=>box.querySelector(s),toggle=get('.echo-toggle'),expand=get('.echo-expand'),level=get('#echoLevel'),slider=get('#echoVolume');
  toggle.setAttribute('aria-describedby','echoStatus');
  let context,source,master,tone,filter,prepared,decoded,loading=false,failed=false,mode='',inside=false,ready=false,leaving=false;
  let media=null,mediaURL='',mediaLive=false,mediaPending=false,mediaGain=1,attempt=0,nativeOnly=!Audio;
  const audible=()=>enabled&&!offscreen()&&(mediaLive||Boolean(source&&context?.state==='running'));
  function label(){
   const lang=words[splash?.lang]?splash.lang:words[document.documentElement.lang]?document.documentElement.lang:'en';
   const copy=words[lang],active=audible();
   const waiting=enabled&&!failed&&!active&&!loading;
   // The button changes the visitor's preference, even before the browser
   // grants playback. Only a running player gets the sound waves.
   const action=failed?copy[4]:enabled?copy[1]:copy[0];
   box.dataset.state=failed?'error':!enabled?'muted':active?'playing':loading?'loading':'waiting';
   toggle.title=waiting?action+' · '+copy[6]:action;toggle.setAttribute('aria-label',action);
   get('.echo-toggle span').textContent=action;
   expand.title=copy[2];expand.setAttribute('aria-label',copy[2]);
   get('label span').textContent=copy[3];slider.setAttribute('aria-label',copy[3]);
   slider.value=String(enabled?volume:0);
   get('output').textContent=slider.value+'%';
   get('.echo-status').textContent=failed?copy[5]:waiting?(splash?firstTouch[lang]:copy[6]):'';
  }
  function fold(open){level.hidden=!open;expand.setAttribute('aria-expanded',String(open))}
  function mix(){
   const visible=id=>byId(id)?.hidden===false;
   const pressed=id=>byId(id)?.getAttribute('aria-pressed')==='true';
   const future=document.body.classList.contains('future-mode');
   const play=future?pressed('futurePlay')||pressed('futureScenePlay'):pressed('playBtn');
   const modal=byId('modal')?.classList.contains('show');
   const card=(!future&&(visible('panel-selection')||visible('panel-sources')||
    visible('panel-compare')&&(visible('worldAreaDetail')||visible('worldEventDetail')||!!document.querySelector('#worldCards .world-card.selected'))));
   const reading=inside||document.activeElement?.closest?.('.side-card,#futurePanel');
   const next=splash?'intro':modal?'reading':play?'playback':card||reading?'reading':'atlas';
   if(mode===next&&tone)return;
   mode=next;box.dataset.mode=mode;
   const [gain,cut,handoff]={intro:[1,8200,.08],atlas:[.50,5400,.45],reading:[.20,3200,.25],playback:[.64,6100,.35]}[mode];
   mediaGain=gain;if(media)levelChange();
   if(!tone)return;
   // Entering the atlas can be the first allowed gesture. Do not lose the
   // opening beat in a long fade from zero when playback starts there.
   if(!source){tone.gain.value=gain;filter.frequency.value=cut;}
   else{
    tone.gain.setTargetAtTime(gain,context.currentTime,handoff);
    filter.frequency.setTargetAtTime(cut,context.currentTime,handoff);
   }
  }
  function watchAtlas(){
   if(ready||document.body.dataset.atlasReady!=='true')return;
   ready=true;boot.disconnect();
   // Observe changes to controls and open cards. Never observe the map or the year itself.
   const ui=new MutationObserver(mix);
   for(const id of ['playBtn','futurePlay','futureScenePlay','modal','panel-selection','panel-sources','panel-compare','worldAreaDetail','worldEventDetail']){
    const el=byId(id);if(el)ui.observe(el,{attributes:true,attributeFilter:[id==='modal'?'class':id.endsWith('Play')||id==='playBtn'?'aria-pressed':'hidden']});
   }
   const cards=byId('worldCards');if(cards)ui.observe(cards,{childList:true});
   for(const el of document.querySelectorAll('.side-card,#futurePanel')){
    el.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch'){inside=true;mix()}});
    el.addEventListener('pointerleave',()=>{inside=false;mix()});
    el.addEventListener('focusin',mix);el.addEventListener('focusout',()=>queueMicrotask(mix));
   }
   for(const id of ['futureBtn','atlasBtn'])byId(id)?.addEventListener('click',()=>{inside=false;mix()});
   mix();
  }
  function offscreen(){return document.hidden||leaving}
  function levelChange(){
   if(media)media.volume=enabled&&!offscreen()?mediaGain*volume/100:0;
   if(!master)return;
   master.gain.setTargetAtTime(enabled&&!offscreen()?volume/100:0,context.currentTime,.019);
  }
  function error(){
   prepared=decoded=null;loading=false;failed=true;label();
   if(context?.state==='running')context.suspend().catch(()=>{});
  }
  function pauseMedia(release=false){
   if(!media)return;
   ++attempt;mediaPending=mediaLive=false;media.pause();
   if(release){URL.revokeObjectURL(mediaURL);mediaURL='';media=null;}
  }
  // HTML media can be available while a Web Audio context is suspended.
  // Both paths use one file and obey the browser's playback permissions.
  function playMedia(){
   if(!media||mediaLive||mediaPending||failed||!enabled||offscreen()||context?.state==='running')return;
   if(source){
    // A queued loop never left the suspended context. Retire it before
    // trying the native player so a late resume cannot play two clocks.
    source.stop();master.disconnect();source=master=tone=filter=null;
   }
   const seq=++attempt;mediaPending=true;levelChange();
   const denied=e=>{
    if(seq!==attempt)return;
    mediaPending=false;
    if(!context&&e?.name!=='NotAllowedError'){pauseMedia(true);error();return;}
    label();
   };
   try{Promise.resolve(media.play()).then(()=>{
    if(seq!==attempt)return;
    mediaPending=false;
    if(!enabled||offscreen()||source||context?.state==='running'){pauseMedia();return;}
    mediaLive=!media.paused;label();
   },denied);}catch(e){denied(e);}
  }
  function nativePlayer(bytes){
   if(!media&&window.Audio&&window.URL?.createObjectURL){
    mediaURL=URL.createObjectURL(new Blob([bytes],{type:'audio/mpeg'}));
    media=new window.Audio(mediaURL);media.loop=true;
    media.onpause=()=>{if(media?.paused&&mediaLive){mediaLive=false;label();}};
    media.onerror=()=>{if(nativeOnly&&media){pauseMedia(true);error();}};
   }
   playMedia();
  }
  function prepare(){
   if(!prepared)prepared=(async()=>{
    const signal=window.AbortSignal?.timeout?.(18000);
    const res=await fetch(url,{signal,priority:'high'});
    if(!res.ok)throw Error('Clock audio');
    const bytes=await res.arrayBuffer();
    if(context?.state!=='running')nativePlayer(bytes);
    if(!context)return null;
    // A native player may be usable even when the audio-context decoder
    // cannot read this MP3. Retain a copy until decoding has succeeded.
    try{decoded=await context.decodeAudioData(bytes.slice(0));return decoded;}
    catch{
     const old=context;context=null;nativeOnly=true;
     if(old){old.onstatechange=null;old.close?.().catch(()=>{});}
     nativePlayer(bytes);return null;
    }
   })().catch(()=>null);
   return prepared;
  }
  async function load(gesture=false){
   if(!context||context.state!=='running'&&!(gesture&&decoded)||loading||failed||!enabled||offscreen())return;
   if(mediaLive){context.suspend().catch(()=>{});return}
   if(source){
    if(context.state==='running'){pauseMedia(true);prepared=decoded=null;}
    levelChange();label();return;
   }
   loading=true;label();
   try{
    const buffer=decoded||await prepare();
    if(!buffer&&nativeOnly&&media){loading=false;label();return;}
    if(!buffer)throw Error('Clock audio');
    if(!enabled||offscreen()||!gesture&&context.state!=='running'){loading=false;label();return}
    // Guard samples preserve the reverb at both ends. The loop spans exactly
    // twelve seconds regardless of MP3 priming and the device sample rate.
    const sr=buffer.sampleRate,at=Math.round(sr*.13),end=at+12*sr,blend=Math.round(sr*.052);
    if(buffer.length<end+blend)throw Error('Incomplete clock loop');
    for(let ch=0;ch<buffer.numberOfChannels;ch++){
     const a=buffer.getChannelData(ch);
     for(let i=0;i<blend;i++){
      const k=.5-.5*Math.cos(Math.PI*i/(blend-1));
      a[at+i]=a[end+i]*(1-k)+a[at+i]*k;
     }
    }
    if(context.state==='running'){pauseMedia(true);prepared=decoded=null;}
    const player=context.createBufferSource();
    player.buffer=buffer;player.loop=true;player.loopStart=at/sr;player.loopEnd=end/sr;
    master=context.createGain();master.gain.value=0;
    tone=context.createGain();tone.gain.value=0;
    filter=context.createBiquadFilter();filter.type='lowpass';filter.Q.value=-2;
    player.connect(filter);filter.connect(tone);tone.connect(master);master.connect(context.destination);
    mode='';mix();levelChange();player.start(0,player.loopStart);source=player;loading=false;label();
   }catch{error()}
  }
  function start(gesture){
   if(!enabled||offscreen()||failed)return;
   try{
    if(mediaLive)return;
    if(!context&&!nativeOnly){
     try{context=new Audio();}catch{nativeOnly=true;}
     if(!context&&!window.Audio){error();return;}
    }
    if(context&&!context.onstatechange){
     context.onstatechange=()=>{if(context.state==='running'){
       if(offscreen()||!enabled||failed)context.suspend().catch(()=>{});else load();
     }else if(enabled&&!failed&&!offscreen())label();};
    }
    if(!source)prepare().then(buffer=>{if(!buffer&&!media&&!source&&!failed&&enabled&&!offscreen())error()});
    if(!context){if(gesture)playMedia();return}
    if(context.state==='running'){load();return}
    // A blocked resume can stay pending until a trusted input. It must never
    // delay the intro, the main loader, or the visitor's first interaction.
    context.resume().then(()=>load(),()=>{if(gesture){playMedia();label();}});
    // Queue the already decoded clip during input, before a dense atlas
    // can occupy the UI thread. Audio waits for the browser to resume.
    if(gesture&&decoded&&!source&&!mediaPending)load(true);
    // When Web Audio has been prepared, let it own the first gesture.
    // Racing play() against resume() can suspend the context just as it starts.
    if(gesture&&media&&context.state!=='running'&&window.setTimeout){
     const epoch=attempt;
     window.setTimeout(()=>{if(attempt===epoch&&context?.state!=='running')playMedia();},400);
    }
   }catch{if(gesture)error()}
  }
  function change(on){
   enabled=on;failed=false;save();label();levelChange();
   if(enabled)start(true);
   else {pauseMedia();if(context?.state==='running')context.suspend().catch(()=>{});}
  }
  function unlock(e){
   if(!enabled||failed||box.contains(e.target)||mediaLive||audible())return;
   if(e.type==='keydown'&&(e.repeat||e.metaKey||e.ctrlKey||e.altKey||['Tab','Shift','Escape','Control','Alt','Meta'].includes(e.key)))return;
   start(true);
  }
  toggle.addEventListener('click',()=>change(failed||!enabled));
  expand.addEventListener('click',()=>{fold(level.hidden);if(!level.hidden){slider.focus({preventScroll:true});if(enabled&&!audible())start(true)}});
  slider.addEventListener('input',()=>{const v=Number(slider.value);if(v)volume=v;change(v>0)});
  box.addEventListener('keydown',e=>{if(e.key==='Escape'&&!level.hidden){e.preventDefault();fold(false);expand.focus()}});
  box.addEventListener('focusout',e=>{if(e.relatedTarget&&!box.contains(e.relatedTarget))fold(false)});
  document.addEventListener('pointerdown',e=>{if(!level.hidden&&!box.contains(e.target))fold(false)},true);
  for(const type of ['pointerdown','pointerup','touchend','keydown','click'])document.addEventListener(type,unlock,{capture:true,passive:true});
  function visibility(){
   if(offscreen()){
    pauseMedia();levelChange();if(context?.state==='running')context.suspend().catch(()=>{});
   }else {start(false);playMedia();}
   label();
  }
  document.addEventListener('visibilitychange',visibility);
  window.addEventListener('pagehide',()=>{leaving=true;visibility()});
  window.addEventListener('pageshow',()=>{if(leaving){leaving=false;visibility()}});
  enter.addEventListener('click',()=>{
   splash=null;fold(false);brand.append(box);label();mix();
  },{once:true});
  const boot=new MutationObserver(watchAtlas);
  boot.observe(document.body,{attributes:true,attributeFilter:['data-atlas-ready']});
  new MutationObserver(label).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  new MutationObserver(label).observe(splash,{attributes:true,attributeFilter:['lang']});
  header.append(box);label();start(false);watchAtlas();mix();
 }
 if(document.readyState==='loading'&&!byId('atlasBootScreen'))document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();
