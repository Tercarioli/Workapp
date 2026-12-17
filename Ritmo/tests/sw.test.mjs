import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFile,access} from 'node:fs/promises';
const source=await readFile(new URL('../sw.js',import.meta.url),'utf8');
test('instalación atómica, activación y navegación offline',async()=>{
  const handlers={}, stored=new Map(), removed=[];
  const root='https://example.test/Ritmo/';
  const cache={addAll:async requests=>{
    for(const req of requests){
      const path=req.url.replace(root,'');
      if(path)await access(new URL('../'+path,import.meta.url));
      stored.set(req.url,{shell:req.url});
    }
  },match:async req=>stored.get(typeof req==='string'?req:req.url)};
  const context={
    URL,Request:class{constructor(path){this.url=new URL(path,root).href}},
    self:{location:{href:root+'sw.js'},clients:{claim:async()=>{}},addEventListener:(name,handler)=>handlers[name]=handler},
    caches:{open:async()=>cache,keys:async()=>['ritmo-v1','ritmo-v2-20261217','other-app'],delete:async k=>removed.push(k)},
    fetch:()=>Promise.reject(Error('offline'))
  };
  vm.runInNewContext(source,context);
  let promise;const waitUntil=p=>promise=p;
  handlers.install({waitUntil});await promise;assert.equal(stored.size,9);
  handlers.activate({waitUntil});await promise;assert.deepEqual(removed,['ritmo-v1']);
  const respondWith=p=>promise=p;
  handlers.fetch({request:{method:'GET',mode:'navigate',url:root},respondWith});
  assert.equal((await promise).shell,root+'index.html');
  handlers.fetch({request:{method:'GET',mode:'cors',url:root+'app.mjs'},respondWith});
  assert.equal((await promise).shell,root+'app.mjs');
});
