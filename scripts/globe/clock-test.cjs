'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(path.resolve(__dirname,'../..',f),'utf8');
const later=()=>new Promise(resolve=>setImmediate(resolve));
function simulation({permission=true,saved,fail=false,embedded=false,nativeAllowed,nativeOnly=false,constructorFails=false,decodeFails=false}={}){
 const bindings=new Map(),storage=new Map(),nodes=new Map(),sources=[],levels=[],requests=[];
 let suspended=0,contexts=0;
 if(saved)storage.set('chronograph.clock.v1',JSON.stringify(saved));
 function node(name){
  if(nodes.has(name))return nodes.get(name);
  const events=new Map(),attrs=new Map(),classes=new Set();
  const el={name,events,attrs,hidden:false,classes,classList:{contains:v=>classes.has(v)},dataset:{},
   setAttribute:(k,v)=>attrs.set(k,v),getAttribute:k=>attrs.get(k),addEventListener:(k,v)=>events.set(k,v),focus(){},
   querySelector:node,querySelectorAll:()=>[],contains:x=>x===node('.echo-toggle'),append:child=>{child.parent=el},
   emit:(k,v={})=>events.get(k)?.({type:k,target:el,...v})};
  nodes.set(name,el);return el;
 }
 const document=Object.assign(node('document'),{
   documentElement:node('html'),body:node('body'),readyState:'complete',createElement:()=>node('box'),hidden:false,
   getElementById:id=>id==='atlasClock'?null:node(id),querySelector:s=>s.includes('.selected')?null:node(s),
   querySelectorAll:()=>[node('sidebar')]
 });
 node('html').lang='ru';node('atlasBootScreen').lang='ru';document.body.dataset.atlasReady='true';
 node('#echoLevel').hidden=true; // The mock has no HTML parser for the initial hidden attribute.
 for(const id of ['panel-selection','panel-compare','panel-sources','worldEventDetail','worldAreaDetail'])node(id).hidden=true;
 class Observer{
  constructor(cb){this.cb=cb}
  observe(el){bindings.set(el.name,this.cb)}
  disconnect(){}
 }
 class Sound{
  constructor(){if(constructorFails)throw Error('No audio context');this.state='suspended';this.currentTime=0;contexts++}
  async resume(){if(!permission)throw Error('Requires user activation');if(permission==='pending')return new Promise(()=>{});this.state='running';this.onstatechange?.()}
  async suspend(){this.state='suspended';suspended++}
  async decodeAudioData(){if(decodeFails)throw Error('No decoder');
   const sr=4000;return {sampleRate:sr,length:sr*12.24,numberOfChannels:2,getChannelData(){return new Float32Array(sr*12.24)}}
  }
  createGain(){const gain={setTargetAtTime:v=>gain.value=v};levels.push(gain);return {gain,connect(){},disconnect(){}}}
  createBiquadFilter(){return {Q:{},frequency:{setTargetAtTime(){}},connect(){}}}
  createBufferSource(){const src={starts:0,connect(){},start(){src.starts++},stop(){src.stopped=true}};sources.push(src);return src}
 }
 const scope=Object.assign(node('window'),{document,MutationObserver:Observer,AudioContext:Sound,queueMicrotask,
  fetch:async (url,options)=>{requests.push(url);assert.equal(options.priority,'high');return {ok:!fail,arrayBuffer:async()=>new ArrayBuffer(1)}},
  localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)}});
 const players=[],revoked=[];
 if(nativeAllowed!==undefined){
  scope.Blob=Blob;
  scope.URL={createObjectURL:()=> 'blob:clock',revokeObjectURL:url=>revoked.push(url)};
  scope.Audio=class {
   constructor(src){this.src=src;this.paused=true;this.calls=0;players.push(this);}
   async play(){this.calls++;if(!nativeAllowed)throw Object.assign(Error('Activation'),{name:'NotAllowedError'});this.paused=false;}
   pause(){this.paused=true;}
  };
 }
 if(nativeOnly)delete scope.AudioContext;
 scope.window=scope;scope.self=scope;scope.top=embedded?{}:scope;
 vm.runInNewContext(read('scripts/globe/clock.js'),scope);
 return {node,document,storage,sources,requests,levels,players,revoked,bind:id=>bindings.get(id)(),permission:v=>permission=v,fail:v=>fail=v,
  get suspended(){return suspended},get contexts(){return contexts},get mode(){return node('box').dataset.mode},get state(){return node('box').dataset.state}};
}
async function check(){
 const action=(s,expected)=>{
  assert.equal(s.node('.echo-toggle').getAttribute('aria-label'),expected);
  assert.equal(s.node('.echo-toggle span').textContent,expected);
 };
 const sim=simulation();
 action(sim,'Отключить звук');
 await later();assert.equal(sim.mode,'intro');assert.equal(sim.state,'playing');
 action(sim,'Отключить звук');assert.equal(sim.node('.echo-status').textContent,'');
 assert.equal(sim.levels[0].value,.65);assert.equal(sim.contexts,1);assert.equal(sim.requests.length,1);assert.equal(sim.sources.length,1);
 const [src]=sim.sources;assert(src.loop);assert.equal(src.loopEnd-src.loopStart,12);
 const checkMode=(mode,vol)=>{assert.equal(sim.mode,mode);assert.equal(sim.levels[1].value,vol)};
 sim.node('.cs-enter').emit('click');checkMode('atlas',.50);
 assert.equal(sim.node('box').parent.name,'.topbar .atlas-brand-group');
 assert(/<div class="atlas-brand-group"><a class="brand"[^>]*>[\s\S]*?<\/a><\/div>/.test(read('public/index.html')),'Clock controls must sit beside the guide link');
 const press=on=>{sim.node('playBtn').setAttribute('aria-pressed',String(on));sim.bind('playBtn')};
 for(let n=0;n<40;n++){press(true);checkMode('playback',.64);press(false);checkMode('atlas',.50)}
 sim.node('panel-selection').hidden=false;sim.bind('panel-selection');checkMode('reading',.20);
 sim.node('panel-selection').hidden=true;sim.bind('panel-selection');checkMode('atlas',.50);
 sim.node('modal').classes.add('show');sim.bind('modal');checkMode('reading',.20);
 sim.node('modal').classes.clear();sim.bind('modal');checkMode('atlas',.50);
 sim.node('sidebar').emit('pointerenter',{pointerType:'mouse'});checkMode('reading',.20);
 sim.node('sidebar').emit('pointerleave');checkMode('atlas',.50);
 sim.node('html').lang='ky';sim.bind('html');action(sim,'Үндү өчүрүү');
 sim.node('html').lang='en';sim.bind('html');action(sim,'Mute sound');
 const range=sim.node('#echoVolume');range.value='32';range.emit('input');assert.equal(sim.levels[0].value,.32);
 sim.document.hidden=true;sim.document.emit('visibilitychange');assert(sim.suspended>0);assert.equal(sim.levels[0].value,0);
 sim.document.hidden=false;sim.document.emit('visibilitychange');await later();assert.equal(sim.levels[0].value,.32);
 sim.node('.echo-toggle').emit('click');assert.equal(sim.state,'muted');action(sim,'Unmute sound');
 sim.document.emit('click');await later();assert.equal(sim.levels[0].value,0);
 sim.document.hidden=true;sim.document.emit('visibilitychange');sim.document.hidden=false;sim.document.emit('visibilitychange');
 await later();assert.equal(sim.state,'muted','Mute survives focus changes in this visit');
 const reopened=simulation({saved:{...JSON.parse(sim.storage.get('chronograph.clock.v1')),enabled:false}});
 await later();assert.equal(reopened.state,'playing','A new visit must not carry an old mute');
 assert.equal(reopened.levels[0].value,.32);assert.equal(reopened.requests.length,1);
 assert.equal(src.starts,1);assert.equal(sim.requests.length,1);assert.equal(sim.sources.length,1);
 const fallback=simulation({permission:false,nativeAllowed:true});await later();
 assert.equal(fallback.state,'playing');assert.equal(fallback.players[0].volume,.65);assert.equal(fallback.requests.length,1);
 fallback.node('.cs-enter').emit('click');assert.equal(fallback.players[0].volume,.50*.65);
 fallback.permission(true);fallback.document.emit('pointerdown');await later();assert.equal(fallback.sources.length,0,'Only one player can own the clock');
 fallback.document.hidden=true;fallback.document.emit('visibilitychange');assert(fallback.players[0].paused);
 fallback.document.hidden=false;fallback.document.emit('visibilitychange');await later();assert.equal(fallback.sources.length,1);
 assert.deepEqual(fallback.revoked,['blob:clock']);assert.equal(fallback.requests.length,1);
 const standalone=simulation({nativeOnly:true,nativeAllowed:true});await later();assert.equal(standalone.state,'playing');
 standalone.node('.echo-toggle').emit('click');assert.equal(standalone.state,'muted');assert(standalone.players[0].paused);
 for(const option of ['constructorFails','decodeFails']){
  const native=simulation({[option]:true,nativeAllowed:true});await later();
  assert.equal(native.state,'playing',option);assert.equal(native.players[0].volume,.65);
  assert.equal(native.requests.length,1);assert.equal(native.sources.length,0);
  native.node('.echo-toggle').emit('click');assert(native.players[0].paused);
 }
 const blocked=simulation({permission:false,nativeAllowed:false});await later();
 const pending=simulation({permission:'pending',nativeAllowed:false});await later();
 assert.equal(pending.sources.length,0);pending.document.emit('pointerdown');
 assert.equal(pending.sources[0].starts,1,'Schedule on the very first input before awaiting resume');
 assert.equal(pending.state,'waiting','Only a running audio context is audible');
 pending.permission(true);pending.document.emit('pointerup');await later();assert.equal(pending.state,'playing');assert.equal(pending.sources.length,1);
 const denied=simulation({permission:false,nativeAllowed:false});await later();denied.document.emit('pointerdown');await later();
 assert(denied.sources[0].stopped);assert.equal(denied.state,'waiting');
 denied.permission(true);denied.document.emit('touchend');await later();assert.equal(denied.state,'playing');
 assert.equal(blocked.requests.length,1,'Prepare sound during the splash before a gesture');
 assert.equal(blocked.state,'waiting');assert.equal(blocked.sources.length,0,'Respect the browser activation policy');
 action(blocked,'Отключить звук');assert.equal(blocked.players[0].calls,1);
 assert.match(blocked.node('.echo-status').textContent,/Коснитесь Земли/);
 blocked.node('atlasBootScreen').lang='ky';blocked.bind('atlasBootScreen');action(blocked,'Үндү өчүрүү');assert.match(blocked.node('.echo-status').textContent,/Жерге/);
 blocked.permission(true);for(const event of ['pointerdown','pointerup','click'])blocked.document.emit(event);
 await later();assert.equal(blocked.state,'playing');assert.equal(blocked.requests.length,1);assert.equal(blocked.sources.length,1);
 action(blocked,'Үндү өчүрүү');assert.equal(blocked.node('.echo-status').textContent,'');assert.equal(blocked.players[0].calls,1,'No native race on first touch');
 // The first click can opt out of pending playback, without ever starting a player.
 const silent=simulation({permission:false,nativeAllowed:false});await later();
 const button=silent.node('.echo-toggle');
 silent.permission(true);
 for(const type of ['pointerdown','pointerup','click'])silent.document.emit(type,{target:button});
 button.emit('click');await later();
 assert.equal(silent.state,'muted');action(silent,'Включить звук');
 silent.document.emit('pointerdown');silent.node('.cs-enter').emit('click');silent.document.emit('keydown',{key:'ArrowRight'});
 await later();assert.equal(silent.sources.length,0);assert(silent.players[0].paused);
 button.emit('click');await later();assert.equal(silent.state,'playing');action(silent,'Отключить звук');
 assert.equal(silent.sources.length,1);assert.equal(silent.requests.length,1);
 const early=simulation();early.node('.echo-toggle').emit('click');await later();
 assert.equal(early.state,'muted');assert.equal(early.sources.length,0,'Respect mute during decode');
 const volume=simulation({permission:false,nativeAllowed:false});await later();volume.permission(true);
 volume.node('.echo-expand').emit('click');await later();assert.equal(volume.state,'playing');
 assert.equal(volume.sources.length,1);assert.equal(volume.requests.length,1);
 const quick=simulation({permission:false});quick.node('.cs-enter').emit('click');quick.permission(true);quick.document.emit('touchend');
 await later();assert.equal(quick.mode,'atlas');assert.equal(quick.state,'playing','Direct entry starts the clock');assert.equal(quick.levels[1].value,.50);
 const failed=simulation({fail:true});await later();assert.equal(failed.state,'error');failed.node('.cs-enter').emit('click');
 failed.fail(false);failed.node('.echo-toggle').emit('click');await later();assert.equal(failed.state,'playing');
 const child=simulation({embedded:true});await later();assert.equal(child.contexts,0);
 const m=JSON.parse(read('verification-seo-build.json')),track=m.assets.filter(a=>a.url.startsWith('/assets/echo-clock.'));
 assert.equal(track.length,1);assert(track[0].bytes<=150000&&m.startupAssets.includes(track[0].url));
 const built=read('public'+m.assets.find(a=>/\/atlas-splash\.[^.]+\.js$/.test(a.url)).url);
 assert(built.includes(read('scripts/globe/clock.js').replace('/assets/globe/echo-clock.mp3',track[0].url)));
 const page=read('public/index.html'),preload='<link rel="preload" as="fetch" crossorigin="anonymous" fetchpriority="high" href="'+track[0].url+'">';
 assert(page.includes(preload)&&page.indexOf(preload)<page.indexOf('</head>'),'Discover the clock before the atlas loads');
 assert.equal(page.split(preload).length,2,'Only one fetch preload');
 assert(page.includes(built),'Start clock code from the document');
 assert(!read('scripts/globe/clock.css').includes('.echo-toggle::before'),'No play button on the intro');
 assert(!/Tap for sound|Нажмите для звука|Үн үчүн басыңыз/.test(built));
 console.log(JSON.stringify({pass:true,clock:'automatic on entry, native playback, gesture fallback, session mute, play, reading, volume, hidden tab, embed, retry',bytes:track[0].bytes}));
}
module.exports=check;
if(require.main===module)check().catch(err=>{console.error(err);process.exitCode=1});
