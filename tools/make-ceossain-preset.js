const fs=require('fs'),path=require('path');
const S=require('../shared.js');
const base=JSON.parse(fs.readFileSync(path.join(__dirname,'..','maps','default.json'),'utf8'));
const objects=(base.objects||[]).filter(o=>/extract_beacon|pickup_/.test(o.modelId));
let seed=0x5eed1337;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
const sz={x:72.5,y:79.5,radius:18};
const place=(kind,count,prefix,scaleRange)=>{
  let added=0,tries=0;
  while(added<count&&tries++<600){
    const x=6+rnd()*132,y=6+rnd()*132;
    if(Math.hypot(x-sz.x,y-sz.y)<26) continue;
    if(objects.some(o=>Math.hypot(o.x-x,o.y-y)<3)) continue;
    const scale=scaleRange[0]+rnd()*(scaleRange[1]-scaleRange[0]);
    objects.push({id:prefix+'_'+added,modelId:kind,x:+x.toFixed(2),y:+y.toFixed(2),
      z:+S.terrainHeight(x,y).toFixed(2),yaw:+(rnd()*Math.PI*2).toFixed(3),scale:+scale.toFixed(2),solid:true});
    added++;
  }
};
place('tree',22,'ceossain_tree',[.7,1.6]);
place('cliff-rock',14,'ceossain_rock',[.5,1.4]);
const out={objects,preset:'ceossain',source:'procedural interpretation of tech.c4d (Cinema 4D project — direct conversion unavailable)',updated:Date.now(),by:'v7.4.0'};
fs.writeFileSync(path.join(__dirname,'..','maps','ceossain.json'),JSON.stringify(out,null,1));
console.log('objects',objects.length);
