'use strict';
// The build itself never uses this preload. Failed validation falls back to
// normal source evaluation, with every original assertion still executed.
if(process.env.CHRONOGRAPH_RELEASE_CACHE==='1'){
 const path=require('node:path'),root=path.resolve(__dirname,'..');
 const cached=require('./release-catalog-cache.cjs').read(root);
 if(cached)for(const [name,exports]of Object.entries(cached)){
  const filename=path.join(root,name);
  require.cache[filename]={id:filename,filename,loaded:true,exports,children:[],paths:[]};
 }
}
