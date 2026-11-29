(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Shared = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const MW = 144, MH = 144;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const STEP_HEIGHT = 0.55;
  const SAFE_ZONE = { x: 72.5, y: 79.5, radius: 18 };
  const isInSafeZone = (x, y) => Number.isFinite(x) && Number.isFinite(y) &&
    Math.hypot(x - SAFE_ZONE.x, y - SAFE_ZONE.y) <= SAFE_ZONE.radius;
  let MAP_OBJECTS = [];

  // Terreno procedural determinístico (fBm de value-noise com seed fixa).
  // A mesma função roda no servidor e em todos os cliente — sem divergência de física.
  const TERRAIN_SEED = 0x5eed1337;
  function hash2(ix, iz) {
    let h = (ix * 374761393 + iz * 668265263 + TERRAIN_SEED) | 0;
    h = (h ^ (h >>> 13)) * 1274126177 | 0;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function valueNoise(x, z) {
    const ix = Math.floor(x), iz = Math.floor(z), fx = x - ix, fz = z - iz;
    const ux = fx * fx * (3 - 2 * fx), uz = fz * fz * (3 - 2 * fz);
    const a = hash2(ix, iz), b = hash2(ix + 1, iz), c = hash2(ix, iz + 1), d = hash2(ix + 1, iz + 1);
    return (a * (1 - ux) + b * ux) * (1 - uz) + (c * (1 - ux) + d * ux) * uz;
  }
  function fbm(x, z) {
    let sum = 0, amp = 1, freq = 1, norm = 0;
    for (let o = 0; o < 5; o++) {
      sum += (valueNoise(x * freq, z * freq) * 2 - 1) * amp;
      norm += amp; amp *= .5; freq *= 2.03;
    }
    return sum / norm;
  }
  function terrainHeight(x, z) {
    if (!Number.isFinite(x) || !Number.isFinite(z)) return 0;
    const edge = Math.min(x, z, MW - x, MH - z);
    // Montanhas apenas nas bordas; centro do mapa permanece navegável.
    const mountain = Math.pow(clamp(1 - edge / 22, 0, 1), 1.9) * 6.5;
    const hills = fbm(x * .021, z * .021) * 2.6;
    const valleys = fbm(x * .009 + 40, z * .009 - 30) * 3.4;
    const detail = fbm(x * .11, z * .11) * .28;
    return hills + valleys + detail + mountain;
  }

  const PLATFORMS = [
    {x0:66,x1:70,z0:66,z1:70,top:1.9},
    {x0:74,x1:78,z0:68,z1:72,top:2.3},
    {x0:69,x1:73,z0:76,z1:80,top:1.6},
    {x0:32,x1:36,z0:34,z1:38,top:2.1},
    {x0:108,x1:112,z0:34,z1:38,top:2.4},
    {x0:108,x1:112,z0:106,z1:110,top:2.2}
  ];

  // modelInfo: { [modelId]: { bounds:{min,max}, scale, mechanic, surface } }
  function modelOf(obj,modelInfo){ return (modelInfo&&obj&&modelInfo[obj.modelId])||null; }
  function normalizeBounds(b){
    if(Array.isArray(b)&&b.length>=2) return {min:[-.5,0,-.5],max:[.5,Number(b[1])||1,.5]};
    if(b&&Array.isArray(b.min)&&Array.isArray(b.max)&&b.min.length===3&&b.max.length===3) return b;
    return null;
  }
  function objectBounds(obj,modelInfo){
    const info=modelOf(obj,modelInfo);
    const b=normalizeBounds(obj.bounds)||normalizeBounds(info&&info.bounds)||{min:[-.5,0,-.5],max:[.5,1,.5]};
    const s=(obj.scale||1)*((info&&info.scale)||1);
    return {min:[b.min[0]*s,b.min[1]*s,b.min[2]*s],max:[b.max[0]*s,b.max[1]*s,b.max[2]*s]};
  }
  function mechanicOf(obj,modelInfo){
    const info=modelOf(obj,modelInfo);
    return (info&&info.mechanic&&typeof info.mechanic==='object')?info.mechanic
      :(typeof obj.mechanic==='object'?obj.mechanic:null);
  }
  function toLocal(obj,x,z){
    const yaw=obj.yaw||0, c=Math.cos(-yaw), s=Math.sin(-yaw);
    return {x:(x-obj.x)*c-(z-obj.y)*s, z:(x-obj.x)*s+(z-obj.y)*c};
  }
  // Cache espacial: AABB mundial pré-computado, broad-phase sem alocações.
  let CACHE=[], CACHE_INFO=null, CACHE_N=-1;
  function invalidateCache(){ CACHE_INFO=null; CACHE_N=-1; }
  function cacheFor(modelInfo){
    if(CACHE_INFO===modelInfo&&CACHE_N===MAP_OBJECTS.length&&CACHE.length===MAP_OBJECTS.length) return CACHE;
    CACHE.length=0;
    for(const o of MAP_OBJECTS){
      const b=objectBounds(o,modelInfo), mech=mechanicOf(o,modelInfo), yaw=o.yaw||0;
      const c=Math.cos(yaw), s=Math.sin(yaw), ac=Math.abs(c), as=Math.abs(s);
      const hx=(b.max[0]-b.min[0])/2, hz=(b.max[2]-b.min[2])/2;
      const ccx=(b.min[0]+b.max[0])/2, ccz=(b.min[2]+b.max[2])/2;
      const cx=o.x+ccx*c-ccz*s, cz=o.y+ccx*s+ccz*c;
      const tilt=Math.abs(Math.sin(Number(o.rotX)||0))+Math.abs(Math.sin(Number(o.rotZ)||0));
      const extra=tilt*(b.max[1]-b.min[1])*.5;
      const rx=hx*ac+hz*as+extra, rz=hx*as+hz*ac+extra;
      CACHE.push({o,b,yaw,rotX:Number(o.rotX)||0,rotZ:Number(o.rotZ)||0,c,s,minX:cx-rx,maxX:cx+rx,minZ:cz-rz,maxZ:cz+rz,
        maxY:o.z+b.max[1],solid:o.solid!==false&&!(mech&&mech.solid===false),
        ramp:!!(mech&&mech.type==='ramp'),
        blocks:!(mech&&mech.blocksBullets===false),surface:(mech&&mech.surface)||'stone'});
    }
    CACHE_INFO=modelInfo; CACHE_N=MAP_OBJECTS.length;
    return CACHE;
  }
  function containsXZ(k,x,z){
    if(x<k.minX||x>k.maxX||z<k.minZ||z>k.maxZ) return false;
    const dx=x-k.o.x, dz=z-k.o.y;
    const px=dx*k.c+dz*k.s, pz=-dx*k.s+dz*k.c, b=k.b;
    return px>=b.min[0]&&px<=b.max[0]&&pz>=b.min[2]&&pz<=b.max[2];
  }
  function containsCached(k,x,z,currentH){
    if(!k.solid) return false;
    if(!containsXZ(k,x,z)) return false;
    return currentH===undefined||currentH>=k.maxY-STEP_HEIGHT;
  }
  // Rampa: altura interpolada de minY a maxY ao longo do eixo Z local (respeita yaw).
  function rampHeight(k,x,z,modelInfo){
    const mech=mechanicOf(k.o,modelInfo);
    if(!mech||mech.type!=='ramp') return null;
    const b=k.b, p=toLocal(k.o,x,z), span=(b.max[2]-b.min[2])||1;
    const t=clamp((p.z-b.min[2])/span,0,1);
    const lo=Number(mech.minY)||0;
    const hi=Number.isFinite(Number(mech.maxY))?Number(mech.maxY):b.max[1];
    return k.o.z+lo+(hi-lo)*t;
  }
  function surfaceOf(obj,x,z,currentH,modelInfo){
    if(obj.solid===false) return -Infinity;
    const mech=mechanicOf(obj,modelInfo);
    const b=objectBounds(obj,modelInfo);
    let top=obj.z+b.max[1];
    if(mech&&mech.type==='ramp'){
      const p=toLocal(obj,x,z), span=(b.max[2]-b.min[2])||1;
      const t=clamp((p.z-b.min[2])/span,0,1);
      const lo=Number(mech.minY)||0;
      const hi=Number.isFinite(Number(mech.maxY))?Number(mech.maxY):b.max[1];
      top=obj.z+lo+(hi-lo)*t;
    }
    if(currentH!==undefined&&currentH<top-STEP_HEIGHT) return -Infinity;
    const p=toLocal(obj,x,z);
    if(p.x<b.min[0]||p.x>b.max[0]||p.z<b.min[2]||p.z>b.max[2]) return -Infinity;
    return top;
  }
  function getSurfaceHeight(x, z, currentH,modelInfo,excludeId) {
    let top = terrainHeight(x, z);
    for (const p of PLATFORMS) {
      if (x >= p.x0 && x <= p.x1 && z >= p.z0 && z <= p.z1 && (currentH === undefined || currentH >= p.top - .45) && p.top > top) top = p.top;
    }
    for (const k of cacheFor(modelInfo)) {
      if(excludeId&&k.o.id===excludeId) continue;
      if(!containsXZ(k,x,z)) continue;
      const rh=k.ramp?rampHeight(k,x,z,modelInfo):null;
      const y=rh===null?k.maxY:rh;
      if(y<=top) continue;
      if(currentH!==undefined&&currentH<y-STEP_HEIGHT) continue;
      if(k.solid||rh!==null) top=y;
    }
    return top;
  }
  function isSolidAt(x, z, currentH,modelInfo,excludeId) {
    for (const k of cacheFor(modelInfo)) {
      if(excludeId&&k.o.id===excludeId) continue;
      if(!k.solid||k.ramp||x<k.minX||x>k.maxX||z<k.minZ||z>k.maxZ) continue;
      // Degraus de até STEP_HEIGHT são transponíveis: o pé sobe pelo getSurfaceHeight.
      if(currentH!==undefined&&currentH>=k.maxY-STEP_HEIGHT) continue;
      if(containsXZ(k,x,z)) return true;
    }
    return false;
  }
  function objTop(o,b,modelInfo){ return o.z+(b?b.max[1]:1); }
  // Raio 3D contra OBB real (bounds da skin * escala, rotacionado pelo yaw).
  function rayOBB(origin,dir,obj,modelInfo,maxDist){
    const b=objectBounds(obj,modelInfo), yaw=obj.yaw||0;
    const c=Math.cos(-yaw), s=Math.sin(-yaw);
    const rx=origin[0]-obj.x, ry=origin[1]-(obj.z||0), rz=origin[2]-obj.y;
    const ox=rx*c-rz*s, oy=ry, oz=rx*s+rz*c;
    const dx=dir[0]*c-dir[2]*s, dy=dir[1], dz=dir[0]*s+dir[2]*c;
    let tmin=.05, tmax=maxDist;
    for(let axis=0;axis<3;axis++){
      const o1=axis===0?ox:axis===1?oy:oz, d1=axis===0?dx:axis===1?dy:dz;
      const lo=axis===0?b.min[0]:axis===1?b.min[1]:b.min[2];
      const hi=axis===0?b.max[0]:axis===1?b.max[1]:b.max[2];
      if(Math.abs(d1)<1e-8){ if(o1<lo||o1>hi) return null; continue; }
      let t1=(lo-o1)/d1, t2=(hi-o1)/d1;
      if(t1>t2){ const tmp=t1; t1=t2; t2=tmp; }
      tmin=Math.max(tmin,t1); tmax=Math.min(tmax,t2);
      if(tmin>tmax) return null;
    }
    return {dist:tmin,x:origin[0]+dir[0]*tmin,y:origin[1]+dir[1]*tmin,z:origin[2]+dir[2]*tmin};
  }
  // Bounds reais de entidade: altura/raio e zona de headshot nos 22% superiores.
  function entityBounds(target,modelInfo,fallback){
    const info=(modelInfo&&(modelInfo[target.skinId]||modelInfo[target.modelId]||modelInfo[target.type]))||null;
    const b=info&&info.bounds;
    const scale=(target.scale||1)*((info&&info.scale)||1);
    const base=target.h||0;
    if(b){
      const minY=base+b.min[1]*scale, maxY=base+b.max[1]*scale;
      const radius=Math.max(Math.abs(b.min[0]),Math.abs(b.max[0]),Math.abs(b.min[2]),Math.abs(b.max[2]))*scale;
      return {minY,maxY,height:Math.max(.3,maxY-minY),radius:Math.max(.25,radius),headY:maxY-Math.max(.3,maxY-minY)*.22};
    }
    const height=(target.hitboxHeight||target.scale||1.8)*scale;
    const radius=(fallback&&fallback.radius)||.6;
    const center=(fallback&&fallback.center)||base+height/2;
    return {minY:center-height/2,maxY:center+height/2,height,radius,headY:center+height*.28};
  }
  function rayEntity(origin,dir,target,modelInfo,maxDist,fallback){
    const b=entityBounds(target,modelInfo,fallback);
    const ox=origin[0]-target.x, oz=origin[2]-target.y;
    const horiz=dir[0]*dir[0]+dir[2]*dir[2];
    let hit=null;
    if(horiz>1e-8){
      const q=2*(ox*dir[0]+oz*dir[2]);
      const c=ox*ox+oz*oz-b.radius*b.radius;
      const disc=q*q-4*horiz*c;
      if(disc>=0){
        const sq=Math.sqrt(disc);
        for(const t of [(-q-sq)/(2*horiz),(-q+sq)/(2*horiz)]){
          if(t<.1||t>maxDist) continue;
          const y=origin[1]+dir[1]*t;
          if(y>=b.minY&&y<=b.maxY){ hit=t; break; }
        }
      }
    } else if(Math.hypot(ox,oz)<=b.radius){
      const t1=(b.minY-origin[1])/dir[1], t2=(b.maxY-origin[1])/dir[1];
      for(const t of [Math.min(t1,t2),Math.max(t1,t2)]) if(t>=.1&&t<=maxDist){ hit=t; break; }
    }
    if(hit===null) return null;
    const impactY=origin[1]+dir[1]*hit;
    return {dist:hit,impactY,headshot:impactY>=b.headY,radius:b.radius,height:b.height,minY:b.minY,maxY:b.maxY};
  }

  function setMapObjects(list) {
    MAP_OBJECTS = Array.isArray(list) ? list.slice(0, 800).filter(o => o && typeof o.x === 'number' && typeof o.y === 'number') : [];
    invalidateCache();
    return MAP_OBJECTS;
  }
  function getMapObjects() { return MAP_OBJECTS; }

  const WEAPON_SPECS={
    ar:{fireRate:125,damage:23,range:46,falloff:0,headMult:1.8,pellets:1,spread:0.012,speed:180},
    smg:{fireRate:73,damage:14,range:32,falloff:.34,headMult:1.7,pellets:1,spread:0.03,speed:160},
    shot:{fireRate:730,damage:11,range:19,falloff:.58,headMult:1.5,pellets:9,spread:0.060,speed:120},
    sniper:{fireRate:1100,damage:88,range:110,falloff:.08,headMult:2,pellets:1,spread:0.003,speed:300,scope:3}
  };
  return {MW:MW, MH:MH, WEAPON_SPECS:WEAPON_SPECS, terrainHeight:terrainHeight, getSurfaceHeight:getSurfaceHeight,
    isSolidAt:isSolidAt, setMapObjects:setMapObjects, getMapObjects:getMapObjects,
    objectBounds:objectBounds, toLocal:toLocal, PLATFORMS:PLATFORMS, STEP_HEIGHT:STEP_HEIGHT,
    SAFE_ZONE:SAFE_ZONE, isInSafeZone:isInSafeZone,
    rampHeight: (k,x,z,modelInfo)=>rampHeight(k,x,z,modelInfo),
    rayOBB:rayOBB, rayEntity:rayEntity, entityBounds:entityBounds, mechanicOf:mechanicOf,
    invalidateCache:invalidateCache, rayBlockers:function(modelInfo){ return cacheFor(modelInfo).filter(k=>k.blocks&&k.solid); }};
});
