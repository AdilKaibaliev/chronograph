/* One shared timeline; its native input and all existing year handlers are retained. */
(function(global){
 'use strict';
 function mount(){
  const range=document.getElementById('yearRange'),track=range?.closest('.timeline-input');
  if(!range||!track||track.querySelector('.atlas-time-emblem'))return;
  document.body.classList.add('atlas-redesign');document.body.dataset.atlasDesign='earth-close-up';
  const emblem=document.createElement('div');emblem.className='atlas-time-emblem';emblem.dataset.variant='shield-banner';emblem.dataset.localeOwned='true';emblem.setAttribute('aria-hidden','true');
  emblem.innerHTML='<svg viewBox="0 0 90 240" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="atlasSpearBronze" x1="0" x2="1"><stop stop-color="#7b5b32"/><stop offset=".3" stop-color="#ddc99d"/><stop offset=".55" stop-color="#ae8951"/><stop offset=".8" stop-color="#e6d6ae"/><stop offset="1" stop-color="#6e512f"/></linearGradient><linearGradient id="atlasSpearSteel" x1="0" x2="1"><stop stop-color="#596a72"/><stop offset=".3" stop-color="#e0e7e8"/><stop offset=".52" stop-color="#8a9ba4"/><stop offset=".72" stop-color="#d4dee1"/><stop offset="1" stop-color="#46585f"/></linearGradient><radialGradient id="atlasShieldDark"><stop stop-color="#293330"/><stop offset="1" stop-color="#101815"/></radialGradient></defs><path d="M43 35h4v198l-2 5-2-5Z" fill="url(#atlasSpearBronze)"/><path d="m45 1 9 28-9 12-9-12Z" fill="url(#atlasSpearSteel)"/><path d="M47 49h29L69 65l7 17H47Z" fill="#263b38" stroke="#ae9063" stroke-width="1"/><path d="M48 52h22l-6 13 6 14H48" fill="none" stroke="#b79a6a" stroke-width=".6"/><path d="M17 112q28 10 56 0v31q0 26-28 40-28-14-28-40Z" fill="url(#atlasSpearBronze)"/><path d="M22 119q23 7 46 0v24q0 22-23 34-23-12-23-34Z" fill="url(#atlasShieldDark)"/><g transform="translate(24 126) scale(.42)" style="color:#e5c98e"><path d="M82 25A39 39 0 1 0 82 75M50 11Q3 50 50 89" fill="none" stroke="currentColor" stroke-width="3"/><path d="M82 29A29 29 0 1 0 82 71" fill="none" stroke="currentColor" stroke-width="7"/><g fill="currentColor"><circle cx="50" cy="11" r="4.5"/><circle cx="11" cy="50" r="4.5"/><circle cx="50" cy="89" r="4.5"/></g></g></svg>';
  track.append(emblem);let raf=0,lastPosition=null;
  function sync(){raf=0;const min=Number(range.min),max=Number(range.max),value=Number(range.value),fraction=Math.max(0,Math.min(1,(value-min)/(max-min||1))),position=String(Number.isFinite(fraction)?fraction:0),year=range.dataset.year||'';if(position!==lastPosition){track.style.setProperty('--time-position',position);lastPosition=position;}if(emblem.dataset.year!==year)emblem.dataset.year=year;}
  function schedule(){if(!raf)raf=requestAnimationFrame(sync);}
  new MutationObserver(schedule).observe(range,{attributes:true,attributeFilter:['min','max','data-year','aria-valuetext','value']});
  const yearLabel=document.getElementById('timelineYear');if(yearLabel)new MutationObserver(schedule).observe(yearLabel,{childList:true,characterData:true,subtree:true});
  // Hover and resizing do not change the value. CSS keeps the pointer aligned
  // during resize; only real value/label updates need an animation frame.
  // Capture on the parent: the calendar's input handler stops propagation on
  // the range itself. The ornament must still track the native value while
  // the calendar coalesces expensive map rendering into its own next frame.
  const onValue=event=>{if(event.target===range)schedule();};
  track.addEventListener('input',onValue,true);track.addEventListener('change',onValue,true);
  sync();return {sync};
 }
 global.ChronographDesign={mount};
})(typeof window!=='undefined'?window:globalThis);
