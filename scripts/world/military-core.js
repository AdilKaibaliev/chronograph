'use strict';
const ChronographMilitary=(()=>{
 const symbols={
  war:{label:['Военное событие','Military event','Аскердик окуя'],path:'M-6 9V-9M-6 -8H7L3 -3L7 2H-6'},
  battle:{label:['Сражение','Battle','Салгылаш'],path:'M-7 -8L5 4M7 -8L-5 4M-8 -7L-5 -8L-6 -5M8 -7L5 -8L6 -5M-7 2L-2 7M7 2L2 7M-5 5L-8 8M5 5L8 8'},
  siege:{label:['Осада','Siege','Курчоо'],path:'M-8 8V-6H-4V-2H0V-6H4V-2H8V8ZM-2 8V3Q0 0 2 3V8M-10 -9L-6 -9M-8 -11V-7'},
  campaign:{label:['Поход без генерального сражения','Expedition without a pitched battle','Чоң салгылашсыз жортуул'],path:'M-6 9V-9M-6 -8H7L3 -3L7 2H-6M-2 8H8M5 5L8 8L5 11'},
  capture:{label:['Взятие города','Capture of a town','Шаардын алынышы'],path:'M-8 9V0H8V9M-4 9V4H0V9M1 0V-10M1 -9H9L6 -5H1'},
  naval:{label:['Морская операция','Naval operation','Деңиз операциясы'],path:'M-9 3H9L5 8H-5ZM0 3V-10M-1 -8L-7 1H-1M2 -7L7 1H2M-10 10Q-7 8 -4 10T2 10T8 10'},
  agreement:{label:['Договор','Agreement','Келишим'],path:'M-7 -9H6V9H-7ZM-4 -5H3M-4 -1H3M-4 3H0M1 6L3 8L8 2'},
  pilgrimage:{label:['Паломничество','Pilgrimage','Зыярат'],path:'M-8 -5L0 -9L8 -5V7L0 10L-8 7ZM0 -9V10M-8 -5L0 -1L8 -5'}
 };
 function type(e){return e.militarySymbol||(e.kind==='war'?'war':null);}
 function style(e){return symbols[type(e)]||null;}
 function index(events){const years=new Map();for(const e of events){if(!style(e)||!e.coord||e.referenceOnly)continue;const dates=e.dateAlternatives||Array.from({length:Math.max(0,Math.min(200,e.to-e.from+1))},(_,i)=>e.from+i);for(const y of dates){if(!years.has(y))years.set(y,[]);years.get(y).push(e);}}return years;}
 function groups(events,point,distance=24){const out=[];for(const e of events){const p=point(e.coord),near=out.find(g=>Math.hypot(g.point[0]-p[0],g.point[1]-p[1])<distance);if(near)near.events.push(e);else out.push({point:p,events:[e]});}return out;}
 return{symbols,type,style,index,groups};
})();
if(typeof module!=='undefined')module.exports=ChronographMilitary;
