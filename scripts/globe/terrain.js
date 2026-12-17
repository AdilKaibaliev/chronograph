/* On-demand, georeferenced NASA GIBS Blue Marble imagery. No startup downloads. */
(function (global) {
  'use strict';
  const DEG = Math.PI / 180, TILE = 512;
  const BASE = 'https://gibs.earthdata.nasa.gov/wmts/epsg4326/best/BlueMarble_ShadedRelief_Bathymetry/default/500m/';
  const clamp = (x,a,b) => Math.max(a,Math.min(b,x));
  function plan(view, maxEdge = 6) {
    const {width,height,radius,lon,lat} = view;
    if (![width,height,radius,lon,lat].every(Number.isFinite) || width<=0 || height<=0 || radius<=0 || view.zoom<2.5) return null;
    const sl=Math.sin(lat*DEG), cl=Math.cos(lat*DEG), points=[];
    // Sample the visible sphere, not a global texture or an unrelated map view.
    for(let i=0;i<=12;i++) for(let j=0;j<=12;j++) {
      const x=(i/12-.5)*width/radius, y=(.5-j/12)*height/radius, q=x*x+y*y;
      if(q>1) continue;
      const z=Math.sqrt(1-q), a=y*cl+z*sl, b=z*cl-y*sl;
      points.push([lon+Math.atan2(x,b)/DEG,Math.asin(clamp(a,-1,1))/DEG]);
    }
    if(!points.length) return null;
    let west=Math.min(...points.map(p=>p[0]))-.4,east=Math.max(...points.map(p=>p[0]))+.4;
    let south=clamp(Math.min(...points.map(p=>p[1]))-.4,-90,90),north=clamp(Math.max(...points.map(p=>p[1]))+.4,-90,90);
    // A visible pole crosses every longitude; do not leave a seam through it.
    if(Math.abs(cl*radius)<=height/2) {west=lon-180;east=lon+180;if(lat>=0)north=90;else south=-90;}
    let z=clamp(Math.ceil(Math.log2((view.dpr||1)*radius*DEG*.5625)),2,7);
    for(;z>=2;z--) {
      const span=288/2**z, cols=360/span, rows=180/span;
      const first=Math.floor((west+180)/span), last=Math.min(first+cols-1,Math.floor((east+180)/span));
      const top=clamp(Math.floor((90-north)/span),0,rows-1), bottom=clamp(Math.floor((90-south)/span),0,rows-1);
      const nx=last-first+1,ny=bottom-top+1;
      if(nx>maxEdge||ny>maxEdge) continue;
      const tiles=[];
      for(let y=top;y<=bottom;y++) for(let x=first;x<=last;x++) {
        const col=((x%cols)+cols)%cols, key=z+'/'+y+'/'+col;
        tiles.push({key,url:BASE+key+'.jpeg',x:(x-first)*TILE,y:(y-top)*TILE});
      }
      const centerX=(lon+180)/span-first,centerY=(90-lat)/span-top;
      tiles.sort((a,b)=>Math.hypot(a.x/TILE+.5-centerX,a.y/TILE+.5-centerY)-Math.hypot(b.x/TILE+.5-centerX,b.y/TILE+.5-centerY));
      return {key:[z,first,last,top,bottom].join('|'),z,tiles,width:nx*TILE,height:ny*TILE,bounds:[-180+first*span,90-(bottom+1)*span,nx*span,ny*span]};
    }
    return null;
  }
  function create(options) {
    const cache=new Map(), failed=new Map(), active=new Map();
    let current=null,timer=0,paintTimer=0,queued=[],dead=false,last=null,canvas=null,painted='';
    const maxEdge=options.maxEdge||6, maxTiles=maxEdge*maxEdge+8;
    function touch(key,image) {
      cache.delete(key);cache.set(key,image);
      while(cache.size>maxTiles){const key=cache.keys().next().value;cache.get(key)?.close?.();cache.delete(key);}
    }
    function paint() {
      paintTimer=0;if(dead||!current)return;
      const present=current.tiles.filter(t=>cache.has(t.key));if(!present.length)return;
      const signature=current.key+'|'+present.map(t=>t.key).sort().join(',');if(signature===painted)return;
      // Reuse one bounded staging canvas instead of allocating a multi-megabyte
      // bitmap for every arriving tile and every click on the same map.
      canvas ||= options.createCanvas?options.createCanvas():document.createElement('canvas');
      canvas.width=current.width;canvas.height=current.height;const ctx=canvas.getContext('2d');
      for(const t of present)ctx.drawImage(cache.get(t.key),t.x,t.y);
      options.upload(canvas,current.bounds,{level:current.z,tiles:present.length,total:current.tiles.length});
      painted=signature;
    }
    function schedulePaint(){if(!paintTimer)paintTimer=setTimeout(paint,80);}
    async function fetchTile(t) {
      const controller=new AbortController();active.set(t.key,controller);
      const timeout=setTimeout(()=>controller.abort(),10000);
      try {
        const response=await (options.fetch||fetch)(t.url,{signal:controller.signal,credentials:'omit',referrerPolicy:'no-referrer'});
        if(!response.ok)throw Error('Imagery '+response.status);
        const image=await (options.decode||createImageBitmap)(await response.blob());
        if(dead){image.close?.();return;}
        touch(t.key,image);failed.delete(t.key);
        if(current?.tiles.some(x=>x.key===t.key))schedulePaint();
      } catch {if(!dead&&!controller.obsolete){failed.set(t.key,Date.now()+60000);if(failed.size>128)failed.delete(failed.keys().next().value);}}
      finally {clearTimeout(timeout);active.delete(t.key);pump();}
    }
    function pump(){if(dead)return;while(active.size<4&&queued.length){const t=queued.shift();if(!cache.has(t.key)&&!active.has(t.key))fetchTile(t);}}
    function apply(view) {
      timer=0;const next=plan(view,maxEdge);if(!next){current=null;queued=[];return;}
      current=next;
      const wanted=new Set(next.tiles.map(t=>t.key));
      for(const [key,controller]of active)if(!wanted.has(key)){controller.obsolete=true;controller.abort();}
      for(const t of next.tiles)if(cache.has(t.key))touch(t.key,cache.get(t.key));
      queued=next.tiles.filter(t=>!cache.has(t.key)&&!active.has(t.key)&&!(failed.get(t.key)>Date.now()));
      // Free network slots for the new view; shared tiles keep their requests.
      schedulePaint();pump();
    }
    return {
      update(view){if(dead)return;const key=[view.width,view.height,view.radius,view.lon,view.lat,view.dpr].join('|');if(key===last)return;last=key;clearTimeout(timer);timer=setTimeout(()=>apply(view),240);},
      pause(){clearTimeout(timer);last=null;queued=[];},
      destroy(){dead=true;clearTimeout(timer);clearTimeout(paintTimer);for(const c of active.values())c.abort();for(const image of cache.values())image.close?.();cache.clear();if(canvas){canvas.width=canvas.height=1;canvas=null;}},
      stats(){return {cached:cache.size,active:active.size,queued:queued.length};}
    };
  }
  global.ChronographTerrain={plan,create};
})(globalThis);
