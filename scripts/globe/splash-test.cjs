'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

module.exports = function verifySplash(script) {
  function boot(software = false) {
    let now = 0, writes = 0, removals = 0, nextId = 0, inserted = false;
    const observers = [], images = [], uploads=[], timers = new Map(), frames = new Map(), draws = [];
    function element() {
      const attrs = new Map(), listeners = new Map();
      let text = '', html = '', lang = '';
      return {
        dataset:{},style:{},hidden:false,disabled:false,inert:false,clientWidth:103,clientHeight:90,
        get textContent() { return text; },set textContent(v) { text = v; writes++; },
        get innerHTML() { return html; },set innerHTML(v) { html = v; writes++; },
        get lang() { return lang; },set lang(v) { lang = v; writes++; },
        getAttribute: key => attrs.get(key) ?? null,
        setAttribute(key,value) { attrs.set(key,value); writes++; },
        removeAttribute(key) { attrs.delete(key); writes++; },
        addEventListener(type,cb) { listeners.set(type,cb); },
        removeEventListener(type,cb) { if(listeners.get(type)===cb)listeners.delete(type); },
        fire(type,e={}) { listeners.get(type)?.(e); },click(){this.fire('click');},
        setPointerCapture(id) { this.captured = id; },
        getContext: type => software && type === '2d' ? {
          setTransform(){},clearRect(){},fillRect(){},save(){},restore(){},rotate(){},translate(){},
          getImageData(){return {data:new Uint8Array([0,0,0,255,230,130,70,255])};},
          createImageData(w,h){return {data:new Uint8Array(4*w*h)};},
          putImageData(buf){uploads.push(buf.data.slice());},drawImage(...args){if(args.length===5)draws.push(args.slice(1));}
        } : null,
        contains:()=>false,focus(){},cloneNode:element,replaceWith(fresh){nodes.set('.cs-sphere',fresh);},
        remove(){removals++;}
      };
    }
    const root=element(), body=element(), documentElement=element(), status=element(), app=element();
    status.hidden=true; documentElement.lang='en';
    const names=['.cs-sphere','.cs-status span','.cs-retry','.cs-motion','.cs-motion path','.cs-enter'];
    const nodes=new Map(names.map(name=>[name,element()]));
    const copies=['brand','subtitle','enter','heading','drag','retry'].map(copy=>Object.assign(element(),{dataset:{copy}}));
    Object.defineProperty(root,'innerHTML',{set(content){
      assert(!content.includes('cs-placeholder'),'No intermediate flat Earth');
      assert.equal(root.dataset.localeOwned,'true','Exclude splash from automatic translation before insertion');
      for(const node of copies)assert(content.includes('data-copy="'+node.dataset.copy+'"'));
      inserted=true;writes++;
    }});
    root.querySelector=selector=>nodes.get(selector);
    root.querySelectorAll=selector=>selector==='[data-copy]'?copies:[];
    const document=Object.assign(element(),{
      body,documentElement,readyState:'complete',activeElement:null,hidden:false,createElement:element,
      getElementById:id=>id==='atlasBootScreen'?root:id==='atlasLoadStatus'?status:null,
      querySelector:key=>key==='.app'?app:null
    });
    class Observer {
      constructor(callback){this.callback=callback;observers.push(this);}
      observe(target,options){this.target=target;this.options=options;this.disconnected=false;}
      disconnect(){this.disconnected=true;}
    }
    const ctx={
      document,location:{search:''},localStorage:{getItem:()=>null},URLSearchParams,
      performance:{now:()=>now},devicePixelRatio:1,
      Image:class{constructor(){this.naturalWidth=2;this.naturalHeight=1;images.push(this);}},
      setTimeout(cb,ms){timers.set(++nextId,{cb,at:now+ms});return nextId;},
      clearTimeout:id=>timers.delete(id),
      requestAnimationFrame(cb){frames.set(++nextId,cb);return nextId;},
      cancelAnimationFrame:id=>frames.delete(id),MutationObserver:Observer,ResizeObserver:Observer
    };
    ctx.window=ctx;
    vm.runInNewContext(script,ctx);
    function advance(at){
      now=at;
      for(const [id,item] of [...timers])if(item.at<=now){timers.delete(id);item.cb();}
      for(const [id,cb] of [...frames]){frames.delete(id);cb(at);}
    }
    const observer=target=>observers.find(obs=>obs.target===target);
    function closed(){
      assert.equal(removals,1);
      assert.equal(app.inert,false);
      assert.equal(ctx.CHRONOGRAPH_SPLASH,undefined);
      assert.equal(frames.size+timers.size,0);
      assert(observers.every(obs=>obs.disconnected),'All splash observers released');
      assert(images.every(img=>!img.onload),'Late textures ignored');
      const n=writes;observer(documentElement).callback([]);assert.equal(writes,n);
    }
    assert(inserted && app.inert && root.dataset.splash==='earth');
    assert.equal(images.length,5);
    assert.equal(timers.size,0,'The intro has no automatic dismissal');
    return {document,documentElement,body,root,app,nodes,copies,observer,advance,images,draws,uploads,closed,status,writes:()=>writes};
  }
  const one=boot();
  one.images[0].onload();
  assert.equal(one.root.dataset.earthReady,'false','Readable controls even without WebGL or a 2D canvas');
  const language=one.observer(one.documentElement);
  assert.equal(language.options.attributeFilter.join(','),'lang');
  const heading=one.copies.find(node=>node.dataset.copy==='heading');
  for(const [lang,title] of Object.entries({en:'One planet.',ru:'Одна планета.',ky:'Бир планета.'})){
    one.documentElement.lang=lang;
    language.callback([]);
    assert.equal(one.root.lang,lang);
    assert.equal(one.copies.find(n=>n.dataset.copy==='enter').textContent,({en:'Open atlas',ru:'Открыть атлас',ky:'Атласты ачуу'})[lang]);
    assert(heading.innerHTML.includes(title));
    const n=one.writes();
    for(let i=0;i<100;i++)language.callback([]);
    assert.equal(one.writes(),n,'Repeated language notifications must not cause DOM writes');
  }
  one.body.dataset.atlasReady='true';one.observer(one.body).callback([]);
  for(const t of [15000,60000,3600000]){one.advance(t);assert(one.app.inert,'Loading and elapsed time never open the atlas');}
  one.nodes.get('.cs-enter').click();one.closed();
  const early=boot();
  early.nodes.get('.cs-enter').click();early.advance(15000);early.closed();
  assert.equal(early.body.dataset.atlasReady,undefined,'Entering early must never pretend map data is ready');
  const failed=boot();
  let retries=0;failed.status.hidden=false;failed.status.addEventListener('click',()=>retries++);
  failed.observer(failed.status).callback([]);
  assert(!failed.nodes.get('.cs-retry').hidden);
  failed.nodes.get('.cs-retry').click();assert.equal(retries,1);
  failed.nodes.get('.cs-enter').click();failed.closed();
  const cpu=boot(true);
  cpu.images.forEach(img=>img.onload());
  assert.equal(cpu.root.dataset.earthReady,'false','Textures alone cannot expose an unpainted canvas');
  cpu.advance(1);assert.equal(cpu.root.dataset.earthReady,'true');
  const moon=cpu.draws.find(args=>args[2]<25);
  cpu.advance(900);assert(moon&&cpu.draws.some(args=>args[2]<25&&args[0]!==moon[0]),'Moon changes position');
  cpu.nodes.get('.cs-motion').click();cpu.advance(910);
  const idle=cpu.uploads.length;cpu.advance(924);assert.equal(cpu.uploads.length,idle,'Pause stops painting');
  const globe=cpu.nodes.get('.cs-sphere');
  for(const pointerType of ['touch','mouse']){
    const prev=cpu.uploads.at(-1);
    const e={pointerType,button:0,pointerId:7,clientX:40,clientY:26};
    globe.fire('pointerdown',e);assert.equal(globe.captured,7);
    globe.fire('pointermove',{...e,clientX:67});
    cpu.advance(pointerType==='touch'?950:1000);
    assert.notDeepEqual(cpu.uploads.at(-1),prev,'Rotate with '+pointerType);
    globe.fire('pointerup',e);
  }
  cpu.document.hidden=true;
  cpu.document.fire('visibilitychange');
  cpu.advance(15000);assert(cpu.app.inert);cpu.nodes.get('.cs-enter').click();cpu.closed();
  const slow=boot(true);
  slow.images[0].onload();slow.advance(10);
  assert.equal(slow.root.dataset.earthReady,'false','Do not show an incomplete scene during closely spaced loads');
  slow.images[1].onload();slow.images[2].onload();slow.images[3].onload();slow.images[4].onerror();
  slow.advance(30);
  assert.equal(slow.root.dataset.earthReady,'true','Unavailable optional image cannot hide the globe');
  slow.nodes.get('.cs-enter').click();slow.closed();
  const stalled=boot(true);
  stalled.images[0].onload();stalled.advance(1);stalled.advance(122);
  assert.equal(stalled.root.dataset.earthReady,'true','A stalled image cannot hold the first frame indefinitely');
  stalled.nodes.get('.cs-enter').click();stalled.closed();
  const noEarth=boot(true);noEarth.images[0].onerror();noEarth.advance(500);
  assert.equal(noEarth.root.dataset.earthReady,'false','Do not draw a substitute globe on failure');
  noEarth.nodes.get('.cs-enter').click();noEarth.closed();
  // The clock can retry an audio player. The scene itself has no timer.
  assert(!/cs-progress|cs-timer|cs-skip|\.ellipse\(|\bgraticule\b/.test(script));
  assert(!/setTimeout\s*\(/.test(script.split('(function chronographClock()')[0]));
  const start=script.indexOf('const dot='),end=script.indexOf('function makeSky(');
  const {moonAt,viewAt}=vm.runInNewContext('const rad=Math.PI/180,TAU=Math.PI*2,clamp=(x,l,h)=>Math.min(h,Math.max(l,x));'+script.slice(start,end)+';({moonAt,viewAt})');
  // Independent DE441 control points at 02:00, 03:00 and the following 01:00 TDB.
  for(const [h,x,y,z,tol] of [[1,-30355.658974,-351242.648894,-191958.658031,1],[2,-26851.664512,-351379.345418,-191955.737219,1],[24,50264.126373,-347090.451800,-187921.714610,100]]){
    const p=moonAt(3600*h);
    assert(Math.hypot(p[0]-x,p[1]-y,p[2]-z)<tol,'DE441 lunar position at +'+h+'h');
  }
  let last=null;
  for(let seconds=0;seconds<=54000;seconds+=60){
    const v=viewAt(seconds,0,0);
    assert(Math.abs(Math.hypot(...v.sun)-1)<1e-6);
    assert(v.mr>.12&&v.mr<.18);
    assert(Math.hypot(v.mx,v.my)>1+v.mr,'Moon outside the limb in the automatic shot');
    if(last)assert(Math.hypot(v.mx-last.mx,v.my-last.my)<.008);
    last=v;
  }
  const init=viewAt(0,0,0),later=viewAt(5400,0,0),manual=viewAt(5400,60,20);
  assert.notDeepEqual(init.eye,later.eye,'The sky moves with the observer');
  assert.notDeepEqual(later.eye,manual.eye,'Manual camera parallax');
  assert(Math.abs(init.lon-later.lon)>.35&&Math.abs(init.lon-later.lon)<.42,'Eastward Earth rotation');
  return {locales:3,repeatedLanguageNotifications:300,webglFallback:true,observersReleased:true,manualEntryOnly:true,de441:true,orbit:true,touch:true};
};
if(require.main===module)console.log(JSON.stringify({pass:true,...module.exports(fs.readFileSync(path.join(__dirname,'splash.js'),'utf8'))}));
