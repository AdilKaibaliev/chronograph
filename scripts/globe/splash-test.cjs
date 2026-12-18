'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

module.exports = function verifySplash(script) {
  function boot(software = false) {
    let now = 0, writes = 0, removals = 0, nextId = 0, inserted = false;
    const observers = [], images = [], timers = new Map(), frames = new Map(), draws = [];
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
          setTransform(){},clearRect(){},beginPath(){},arc(){},fill(){},ellipse(){},stroke(){},
          getImageData(){return {data:new Uint8Array(8)};},
          createImageData(w,h){return {data:new Uint8Array(4*w*h)};},
          putImageData(){},drawImage(...args){if(args.length===5)draws.push(args.slice(1));}
        } : null,
        contains:()=>false,focus(){},cloneNode:element,replaceWith(fresh){nodes.set('.cs-sphere',fresh);},
        remove(){removals++;}
      };
    }
    const root=element(), body=element(), documentElement=element(), status=element(), app=element();
    status.hidden=true; documentElement.lang='en';
    const names=['.cs-sphere','.cs-stars','.cs-status span','.cs-retry','.cs-motion','.cs-motion path','.cs-progress','.cs-progress-fill','.cs-timer','.cs-skip'];
    const nodes=new Map(names.map(name=>[name,element()]));
    const copies=['brand','subtitle','skip','heading','drag','retry'].map(copy=>Object.assign(element(),{dataset:{copy}}));
    Object.defineProperty(root,'innerHTML',{set(content){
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
    assert.equal(images.length,4);
    return {document,documentElement,body,root,app,nodes,copies,observer,advance,images,draws,closed,status,writes:()=>writes};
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
    assert(heading.innerHTML.includes(title));
    const n=one.writes();
    for(let i=0;i<100;i++)language.callback([]);
    assert.equal(one.writes(),n,'Repeated language notifications must not cause DOM writes');
  }
  one.body.dataset.atlasReady='true';one.observer(one.body).callback([]);
  one.advance(14999);assert(one.app.inert);assert.equal(one.nodes.get('.cs-timer').textContent,'0:01');
  one.advance(15000);one.closed();
  const early=boot();
  early.nodes.get('.cs-skip').click();early.advance(15000);early.closed();
  assert.equal(early.body.dataset.atlasReady,undefined,'Skip must never pretend map data is ready');
  const failed=boot();
  let retries=0;failed.status.hidden=false;failed.status.addEventListener('click',()=>retries++);
  failed.observer(failed.status).callback([]);
  assert(!failed.nodes.get('.cs-retry').hidden);
  failed.nodes.get('.cs-retry').click();assert.equal(retries,1);
  failed.document.fire('keydown',{key:'Escape',preventDefault(){},stopPropagation(){}});failed.closed();
  const cpu=boot(true);
  cpu.images.forEach(img=>img.onload());
  cpu.advance(1);assert.equal(cpu.root.dataset.earthReady,'true');
  const moon=cpu.draws.find(args=>args[2]<25);
  cpu.advance(900);assert(moon&&cpu.draws.some(args=>args[2]<25&&args[0]!==moon[0]),'Moon changes position');
  const globe=cpu.nodes.get('.cs-sphere');
  for(const pointerType of ['touch','mouse']){
    const prev=cpu.root.dataset.longitude;
    const e={pointerType,button:0,pointerId:7,clientX:40,clientY:26};
    globe.fire('pointerdown',e);assert.equal(globe.captured,7);
    globe.fire('pointermove',{...e,clientX:67});
    cpu.advance(pointerType==='touch'?950:1000);
    assert.notEqual(cpu.root.dataset.longitude,prev,'Rotate with '+pointerType);
    globe.fire('pointerup',e);
  }
  cpu.document.hidden=true;
  cpu.document.fire('visibilitychange');
  cpu.advance(15000);cpu.closed();
  return {locales:3,repeatedLanguageNotifications:300,webglFallback:true,observersReleased:true,duration:15000,skip:true,escape:true,orbit:true,touch:true};
};
if(require.main===module)console.log(JSON.stringify({pass:true,...module.exports(fs.readFileSync(path.join(__dirname,'splash.js'),'utf8'))}));
