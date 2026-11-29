'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const { WebSocketServer } = require('ws');
const Shared = require('./shared.js');

// Mantém o processo vivo e registra falhas isoladas em vez de derrubar o servidor.
process.on('unhandledRejection', e => console.error('unhandledRejection:', (e && e.stack) || e));
process.on('uncaughtException', e => console.error('uncaughtException:', (e && e.stack) || e));

const Rooms = require('./server/rooms.js');
const Combat = require('./server/combat.js');
const { SpatialGrid } = require('./server/spatial.js');
const Routes = require('./server/routes.js');
const DB = require('./server/db.js');
const db = DB.initDb(__dirname);
const statsMemory = new Map();
const stmt = DB.stmtFactory(db);
function getStats(token){
  if(!token) return {token:'',name:'CONVIDADO',kills:0,deaths:0,wins:0,bossKills:0};
  if(db){
    try{
      const row=stmt('SELECT token,name,kills,deaths,wins,bossKills FROM players WHERE token=?').get(token);
      if(row) return row;
      stmt('INSERT INTO players(token,name,kills,deaths,wins,bossKills,updated) VALUES(?,?,0,0,0,0,?)').run(token,'OPERADOR',Date.now());
      return {token,name:'OPERADOR',kills:0,deaths:0,wins:0,bossKills:0};
    }catch(e){ console.warn('sqlite read:',e.message); }
  }
  if(!statsMemory.has(token)) statsMemory.set(token,{token,name:'OPERADOR',kills:0,deaths:0,wins:0,bossKills:0});
  return statsMemory.get(token);
}
function setStatsName(token,name){
  if(!token) return;
  const s=getStats(token); s.name=name; s.updated=Date.now();
  if(db){ try{ stmt('UPDATE players SET name=?, updated=? WHERE token=?').run(name,s.updated,token); }catch(e){} }
}
function bumpStat(token,field,amount){
  if(!token) return;
  const s=getStats(token); s[field]=(s[field]||0)+amount; s.updated=Date.now();
  if(db){ try{ stmt('UPDATE players SET '+field+'=?, name=?, updated=? WHERE token=?').run(s[field],s.name,s.updated,token); }catch(e){ console.warn('sqlite write:',e.message); } }
}
const stashMemory=new Map();
function emptyStash(){ return {credits:0,cores:0,scrap:0,xp:0,unlockedSkins:[],unlockedMods:[],reputation:{},faction:'avalon',titles:[],extractions:0,weaponStats:{},challenges:[],ownedWeapons:[],equippedWeapon:''}; }
function parseList(v){
  try{ const a=typeof v==='string'?JSON.parse(v||'[]'):v; return Array.isArray(a)?a:[]; }catch(e){ return []; }
}
function parseObj(v){
  try{ const o=typeof v==='string'?JSON.parse(v||'{}'):v; return o&&typeof o==='object'&&!Array.isArray(o)?o:{}; }catch(e){ return {}; }
}
function normalizeStash(r){
  if(!r) return emptyStash();
  let rep={};
  try{ rep=typeof r.reputation==='string'?JSON.parse(r.reputation||'{}'):(r.reputation||{}); }catch(e){}
  return {credits:r.credits||0,cores:r.cores||0,scrap:r.scrap||0,xp:r.xp||0,
    unlockedSkins:parseList(r.unlockedSkins),unlockedMods:parseList(r.unlockedMods),
    reputation:rep&&typeof rep==='object'?rep:{},faction:FACTIONS[r.faction]?r.faction:'avalon',
    titles:parseList(r.titles),extractions:r.extractions||0,weaponStats:parseObj(r.weaponStats),
    challenges:parseList(r.challenges),ownedWeapons:parseList(r.ownedWeapons),equippedWeapon:String(r.equippedWeapon||'')};
}
function getStash(token){
  if(!token) return emptyStash();
  if(db){
    try{
      const r=stmt('SELECT credits,cores,scrap,xp,unlockedSkins,unlockedMods,reputation,faction,titles,extractions,weaponStats,challenges,ownedWeapons,equippedWeapon FROM stash WHERE token=?').get(token);
      if(r) return normalizeStash(r);
      stmt("INSERT INTO stash(token,credits,cores,scrap,xp,unlockedSkins,unlockedMods,reputation,faction,titles,extractions,weaponStats,challenges,ownedWeapons,equippedWeapon) VALUES(?,0,0,0,0,'[]','[]','{}','avalon','[]',0,'{}','[]','[]','')").run(token);
      return emptyStash();
    }catch(e){ console.warn('sqlite stash:',e.message); }
  }
  if(!stashMemory.has(token)) stashMemory.set(token,emptyStash());
  return stashMemory.get(token);
}
function addStash(token,loot){
  if(!token) return emptyStash();
  const s=getStash(token);
  for(const k of ['credits','cores','scrap','xp']) s[k]=(s[k]||0)+(loot[k]||0);
  if(db){ try{ stmt('UPDATE stash SET credits=?,cores=?,scrap=?,xp=?,unlockedSkins=?,unlockedMods=?,reputation=?,faction=?,titles=?,extractions=?,weaponStats=?,challenges=?,ownedWeapons=?,equippedWeapon=? WHERE token=?')
    .run(s.credits,s.cores,s.scrap,s.xp,JSON.stringify(s.unlockedSkins||[]),JSON.stringify(s.unlockedMods||[]),
      JSON.stringify(s.reputation||{}),s.faction||'avalon',JSON.stringify(s.titles||[]),s.extractions||0,
      JSON.stringify(s.weaponStats||{}),JSON.stringify(s.challenges||[]),
      JSON.stringify(s.ownedWeapons||[]),s.equippedWeapon||'',token); }catch(e){} }
  return s;
}
function trackWeaponKill(p,weapon,head,dist){
  if(!p.token||!weaponSpec(weapon)) return;
  const s=getStash(p.token);
  s.weaponStats=s.weaponStats||{};
  const st=s.weaponStats[weapon]||{kills:0,headshots:0,closeKills:0};
  st.kills++; if(head) st.headshots++; if(dist<=8) st.closeKills++;
  s.weaponStats[weapon]=st;
  const done=[];
  for(const ch of WEAPON_CHALLENGES){
    if(ch.weapon!==weapon||s.challenges.includes(ch.id)) continue;
    if((st[ch.metric]||0)>=ch.goal){
      s.challenges.push(ch.id);
      if(ch.cores||ch.credits) addStash(p.token,{cores:ch.cores||0,credits:ch.credits||0});
      done.push(ch);
    }
  }
  if(db){ try{ stmt('UPDATE stash SET weaponStats=?,challenges=? WHERE token=?').run(JSON.stringify(s.weaponStats),JSON.stringify(s.challenges),p.token); }catch(e){} }
  for(const ch of done) if(p.room) event(p.room,{kind:'challengeComplete',id:p.id,name:p.name,challenge:ch.id,text:p.name+' concluiu '+ch.name+'.'});
}
function logActivity(token,kills,extractions,cores){
  if(!db||!token) return;
  try{ stmt('INSERT INTO activity(token,ts,kills,extractions,cores) VALUES(?,?,?,?,?)').run(token,Date.now(),kills||0,extractions||0,cores||0); }catch(e){}
}
function isBanned(token){
  if(!db||!token) return false;
  try{ return !!stmt('SELECT token FROM bans WHERE token=?').get(token); }catch(e){ return false; }
}
function weeklyRanking(limit){
  const n=clamp(Math.floor(Number(limit)||10),1,25);
  if(db){
    try{
      const rows=stmt("SELECT token,SUM(kills) kills,SUM(extractions) extractions,SUM(cores) cores FROM activity WHERE ts>? GROUP BY token ORDER BY kills DESC, extractions DESC LIMIT ?")
        .all(Date.now()-7*86400000,n);
      return rows.map(r=>({name:(function(){try{const s=getStats(r.token);return s.name||r.token;}catch(e){return r.token;}})(),kills:r.kills,extractions:r.extractions,cores:r.cores}));
    }catch(e){}
  }
  return [];
}
function ranking(limit){
  const n=Math.min(25,Math.max(1,Number(limit)||10));
  if(db){
    try{ return stmt('SELECT name,kills,deaths,wins,bossKills FROM players ORDER BY kills DESC, wins DESC LIMIT ?').all(n); }
    catch(e){ console.warn('sqlite rank:',e.message); }
  }
  return [...statsMemory.values()].sort((a,b)=>b.kills-a.kills).slice(0,n).map(s=>({name:s.name,kills:s.kills,deaths:s.deaths,wins:s.wins,bossKills:s.bossKills}));
}

const PORT = Number(process.env.PORT) || 80;const EXTRACT_TIME = Number(process.env.EXTRACT_TIME) || 15000;
const AIRDROP_TIME = Number(process.env.AIRDROP_TIME) || 90;
const requestHits=new Map(), adminFails=new Map(), wsIPs=new Map();
function normalizeIP(ip){
  let s=String(ip||'').trim();
  if(s.startsWith('::ffff:')) s=s.slice(7);
  if(s==='::1') s='127.0.0.1';
  if(s.startsWith('[')&&s.includes(']')) s=s.slice(1,s.indexOf(']'));
  return s||'unknown';
}
function clientIP(req){
  // O cloudflared roda na própria máquina e conecta em 127.0.0.1.
  // Só confiamos nos headers de proxy quando a conexão vem do túnel local
  // (ou quando TRUST_PROXY=1), para ninguém forjar o IP e furar o rate limit.
  const peer=normalizeIP(req.socket&&req.socket.remoteAddress);
  const local=peer==='127.0.0.1'||peer==='::1';
  if(local||process.env.TRUST_PROXY==='1'){
    const cf=req.headers['cf-connecting-ip'];
    if(cf) return normalizeIP(String(cf).split(',')[0]);
    const xff=req.headers['x-forwarded-for'];
    if(xff) return normalizeIP(String(xff).split(',')[0]);
  }
  return peer;
}
function rateLimited(req,limit){
  const ip=clientIP(req), now=Date.now(), rec=requestHits.get(ip)||{n:0,reset:now+60000};
  if(now>rec.reset){ rec.n=0; rec.reset=now+60000; }
  rec.n++; requestHits.set(ip,rec);
  if(requestHits.size>20000){
    for(const [key,v] of requestHits) if(now>v.reset) requestHits.delete(key);
  }
  return rec.n>limit;
}
const ADMIN_KEY_FILE=path.join(__dirname,'config','admin-key.json');
fs.mkdirSync(path.dirname(ADMIN_KEY_FILE),{recursive:true});
let ADMIN_KEY='123';
if(process.env.ADMIN_KEY&&process.env.ADMIN_KEY!=='123') ADMIN_KEY=process.env.ADMIN_KEY;
try{
  const saved=JSON.parse(fs.readFileSync(ADMIN_KEY_FILE,'utf8'));
  if(saved&&typeof saved.key==='string'&&saved.key&&!process.env.ADMIN_KEY) ADMIN_KEY=saved.key;
}catch(e){}
function needsKeyChange(){ return ADMIN_KEY==='123'; }
const SKIN_PRICES = {ghillie:0,neon:0,iron:600,veteran:0};
// v7.4.1 — preço unificado: nativo, importado (JSON) ou skinList().
function skinPrice(id){
  const key=String(id||'').replace(/[^a-zA-Z0-9_-]/g,'');
  if(SKIN_PRICES[key]!==undefined) return SKIN_PRICES[key];
  try{
    const meta=JSON.parse(fs.readFileSync(path.join(__dirname,'assets','skins',key+'.json'),'utf8'));
    if(meta.price!==undefined && Number.isFinite(Number(meta.price))) return Number(meta.price);
  }catch(e){}
  try{
    const s=(skinList()||[]).find(x=>x.id===key);
    if(s && s.price!==undefined && Number.isFinite(Number(s.price))) return Number(s.price);
  }catch(e){}
  return key.startsWith('skin_')?300:null;
}
const MOD_PRICES = {sight:2,mag:3,suppressor:4,brake:2};
const FACTIONS = {
  avalon:{name:'AVALON',desc:'Segurança e extração limpa'},
  sindicato:{name:'SINDICATO',desc:'Contratos de alto valor'},
  nomades:{name:'NÔMADES',desc:'Mobilidade e saque'}
};
const WEAPON_CHALLENGES=[
  {id:'m82_head',faction:'sindicato',name:'ATIRADOR DE PRECISÃO',desc:'3 headshots com a Longavista M82',weapon:'sniper',metric:'headshots',goal:3,cores:2,credits:0},
  {id:'shot_close',faction:'nomades',name:'CLOSE QUARTERS',desc:'5 abates a até 8m com a Corta-Cinzas',weapon:'shot',metric:'closeKills',goal:5,cores:0,credits:300},
  {id:'ar_steady',faction:'avalon',name:'AVALON STEADY',desc:'10 abates com a AR-7',weapon:'ar',metric:'kills',goal:10,cores:1,credits:100}
];
const FACTION_RANKS = [
  {n:1,name:'RECRUTA',extractions:1,bonus:'+20 XP'},
  {n:2,name:'OPERADOR',extractions:3,bonus:'+1 núcleo'},
  {n:3,name:'VETERANO',extractions:7,bonus:'+50 créditos'},
  {n:4,name:'LENDÁRIO',extractions:15,bonus:'skin exclusiva'}
];
function adminOK(req,body){
  if(!ADMIN_KEY) return false;
  const ip=clientIP(req), now=Date.now(), rec=adminFails.get(ip)||{n:0,until:0};
  if(rec.until>now) return false;
  const ok=(req.headers['x-admin-key']||'')===ADMIN_KEY||(body&&body.key===ADMIN_KEY);
  if(ok){ adminFails.delete(ip); return true; }
  rec.n++;
  if(rec.n>=10){ rec.until=now+5*60*1000; rec.n=0; }
  adminFails.set(ip,rec);
  return false;
}
function authorized(req,body){ return adminOK(req,body); }
function isAdminReq(req,body){
  const h=req.headers['x-admin-key'];
  return !!(h&&h===ADMIN_KEY)||!!(body&&(body.key===ADMIN_KEY||body.adminKey===ADMIN_KEY));
}
function virtualStash(admin,base){
  const s={...(base||emptyStash())};
  if(admin){
    s.credits=999999; s.cores=9999; s.scrap=9999; s.xp=999999;
    s.unlockedSkins=['*']; s.unlockedMods=['*']; s.ownedWeapons=['*'];
  }
  return s;
}
const TICK = 50;
let smokeResults = null;
const MAX_SPEED = 6.6;
const MAX_PLAYERS = 8;
const ROUND_TIME = Number(process.env.ROUND_TIME) || 180;
const WAIT_TIME = Number(process.env.WAIT_TIME) || 5;
const END_TIME = Number(process.env.END_TIME) || 8;
const WEAPON_DAMAGE = Object.fromEntries(Object.entries(Shared.WEAPON_SPECS).map(([k,v])=>[k,v.damage*v.pellets]));
const BOSS_TYPES = [
  {id:'colosso',name:'COLOSSO DE FERRO',modelId:'colosso',hp:2500,ability:'shockwave',dmg:24,radius:3.4,speed:2.0},
  {id:'glacial',name:'TIRANA GLACIAL',modelId:'glacial',hp:2900,ability:'iceNova',dmg:18,radius:6,speed:2.2},
  {id:'nox',name:'RAINHA NOX',modelId:'nox',hp:2700,ability:'volley',dmg:14,radius:12,speed:1.8},
  {id:'igneo',name:'DEVORADOR ÍGNEO',modelId:'igneo',hp:3100,ability:'charge',dmg:28,radius:4,speed:2.6},
  {id:'tita',name:'TITÃ CINZENTO',modelId:'tita',hp:4200,ability:'quake',dmg:30,radius:7,speed:1.6}
];
const TAU = Math.PI * 2;
const clamp = (v,a,b) => v < a ? a : v > b ? b : v;
const rnd = (a,b) => b + Math.random() * (a-b);

const ANIM_DIR = path.join(__dirname, 'AnimPack');
const ANIM_EXT = new Set(['.glb', '.gltf', '.fbx', '.bvh', '.json']);
function animPackList() {
  const out = [];
  const walk = (dir, prefix) => {
    let entries = [];
    try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch (e) { return; }
    for (const e of entries) {
      const rel = prefix ? prefix + '/' + e.name : e.name;
      if (e.isDirectory()) walk(path.join(dir, e.name), rel);
      else if (ANIM_EXT.has(path.extname(e.name).toLowerCase())) out.push(rel);
    }
  };
  walk(ANIM_DIR, '');
  return out.sort();
}
const ANIM_PACK_FILES = animPackList();
if (ANIM_PACK_FILES.length) console.log('AnimPack: ' + ANIM_PACK_FILES.length + ' arquivo(s) de animação disponível(is).');
// v6.1.0 — conversão automática FBX -> GLB para o Babylon retargetAnimationGroup().
const ANIM_CACHE_DIR = path.join(ANIM_DIR, '.cache');
const ANIM_CONVERTER = path.join(__dirname, 'tools', 'fbx2gltf', 'FBX2glTF-windows-x86_64', 'FBX2glTF-windows-x86_64.exe');
const ANIM_CONVERT = {
  idle: 'Arnold_Idle.fbx', run: 'Arnold_Sprint.fbx', walk: 'Arnold_Walk.fbx',
  jump: 'Arnold_Jump.fbx', attack: 'Arnold_Heavy Punch.fbx', crouch: 'Arnold_Crouch_Idle.fbx',
  death: 'Arnold_Falling.fbx'
};
const ANIM_STATUS = { running: false, done: 0, failed: 0, total: 0, last: null };
function animFbxFiles() {
  const out = [];
  const walk = (dir, prefix) => {
    let entries = [];
    try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch (e) { return; }
    for (const e of entries) {
      const rel = prefix ? prefix + '/' + e.name : e.name;
      if (e.name === '.cache') continue;
      if (e.isDirectory()) walk(path.join(dir, e.name), rel);
      else if (e.isDirectory() === false && path.extname(e.name).toLowerCase() === '.fbx') out.push(rel);
    }
  };
  walk(ANIM_DIR, '');
  return out.sort();
}
function glbNameFor(rel) {
  const alias = Object.entries(ANIM_CONVERT).find(([, f]) => f === rel);
  if (alias) return alias[0];
  return path.basename(rel, path.extname(rel)).replace(/[^a-zA-Z0-9_-]/g, '_');
}
function convertFbxToGlb(rel, name, cb) {
  try {
    fs.mkdirSync(ANIM_CACHE_DIR, { recursive: true });
    const out = path.join(ANIM_CACHE_DIR, name + '.glb');
    const child = require('child_process').spawn(ANIM_CONVERTER,
      ['--binary', '--input', path.join(ANIM_DIR, rel), '--output', out],
      { windowsHide: true, stdio: 'ignore' });
    let settled = false;
    const finish = ok => { if (!settled) { settled = true; cb && cb(ok, out); } };
    child.on('exit', code => finish(code === 0 && fs.existsSync(out)));
    child.on('error', () => finish(false));
  } catch (e) { cb && cb(false); }
}
function convertAnimPackCache(force) {
  if (ANIM_STATUS.running) return ANIM_STATUS;
  try {
    const queue = animFbxFiles().filter(rel => {
      const out = path.join(ANIM_CACHE_DIR, glbNameFor(rel) + '.glb');
      return force || !fs.existsSync(out) || fs.statSync(out).size < 1000;
    });
    ANIM_STATUS.running = true; ANIM_STATUS.total = queue.length;
    ANIM_STATUS.done = 0; ANIM_STATUS.failed = 0;
    const next = () => {
      const rel = queue.shift();
      if (!rel) {
        ANIM_STATUS.running = false; ANIM_STATUS.last = new Date().toISOString();
        console.log('AnimPack/.cache: ' + ANIM_STATUS.done + ' convertido(s), ' + ANIM_STATUS.failed + ' falha(s).');
        return;
      }
      convertFbxToGlb(rel, glbNameFor(rel), ok => {
        if (ok) ANIM_STATUS.done++; else ANIM_STATUS.failed++;
        next();
      });
    };
    next();
  } catch (e) { ANIM_STATUS.running = false; console.warn('AnimPack conversão:', e.message); }
  return ANIM_STATUS;
}
function animPackGLB() {
  const out = {};
  try {
    for (const state of Object.keys(ANIM_CONVERT)) {
      const f = path.join(ANIM_CACHE_DIR, state + '.glb');
      if (fs.existsSync(f) && fs.statSync(f).size > 1000) out[state] = '/AnimPack/.cache/' + state + '.glb';
    }
    for (const f of fs.readdirSync(ANIM_CACHE_DIR)) {
      if (!f.endsWith('.glb') || fs.statSync(path.join(ANIM_CACHE_DIR, f)).size < 1000) continue;
      const key = f.slice(0, -4);
      if (!out[key]) out[key] = '/AnimPack/.cache/' + f;
    }
  } catch (e) {}
  return out;
}
const ASSET_DIR = path.join(__dirname, 'assets', 'models');
const MAP_DIR = path.join(__dirname, 'maps');
fs.mkdirSync(ASSET_DIR, {recursive:true});
fs.mkdirSync(MAP_DIR, {recursive:true});
try {
  const saved = JSON.parse(fs.readFileSync(path.join(MAP_DIR, 'default.json'), 'utf8'));
  Shared.setMapObjects(saved.objects || []);
} catch (e) {}

function readBody(req){
  return new Promise((resolve,reject)=>{
    let raw='';
    req.on('data',chunk=>{ raw+=chunk; if(raw.length>12000000) req.destroy(); });
    req.on('end',()=>{ try{ resolve(JSON.parse(raw||'{}')); }catch(e){ reject(e); } });
    req.on('error',reject);
  });
}
function readBinary(req,limit){
  return new Promise((resolve,reject)=>{
    const parts=[]; let size=0;
    req.on('data',chunk=>{ size+=chunk.length; if(size>limit){ req.destroy(); reject(new Error('arquivo muito grande')); } else parts.push(chunk); });
    req.on('end',()=>resolve(Buffer.concat(parts)));
    req.on('error',reject);
  });
}
const SKIN_DIR=path.join(__dirname,'assets','skins');
const BACKUP_DIR=path.join(__dirname,'backups');
const ENTITY_SKINS_FILE=path.join(__dirname,'config','entity-skins.json');
const CUSTOM_ENTITIES_FILE=path.join(__dirname,'config','custom-entities.json');
const WEAPON_SKINS_FILE=path.join(__dirname,'config','weapon-skins.json');
const CUSTOM_WEAPONS_FILE=path.join(__dirname,'config','custom-weapons.json');
const SKIN_MECHANICS_FILE=path.join(__dirname,'config','skin-mechanics.json');
fs.mkdirSync(SKIN_DIR,{recursive:true});
fs.mkdirSync(BACKUP_DIR,{recursive:true});
function loadJSON(file,fallback){
  try{ return JSON.parse(fs.readFileSync(file,'utf8'))||fallback; }catch(e){ return fallback; }
}
function saveJSON(file,obj){ fs.mkdirSync(path.dirname(file),{recursive:true}); fs.writeFileSync(file,JSON.stringify(obj,null,1)); }
let ENTITY_SKINS=loadJSON(ENTITY_SKINS_FILE,{});
let CUSTOM_ENTITIES=loadJSON(CUSTOM_ENTITIES_FILE,{});
let WEAPON_SKINS=loadJSON(WEAPON_SKINS_FILE,{});
let CUSTOM_WEAPONS=loadJSON(CUSTOM_WEAPONS_FILE,[]);
let SKIN_MECHANICS=loadJSON(SKIN_MECHANICS_FILE,{});
for(const [file,val] of [[ENTITY_SKINS_FILE,{}],[CUSTOM_ENTITIES_FILE,{}],[WEAPON_SKINS_FILE,{}],[CUSTOM_WEAPONS_FILE,[]],[SKIN_MECHANICS_FILE,{}]]){
  if(!fs.existsSync(file)) saveJSON(file,val);
}
const BASE_WEAPONS=[
  {id:'ar7',weaponId:'ar',name:'Vanguarda AR-7',category:'rifle',damage:23,fireRate:480,magSize:30,reloadTime:1.7,spread:.012,range:46,falloff:0,pellets:1,headshotMult:1.8,adsFov:48,soundProfile:'rifle'},
  {id:'shot12',weaponId:'shot',name:'Corta-Cinzas 12',category:'shotgun',damage:11,fireRate:82,magSize:6,reloadTime:2.1,spread:.060,range:19,falloff:.58,pellets:9,headshotMult:1.5,adsFov:52,soundProfile:'shotgun'},
  {id:'vesper9',weaponId:'smg',name:'Vesper-9',category:'smg',damage:14,fireRate:820,magSize:36,reloadTime:1.45,spread:.03,range:32,falloff:.34,pellets:1,headshotMult:1.7,adsFov:48,soundProfile:'smg'},
  {id:'m82',weaponId:'sniper',name:'Longavista M82',category:'sniper',damage:88,fireRate:55,magSize:5,reloadTime:2.4,spread:.003,range:110,falloff:.08,pellets:1,headshotMult:2,adsFov:38,soundProfile:'sniper',scope:3}
];
function weaponSpec(id){
  const w=CUSTOM_WEAPONS.find(x=>x.id===id||x.weaponId===id)||BASE_WEAPONS.find(x=>x.id===id||x.weaponId===id);
  if(!w) return null;
  return {...w,headMult:clamp(Number(w.headshotMult??w.headMult??1.8),1,4),
    cooldownMs:clamp(60000/clamp(Number(w.fireRate)||480,30,1500),35,2000),
    pellets:clamp(Math.round(Number(w.pellets)||1),1,12)};
}
function broadcastWeapons(){
  const msg={type:'weaponsUpdated',customWeapons:CUSTOM_WEAPONS,weaponSkins:WEAPON_SKINS};
  for(const room of rooms.values()) broadcast(room,msg);
}
function runBackup(){
  const day=new Date().toISOString().slice(0,10);
  try{
    fs.copyFileSync(path.join(__dirname,'data.db'),path.join(BACKUP_DIR,'data-'+day+'.db'));
    const map=path.join(MAP_DIR,'default.json');
    if(fs.existsSync(map)) fs.copyFileSync(map,path.join(BACKUP_DIR,'map-'+day+'.json'));
    const old=fs.readdirSync(BACKUP_DIR).filter(f=>f.startsWith('data-')).sort().slice(0,-7);
    for(const f of old) fs.unlinkSync(path.join(BACKUP_DIR,f));
    const oldMaps=fs.readdirSync(BACKUP_DIR).filter(f=>f.startsWith('map-')).sort().slice(0,-7);
    for(const f of oldMaps) fs.unlinkSync(path.join(BACKUP_DIR,f));
  }catch(e){ console.warn('backup:',e.message); }
  return day;
}
setInterval(runBackup,6*60*60*1000);
function skinList(){
  try{
    return fs.readdirSync(SKIN_DIR).filter(f=>f.endsWith('.json')).map(f=>{
      try{ return JSON.parse(fs.readFileSync(path.join(SKIN_DIR,f),'utf8')); }catch(e){ return null; }
    }).filter(Boolean);
  }catch(e){ return []; }
}
function skinCategoryOf(meta){
  if(meta&&meta.skinCategory) return meta.skinCategory;
  const t=(meta&&meta.targetType)||'';
  if(t==='weapon') return 'weapon_consumable';
  if(['operator','mob','boss','custom_entity'].includes(t)) return 'character';
  if(t==='vehicle') return 'vehicle';
  if(['interactive','pickup'].includes(t)) return 'interactive';
  return 'map_object';
}
// Auditoria/boot: todo .glb sem .json (ou com metadados incompletos) é reparado.
function repairSkinMetadata(){
  let repaired=0;
  try{
    for(const file of fs.readdirSync(SKIN_DIR)){
      if(!file.endsWith('.glb')) continue;
      const id=file.slice(0,-4), metaPath=path.join(SKIN_DIR,id+'.json');
      let meta=null;
      if(fs.existsSync(metaPath)){ try{ meta=JSON.parse(fs.readFileSync(metaPath,'utf8')); }catch(e){ meta=null; } }
      const defaults={id,name:id,type:'operator_skin',targetType:'operator',targetId:'player',price:300,
        thumb:'',bounds:null,fitPos:null,fitRot:null,fitScale:1,scale:1,hitboxHeight:1.8,
        glb:true,url:'./assets/skins/'+id+'.glb',bytes:fs.statSync(path.join(SKIN_DIR,file)).size,
        skinCategory:skinCategoryOf(null),categoryConfig:{},autoRig:true,limbSeparation:.26,rigMode:'auto'};
      if(!meta) meta=defaults;
      let changed=!fs.existsSync(metaPath);
      for(const [k,v] of Object.entries(defaults)) if(meta[k]===undefined||meta[k]===null){ meta[k]=v; changed=true; }
      const realCat=skinCategoryOf(meta);
      if(!meta.skinCategory||(meta.skinCategory==='map_object'&&realCat!=='map_object')){ meta.skinCategory=realCat; changed=true; }
      if(!meta.categoryConfig){ meta.categoryConfig={}; changed=true; }
      if(changed){ meta.autoRepaired=true; meta.updated=Date.now(); fs.writeFileSync(metaPath,JSON.stringify(meta,null,1)); repaired++; }
    }
  }catch(e){ console.warn('skin audit:',e.message); }
  return repaired;
}
const SKINS_REPAIRED=repairSkinMetadata();
if(SKINS_REPAIRED) console.log('skin audit: '+SKINS_REPAIRED+' metadado(s) reparado(s).');
function thumbFor(meta){
  if(meta.thumb&&String(meta.thumb).length>40) return meta.thumb;
  const colors={operator:'#8be08a',weapon:'#ffd23f',mob:'#ff8a3d',boss:'#ff5a4e',custom_entity:'#b58cff'};
  const c=colors[meta.targetType]||'#79dcff';
  const weapon=meta.targetType==='weapon';
  const shape=weapon?'<rect x="20" y="54" width="76" height="16" fill="'+c+'"/><rect x="78" y="44" width="18" height="34" fill="'+c+'"/>'
    :'<circle cx="64" cy="40" r="14" fill="'+c+'"/><rect x="48" y="56" width="32" height="46" fill="'+c+'"/>';
  const svg='<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128"><rect width="128" height="128" fill="#0b1116"/>'
    +shape+'<rect x="12" y="110" width="104" height="4" fill="#ffd23f"/></svg>';
  return 'data:image/svg+xml;base64,'+Buffer.from(svg).toString('base64');
}
function modelList(){
  try{
    return fs.readdirSync(ASSET_DIR).filter(f=>f.endsWith('.json')).map(f=>{
      try{
        const j=JSON.parse(fs.readFileSync(path.join(ASSET_DIR,f),'utf8'));
        return {id:j.id,name:j.name||j.id,targetType:j.targetType||'operator',targetId:j.targetId||'',url:j.url||'',
          thumb:thumbFor(j),price:j.price||0,bounds:j.bounds||null,scale:j.scale||1,
          mechanic:SKIN_MECHANICS[j.id]||null,
          vertices:(((j.vertices&&j.vertices.length?j.vertices:j.positions)||[]).length)/3};
      }catch(e){ return null; }
    }).filter(Boolean);
  }catch(e){ return []; }
}
const MECHANIC_PRESETS={
  static_prop:{kind:'static_prop',solid:true,blocksBullets:true,surface:'stone'},
  vehicle:{kind:'vehicle',solid:true,blocksBullets:true,surface:'metal',maxSpeed:18,turnSpeed:2.2,hp:800,runOver:true,horn:true},
  combat_entity:{kind:'combat_entity',role:'Mob Comum',hp:60,moveSpeed:2,damage:12,attackType:'Corpo a Corpo',aggroRadius:18,lootCredits:14,lootCores:0},
  interactive:{kind:'interactive',interaction:'Cofre de Saque',duration:3,credits:60},
  ramp:{kind:'ramp',type:'ramp',solid:false,blocksBullets:true,surface:'metal',minY:0,maxY:2}
};
function modelInfo(){
  const out={};
  for(const m of modelList()) out[m.id]={bounds:m.bounds,scale:m.scale,mechanic:m.mechanic,targetType:m.targetType};
  for(const s of skinList()) out[s.id]={bounds:s.bounds||null,scale:s.scale||1,mechanic:SKIN_MECHANICS[s.id]||null,targetType:s.targetType};
  for(const id of Object.keys(SKIN_MECHANICS)) out[id]=out[id]||{bounds:null,scale:1,mechanic:SKIN_MECHANICS[id],targetType:'map_model'};
  return out;
}
let MODEL_INFO={};
function refreshModelInfo(){ MODEL_INFO=modelInfo(); Shared.invalidateCache(); }
refreshModelInfo();
function parseBounds(raw){
  try{
    const b=typeof raw==='string'?JSON.parse(raw||''):raw;
    if(b&&Array.isArray(b.min)&&Array.isArray(b.max)&&b.min.length===3&&b.max.length===3){
      const min=b.min.map(n=>clamp(Number(n)||0,-40,40)), max=b.max.map(n=>clamp(Number(n)||0,-40,40));
      if(max[0]>min[0]&&max[1]>min[1]&&max[2]>min[2]) return {min,max};
    }
  }catch(e){}
  return null;
}

const rooms = new Map();
let seq = 1;

function newRoom(id){
  const room={id,players:new Map(),mobs:new Map(),bosses:new Map(),corpses:new Map(),boxes:new Map(),squads:new Map(),custom:new Map(),vehicles:new Map(),airdrop:null,airdropT:AIRDROP_TIME,state:'WAITING',round:0,timer:WAIT_TIME,events:[]};
  for(let i=0;i<8;i++){
    const a=i/8*TAU, x=72+Math.cos(a)*13, z=72+Math.sin(a)*13, mid='m'+(i+1);
    room.mobs.set(mid,{id:mid,modelId:'scav',x,y:z,h:Shared.getSurfaceHeight(x,z,undefined,MODEL_INFO),hp:60,maxHp:60,dir:a,cd:0,respawn:0,animState:'idle'});
  }
  // Servidor PvP com mobs — sem chefes nem bots.
  rooms.set(id,room);
  return room;
}
function getRoom(id){
  const key=String(id||'geral').replace(/[^a-zA-Z0-9_-]/g,'').slice(0,20)||'geral';
  return rooms.get(key)||newRoom(key);
}
function send(ws,obj){ if(ws&&ws.readyState===1) ws.send(JSON.stringify(obj)); }
function broadcast(room,obj){
  const raw=JSON.stringify(obj);
  for(const p of room.players.values()) if(p.ws&&p.ws.readyState===1) p.ws.send(raw);
}
let _extractCache=[], _extractAt=0;
function extractionPoints(){
  const now=Date.now();
  if(now-_extractAt<1000) return _extractCache;
  _extractAt=now;
  const list=Shared.getMapObjects().filter(o=>o.modelId==='extract_beacon').map(o=>({id:o.id||('eb_'+o.x+'_'+o.y),x:o.x,y:o.y,z:o.z,name:'BEACON'}));
  list.push({id:'outpost',x:72.5,y:79.5,z:Shared.getSurfaceHeight(72.5,79.5,undefined,MODEL_INFO),name:'POSTO AVALON'});
  _extractCache=list;
  return list;
}
function syncBoxes(room){
  for(const o of Shared.getMapObjects()) if(o.modelId==='loot_box'){
    const id=o.id||('lb_'+o.x+'_'+o.y);
    if(!room.boxes.has(id)) room.boxes.set(id,{id,x:o.x,y:o.y,z:o.z,opened:false});
  }
}
function syncVehicles(room){
  for(const o of Shared.getMapObjects()){
    const mech=Shared.mechanicOf(o,MODEL_INFO);
    if(!mech||mech.kind!=='vehicle') continue;
    const vid='veh_'+o.id;
    if(!room.vehicles.has(vid)) room.vehicles.set(vid,{id:vid,objectId:o.id,modelId:o.modelId,x:o.x,y:o.y,z:o.z,yaw:o.yaw||0,
      hp:mech.hp||800,maxHp:mech.hp||800,vel:0,driver:null,destroyed:false,cfg:mech});
  }
  for(const [id,v] of room.vehicles){
    if(!Shared.getMapObjects().some(o=>o.id===v.objectId)) room.vehicles.delete(id);
  }
}
function tickVehicles(room,dt){
  if(room.state!=='ACTIVE') return;
  for(const v of room.vehicles.values()){
    if(v.destroyed||!v.driver) { v.vel*=.9; continue; }
    const dr=room.players.get(v.driver);
    if(!dr||dr.dead>0){
      if(dr){ dr.vehicle=null; dr.vehicleInput=null; }
      v.driver=null; v.vel=0; continue;
    }
    const inp=dr.vehicleInput||{};
    const cfg=v.cfg||{};
    const maxSpeed=cfg.maxSpeed||18, turnSpeed=cfg.turnSpeed||2.2;
    const accel=inp.forward?1:inp.back?-1:0;
    v.vel=clamp(v.vel+accel*14*dt,-maxSpeed*.45,maxSpeed);
    if(inp.left) v.yaw-=turnSpeed*dt;
    if(inp.right) v.yaw+=turnSpeed*dt;
    if(inp.brake) v.vel*=.86;
    if(Math.abs(v.vel)<.05) v.vel=0;
    const nx=v.x+Math.cos(v.yaw)*v.vel*dt, ny=v.y+Math.sin(v.yaw)*v.vel*dt;
    if(!Shared.isSolidAt(nx,ny,v.z,MODEL_INFO,v.objectId)){ v.x=nx; v.y=ny; }
    else v.vel*=-.2;
    v.z=Shared.getSurfaceHeight(v.x,v.y,v.z,MODEL_INFO,v.objectId);
    dr.x=v.x-Math.cos(v.yaw)*.9; dr.y=v.y-Math.sin(v.yaw)*.9; dr.h=v.z; dr.yaw=v.yaw;
    if(cfg.runOver!==false&&Math.abs(v.vel)>4){
      for(const m of room.mobs.values()){
        if(m.respawn>0) continue;
        if(Shared.isInSafeZone(m.x,m.y)||Shared.isInSafeZone(v.x,v.y)) continue;
        if(Math.hypot(m.x-v.x,m.y-v.y)<1.6){ m.hp-=Math.round(Math.abs(v.vel)*4); if(m.hp<=0){ m.respawn=8; dr.kills++; event(room,{kind:'kill',killer:dr.id,victim:m.id,weapon:'atropelo',text:dr.name+' atropelou um Saqueador.'}); } }
      }
    }
  }
}
function snapshot(room){
  return {
    type:'snapshot',room:room.id,state:room.state,round:room.round,timeLeft:Math.ceil(room.timer),
    count:room.players.size,
    players:[...room.players.values()].map(p=>({id:p.id,name:p.name,model:p.model,x:+p.x.toFixed(3),y:+p.y.toFixed(3),z:+p.h.toFixed(3),yaw:+p.yaw.toFixed(3),pitch:+p.pitch.toFixed(3),hp:Math.ceil(p.hp),vy:+(p.vh||0).toFixed(3),animState:p.dead>0?'dead':p.moving?'walk':'idle',kills:p.kills,deaths:p.deaths,
      skinId:p.skinId,mods:p.mods,squad:p.squad,extracting:p.extract?{point:p.extract.point,left:+Math.max(0,p.extract.until-Date.now()).toFixed(0)}:null})),
    mobs:[...room.mobs.values()].filter(m=>m.respawn<=0).map(m=>({id:m.id,modelId:m.modelId,skinId:(ENTITY_SKINS['mob:'+m.modelId]||{}).skinId||null,scale:(ENTITY_SKINS['mob:'+m.modelId]||{}).scale||1,x:+m.x.toFixed(3),y:+m.y.toFixed(3),z:+m.h.toFixed(3),yaw:+m.dir.toFixed(3),hp:Math.ceil(m.hp),animState:m.animState})),
    bosses:[...room.bosses.values()].filter(b=>b.respawn<=0).map(b=>({id:b.id,modelId:b.modelId,name:b.name,ability:b.ability,skinId:(ENTITY_SKINS['boss:'+b.modelId]||{}).skinId||null,scale:(ENTITY_SKINS['boss:'+b.modelId]||{}).scale||b.scale||3,x:+b.x.toFixed(3),y:+b.y.toFixed(3),z:+b.h.toFixed(3),yaw:+b.dir.toFixed(3),hp:Math.ceil(b.hp),maxHp:b.maxHp,animState:b.animState})),
    custom:[...room.custom.values()].filter(e=>e.respawn<=0).map(e=>({id:e.id,modelId:e.configId,name:e.name,
      skinId:((ENTITY_SKINS['custom_entity:'+e.configId]||ENTITY_SKINS['mob:'+e.configId]||{}).skinId)||null,
      scale:e.cfg.scale,x:+e.x.toFixed(3),y:+e.y.toFixed(3),z:+e.z.toFixed(3),yaw:+(e.dir||0).toFixed(3),hp:Math.ceil(e.hp),maxHp:e.maxHp,animState:e.animState,behavior:e.cfg.behavior})),
    corpses:[...room.corpses.values()].map(c=>({id:c.id,x:+c.x.toFixed(2),y:+c.y.toFixed(2),z:+c.z.toFixed(2),loot:c.loot})),
    boxes:[...room.boxes.values()].map(b=>({id:b.id,x:+b.x.toFixed(2),y:+b.y.toFixed(2),z:+b.z.toFixed(2),opened:b.opened})),
    vehicles:[...room.vehicles.values()].map(v=>({id:v.id,objectId:v.objectId,modelId:v.modelId,x:+v.x.toFixed(3),y:+v.y.toFixed(3),z:+v.z.toFixed(3),
      yaw:+v.yaw.toFixed(3),hp:Math.ceil(v.hp),maxHp:v.maxHp,driver:v.driver||null,destroyed:!!v.destroyed,speed:+((v.vel||0)).toFixed(2)})),
    extracts:extractionPoints(),airdrop:room.airdrop?{id:room.airdrop.id,x:+room.airdrop.x.toFixed(2),y:+room.airdrop.y.toFixed(2),z:+room.airdrop.z.toFixed(2),opened:room.airdrop.opened,left:Math.max(0,room.airdrop.until-Date.now())}:null,
    worldEvent:room.worldEvent?{kind:room.worldEvent.kind,name:room.worldEvent.name,fog:room.worldEvent.fog,
      hotspot:room.worldEvent.hotspot||null,xpBonus:room.worldEvent.xpBonus||1,left:Math.max(0,room.worldEvent.until-Date.now())}:null
  };
}
function event(room,data){ broadcast(room,{type:'event',room:room.id,...data}); }
function broadcastWorld(room){
  if(!room.players.size) return;
  const base=snapshot(room);
  if(room.players.size===1){
    const p=room.players.values().next().value;
    if(p.ws&&p.ws.readyState===1){
      base.players=base.players.map(q=>({...q,backpack:p.backpack,contract:p.contract}));
      p.ws.send(JSON.stringify(base));
    }
    return;
  }
  const grid=room.grid;
  for(const p of room.players.values()){
    if(!p.ws||p.ws.readyState!==1) continue;
    const visible=new Set(grid?grid.query(p.x,p.y,120).map(e=>e&&e.id):[]);
    const near=e=>e&&((e.id&&visible.has(e.id))||Math.hypot(e.x-p.x,e.y-p.y)<120);
    const s={...base,
      players:base.players.filter(q=>q.id===p.id||near(q)).map(q=>q.id===p.id?{...q,backpack:p.backpack,contract:p.contract}:q),
      mobs:base.mobs.filter(near),bosses:base.bosses.filter(near),custom:base.custom.filter(near),
      corpses:base.corpses.filter(near),boxes:base.boxes.filter(near),extracts:base.extracts.filter(near)};
    p.ws.send(JSON.stringify(s));
  }
}
function resetCombat(room){
  let slot=0;
  for(const p of room.players.values()){
    const sp=Rooms.spawnFor(slot++, Shared.getSurfaceHeight, MODEL_INFO);
    p.x=sp.x; p.y=sp.y;
    const v=room.vehicles.get(p.vehicle);
    if(v&&v.driver===p.id){ v.driver=null; v.vel=0; }
    p.vehicle=null; p.vehicleInput=null; p.extract=null; p.lootT=0; p.airdropT=0; p.nextShot=0; p.lastShotSeq=0;
    p.h=Shared.getSurfaceHeight(p.x,p.y,undefined,MODEL_INFO); p.hp=100; p.vh=0; p.dead=0; p.kills=0; p.deaths=0;
  }
  for(const v of room.vehicles.values()){ v.driver=null; v.vel=0; v.hp=v.maxHp; v.destroyed=false; for(const o of Shared.getMapObjects()) if(o.id===v.objectId){ v.x=o.x; v.y=o.y; v.z=o.z; v.yaw=o.yaw||0; break; } }
  for(const m of room.mobs.values()){ m.hp=m.maxHp; m.respawn=0; m.x=72+Math.cos(m.dir)*13; m.y=72+Math.sin(m.dir)*13; m.h=Shared.getSurfaceHeight(m.x,m.y,undefined,MODEL_INFO); }
  for(const b of room.bosses.values()){ b.hp=b.maxHp; b.respawn=0; b.x=34; b.y=36; b.h=Shared.getSurfaceHeight(34,36,undefined,MODEL_INFO); b.cd=2; }
  room.corpses.clear(); room.airdrop=null; room.airdropT=AIRDROP_TIME;
  for(const box of room.boxes.values()) box.opened=false;
}
function startRound(room){
  room.round++; room.state='ACTIVE'; room.timer=ROUND_TIME; resetCombat(room);
  const spawns={};
  for(const q of room.players.values()) spawns[q.id]={x:q.x,y:q.y,h:q.h};
  event(room,{kind:'roundStart',round:room.round,spawns,text:'RODADA '+room.round+' INICIADA'});
}
function endRound(room){
  room.state='ROUND_END'; room.timer=END_TIME;
  const score=[...room.players.values()].map(p=>({id:p.id,name:p.name,kills:p.kills,deaths:p.deaths})).sort((a,b)=>b.kills-a.kills);
  if(score[0]&&score[0].kills>0){ const winner=[...room.players.values()].find(p=>p.id===score[0].id); if(winner) bumpStat(winner.token,'wins',1); }
  event(room,{kind:'roundEnd',round:room.round,score,text:'FIM DE RODADA'});
}
function updateRound(room,dt){
  room.timer-=dt;
  if(room.state==='WAITING'&&room.timer<=0&&room.players.size>=1) startRound(room);
  else if(room.state==='ACTIVE'&&room.timer<=0) endRound(room);
  else if(room.state==='ROUND_END'&&room.timer<=0){ room.state='WAITING'; room.timer=WAIT_TIME; resetCombat(room); }
}
function validateMovement(p,msg){
  const now=Date.now(), dt=clamp((now-(p.lastInputT||now))/1000,.005,.12);
  p.lastInputT=now;
  const tx=Number(msg.x), ty=Number(msg.y), th=Number(msg.h);
  if(!Number.isFinite(tx)||!Number.isFinite(ty)||!Number.isFinite(th)) return;
  const d=Math.hypot(tx-p.x,ty-p.y), max=MAX_SPEED*dt+.45;
  const beforeX=p.x, beforeY=p.y;
  if(d>max){ const a=Math.atan2(ty-p.y,tx-p.x); p.x+=Math.cos(a)*max; p.y+=Math.sin(a)*max; } else { p.x=tx; p.y=ty; }
  if(Shared.isSolidAt(p.x,p.y,p.h,MODEL_INFO)){ p.x=beforeX; p.y=beforeY; }
  p.moving=Math.hypot(p.x-beforeX,p.y-beforeY)>.01;
  const ground=Shared.getSurfaceHeight(p.x,p.y,p.h,MODEL_INFO), dh=th-p.h, maxH=8*dt+.4;
  p.h=clamp(th,p.h-maxH,p.h+maxH);
  if(p.h<ground) p.h=ground;
  p.vh=clamp(Number(msg.vy)||0,-24,12);
  if(Number.isFinite(msg.yaw)) p.yaw=msg.yaw;
  if(Number.isFinite(msg.pitch)) p.pitch=clamp(msg.pitch,-.85,.85);
  if(p.extract&&Math.hypot(p.x-p.extract.x,p.y-p.extract.y)>6) cancelExtract(p.room,p,'você saiu da baliza');
}
function rebuildGrid(room){
  const grid=room.grid||(room.grid=new SpatialGrid(16));
  grid.clear();
  for(const p of room.players.values()) grid.insert(p.id,p.x,p.y,p);
  for(const m of room.mobs.values()) if(m.respawn<=0) grid.insert(m.id,m.x,m.y,m);
  for(const b of room.bosses.values()) if(b.respawn<=0) grid.insert(b.id,b.x,b.y,b);
  for(const e of room.custom.values()) if(e.respawn<=0) grid.insert(e.id,e.x,e.y,e);
  for(const v of room.vehicles.values()) grid.insert(v.objectId||v.id,v.x,v.y,{...v,__gridKind:'vehicle'});
  for(const c of room.corpses.values()) grid.insert(c.id,c.x,c.y,c);
  for(const b of room.boxes.values()) grid.insert(b.id,b.x,b.y,b);
  for(const k of Shared.rayBlockers(MODEL_INFO)) grid.insert(k.o.id,k.o.x,k.o.y,k.o);
  return grid;
}
function nearestPlayer(room,x,y){
  const grid=room.grid; if(!grid) return null;
  let target=null, bd=Infinity;
  for(const p of grid.query(x,y,26)){
    if(!p||p.dead>0||!p.id||Shared.isInSafeZone(p.x,p.y)) continue;
    const d=Math.hypot(p.x-x,p.y-y); if(d<bd){ bd=d; target=p; }
  }
  return target;
}
function safeZoneToast(p){
  if(p&&p.ws) send(p.ws,{type:'toast',text:'ZONA SEGURA: PVP desativado no Posto Avalon',tone:'cyan'});
}
function damagePlayer(room,target,amount,attacker){
  if(target.dead>0||room.state!=='ACTIVE') return;
  if(Shared.isInSafeZone(target.x,target.y)||(attacker&&Shared.isInSafeZone(attacker.x,attacker.y))){
    safeZoneToast(attacker); return;
  }
  target.hp-=amount;
  const attackerName=attacker?(attacker.name||attacker.modelId||attacker.type||'INIMIGO'):'MUNDO';
  event(room,{kind:'damage',target:target.id,attacker:attacker?attacker.id:null,amount,hp:Math.max(0,Math.ceil(target.hp)),x:attacker&&Number.isFinite(attacker.x)?+attacker.x.toFixed(2):0,y:attacker&&Number.isFinite(attacker.y)?+attacker.y.toFixed(2):0});
  if(target.extract) cancelExtract(room,target,'você foi atingido');
  if(target.hp<=0){
    if(target.extract) cancelExtract(room,target,'você foi abatido');
    dropCorpse(room,target);
    target.dead=3; target.hp=0; target.deaths++;
    const isPlayerAttacker=!!(attacker&&attacker.token);
    if(isPlayerAttacker){ attacker.kills++; bumpStat(attacker.token,'kills',1); logActivity(attacker.token,1,0,0); }
    bumpStat(target.token,'deaths',1);
    event(room,{kind:'kill',killer:attacker?attacker.id:'MUNDO',victim:target.id,weapon:isPlayerAttacker?'arma':'ambiente',text:attackerName+' abateu '+target.name+'.'});
  }
}
function syncCustom(room){
  for(const cfg of Object.values(CUSTOM_ENTITIES)){
    cfg.spawnPoints.forEach((sp,i)=>{
      const id=cfg.id+'_'+i;
      if(!room.custom.has(id)) room.custom.set(id,{id,configId:cfg.id,name:cfg.name,x:sp.x,y:sp.z,z:Shared.getSurfaceHeight(sp.x,sp.z,undefined,MODEL_INFO),
        hp:cfg.hp,maxHp:cfg.hp,respawn:0,cd:0,animState:'idle',cfg,sp});
    });
  }
  for(const [id,e] of room.custom) if(!CUSTOM_ENTITIES[e.configId]) room.custom.delete(id);
}
function updateCustomAI(room,dt){
  if(room.state!=='ACTIVE') return;
  for(const e of room.custom.values()){
    const cfg=e.cfg;
    if(e.respawn>0){ e.respawn-=dt; if(e.respawn<=0){ e.hp=e.maxHp; e.x=e.sp.x; e.y=e.sp.z; e.z=Shared.getSurfaceHeight(e.x,e.y,undefined,MODEL_INFO); e.animState='idle'; } continue; }
    e.cd-=dt;
    let target=null,bd=1e9;
    if(Shared.isInSafeZone(e.x,e.y)){
      const sx=Shared.SAFE_ZONE.x, sy=Shared.SAFE_ZONE.y, dx=e.x-sx, dy=e.y-sy, dl=Math.hypot(dx,dy)||1;
      e.x+=dx/dl*cfg.speed*dt; e.y+=dy/dl*cfg.speed*dt; e.animState='run'; continue;
    }
    for(const p of room.players.values()) if(p.dead<=0&&!Shared.isInSafeZone(p.x,p.y)){ const d=Math.hypot(p.x-e.x,p.y-e.y); if(d<bd){bd=d;target=p;} }
    if(target&&bd<cfg.aggroRange){
      e.dir=Math.atan2(target.y-e.y,target.x-e.x); e.animState='run';
      if(bd>cfg.attackRange*.8){ e.x+=Math.cos(e.dir)*cfg.speed*dt; e.y+=Math.sin(e.dir)*cfg.speed*dt; e.z=Shared.getSurfaceHeight(e.x,e.y,e.z,MODEL_INFO); }
      if(bd<cfg.attackRange&&e.cd<=0){ e.cd=cfg.behavior==='boss'?2:1.3; e.animState='attack'; damagePlayer(room,target,cfg.damage,null); }
    } else e.animState='idle';
  }
}
function updateAI(room,dt){
  if(room.state!=='ACTIVE') return;
  for(const m of room.mobs.values()){
    if(m.respawn>0){ m.respawn-=dt; if(m.respawn<=0){ m.hp=m.maxHp; m.x=72+Math.cos(m.dir)*13; m.y=72+Math.sin(m.dir)*13; m.h=Shared.getSurfaceHeight(m.x,m.y,undefined,MODEL_INFO); } continue; }
    m.cd-=dt;
    const slow=m.slowUntil&&m.slowUntil>Date.now()?.4:1;
    if(Shared.isInSafeZone(m.x,m.y)){
      const sx=Shared.SAFE_ZONE.x, sy=Shared.SAFE_ZONE.y, dx=m.x-sx, dy=m.y-sy, dl=Math.hypot(dx,dy)||1;
      m.x+=dx/dl*1.8*dt; m.y+=dy/dl*1.8*dt;
      m.h=Shared.getSurfaceHeight(m.x,m.y,m.h,MODEL_INFO); m.dir=Math.atan2(dy,dx); m.animState='run'; continue;
    }
    const target=nearestPlayer(room,m.x,m.y), d=target?Math.hypot(target.x-m.x,target.y-m.y):1e9;
    if(target&&d<13){
      m.dir=Math.atan2(target.y-m.y,target.x-m.x); m.animState='run';
      m.x=clamp(m.x+Math.cos(m.dir)*1.4*slow*dt,3,141); m.y=clamp(m.y+Math.sin(m.dir)*1.4*slow*dt,3,141);
      m.h=Shared.getSurfaceHeight(m.x,m.y,m.h,MODEL_INFO);
      if(d<1.8&&m.cd<=0){ m.cd=1.4; m.animState='attack'; damagePlayer(room,target,8,m); }
    } else { m.animState='idle'; if(Math.random()<dt*.5) m.dir+=rnd(-.6,.6); m.x=clamp(m.x+Math.cos(m.dir)*.35*dt,3,141); m.y=clamp(m.y+Math.sin(m.dir)*.35*dt,3,141); m.h=Shared.getSurfaceHeight(m.x,m.y,m.h,MODEL_INFO); }
  }
  for(const b of room.bosses.values()){
    if(b.respawn>0){ b.respawn-=dt; if(b.respawn<=0){ b.hp=b.maxHp; b.x=34; b.y=36; b.h=Shared.getSurfaceHeight(34,36,undefined,MODEL_INFO); } continue; }
    b.cd-=dt;
    const target=nearestPlayer(room,b.x,b.y), d=target?Math.hypot(target.x-b.x,target.y-b.y):1e9;
    if(target&&d<18){
      b.dir=Math.atan2(target.y-b.y,target.x-b.x); b.animState='run';
      if(d>2.6){ b.x+=Math.cos(b.dir)*(b.speed||2)*dt; b.y+=Math.sin(b.dir)*(b.speed||2)*dt; b.h=Shared.getSurfaceHeight(b.x,b.y,b.h,MODEL_INFO); }
      if(b.cd<=0&&d<(b.ability==='volley'?12:5)){
        b.cd=b.ability==='iceNova'?3.2:2.2; b.animState='attack';
        const hitList=[...room.players.values()].filter(p=>p.dead<=0&&Math.hypot(p.x-b.x,p.y-b.y)<(b.radius||4));
        if(b.ability==='volley'){ if(target) damagePlayer(room,target,b.dmg,null); }
        else for(const q of hitList) damagePlayer(room,q,b.dmg,null);
        event(room,{kind:'bossAttack',ability:b.ability,boss:b.id,name:b.name,x:+b.x.toFixed(2),y:+b.y.toFixed(2),z:+b.h.toFixed(2),radius:b.radius,
          text:b.name+' — '+({shockwave:'ONDA DE CHOQUE',iceNova:'NOVA DE GELO',volley:'SALVA ARCANA',charge:'CARGA ÍGNEA',quake:'TERREMOTO'}[b.ability]||'ATAQUE')});
      }
    } else b.animState='idle';
  }
}
function rayTarget(room,p,origin,dir,maxRange){
  let best=null, bestD=maxRange||46;
  // Broadphase: grid espacial amostra apenas as células próximas ao raio.
  const grid=room.grid;
  const rayHits=grid?grid.ray(origin[0],origin[2],dir[0],dir[2],bestD):null;
  const candidateIds=new Set(rayHits?rayHits.map(e=>e&&e.id):[]);
  // 1) Objetos do mapa: OBB exato dos bounds reais da skin (bloqueia tiros conforme mecânica).
  const blockers=Shared.rayBlockers(MODEL_INFO);
  for(const k of blockers){
    if(rayHits&&!candidateIds.has(k.o.id)) continue;
    if(Math.abs(k.o.x-origin[0])>bestD+3||Math.abs(k.o.y-origin[2])>bestD+3) continue;
    const hit=Shared.rayOBB(origin,dir,k.o,MODEL_INFO,bestD);
    if(!hit||hit.dist>=bestD) continue;
    const vehicle=[...room.vehicles.values()].find(v=>v.objectId===k.o.id);
    bestD=hit.dist;
    best={id:k.o.id,kind:'world',x:hit.x,y:hit.z,z:hit.y,dist:hit.dist,impactY:hit.y,
      surface:k.surface,obj:vehicle||k.o,name:k.o.modelId||k.o.id,vehicle};
  }
  // 2) Entidades: hitbox vertical e headshot pelos bounds reais da skin vinculada.
  const targets=[...room.players.values()].filter(q=>q.id!==p.id&&q.dead<=0&&!(p.squad&&q.squad===p.squad)&&!Shared.isInSafeZone(q.x,q.y))
    .map(q=>({id:q.id,hp:q.hp,kind:'player',x:q.x,y:q.y,h:q.h,scale:1,skinId:q.skinId,obj:q,name:q.name,r:.62,center:q.h+1}))
    .concat([...room.mobs.values()].filter(m=>m.respawn<=0).map(m=>({id:m.id,hp:m.hp,kind:'mob',x:m.x,y:m.y,h:m.h,scale:1,skinId:(ENTITY_SKINS['mob:'+m.modelId]||{}).skinId||m.skinId,obj:m,name:'Saqueador',r:.8,center:m.h+.9})))
    .concat([...room.bosses.values()].filter(b=>b.respawn<=0).map(b=>({id:b.id,hp:b.hp,kind:'boss',x:b.x,y:b.y,h:b.h,scale:1,skinId:(ENTITY_SKINS['boss:'+b.modelId]||{}).skinId||b.skinId,obj:b,name:b.name||'Colosso',r:1.4,center:b.h+1.7})))
    .concat([...room.custom.values()].filter(e=>e.respawn<=0).map(e=>({id:e.id,hp:e.hp,kind:'custom',x:e.x,y:e.y,h:e.z,scale:e.cfg.scale||1,skinId:e.cfg.skinId,obj:e,name:e.name,r:(e.cfg.scale||1)*.7,center:e.z+(e.cfg.scale||1)})));
  for(const t of targets){
    if(rayHits&&!candidateIds.has(t.id)) continue;
    const hit=Shared.rayEntity(origin,dir,t,MODEL_INFO,bestD,{radius:t.r,center:t.center});
    if(!hit||hit.dist>=bestD) continue;
    bestD=hit.dist;
    best={...t,dist:hit.dist,impactY:hit.impactY,headshot:hit.headshot,surface:'flesh'};
  }
  return best;
}
function applyAreaDamage(room,p,x,y,radius,damage,kind){
  const grid=room.grid||rebuildGrid(room);
  let hits=0;
  for(const t of grid.query(x,y,radius)){
    if(!t||t.id===p.id||t.hp===undefined||t.dead>0||t.respawn>0) continue;
    const d=Math.hypot(t.x-x,t.y-y); if(d>radius) continue;
    if(t.kind==='player'&&(p.squad&&t.squad===p.squad)) continue;
    if(Shared.isInSafeZone(t.x,t.y)) continue;
    const dmg=Combat.clampDamage(damage*(1-(d/radius)*.55));
    hits++;
    if(kind==='smoke'){
      t.slowUntil=Date.now()+5000;
      if(t.kind==='player') t.smokeUntil=Date.now()+3500;
      continue;
    }
    if(t.kind==='player') damagePlayer(room,t,dmg,p);
    else { t.hp-=dmg; if(t.hp<=0){ t.respawn=t.kind==='mob'?8:20; p.kills++; bumpStat(p.token,t.kind==='boss'?'bossKills':'kills',1); } }
    event(room,{kind:'hitConfirm',shooter:p.id,target:t.id,damage:dmg,hp:Math.max(0,Math.ceil(t.hp)),
      x:+t.x.toFixed(2),y:+t.y.toFixed(2),z:+t.h.toFixed(2),surface:'flesh'});
  }
  return hits;
}
function handleTactical(room,p,msg){
  if(p.dead>0||room.state!=='ACTIVE') return;
  if(Shared.isInSafeZone(p.x,p.y)){ safeZoneToast(p); return; }
  const kind=msg.kind==='smoke'?'smoke':'frag';
  const cooldown=kind==='smoke'?9000:6000, radius=kind==='smoke'?9:6, damage=kind==='smoke'?0:64;
  const now=Date.now();
  if(now<(p.nextTactical||0)) return;
  const o=Array.isArray(msg.origin)?msg.origin:null, tgt=Array.isArray(msg.target)?msg.target:null;
  if(!o||!tgt||o.length!==3||tgt.length!==3) return;
  let dx=tgt[0]-o[0], dy=tgt[1]-o[1], dl=Math.hypot(dx,dy);
  if(!Number.isFinite(dl)||dl<.5) return;
  const dist=clamp(dl,2,28); dx/=dl; dy/=dl;
  const x=clamp(o[0]+dx*dist,2,142), y=clamp(o[1]+dy*dist,2,142);
  const h=Shared.getSurfaceHeight(x,y,undefined,MODEL_INFO);
  p.nextTactical=now+cooldown;
  const fuse=kind==='smoke'?.4:Math.max(.35,dist/22);
  event(room,{kind:'tactical',shooter:p.id,ability:kind,x:+x.toFixed(2),y:+y.toFixed(2),z:+h.toFixed(2),radius,fuse,cooldown});
  send(p.ws,{type:'tacticalAck',kind,cooldown,radius,fuse});
  setTimeout(()=>{
    if(!rooms.has(room.id)) return;
    const hits=applyAreaDamage(room,p,x,y,radius,damage,kind);
    event(room,{kind:'explosion',ability:kind,x:+x.toFixed(2),y:+y.toFixed(2),z:+h.toFixed(2),radius,hits});
  },fuse*1000);
}
function tickWorldEvents(room,dt){
  const now=Date.now();
  if(room.worldEvent&&now>=room.worldEvent.until){
    event(room,{kind:'worldEvent',action:'end',event:room.worldEvent.kind,text:'Evento encerrado: '+room.worldEvent.name+'.'});
    room.worldEvent=null; room.nextEventAt=now+90000; return;
  }
  if(room.worldEvent||now<(room.nextEventAt||now+45000)) return;
  const kind=(room.eventIndex=(room.eventIndex||0)+1)%2?'ash_storm':'overload';
  const until=now+90000;
  if(kind==='ash_storm'){
    room.worldEvent={kind,name:'TEMPESTADE DE CINZAS',until,xpBonus:1.25,fog:.014};
    event(room,{kind:'worldEvent',action:'start',event:kind,name:'TEMPESTADE DE CINZAS',fog:.014,xpBonus:1.25,until,text:'Tempestade de Cinzas: visibilidade reduzida e +25% XP na extração.'});
  } else {
    const x=20+Math.random()*104, y=20+Math.random()*104;
    room.worldEvent={kind,name:'SINAL DE SOBRECARGA',until,hotspot:{x:+x.toFixed(2),y:+y.toFixed(2)},xpBonus:1,fog:.0075};
    for(let i=0;i<3;i++) if(room.mobs.size<40){
      const id='mob_event_'+Date.now()+'_'+i, ang=i*2.1;
      room.mobs.set(id,{id,modelId:'scav',x:clamp(x+Math.cos(ang)*4,3,141),y:clamp(y+Math.sin(ang)*4,3,141),
        h:Shared.getSurfaceHeight(x,y,undefined,MODEL_INFO),hp:60,maxHp:60,dir:ang,cd:0,respawn:0,moving:false,animState:'idle'});
    }
    event(room,{kind:'worldEvent',action:'start',event:kind,name:'SINAL DE SOBRECARGA',hotspot:{x:+x.toFixed(2),y:+y.toFixed(2)},fog:.0075,xpBonus:1,until,text:'Sinal de Sobrecarga: hotspot de alto valor marcado, guarda hostil detectada.'});
  }
}
function handleShot(room,p,msg){
  if(p.dead>0||room.state!=='ACTIVE') return;
  if(Shared.isInSafeZone(p.x,p.y)){ safeZoneToast(p); return; }
  const o=msg.origin, d=msg.dir, spec=weaponSpec(msg.weapon);
  if(!spec||!Array.isArray(o)||!Array.isArray(d)||o.length!==3||d.length!==3) return;
  if(Math.hypot(o[0]-p.x,o[1]-p.y)>2.6||Math.abs(o[2]-(p.h+1.55))>2.2) return;
  const l=Math.hypot(d[0],d[1],d[2]); if(l<.001) return;
  const seq=Number(msg.seq)||0;
  if(seq&&seq<=(p.lastShotSeq||0)) return;
  if(seq) p.lastShotSeq=seq;
  const now=Date.now();
  if(now<(p.nextShot||0)) return;
  p.nextShot=now+spec.cooldownMs;
  const base=[d[0]/l,d[1]/l,d[2]/l];
  const mult=clamp(Number(msg.dmgMult)||1,.5,2);
  event(room,{kind:'shot',shooter:p.id,x:o[0],y:o[1],z:o[2],dir:base.slice(),weapon:msg.weapon,suppressed:!!msg.suppressed});
  let anyHit=false;
  for(let pellet=0;pellet<spec.pellets;pellet++){
    const sx=base[0]+rnd(spec.spread,-spec.spread), sy=base[1]+rnd(spec.spread,-spec.spread), sz=base[2]+rnd(spec.spread,-spec.spread);
    const sl=Math.hypot(sx,sy,sz)||1, dir=[sx/sl,sy/sl,sz/sl];
    const O=[o[0],o[2],o[1]], D=[dir[0],dir[2],dir[1]];
    const t=rayTarget(room,p,O,D,spec.range);
    if(!t) continue;
    if(t.kind!=='world'&&Shared.isInSafeZone(t.x,t.y)){ safeZoneToast(p); continue; }
    anyHit=true;
    const fall=clamp(1-(t.dist/spec.range)*spec.falloff,.25,1);
    const head=t.kind==='world'?false:!!(t.headshot!==undefined?t.headshot:t.impactY>(t.h??t.z??0)+t.r*.33);
    const dmg=Combat.clampDamage(spec.damage*mult*fall*(head?spec.headMult:1));
    if(t.kind==='world'){
      if(t.vehicle){
        t.vehicle.hp=Math.max(0,(t.vehicle.hp||0)-dmg);
        if(t.vehicle.hp<=0&&!t.vehicle.destroyed){
          t.vehicle.destroyed=true;
          event(room,{kind:'vehicleDestroyed',id:t.vehicle.id,x:+t.vehicle.x.toFixed(2),y:+t.vehicle.y.toFixed(2),z:+t.vehicle.z.toFixed(2),text:'Veículo destruído.'});
        }
      }
      event(room,{kind:'impact',shooter:p.id,x:+t.x.toFixed(2),y:+t.y.toFixed(2),z:+t.impactY.toFixed(2),surface:t.surface,
        hp:t.vehicle?Math.max(0,Math.ceil(t.vehicle.hp)):undefined,id:t.id});
      continue;
    }
    t.obj.hp-=dmg;
    event(room,{kind:'hitConfirm',shooter:p.id,target:t.id,hp:Math.max(0,Math.ceil(t.obj.hp)),damage:dmg,headshot:head,
      x:+t.x.toFixed(2),y:+t.y.toFixed(2),z:+t.impactY.toFixed(2),surface:'flesh'});
    if(t.kind==='player'){
      event(room,{kind:'damage',target:t.id,attacker:p.id,amount:dmg,hp:Math.max(0,Math.ceil(t.obj.hp)),x:+p.x.toFixed(2),y:+p.y.toFixed(2)});
    }
    if(t.obj.hp<=0){
      if(t.kind==='player'){
        if(t.obj.extract) cancelExtract(room,t.obj,'você foi abatido');
        dropCorpse(room,t.obj);
        t.obj.dead=3; t.obj.hp=0; t.obj.deaths++; p.kills++;
        addBackpack(p,{credits:120,scrap:1});
        bumpStat(p.token,'kills',1); logActivity(p.token,1,0,0); bumpStat(t.obj.token,'deaths',1);
      } else {
        if(t.kind==='mob') t.obj.respawn=8;
        else if(t.kind==='custom') t.obj.respawn=t.obj.cfg.spawnPoints[0]?.respawnSec||30;
        else t.obj.respawn=20;
        p.kills++; bumpStat(p.token,t.kind==='boss'?'bossKills':'kills',1);
        if(t.kind==='custom') addBackpack(p,{credits:t.obj.cfg.creditReward,xp:t.obj.cfg.xpReward});
        else addBackpack(p,t.kind==='boss'?{credits:280,cores:t.obj.maxHp>3000?2:1,scrap:2}:{credits:14,scrap:Math.random()<.25?1:0});
      }
      event(room,{kind:'kill',killer:p.id,victim:t.id,weapon:msg.weapon||'arma',headshot:head,text:p.name+' abateu '+t.name+'.'});
      trackWeaponKill(p,msg.weapon,head,t.dist);
    }
  }
  if(!anyHit) event(room,{kind:'miss',shooter:p.id});
}
function addBackpack(p,loot){
  for(const k of ['credits','cores','scrap','xp']) p.backpack[k]=(p.backpack[k]||0)+(loot[k]||0);
  send(p.ws,{type:'loot',loot:p.backpack});
}
function dropCorpse(room,p){
  if(['credits','cores','scrap'].every(k=>!p.backpack[k])) return;
  const id='bag_'+p.id+'_'+Date.now(), bag={id,x:p.x,y:p.y,z:p.h,loot:{...p.backpack},ts:Date.now()};
  room.corpses.set(id,bag);
  p.backpack={credits:0,cores:0,scrap:0};
  send(p.ws,{type:'loot',loot:p.backpack});
  event(room,{kind:'corpseDropped',id,x:+p.x.toFixed(2),y:+p.y.toFixed(2),z:+p.h.toFixed(2),text:'Saco de loot deixado por '+p.name+'.'});
}
function extractPlayer(room,p){
  const loot={...p.backpack};
  if(room.worldEvent&&room.worldEvent.xpBonus&&loot.xp) loot.xp=Math.round(loot.xp*room.worldEvent.xpBonus);
  const stash=addStash(p.token,loot);
  stash.extractions=(stash.extractions||0)+1;
  stash.reputation=stash.reputation||{};
  stash.reputation[stash.faction]=(stash.reputation[stash.faction]||0)+10;
  let rankName=null;
  for(const r of FACTION_RANKS) if(stash.extractions>=r.extractions&&!stash.titles.includes(r.name)){
    stash.titles.push(r.name); rankName=r.name;
    if(r.n===2) addStash(p.token,{cores:1});
    if(r.n===3) addStash(p.token,{credits:80});
    if(r.n===4&&!stash.unlockedSkins.includes('skin_lendario')) stash.unlockedSkins.push('skin_lendario');
  }
  if(db){ try{ stmt('UPDATE stash SET reputation=?,titles=?,extractions=?,unlockedSkins=? WHERE token=?')
    .run(JSON.stringify(stash.reputation),JSON.stringify(stash.titles),stash.extractions,JSON.stringify(stash.unlockedSkins),p.token); }catch(e){} }
  if(rankName) event(room,{kind:'rankUp',id:p.id,name:p.name,rank:rankName,text:p.name+' alcançou '+rankName+'.'});
  logActivity(p.token,0,1,loot.cores||0);
  p.backpack={credits:0,cores:0,scrap:0,xp:0}; p.extract=null;
  let bonus=0;
  if(p.contract==='core'&&loot.cores>0) bonus=100;
  else if(p.contract==='credits'&&loot.credits>=500) bonus=150;
  else if(p.contract==='airdrop'&&loot.scrap>=3) bonus=120;
  if(bonus) addStash(p.token,{xp:bonus});
  event(room,{kind:'extracted',id:p.id,name:p.name,loot,stash,contract:p.contract,bonus,text:p.name+' extraiu com sucesso.'});
  send(p.ws,{type:'extracted',loot,stash,bonus,contract:p.contract});
  const edge=[[8,72],[136,72],[72,8],[72,136]][Math.floor(Math.random()*4)];
  p.x=edge[0]; p.y=edge[1]; p.h=Shared.getSurfaceHeight(p.x,p.y,undefined,MODEL_INFO); p.hp=100; p.dead=0;
}
function startExtract(room,p){
  if(p.dead>0) return;
  const pt=extractionPoints().find(e=>Math.hypot(e.x-p.x,e.y-p.y)<4.5);
  if(!pt) return;
  p.extract={point:pt.id,x:pt.x,y:pt.y,until:Date.now()+EXTRACT_TIME};
  event(room,{kind:'extractStart',id:p.id,name:p.name,point:pt.id,x:+pt.x.toFixed(2),y:+pt.y.toFixed(2),z:+pt.z.toFixed(2),text:p.name+' iniciou extração em '+pt.name+'.'});
}
function cancelExtract(room,p,reason){
  if(!p.extract) return;
  p.extract=null;
  send(p.ws,{type:'extractCancel',reason:reason||'cancelada'});
}
function lootCorpse(room,p,id){
  const bag=room.corpses.get(id);
  if(!bag||Math.hypot(bag.x-p.x,bag.y-p.y)>3.5) return;
  addBackpack(p,bag.loot); room.corpses.delete(id);
  event(room,{kind:'corpseLooted',id,by:p.id,text:p.name+' saqueou um saco de loot.'});
}
function tickLootBox(room,p,dt){
  const box=[...room.boxes.values()].find(b=>!b.opened&&Math.hypot(b.x-p.x,b.y-p.y)<3);
  if(!box){ p.lootT=0; return; }
  p.lootT+=dt;
  if(p.lootT<3) return;
  p.lootT=0; box.opened=true;
  const loot={credits:Math.floor(rnd(140,60)),cores:Math.random()<.35?1:0,scrap:Math.floor(rnd(3,1))};
  addBackpack(p,loot);
  event(room,{kind:'boxOpened',id:box.id,by:p.id,x:box.x,y:box.y,z:box.z,loot,text:p.name+' abriu um cofre de alto valor.'});
}
function spawnAirdrop(room){
  if(room.airdrop) return;
  const spots=[[34,108],[72,22],[110,36],[34,36],[110,108]];
  const s=spots[Math.floor(Math.random()*spots.length)];
  const x=clamp(s[0]+rnd(6,-6),8,136), y=clamp(s[1]+rnd(6,-6),8,136);
  room.airdrop={id:'ad_'+Date.now(),x,y,z:Shared.getSurfaceHeight(x,y,undefined,MODEL_INFO),opened:false,until:Date.now()+60000};
  event(room,{kind:'airdropSpawn',id:room.airdrop.id,x:+x.toFixed(2),y:+y.toFixed(2),z:+room.airdrop.z.toFixed(2),text:'AIRDROP ORBITAL detectado.'});
}
function tickAirdrop(room,dt){
  if(!room.airdrop){
    if(room.state!=='ACTIVE') return;
    room.airdropT-=dt;
    if(room.airdropT<=0){ room.airdropT=AIRDROP_TIME; spawnAirdrop(room); }
    return;
  }
  if(room.airdrop.opened) return;
  if(Date.now()>room.airdrop.until){
    event(room,{kind:'airdropExpired',text:'Airdrop sem saqueador.'});
    room.airdrop=null; room.airdropT=AIRDROP_TIME; return;
  }
  for(const p of room.players.values()){
    if(p.dead>0) continue;
    if(Math.hypot(p.x-room.airdrop.x,p.y-room.airdrop.y)<4){
      p.airdropT+=dt;
      if(p.airdropT>=3){
        p.airdropT=0; room.airdrop.opened=true;
        const loot={credits:Math.floor(rnd(600,350)),cores:2,scrap:4};
        addBackpack(p,loot);
        event(room,{kind:'airdropOpened',id:room.airdrop.id,by:p.id,x:room.airdrop.x,y:room.airdrop.y,z:room.airdrop.z,loot,text:p.name+' saqueou o airdrop.'});
        room.airdrop=null; room.airdropT=AIRDROP_TIME;
        break;
      }
    } else p.airdropT=0;
  }
}
function sendToSquad(room,squad,obj){
  if(!squad){ broadcast(room,obj); return; }
  for(const p of room.players.values()) if(p.squad===squad) send(p.ws,obj);
}
function allowChat(p){
  const now=Date.now();
  if(now-(p.chatWindow||0)>1000){ p.chatWindow=now; p.chatCount=0; }
  if((p.chatCount||0)>=10) return false;
  p.chatCount=(p.chatCount||0)+1; return true;
}
function allow(p,type){
  const now=Date.now();
  if(now-p.rate.window>=1000){ p.rate.window=now; p.rate.inputs=0; p.rate.shots=0; p.rate.vehicle=0; }
  if(type==='input'){ if(p.rate.inputs>=30) return false; p.rate.inputs++; }
  else if(type==='vehicle'){ if(p.rate.vehicle>=20) return false; p.rate.vehicle=(p.rate.vehicle||0)+1; }
  else { if(p.rate.shots>=15) return false; p.rate.shots++; }
  return true;
}
function joinRoom(p,roomId){
  if(p.room) p.room.players.delete(p.id);
  let room=getRoom(roomId), overflow=false;
  if(room.players.size>=MAX_PLAYERS){
    overflow=true;
    for(let i=2;i<=30;i++){
      const alt=rooms.get(room.id+i);
      if(alt&&alt.players.size<MAX_PLAYERS){ room=alt; break; }
      if(!alt){ room=newRoom(room.id+i); break; }
    }
  }
  p.room=room;
  const sp=Rooms.spawnFor(room.players.size, Shared.getSurfaceHeight, MODEL_INFO);
  p.x=sp.x; p.y=sp.y; p.h=sp.h; p.hp=100; p.dead=0;
  room.players.set(p.id,p);
  syncBoxes(room); syncVehicles(room);
  send(p.ws,{type:'welcome',id:p.id,room:room.id,state:room.state,round:room.round,spawn:{x:p.x,y:p.y,h:p.h},isAdmin:!!p.admin,mapObjects:Shared.getMapObjects(),
    stash:p.stash,backpack:p.backpack,contract:p.contract,skinId:p.skinId,mods:p.mods,squad:p.squad,challenges:p.stash.challenges,weaponStats:p.stash.weaponStats,ownedWeapons:p.stash.ownedWeapons,equippedWeapon:p.stash.equippedWeapon,extracts:extractionPoints(),
    entitySkins:ENTITY_SKINS,customEntities:CUSTOM_ENTITIES,customWeapons:CUSTOM_WEAPONS,weaponSkins:WEAPON_SKINS,baseWeapons:BASE_WEAPONS,
    modelInfo:MODEL_INFO,mechanics:SKIN_MECHANICS,mechanicPresets:MECHANIC_PRESETS,vehicles:[...room.vehicles.values()]});
  broadcastWorld(room);
  if(overflow) send(p.ws,{type:'notice',text:'SALA LOTADA — você entrou em '+room.id});
}

function json(res,obj){
  res.writeHead(200,{'Content-Type':'application/json','Access-Control-Allow-Origin':'*','Cache-Control':'no-store'});
  res.end(JSON.stringify(obj));
}
function jsonStatus(res,status,obj){
  res.writeHead(status,{'Content-Type':'application/json','Access-Control-Allow-Origin':'*','Cache-Control':'no-store'});
  res.end(JSON.stringify(obj));
}
const STATIC_EXT=new Set(['.html','.js','.css','.json','.md','.png','.jpg','.jpeg','.webp','.glb','.gltf','.fbx','.bvh','.ma','.mb','.svg','.ico','.txt','.ogg','.wav','.ttf','.woff2']);
const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8',
  '.json':'application/json; charset=utf-8','.md':'text/markdown; charset=utf-8','.png':'image/png','.jpg':'image/jpeg',
  '.jpeg':'image/jpeg','.webp':'image/webp','.glb':'model/gltf-binary','.gltf':'model/gltf+json',
  '.fbx':'application/octet-stream','.bvh':'text/plain; charset=utf-8','.ma':'text/plain; charset=utf-8','.mb':'application/octet-stream',
  '.svg':'image/svg+xml','.ico':'image/x-icon','.txt':'text/plain; charset=utf-8',
  '.ogg':'audio/ogg','.wav':'audio/wav','.ttf':'font/ttf','.woff2':'font/woff2'};
function serveStatic(res,url,req){
  let rel;
  try{ rel=decodeURIComponent(url.split('?')[0]); }
  catch(e){ res.writeHead(400); res.end('bad request'); return; }
  if(rel==='/'||rel==='/index') rel='/index.html';
  const full=path.resolve(__dirname,'.'+rel);
  const blocked=rel.includes('/node_modules/')||rel.startsWith('/config/')||rel.startsWith('/backups/')||rel.startsWith('/logs/')||
    (rel.includes('/.')&&!rel.startsWith('/AnimPack/.cache/'));
  if(blocked||!full.startsWith(__dirname+path.sep)){ res.writeHead(404); res.end('not found'); return; }
  const ext=path.extname(full).toLowerCase();
  if(!STATIC_EXT.has(ext)){ res.writeHead(404); res.end('not found'); return; }
  fs.readFile(full,(e,data)=>{
    if(e){ res.writeHead(404); res.end('not found'); return; }
    const headers={'Content-Type':MIME[ext]||'application/octet-stream','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};
    const compressible=['.html','.js','.css','.json','.md','.svg','.txt'].includes(ext);
    if(compressible&&data.length>1024&&/gzip/.test(String(req.headers['accept-encoding']||''))){
      data=zlib.gzipSync(data,{level:6});
      headers['Content-Encoding']='gzip'; headers.Vary='Accept-Encoding';
    }
    res.writeHead(200,headers);
    res.end(data);
  });
}
const server=http.createServer(async (req,res)=>{
  if(req.method==='OPTIONS'){
    res.writeHead(204,Routes.corsHeaders());
    res.end(); return;
  }
  if(rateLimited(req,600)){ res.writeHead(429,{'Retry-After':'60'}); res.end('rate limit'); return; }
  const url=(req.url||'/').replace(/^\/fps(?=\/|$)/,'')||'/';
  if(url.startsWith('/api/models')&&req.method==='POST'){
    try{
      const body=await readBody(req);
      if(!authorized(req,body)){ json(res,{ok:false,error:'unauthorized'}); return; }
      const id=String(body.id||'model').replace(/[^a-zA-Z0-9_-]/g,'').slice(0,40)||'model';
      const verts=body.vertices||body.positions||[];
      const out={id,name:String(body.name||id).slice(0,40),vertices:verts,positions:verts,normals:body.normals||[],colors:body.colors||[],
        color:String(body.color||'#8a8f96').slice(0,16),bounds:parseBounds(body.bounds),scale:Number(body.scale)||1,
        type:String(body.type||'map_model').slice(0,20),thumb:String(body.thumb||'').slice(0,400000),texture:String(body.textureData||'').slice(0,3000000),
        defaultSolid:body.defaultSolid!==false,updated:Date.now()};
      fs.writeFileSync(path.join(ASSET_DIR,id+'.json'),JSON.stringify(out));
      refreshModelInfo();
      json(res,{ok:true,id});
    }catch(e){ json(res,{ok:false,error:e.message}); }
    return;
  }
  if(url.startsWith('/api/models')){
    const id=new URL(url,'http://localhost').searchParams.get('id');
    if(id){
      try{
        const m=JSON.parse(fs.readFileSync(path.join(ASSET_DIR,id.replace(/[^a-zA-Z0-9_-]/g,'')+'.json'),'utf8'));
        if((!m.vertices||!m.vertices.length)&&m.positions) m.vertices=m.positions;
        json(res,{ok:true,model:m});
      }
      catch(e){ json(res,{ok:false,error:'not found'}); }
    } else json(res,{ok:true,models:modelList()});
    return;
  }
  if(url.startsWith('/api/maps')&&req.method==='POST'){
    try{
      const body=await readBody(req);
      if(!authorized(req,body)){ json(res,{ok:false,error:'unauthorized'}); return; }
      const objects=Array.isArray(body.objects)?body.objects.slice(0,800):[];
      Shared.setMapObjects(objects);
      fs.writeFileSync(path.join(MAP_DIR,'default.json'),JSON.stringify({objects,updated:Date.now(),by:String(body.by||'OPERADOR').slice(0,16)},null,1));
      for(const room of rooms.values()){ syncVehicles(room); broadcast(room,{type:'event',room:room.id,kind:'mapUpdated',objects:Shared.getMapObjects(),text:'Mapa atualizado'}); }
      json(res,{ok:true,objects:objects.length});
    }catch(e){ json(res,{ok:false,error:e.message}); }
    return;
  }
  if(url.startsWith('/api/maps')){ json(res,{ok:true,objects:Shared.getMapObjects()}); return; }
  if(url.startsWith('/api/animpack')){
    if(req.method==='POST'&&url.includes('/convert')){
      let body={}; try{ body=await readBody(req); }catch(e){}
      if(!adminOK(req,body)){ json(res,{ok:false,error:'ADMIN_KEY inválida'}); return; }
      const st=convertAnimPackCache(!!body.all);
      json(res,{ok:true,status:{...st}}); return;
    }
    if(req.method==='POST'&&url.includes('/preview-fbx')){
      if(!adminOK(req,{})){ json(res,{ok:false,error:'ADMIN_KEY inválida'}); return; }
      const name=String(req.headers['x-file-name']||'preview.fbx').replace(/[^a-zA-Z0-9_.-]/g,'_').slice(0,80)||'preview.fbx';
      if(!name.toLowerCase().endsWith('.fbx')){ json(res,{ok:false,error:'envie um .fbx'}); return; }
      try{
        const buf=await readBinary(req,150*1024*1024);
        fs.mkdirSync(ANIM_DIR,{recursive:true});
        const tmp='_preview_'+Date.now()+'_'+Math.random().toString(36).slice(2,8)+'.fbx';
        const base=path.basename(tmp,'.fbx');
        fs.writeFileSync(path.join(ANIM_DIR,tmp),buf);
        convertFbxToGlb(tmp,base,ok=>{
          const out=path.join(ANIM_CACHE_DIR,base+'.glb');
          try{ fs.unlinkSync(path.join(ANIM_DIR,tmp)); }catch(e){}
          if(!ok||!fs.existsSync(out)){ json(res,{ok:false,error:'falha ao converter FBX para prévia'}); return; }
          try{
            const glb=fs.readFileSync(out);
            res.writeHead(200,{'Content-Type':'model/gltf-binary','Content-Length':glb.length,'Cache-Control':'no-store'});
            res.end(glb);
          }catch(e){ json(res,{ok:false,error:e.message}); }
          finally{ try{ fs.unlinkSync(out); }catch(e){} }
        });
      }catch(e){ json(res,{ok:false,error:e.message}); }
      return;
    }
    if(req.method==='POST'&&url.includes('/upload')){
      if(!adminOK(req,{})){ json(res,{ok:false,error:'ADMIN_KEY inválida'}); return; }
      const name=String(req.headers['x-file-name']||'animacao.fbx').replace(/[^a-zA-Z0-9_.-]/g,'_').slice(0,80)||'animacao.fbx';
      if(!name.toLowerCase().endsWith('.fbx')){ json(res,{ok:false,error:'envie um .fbx'}); return; }
      try{
        const buf=await readBinary(req,150*1024*1024);
        fs.mkdirSync(ANIM_DIR,{recursive:true});
        fs.writeFileSync(path.join(ANIM_DIR,name),buf);
        const base=path.basename(name,'.fbx');
        convertFbxToGlb(name,base,ok=>{
          let report={bones:0,animations:0,materials:0};
          if(ok){
            try{
              const b=fs.readFileSync(path.join(ANIM_CACHE_DIR,base+'.glb'));
              const n=b.readUInt32LE(12), meta=JSON.parse(b.slice(20,20+n).toString('utf8'));
              report={bones:(meta.skins||[]).length||(meta.nodes||[]).filter(x=>x.isBone).length,
                animations:(meta.animations||[]).length,materials:(meta.materials||[]).length};
            }catch(e){}
          }
          for(const room of rooms.values()) event(room,{kind:'skinsUpdated',text:'Novo FBX convertido: '+name});
          json(res,{ok,file:name,glb:'/AnimPack/.cache/'+base+'.glb',report,bytes:buf.length});
        });
      }catch(e){ json(res,{ok:false,error:e.message}); }
      return;
    }
    json(res,{ok:true,files:animPackList(),count:animPackList().length,fbx:animFbxFiles(),
      glb:animPackGLB(),status:{...ANIM_STATUS},base:'/AnimPack/'});
    return;
  }
  if(url.startsWith('/api/rooms')){
    const list=[...rooms.values()].map(r=>({id:r.id,players:r.players.size,maxPlayers:MAX_PLAYERS,state:r.state,round:r.round,timeLeft:Math.ceil(r.timer)}));
    json(res,{ok:true,rooms:list});
    return;
  }
  if(url.startsWith('/api/ranking')){
    const q=new URL(url,'http://localhost').searchParams;
    const win=q.get('window')||'all';
    json(res,{ok:true,window:win,players:win==='week'?weeklyRanking(q.get('limit')||10):ranking(q.get('limit')||10)});
    return;
  }
  if(url.startsWith('/api/skins/upload')&&req.method==='POST'){
    if(!adminOK(req,{})){ json(res,{ok:false,error:'ADMIN_KEY inválida'}); return; }
    try{
      const id=String(req.headers['x-skin-id']||'').replace(/[^a-zA-Z0-9_-]/g,'').slice(0,40);
      if(!id){ json(res,{ok:false,error:'x-skin-id obrigatório'}); return; }
      const buf=await readBinary(req,150*1024*1024);
      if(buf.slice(0,4).toString('ascii')!=='glTF'){ json(res,{ok:false,error:'não é um GLB'}); return; }
      fs.writeFileSync(path.join(SKIN_DIR,id+'.glb'),buf);
      const targetType=['operator','mob','boss','custom_entity','weapon'].includes(String(req.headers['x-target-type']||''))?String(req.headers['x-target-type']):'operator';
      const targetId=String(req.headers['x-target-id']||'').replace(/[^a-zA-Z0-9_-]/g,'').slice(0,40);
      const parseVec=h=>{ try{ const v=JSON.parse(String(req.headers[h]||'[]')); return Array.isArray(v)?v.slice(0,3).map(n=>clamp(Number(n)||0,-20,20)):[]; }catch(e){ return []; } };
      const fitPos=parseVec('x-fit-pos'), fitRot=parseVec('x-fit-rot');
      const fitScale=clamp(Number(req.headers['x-fit-scale'])||0,.3,6);
      const scale=fitScale||clamp(Number(req.headers['x-scale'])||1,.3,6);
      const hitbox=clamp(Number(req.headers['x-hitbox-height'])||scale*1.8,.3,10);
      const bounds=parseBounds(req.headers['x-bounds']);
      const meta={id,name:String(req.headers['x-skin-name']||id).slice(0,40),type:targetType==='operator'?'operator_skin':'entity_skin',
        targetType,targetId,scale,hitboxHeight:hitbox,fitPos,fitRot,bounds,glb:true,url:'./assets/skins/'+id+'.glb',bytes:buf.length,price:300,updated:Date.now(),
        skinCategory:(['map_object','character','weapon_consumable','interactive','vehicle'].includes(req.headers['x-skin-category'])?req.headers['x-skin-category']:skinCategoryOf({targetType})),categoryConfig:{}};
      fs.writeFileSync(path.join(SKIN_DIR,id+'.json'),JSON.stringify(meta));
      refreshModelInfo();
      if(['mob','boss','custom_entity'].includes(targetType)&&targetId){
        ENTITY_SKINS[targetType+':'+targetId]={skinId:id,modelId:id,url:meta.url,scale,hitboxHeight:hitbox,name:meta.name};
        saveJSON(ENTITY_SKINS_FILE,ENTITY_SKINS);
      }
      if(targetType==='weapon'&&targetId){
        WEAPON_SKINS[targetId]={skinId:id,pos:[.22,-.22,-.45],rot:[0,0,0],scale:1,adsPos:[0,-.16,-.35]};
        saveJSON(WEAPON_SKINS_FILE,WEAPON_SKINS);
      }
      for(const room of rooms.values()) event(room,{kind:'skinsUpdated',text:'Nova skin disponível: '+meta.name});
      json(res,{ok:true,skin:meta});
    }catch(e){ json(res,{ok:false,error:e.message}); }
    return;
  }
  if(url.startsWith('/api/shop/weapons')){
    const action=url.split('?')[0].split('/')[4]||'list';
    if(req.method==='GET'||action==='list'){
      const token=new URL(url,'http://localhost').searchParams.get('token')||'', admin=isAdminReq(req);
      const s=virtualStash(admin,getStash(token));
      json(res,{ok:true,weapons:CUSTOM_WEAPONS.map(w=>({...w,owned:admin||s.ownedWeapons.includes(w.id)})),
        credits:s.credits,equipped:s.equippedWeapon,isAdmin:admin,unlockedWeapons:admin?['*']:s.ownedWeapons});
      return;
    }
    try{
      const body=await readBody(req), token=String(body.token||'').replace(/[^a-zA-Z0-9_-]/g,'').slice(0,64), id=String(body.weaponId||'').slice(0,40);
      const admin=isAdminReq(req,body), s=virtualStash(admin,getStash(token));
      if(action==='buy'){
        const w=CUSTOM_WEAPONS.find(x=>x.id===id);
        if(!w){ json(res,{ok:false,error:'arma inválida'}); return; }
        if(!s.ownedWeapons.includes(id)){
          const price=w.priceCredits||0;
          if(!admin&&s.credits<price){ json(res,{ok:false,error:'créditos insuficientes',stash:s}); return; }
          if(!admin){ addStash(token,{credits:-price}); s.credits-=price; }
          s.ownedWeapons.push(id);
        }
      } else if(action==='equip'){
        if(!admin&&!BASE_WEAPONS.some(w=>w.id===id||w.weaponId===id)&&!s.ownedWeapons.includes(id)){
          json(res,{ok:false,error:'arma não desbloqueada',stash:s}); return;
        }
        s.equippedWeapon=id;
      } else { json(res,{ok:false,error:'ação inválida'}); return; }
      if(db&&!admin){ try{ stmt('UPDATE stash SET credits=?,ownedWeapons=?,equippedWeapon=? WHERE token=?')
        .run(s.credits,JSON.stringify(s.ownedWeapons),s.equippedWeapon,token); }catch(e){} }
      json(res,{ok:true,stash:s});
    }catch(e){ json(res,{ok:false,error:e.message}); }
    return;
  }
  if(url.startsWith('/api/weapon-skins')&&req.method==='POST'){
    let body={}; try{ body=await readBody(req); }catch(e){}
    if(!adminOK(req,body)){ json(res,{ok:false,error:'ADMIN_KEY inválida'}); return; }
    const id=String(body.weaponId||'').replace(/[^a-zA-Z0-9_-]/g,'').slice(0,40);
    if(!id){ json(res,{ok:false,error:'weaponId obrigatório'}); return; }
    const skinId=String(body.skinId||'').replace(/[^a-zA-Z0-9_-]/g,'').slice(0,40);
    if(!skinId){ delete WEAPON_SKINS[id]; }
    else {
      const prev=WEAPON_SKINS[id]||{};
      const next={...prev,skinId,pos:body.pos||prev.pos||[.22,-.22,-.45],rot:body.rot||prev.rot||[0,0,0],
        scale:clamp(Number(body.scale)||prev.scale||1,.3,3),adsPos:body.adsPos||prev.adsPos||[0,-.16,-.35],
        adsRot:body.adsRot||prev.adsRot||[0,0,0],handOffset:body.handOffset||prev.handOffset||[0,-.08,-.16]};
      // v7.4.2: preserva campos do modo normalizado (scaleMode/length/lengthScale)
      // em saves da UI que não os enviam; bindings legados continuam idênticos.
      if(body.scaleMode!==undefined) next.scaleMode=String(body.scaleMode).slice(0,20);
      if(body.length!==undefined) next.length=clamp(Number(body.length)||.55,.2,2);
      if(body.lengthScale!==undefined) next.lengthScale=clamp(Number(body.lengthScale)||1,.05,3);
      WEAPON_SKINS[id]=next;
    }
    saveJSON(WEAPON_SKINS_FILE,WEAPON_SKINS); broadcastWeapons();
    json(res,{ok:true,weaponSkins:WEAPON_SKINS}); return;
  }
  if(url.startsWith('/api/weapons')){
    if(req.method==='GET'){ json(res,{ok:true,baseWeapons:BASE_WEAPONS,customWeapons:CUSTOM_WEAPONS,weaponSkins:WEAPON_SKINS}); return; }
    let body={}; try{ body=await readBody(req); }catch(e){}
    if(!adminOK(req,body)){ json(res,{ok:false,error:'ADMIN_KEY inválida'}); return; }
    if(req.method==='DELETE'){
      const id=String(url.split('?')[0].split('/')[3]||'').replace(/[^a-zA-Z0-9_-]/g,'');
      CUSTOM_WEAPONS=CUSTOM_WEAPONS.filter(w=>w.id!==id);
      saveJSON(CUSTOM_WEAPONS_FILE,CUSTOM_WEAPONS); broadcastWeapons();
      json(res,{ok:true}); return;
    }
    const id=String(body.id||'').replace(/[^a-zA-Z0-9_-]/g,'').slice(0,40);
    if(!id){ json(res,{ok:false,error:'id obrigatório'}); return; }
    const w={id,name:String(body.name||id).slice(0,40),category:['rifle','smg','shotgun','sniper'].includes(body.category)?body.category:'rifle',
      skinId:String(body.skinId||'').slice(0,40),weaponId:id,
      damage:clamp(Number(body.damage)||20,1,300),fireRate:clamp(Number(body.fireRate)||500,30,1500),
      magSize:clamp(Number(body.magSize)||30,1,200),reloadTime:clamp(Number(body.reloadTime)||1.8,.3,8),
      spread:clamp(Number(body.spread)||.02,0,.3),range:clamp(Number(body.range)||60,5,250),
      falloff:clamp(Number(body.falloff)||0,0,.9),pellets:clamp(Number(body.pellets)||1,1,20),
      headshotMult:clamp(Number(body.headshotMult)||1.8,1,4),adsFov:clamp(Number(body.adsFov)||48,25,75),
      soundProfile:['rifle','smg','shotgun','sniper'].includes(body.soundProfile)?body.soundProfile:'rifle',
      pos:body.pos||[.22,-.22,-.45],rot:body.rot||[0,0,0],scale:clamp(Number(body.scale)||1,.3,3),adsPos:body.adsPos||[0,-.16,-.35],
      priceCredits:clamp(Number(body.priceCredits)||0,0,100000),updated:Date.now()};
    const i=CUSTOM_WEAPONS.findIndex(x=>x.id===id);
    if(i>=0) CUSTOM_WEAPONS[i]=w; else CUSTOM_WEAPONS.push(w);
    saveJSON(CUSTOM_WEAPONS_FILE,CUSTOM_WEAPONS); broadcastWeapons();
    json(res,{ok:true,weapon:w}); return;
  }
  if(url.startsWith('/api/challenges')){
    const token=new URL(url,'http://localhost').searchParams.get('token')||'', s=getStash(token);
    json(res,{ok:true,challenges:WEAPON_CHALLENGES,progress:s.weaponStats,completed:s.challenges,faction:s.faction});
    return;
  }
  if(url.startsWith('/api/entity-skins')){
    const admin=isAdminReq(req);
    json(res,{ok:true,skins:ENTITY_SKINS,isAdmin:admin,unlockedSkins:admin?['*']:[]});
    return;
  }
  if(url.startsWith('/api/entities')&&req.method==='POST'){
    if(!adminOK(req,{})){ json(res,{ok:false,error:'ADMIN_KEY inválida'}); return; }
    if(needsKeyChange()){ json(res,{ok:false,error:'Troque a ADMIN_KEY padrão 123 primeiro'}); return; }
    try{
      const b=await readBody(req);
      const id=String(b.id||'').replace(/[^a-zA-Z0-9_-]/g,'').slice(0,40);
      if(!id){ json(res,{ok:false,error:'id obrigatório'}); return; }
      const ent={id,name:String(b.name||id).slice(0,40),skinId:String(b.skinId||'').slice(0,40),
        hp:clamp(Number(b.hp)||80,10,20000),speed:clamp(Number(b.speed)||2,0,12),
        damage:clamp(Number(b.damage)||10,1,300),attackRange:clamp(Number(b.attackRange)||1.5,.5,30),
        aggroRange:clamp(Number(b.aggroRange)||14,2,60),xpReward:clamp(Number(b.xpReward)||40,0,5000),
        creditReward:clamp(Number(b.creditReward)||12,0,5000),scale:clamp(Number(b.scale)||1,.3,6),
        behavior:['melee','ranged','boss'].includes(b.behavior)?b.behavior:'melee',
        spawnPoints:Array.isArray(b.spawnPoints)?b.spawnPoints.slice(0,40).map(p=>({x:clamp(Number(p.x)||72,1,143),z:clamp(Number(p.z)||72,1,143),respawnSec:clamp(Number(p.respawnSec)||30,3,600)})):[],
        updated:Date.now()};
      CUSTOM_ENTITIES[id]=ent; saveJSON(CUSTOM_ENTITIES_FILE,CUSTOM_ENTITIES);
      for(const room of rooms.values()){ syncCustom(room); broadcast(room,{type:'event',room:room.id,kind:'customEntitiesUpdated',text:'Entidade '+ent.name+' atualizada.'}); }
      json(res,{ok:true,entity:ent});
    }catch(e){ json(res,{ok:false,error:e.message}); }
    return;
  }
  if(url.startsWith('/api/entities')){ json(res,{ok:true,entities:CUSTOM_ENTITIES}); return; }
  if(url.startsWith('/api/skin-mechanics')){
    if(req.method==='GET'){ json(res,{ok:true,mechanics:SKIN_MECHANICS,presets:MECHANIC_PRESETS}); return; }
    if(req.method==='POST'){
      if(!adminOK(req,{})){ json(res,{ok:false,error:'ADMIN_KEY inválida'}); return; }
      try{
        const body=await readBody(req), id=String(body.skinId||body.id||'').replace(/[^a-zA-Z0-9_-]/g,'').slice(0,40);
        if(!id){ json(res,{ok:false,error:'skinId obrigatório'}); return; }
        if(body.remove){ delete SKIN_MECHANICS[id]; }
        else{
          const kind=['static_prop','vehicle','combat_entity','interactive'].includes(body.kind)?body.kind:'static_prop';
          const preset=MECHANIC_PRESETS[kind];
          SKIN_MECHANICS[id]={...preset,...body,kind};
          delete SKIN_MECHANICS[id].skinId; delete SKIN_MECHANICS[id].id; delete SKIN_MECHANICS[id].key;
        }
        saveJSON(SKIN_MECHANICS_FILE,SKIN_MECHANICS);
        refreshModelInfo();
        for(const room of rooms.values()){ syncVehicles(room); broadcast(room,{type:'event',room:room.id,kind:'mechanicsUpdated',text:'Mecânicas de skins atualizadas.'}); }
        json(res,{ok:true,mechanics:SKIN_MECHANICS});
      }catch(e){ json(res,{ok:false,error:e.message}); }
      return;
    }
  }
  if(url.startsWith('/api/skins/apply')&&req.method==='POST'){
    if(!adminOK(req,{})){ json(res,{ok:false,error:'ADMIN_KEY inválida'}); return; }
    try{
      const body=await readBody(req), id=String(body.skinId||'').replace(/[^a-zA-Z0-9_-]/g,'').slice(0,40);
      const targetType=['operator','mob','boss','custom_entity','weapon'].includes(body.targetType)?body.targetType:'operator';
      const targetId=String(body.targetId||'').replace(/[^a-zA-Z0-9_-]/g,'').slice(0,40);
      const file=path.join(SKIN_DIR,id+'.json');
      let meta=loadJSON(file,{});
      if(!meta.id){ json(res,{ok:false,error:'skin não encontrada'}); return; }
      meta.targetType=targetType; meta.targetId=targetId; meta.price=clamp(Number(body.price)||0,0,1200);
      if(body.thumb) meta.thumb=String(body.thumb).slice(0,400000);
      if(body.bounds) meta.bounds=parseBounds(body.bounds)||meta.bounds;
      if(body.mechanic&&typeof body.mechanic==='object'){
        const kind=['static_prop','vehicle','combat_entity','interactive'].includes(body.mechanic.kind)?body.mechanic.kind:'static_prop';
        SKIN_MECHANICS[id]={...(MECHANIC_PRESETS[kind]),...body.mechanic,kind};
        saveJSON(SKIN_MECHANICS_FILE,SKIN_MECHANICS);
      }
      saveJSON(file,meta);
      refreshModelInfo();
      if(targetType==='weapon'&&targetId){
        WEAPON_SKINS[targetId]={skinId:id,pos:[.24,-.22,-.45],rot:[0,1.57,0],scale:.25,adsPos:[0,-.16,-.35]};
        saveJSON(WEAPON_SKINS_FILE,WEAPON_SKINS); broadcastWeapons();
      } else if(['mob','boss','custom_entity'].includes(targetType)&&targetId){
        ENTITY_SKINS[targetType+':'+targetId]={skinId:id,modelId:id,url:meta.url,scale:1,hitboxHeight:1.8,name:meta.name};
        saveJSON(ENTITY_SKINS_FILE,ENTITY_SKINS);
      }
      for(const room of rooms.values()) broadcast(room,{type:'event',room:room.id,kind:'skinsUpdated',text:'Skin '+meta.name+' aplicada.'});
      json(res,{ok:true,skin:meta});
    }catch(e){ json(res,{ok:false,error:e.message}); }
    return;
  }
  if(url.startsWith('/api/skins/buy')&&req.method==='GET'){
    json(res,{ok:false,error:'use POST'}); return;
  }
  if(url.startsWith('/api/skins/calibrate')&&req.method==='POST'){
    try{
      const body=await readBody(req);
      if(!adminOK(req,{key:body.key||body.adminKey})){ json(res,{ok:false,error:'ADMIN_KEY inválida'}); return; }
      const id=String(body.skinId||'').replace(/[^a-zA-Z0-9_-]/g,'').slice(0,40);
      const p=path.join(SKIN_DIR,id+'.json');
      if(!id||!fs.existsSync(p)){ json(res,{ok:false,error:'skin não encontrada'}); return; }
      const meta=JSON.parse(fs.readFileSync(p,'utf8')), rot=body.fitRot||{};
      meta.fitPos=[0,clamp(Number(body.offsetY)||0,-1,1),0];
      meta.fitScale=clamp(Number(body.fitScale)||1,.2,4);
      meta.fitRot=[clamp(Number(rot.x)||0,-Math.PI,Math.PI),clamp(Number(rot.y)||0,-Math.PI*2,Math.PI*2),0];
      meta.animAmp=clamp(body.animAmp===undefined?1:Number(body.animAmp),0,2);
      if(body.autoRig!==undefined) meta.autoRig=!!body.autoRig;
      if(body.limbSeparation!==undefined) meta.limbSeparation=clamp(Number(body.limbSeparation)||.26,.15,.45);
      if(body.rigMode) meta.rigMode=['auto','full','torso','smooth'].includes(body.rigMode)?body.rigMode:'auto';
      if(body.frontYaw!==undefined) meta.frontYaw=clamp(Number(body.frontYaw)||0,-Math.PI,Math.PI);
      if(body.animBindings&&typeof body.animBindings==='object'){
        meta.animBindings={};
        for(const k of ['idle','run','shoot','jump']) meta.animBindings[k]=String(body.animBindings[k]||'').slice(0,24);
      }
      meta.weaponOffset=Array.isArray(body.weaponOffset)?body.weaponOffset.slice(0,3).map(v=>clamp(Number(v)||0,-2,2)):[0,-.06,-.12];
      if(body.skinCategory) meta.skinCategory=['map_object','character','weapon_consumable','interactive','vehicle'].includes(body.skinCategory)?body.skinCategory:'map_object';
      if(body.categoryConfig&&typeof body.categoryConfig==='object') meta.categoryConfig=body.categoryConfig;
      meta.updated=Date.now();
      fs.writeFileSync(p,JSON.stringify(meta,null,1));
      SKIN_MECHANICS[id]={...(SKIN_MECHANICS[id]||{}),fitPos:meta.fitPos,fitScale:meta.fitScale,
        fitRot:meta.fitRot,animAmp:meta.animAmp,weaponOffset:meta.weaponOffset};
      refreshModelInfo();
      for(const room of rooms.values()) event(room,{kind:'skinsUpdated',text:'Skin calibrada: '+id});
      json(res,{ok:true,skin:meta});
    }catch(e){ json(res,{ok:false,error:e.message}); }
    return;
  }
  if(url.startsWith('/api/admin/auth')&&req.method==='POST'){
    let body={}; try{ body=await readBody(req); }catch(e){}
    if(!adminOK(req,body)){ jsonStatus(res,401,{ok:false,error:'Chave inválida'}); return; }
    json(res,{ok:true,warning:needsKeyChange()?'Troque a chave padrão 123 no /admin':null});
    return;
  }
  if(url.startsWith('/api/admin/change-key')&&req.method==='POST'){
    try{
      const body=await readBody(req);
      // O formulário de primeira login envia "currentKey" (e não "key").
      if(!adminOK(req,{key:body.currentKey})){ json(res,{ok:false,error:'chave atual inválida'}); return; }
      const next=String(body.newKey||'').trim();
      if(next.length<6||next==='123'){ json(res,{ok:false,error:'use uma chave com pelo menos 6 caracteres, diferente de 123'}); return; }
      ADMIN_KEY=next;
      fs.writeFileSync(ADMIN_KEY_FILE,JSON.stringify({key:next,updated:Date.now()}));
      json(res,{ok:true,changed:true});
    }catch(e){ json(res,{ok:false,error:e.message}); }
    return;
  }
  if(url==='/api/smoke/results'&&req.method==='POST'){
    let body={}; try{ body=await readBody(req)||{}; }catch(e){}
    smokeResults={...body,ts:Date.now()}; json(res,{ok:true}); return;
  }
  if(url==='/api/smoke/results'&&req.method==='GET'){ json(res,{ok:!!smokeResults,result:smokeResults}); return; }
  if(url==='/api/lua/validate'&&req.method==='POST'){
    let body={}; try{ body=await readBody(req)||{}; }catch(e){}
    try{
      const VM=require('./tools/lua-vm.js');
      const out=VM.run(String(body.code||''));
      json(res,{ok:out.ok,error:out.error,instructions:out.instructions,limit:VM.MAX_INSTRUCTIONS});
    }catch(e){ json(res,{ok:false,error:'VM indisponível: '+e.message}); }
    return;
  }
  if(url.startsWith('/api/lua')){
    const dir=path.join(__dirname,'scripts','lua'); let files=[];
    try{ files=fs.readdirSync(dir).filter(f=>f.endsWith('.lua')); }catch(e){}
    const out={}; for(const f of files){ try{ out[f]=fs.readFileSync(path.join(dir,f),'utf8'); }catch(e){} }
    json(res,{ok:true,files:out}); return;
  }
  if(url.startsWith('/api/admin/lua')){
    if(!adminOK(req,{})){ json(res,{ok:false,error:'ADMIN_KEY inválida'}); return; }
    const dir=path.join(__dirname,'scripts','lua');
    let files=[]; try{ files=fs.readdirSync(dir).filter(f=>f.endsWith('.lua')); }catch(e){}
    if(url.includes('/reload')&&req.method==='POST'){
      for(const f of files){
        try{ new Function('return 0'); const txt=fs.readFileSync(path.join(dir,f),'utf8');
          if(!txt||txt.length>200000){ json(res,{ok:false,error:'script inválido: '+f}); return; }
        }catch(e){ json(res,{ok:false,error:e.message}); return; }
      }
      for(const room of rooms.values()) event(room,{kind:'luaReloaded',files,text:'Scripts Lua recarregados.'});
      json(res,{ok:true,files}); return;
    }
    const out={}; for(const f of files){ try{ out[f]=fs.readFileSync(path.join(dir,f),'utf8'); }catch(e){} }
    json(res,{ok:true,files:out}); return;
  }
  if(url.startsWith('/api/admin/')){
    let body={};
    if(req.method==='POST'){ try{ body=await readBody(req); }catch(e){} }
    if(!adminOK(req,body)){ json(res,{ok:false,error:'ADMIN_KEY inválida'}); return; }
    const action=url.split('/')[3]||'state';
    if(needsKeyChange()&&action!=='state'){ json(res,{ok:false,error:'Troque a ADMIN_KEY padrão 123 no primeiro acesso',needsKeyChange:true}); return; }
    if(action==='state'||req.method==='GET'){
      json(res,{ok:true,needsKeyChange:needsKeyChange(),uptime:Math.floor(process.uptime()),sqlite:!!db,
        rooms:[...rooms.values()].map(r=>({id:r.id,state:r.state,round:r.round,timeLeft:Math.ceil(r.timer),players:r.players.size,airdrop:!!r.airdrop})),
        bans:db?stmt('SELECT token,reason,ts FROM bans').all():[],
        backups:fs.readdirSync(BACKUP_DIR).sort().slice(-14)});
      return;
    }
    if(action==='kick'){
      const id=String(body.id||'');
      for(const room of rooms.values()){ const p=room.players.get(id); if(p){ p.ws.close(); room.players.delete(id); broadcastWorld(room); } }
      json(res,{ok:true}); return;
    }
    if(action==='ban'){
      const token=String(body.token||'').replace(/[^a-zA-Z0-9_-]/g,'');
      if(db) stmt('INSERT OR REPLACE INTO bans(token,reason,ts) VALUES(?,?,?)').run(token,String(body.reason||'').slice(0,80),Date.now());
      for(const room of rooms.values()) for(const p of room.players.values()) if(p.token===token) p.ws.close();
      json(res,{ok:true}); return;
    }
    if(action==='airdrop'){
      const target=rooms.get(String(body.room||''))||[...rooms.values()][0];
      if(!target){ json(res,{ok:false,error:'sem salas'}); return; }
      spawnAirdrop(target); json(res,{ok:true}); return;
    }
    if(action==='backup'){ json(res,{ok:true,day:runBackup()}); return; }
    if(action==='restoreMap'){
      const file=String(body.file||'').replace(/[^a-zA-Z0-9_.-]/g,'');
      try{
        const j=JSON.parse(fs.readFileSync(path.join(BACKUP_DIR,file),'utf8'));
        Shared.setMapObjects(j.objects||[]);
        fs.writeFileSync(path.join(MAP_DIR,'default.json'),JSON.stringify({objects:Shared.getMapObjects(),updated:Date.now(),by:'admin'}));
        for(const room of rooms.values()) broadcast(room,{type:'event',room:room.id,kind:'mapUpdated',objects:Shared.getMapObjects(),text:'Mapa restaurado pelo admin'});
        json(res,{ok:true,objects:Shared.getMapObjects().length});
      }catch(e){ json(res,{ok:false,error:e.message}); }
      return;
    }
    json(res,{ok:false,error:'ação inválida'}); return;
  }
  if(url.startsWith('/admin')){
    try{
      const html=fs.readFileSync(path.join(__dirname,'admin.html'));
      res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}); res.end(html);
    }catch(e){ res.writeHead(404); res.end('admin.html não encontrado'); }
    return;
  }
  if(url.startsWith('/api/factions')&&req.method==='POST'){
    try{
      const body=await readBody(req), token=String(body.token||'').replace(/[^a-zA-Z0-9_-]/g,'').slice(0,64);
      const faction=String(body.faction||'');
      if(!FACTIONS[faction]){ json(res,{ok:false,error:'facção inválida'}); return; }
      const s=getStash(token); s.faction=faction;
      if(db){ try{ stmt('UPDATE stash SET faction=? WHERE token=?').run(faction,token); }catch(e){} }
      json(res,{ok:true,stash:s});
    }catch(e){ json(res,{ok:false,error:e.message}); }
    return;
  }
  if(url.startsWith('/api/factions')){
    const token=new URL(url,'http://localhost').searchParams.get('token')||'', s=getStash(token);
    json(res,{ok:true,factions:FACTIONS,ranks:FACTION_RANKS,stash:s});
    return;
  }
  if(url.startsWith('/api/forge')&&req.method==='GET'){
    const token=new URL(url,'http://localhost').searchParams.get('token')||'', admin=isAdminReq(req);
    const s=virtualStash(admin,getStash(token));
    json(res,{ok:true,mods:Object.keys(MOD_PRICES).map(id=>({id,cores:MOD_PRICES[id],owned:admin||s.unlockedMods.includes(id)})),cores:s.cores,isAdmin:admin});
    return;
  }
  if(url.startsWith('/api/forge/buy')&&req.method==='POST'){
    try{
      const body=await readBody(req), token=String(body.token||'').replace(/[^a-zA-Z0-9_-]/g,'').slice(0,64);
      const mod=String(body.modId||''), admin=isAdminReq(req,body);
      if(MOD_PRICES[mod]===undefined){ json(res,{ok:false,error:'mod inválido'}); return; }
      const s=virtualStash(admin,getStash(token));
      if(!s.unlockedMods.includes(mod)){
        if(!admin&&s.cores<MOD_PRICES[mod]){ json(res,{ok:false,error:'núcleos insuficientes',stash:s}); return; }
        if(!admin) s.cores-=MOD_PRICES[mod];
        s.unlockedMods.push(mod);
        if(db&&!admin){ try{ stmt('UPDATE stash SET cores=?,unlockedMods=? WHERE token=?').run(s.cores,JSON.stringify(s.unlockedMods),token); }catch(e){} }
        else if(!admin) stashMemory.set(token,s);
      }
      json(res,{ok:true,stash:s,modId:mod});
    }catch(e){ json(res,{ok:false,error:e.message}); }
    return;
  }
  if(url.startsWith('/api/skins')&&req.method==='GET'){
    const admin=isAdminReq(req);
    const imported=modelList().filter(m=>{
      try{ return JSON.parse(fs.readFileSync(path.join(ASSET_DIR,m.id+'.json'),'utf8')).type==='operator_skin'; }catch(e){ return false; }
    }).map(m=>({id:m.id,name:m.name,price:skinPrice(m.id),imported:true}));
    const skins=[...Object.keys(SKIN_PRICES).map(id=>({id,name:id,price:SKIN_PRICES[id],targetType:'operator',targetId:'player',skinCategory:'character',thumb:thumbFor({targetType:'operator'})})),
      ...imported.map(s=>({...s,targetType:'operator',targetId:'player',skinCategory:s.skinCategory||'map_object',thumb:thumbFor({targetType:'operator',color:s.color}),glb:true,imported:true})),
      ...skinList().map(s=>({...s,thumb:s.thumb||thumbFor(s),mechanic:SKIN_MECHANICS[s.id]||null,
        skinCategory:(s.targetType==='weapon'?'weapon_consumable':(['operator','mob','boss','custom_entity'].includes(s.targetType)?'character':(s.targetType==='vehicle'?'vehicle':(s.targetType==='interactive'?'interactive':(s.skinCategory||'map_object'))))),
        categoryConfig:s.categoryConfig||{},autoRig:s.autoRig!==false,
        limbSeparation:clamp(Number(s.limbSeparation)||.26,.15,.45),
        rigMode:['auto','full','torso','smooth'].includes(s.rigMode)?s.rigMode:'auto',
        frontYaw:clamp(Number(s.frontYaw)||0,-Math.PI,Math.PI),glb:true,imported:true}))];
    const audit=skins.map(s=>({id:s.id,name:s.name,category:s.targetType||'operator',
      glb:!!s.glb,thumb:!!s.thumb,status:s.autoRepaired?'REPARADO':'OK',url:s.url||null}));
    json(res,{ok:true,skins,audit,isAdmin:admin,unlockedSkins:admin?['*']:[],credits:admin?999999:0,
      stash:admin?virtualStash(true,null):null});
    return;
  }
  if(url.startsWith('/api/skins/buy')&&req.method==='POST'){
    try{
      const body=await readBody(req), token=String(body.token||'').replace(/[^a-zA-Z0-9_-]/g,'').slice(0,64);
      const skin=String(body.skinId||'').slice(0,40), admin=isAdminReq(req,body);
      const price=skinPrice(skin);
      if(price===null&&!admin){ json(res,{ok:false,error:'skin inválida'}); return; }
      const p=price===null?0:price, s=virtualStash(admin,getStash(token));
      if(!s.unlockedSkins.includes(skin)){
        if(!admin&&s.credits<p){ json(res,{ok:false,error:'créditos insuficientes',stash:s}); return; }
        if(!admin) s.credits-=p;
        s.unlockedSkins.push(skin);
        if(db&&!admin){ try{ stmt('UPDATE stash SET credits=?,unlockedSkins=? WHERE token=?').run(s.credits,JSON.stringify(s.unlockedSkins),token); }catch(e){} }
        else if(!admin) stashMemory.set(token,s);
      }
      json(res,{ok:true,stash:s,skinId:skin,isAdmin:admin});
    }catch(e){ json(res,{ok:false,error:e.message}); }
    return;
  }
  if(url.startsWith('/api/stash')){
    const token=new URL(url,'http://localhost').searchParams.get('token')||'', admin=isAdminReq(req);
    json(res,{ok:true,stash:virtualStash(admin,getStash(token)),isAdmin:admin});
    return;
  }
  if(url.startsWith('/health')||url.startsWith('/api/health')){
    json(res,{ok:true,rooms:rooms.size,players:[...rooms.values()].reduce((a,r)=>a+r.players.size,0),sqlite:!!db});
    return;
  }
  serveStatic(res,url,req);
});
const wss=new WebSocketServer({server,maxPayload:4096});
wss.on('connection',(ws,req)=>{
  const ip=clientIP(req), nowMs=Date.now();
  const wc=wsIPs.get(ip)||{n:0,reset:nowMs+60000,live:0};
  if(nowMs>wc.reset){ wc.n=0; wc.reset=nowMs+60000; }
  wc.n++; wc.live=(wc.live||0)+1; wsIPs.set(ip,wc);
  // Conexões simultâneas por IP (amigos atrás do mesmo NAT/túnel) e
  // reconexões por minuto. Loopback é o túnel/teste local: limite maior.
  const localIP=ip==='127.0.0.1';
  const maxLive=localIP?48:16, maxMin=localIP?240:60;
  if(wc.live>maxLive||wc.n>maxMin){
    wc.live--; wsIPs.set(ip,wc);
    try{ ws.send(JSON.stringify({type:'error',error:'limite de conexões por IP — aguarde 1 minuto'})); }catch(e){}
    ws.close(); return;
  }
  const id='p'+(seq++);
  const p={id,ws,room:null,token:'',stats:null,admin:false,stash:emptyStash(),backpack:{credits:0,cores:0,scrap:0,xp:0},contract:'core',
    extract:null,lootT:0,airdropT:0,shots:{},skinId:'ghillie',mods:[],squad:'',name:'OPERADOR',model:'padrao',x:72.5,y:79.5,h:Shared.getSurfaceHeight(72.5,79.5,undefined,MODEL_INFO),yaw:-Math.PI/2,pitch:0,hp:100,vh:0,dead:0,moving:false,kills:0,deaths:0,lastInputT:Date.now(),rate:{window:Date.now(),inputs:0,shots:0}};
  joinRoom(p,'geral');
  ws.on('message',raw=>{
    let msg; try{ msg=JSON.parse(raw.toString()); }catch(e){ return; }
    if(!msg||typeof msg!=='object'||!p.room) return;
    if(msg.type==='join'){
      p.name=String(msg.name||'OPERADOR').slice(0,16);
      if(p.name==='OPERADOR') p.name='OPERADOR-'+p.id.slice(1);
      p.token=String(msg.token||'').replace(/[^a-zA-Z0-9_-]/g,'').slice(0,64);
      if(isBanned(p.token)){ ws.close(); return; }
      p.model=String(msg.model||'padrao').slice(0,20);
      p.contract=['core','credits','airdrop'].includes(msg.contract)?msg.contract:'core';
      p.stats=getStats(p.token); setStatsName(p.token,p.name); p.stats.name=p.name;
      p.admin=isAdminReq(req,msg)||msg.admin===true;
      p.stash=virtualStash(p.admin,getStash(p.token));
      const wanted=String(msg.skinId||'ghillie').slice(0,40);
      p.skinId=(p.admin||skinPrice(wanted)===0||p.stash.unlockedSkins.includes(wanted))?wanted:'ghillie';
      p.mods=Array.isArray(msg.mods)?(p.admin?msg.mods.slice(0,4):msg.mods.filter(m=>p.stash.unlockedMods.includes(String(m))).slice(0,4)):[];
      p.squad=String(msg.squad||'').replace(/[^a-zA-Z0-9_-]/g,'').slice(0,12);
      syncBoxes(p.room);
      if(msg.room&&msg.room!==p.room.id){
        const target=rooms.get(String(msg.room).replace(/[^a-zA-Z0-9_-]/g,'').slice(0,20));
        if(!target||target.players.size<MAX_PLAYERS) joinRoom(p,msg.room);
      }
      send(ws,{type:'stats',stats:p.stats,stash:p.stash,backpack:p.backpack,contract:p.contract,skinId:p.skinId,mods:p.mods,squad:p.squad,isAdmin:!!p.admin,spawn:{x:p.x,y:p.y,h:p.h},challenges:p.stash.challenges,weaponStats:p.stash.weaponStats,ownedWeapons:p.stash.ownedWeapons,equippedWeapon:p.stash.equippedWeapon});
      broadcastWorld(p.room);
    }
    else if(msg.type==='input'){ if(allow(p,'input')) validateMovement(p,msg); }
    else if(msg.type==='vehicle'){
      if(!allow(p,'vehicle')) return;
      const room=p.room;
      if(msg.action==='enter'){
        if(p.vehicle) return;
        let best=null,bd=3;
        for(const v of room.vehicles.values()){
          if(v.destroyed||v.driver) continue;
          const d=Math.hypot(v.x-p.x,v.y-p.y);
          if(d<bd){ bd=d; best=v; }
        }
        if(best){ best.driver=p.id; p.vehicle=best.id; p.vehicleInput={}; event(room,{kind:'vehicleEnter',id:best.id,driver:p.id,name:p.name}); }
      } else if(msg.action==='exit'){
        const v=room.vehicles.get(p.vehicle);
        if(process.env.RP_VEH_DEBUG) console.log('VEXIT',!!v,p.vehicle);
        if(v){ v.driver=null; v.vel=0; p.x=v.x-Math.cos(v.yaw)*1.1; p.y=v.y-Math.sin(v.yaw)*1.1; p.h=Shared.getSurfaceHeight(p.x,p.y,undefined,MODEL_INFO); event(room,{kind:'vehicleExit',id:v.id,driver:p.id}); }
        p.vehicle=null; p.vehicleInput=null;
      } else if(msg.action==='horn'&&p.vehicle){
        const v=room.vehicles.get(p.vehicle);
        if(process.env.RP_VEH_DEBUG) console.log('VHORN',!!v);
        if(v) event(room,{kind:'vehicleHorn',id:v.id,x:+v.x.toFixed(2),y:+v.y.toFixed(2),z:+v.z.toFixed(2)});
      } else if(msg.action==='input'&&p.vehicle){
        p.vehicleInput={forward:!!msg.forward,back:!!msg.back,left:!!msg.left,right:!!msg.right,brake:!!msg.brake};
      }
    }
    else if(msg.type==='shot'){ if(allow(p,'shot')) handleShot(p.room,p,msg); }
    else if(msg.type==='tactical'){ if(allow(p,'shot')) handleTactical(p.room,p,msg); }
    else if(msg.type==='extract'){ if(allow(p,'input')) startExtract(p.room,p); }
    else if(msg.type==='loot'){ if(allow(p,'input')) lootCorpse(p.room,p,String(msg.target||'')); }
    else if(msg.type==='lootBox'){ /* cofres só abrem pelo tick autoritativo (3s de canalização) */ }
    else if(msg.type==='chat'&&allowChat(p)){
      const text=String(msg.text||'').slice(0,120);
      const channel=msg.channel==='squad'?'squad':'room';
      const obj={type:'event',room:p.room.id,kind:'chat',channel,from:p.id,name:p.name,squad:p.squad,text};
      if(channel==='squad') sendToSquad(p.room,p.squad,obj);
      else broadcast(p.room,obj);
    }
    else if(msg.type==='ping3d'&&allowChat(p)){
      const x=clamp(Number(msg.x)||0,0,Shared.MW), y=clamp(Number(msg.y)||0,0,Shared.MH), z=clamp(Number(msg.z)||0,0,40);
      const label=['inimigo','extrair','airdrop','ajuda'][clamp(Math.floor(Number(msg.label)||0),0,3)];
      sendToSquad(p.room,p.squad,{type:'event',room:p.room.id,kind:'ping3d',from:p.id,name:p.name,squad:p.squad,x:+x.toFixed(2),y:+y.toFixed(2),z:+z.toFixed(2),label,text:p.name+' marcou '+label+'.'});
    }
    else if(msg.type==='ping') send(ws,{type:'pong',t:msg.t});
  });
  ws.on('close',()=>{
    const wc=wsIPs.get(ip); if(wc){ wc.n=Math.max(0,wc.n-1); wc.live=Math.max(0,(wc.live||0)-1); }
    if(p.room){
      const v=p.room.vehicles.get(p.vehicle);
      if(v&&v.driver===p.id) v.driver=null;
      p.vehicle=null; p.vehicleInput=null;
      p.room.players.delete(p.id);
      broadcastWorld(p.room);
    }
  });
});
setInterval(()=>{
  const nowMs=Date.now();
  for(const [key,room] of rooms){
    if(room.players.size===0){
      if(!room.emptySince) room.emptySince=nowMs;
      if(nowMs-room.emptySince>60000){ rooms.delete(key); continue; }
    } else room.emptySince=0;
    updateRound(room,TICK/1000);
    for(const p of room.players.values()){
      if(p.dead>0){ p.dead-=TICK/1000; if(p.dead<=0){ const sp=Rooms.spawnFor(Number(p.id.slice(1))||0, Shared.getSurfaceHeight, MODEL_INFO); p.x=sp.x; p.y=sp.y; p.h=sp.h; p.hp=100; p.dead=0; } }
      else {
        tickLootBox(room,p,TICK/1000);
        if(p.extract&&Date.now()>=p.extract.until) extractPlayer(room,p);
      }
    }
    for(const [cid,bag] of room.corpses) if(nowMs-(bag.ts||nowMs)>120000) room.corpses.delete(cid);
    rebuildGrid(room);
    updateAI(room,TICK/1000);
    tickVehicles(room,TICK/1000);
    tickAirdrop(room,TICK/1000);
    tickWorldEvents(room,TICK/1000);
    if(room.grid){
      for(const [id,m] of room.mobs) if(m.slowUntil&&nowMs>m.slowUntil) delete m.slowUntil;
      for(const p of room.players.values()) if(p.smokeUntil&&nowMs>p.smokeUntil) delete p.smokeUntil;
    }
    broadcastWorld(room);
  }
},TICK);
server.listen(PORT,'0.0.0.0',()=>{
  console.log('RATARIA PVP ws listening on http://127.0.0.1:'+PORT);
  if(needsKeyChange()) console.warn('AVISO: ADMIN_KEY padrão 123 ativa — acesse /fps/admin e troque no primeiro login.');
  setImmediate(convertAnimPackCache);
  try{
    const Pipeline=require('./tools/asset-pipeline.js');
    const notify=info=>{ for(const room of rooms.values()) event(room,{kind:'assetImported',file:info.file||info.id,
      text:info.text||('Asset '+(info.id||info.file)+' importado pelo pipeline.')}); };
    Pipeline.processInbox(__dirname,notify);
    Pipeline.watchInbox(__dirname,notify);
  }catch(e){ console.warn('asset-pipeline:',e.message); }
});
