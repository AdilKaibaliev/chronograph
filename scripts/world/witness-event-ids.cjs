'use strict';
// Events contributed by the source readings during atlas assembly.
module.exports=new Set(['tabuk-expedition-630',...require('./kyrgyz-witnesses.json')
 .filter(note=>note.place&&!note.background).map(note=>note.replacesEvent||'kyrgyz-witness-'+note.from),...require('./kyrgyz-study-data.cjs').events.map(e=>e.id),...require('./classroom-world.cjs').events.map(e=>e.id),...require('./kyrgyz-modern.cjs').events.map(e=>e.id),...require('./kyrgyz-border-treaties.cjs').events.map(e=>e.id)]);
