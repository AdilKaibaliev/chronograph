'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto'),vm=require('node:vm');
const m=JSON.parse(fs.readFileSync('verification-seo-build.json')),base='https://www.chronographatlas.com';
const html=fs.readFileSync('public/index.html','utf8');
assert(m.dataRoundTrip);assert(m.htmlBytes<1000000);assert.equal(m.sourceSha256,crypto.createHash('sha256').update(fs.readFileSync('index.html')).digest('hex'));
const resolve=url=>{const u=new URL(url,base);if(u.origin!==base)return null;let p='public'+u.pathname;if(u.pathname==='/')p+='index.html';else if(!path.extname(p))p+='.html';return p;};
let links=0,pages=0;
for(const url of m.urls){const p=resolve(url),s=fs.readFileSync(p,'utf8');pages++;assert(Buffer.byteLength(s)<1000000,p);assert(s.includes('rel="canonical" href="'+base+url+'"'),p);assert(s.includes('name="description"'),p);assert(s.includes('application/ld+json'),p);assert(!/noindex/.test(s),p);
 for(const j of s.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g))JSON.parse(j[1]);
 for(const a of s.matchAll(/(?:href|src)="([^"]+)"/g)){let target=a[1].replaceAll('&amp;','&');if(/^(data:|mailto:|#)/.test(target))continue;const f=target==='/api/atlas-locale'?'api/atlas-locale.js':resolve(target);if(f){assert(fs.existsSync(f),p+' broken link '+target);links++;}}
 if(url!=='/'){const locale=url.split('/')[1],edition=require('./content.cjs')[locale].edition.replace('{version}',m.version);assert(s.includes('<footer>')&&s.slice(s.indexOf('<footer>')).includes(edition),'Guide edition '+url);assert.equal((s.match(/<h1[ >]/g)||[]).length,1,p);assert(s.includes('hreflang="x-default"'),p);assert(!s.includes('[object Object]'),p);}
}
for(const a of m.assets){const b=fs.readFileSync('public'+a.url);assert.equal(crypto.createHash('sha256').update(b).digest('hex'),a.sha256);assert(b.length<1000000);if(a.url.endsWith('.js'))new vm.Script(b.toString());}
assert(html.includes('<script async id="atlasLocale" src="/api/atlas-locale"></script>'),'Regional lookup must not block data loading');
const scripts=[...html.matchAll(/<script defer src="([^"]+)"/g)].map(x=>x[1]);
const splashAssets=m.assets.filter(a=>/^\/assets\/atlas-splash\.[^.]+\.js$/.test(a.url));
assert.equal(splashAssets.length,1,'Exactly one versioned splash script');
assert.equal(scripts.length,1,'Only the atlas loader is deferred');
const intro=splashAssets[0].url,entry='<script data-entry="'+intro+'">';
const style=m.assets.find(a=>/^\/assets\/atlas-splash\.[^.]+\.css$/.test(a.url)).url;
assert(html.includes('<div id="atlasBootScreen" aria-hidden="true"></div>'),'Never paint a temporary title or picture before the interactive intro');
assert(html.slice(0,1024).includes('<meta charset="utf-8"')&&html.slice(0,1024).includes('background:#020306'),'Dark first response and early UTF-8 metadata');
const entryCss=fs.readFileSync('public'+style,'utf8');
assert(!html.includes('cs-placeholder')&&!/url\([^)]*earth[^)]*\.jpg/.test(entryCss),'Only the renderer shows Earth');
assert(entryCss.includes('#atlasBootScreen:empty,#atlasBootScreen[data-splash=earth]'),'Keep the backdrop identical while parsing the entry script');
assert(entryCss.includes('#atlasBootScreen[data-earth-ready=true] .cs-sphere{opacity:1}')&&entryCss.includes('.cs-sphere{opacity:0;'),'Expose the canvas only after the first draw');
assert(html.includes(entry+fs.readFileSync('public'+intro,'utf8')+'</script>'),'Serve the tested clock and globe with the document');
assert(html.includes('<style data-entry="'+style+'">'+fs.readFileSync('public'+style,'utf8')+'</style>'));
assert(!html.includes('src="'+intro+'"')&&!html.includes('href="'+intro+'"')&&!html.includes('href="'+style+'"'),'No second download for inline assets');
assert(html.indexOf('id="atlasBootScreen"')<html.indexOf(entry)&&html.indexOf(entry)<html.indexOf('rel="stylesheet"')&&html.indexOf('rel="stylesheet"')<html.indexOf('<script defer'),'Interactive splash must start before blocking styles and atlas hydration');
assert(scripts[0].includes('/atlas-loader.'));assert(m.runtimes.length>0);for(const p of m.runtimes)assert(fs.existsSync('public'+p));
assert(fs.readFileSync('public/robots.txt','utf8').includes('Sitemap: '+base+'/sitemap.xml'));const sitemap=fs.readFileSync('public/sitemap.xml','utf8');assert.equal((sitemap.match(/<loc>/g)||[]).length,m.urls.length);assert(!/<loc>[^<]*[?]/.test(sitemap));
assert.equal(fs.readFileSync('public/'+m.indexNowKey+'.txt','utf8'),m.indexNowKey);assert(fs.readFileSync('public/social-card.png').subarray(1,4).equals(Buffer.from('PNG')));
assert.equal(JSON.parse(fs.readFileSync('vercel.json')).outputDirectory,'public');
console.log(JSON.stringify({pass:true,pages,internalLinks:links,htmlBytes:m.htmlBytes,cachedAssets:m.assets.length,checks:'metadata, canonical URLs, language alternates, real internal links, sitemap, robots, ordered scripts, data integrity, social image'}));
