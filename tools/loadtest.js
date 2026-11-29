'use strict';
// Teste de carga leve: N clientes WebSocket com IPs simulados via cf-connecting-ip.
// Uso: node tools/loadtest.js [clientes=30] [segundos=10] [host=127.0.0.1:80]
const WebSocket=require('ws');
const count=Math.max(1,Math.min(200,Number(process.argv[2])||30));
const seconds=Math.max(2,Math.min(120,Number(process.argv[3])||10));
const host=process.argv[4]||'127.0.0.1:80';
const room='loadtest_'+Date.now();
const clients=[];
let snapshots=0,errors=0,started=Date.now();
function open(i){
  return new Promise(res=>{
    const ip='10.0.'+Math.floor(i/250)+'.'+(i%250+1);
    // cf-ray simula o proxy da Cloudflare (o servidor só confia em cf-connecting-ip com CF-RAY).
    const ws=new WebSocket('ws://'+host,{headers:{'cf-connecting-ip':ip,'cf-ray':'loadtest-'+i}});
    const c={ws,id:null,last:0,snaps:0,errors:0};
    ws.on('open',()=>ws.send(JSON.stringify({type:'join',name:'BOT'+i,token:'load_'+i,room,
      contract:'core',skinId:'ghillie',squad:'LOAD'})));
    ws.on('message',d=>{
      try{
        const j=JSON.parse(d);
        if(j.type==='welcome'){ c.id=j.id; res(c); }
        if(j.type==='snapshot'){ c.last=Date.now(); c.snaps++; snapshots++; }
      }catch(e){ errors++; c.errors++; }
    });
    ws.on('error',()=>{ errors++; c.errors++; res(c); });
    setTimeout(()=>res(c),3000);
  });
}
(async()=>{
  for(let i=0;i<count;i+=20) clients.push(...await Promise.all(Array.from({length:Math.min(20,count-i)},(_,k)=>open(i+k))));
  const tick=setInterval(()=>{
    for(const c of clients) if(c.ws.readyState===1){
      const x=40+Math.random()*60, y=40+Math.random()*60;
      c.ws.send(JSON.stringify({type:'input',x,y,h:2,yaw:Math.random()*6.28,pitch:0,t:Date.now()}));
      if(Math.random()<.01) c.ws.send(JSON.stringify({type:'chat',channel:'squad',text:'load'}));
    }
  },200);
  await new Promise(r=>setTimeout(r,seconds*1000));
  clearInterval(tick);
  const alive=clients.filter(c=>c.ws.readyState===1).length;
  const idle=clients.filter(c=>Date.now()-c.last>4000).length;
  const rate=snapshots/Math.max(1,(Date.now()-started)/1000);
  console.log(JSON.stringify({clients:count,seconds,alive,idle,snapshots,snapsPerSec:+rate.toFixed(1),errors,
    perClientMin:Math.min(...clients.map(c=>c.snaps)),perClientMax:Math.max(...clients.map(c=>c.snaps))}));
  for(const c of clients) c.ws.close();
  process.exit(0);
})();
