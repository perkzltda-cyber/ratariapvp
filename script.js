(() => {
'use strict';

const VERSION = '7.4.1';
const BUILD = '29/11/2026';
const SAVE_KEY = 'ratariapvp-v2';
const TAU = Math.PI * 2;
const clamp = (v,a,b) => v < a ? a : v > b ? b : v;
const lerp = (a,b,t) => a + (b - a) * t;
const rnd = (a=1,b=0) => b + Math.random() * (a - b);
const pick = a => a[(Math.random() * a.length) | 0];
const len = (x,y) => Math.sqrt(x*x + y*y);
const wrap = a => ((a % TAU) + TAU) % TAU;
const wrapSigned = a => { let v = wrap(a); return v > Math.PI ? v - TAU : v; };
function seeded(s){ return function(){ s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const wr = seeded(0xC1A2A37);
function rgb(h){ h = h.replace('#',''); return [parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)]; }
function mix(a,b,t){ const A=rgb(a),B=rgb(b); return 'rgb(' + Math.round(lerp(A[0],B[0],t)) + ',' + Math.round(lerp(A[1],B[1],t)) + ',' + Math.round(lerp(A[2],B[2],t)) + ')'; }

const $ = id => document.getElementById(id);
const els = {
  game:$('game'), hud:$('hud'), fpsHud:$('fpsHud'), modeHud:$('modeHud'), safeZoneBadge:$('safeZoneBadge'), zoneName:$('zoneName'), zoneCoords:$('zoneCoords'),
  compass:$('compass'), minimap:$('minimap'), miniCoords:$('miniCoords'), bountyList:$('bountyList'),
  bossbar:$('bossbar'), bossName:$('bossName'), bossTitle:$('bossTitle'), bossHpText:$('bossHpText'), bossFill:$('bossFill'), bossPhase:$('bossPhase'),
  feed:$('feed'), levelText:$('levelText'), classText:$('classText'), hpText:$('hpText'), hpFill:$('hpFill'), armorText:$('armorText'), armorFill:$('armorFill'),
  dashText:$('dashText'), dashFill:$('dashFill'), xpText:$('xpText'), xpFill:$('xpFill'), weaponName:$('weaponName'), weaponType:$('weaponType'),
  ammoLine:$('ammoLine'), slots:$('slots'), reloadFill:$('reloadFill'), prompt:$('prompt'), promptText:$('promptText'), promptBar:$('promptBar'),
  toasts:$('toasts'), start:$('start'), startBtn:$('startBtn'), startDiagBtn:$('startDiagBtn'), saveInfo:$('saveInfo'), pause:$('pause'),
  pauseStats:$('pauseStats'), resumeBtn:$('resumeBtn'), pauseMapBtn:$('pauseMapBtn'), pauseDiagBtn:$('pauseDiagBtn'), qualityBtn:$('qualityBtn'),
  soundBtn:$('soundBtn'), resetBtn:$('resetBtn'), menuBtn:$('menuBtn'), dead:$('dead'), deadReason:$('deadReason'), respawnTimer:$('respawnTimer'),
  deadStats:$('deadStats'), respawnBtn:$('respawnBtn'), mapScreen:$('mapScreen'), worldmap:$('worldmap'), mapZones:$('mapZones'),
  mapClose:$('mapClose'), mapHint:$('mapHint'), score:$('score'), scoreBody:$('scoreBody'), diagScreen:$('diagScreen'), diagClose:$('diagClose'),
  copyDiag:$('copyDiag'), telemetry:$('telemetry'), systemsList:$('systemsList'), changelogList:$('changelogList'), vignette:$('vignette'), flash:$('flash'),
  fx:$('fx'), playerName:$('playerName'), playerModel:$('playerModel'), roomName:$('roomName'), netStatus:$('netStatus'),
  matchHud:$('matchHud'), roundScreen:$('roundScreen'), roundTitle:$('roundTitle'), roundBody:$('roundBody'), roundNext:$('roundNext'),
  roomList:$('roomList'), rankList:$('rankList'),
  editorBtn:$('editorBtn'), editorScreen:$('editorScreen'), editorModel:$('editorModel'), editorInfo:$('editorInfo'),
  editorPublish:$('editorPublish'), editorPublishTop:$('editorPublishTop'), editorExit:$('editorExit'), studioCollapse:$('studioCollapse'), sectorJump:$('sectorJump'),
  toolEyedropper:$('toolEyedropper'), toolLine:$('toolLine'), toolClearLine:$('toolClearLine'), lineSpacing:$('lineSpacing'), outliner:$('outliner'), outlinerRefresh:$('outlinerRefresh'),
  toolSelect:$('toolSelect'), showHitboxes:$('showHitboxes'), assetImport:$('assetImport'), explorerTree:$('explorerTree'), propertiesBody:$('propertiesBody'),
  modeMap:$('modeMap'), modeWorkshop:$('modeWorkshop'), addMapBtn:$('addMapBtn'), workshopClose:$('workshopClose'), stageCanvas:$('stageCanvas'), dockResize:$('dockResize'),
  undoBtn:$('undoBtn'), redoBtn:$('redoBtn'), babylonInspector:$('babylonInspector'), luaPanelBtn:$('luaPanelBtn'),
  studioSaveState:$('studioSaveState'), draftRestoreBtn:$('draftRestoreBtn'), studioCameraMode:$('studioCameraMode'),
  luaDialog:$('luaDialog'), luaScriptList:$('luaScriptList'), luaReload:$('luaReload'), luaRun:$('luaRun'), luaClose:$('luaClose'),
  luaEditor:$('luaEditor'), luaOutput:$('luaOutput'), stageBones:$('stageBones'), autoRigToggle:$('autoRigToggle'), limbSep:$('limbSep'), limbSepVal:$('limbSepVal'),
  freecamBtn:$('freecamBtn'), playHereBtn:$('playHereBtn'), returnStudioBtn:$('returnStudioBtn'), freecamHud:$('freecamHud'),
  gripStart:$('gripStart'), gripSave:$('gripSave'), gripExit:$('gripExit'), gripInfo:$('gripInfo'),
  assetWizard:$('assetWizard'), assetFile:$('assetFile'), assetAnalisar:$('assetAnalisar'), assetFechar:$('assetFechar'), assetReport:$('assetReport'),
  assetFixScale:$('assetFixScale'), assetPlay:$('assetPlay'), assetSave:$('assetSave'),
  skinCategory:$('skinCategory'), categoryFields:$('categoryFields'), weaponAlignPanel:$('weaponAlignPanel'), weaponCrosshair:$('weaponCrosshair'), weaponAutoAlign:$('weaponAutoAlign'), weaponAlignApply:$('weaponAlignApply'), waX:$('waX'), waY:$('waY'), waZ:$('waZ'),
  gizmoToggle:$('gizmoToggle'), rampToggle:$('rampToggle'), objFile:$('objFile'), objImport:$('objImport'),
  objName:$('objName'), objColor:$('objColor'), modelList:$('modelList'), adminKey:$('adminKey'), objBudget:$('objBudget'),
  serverModel:$('serverModel'), serverLoad:$('serverLoad'), previewCanvas:$('previewCanvas'),
  previewColor:$('previewColor'), previewScale:$('previewScale'), previewScaleVal:$('previewScaleVal'),
  previewSolid:$('previewSolid'), modelPublish:$('modelPublish'), saveAsSkin:$('saveAsSkin'),
  skinTargetType:$('skinTargetType'), skinTargetId:$('skinTargetId'), skinScale:$('skinScale'), skinScaleVal:$('skinScaleVal'),
  skinHitbox:$('skinHitbox'), skinHitboxVal:$('skinHitboxVal'),
  entId:$('entId'), entName:$('entName'), entBehavior:$('entBehavior'), entHp:$('entHp'), entSpeed:$('entSpeed'),
  entDamage:$('entDamage'), entRange:$('entRange'), entAggro:$('entAggro'), entSpawns:$('entSpawns'),
  entAddSpawn:$('entAddSpawn'), entPublish:$('entPublish'),
  lobbySkin:$('lobbySkin'), lobbyPreview:$('lobbyPreview'), newLobbyPreview:$('newLobbyPreview'), currentSkinLabel:$('currentSkinLabel'), newSkinLabel:$('newSkinLabel'), skinCatalog:$('skinCatalog'), equipSkin:$('equipSkin'), skinInfo:$('skinInfo'), buySkin:$('buySkin'),
  forgeCores:$('forgeCores'), forgeList:$('forgeList'), rankWindow:$('rankWindow'), lobbyRank:$('lobbyRank'), inviteBtn:$('inviteBtn'),
  weaponChallenges:$('weaponChallenges'), squadText:$('squadText'),
  adminLock:$('adminLock'), adminLogin:$('adminLogin'), adminLoginKey:$('adminLoginKey'), adminLoginBtn:$('adminLoginBtn'),
  adminLoginCancel:$('adminLoginCancel'), adminLoginMsg:$('adminLoginMsg'), testWeaponsLobby:$('testWeaponsLobby'),
  fitGround:$('fitGround'), fitGrip:$('fitGrip'), lobbySkinThumb:$('lobbySkinThumb'),
  gridSize:$('gridSize'), gridToggle:$('gridToggle'), brushToggle:$('brushToggle'), hotbar:$('hotbar'),
  mapExport:$('mapExport'), mapImport:$('mapImport'),
  skinFilter:$('skinFilter'), skinGallery:$('skinGallery'), weaponCards:$('weaponCards'), weaponNewBtn:$('weaponNewBtn'),
  calibName:$('calibName'), calibOffsetY:$('calibOffsetY'), calibOffsetYVal:$('calibOffsetYVal'), calibScale:$('calibScale'), calibScaleVal:$('calibScaleVal'),
  calibAmp:$('calibAmp'), calibAmpVal:$('calibAmpVal'), rigMode:$('rigMode'),
  animPackCount:$('animPackCount'), animIdle:$('animIdle'), animRun:$('animRun'), animShoot:$('animShoot'), animJump:$('animJump'),
  frontYawDeg:$('frontYawDeg'), frontYawVal:$('frontYawVal'), calibWx:$('calibWx'), calibWy:$('calibWy'), calibWz:$('calibWz'), calibSave:$('calibSave'),
  weaponForm:$('weaponForm'), weaponSaveBtn:$('weaponSaveBtn'), weaponTestList:$('weaponTestList'), weaponTestStart:$('weaponTestStart'),
  editorTestWeapons:$('editorTestWeapons'),
  wName:$('wName'), wId:$('wId'), wCat:$('wCat'), wSkin:$('wSkin'), wDamage:$('wDamage'), wRate:$('wRate'), wMag:$('wMag'),
  wReload:$('wReload'), wSpread:$('wSpread'), wRange:$('wRange'), wFalloff:$('wFalloff'), wPellets:$('wPellets'),
  wHeadshot:$('wHeadshot'), wAds:$('wAds'), wSound:$('wSound'), wPrice:$('wPrice'),
  testAdjustPanel:$('testAdjustPanel'), taX:$('taX'), taY:$('taY'), taZ:$('taZ'), taR:$('taR'), taS:$('taS'),
  taAuto:$('taAuto'), taSave:$('taSave'), taExit:$('taExit'), weaponShop:$('weaponShop'), squadInput:$('squadInput'), factionSelect:$('factionSelect'), repText:$('repText'),
  touchUI:$('touchUI'), joy:$('joy'), joyKnob:$('joyKnob'), touchLook:$('touchLook'), chatInput:$('chatInput'),
  contractSelect:$('contractSelect'), runHud:$('runHud'), contractText:$('contractText'), backpackText:$('backpackText'), stashText:$('stashText'),
  extractScreen:$('extractScreen'), extractSummary:$('extractSummary'), extractAgain:$('extractAgain'),
  settingsBtn:$('settingsBtn'), settingsScreen:$('settingsScreen'), settingsClose:$('settingsClose'), setLaser:$('setLaser'),
  setSens:$('setSens'), setFov:$('setFov'), setVol:$('setVol'), sensVal:$('sensVal'), fovVal:$('fovVal'), volVal:$('volVal'),
  helpModal:$('helpModal'), helpTitle:$('helpTitle'), helpBody:$('helpBody'), helpClose:$('helpClose'), helpLobby:$('helpLobby'),
  mechKind:$('mechKind'), mechSkin:$('mechSkin'), mechFields:$('mechFields'), mechSave:$('mechSave'), mechClear:$('mechClear')
};

const MW = 144, MH = 144;
const map = new Uint8Array(MW * MH);
const ZONES = [
  {id:0,name:'Posto Avalon',tag:'ZONA SEGURA',x:72,y:72,mat:4,skyTop:'#294b60',skyLow:'#a5c9c4',fog:'#a9c2ba',floor:'#5b655c',floorAlt:'#748174',accent:'#ffd23f',short:'POSTO'},
  {id:1,name:'Dunas de Ferro',tag:'DOMÍNIO DO COLOSSO',x:34,y:36,mat:1,skyTop:'#412f45',skyLow:'#dfa861',fog:'#c39a68',floor:'#a88954',floorAlt:'#8b6d3d',accent:'#ffb347',short:'DUNAS'},
  {id:2,name:'Ruínas de Nox',tag:'DOMÍNIO DA RAINHA',x:110,y:36,mat:2,skyTop:'#1d3038',skyLow:'#92a993',fog:'#8fa592',floor:'#5e6d5b',floorAlt:'#455247',accent:'#b58cff',short:'RUÍNAS'},
  {id:3,name:'Caldeira Ígnea',tag:'DOMÍNIO DO DEVORADOR',x:34,y:108,mat:5,skyTop:'#2a1117',skyLow:'#b84d2c',fog:'#a95436',floor:'#4d332e',floorAlt:'#3a2623',accent:'#ff7043',short:'CALDEIRA'},
  {id:4,name:'Cripta Glacial',tag:'DOMÍNIO DA TIRANA',x:110,y:108,mat:3,skyTop:'#1c3342',skyLow:'#a9cfdb',fog:'#a9c3cc',floor:'#7e98a4',floorAlt:'#5f7784',accent:'#79dcff',short:'CRIPTA'},
  {id:5,name:'Coração do Titã',tag:'CHEFE DE MUNDO',x:72,y:22,mat:6,skyTop:'#241f33',skyLow:'#8d86a6',fog:'#8b87a1',floor:'#453f52',floorAlt:'#332f3e',accent:'#e7c96b',short:'TITÃ'}
];
const MATERIALS = [
  {name:'arenito',color:'#8f7344',map:'#8f7344',hint:'#d9b87a'},
  {name:'ruína',color:'#69745f',map:'#69745f',hint:'#9aa88c'},
  {name:'gelo',color:'#6e93a4',map:'#6e93a4',hint:'#c7ecff'},
  {name:'metal',color:'#4d5a63',map:'#4d5a63',hint:'#9aabb2'},
  {name:'basalto',color:'#43302c',map:'#43302c',hint:'#ff8a3d'},
  {name:'obsidiana',color:'#332c42',map:'#332c42',hint:'#e7c96b'}
];
const BOSS_DEFS = [
  {id:'colosso',name:'COLOSSO DE FERRO',title:'SENTINELA DAS DUNAS · NV 12',zone:1,cx:34,cy:36,half:10,hp:2200,scale:3.5,hitR:1.45,style:'slam',xp:600,credits:320,cores:1,respawn:120,sprite:'bossColosso',color:'#ffb347'},
  {id:'nox',name:'RAINHA NOX',title:'SENHORA DAS RUÍNAS · NV 15',zone:2,cx:110,cy:36,half:10,hp:2600,scale:3.4,hitR:1.25,style:'caster',xp:760,credits:410,cores:2,respawn:120,sprite:'bossNox',color:'#b58cff'},
  {id:'igneo',name:'DEVORADOR ÍGNEO',title:'FERA DA CALDEIRA · NV 18',zone:3,cx:34,cy:108,half:10,hp:3100,scale:3.6,hitR:1.5,style:'charger',xp:900,credits:480,cores:2,respawn:140,sprite:'bossIgnio',color:'#ff7043'},
  {id:'glacial',name:'TIRANA GLACIAL',title:'GUARDIÃ DA CRIPTA · NV 21',zone:4,cx:110,cy:108,half:10,hp:3500,scale:3.6,hitR:1.4,style:'caster',xp:1050,credits:560,cores:3,respawn:140,sprite:'bossGlacial',color:'#79dcff'},
  {id:'tita',name:'TITÃ CINZENTO',title:'CHEFE DE MUNDO · NV 30',zone:5,cx:72,cy:22,half:10,hp:8200,scale:4.5,hitR:1.9,style:'titan',xp:3200,credits:1600,cores:5,respawn:180,sprite:'bossTita',color:'#e7c96b',world:true}
];
for(const b of BOSS_DEFS) b.modelId=b.id;
const MOB_TYPES = {
  scav:{modelId:'scav',name:'Saqueador',hp:85,speed:2.5,ranged:true,dmg:10,atk:1.5,range:14,xp:36,credits:9,radius:.36,scale:1.25,sprite:'mobScav',color:'#ffb347'},
  wraith:{modelId:'wraith',name:'Espectro',hp:70,speed:3.2,ranged:false,dmg:13,atk:1.05,range:1.4,xp:42,credits:10,radius:.34,scale:1.3,sprite:'mobWraith',color:'#b58cff'},
  slag:{modelId:'slag',name:'Escória',hp:115,speed:2.1,ranged:true,dmg:13,atk:1.6,range:13,xp:52,credits:13,radius:.4,scale:1.3,sprite:'mobSlag',color:'#ff7043'},
  golem:{modelId:'golem',name:'Golem Glacial',hp:180,speed:1.55,ranged:false,dmg:20,atk:1.5,range:1.6,xp:70,credits:17,radius:.46,scale:1.4,sprite:'mobGolem',color:'#79dcff'},
  herald:{modelId:'herald',name:'Arauto Cinzento',hp:105,speed:2.7,ranged:true,dmg:12,atk:1.35,range:15,xp:64,credits:15,radius:.36,scale:1.3,sprite:'mobHerald',color:'#e7c96b'}
};
const MOB_DEFS = MOB_TYPES;
const MODELS = {
  scav:{shape:'humanoid',body:'#a88454',head:'#c4a06d',limb:'#4d4437',eyes:'#ff5a4e',weapon:.4,wide:1},
  wraith:{shape:'wraith',body:'#544978',head:'#6b5689',limb:'#3c3455',eyes:'#79dcff'},
  slag:{shape:'humanoid',body:'#5c3a2d',head:'#7a4a36',limb:'#2b1e1c',eyes:'#ffe08a',core:'#ff6a24',horns:true,wide:1.2},
  golem:{shape:'humanoid',body:'#6f95a7',head:'#a9dcf0',limb:'#456474',eyes:'#0b5774',core:'#79dcff',weapon:.2,wide:1.3},
  herald:{shape:'humanoid',body:'#4a4059',head:'#b9a25f',limb:'#332d3d',eyes:'#ff5a4e',weapon:.7},
  colosso:{shape:'humanoid',body:'#5f656d',head:'#858c94',limb:'#3c4148',eyes:'#ffd23f',core:'#ff9a3d',pauldrons:true,weapon:.35,wide:1.2},
  nox:{shape:'wraith',body:'#544978',head:'#6b5689',limb:'#3c3455',eyes:'#d8aaff',crown:'#e7c96b',staff:true},
  igneo:{shape:'humanoid',body:'#3c2926',head:'#5a3b32',limb:'#2b1e1c',eyes:'#ffe08a',core:'#ff6a24',horns:true,pauldrons:true,weapon:.3,wide:1.25},
  glacial:{shape:'humanoid',body:'#7fa7ba',head:'#cbeefa',limb:'#4d7184',eyes:'#0b5774',core:'#79dcff',crown:'#b6e8fb',weapon:.75,wide:1.1},
  tita:{shape:'humanoid',body:'#413b52',head:'#575068',limb:'#302c3e',eyes:'#ff5a4e',core:'#79dcff',crown:'#e7c96b',pauldrons:true,weapon:.8,wide:1.35}
};
const WEAPONS = [
  {id:'ar',name:'VANGUARDA AR-7',type:'RIFLE DE ASSALTO',dmg:23,rpm:480,mag:30,reserve:210,reload:1.7,spread:.012,pellets:1,auto:true,range:46,falloff:0,color:'#ffd23f',muzzle:[388,96]},
  {id:'shot',name:'CORTA-CINZAS 12',type:'ESpingARDA TÁTICA',dmg:11,rpm:82,mag:6,reserve:48,reload:2.1,spread:.060,pellets:9,auto:false,range:19,falloff:.58,color:'#ff8a3d',muzzle:[370,112]},
  {id:'smg',name:'VESPER-9',type:'SUBMETRALHADORA',dmg:14,rpm:820,mag:36,reserve:252,reload:1.45,spread:.03,pellets:1,auto:true,range:32,falloff:.34,color:'#79dcff',muzzle:[372,110]},
  {id:'sniper',name:'LONGAVISTA M82',type:'RIFLE DE PRECISÃO',dmg:88,rpm:55,mag:5,reserve:30,reload:2.4,spread:.003,pellets:1,auto:false,range:110,falloff:.08,color:'#e7c96b',muzzle:[395,90],scope:3}
];
const CLASSES = {
  assault:{name:'ASSALTO',hp:110,armor:50,speed:1,dmg:1,dashCd:1.6,color:'#ffd23f'},
  scout:{name:'BATEDOR',hp:90,armor:35,speed:1.14,dmg:.95,dashCd:1.0,color:'#79dcff'},
  demolisher:{name:'DEMOLIDOR',hp:135,armor:75,speed:.9,dmg:1.08,dashCd:2.0,color:'#ff8a3d'}
};
const PLAYER_SKINS = [
  {id:'ghillie',name:'SNIPER GHILLIE',price:0,body:'#5b6b45',head:'#718054',limb:'#3f4d34',eyes:'#ffd23f',wide:1.05},
  {id:'neon',name:'INFILTRADOR NEON',price:0,body:'#222732',head:'#39414e',limb:'#151a22',eyes:'#79dcff'},
  {id:'iron',name:'MERCENÁRIO FERRO',price:600,body:'#8a6a2f',head:'#c6a24a',limb:'#5a451f',eyes:'#ffd23f',pauldrons:true,wide:1.1},
  {id:'veteran',name:'VETERANO AVALON',price:0,body:'#4d5a63',head:'#8d949c',limb:'#303841',eyes:'#ff8a3d'}
];
const WEAPON_MODS = [
  {id:'sight',name:'MIRA HOLOGRÁFICA',cores:2,desc:'-20% dispersão'},
  {id:'mag',name:'CARREGADOR ESTENDIDO',cores:3,desc:'+30% pente'},
  {id:'suppressor',name:'CANO SILENCIADO',cores:4,desc:'disparo furtivo'},
  {id:'brake',name:'FREIO DE BOCA',cores:2,desc:'-30% recuo'}
];
const CLASS_FIRE = {
  assault:{dmg:1,rpm:1,spread:1},
  scout:{dmg:.9,rpm:1.18,spread:.85},
  demolisher:{dmg:1.15,rpm:.88,spread:1.12}
};
const CLASS_START_WEAPON = {assault:0,scout:2,demolisher:1};
const BOTS = [
  {name:'Vex',guild:'CINZA',color:'#ffd23f',level:9,kills:142},
  {name:'Nina_77',guild:'NÔMADES',color:'#79dcff',level:11,kills:208},
  {name:'GRAXA',guild:'FERRO',color:'#ff8a3d',level:14,kills:317},
  {name:'Oru',guild:'CINZA',color:'#8be08a',level:7,kills:89},
  {name:'Sable',guild:'NOX',color:'#b58cff',level:16,kills:401},
  {name:'Kaito',guild:'NÔMADES',color:'#e7c96b',level:12,kills:186}
];
const CHAT_LINES = [
  'alguém cobrindo o obelisco das dunas?',
  'o Colosso acordou de novo, cuidado com o slam',
  'achei um núcleo na caldeira, herdagem vai hoje',
  'grêmio CINZA recruiting, nv 10+',
  'a rainha teleporta quando baixa o hp, não gastem tudo',
  'quem vai no titã depois? preciso de 2',
  'a cripta tá limpa por enquanto',
  'dropou armadura de novo, o RNG me odeia',
  'voltei ao posto, servidor tá estável',
  'vi um espectro nas ruínas correndo igual louco'
];
const SYSTEMS = [
  ['Mundo aberto procedural 144×144 com 6 biomas','ok'],
  ['Renderizador 3D WebGL (geometria, luz, névoa, câmera com pitch)','ok'],
  ['Personagens low-poly articulados com animação hierárquica em lote','ok'],
  ['Heightmap procedural, malha de terreno e física vertical (pulo/gravidade)','ok'],
  ['Modelos e tipos de inimigos data-driven (MODELS + MOB_TYPES)','ok'],
  ['Lobby com nome/modelo e estado serializável por id para rede','ok'],
  ['Caminhos relativos para hospedagem em subdiretório /fps','ok'],
  ['Hitboxes com verificação vertical no tiro 3D','ok'],
  ['Raycasting 2D Canvas como fallback e modo alternativo','ok'],
  ['5 chefes de domínio com fases, padrões e respawn','ok'],
  ['5 tipos de inimigos com IA, aggro e reposição','ok'],
  ['3 armas, recarga, munição, dispersão e críticos','ok'],
  ['Vida, armadura, níveis, XP, núcleos e persistência','ok'],
  ['Camada MMO simulada: 6 operadores, chat e placar','sim'],
  ['Minimapa, mapa completo, waypoint e bússola','ok'],
  ['Áudio sintetizado com WebAudio (sem arquivos)','ok'],
  ['Painel de diagnóstico ao vivo (F3)','ok'],
  ['Salas em memória, ciclo de rodada e placar','ok'],
  ['IA de mobs e chefes autoritativa no servidor','ok'],
  ['Killfeed, confirmação de hit e indicador direcional de dano','ok'],
  ['Rate limiting por socket e config PM2/systemd','ok'],
  ['Auditoria de performance: cache espacial OBB, snapshot único por sala, buffers pré-alocados e gzip','ok'],
  ['Engine multiplayer corrigida: cadência/headshot autoritativos, anti-exploit, reset de rodada e auth unificada','ok'],
  ['Ajuda contextual (?), guia de formatos, configurador de mecânicas e colisão/tiros nos bounds reais da malha','ok'],
  ['Estúdio estilo engine: grid snap, gizmo, duplicar/desfazer, hotbar, pincel e JSON','ok'],
  ['Auto-fit de pivô, miniaturas WebP e aplicação rápida de skins','ok'],
  ['Preset de alinhamento no F2 e arsenal de armas customizadas para jogadores comuns','ok'],
  ['Estúdio admin protegido, abas de mapa/skins/armas/teste e armas customizadas no servidor','ok'],
  ['Desafios de arma por facção com progressão no cofre SQLite','ok'],
  ['Acessórios 3D na M82 (luneta, lente e bipé) e ajuste de falloff/dispersão','ok'],
  ['Balística híbrida, ADS, recuo recuperável, headshot autoritativo e 4ª arma sniper','ok'],
  ['Auditoria de sincronização cliente/servidor, rate limit Cloudflare e brute-force no admin','ok'],
  ['Texturas PBR procedurais 512px, splatting de biomas e atmosfera dinâmica','ok'],
  ['Vegetação oscilante, luzes cintilantes, drones e variações de mobs','ok'],
  ['Skins .glb para mobs, chefes e entidades customizadas com vínculo por alvo','ok'],
  ['Criador de entidades personalizadas com spawn points e IA autoritativa','ok'],
  ['Renderização unificada com PBR/AnimationMixer para todas as entidades','ok'],
  ['Backup automático SQLite/mapa e painel admin web protegido','ok'],
  ['Ping tático 3D e chat de sala/esquadrão','ok'],
  ['Ranking semanal por temporada no SQLite','ok'],
  ['Facções, patentes e progressão de extrações no cofre SQLite','ok'],
  ['Airdrop orbital com feixe no Three.js e disputa autoritativa','ok'],
  ['Esquadrões com código, marcadores aliados e fogo amigo desativado','ok'],
  ['Draco decoder para GLB comprimido no carregamento de skins','ok'],
  ['Forja de armas com núcleos do cofre e modificadores equipáveis','ok'],
  ['Controles touch (joystick, mira, tiro e ações) para celular','ok'],
  ['ALT / ` — cursor livre sem pausa (clique na tela para mirar)','ok'],
  ['Rotação 3D completa (X/Y/Z) em props, veículos e gizmo do estúdio','ok'],
  ['Upload binário de GLB com PBR, esqueleto e AnimationMixer','ok'],
  ['Catálogo de skins desbloqueáveis, preview no lobby e luvas do viewmodel','ok'],
  ['Importação de skins .glb/.fbx como operador com textura embutida','ok'],
  ['Modo Rob Run: cofre SQLite, mochila, saco de loot e extração com contagem','ok'],
  ['Contratos de incursão, cofres de alto valor e pontos de extração no editor','ok'],
  ['Preview 3D interativo (drag/zoom), comparador de altura e edição antes de publicar','ok'],
  ['Renderizador Three.js com sombras PBR, instancing e viewmodel 3D','ok'],
  ['Importador unificado com loaders oficiais e preview de colisão','ok'],
  ['Importador multi-formato (OBJ, FBX 7.x, glTF, STL, JSON) com orçamento de polígonos','ok'],
  ['Rotação de chefes e habilidades por rodada','ok'],
  ['HUD tático na camada #fx (arma, munição, cooldown, pickups)','ok'],
  ['Painel de configurações persistido (sensibilidade, FOV, volume)','ok'],
  ['Câmera de espectador com F4','ok'],
  ['Colisão AABB rotacionada (OBB) via espaço local do objeto','ok'],
  ['Pickups de mapa (vida, escudo, munição pesada) com respawn','ok'],
  ['Armas e cadência diferenciadas por classe','ok'],
  ['Chave ADMIN para proteger publicação de mapas/modelos','ok'],
  ['Editor de mapas in-game com fly-cam, ghost e publicação','ok'],
  ['Importador OBJ → JSON nativo com AABB automático','ok'],
  ['API de modelos e mapas com sincronização entre salas','ok'],
  ['Persistência SQLite local, token de jogador e ranking global','ok'],
  ['Server browser no lobby com salas em tempo real','ok'],
  ['Áudio procedural posicional com Web Audio','ok'],
  ['Servidor autoritativo WebSocket e multiplayer real','ok'],
  ['Interpolação de entidades remotas e predição de tiro','ok'],
  ['Plataformas simples com getSurfaceHeight','ok']
];
const CHANGELOG = [
  ['3.7.0','28/11/2026 — auditoria e otimização: cache espacial de colisão, snapshot único, WebP/gzip, correção de cadência/headshot, anti-exploit, salas com limite e reset completo.'],
  ['3.6.0','28/11/2026 — ajuda contextual, guia de formatos, mecânicas por skin (veículo/mob/interativo) e colisão/tiro/headshot nos bounds reais da malha.'],
  ['3.5.0','28/11/2026 — UX de engine no Estúdio: grid/gizmo/undo/hotbar/pincel/JSON, auto-fit de pivô, miniaturas WebP e aplicação rápida de skins.'],
  ['3.4.0','28/11/2026 — preset Auto-Ajustar no F2 e arsenal público: jogadores compram/equipam armas do Estúdio com créditos do cofre.'],
  ['3.3.0','28/11/2026 — estúdio admin protegido por ADMIN_KEY, 4 abas, upload de skins de arma, CRUD de armas customizadas, viewmodel GLB e estande de tiro com ajuste F2.'],
  ['3.2.0','28/11/2026 — desafios de arma ligados às facções, progressão no SQLite, luneta/bipé 3D na M82 e ajustes de falloff/dispersão.'],
  ['3.1.0','28/11/2026 — refino de gunplay: traçantes físicos, ADS, recuo/bloom, headshot e falloff autoritativos, decalques, áudio em camadas e rifle de precisão M82.'],
  ['3.0.0','28/11/2026 — auditoria geral, rate limit por IP Cloudflare, proteção anti-força bruta no admin, texturas PBR procedurais, splatting de biomas, ciclo de luz, partículas climáticas, vegetação, drones e variações de mobs.'],
  ['2.8.0','28/11/2026 — skins para mobs/chefes/entidades com targetType/targetId, criador de entidades customizadas via API/Editor e renderização unificada com GLB animado.'],
  ['2.7.3','27/11/2026 — servidor único na porta 80 servindo site, API, WebSocket e admin; cliente usa rotas same-origin /fps/api e /fps/ws.'],
  ['2.7.2','27/11/2026 — ADMIN_KEY padrão 123 com troca obrigatória no primeiro acesso ao /admin, persistida em config/admin-key.json.'],
  ['2.7.1','27/11/2026 — release candidate: rotas /fps/admin no Nginx, ADMIN_KEY no PM2/systemd, mapa inicial curado, ajustes de balance e banco limpo.'],
  ['2.7.0','27/11/2026 — backup automático, painel admin /admin, ping tático 3D, chat de sala/esquadrão e ranking semanal.'],
  ['2.6.0','27/11/2026 — facções com patentes por extração, airdrop orbital com feixe luminoso e esquadrões com fogo amigo desativado.'],
  ['2.5.0','27/11/2026 — DRACOLoader para GLB comprimido, forja de modificadores com núcleos do cofre e controles touch para celular.'],
  ['2.4.0','27/11/2026 — upload binário de GLB com texturas PBR/materiais/esqueleto, SkeletonUtils, AnimationMixer com crossfade e previews animados.'],
  ['2.3.0','27/11/2026 — sistema de skins: catálogo desbloqueável no cofre, preview 3D no lobby, luvas do viewmodel, importação .glb com textura e skins externas como operador.'],
  ['2.2.0','27/11/2026 — modo Rob Run/Extração: cofre SQLite, mochila de incursão, saco de loot ao morrer, balizas com contagem, contratos e cofres de alto valor.'],
  ['2.1.0','27/11/2026 — preview 3D inspectionável com arraste/zoom, silhueta de jogador 1,75 m e edição de cor/escala/colisão antes da publicação.'],
  ['2.0.0','27/11/2026 — RatariaPVP: migração para Three.js (PBR, sombras, instancing, viewmodel 3D), loaders oficiais com preview de AABB e rebranding completo.'],
  ['1.1.0','27/11/2026 — importador ampliado: FBX binário 7.x com descompressão zlib, glTF com buffers embutidos, STL e JSON nativo, com orçamento de polígonos e load de modelos do servidor.'],
  ['1.0.0','27/11/2026 — lançamento: chefes rotativos com habilidades, HUD tático em #fx, configurações persistidas (sensibilidade/FOV/volume) e câmera de espectador.'],
  ['0.9.0','27/11/2026 — AABB rotacionado no espaço local, pickups de mapa com respawn, armas por classe e chave ADMIN para publicação.'],
  ['0.8.0','27/11/2026 — editor de mapas com fly-cam e raycast, importador OBJ → JSON com AABB, modelos urbanos procedurais, endpoints /api/models e /api/maps e sincronização do mapa entre salas.'],
  ['0.7.0','27/11/2026 — persistência SQLite com token local e ranking, server browser no lobby, áudio procedural posicional e eventos de tiro/impacto.'],
  ['0.6.0','27/11/2026 — salas em memória, ciclo WAITING/ACTIVE/ROUND_END, IA de mobs e chefe no servidor, killfeed, hit confirm, indicador de dano, rate limiting e configs PM2/systemd.'],
  ['0.5.0','27/11/2026 — servidor autoritativo em Node.js/ws, proxy WebSocket no nginx, terreno compartilhado, interpolação remota, predição de tiro e plataformas com getSurfaceHeight.'],
  ['0.4.0','27/11/2026 — heightmap e terreno contínuo com pulo/gravidade, modelos data-driven, lobby com nome/modelo, estado serializável por id e caminhos relativos para /fps.'],
  ['0.3.0','27/11/2026 — personagens low-poly articulados: primitivas rígidas, animação hierárquica por matrizes, lote em um VBO dinâmico e hitboxes com altura no tiro 3D.'],
  ['0.2.0','27/11/2026 — renderizador 3D WebGL: geometria de paredes, piso texturizado, céu, iluminação, névoa, sprites ocluídos por profundidade, pitch da câmera e fallback 2D.'],
  ['0.1.0','27/11/2026 — protótipo jogável: mundo, 5 chefes, armas, progressão, camada MMO simulada e diagnóstico.']
];

const player = {
  x:72.5,y:79.5,dir:-Math.PI/2,radius:.32,
  x0:72.5,y0:79.5,pitch:0,h:1.2,vh:0,grounded:true,jumpQueued:0,hp:110,maxHp:110,armor:50,maxArmor:50,alive:true,
  level:1,xp:0,kills:0,deaths:0,classId:'assault',
  width:0,walk:0,heat:0,kick:0,flashT:0,hitT:0,critT:0,lastDamage:-99,
  dashT:0,dashCdNow:0,recall:0,recallActive:false
};
const G = {
  mode:'lobby',prev:'lobby',editorActive:false,pointerToggle:false,stageAnim:'idle',showBones:false,freecam:{active:false,pos:{x:0,y:0,z:0},yaw:0,pitch:0,targetYaw:0,targetPitch:0,speed:18,drag:false,lastX:0,lastY:0,focus:null},
  grip:{active:false,mode:'hip',object:null,rig:null,handWeapon:null,hiddenObj:null,listener:null,
    values:{pos:[.22,-.2,-.42],rot:[0,Math.PI/2,0],scale:1,adsPos:[0,-.14,-.32],adsRot:[0,0,0],handOffset:[0,-.08,-.16]}},
  demo:false,t:0,playtime:0,frames:0,fps:60,frameMs:16.7,renderMs:0,updateMs:0,
  rays:0,draws:0,W:0,H:0,step:2,planeLen:Math.tan(1.16/2),dirX:0,dirY:-1,planeX:0,planeY:0,horizon:0,shake:0,shakeX:0,shakeY:0,
  wi:0,ammo:WEAPONS.map(w=>({mag:w.mag,reserve:w.reserve})),reloadT:0,reloadTotal:0,reloadIdx:-1,nextShot:0,
  keys:new Set(),mouseDown:false,swayX:0,swayY:0,sens:.0022,fov:1.16,volume:.26,spectateId:null,
  touch:{x:0,y:0,fire:false},pings:[],ads:false,crouch:false,inspect:0,recoilPitch:0,recoilYaw:0,bullets:[],decals:[],
  mobs:[],anchors:[],bots:[],bosses:[],props:[],obelisks:[],projectiles:[],pickups:[],particles:[],tracers:[],texts:[],
  zonesSeen:new Set(),obelisksSeen:new Set(),waypoint:null,feed:[],toastTimer:0,chatT:8,
  lastSave:0,lastHud:0,lastMap:0,lastDiag:0,errors:[],quality:'medio',sound:true,
  mapTiles:null,mapBase:null,scoreVisible:false,ignoreLock:false,menuAngle:-Math.PI/2,
  renderer:'three',glReady:false,entities:{},
  net:{ws:null,connected:false,id:null,room:'geral',state:'WAITING',round:0,timeLeft:0,buf:[],remote:new Map(),mobs:new Map(),lastSend:0,seq:0,url:'',damageInd:[],lastScore:[],challenges:[],challengeProgress:{},challengeDone:[],ownedWeapons:[],equippedWeapon:'',
    roomPlayers:0,ping:0,chatOpen:false,retryT:0,joinSig:'',
    stash:{credits:0,cores:0,scrap:0,unlockedMods:[]},backpack:{credits:0,cores:0,scrap:0},contract:'core',extract:null,corpses:[],boxes:[],extracts:[],mods:[],airdrop:null,squad:'',faction:'avalon',factions:null},
  editor:{target:null,yaw:0,rotX:0,rotZ:0,scale:1,tool:'fly',toolMode:'select',showHitboxes:false,lineStart:null,modelCategory:'map_object',modelId:'car',targetType:'operator',targetId:'',hitbox:1.8,spawnPoints:[],
    grid:false,gridSize:1,selected:null,history:[],historyAt:-1,brush:false,brushKind:'crate',brushRadius:3,
    hotbar:['barrier','building','extract_beacon','loot_box','crate','lamp','pickup_health','pickup_shield','pickup_ammo']},
  testMode:false,testWeaponId:null,testTargets:[],testAdjust:false,models: {},skins:{},entitySkins:{},customEntities:{},customWeapons:[],weaponSkins:{},isAdmin:false,pickupRespawns:[],fxPickups:[],pendingModel:null,
  modelInfo:{},mechanics:{},mechanicPresets:{},vehicle:null,vehicles:new Map(),vehicleInput:{},pendingBounds:null,laser:false,gizmoDragging:false,modules:{},ping:null,calibSkin:null,calibRot:[0,0],calibMeta:null,skinAudit:{},skinAuditLoaded:false,skinThumbs:{},weaponPreviewRot:{x:0,y:Math.PI/2,z:0},weaponPreviewAlign:null
};
let fxg = null;
let save = null;
let audio = null, master = null;
let wallTex = [];

function pushError(msg){ G.errors.push(String(msg)); if(G.errors.length>40) G.errors.splice(0,G.errors.length-40); }
window.addEventListener('error', e => pushError(String(e.message || e.error)));
window.addEventListener('unhandledrejection', e => pushError(String(e.reason)));

const SHARED=(typeof window!=='undefined'&&window.Shared)?window.Shared:null;
function terrainHeight(x,z){ return SHARED?SHARED.terrainHeight(x,z):terrainHeightLocal(x,z); }
function sharedTerrain(x,y){ return terrainHeight(x,y); }
function getSurfaceHeight(x,z,currentH){ return SHARED?SHARED.getSurfaceHeight(x,z,currentH,G.modelInfo):terrainHeight(x,z); }
async function copyInviteLink(){
  const room=(els.roomName.value||'geral').trim().replace(/[^a-zA-Z0-9_-]/g,'').slice(0,20)||'geral';
  const squad=(els.squadInput.value||'').trim().replace(/[^a-zA-Z0-9_-]/g,'').slice(0,12);
  const link=G.modules&&G.modules.network
    ? G.modules.network.buildInviteLink(location.origin,APP_PREFIX,room,squad)
    : location.origin+APP_PREFIX+'/?room='+encodeURIComponent(room)+(squad?'&squad='+encodeURIComponent(squad):'');
  try{ await navigator.clipboard.writeText(link); toast('LINK COPIADO · SALA '+room.toUpperCase()+(squad?' · ESQ '+squad.toUpperCase():''),'green'); }
  catch(e){ window.prompt('Copie o link do convite:',link); }
  addFeed('sys','Convite: '+link);
  return link;
}
function getMapObjects(){ return SHARED?SHARED.getMapObjects():[]; }
let cachedLightObjects=[];
function setMapObjects(list){
  if(SHARED) SHARED.setMapObjects(list);
  cachedLightObjects=(list||[]).filter(o=>/beacon|obelisk|lamp/.test(o.modelId||'')).slice(0,64);
  if(T3.babylon) T3.babylon.rebuildMap();
  if(G.editorActive){
    renderExplorer();
    if(G.modules&&G.modules.studio&&G.modules.studio.drafts) G.modules.studio.drafts.markDirty();
  }
  syncMapPickups();
  if(T3.ready) rebuildMapMeshes();
}
const PICKUP_MODELS={pickup_health:'health',pickup_shield:'shield',pickup_ammo:'heavy'};
function syncMapPickups(){
  G.pickups=G.pickups.filter(p=>!p.mapSpawn);
  for(const o of getMapObjects()){
    const kind=PICKUP_MODELS[o.modelId]; if(!kind) continue;
    G.pickups.push({kind,x:o.x,y:o.y,h:terrainHeight(o.x,o.y)+.5,seed:o.x+o.y,mapSpawn:true,spawn:o});
  }
}
function terrainHeightLocal(x,z){
  const edge=Math.min(x,z,MW-x,MH-z);
  const mountain=Math.pow(clamp(1-edge/20,0,1),1.7)*5.5;
  const dunes=Math.sin(x*.085)*Math.cos(z*.07)*1.05+Math.sin(x*.041+z*.055)*1.25+Math.cos(z*.11-x*.028)*.55;
  const detail=Math.sin(x*.27)*Math.sin(z*.23)*.13;
  return dunes*(1-clamp(mountain/6,0,1)*.65)+mountain+detail;
}
function groundAt(e){ return terrainHeight(e.x,e.y); }
function eachLocalEntity(fn){ for(const e of G.mobs) fn(e); }
function applyGround(e,dt){
  if(e.h===undefined) e.h=groundAt(e);
  e.vh=(e.vh||0)-22*dt;
  e.h+=e.vh*dt;
  const gh=getSurfaceHeight(e.x,e.y,e.h);
  if(e.h<gh){ e.h=gh; e.vh=0; e.grounded=true; } else e.grounded=false;
}
function zoneAt(x,y){
  const dx = x - 72, dy = y - 72;
  if (dx*dx + dy*dy < 16*16) return 0;
  if (y < 48 && Math.abs(dx) < 18) return 5;
  if (x < 72 && y < 72) return 1;
  if (x >= 72 && y < 72) return 2;
  if (x < 72) return 3;
  return 4;
}
function zoneName(x,y){ return ZONES[zoneAt(x,y)].name.toUpperCase(); }
function xpNeed(lv){ return Math.round(140 * Math.pow(lv,1.32)); }
function weaponSpecClient(id){
  const custom=G.customWeapons.find(w=>w.id===id||w.weaponId===id);
  if(custom) return {fireRate:custom.fireRate,damage:custom.damage,range:custom.range,falloff:custom.falloff,
    headMult:custom.headshotMult,pellets:custom.pellets,spread:custom.spread,speed:custom.category==='sniper'?300:180};
  return (SHARED&&SHARED.WEAPON_SPECS[id])||null;
}
function syncCustomWeapons(list){
  G.customWeapons=list||[];
  for(const c of G.customWeapons){
    if(WEAPONS.some(w=>w.id===c.id)) continue;
    WEAPONS.push({id:c.id,name:c.name,type:c.category.toUpperCase(),dmg:c.damage,rpm:c.fireRate,mag:c.magSize,
      reserve:c.magSize*6,reload:c.reloadTime,spread:c.spread,pellets:c.pellets,auto:c.category!=='shotgun'&&c.category!=='sniper',
      range:c.range,falloff:c.falloff,color:'#79dcff',muzzle:[388,96],scope:c.category==='sniper'?3:1,custom:true});
    G.ammo.push({mag:c.magSize,reserve:c.magSize*6});
  }
}
function effectiveFov(){
  if(!G.ads) return G.fov;
  const scope=WEAPONS[G.wi].scope||1;
  return clamp(G.fov/(scope>1?1.7:1.38),.45,G.fov);
}
function hasMod(id){ return G.net.mods.includes(id); }
function magSize(w){ return Math.round(w.mag*(hasMod('mag')?1.3:1)); }
function damageMult(){ return CLASSES[player.classId].dmg * (1 + save.cores * .03 + (player.level - 1) * .02); }

function blankSave(){
  return {v:4,classId:'assault',playerName:'OPERADOR',playerModel:'padrao',settings:{sens:.0022,fov:1.16,volume:.26,laser:false},level:1,xp:0,kills:0,deaths:0,credits:0,cores:0,playtime:0,bossKills:{},zones:[],obelisks:[],quality:'medio',sound:true,updated:new Date().toISOString()};
}
function loadSave(){
  try{
    const raw = localStorage.getItem(SAVE_KEY);
    if(!raw) return blankSave();
    const s = JSON.parse(raw), d = blankSave();
    for(const k of Object.keys(d)) if(s[k] !== undefined) d[k] = s[k];
    d.level = clamp(Math.floor(Number(d.level)||1),1,999);
    d.xp = clamp(Number(d.xp)||0,0,1e9);
    d.cores = clamp(Number(d.cores)||0,0,1e6);
    d.credits = clamp(Number(d.credits)||0,0,1e9);
    d.kills = clamp(Number(d.kills)||0,0,1e9);
    d.deaths = clamp(Number(d.deaths)||0,0,1e9);
    d.playtime = clamp(Number(d.playtime)||0,0,1e9);
    if(!CLASSES[d.classId]) d.classId = 'assault';
    if(!['padrao','batedor','demolidor'].includes(d.playerModel)) d.playerModel = 'padrao';
    d.playerName = String(d.playerName||'OPERADOR').slice(0,16);
    if(!d.settings||typeof d.settings!=='object') d.settings={};
    d.settings.sens=clamp(Number(d.settings.sens)||.0022,.0006,.006);
    d.settings.fov=clamp(Number(d.settings.fov)||1.16,.9,1.75);
    d.settings.volume=clamp(Number(d.settings.volume)===0?0:(Number(d.settings.volume)||.26),0,1);
    if(!['alto','medio','baixo'].includes(d.quality)) d.quality = 'medio';
    if(!d.bossKills || typeof d.bossKills !== 'object') d.bossKills = {};
    if(!Array.isArray(d.zones)) d.zones = [];
    if(!Array.isArray(d.obelisks)) d.obelisks = [];
    return d;
  }catch(e){ pushError('save-load: ' + e.message); return blankSave(); }
}
function storeSave(){
  try{
    save.level = player.level; save.xp = player.xp; save.kills = player.kills; save.deaths = player.deaths;
    save.classId = player.classId; save.playerName = player.name||'OPERADOR'; save.playerModel = player.modelId||'padrao';
    save.settings={sens:G.sens,fov:G.fov,volume:G.volume,laser:!!G.laser};
    save.playtime = G.playtime; save.quality = G.quality; save.sound = G.sound;
    save.zones = [...G.zonesSeen]; save.obelisks = [...G.obelisksSeen]; save.updated = new Date().toISOString();
    localStorage.setItem(SAVE_KEY,JSON.stringify(save));
  }catch(e){ pushError('save-write: ' + e.message); }
}
function applySave(){
  player.level = save.level; player.xp = save.xp; player.kills = save.kills; player.deaths = save.deaths;
  player.classId = save.classId; player.name = save.playerName; player.modelId = save.playerModel;
  G.sens=save.settings.sens; G.fov=save.settings.fov; G.volume=save.settings.volume; G.laser=!!save.settings.laser;
  G.quality = save.quality; G.sound = save.sound !== false;
  G.zonesSeen = new Set(save.zones); G.obelisksSeen = new Set(save.obelisks);
  for(const id of G.zonesSeen) if(ZONES[id]) ZONES[id].seen = true;
  syncStats();
}
function syncStats(){
  const c = CLASSES[player.classId];
  player.maxHp = c.hp + (player.level - 1) * 8;
  player.maxArmor = c.armor + (player.level - 1) * 2;
  player.hp = clamp(player.hp,0,player.maxHp);
  player.armor = clamp(player.armor,0,player.maxArmor);
}

function audioInit(){
  if(audio) { if(audio.state === 'suspended') audio.resume().catch(()=>{}); return; }
  try{
    const C = window.AudioContext || window.webkitAudioContext;
    if(!C) return;
    audio = new C();
    if(audio.state==='suspended') audio.resume().catch(()=>{});
    master = audio.createGain(); master.gain.value = G.volume; master.connect(audio.destination);
  }catch(e){ pushError('audio: ' + e.message); }
}
function setPanner(p,x,y,z){
  if(p.positionX){ p.positionX.value=x; p.positionY.value=y; p.positionZ.value=z; }
  else p.setPosition(x,y,z);
}
function spatial(gn,pos){
  if(!audio) return gn;
  if(!pos){ gn.connect(master); return gn; }
  try{
    const p=audio.createPanner();
    p.panningModel='equalpower'; p.distanceModel='inverse'; p.refDistance=4; p.maxDistance=65; p.rolloffFactor=1.7;
    setPanner(p,pos[0],pos[2],pos[1]);
    gn.connect(p); p.connect(master);
  }catch(e){ gn.connect(master); }
  return gn;
}
function tone(freq,dur,type='sine',vol=.2,slide=1,pos){
  if(!audio || !G.sound) return;
  const o=audio.createOscillator(), gn=audio.createGain(), t=audio.currentTime;
  o.type=type; o.frequency.setValueAtTime(freq,t); o.frequency.exponentialRampToValueAtTime(Math.max(20,freq*slide),t+dur);
  gn.gain.setValueAtTime(vol,t); gn.gain.exponentialRampToValueAtTime(.001,t+dur);
  o.connect(gn); spatial(gn,pos); o.start(t); o.stop(t+dur+.02);
}
function noise(dur=.08,vol=.16,cut=1800,pos){
  if(!audio || !G.sound) return;
  const n=Math.floor(audio.sampleRate*dur), buf=audio.createBuffer(1,n,audio.sampleRate), d=buf.getChannelData(0);
  for(let i=0;i<n;i++) d[i]=(Math.random()*2-1)*(1-i/n);
  const src=audio.createBufferSource(), flt=audio.createBiquadFilter(), gn=audio.createGain(), t=audio.currentTime;
  src.buffer=buf; flt.type='lowpass'; flt.frequency.value=cut; gn.gain.value=vol;
  src.connect(flt); flt.connect(gn); spatial(gn,pos); src.start(t);
}
function soundAt(kind,wx,wy,wz){
  if(!audio||!G.sound) return;
  const pos=[wx,wy,wz];
  if(kind==='shot'){ playSample('shot.ogg',.35); noise(.07,.17,2400,pos); tone(190,.08,'square',.07,.35,pos); }
  else if(kind==='impact'){ playSample('war.ogg',.3); noise(.09,.2,1200,pos); tone(420,.07,'triangle',.09,.5,pos); }
  else if(kind==='step'){ playSample('step.ogg',.22); noise(.045,.055,420,pos); }
  else if(kind==='ambient'){ noise(.6,.03,340,pos); }
  else if(kind==='roar'){ tone(70,.7,'sawtooth',.22,.5,pos); noise(.4,.12,350,pos); }
  else if(kind==='pickup'){ tone(760,.09,'triangle',.1,1.4,pos); }
}
function updateAudioListener(){
  if(!audio) return;
  const l=audio.listener, x=player.x, y=(player.h||0)+1.55, z=player.y;
  const cp=Math.cos(player.pitch), f=[Math.cos(player.dir)*cp,Math.sin(player.pitch),Math.sin(player.dir)*cp];
  try{
    if(l.positionX){ l.positionX.value=x; l.positionY.value=y; l.positionZ.value=z; l.forwardX.value=f[0]; l.forwardY.value=f[1]; l.forwardZ.value=f[2]; l.upX.value=0; l.upY.value=1; l.upZ.value=0; }
    else { l.setPosition(x,y,z); l.setOrientation(f[0],f[1],f[2],0,1,0); }
  }catch(e){}
}
// Assets reais da wiki r/rpg_brasil (licenças em assets/CREDITS.md).
const ASSET_ICONS = {
  crosshair:'crosshair.svg', rifle:'rifle.svg', helmet:'helmet.svg', grenade:'grenade.svg',
  chest:'chest.svg', save:'save.svg', person:'person.svg', compass:'compass.svg', cog:'cog.svg',
  run:'run.svg', walk:'walk.svg', fire:'fire.svg', drop:'drop.svg', shield:'shield.svg',
  medkit:'medkit.svg'
};
const audioSamples = new Map();
let musicEl = null;
function playSample(name, vol=.5){
  if(!G.sound||!name) return null;
  try{
    let base=audioSamples.get(name);
    if(!base){ base=new Audio(assetUrl('assets/audio/'+name)); base.preload='auto'; audioSamples.set(name,base); }
    const el=base.cloneNode(); el.volume=clamp(vol,0,1);
    el.play().catch(()=>{}); return el;
  }catch(e){ return null; }
}
function startMusic(){
  if(musicEl||!G.sound) return;
  try{
    musicEl=new Audio(assetUrl('assets/audio/ambience.ogg'));
    musicEl.loop=true; musicEl.volume=clamp(G.volume*.3,0,1);
    musicEl.play().catch(()=>{});
  }catch(e){}
}
function applyAssetIcons(){
  const pairs=[
    ['#modeMap','compass'],['#modeWorkshop','cog'],['#playHereBtn','run'],
    ['#toolSelect','crosshair'],['[data-tool="translate"]','walk'],['[data-tool="rotate"]','cog'],
    ['[data-tool="scale"]','crosshair'],['[data-tool="eyedropper"]','drop'],['[data-tool="line"]','run'],
    ['[data-tool="brush"]','fire'],['#showHitboxes','shield'],['#editorPublishTop','save'],
    ['#netStatus','compass'],['#safeZoneBadge','shield'],['#freecamHud','crosshair'],
    ['#matchHud','compass'],['#squadText','person'],['#backpackText','chest'],['#stashText','chest']
  ];
  for(const [sel,icon] of pairs){
    const el=document.querySelector(sel); if(!el||el.dataset.iconApplied) continue;
    const s=document.createElement('span'); s.className='asset-icon';
    s.style.backgroundImage='url("'+(assetUrl('assets/icons/'+ASSET_ICONS[icon]))+'")';
    el.insertBefore(s,el.firstChild); el.dataset.iconApplied='1';
  }
}
const sfx = {
  shoot(k){
    playSample('shot.ogg',k==='shot'?.85:k==='sniper'?.7:.5);
    if(k==='suppressed'){ noise(.05,.08,900); tone(120,.05,'sine',.03,.5); return; }
    const heavy=k==='shot', sniper=k==='sniper', smg=k==='smg';
    noise(heavy?.2:sniper?.18:.06,heavy?.3:sniper?.24:.16,heavy?750:sniper?1400:2600);
    tone(heavy?85:sniper?95:smg?230:180,heavy?.16:sniper?.2:.08,'square',heavy?.12:.08,heavy?.28:.4);
  },
  dry(){ tone(900,.03,'square',.05,.2); },
  hit(){ tone(880,.045,'square',.07,.7); },
  crit(){ tone(1320,.09,'square',.10,.55); },
  hurt(){ playSample('hurt.ogg',.65); noise(.14,.2,600); tone(90,.18,'sawtooth',.12,.5); },
  kill(){ tone(420,.16,'triangle',.12,.45); },
  pickup(){ tone(660,.09,'triangle',.12,1.5); setTimeout(()=>tone(990,.1,'triangle',.1,1.2),70); },
  reload(){ playSample('reload.ogg',.6); tone(300,.05,'square',.08,.6); },
  level(){ [523,659,784,1046].forEach((f,i)=>setTimeout(()=>tone(f,.14,'triangle',.12,1),i*90)); },
  roar(){ tone(70,.7,'sawtooth',.18,.55); noise(.5,.12,400); },
  click(){ playSample('click.ogg',.45); tone(520,.04,'square',.06,.8); },
  death(){ tone(220,.7,'sawtooth',.16,.25); }
};

function canvasOf(w,h,fn){ const c=document.createElement('canvas'); c.width=w; c.height=h; fn(c.getContext('2d'),w,h); return c; }
function poly(ctx,pts,fill,stroke='#0b1116',lw=3){
  ctx.beginPath(); ctx.moveTo(pts[0][0],pts[0][1]);
  for(let i=1;i<pts.length;i++) ctx.lineTo(pts[i][0],pts[i][1]);
  ctx.closePath();
  if(fill){ ctx.fillStyle=fill; ctx.fill(); }
  if(stroke){ ctx.strokeStyle=stroke; ctx.lineWidth=lw; ctx.lineJoin='round'; ctx.stroke(); }
}
function ell(ctx,x,y,rx,ry,fill,stroke=null,lw=3){
  ctx.beginPath(); ctx.ellipse(x,y,rx,ry,0,0,TAU);
  if(fill){ ctx.fillStyle=fill; ctx.fill(); }
  if(stroke){ ctx.strokeStyle=stroke; ctx.lineWidth=lw; ctx.stroke(); }
}
function glow(ctx,x,y,r,color,a=.5){
  const q=ctx.createRadialGradient(x,y,0,x,y,r);
  q.addColorStop(0,color); q.addColorStop(1,'rgba(0,0,0,0)');
  ctx.save(); ctx.globalAlpha=a; ctx.fillStyle=q; ctx.beginPath(); ctx.arc(x,y,r,0,TAU); ctx.fill(); ctx.restore();
}
function line(ctx,x1,y1,x2,y2,color='#0b1116',lw=3){
  ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.strokeStyle=color; ctx.lineWidth=lw; ctx.lineCap='round'; ctx.stroke();
}

function paintWall(ctx,idx){
  const m = MATERIALS[idx], r = seeded(900+idx);
  ctx.fillStyle = m.color; ctx.fillRect(0,0,64,64);
  if(idx===0){
    for(let y=0;y<64;y+=11){ ctx.fillStyle = r()>.5 ? '#b3945d' : '#8d7043'; ctx.fillRect(0,y,64,9); line(ctx,0,y+9,64,y+9,'#6a5433',1); }
    for(let i=0;i<6;i++) line(ctx,r()*64,r()*64,r()*64,r()*64,'#5a452e',1);
  } else if(idx===1){
    ctx.fillStyle='#57634f'; ctx.fillRect(0,0,64,64);
    for(let y=0;y<64;y+=16){ line(ctx,0,y,64,y,'#222a22',2); for(let x=(y%32?0:16);x<64;x+=32) line(ctx,x,y,x,y+16,'#222a22',2); }
    for(let i=0;i<14;i++) ell(ctx,r()*64,r()*64,2+r()*3,1+r()*2,'#7c8f6d',null);
  } else if(idx===2){
    ctx.fillStyle='#5d8194'; ctx.fillRect(0,0,64,64);
    for(let i=0;i<5;i++) poly(ctx,[[r()*64,r()*64],[r()*64,r()*64],[r()*64,r()*64]], r()>.5?'#7fa7b9':'#456676',null,0);
    for(let i=0;i<4;i++) line(ctx,r()*64,r()*64,r()*64,r()*64,'#d7f3ff',2);
  } else if(idx===3){
    ctx.fillStyle='#46535c'; ctx.fillRect(0,0,64,64);
    for(let y=0;y<64;y+=21){ line(ctx,0,y,64,y,'#141c21',3); for(let x=0;x<64;x+=21){ ctx.strokeStyle='#141c21'; ctx.lineWidth=2; ctx.strokeRect(x+2,y+2,17,17); ell(ctx,x+6,y+6,1.5,1.5,'#a8b8bf',null); ell(ctx,x+15,y+15,1.5,1.5,'#a8b8bf',null); } }
  } else if(idx===4){
    ctx.fillStyle='#3a2926'; ctx.fillRect(0,0,64,64);
    for(let i=0;i<7;i++) line(ctx,r()*64,r()*64,r()*64,r()*64,'#1c1413',3);
    glow(ctx,32,32,34,'#ff5a1f',.42);
    for(let i=0;i<4;i++) line(ctx,r()*64,r()*64,r()*64,r()*64,'#ff9a3d',2);
  } else {
    ctx.fillStyle='#2c2639'; ctx.fillRect(0,0,64,64);
    for(let i=0;i<6;i++) line(ctx,r()*64,r()*64,r()*64,r()*64,'#151221',3);
    for(let i=0;i<4;i++) line(ctx,r()*64,r()*64,r()*64,r()*64,'#e7c96b',2);
  }
  ctx.strokeStyle='rgba(0,0,0,.55)'; ctx.lineWidth=2; ctx.strokeRect(0,0,64,64);
}
function buildWallTextures(){
  const base = MATERIALS.map((m,i)=>canvasOf(64,64,ctx=>paintWall(ctx,i)));
  wallTex = base.map(c=>Array.from({length:8},(_,s)=>canvasOf(64,64,ctx=>{
    ctx.drawImage(c,0,0);
    if(s<7){ ctx.fillStyle='rgba(0,0,0,' + ((7-s)*.105).toFixed(3) + ')'; ctx.fillRect(0,0,64,64); }
  })));
}

function mobSprite(kind){
  return canvasOf(96,132,(c,w,h)=>{
    const k='#0b1116';
    ell(c,48,124,29,6,'rgba(0,0,0,.34)',null);
    if(kind==='scav'){
      poly(c,[[31,80],[45,80],[42,122],[28,122]],'#4d4437',k,3);
      poly(c,[[52,80],[67,80],[70,122],[55,122]],'#3d362d',k,3);
      poly(c,[[26,42],[70,42],[76,92],[48,104],[20,90]],'#8d6b43',k,4);
      poly(c,[[30,44],[66,44],[62,66],[34,66]],'#a88454',null,0);
      poly(c,[[32,18],[64,18],[72,46],[48,56],[24,46]],'#6e5538',k,4);
      ell(c,39,38,4,3,'#ff5a4e',null); ell(c,57,38,4,3,'#ff5a4e',null);
      poly(c,[[66,62],[92,58],[94,70],[66,76]],'#39434a',k,3);
      line(c,74,55,74,84,'#1a2024',5);
    } else if(kind==='wraith'){
      glow(c,48,70,46,'#6b4bb0',.5);
      poly(c,[[48,12],[76,38],[84,92],[66,118],[56,100],[48,124],[40,100],[30,118],[12,92],[20,38]],'#3c3455',k,4);
      poly(c,[[32,32],[64,32],[70,62],[48,74],[26,62]],'#544978',null,0);
      ell(c,38,46,5,6,'#79dcff',null); ell(c,58,46,5,6,'#79dcff',null);
      line(c,30,62,66,62,'#b58cff',2);
    } else if(kind==='slag'){
      glow(c,48,84,44,'#ff571f',.5);
      poly(c,[[24,76],[44,76],[38,124],[18,124]],'#332421',k,4);
      poly(c,[[54,76],[75,76],[80,124],[58,124]],'#2a1e1c',k,4);
      poly(c,[[20,42],[76,42],[84,92],[48,106],[12,92]],'#4b342d',k,5);
      poly(c,[[30,52],[44,46],[52,90],[34,86]],'#ff7a2f',null,0);
      poly(c,[[62,50],[72,58],[66,88],[56,84]],'#ff9a3d',null,0);
      poly(c,[[30,16],[44,6],[50,30],[32,38]],'#392824',k,3);
      poly(c,[[50,30],[66,6],[70,22],[60,40]],'#392824',k,3);
      ell(c,39,44,5,4,'#ffe08a',null); ell(c,60,44,5,4,'#ffe08a',null);
    } else if(kind==='golem'){
      poly(c,[[22,84],[46,84],[42,124],[18,124]],'#597889',k,4);
      poly(c,[[52,84],[76,84],[80,124],[54,124]],'#456474',k,4);
      poly(c,[[18,40],[78,40],[86,92],[48,108],[10,92]],'#6f95a7',k,5);
      poly(c,[[36,54],[60,54],[64,82],[48,92],[32,82]],'#a9e0f5',null,0);
      glow(c,48,70,26,'#79dcff',.7);
      poly(c,[[26,14],[44,8],[48,36],[28,42]],'#b7e4f5',k,3);
      poly(c,[[54,10],[72,20],[66,42],[50,36]],'#8fc6db',k,3);
      ell(c,38,46,4,4,'#0b1116',null); ell(c,58,46,4,4,'#0b1116',null);
    } else {
      poly(c,[[32,82],[46,82],[42,122],[28,122]],'#3c3546',k,3);
      poly(c,[[52,82],[66,82],[70,122],[56,122]],'#332d3d',k,3);
      poly(c,[[26,42],[70,42],[80,94],[48,108],[16,94]],'#4a4059',k,4);
      poly(c,[[34,16],[62,16],[68,44],[48,54],[28,44]],'#b9a25f',k,4);
      ell(c,39,36,4,3,'#ff5a4e',null); ell(c,57,36,4,3,'#ff5a4e',null);
      line(c,78,30,78,102,'#c7a55b',5);
      glow(c,78,28,16,'#ffd23f',.7);
    }
  });
}
function bossSprite(kind){
  return canvasOf(256,272,(c,w,h)=>{
    const k='#0b1116';
    ell(c,128,258,92,9,'rgba(0,0,0,.35)',null);
    if(kind==='bossColosso'){
      poly(c,[[78,150],[108,150],[104,246],[70,246]],'#4a4f56',k,6);
      poly(c,[[150,150],[180,150],[188,246],[154,246]],'#3c4148',k,6);
      poly(c,[[66,64],[190,64],[206,158],[128,190],[50,158]],'#5f656d',k,7);
      poly(c,[[102,90],[154,90],[162,142],[128,162],[94,142]],'#a94a20',k,5);
      glow(c,128,126,40,'#ff9a3d',.65);
      poly(c,[[12,110],[58,94],[72,156],[32,182],[8,152]],'#737981',k,6);
      poly(c,[[244,110],[198,94],[184,156],[224,182],[248,152]],'#6a7078',k,6);
      poly(c,[[106,20],[150,20],[164,68],[92,68]],'#787e86',k,6);
      ell(c,111,45,6,5,'#ffcf5a',null); ell(c,145,45,6,5,'#ffcf5a',null);
      poly(c,[[92,66],[164,66],[158,80],[98,80]],'#ffd23f',k,3);
      poly(c,[[66,64],[190,64],[180,76],[76,76]],'#ffd23f',k,3);
    } else if(kind==='bossNox'){
      glow(c,128,140,116,'#6a3bb0',.45);
      poly(c,[[128,34],[196,92],[212,212],[172,244],[128,214],[84,244],[44,212],[60,92]],'#3b3054',k,6);
      poly(c,[[80,96],[176,96],[188,180],[128,206],[68,180]],'#594873',null,0);
      poly(c,[[94,60],[162,60],[168,104],[128,124],[88,104]],'#6b5689',k,5);
      ell(c,108,88,7,6,'#d8aaff',null); ell(c,148,88,7,6,'#d8aaff',null);
      poly(c,[[88,54],[96,14],[112,42],[128,8],[144,42],[160,14],[168,54]],'#e7c96b',k,4);
      line(c,214,36,214,232,'#8d6a4a',7);
      glow(c,214,34,26,'#b58cff',.85);
      ell(c,214,34,11,11,'#d8aaff',k,3);
      poly(c,[[56,120],[34,154],[48,166],[76,140]],'#6b5689',k,4);
      poly(c,[[200,120],[222,154],[208,166],[180,140]],'#6b5689',k,4);
    } else if(kind==='bossIgnio'){
      glow(c,128,148,118,'#ff4a13',.5);
      poly(c,[[28,116],[52,116],[44,238],[20,238]],'#3a2521',k,5);
      poly(c,[[86,116],[110,116],[106,238],[78,238]],'#33211e',k,5);
      poly(c,[[150,116],[174,116],[178,238],[150,238]],'#33211e',k,5);
      poly(c,[[206,116],[230,116],[238,238],[214,238]],'#2c1d1a',k,5);
      ell(c,128,132,100,62,'#4b3029',k,7);
      poly(c,[[52,112],[92,72],[164,72],[204,112],[168,154],[88,154]],'#5c3a2d',k,5);
      glow(c,128,128,50,'#ff7a1f',.8);
      poly(c,[[96,96],[128,84],[160,96],[150,136],[128,150],[106,136]],'#ff6a24',null,0);
      poly(c,[[72,78],[48,28],[84,60]],'#2d1e1b',k,5);
      poly(c,[[184,78],[208,28],[172,60]],'#2d1e1b',k,5);
      ell(c,102,122,8,6,'#ffe08a',null); ell(c,154,122,8,6,'#ffe08a',null);
      for(let i=0;i<6;i++) line(c,60+i*28,160+i%2*8,72+i*26,182+i%2*6,'#ff9a3d',3);
    } else if(kind==='bossGlacial'){
      poly(c,[[86,150],[116,150],[108,246],[76,246]],'#4d7184',k,5);
      poly(c,[[142,150],[172,150],[180,246],[148,246]],'#3f6376',k,5);
      poly(c,[[66,58],[190,58],[210,160],[128,194],[46,160]],'#79a7ba',k,7);
      poly(c,[[102,82],[154,82],[162,140],[128,164],[94,140]],'#bfeeff',null,0);
      glow(c,128,122,42,'#79dcff',.8);
      poly(c,[[46,58],[80,20],[104,66]],'#a9dcf0',k,5);
      poly(c,[[210,58],[176,20],[152,66]],'#8fc6db',k,5);
      poly(c,[[104,18],[152,18],[160,62],[96,62]],'#cbeefa',k,5);
      ell(c,114,44,6,5,'#0b5774',null); ell(c,142,44,6,5,'#0b5774',null);
      line(c,222,20,206,236,'#d7f3ff',8);
      poly(c,[[222,20],[246,4],[238,38]],'#b6e8fb',k,4);
    } else {
      glow(c,128,140,120,'#e7c96b',.28);
      poly(c,[[72,152],[114,152],[106,250],[62,250]],'#3a3549',k,7);
      poly(c,[[142,152],[184,152],[194,250],[150,250]],'#302c3e',k,7);
      poly(c,[[56,56],[200,56],[222,164],[128,198],[34,164]],'#413b52',k,8);
      poly(c,[[96,84],[160,84],[170,146],[128,170],[86,146]],'#242031',k,5);
      glow(c,128,124,44,'#79dcff',.8);
      poly(c,[[108,106],[148,106],[152,142],[128,158],[104,142]],'#79dcff',null,0);
      poly(c,[[16,92],[60,66],[78,142],[30,174],[4,142]],'#514a64',k,7);
      poly(c,[[240,92],[196,66],[178,142],[226,174],[252,142]],'#48425c',k,7);
      poly(c,[[100,14],[156,14],[168,62],[88,62]],'#575068',k,6);
      poly(c,[[90,54],[104,4],[120,38],[128,2],[136,38],[152,4],[166,54]],'#e7c96b',k,4);
      ell(c,112,40,7,5,'#ff5a4e',null); ell(c,144,40,7,5,'#ff5a4e',null);
      poly(c,[[56,56],[200,56],[190,70],[66,70]],'#e7c96b',k,3);
    }
  });
}
function botSprite(color){
  return canvasOf(88,136,(c)=>{
    const k='#0b1116';
    ell(c,44,128,26,6,'rgba(0,0,0,.34)',null);
    poly(c,[[28,80],[42,80],[38,126],[24,126]],'#39424b',k,3);
    poly(c,[[48,80],[62,80],[66,126],[52,126]],'#303841',k,3);
    poly(c,[[24,40],[64,40],[72,94],[44,106],[16,94]],color,k,4);
    poly(c,[[30,46],[58,46],[62,70],[26,70]],'#39434b',null,0);
    poly(c,[[30,14],[58,14],[66,42],[44,52],[22,42]],'#4a545d',k,4);
    ell(c,35,34,5,4,'#79dcff',null); ell(c,53,34,5,4,'#79dcff',null);
    poly(c,[[62,62],[86,58],[88,70],[62,76]],'#2d353d',k,3);
    line(c,66,56,66,84,'#151b21',5);
  });
}
function propSprite(kind){
  return canvasOf(72,96,(c)=>{
    const k='#0b1116';
    ell(c,36,90,24,5,'rgba(0,0,0,.3)',null);
    if(kind==='rock') poly(c,[[8,84],[18,48],[42,36],[64,56],[62,84]],'#7b7a70',k,3);
    else if(kind==='deadtree'){ line(c,36,88,32,30,'#4b4034',8); line(c,33,50,8,24,'#4b4034',5); line(c,34,40,62,16,'#4b4034',5); line(c,12,26,4,10,'#4b4034',3); }
    else if(kind==='shrub'){ for(let i=0;i<7;i++) line(c,36+i*2-6,88,20+i*5,62-(i%3)*8,i%2?'#5e7654':'#476043',3); }
    else if(kind==='crystal'){ glow(c,36,60,34,'#79dcff',.45); poly(c,[[36,10],[52,62],[36,88],[20,62]],'#8fd6ef',k,3); poly(c,[[36,10],[36,88],[20,62]],'#c4f0ff',null,0); }
    else if(kind==='vent'){ glow(c,36,72,32,'#ff5a1f',.6); poly(c,[[10,88],[22,62],[50,62],[62,88]],'#382825',k,3); ell(c,36,66,12,5,'#ff8a3d',null); }
    else if(kind==='crate'){ ctxFillRect(c,16,46,40,40,'#8a7147',k); line(c,16,46,56,86,'#c4a46d',2); line(c,56,46,16,86,'#c4a46d',2); }
    else if(kind==='barrel'){ ell(c,36,52,18,7,'#a85a3b',k,3); ctxFillRect(c,18,52,36,34,'#8a4a32',k); ell(c,36,86,18,6,'#7a3e2b',k,3); }
    else if(kind==='pillar'){ ctxFillRect(c,22,18,28,68,'#7b8274',k,3); ctxFillRect(c,14,12,44,10,'#949b8c',k,3); line(c,28,32,28,78,'#52594d',2); }
    else if(kind==='banner'){ line(c,36,8,36,88,'#5a5140',5); poly(c,[[38,12],[66,20],[60,62],[38,56]],'#a23b2f',k,3); }
    else if(kind==='ice'){ glow(c,36,60,30,'#79dcff',.4); poly(c,[[36,6],[58,88],[14,88]],'#a8dff2',k,3); }
    else if(kind==='obelisk'){
      glow(c,36,54,44,'#ffd23f',.5);
      poly(c,[[36,4],[52,30],[50,90],[22,90],[20,30]],'#5b6470',k,4);
      poly(c,[[36,4],[52,30],[36,42],[20,30]],'#89929b',null,0);
      ell(c,36,52,7,11,'#ffd23f',k,2);
      line(c,36,66,36,82,'#ffd23f',3);
    }
  });
}
function ctxFillRect(c,x,y,w,h,fill,stroke){ c.fillStyle=fill; c.fillRect(x,y,w,h); if(stroke){ c.strokeStyle=stroke; c.lineWidth=3; c.strokeRect(x,y,w,h); } }
function pickupSprite(kind){
  return canvasOf(56,56,(c)=>{
    const k='#0b1116';
    if(kind==='health'){ glow(c,28,28,26,'#ff5a4e',.5); ctxFillRect(c,10,14,36,30,'#f0eadb',k); c.fillStyle='#c4302b'; c.fillRect(24,19,8,20); c.fillRect(17,26,22,8); }
    else if(kind==='ammo'){ glow(c,28,28,26,'#ffd23f',.4); ctxFillRect(c,8,20,40,26,'#5c6b4a',k); for(let i=0;i<4;i++){ ctxFillRect(c,12+i*9,12,6,12,'#ffd23f',k); } }
    else if(kind==='shield'){ glow(c,28,28,26,'#79dcff',.6); poly(c,[[28,4],[48,12],[46,34],[28,52],[10,34],[8,12]],'#79dcff',k,3); poly(c,[[28,10],[40,16],[28,42],[16,16]],'#b9efff',null,0); }
    else if(kind==='heavy'){ glow(c,28,28,26,'#ff8a3d',.5); ctxFillRect(c,8,18,40,24,'#5c6b4a',k); for(let i=0;i<3;i++){ ctxFillRect(c,12+i*11,10,7,12,'#ff8a3d',k); } }
    else { glow(c,28,28,28,'#b58cff',.8); poly(c,[[28,4],[46,28],[28,52],[10,28]],'#c9a6ff',k,3); poly(c,[[28,4],[46,28],[28,28]],'#f0e2ff',null,0); }
  });
}
function orbSprite(color){
  return canvasOf(48,48,(c)=>{ glow(c,24,24,24,color,.95); ell(c,24,24,9,9,'#fff8e9',null); });
}
function weaponSprite(kind){
  return canvasOf(420,260,(c)=>{
    const k='#0b1116';
    const body = kind==='shot' ? '#6f5238' : kind==='smg' ? '#3c4b55' : '#49565e';
    const trim = kind==='shot' ? '#ff8a3d' : kind==='smg' ? '#79dcff' : '#ffd23f';
    poly(c,[[24,196],[92,150],[190,146],[206,182],[110,222],[34,224]],'#2d3138',k,5);
    poly(c,[[78,132],[286,104],[336,124],[330,166],[96,192]],body,k,6);
    poly(c,[[280,100],[406,88],[412,106],[290,126]],'#39434b',k,5);
    poly(c,[[110,128],[176,120],[180,150],[112,158]],trim,k,3);
    poly(c,[[196,168],[258,160],[264,188],[202,196]],'#22282e',k,4);
    poly(c,[[146,154],[176,150],[182,214],[142,218]],'#252b31',k,4);
    ctxFillRect(c,84,180,26,44,'#1c2126',k);
    line(c,352,90,352,124,'#151a1e',5);
    poly(c,[[254,100],[278,96],[282,112],[256,118]],'#6b7780',k,3);
    poly(c,[[54,176],[104,166],[118,202],[62,214]],'#8d6b43',k,4);
    poly(c,[[134,188],[180,180],[192,224],[142,228]],'#a07d50',k,4);
    ell(c,84,192,14,13,'#b08c5c',k,3);
  });
}

const SPR = {
  mobs:{}, bosses:{}, props:{}, pickups:{}, bots:{}, weapons:[], orbs:{}
};
function buildAssets(){
  buildWallTextures();
  for(const k of Object.keys(MOB_DEFS)) SPR.mobs[k]=mobSprite(k);
  for(const d of BOSS_DEFS) SPR.bosses[d.id]=bossSprite(d.sprite);
  for(const k of ['rock','deadtree','shrub','crystal','vent','crate','barrel','pillar','banner','ice','obelisk']) SPR.props[k]=propSprite(k);
  for(const k of ['health','ammo','core','shield','heavy']) SPR.pickups[k]=pickupSprite(k);
  for(const b of BOTS) if(!SPR.bots[b.color]) SPR.bots[b.color]=botSprite(b.color);
  SPR.weapons = WEAPONS.map(w=>weaponSprite(w.id));
  for(const d of BOSS_DEFS) SPR.orbs[d.color]=orbSprite(d.color);
  for(const k of Object.keys(MOB_DEFS)) SPR.orbs[MOB_DEFS[k].color]=orbSprite(MOB_DEFS[k].color);
  SPR.orbs['#ff5a4e']=orbSprite('#ff5a4e');
}

const arenas = BOSS_DEFS.map(b=>{
  const dx = 72 - b.cx, dy = 72 - b.cy;
  const side = Math.abs(dx) > Math.abs(dy) ? (dx>0?'e':'w') : (dy>0?'s':'n');
  let gx=b.cx, gy=b.cy;
  if(side==='e') gx=b.cx+b.half+1;
  if(side==='w') gx=b.cx-b.half-1;
  if(side==='s') gy=b.cy+b.half+1;
  if(side==='n') gy=b.cy-b.half-1;
  const ox=gx+(side==='e'?4:side==='w'?-4:0), oy=gy+(side==='s'?4:side==='n'?-4:0);
  return {def:b,x0:b.cx-b.half,x1:b.cx+b.half,y0:b.cy-b.half,y1:b.cy+b.half,gx,gy,ox,oy,side};
});
const roads = [];
function setTile(x,y,v){ if(x>=0&&y>=0&&x<MW&&y<MH) map[y*MW+x]=v; }
function tile(x,y){ if(x<0||y<0||x>=MW||y>=MH) return 1; return map[y*MW+x]; }
function solidTile(tx,ty){ return tile(tx,ty)!==0; }
function clearDisc(x,y,r){ for(let ty=Math.floor(y-r);ty<=Math.ceil(y+r);ty++) for(let tx=Math.floor(x-r);tx<=Math.ceil(x+r);tx++) if((tx-x)**2+(ty-y)**2<=r*r) setTile(tx,ty,0); }
function blocked(x,y,r){
  for(const a of [-1,1]) for(const b of [-1,1]) if(solidTile(Math.floor(x+a*r),Math.floor(y+b*r))) return true;
  if(SHARED&&SHARED.isSolidAt&&SHARED.isSolidAt(x,y,player.h||0,G.modelInfo)) return true;
  return false;
}
function moveEntity(e,dx,dy){ if(!blocked(e.x+dx,e.y, e.radius||.3)) e.x+=dx; if(!blocked(e.x,e.y+dy,e.radius||.3)) e.y+=dy; }
function walkable(x,y,r=1){ return !blocked(x,y,r); }
function lineClear(x1,y1,x2,y2){
  const d=len(x2-x1,y2-y1), n=Math.ceil(d*.6);
  for(let i=1;i<n;i++){ const t=i/n; if(solidTile(Math.floor(lerp(x1,x2,t)),Math.floor(lerp(y1,y2,t)))) return false; }
  return true;
}
function roadBetween(x1,y1,x2,y2){
  const d=len(x2-x1,y2-y1), n=Math.ceil(d*2);
  for(let i=0;i<=n;i++){ const t=i/n, x=lerp(x1,x2,t), y=lerp(y1,y2,t); clearDisc(x,y,2.6); if(i%6===0) roads.push([x,y]); }
}
function generateWorld(){
  map.fill(0);
  for(let x=0;x<MW;x++) for(let y=0;y<MH;y++) if(x<3||y<3||x>=MW-3||y>=MH-3) setTile(x,y,1);
  for(const a of arenas){
    const d=a.def, mat=ZONES[d.zone].mat;
    for(let x=a.x0-2;x<=a.x1+2;x++) for(let y=a.y0-2;y<=a.y1+2;y++){
      const od=Math.max(Math.abs(x-d.cx),Math.abs(y-d.cy));
      if(od>=d.half && od<=d.half+1){
        let gate=false;
        if(a.side==='e' && x>=d.cx+d.half && Math.abs(y-d.cy)<=2) gate=true;
        if(a.side==='w' && x<=d.cx-d.half && Math.abs(y-d.cy)<=2) gate=true;
        if(a.side==='s' && y>=d.cy+d.half && Math.abs(x-d.cx)<=2) gate=true;
        if(a.side==='n' && y<=d.cy-d.half && Math.abs(x-d.cx)<=2) gate=true;
        if(!gate) setTile(x,y,mat);
      } else if(od<d.half) setTile(x,y,0);
    }
    for(const sx of [-1,1]) for(const sy of [-1,1]) setTile(d.cx+sx*(d.half-3),d.cy+sy*(d.half-3),mat);
  }
  for(let i=0;i<150;i++){
    const x=8+wr()*(MW-16), y=8+wr()*(MH-16), z=zoneAt(x,y);
    if(z===0 || Math.hypot(x-72,y-72)<20) continue;
    let near=false;
    for(const a of arenas) if(Math.abs(x-a.def.cx)<a.def.half+4 && Math.abs(y-a.def.cy)<a.def.half+4) near=true;
    if(near) continue;
    const mat=ZONES[z].mat, n=1+((wr()*4)|0);
    for(let k=0;k<n;k++){ const px=Math.floor(x+(wr()-.5)*6), py=Math.floor(y+(wr()-.5)*6); setTile(px,py,mat); }
  }
  for(const a of arenas) roadBetween(72,72,a.gx,a.gy);
  roadBetween(72,72,72,34);
  clearDisc(72,72,15);
  for(let i=0;i<8;i++){
    const a=i/8*TAU, x=Math.round(72+Math.cos(a)*9), y=Math.round(72+Math.sin(a)*9);
    if(i%2===0) setTile(x,y,4);
  }
  clearDisc(72.5,79.5,3);
}

function buildMapBases(){
  G.mapTiles=canvasOf(MW*4,MH*4,(c)=>{
    for(let y=0;y<MH;y++) for(let x=0;x<MW;x++){
      const t=tile(x,y);
      c.fillStyle = t ? MATERIALS[t-1].map : ZONES[zoneAt(x+.5,y+.5)].floor;
      c.fillRect(x*4,y*4,4,4);
    }
  });
  G.mapBase=canvasOf(MW*4,MH*4,(c)=>{
    c.drawImage(G.mapTiles,0,0);
    c.strokeStyle='rgba(0,0,0,.25)'; c.lineWidth=1;
    for(const r of roads){ c.fillStyle='rgba(255,248,233,.22)'; c.fillRect(r[0]*4-1,r[1]*4-1,3,3); }
    for(const a of arenas){
      c.strokeStyle=ZONES[a.def.zone].accent; c.lineWidth=3;
      c.strokeRect(a.x0*4,a.y0*4,(a.x1-a.x0+1)*4,(a.y1-a.y0+1)*4);
      c.font='bold 15px Bangers, Impact, sans-serif'; c.fillStyle='#fff8e9'; c.strokeStyle='#0b1116'; c.lineWidth=3;
      const nm=a.def.name.split(' ')[0];
      c.strokeText(nm,a.x0*4+4,a.y0*4+18); c.fillText(nm,a.x0*4+4,a.y0*4+18);
    }
    c.font='bold 22px Bangers, Impact, sans-serif'; c.textAlign='center';
    for(const z of ZONES){ c.strokeStyle='#0b1116'; c.lineWidth=4; c.fillStyle='rgba(255,248,233,.9)'; c.strokeText(z.short,z.x*4,z.y*4+70); c.fillText(z.short,z.x*4,z.y*4+70); }
    c.textAlign='left';
  });
}

function createBosses(){
  // Modo PvP com mobs: nenhum chefe é instanciado no cliente.
  G.bosses = [];
}
function createProps(){
  G.props=[];
  const kinds={
    0:['crate','barrel','banner','rock'],
    1:['rock','deadtree','shrub','pillar'],
    2:['pillar','rock','shrub','banner'],
    3:['vent','rock','crystal'],
    4:['ice','crystal','rock'],
    5:['pillar','crystal','rock']
  };
  for(let i=0;i<460;i++){
    const x=3+wr()*(MW-6), y=3+wr()*(MH-6), z=zoneAt(x,y);
    if(solidTile(Math.floor(x),Math.floor(y))) continue;
    if(len(x-72,y-72)<5) continue;
    G.props.push({x,y,kind:pick(kinds[z]),scale:.45+wr()*.75,seed:wr()*TAU});
  }
  G.obelisks=[{id:0,x:68,y:72,name:'Obelisco do Posto'}];
  for(const a of arenas) G.obelisks.push({id:a.def.zone,x:a.ox,y:a.oy,name:'Obelisco de ' + ZONES[a.def.zone].name});
  for(const o of G.obelisks) G.props.push({x:o.x,y:o.y,kind:'obelisk',scale:1.5,seed:0});
}
function mobTypeFor(z){
  if(z===1) return 'scav'; if(z===2) return 'wraith'; if(z===3) return 'slag'; if(z===4) return 'golem'; return 'herald';
}
function spawnMob(anchor){
  const d=MOB_DEFS[anchor.type];
  return {x:anchor.x,y:anchor.y,homeX:anchor.x,homeY:anchor.y,type:anchor.type,def:d,hp:d.hp,maxHp:d.hp,alive:true,
    radius:d.radius,hitR:d.radius+.1,scale:d.scale,sprite:SPR.mobs[anchor.type],cd:rnd(1,.2),state:'idle',aggro:0,bob:rnd(TAU),anchor};
}
function createMobs(){
  G.anchors=[]; G.mobs=[];
  for(const z of [1,2,3,4,5]){
    const count = z===5 ? 6 : 9;
    for(let i=0;i<count;i++){
      let x,y,tries=0;
      do{ x=10+wr()*(MW-20); y=10+wr()*(MH-20); tries++; }
      while(tries<80 && (zoneAt(x,y)!==z || solidTile(Math.floor(x),Math.floor(y)) || len(x-72,y-72)<20 || arenas.some(a=>Math.abs(x-a.def.cx)<a.def.half+3 && Math.abs(y-a.def.cy)<a.def.half+3)));
      if(tries>=80) continue;
      const a={x,y,type:mobTypeFor(z),respawn:0,mob:null};
      G.anchors.push(a); a.mob=spawnMob(a); G.mobs.push(a.mob);
    }
  }
}
function createBots(){
  // Servidor PvP: nenhum bot aliado é criado.
  G.bots=[];
}
function newBotTarget(b){
  const z = wr()<.5 ? zoneAt(b.x,b.y) : 1+((wr()*5)|0);
  const cx=ZONES[z].x, cy=ZONES[z].y;
  for(let i=0;i<30;i++){
    const x=clamp(cx+(wr()-.5)*24,8,MW-8), y=clamp(cy+(wr()-.5)*24,8,MH-8);
    if(walkable(x,y,1) && lineClear(b.x,b.y,x,y) || walkable(x,y,1)){ b.tx=x; b.ty=y; return; }
  }
  b.tx=72; b.ty=72;
}

function castRay(ox,oy,dx,dy){
  let mx=Math.floor(ox), my=Math.floor(oy);
  const ddx=dx===0?1e30:Math.abs(1/dx), ddy=dy===0?1e30:Math.abs(1/dy);
  let sx,sy,sdx,sdy;
  if(dx<0){ sx=-1; sdx=(ox-mx)*ddx; } else { sx=1; sdx=(mx+1-ox)*ddx; }
  if(dy<0){ sy=-1; sdy=(oy-my)*ddy; } else { sy=1; sdy=(my+1-oy)*ddy; }
  let side=0, mat=0, guard=0;
  while(guard++<400){
    if(sdx<sdy){ sdx+=ddx; mx+=sx; side=0; } else { sdy+=ddy; my+=sy; side=1; }
    if(mx<0||my<0||mx>=MW||my>=MH){ mat=1; break; }
    mat=map[my*MW+mx];
    if(mat) break;
  }
  const dist=Math.max(.0001, side===0 ? sdx-ddx : sdy-ddy);
  let wx = side===0 ? oy+dist*dy : ox+dist*dx;
  wx -= Math.floor(wx);
  let tex=Math.floor(wx*64);
  if((side===0&&dx>0)||(side===1&&dy<0)) tex=63-tex;
  return {dist,side,tex:clamp(tex,0,63),mat:clamp(mat||1,1,6),hx:ox+dist*dx,hy:oy+dist*dy};
}
// Raio de mira único: origem no olho e direção 3D no formato do shared.js [x, mapY, altura].
function getAimRay(){
  const eye=(player.h||0)+(G.ads?1.5:1.55);
  const origin=[player.x,player.y,eye];
  let dx,dy,dh;
  if(T3.ready&&T3.camera&&T3.THREE){
    T3.camera.updateMatrixWorld(true);
    const v=SCRATCH.aimVec||(SCRATCH.aimVec=new T3.THREE.Vector3());
    T3.camera.getWorldDirection(v);
    dx=v.x; dy=v.z; dh=v.y;
  } else {
    const cp=Math.cos(player.pitch), sp=Math.sin(player.pitch);
    dx=Math.cos(player.dir)*cp; dy=Math.sin(player.dir)*cp; dh=sp;
  }
  const L=Math.hypot(dx,dy,dh)||1;
  return {origin,dir:[dx/L,dy/L,dh/L]};
}
// Ponta do cano do viewmodel em coordenadas de mundo [x, mapY, altura].
function getMuzzlePos(out){
  const vg=T3.weaponGroups&&T3.weaponGroups[WEAPONS[G.wi]&&WEAPONS[G.wi].id];
  if(T3.ready&&vg&&vg.muzzle){
    if(!SCRATCH.muzzleVec) SCRATCH.muzzleVec=new T3.THREE.Vector3();
    vg.muzzle.updateWorldMatrix(true,false);
    vg.muzzle.getWorldPosition(SCRATCH.muzzleVec);
    out[0]=SCRATCH.muzzleVec.x; out[1]=SCRATCH.muzzleVec.z; out[2]=SCRATCH.muzzleVec.y;
    return out;
  }
  const r=getAimRay();
  out[0]=r.origin[0]+r.dir[0]*.35; out[1]=r.origin[1]+r.dir[1]*.35; out[2]=r.origin[2]+r.dir[2]*.35;
  return out;
}
// Distância até o solo/terreno ao longo de um raio 3D (busca grossa + refinamento).
function groundRayDistance(ox,oy,oh,dx,dy,dh,maxDist){
  if(dh>=0) return maxDist;
  let prev=0;
  for(let t=.75;t<=maxDist;t+=.75){
    const px=ox+dx*t, py=oy+dy*t, ph=oh+dh*t;
    if(ph<=getSurfaceHeight(px,py,ph)){
      let lo=prev, hi=t;
      for(let i=0;i<5;i++){
        const mid=(lo+hi)/2, mx=ox+dx*mid, my=oy+dy*mid, mh=oh+dh*mid;
        if(mh<=getSurfaceHeight(mx,my,mh)) hi=mid; else lo=mid;
      }
      return hi;
    }
    prev=t;
  }
  return maxDist;
}
// Laser de mira tático: feixe do cano até o ponto exato do raio de mira.
function buildLaser(){
  const THREE=T3.THREE;
  const beam=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,1,6),
    new THREE.MeshBasicMaterial({color:0xff5a4e,transparent:true,opacity:.5,blending:THREE.AdditiveBlending,depthWrite:false}));
  const dot=new THREE.Mesh(new THREE.SphereGeometry(.045,8,8),
    new THREE.MeshBasicMaterial({color:0xff9c8f,transparent:true,opacity:.9,blending:THREE.AdditiveBlending,depthWrite:false}));
  beam.visible=false; dot.visible=false; beam.userData.glow=true; dot.userData.glow=true;
  T3.scene.add(beam,dot);
  T3.laser={beam,dot,a:new THREE.Vector3(),b:new THREE.Vector3(),mid:new THREE.Vector3(),dir:new THREE.Vector3(),up:new THREE.Vector3(0,1,0)};
}
function updateLaser(){
  if(!T3.laser||!T3.ready) return;
  const on=(G.ads||hasMod('sight')||G.laser)&&G.mode==='playing'&&!G.spectateId;
  const {beam,dot,a,b,mid,dir,up}=T3.laser;
  beam.visible=on; dot.visible=on;
  if(!on) return;
  const r=getAimRay(), m=getMuzzlePos([0,0,0]);
  const ox=r.origin[0], oy=r.origin[1], oh=r.origin[2], d=r.dir;
  const horiz=Math.hypot(d[0],d[1])||1;
  let dist=WEAPONS[G.wi]?WEAPONS[G.wi].range:46;
  const wr=castRay(ox,oy,d[0]/horiz,d[1]/horiz);
  dist=Math.min(dist,wr.dist/horiz);
  const mo=castMapObjects(ox,oy,oh,d[0],d[1],d[2],dist);
  if(mo) dist=Math.min(dist,mo.dist);
  dist=Math.min(dist,groundRayDistance(ox,oy,oh,d[0],d[1],d[2],dist));
  a.set(m[0],m[2],m[1]); b.set(ox+d[0]*dist,oh+d[2]*dist,oy+d[1]*dist);
  mid.copy(a).add(b).multiplyScalar(.5);
  beam.position.copy(mid);
  dir.copy(b).sub(a);
  beam.scale.set(1,Math.max(.01,dir.length()),1);
  beam.quaternion.setFromUnitVectors(up,dir.normalize());
  dot.position.copy(b);
}
// Interseção de tiro com os limites OBB reais dos objetos do mapa (bounds da skin).
function castMapObjects(ox,oy,oz,dx,dy,dz,maxDist){
  if(!SHARED||!SHARED.rayOBB) return null;
  const O=[ox,oz,oy], D=[dx,dz,dy];
  const blockers=SHARED.rayBlockers?SHARED.rayBlockers(G.modelInfo):null;
  let best=null,bd=maxDist;
  const list=blockers||getMapObjects();
  for(const k of list){
    const o=blockers?k.o:k;
    if(Math.abs(o.x-ox)>bd+3||Math.abs(o.y-oy)>bd+3) continue;
    const hit=SHARED.rayOBB(O,D,o,G.modelInfo,bd);
    if(!hit||hit.dist>=bd) continue;
    bd=hit.dist;
    const surface=blockers?k.surface:((SHARED.mechanicOf(o,G.modelInfo)||{}).surface||'stone');
    best={x:hit.x,y:hit.z,z:hit.y,dist:bd,obj:o,surface};
  }
  return best;
}
function resize(){
  const q={alto:.9,medio:.68,baixo:.48}[G.quality];
  const dpr=Math.min(window.devicePixelRatio||1,1.5);
  const max={alto:1600,medio:1280,baixo:960}[G.quality];
  G.W=clamp(Math.round(innerWidth*dpr*q),480,max);
  G.H=clamp(Math.round(G.W*innerHeight/innerWidth),300,1000);
  els.game.width=G.W; els.game.height=G.H;
  els.fx.width=G.W; els.fx.height=G.H;
  if(T3.babylon){ T3.babylon.resize(G.W,G.H); if(T3.babylon.resizePreviews) T3.babylon.resizePreviews(); }
  if(T3.renderer){
    T3.renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
    T3.renderer.setSize(G.W,G.H,false);
    if(T3.visual) T3.visual.setSize(G.W,G.H);
    if(T3.camera){ T3.camera.aspect=G.W/G.H; T3.camera.updateProjectionMatrix(); }
  }
  fxg=els.fx.getContext('2d');
}
function drawCrosshair(){
  if(!fxg) return;
  const x=G.W/2, y=G.H/2;
  const gap=(G.ads?3:6)+player.heat*(G.ads?5:16)+(player.width?7:0)+(player.grounded===false?5:0)-(G.crouch?3:0);
  fxg.save();
  if(G.mode==='playing'||G.mode==='demo'){
    fxg.strokeStyle='rgba(11,17,22,.9)'; fxg.lineWidth=4; fxg.beginPath();
    fxg.moveTo(x-20-gap,y); fxg.lineTo(x-gap,y); fxg.moveTo(x+gap,y); fxg.lineTo(x+20+gap,y);
    fxg.moveTo(x,y-20-gap); fxg.lineTo(x,y-gap); fxg.moveTo(x,y+gap); fxg.lineTo(x,y+20+gap); fxg.stroke();
    fxg.strokeStyle='#fff8e9'; fxg.lineWidth=2; fxg.stroke();
    fxg.fillStyle='#ffd23f'; fxg.fillRect(x-1,y-1,2,2);
    if(player.hitT>0){ fxg.globalAlpha=clamp(player.hitT*5,0,1); fxg.strokeStyle=player.critT>0?'#ffd23f':'#fff8e9'; fxg.lineWidth=3;
      fxg.beginPath(); fxg.moveTo(x-9,y-9); fxg.lineTo(x-2,y-2); fxg.moveTo(x+9,y-9); fxg.lineTo(x+2,y-2); fxg.moveTo(x-9,y+9); fxg.lineTo(x-2,y+2); fxg.moveTo(x+9,y+9); fxg.lineTo(x+2,y+2); fxg.stroke(); }
  }
  fxg.restore();
}
function drawDamageIndicators(){
  if(!fxg||!G.net.damageInd.length) return;
  const cx=G.W/2, cy=G.H/2, r=Math.min(G.W,G.H)*.19;
  fxg.save();
  for(const d of G.net.damageInd){
    fxg.globalAlpha=clamp(d.life,0,1)*.85;
    fxg.strokeStyle='#ff3b30'; fxg.lineWidth=8; fxg.lineCap='round';
    fxg.beginPath(); fxg.arc(cx,cy,r,d.angle-.42,d.angle+.42); fxg.stroke();
    fxg.strokeStyle='#fff8e9'; fxg.lineWidth=2; fxg.stroke();
  }
  fxg.restore();
}
function drawFxAmmo(){
  if(!fxg||(G.mode!=='playing'&&G.mode!=='demo')) return;
  const w=WEAPONS[G.wi], a=G.ammo[G.wi], x=G.W*.5, y=G.H*.86;
  fxg.save(); fxg.textAlign='center';
  fxg.font='400 15px Bangers, Impact, sans-serif'; fxg.lineWidth=4; fxg.strokeStyle='#0b1116';
  fxg.strokeText(w.name,x,y-22); fxg.fillStyle='#ffd23f'; fxg.fillText(w.name,x,y-22);
  fxg.font='700 22px "JetBrains Mono", monospace';
  fxg.strokeText(a.mag+' / '+a.reserve,x,y); fxg.fillStyle=a.mag===0?'#ff5a4e':'#fff8e9'; fxg.fillText(a.mag+' / '+a.reserve,x,y);
  fxg.fillStyle='rgba(0,0,0,.6)'; fxg.fillRect(x-52,y+7,104,5);
  fxg.fillStyle=G.reloadT>0?'#ff8a3d':'#79dcff';
  fxg.fillRect(x-52,y+7,G.reloadT>0?(1-G.reloadT/G.reloadTotal)*104:(1-clamp(player.dashCdNow/CLASSES[player.classId].dashCd,0,1))*104,5);
  const cols={health:'#ff5a4e',shield:'#79dcff',ammo:'#ffd23f',heavy:'#ff8a3d',core:'#b58cff'};
  G.fxPickups.forEach((p,i)=>{
    fxg.globalAlpha=clamp(p.life/p.max,0,1);
    fxg.fillStyle=cols[p.kind]||'#fff8e9';
    fxg.fillRect(x-118-i*16,y-12,10,10);
    fxg.globalAlpha=1;
  });
  fxg.restore();
}
function drawEntityBars(){
  if(!fxg||!G.net.connected) return;
  fxg.save();
  for(const e of G.net.remote.values()){
    if(e.barVisible===false||e.hp>=e.maxHp||e.sx===undefined) continue;
    const w=42, x=e.sx-w/2, y=e.sy;
    fxg.fillStyle='rgba(0,0,0,.65)'; fxg.fillRect(x-1,y-1,w+2,6);
    fxg.fillStyle=e.kind==='boss'?'#ff5a4e':e.kind==='custom'?'#b58cff':'#ffd23f';
    fxg.fillRect(x,y,clamp(e.hp/e.maxHp,0,1)*w,4);
  }
  fxg.restore();
}
function drawFxPings(){
  if(!fxg||!G.pings.length) return;
  fxg.save();
  for(const p of G.pings){
    let sx=p.sx, sy=p.sy;
    if(sx===undefined||p.visible===false) continue;
    fxg.globalAlpha=clamp(p.life/p.max,0,1);
    fxg.lineWidth=3; fxg.strokeStyle='#ffd23f'; fxg.fillStyle='#0b1116';
    fxg.beginPath(); fxg.arc(sx,sy,13,0,TAU); fxg.fill(); fxg.stroke();
    fxg.font='bold 12px "JetBrains Mono",monospace'; fxg.textAlign='center';
    fxg.fillStyle='#ffd23f'; fxg.fillText({0:'!',1:'SAIR',2:'AD',3:'AJUDA'}[p.label]||'!',sx,sy+4);
    fxg.font='10px "JetBrains Mono",monospace'; fxg.fillStyle='#fff8e9'; fxg.fillText(p.name,sx,sy+26);
  }
  fxg.restore();
}
function drawSpectatorLabel(){
  if(!fxg||!G.spectateId||!G.net.remote.has(G.spectateId)) return;
  const e=G.net.remote.get(G.spectateId);
  fxg.save(); fxg.textAlign='center'; fxg.font='bold 14px "JetBrains Mono", monospace';
  fxg.lineWidth=4; fxg.strokeStyle='#0b1116'; fxg.strokeText('ESPECTADOR · '+(e.name||e.id),G.W/2,G.H*.16);
  fxg.fillStyle='#79dcff'; fxg.fillText('ESPECTADOR · '+(e.name||e.id),G.W/2,G.H*.16);
  fxg.font='11px "JetBrains Mono", monospace'; fxg.fillStyle='#d5dedc'; fxg.fillText('F4 troca alvo',G.W/2,G.H*.16+18); fxg.restore();
}
function drawWorldLabels(){
  if(!fxg||!G.labels||!G.labels.length) return;
  fxg.save(); fxg.textAlign='center'; fxg.font='700 11px "JetBrains Mono", monospace';
  for(const l of G.labels){
    fxg.lineWidth=3; fxg.strokeStyle='#0b1116'; fxg.strokeText(l.text,l.x,l.y);
    fxg.fillStyle=l.color; fxg.fillText(l.text,l.x,l.y);
  }
  fxg.restore();
}
function drawOverlay(){ if(fxg) fxg.clearRect(0,0,G.W,G.H); drawCrosshair(); drawDamageIndicators(); drawFxAmmo(); drawEntityBars(); drawFxPings(); drawWorldLabels(); drawSpectatorLabel(); }
function renderWorld(){
  renderThree();
}

function addFeed(ch,text){
  G.feed.push({ch,text});
  if(G.feed.length>7) G.feed.shift();
  els.feed.replaceChildren();
  for(const m of G.feed){
    const d=document.createElement('div'); d.className='feed-line '+m.ch;
    const s=document.createElement('span'); s.className='ch'; s.textContent=m.ch==='sys'?'[SIS]':m.ch==='world'?'[MUN]':m.ch==='war'?'[GUE]':'[LOOT]';
    d.append(s,document.createTextNode(m.text)); els.feed.append(d);
  }
}
function toast(text,tone=''){
  const d=document.createElement('div'); d.className='toast '+tone; d.textContent=text;
  els.toasts.append(d);
  while(els.toasts.children.length>3) els.toasts.firstChild.remove();
  setTimeout(()=>d.remove(),2900);
}
function floatText(x,y,z,text,color='#ffd23f',big=false){
  G.texts.push({x,y,z,text,color,big,age:0,life:1,max:1});
  if(G.texts.length>40) G.texts.shift();
}
function particles(x,y,count,color,opts={}){
  for(let i=0;i<count;i++){
    const a=rnd(TAU), sp=rnd(opts.speed||4,.4);
    G.particles.push({x,y,z:opts.z||.4,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,vz:rnd(opts.up||3,.3),life:rnd(1,.4),max:1,color,rgb:rgb(color||'#ffffff'),size:opts.size||3,gravity:opts.gravity||5});
  }
  if(G.particles.length>240) G.particles.splice(0,G.particles.length-240);
}
function gainXp(amount){
  player.xp+=amount;
  while(player.xp>=xpNeed(player.level)){
    player.xp-=xpNeed(player.level); player.level++;
    const oldMax=player.maxHp; syncStats(); player.hp=player.maxHp-(oldMax-player.maxHp);
    player.hp=player.maxHp; player.armor=Math.min(player.maxArmor,player.armor+15);
    addFeed('sys','Você subiu para o nível ' + player.level + '. Vida e dano aumentados.');
    toast('NÍVEL ' + player.level,'gold'); sfx.level(); storeSave();
  }
}
function hurt(amount,src){
  if(!player.alive||(G.mode!=='playing'&&G.mode!=='demo')) return;
  if(G.demo) amount*=.35;
  let left=amount;
  if(player.armor>0){ const a=Math.min(player.armor,left*.55); player.armor-=a; left-=a; }
  player.hp-=left; player.lastDamage=G.t;
  G.shake=Math.max(G.shake,1.4); sfx.hurt();
  G.flashOpacity=clamp(left/45,.16,.72); els.flash.style.opacity=G.flashOpacity;
  if(player.hp<=0) die(src||'Você caiu em combate.');
}
function die(reason){
  player.hp=0; player.alive=false; player.deaths++;
  save.credits=Math.floor(save.credits*.9);
  G.deadAt=G.t; G.mode='dead'; els.dead.classList.remove('hidden');
  els.deadReason.textContent=reason; els.deadStats.textContent='Nível ' + player.level + ' · abates ' + player.kills + ' · créditos ' + save.credits + ' · penalidade de 10% aplicada.';
  for(const b of G.bosses) if(b.engaged) resetBoss(b);
  sfx.death(); document.exitPointerLock?.(); storeSave();
}
function respawn(){
  player.x=72.5; player.y=79.5; player.dir=-Math.PI/2; player.pitch=0; player.alive=true;
  player.hp=player.maxHp; player.armor=player.maxArmor; player.dashCdNow=0; player.recallActive=false;
  for(let i=0;i<WEAPONS.length;i++){ G.ammo[i].mag=WEAPONS[i].mag; G.ammo[i].reserve=Math.max(G.ammo[i].reserve,Math.floor(WEAPONS[i].reserve*.4)); }
  els.dead.classList.add('hidden'); els.hud.classList.remove('hidden'); G.mode='playing';
  addFeed('sys','Renasceu no Posto Avalon. Evolua e volte aos domínios.');
  if(!G.demo) requestLock();
}
function requestLock(){
  if(G.demo||G.pointerToggle||document.pointerLockElement===els.game) return;
  try{ const p=els.game.requestPointerLock?.(); if(p&&p.catch) p.catch(()=>{}); }catch(e){}
}
function setCursorFree(free){
  if(free){
    if(document.pointerLockElement===els.game){
      G.pointerToggle=true;
      try{ document.exitPointerLock?.(); }catch(e){}
      setTimeout(()=>{ G.pointerToggle=false; },200);
    }
    toast('🖱️ CURSOR LIVRE · Alt ou clique na tela para voltar a mirar','cyan');
  } else {
    G.pointerToggle=false;
    if(G.mode==='playing'||G.mode==='demo'||G.testMode) requestLock();
    toast('🎯 MIRA ATIVADA','cyan');
  }
}
function toggleCursorLock(){ setCursorFree(!!document.pointerLockElement); }
function beginRun(skipLock){
  const modelMap={padrao:['assault','#ffd23f'],batedor:['scout','#79dcff'],demolidor:['demolisher','#ff8a3d']};
  const mv=modelMap[els.playerModel.value]||modelMap.padrao;
  player.classId=mv[0]; player.modelId=els.playerModel.value; player.modelColor=mv[1];
  player.name=(els.playerName.value||'OPERADOR').trim().slice(0,16)||'OPERADOR';
  document.querySelectorAll('.classCard').forEach(b=>b.classList.toggle('active',b.dataset.class===player.classId));
  audioInit(); startMusic(); syncStats(); connectNet();
  if(G.net.connected) netJoin(false);
  player.x=player.x0; player.y=player.y0; player.dir=-Math.PI/2; player.pitch=0; player.alive=true;
  player.hp=player.maxHp; player.armor=player.maxArmor; player.dashCdNow=0; player.recall=0; player.recallActive=false;
  G.ammo=WEAPONS.map(w=>({mag:magSize(w),reserve:w.reserve})); G.wi=CLASS_START_WEAPON[player.classId]||0;
  if(G.net.equippedWeapon){ const ewi=WEAPONS.findIndex(w=>w.id===G.net.equippedWeapon); if(ewi>=0) G.wi=ewi; }
  G.reloadT=0; G.nextShot=0;
  G.mode='playing'; G.prev='playing';
  els.start.classList.add('hidden'); els.hud.classList.remove('hidden');
  addFeed('sys','Conexão estabelecida. Setor: ' + zoneName(player.x,player.y) + '.');
  toast('BEM-VINDO À FRONTEIRA','gold');
  if(!skipLock) requestLock(); else G.demo=true;
}
function pauseGame(){
  if(G.mode!=='playing') return;
  G.mode='paused'; els.pause.classList.remove('hidden');
  els.pauseStats.textContent='Nível ' + player.level + ' · setor ' + zoneName(player.x,player.y) + ' · abates ' + player.kills + ' · tempo ' + Math.floor(G.playtime/60) + ' min · créditos ' + save.credits + ' · núcleos ' + save.cores;
  document.exitPointerLock?.(); sfx.click();
}
function resumeGame(){
  if(G.mode!=='paused') return;
  els.pause.classList.add('hidden'); G.mode='playing'; requestLock(); sfx.click();
}
function openMap(){
  G.prev=G.mode;
  if(G.mode==='playing') document.exitPointerLock?.();
  G.mode='map'; els.mapScreen.classList.remove('hidden');
  els.mapZones.replaceChildren();
  for(const z of ZONES){
    const s=document.createElement('span'); if(!G.zonesSeen.has(z.id)) s.className='off';
    s.textContent=(G.zonesSeen.has(z.id)?'◆ ':'◇ ') + z.name; els.mapZones.append(s);
  }
  drawWorldMap(); sfx.click();
}
function closeMap(){ els.mapScreen.classList.add('hidden'); G.mode=G.prev==='map'?'playing':G.prev; if(G.mode==='playing') requestLock(); sfx.click(); }
function openDiag(){
  G.prev=G.mode;
  if(G.mode==='playing') document.exitPointerLock?.();
  G.mode='diag'; els.diagScreen.classList.remove('hidden');
  els.systemsList.replaceChildren();
  for(const [name,state] of SYSTEMS){ const d=document.createElement('div'); d.className='sys';
    d.append(document.createTextNode((state==='ok'?'■ ':state==='sim'?'□ ':'□ ')+name+' — '), Object.assign(document.createElement('b'),{textContent:state==='ok'?'pronto':state==='sim'?'simulado':'planejado'})); els.systemsList.append(d); }
  els.changelogList.replaceChildren();
  for(const [v,txt] of CHANGELOG){ const d=document.createElement('div'); d.className='log'; d.append(Object.assign(document.createElement('b'),{textContent:v}),document.createElement('br'),document.createTextNode(txt)); els.changelogList.append(d); }
  updateDiag(); sfx.click();
}
function closeDiag(){ els.diagScreen.classList.add('hidden'); G.mode=G.prev==='diag'?'lobby':G.prev; if(G.mode==='playing') requestLock(); sfx.click(); }
function toggleScore(on){
  G.scoreVisible=on; els.score.classList.toggle('hidden',!on);
  if(on) updateScore();
}
function updateScore(){
  const rows=[{name:player.name||'VOCÊ',guild:'JOGADOR',level:player.level,zone:zoneAt(player.x,player.y),kills:player.kills,status:player.alive?'ativo':'fora',you:true}];
  for(const b of G.bots) rows.push({name:b.name,guild:b.guild,level:b.botData.level,zone:zoneAt(b.x,b.y),kills:b.botData.kills,status:'explorando'});
  for(const e of G.net.remote.values()) if(e.kind==='player') rows.push({name:e.name||e.id,guild:'REDE',level:1,zone:zoneAt(e.x,e.y),kills:0,status:'online'});
  els.scoreBody.replaceChildren();
  for(const r of rows){
    const tr=document.createElement('tr'); if(r.you) tr.className='you';
    const vals=[r.name,r.guild,'NV '+r.level,ZONES[r.zone].name,r.kills,r.status];
    vals.forEach((v,i)=>{ const td=document.createElement('td'); td.textContent=v; if(i===1){ const sp=document.createElement('span'); sp.className='tagpill'; sp.textContent=v; td.replaceChildren(sp); } tr.append(td); });
    els.scoreBody.append(tr);
  }
}
function sendVehicleInput(){
  if(!G.vehicle||!G.net.connected) return;
  netSend({type:'vehicle',action:'input',forward:G.keys.has('KeyW')||G.keys.has('ArrowUp'),
    back:G.keys.has('KeyS')||G.keys.has('ArrowDown'),left:G.keys.has('KeyA')||G.keys.has('ArrowLeft'),
    right:G.keys.has('KeyD')||G.keys.has('ArrowRight'),brake:G.keys.has('Space')});
}
function interact(){
  if(G.mode!=='playing') return;
  if(G.vehicle){ netSend({type:'vehicle',action:'exit'}); G.vehicle=null; G.vehicleInput={}; toast('SAIU DO VEÍCULO','cyan'); return; }
  if(G.net.connected&&G.nearVehicle){
    netSend({type:'vehicle',action:'enter'}); toast('DIRIGINDO VEÍCULO','green'); return;
  }
  if(G.net.connected){
    const ex=G.net.extracts.find(e=>Math.hypot(e.x-player.x,e.y-player.y)<4.5);
    if(ex){ netSend({type:'extract'}); toast('SINALIZANDO EXTRAÇÃO','green'); return; }
    const corpse=G.net.corpses.find(c=>Math.hypot(c.x-player.x,c.y-player.y)<3.5);
    if(corpse){ netSend({type:'loot',target:corpse.id}); toast('SAQUEANDO SACO','gold'); return; }
    const box=G.net.boxes.find(b=>!b.opened&&Math.hypot(b.x-player.x,b.y-player.y)<3);
    if(box){ toast('ABRINDO COFRE — 3s','gold'); return; }
  }
  let best=null, bd=2.6;
  for(const o of G.obelisks){ const d=len(o.x-player.x,o.y-player.y); if(d<bd){ bd=d; best=o; } }
  if(!best) return;
  if(!G.obelisksSeen.has(best.id)){
    G.obelisksSeen.add(best.id); gainXp(80); toast('OBELISCO SINTONIZADO','gold');
    addFeed('sys','Obelisco registrado: ' + best.name + '. +80 XP.'); sfx.pickup(); storeSave();
  } else { player.hp=Math.min(player.maxHp,player.hp+25); floatText(player.x,player.y,1.8,'+25 VIDA','#8be08a'); sfx.pickup(); }
}

function spawnPickup(kind,x,y,amount){
  G.pickups.push({kind,x,y,seed:rnd(TAU),amount:amount||1});
}
function collectPickup(p,i){
  if(p.kind==='health'){ player.hp=Math.min(player.maxHp,player.hp+35); floatText(p.x,p.y,1.6,'+35 VIDA','#8be08a'); }
  else if(p.kind==='ammo'){ for(const a of G.ammo) a.reserve=Math.min(WEAPONS[G.ammo.indexOf(a)].reserve,a.reserve+Math.floor(WEAPONS[G.ammo.indexOf(a)].mag*2)); floatText(p.x,p.y,1.6,'+MUNIÇÃO','#ffd23f'); }
  else if(p.kind==='shield'){ player.armor=Math.min(player.maxArmor,player.armor+45); floatText(p.x,p.y,1.8,'+45 ARMADURA','#79dcff'); }
  else if(p.kind==='heavy'){ const a=G.ammo[G.wi], w=WEAPONS[G.wi]; a.reserve=Math.min(w.reserve,a.reserve+w.mag*4); floatText(p.x,p.y,1.8,'MUNIÇÃO PESADA','#ff8a3d'); }
  else { save.cores+=p.amount; floatText(p.x,p.y,1.8,'+'+p.amount+' NÚCLEO','#b58cff',true); toast('NÚCLEO DE DOMÍNIO','green'); addFeed('loot','Núcleo obtido. Dano +3% por núcleo.'); storeSave(); }
  if(p.mapSpawn&&p.spawn) G.pickupRespawns.push({t:22,spawn:p.spawn});
  G.fxPickups.push({kind:p.kind,life:2.4,max:2.4});
  if(G.fxPickups.length>5) G.fxPickups.shift();
  sfx.pickup(); G.pickups.splice(i,1);
}
function killMob(m,killer){
  m.alive=false; m.anchor.respawn=rnd(38,24);
  particles(m.x,m.y,10,MOB_DEFS[m.type].color,{speed:3,up:2,size:3});
  if(killer==='player'){
    player.kills++; save.credits+=m.def.credits;
    floatText(m.x,m.y,1.7,'+'+m.def.xp+' XP','#ffd23f');
    gainXp(m.def.xp); sfx.kill();
    const r=Math.random();
    if(r<.19) spawnPickup('health',m.x,m.y);
    else if(r<.44) spawnPickup('ammo',m.x,m.y);
  } else {
    if(Math.random()<.18) addFeed('war',killer+' abateu '+m.def.name+'.');
  }
}
function resetBoss(b){
  if(!b.engaged) return;
  b.engaged=false; b.hp=b.maxHp; b.cd=1; b.cd2=3; b.dashT=0; b.tele=0;
  floatText(b.x,b.y,b.scale+.5,'DOMÍNIO LIBERADO','#9fb0b4');
}
function bossDied(b){
  b.alive=false; b.engaged=false; b.respawn=b.def.respawn;
  save.bossKills[b.id]=(save.bossKills[b.id]||0)+1;
  save.credits+=b.def.credits; gainXp(b.def.xp);
  particles(b.x,b.y,46,b.def.color,{speed:9,up:8,size:5});
  spawnPickup('core',b.x-.8,b.y,b.def.cores); spawnPickup('health',b.x+1,b.y); spawnPickup('ammo',b.x,b.y+1);
  toast(b.name+' DERRUBADO','green');
  addFeed('war','Domínio ' + b.name + ' conquistado! +' + b.def.xp + ' XP, +' + b.def.credits + ' créditos.');
  for(const bot of G.bots) if(bot.zone===b.def.zone||Math.random()<.5) bot.chatT=rnd(4,1);
  sfx.roar(); storeSave();
}
function bossAttack(b,type){
  b.atkAnim=.7;
  const d=len(player.x-b.x,player.y-b.y);
  if(type==='slam'){
    particles(b.x,b.y,22,b.def.color,{speed:7,up:2,size:4});
    floatText(b.x,b.y,b.scale+.2,'SLAM','#ff8a3d',true);
    if(d<4.3&&lineClear(b.x,b.y,player.x,player.y)) hurt(26+b.def.zone*3,b.name);
    G.shake=Math.max(G.shake,2.2);
  } else if(type==='volley'){
    const n=b.phase===3?7:3;
    for(let i=0;i<n;i++){
      const a=Math.atan2(player.y-b.y,player.x-b.x)+(i-(n-1)/2)*.18;
      G.projectiles.push({x:b.x,y:b.y,h:(b.h||groundAt(b))+1.3,vh:0,gravity:.6,vx:Math.cos(a)*9,vy:Math.sin(a)*9,dmg:11+b.def.zone*2,color:b.def.color,life:4,radius:.55});
    }
    sfx.shoot('shot');
  } else if(type==='ring'){
    const n=10+b.def.zone;
    for(let i=0;i<n;i++){ const a=i/n*TAU+G.t*.3; G.projectiles.push({x:b.x,y:b.y,h:(b.h||groundAt(b))+1.2,vh:0,gravity:.4,vx:Math.cos(a)*7,vy:Math.sin(a)*7,dmg:10+b.def.zone*2,color:b.def.color,life:5,radius:.5}); }
  } else if(type==='summon'){
    if(G.mobs.filter(m=>m.alive&&m.anchor&&len(m.x-b.x,m.y-b.y)<8).length>=5) return;
    for(let i=0;i<2;i++){
      const ang=rnd(TAU), x=clamp(b.x+Math.cos(ang)*5,b.ax-b.half+2,b.ax+b.half-2), y=clamp(b.y+Math.sin(ang)*5,b.ay-b.half+2,b.ay+b.half-2);
      if(solidTile(Math.floor(x),Math.floor(y))) continue;
      const a={x,y,type:b.def.zone===4?'golem':'herald',respawn:0,mob:null};
      a.mob=spawnMob(a); a.mob.hp=a.mob.maxHp=70; G.anchors.push(a); G.mobs.push(a.mob);
    }
    toast('DOMÍNIO INVOCA AUXÍLIO','red');
  }
}
function updateBosses(dt){
  for(const b of G.bosses){
    b.bob+=dt;
    if(!b.alive){
      if(b.respawn>0){ b.respawn-=dt; if(b.respawn<=0){ b.alive=true; b.hp=b.maxHp; b.x=b.hx; b.y=b.hy; b.engaged=false; } }
      continue;
    }
    if(G.mode!=='playing'&&G.mode!=='demo') continue;
    const d=len(player.x-b.x,player.y-b.y);
    const inside=Math.abs(player.x-b.ax)<b.half+3&&Math.abs(player.y-b.ay)<b.half+3;
    if(!b.engaged){
      if(inside&&player.alive&&d<15){
        b.engaged=true; b.cd=1.2; sfx.roar();
        if(G.t-(b.lastToast||-99)>8){
          b.lastToast=G.t; toast(b.name+' DESPERTOU','red'); addFeed('war','Protocolo de domínio ativo: ' + b.name + '.');
          for(const bot of G.bots) if(Math.random()<.45) bot.chatT=rnd(3,1);
        }
      } else continue;
    }
    if(!player.alive||!inside){ resetBoss(b); continue; }
    const ratio=b.hp/b.maxHp;
    const phase=ratio>.66?1:ratio>.33?2:3;
    if(phase>b.phase){
      b.phase=phase; b.cd=Math.min(b.cd,.6); particles(b.x,b.y,26,b.def.color,{speed:6,up:5,size:4});
      toast(b.name+' — FASE '+['I','II','III'][phase-1],'red'); bossAttack(b,'ring');
    }
    b.cd-=dt; b.cd2-=dt;
    const style=b.def.style;
    if(b.dashT>0){
      b.dashT-=dt; moveEntity(b,b.dashX*12*dt,b.dashY*12*dt);
      if(d<2.4&&b.cd<=0){ hurt(30+b.def.zone*2,b.name); b.cd=1.1; }
      particles(b.x,b.y,2,b.def.color,{speed:2,up:1,size:3});
    } else if(style==='slam'){
      if(d>2.1){ const a=Math.atan2(player.y-b.y,player.x-b.x); moveEntity(b,Math.cos(a)*2.1*dt,Math.sin(a)*2.1*dt); }
      if(b.cd<=0){ bossAttack(b,'slam'); b.cd=b.phase===3?1.4:2.2; }
      if(b.cd2<=0){ bossAttack(b,'volley'); b.cd2=4.5; }
    } else if(style==='caster'){
      const a=Math.atan2(player.y-b.y,player.x-b.x);
      if(d>9) moveEntity(b,Math.cos(a)*2.2*dt,Math.sin(a)*2.2*dt);
      else if(d<6) moveEntity(b,-Math.cos(a)*2*dt,-Math.sin(a)*2*dt);
      else moveEntity(b,-Math.sin(a)*1.5*dt,Math.cos(a)*1.5*dt);
      if(b.cd<=0){ bossAttack(b,'volley'); b.cd=b.phase===3?1.0:1.6; }
      if(b.cd2<=0){ bossAttack(b,'summon'); b.cd2=11; }
    } else if(style==='charger'){
      if(b.tele>0){ b.tele-=dt; if(b.tele<=0){ const a=Math.atan2(player.y-b.y,player.x-b.x); b.dashX=Math.cos(a); b.dashY=Math.sin(a); b.dashT=.5; b.cd=2; } }
      else if(d>4){ const a=Math.atan2(player.y-b.y,player.x-b.x); moveEntity(b,Math.cos(a)*1.8*dt,Math.sin(a)*1.8*dt); }
      if(b.cd<=0&&b.dashT<=0&&b.tele<=0){ b.tele=.8; floatText(b.x,b.y,b.scale+.4,'CARGA!','#ff7043',true); }
      if(b.cd2<=0){ bossAttack(b,'ring'); b.cd2=6; }
    } else {
      if(d>3){ const a=Math.atan2(player.y-b.y,player.x-b.x); moveEntity(b,Math.cos(a)*1.7*dt,Math.sin(a)*1.7*dt); }
      if(b.cd<=0){ bossAttack(b,Math.random()<.5?'slam':'ring'); b.cd=2.1-b.phase*.35; }
      if(b.cd2<=0){ bossAttack(b,Math.random()<.5?'volley':'summon'); b.cd2=7; }
    }
    b.x=clamp(b.x,b.ax-b.half+1.5,b.ax+b.half-1.5);
    b.y=clamp(b.y,b.ay-b.half+1.5,b.ay+b.half-1.5);
    if(G.demo&&b.engaged){
      const dd=len(player.x-b.x,player.y-b.y);
      if(dd<6){
        const a=Math.atan2(b.y-player.y,b.x-player.x);
        b.x=clamp(player.x+Math.cos(a)*6,b.ax-b.half+1.5,b.ax+b.half-1.5);
        b.y=clamp(player.y+Math.sin(a)*6,b.ay-b.half+1.5,b.ay+b.half-1.5);
      }
    }
  }
}
function updateMobs(dt){
  for(const a of G.anchors){
    if(!a.respawn) continue;
    a.respawn-=dt;
    if(a.respawn<=0){ a.respawn=0; if(!a.mob||!a.mob.alive){ a.mob=spawnMob(a); G.mobs.push(a.mob); } }
  }
  for(const m of G.mobs){
    if(!m.alive||G.mode!=='playing'&&G.mode!=='demo') continue;
    const d=len(player.x-m.x,player.y-m.y);
    if(d>62){ m.state='idle'; continue; }
    m.bob+=dt; m.cd-=dt;
    const dmgZone=ZONES[m.anchor?zoneAt(m.homeX,m.homeY):0];
    if(d<16&&player.alive&&dmgZone.id!==0&&lineClear(m.x,m.y,player.x,player.y)) m.aggro=4;
    else m.aggro-=dt;
    if(m.aggro>0&&player.alive){
      const a=Math.atan2(player.y-m.y,player.x-m.x);
      if(m.def.ranged){
        if(d>7&&d<20) moveEntity(m,Math.cos(a)*m.def.speed*dt,Math.sin(a)*m.def.speed*dt);
        else if(d<5) moveEntity(m,-Math.cos(a)*m.def.speed*dt,-Math.sin(a)*m.def.speed*dt);
        if(d<m.def.range&&m.cd<=0&&lineClear(m.x,m.y,player.x,player.y)){
          m.atkAnim=.5;
          const sh=(m.h||groundAt(m))+1.0, th=(player.h||groundAt(player))+1.1;
          G.projectiles.push({x:m.x,y:m.y,h:sh,vh:clamp((th-sh)/(d||1)*8.5,-3,3),gravity:3.2,vx:Math.cos(a)*8.5,vy:Math.sin(a)*8.5,dmg:m.def.dmg,color:m.def.color,life:3,radius:.4});
          m.cd=m.def.atk+rnd(.4,0);
        }
      } else {
        if(d>1.1) moveEntity(m,Math.cos(a)*m.def.speed*dt,Math.sin(a)*m.def.speed*dt);
        if(d<m.def.range&&m.cd<=0){ m.atkAnim=.5; hurt(m.def.dmg,m.def.name); m.cd=m.def.atk; }
      }
      if(len(m.x-m.homeX,m.y-m.homeY)>28){ m.aggro=0; }
    } else {
      if(Math.random()<dt*.35) m.homeWander={x:m.homeX+rnd(4,-4),y:m.homeY+rnd(4,-4)};
      if(m.homeWander){ const a=Math.atan2(m.homeWander.y-m.y,m.homeWander.x-m.x); if(len(m.homeWander.x-m.x,m.homeWander.y-m.y)>1) moveEntity(m,Math.cos(a)*m.def.speed*.35*dt,Math.sin(a)*m.def.speed*.35*dt); }
    }
  }
}
function updateBots(dt){
  for(const b of G.bots){
    b.bob+=dt; b.fireT-=dt; b.chatT-=dt;
    if(b.chatT<=0){ b.chatT=rnd(36,18); addFeed('world',b.name+': '+pick(CHAT_LINES)); }
    if(G.mode!=='playing'&&G.mode!=='demo') continue;
    let target=null, td=15;
    for(const m of G.mobs) if(m.alive){ const d=len(m.x-b.x,m.y-b.y); if(d<td){ td=d; target=m; } }
    if(target&&b.fireT<=0&&lineClear(b.x,b.y,target.x,target.y)){
      b.fireT=rnd(1.6,.8); b.atkAnim=.45; target.hp-=rnd(28,14);
      G.tracers.push({x1:b.x,y1:b.y,x2:target.x,y2:target.y,z2:1,color:b.color,life:.12,max:.12});
      if(target.hp<=0) killMob(target,b.name);
    }
    const dd=len(b.tx-b.x,b.ty-b.y);
    if(dd<1.5) newBotTarget(b);
    else { const a=Math.atan2(b.ty-b.y,b.tx-b.x); const nx=b.x+Math.cos(a)*2.6*dt, ny=b.y+Math.sin(a)*2.6*dt;
      if(!blocked(nx,b.y,.34)||!blocked(b.x,ny,.34)){ b.x=nx; b.y=ny; b.dir=a; } else newBotTarget(b); }
    b.zone=zoneAt(b.x,b.y);
  }
}
function updateProjectiles(dt){
  for(let i=G.projectiles.length-1;i>=0;i--){
    const p=G.projectiles[i];
    p.x+=p.vx*dt; p.y+=p.vy*dt; p.vh=(p.vh||0)-(p.gravity||0)*dt; p.h=(p.h===undefined?1:p.h)+p.vh*dt; p.life-=dt;
    const hitGround=p.h<terrainHeight(p.x,p.y);
    if(p.life<=0||hitGround||solidTile(Math.floor(p.x),Math.floor(p.y))){ particles(p.x,p.y,6,p.color,{speed:2,up:1,size:2}); G.projectiles.splice(i,1); continue; }
    if(player.alive&&len(p.x-player.x,p.y-player.y)<p.radius+player.radius&&Math.abs(p.h-((player.h||0)+1))<1.6){ hurt(p.dmg,'projétil'); particles(p.x,p.y,8,p.color,{speed:3,up:2,size:2}); G.projectiles.splice(i,1); }
  }
}
function updateEffects(dt){
  for(let i=G.tracers.length-1;i>=0;i--){ G.tracers[i].life-=dt; if(G.tracers[i].life<=0) G.tracers.splice(i,1); }
  for(let i=G.texts.length-1;i>=0;i--){ const t=G.texts[i]; t.age+=dt; t.life-=dt; if(t.life<=0) G.texts.splice(i,1); }
  for(let i=G.particles.length-1;i>=0;i--){ const p=G.particles[i];
    p.x+=p.vx*dt; p.y+=p.vy*dt; p.z+=p.vz*dt; p.vz-=p.gravity*dt; p.life-=dt;
    if(p.z<0){ p.z=0; p.vz*=-.3; }
    if(p.life<=0) G.particles.splice(i,1);
  }
  eachLocalEntity(e=>{ if(e.atkAnim>0) e.atkAnim=Math.max(0,e.atkAnim-dt*2.2); });
  for(let i=G.net.damageInd.length-1;i>=0;i--){ G.net.damageInd[i].life-=dt*1.3; if(G.net.damageInd[i].life<=0) G.net.damageInd.splice(i,1); }
  for(let i=G.fxPickups.length-1;i>=0;i--){ G.fxPickups[i].life-=dt; if(G.fxPickups[i].life<=0) G.fxPickups.splice(i,1); }
  for(let i=G.pings.length-1;i>=0;i--){ G.pings[i].life-=dt; if(G.pings[i].life<=0) G.pings.splice(i,1); }
  for(let i=G.bullets.length-1;i>=0;i--){
    const b=G.bullets[i]; b.travel+=b.speed*dt; b.life-=dt;
    if(b.travel>=b.dist||b.life<=0){
      const col=b.surface==='metal'?'#ffd23f':b.surface==='ice'?'#b9efff':b.surface==='flesh'?b.targetColor||'#ff5a4e':b.surface==='ground'?'#b3925d':'#8d8f96';
      particles(b.tx,b.ty,10,col,{speed:4,up:3,size:3});
      if(b.surface!=='flesh'){ G.decals.push({x:b.tx,y:b.ty,z:b.tz,life:6,max:6}); if(G.decals.length>80) G.decals.splice(0,G.decals.length-80); }
      G.bullets.splice(i,1);
    }
  }
  for(let i=G.decals.length-1;i>=0;i--){ G.decals[i].life-=dt; if(G.decals[i].life<=0) G.decals.splice(i,1); }
  for(let i=G.pickupRespawns.length-1;i>=0;i--){
    const r=G.pickupRespawns[i]; r.t-=dt;
    if(r.t<=0){ const o=r.spawn, kind=PICKUP_MODELS[o.modelId]; if(kind) G.pickups.push({kind,x:o.x,y:o.y,h:terrainHeight(o.x,o.y)+.5,seed:o.x+o.y,mapSpawn:true,spawn:o}); G.pickupRespawns.splice(i,1); }
  }
  if(G.flashOpacity>0){ G.flashOpacity=Math.max(0,G.flashOpacity-dt*1.7); els.flash.style.opacity=G.flashOpacity; }
  G.shake=Math.max(0,G.shake-dt*4);
}
function updatePickups(dt){
  for(let i=G.pickups.length-1;i>=0;i--){
    const p=G.pickups[i], d=len(p.x-player.x,p.y-player.y);
    if(d<2.8){ const a=Math.atan2(player.y-p.y,player.x-p.x); p.x+=Math.cos(a)*dt*3.5; p.y+=Math.sin(a)*dt*3.5; }
    if(d<1.0&&player.alive) collectPickup(p,i);
  }
}
function updateDiscovery(){
  const z=zoneAt(player.x,player.y);
  if(!G.zonesSeen.has(z)){
    G.zonesSeen.add(z); ZONES[z].seen=true;
    if(z!==0){ gainXp(60); toast('SETOR DESCOBERTO: '+ZONES[z].short,'gold'); addFeed('sys','Novo setor cartografado: ' + ZONES[z].name + '. +60 XP.'); }
    storeSave();
  }
}
function updateRecall(dt){
  if(!player.recallActive) return;
  if(player.width>0||!player.alive){ player.recallActive=false; player.recall=0; addFeed('sys','Retorno cancelado.'); return; }
  player.recall+=dt;
  if(player.recall>=6){ player.recallActive=false; player.recall=0; player.x=72.5; player.y=79.5; player.hp=Math.min(player.maxHp,player.hp+player.maxHp*.35); toast('RETORNO AO POSTO','green'); addFeed('sys','Retorno concluído. Vida parcial restaurada.'); }
}
function tryFire(){
  if(G.mode!=='playing'&&G.mode!=='demo'||!player.alive) return;
  if(G.t<G.nextShot||G.reloadT>0) return;
  const w=WEAPONS[G.wi], a=G.ammo[G.wi], spec=weaponSpecClient(w.id)||w;
  if(a.mag<=0&&!G.infiniteAmmo){ sfx.dry(); startReload(); return; }
  const cf=CLASS_FIRE[player.classId]||CLASS_FIRE.assault;
  G.nextShot=G.t+60/(w.rpm*cf.rpm);
  if(!G.infiniteAmmo) a.mag--;
  const brake=hasMod('brake')?.55:1;
  player.kick=Math.min(1.6,player.kick+(w.id==='sniper'?1.1:.55)*brake);
  G.recoilPitch+=.012*(w.id==='sniper'?2.4:1)*brake;
  G.recoilYaw+=rnd(.006,-.006)*(w.id==='smg'?1.5:1)*brake;
  player.heat=Math.min(1,player.heat+.26);
  player.flashT=.075; G.shake=Math.max(G.shake,w.id==='sniper'?.9:.35);
  if(hasMod('suppressor')) sfx.shoot('suppressed'); else sfx.shoot(w.id);
  const spread=spec.spread*cf.spread*(hasMod('sight')?.8:1)*(G.ads?.55:1)*(1+player.heat*.9)*(player.width?(G.crouch?.25:.6):.25);
  let hitAny=false, critAny=false;
  const aim=getAimRay();
  const muzzle=getMuzzlePos([0,0,0]);
  const ox=aim.origin[0], oy=aim.origin[1], oh=aim.origin[2];
  const shootables=[...(G.testMode?G.testTargets:[]),...(G.net.connected?[...G.net.remote.values()]:[...G.mobs,...G.bosses])];
  const rayTargetScratch={x:0,y:0,h:0,scale:1,skinId:''};
  const rayOrigin=[0,0,0], rayDir=[0,0,0], spreadDir=[0,0,0];
  for(let p=0;p<(spec.pellets||w.pellets);p++){
    spreadDir[0]=aim.dir[0]+rnd(spread,-spread);
    spreadDir[1]=aim.dir[1]+rnd(spread,-spread);
    spreadDir[2]=aim.dir[2]+rnd(spread,-spread)*1.2;
    const sl=Math.hypot(spreadDir[0],spreadDir[1],spreadDir[2])||1;
    spreadDir[0]/=sl; spreadDir[1]/=sl; spreadDir[2]/=sl;
    const dx=spreadDir[0], dy=spreadDir[1], dh=spreadDir[2];
    const horiz=Math.hypot(dx,dy)||1;
    const wr=castRay(ox,oy,dx/horiz,dy/horiz);
    let worldD=w.range, worldSurf=(wr.mat===4||wr.mat===6?'metal':wr.mat===3?'ice':wr.mat?'stone':'ground'), worldObj=null;
    const wallD=wr.dist/horiz;
    if(wallD<worldD){ worldD=wallD; }
    const mo=castMapObjects(ox,oy,oh,dx,dy,dh,w.range);
    if(mo&&mo.dist<worldD){ worldD=mo.dist; worldSurf=mo.surface; worldObj=mo.obj; }
    const groundD=groundRayDistance(ox,oy,oh,dx,dy,dh,w.range);
    if(groundD<worldD){ worldD=groundD; worldSurf='ground'; worldObj=null; }
    rayOrigin[0]=ox; rayOrigin[1]=oh; rayOrigin[2]=oy;
    rayDir[0]=dx; rayDir[1]=dh; rayDir[2]=dy;
    let best=null,bd=worldD,head=false;
    if(SHARED&&SHARED.rayEntity){
      for(const e of shootables) if(e.alive){
        const base=e.h===undefined?groundAt(e):e.h;
        const target=rayTargetScratch;
        target.x=e.x; target.y=e.y; target.h=base; target.scale=e.scale||1; target.skinId=e.skinId||'';
        const hit=SHARED.rayEntity(rayOrigin,rayDir,target,G.modelInfo,bd,
          {radius:e.hitR||.4,center:base+(e.scale||1.3)/2});
        if(hit&&hit.dist<bd){ bd=hit.dist; best=e; head=hit.headshot; }
      }
    } else {
      for(const e of shootables) if(e.alive){
        const ex=e.x-ox, ey=e.y-oy, along=(ex*dx+ey*dy)/horiz;
        if(along<.3||along>bd) continue;
        const hh=oh+along*dh, base=e.h===undefined?groundAt(e):e.h;
        if(hh<base||hh>base+(e.scale||1.3)) continue;
        if(Math.abs(ex*dy-ey*dx)/horiz<(e.hitR||.4)){ bd=along; best=e; }
      }
    }
    let travelD=best?bd:worldD;
    if(T3.THREE&&T3.mapGroup&&G.modules&&G.modules.weapons)
      travelD=G.modules.weapons.bvhDistance(T3.gizmo,T3.THREE,[ox,oh,oy],[dx,dh,dy],[T3.mapGroup],travelD);
    const hitX=ox+dx*travelD, hitY=oy+dy*travelD, hitH=oh+dh*travelD;
    const dist=Math.hypot(hitX-muzzle[0],hitY-muzzle[1],hitH-muzzle[2]);
    const speed=spec.speed||180;
    G.bullets.push({sx:muzzle[0],sz:muzzle[1],sy:muzzle[2],tx:hitX,ty:hitY,tz:hitH,dist,travel:0,speed,
      color:w.color,life:Math.max(.05,dist/speed+.05),max:Math.max(.05,dist/speed+.05),
      surface:best?'flesh':worldSurf,objectId:!best?worldObj&&worldObj.id:undefined,
      targetColor:best?((best.def&&best.def.color)||(MOB_DEFS[best.type]||{}).color||(G.skins[best.skinId]||{}).color||'#ff5a4e'):null});
    if(G.bullets.length>160) G.bullets.splice(0,G.bullets.length-160);
    if(!best) continue;
    hitAny=true;
    const baseDamage=w.dmg*cf.dmg*damageMult();
    const fall=spec.falloff?clamp(1-(bd/w.range)*spec.falloff,.25,1):1;
    const dmg=Math.round(baseDamage*fall*(head?(spec.headMult||1.8):1));
    if(G.testTargets.includes(best)){ best.damageTaken+=dmg; floatText(best.x,best.y,2.2,'TESTE '+Math.round(best.damageTaken),'#79dcff'); }
    else if(best.def&&best.id){ best.hp-=dmg; if(best.hp<=0) bossDied(best); }
    else { best.hp-=dmg; if(best.hp<=0) killMob(best,'player'); }
    if(head) critAny=true;
    floatText(best.x,best.y,1.6,Math.round(dmg)+(head?'!':''),head?'#ffd23f':'#fff8e9',head);
  }
  player.hitT=hitAny?.18:0; player.critT=critAny?.18:0;
  if(hitAny) (critAny?sfx.crit:sfx.hit)();
  netSendShot(aim.origin,aim.dir,damageMult(),hasMod('suppressor'));
  if(a.mag===0) startReload();
}
function startReload(){
  if(G.mode!=='playing'&&G.mode!=='demo') return;
  const w=WEAPONS[G.wi], a=G.ammo[G.wi];
  if(G.reloadT>0||a.mag>=magSize(w)||a.reserve<=0) return;
  G.reloadT=w.reload; G.reloadTotal=w.reload; G.reloadIdx=G.wi; sfx.reload();
}
function switchWeapon(i){
  if(G.mode!=='playing'&&G.mode!=='demo') return;
  if(i===G.wi||i<0||i>=WEAPONS.length) return;
  G.wi=i; G.reloadT=0; player.heat=Math.max(0,player.heat-.5); sfx.click();
  applyWeaponSkinModel(i);
}
function updatePlayer(dt){
  player.kick=Math.max(0,player.kick-dt*6);
  G.recoilPitch=lerp(G.recoilPitch,0,dt*8);
  G.recoilYaw=lerp(G.recoilYaw,0,dt*8);
  if(G.inspect>0) G.inspect=Math.max(0,G.inspect-dt);
  player.flashT=Math.max(0,player.flashT-dt);
  player.hitT=Math.max(0,player.hitT-dt);
  player.critT=Math.max(0,player.critT-dt);
  player.heat=Math.max(0,player.heat-dt*.8);
  player.dashCdNow=Math.max(0,player.dashCdNow-dt);
  G.swayX=lerp(G.swayX,0,dt*6); G.swayY=lerp(G.swayY,0,dt*6);
  if(G.reloadT>0){ G.reloadT-=dt; if(G.reloadT<=0){ const w=WEAPONS[G.reloadIdx], a=G.ammo[G.reloadIdx];
    const n=Math.min(magSize(w)-a.mag,a.reserve); a.mag+=n; a.reserve-=n; G.reloadT=0; sfx.reload(); } }
  if(G.mode==='editor'){
    if(G.gizmoDragging||G.editor.tool==='gizmo'){ player.width=0; updateEditorAim(); return; }
    const k=G.keys;
    let mx=0,my=0,mh=0;
    if(k.has('KeyW')){ mx+=Math.cos(player.dir); my+=Math.sin(player.dir); }
    if(k.has('KeyS')){ mx-=Math.cos(player.dir); my-=Math.sin(player.dir); }
    if(k.has('KeyD')){ mx+=-Math.sin(player.dir); my+=Math.cos(player.dir); }
    if(k.has('KeyA')){ mx+=Math.sin(player.dir); my-=Math.cos(player.dir); }
    if(k.has('Space')) mh+=1;
    if(k.has('ShiftLeft')||k.has('ShiftRight')) mh-=1;
    const sp=9*dt, m=len(mx,my)||1;
    player.x+=mx/m*sp; player.y+=my/m*sp; player.h+=mh*sp;
    player.width=0; updateEditorAim(); return;
  }
  if(!player.alive) return;
  const cls=CLASSES[player.classId];
  let mx=0,my=0;
  const k=G.keys;
  if(G.demo){
    let target=null, td=1e9;
    for(const b of G.bosses) if(b.alive&&b.engaged){ const d=len(b.x-player.x,b.y-player.y); if(d<td){ td=d; target=b; } }
    if(!target) for(const b of G.bosses) if(b.alive){ const d=len(b.x-player.x,b.y-player.y); if(d<26&&d<td){ td=d; target=b; } }
    if(!target) for(const m of G.mobs) if(m.alive){ const d=len(m.x-player.x,m.y-player.y); if(d<td&&d<26){ td=d; target=m; } }
    if(target){
      const want=Math.atan2(target.y-player.y,target.x-player.x);
      player.dir+=wrapSigned(want-player.dir)*Math.min(1,dt*7);
      if(!(target.def&&target.id)){
        if(td>10){ mx=Math.cos(player.dir); my=Math.sin(player.dir); }
        else { mx=-Math.sin(player.dir)*.5; my=Math.cos(player.dir)*.5; }
      }
      if(G.t>=G.nextShot) tryFire();
    } else { mx=Math.cos(player.dir)*.4; my=Math.sin(player.dir)*.4; }
  } else {
    if(G.touch.x||G.touch.y){
      mx+=-Math.sin(player.dir)*G.touch.x+Math.cos(player.dir)*(-G.touch.y);
      my+=Math.cos(player.dir)*G.touch.x+Math.sin(player.dir)*(-G.touch.y);
    }
    if(k.has('KeyW')||k.has('ArrowUp')){ mx+=Math.cos(player.dir); my+=Math.sin(player.dir); }
    if(k.has('KeyS')||k.has('ArrowDown')){ mx-=Math.cos(player.dir); my-=Math.sin(player.dir); }
    if(k.has('KeyD')){ mx+=-Math.sin(player.dir); my+=Math.cos(player.dir); }
    if(k.has('KeyA')){ mx+=Math.sin(player.dir); my-=Math.cos(player.dir); }
  }
  const mag=len(mx,my);
  player.width=mag>0?1:0;
  let speed=(k.has('ShiftLeft')||k.has('ShiftRight')?5.4:3.5)*cls.speed*(G.ads?.55:1)*(G.crouch?.5:1);
  if(mag>0){ mx/=mag; my/=mag; }
  if(player.dashT>0){ player.dashT-=dt; mx+=player.dashX*2.4; my+=player.dashY*2.4; speed*=1.35; }
  moveEntity(player,mx*speed*dt,my*speed*dt);
  if(mag>0){
    player.walk+=dt*(k.has('ShiftLeft')?13:9);
    if(G.t-(G.nextStep||0)>(k.has('ShiftLeft')?.31:.46)){
      G.nextStep=G.t;
      soundAt('step',player.x-Math.sin(player.dir)*.2,player.y+Math.cos(player.dir)*.2,(player.h||0)+.05);
    }
  }
  if(player.jumpQueued){ if(player.grounded){ player.vh=7.4; player.grounded=false; } player.jumpQueued=0; }
  applyGround(player,dt);
  if(G.t-player.lastDamage>7) player.hp=Math.min(player.maxHp,player.hp+dt*4.5);
  if(G.mouseDown||G.touch.fire) tryFire();
  updateRecall(dt);
}
function dash(){
  if(!player.alive||player.dashCdNow>0||G.mode!=='playing') return;
  const cls=CLASSES[player.classId];
  player.dashT=.18; player.dashCdNow=cls.dashCd;
  player.dashX=Math.cos(player.dir); player.dashY=Math.sin(player.dir);
  particles(player.x,player.y,10,'#79dcff',{speed:3,up:1,size:2});
  tone(240,.14,'triangle',.1,2.2);
}
function useTactical(kind){
  const now=Date.now(), cd=kind==='smoke'?9000:6000;
  if(now<(G.nextTactical||0)){ toast('EQUIPAMENTO TÁTICO EM RECARGA · '+Math.ceil((G.nextTactical-now)/1000)+'s','red'); return; }
  const cp=Math.cos(player.pitch), dx=Math.cos(player.dir)*cp;
  const t=getAimRay(); const dir=Array.isArray(t&&t.dir)?t.dir:[dx,Math.sin(player.pitch),Math.sin(player.dir)*cp];
  G.nextTactical=now+cd;
  netSend({type:'tactical',kind,origin:[+player.x.toFixed(2),+player.y.toFixed(2),+player.h.toFixed(2)],
    target:[+(player.x+dir[0]*18).toFixed(2),+(player.y+dir[1]*18).toFixed(2),+(player.h+dir[2]*18).toFixed(2)],seq:++G.net.seq});
  toast(kind==='smoke'?'💨 GRANADA DE FUMAÇA [X]':'💥 GRANADA DE FRAGMENTAÇÃO [X]','cyan');
  sfx.click();
}
function updateHud(){
  if(G.editorActive){ els.roundScreen.classList.add('hidden'); els.dead.classList.add('hidden'); return; }
  const z=ZONES[zoneAt(player.x,player.y)];
  els.zoneName.textContent=z.name.toUpperCase();
  els.zoneCoords.textContent='SETOR '+Math.floor(player.x)+' · '+Math.floor(player.y)+' · '+z.tag;
  els.miniCoords.textContent=Math.floor(player.x)+' · '+Math.floor(player.y);
  els.fpsHud.textContent=Math.round(G.fps);
  els.modeHud.textContent=G.demo?'DEMO':G.mode==='playing'?'CAMPO':G.mode.toUpperCase();
  if(els.safeZoneBadge){
    const safe=SHARED&&SHARED.isInSafeZone?SHARED.isInSafeZone(player.x,player.y):false;
    els.safeZoneBadge.textContent=safe?'🛡️ ZONA SEGURA · PVP DESATIVADO':'⚔️ FRONTEIRA HOSTIL · PVP ATIVO';
    els.safeZoneBadge.style.color=safe?'#8be08a':'#ff8a3d';
  }
  els.netStatus.textContent=G.modules&&G.modules.network?G.modules.network.formatNetStatus({connected:G.net.connected,players:G.net.roomPlayers||1,ping:G.net.ping,id:G.net.id}):('ONLINE · '+(G.net.roomPlayers||1)+' JOGADORES · '+Math.round(G.net.ping||0)+' ms · '+G.net.id);
  els.netStatus.style.color=G.net.connected?'#8be08a':'#9fb0b4';
  const tac=$('tacticalHud'), tacCd=$('tacticalCd');
  if(tac) tac.style.display=G.mode==='playing'?'':'none';
  if(tacCd){
    const left=Math.max(0,(G.nextTactical||0)-Date.now());
    tacCd.textContent=left?Math.ceil(left/1000)+'s':'PRONTO';
    tacCd.style.color=left?'#fb923c':'#8be08a';
  }
  const evHud=$('worldEventHud');
  if(evHud){
    const ev=G.worldEvent;
    evHud.classList.toggle('hidden',!ev);
    if(ev) evHud.textContent='⚠ '+ev.name+' · '+Math.ceil((ev.left||0)/1000)+'s'+(ev.xpBonus>1?' · +25% XP':'');
  }
  if(G.net.connected){
    const mm=Math.floor(G.net.timeLeft/60), ss=G.net.timeLeft%60;
    els.matchHud.classList.remove('hidden');
    els.matchHud.textContent='SALA '+G.net.room+' · RODADA '+G.net.round+' · '+G.net.state+' · '+(G.net.state==='ROUND_END'?'FIM':mm+':'+String(ss).padStart(2,'0'));
    if(G.net.state==='ROUND_END'){
      els.roundNext.textContent='Próxima rodada em '+G.net.timeLeft+' s';
      if(els.roundScreen.classList.contains('hidden')) els.roundScreen.classList.remove('hidden');
    }
  } else els.matchHud.classList.add('hidden');
  if(G.net.connected){
    els.runHud.classList.remove('hidden');
    const names={core:'NÚCLEO DO COLOSSO',credits:'500 CRÉDITOS',airdrop:'AIRDROP: 3 SUCATAS'};
    els.contractText.textContent='CONTRATO: '+names[G.net.contract]+' · '+G.net.state;
    const b=G.net.backpack,s=G.net.stash;
    els.backpackText.textContent='MOCHILA: '+b.credits+' cr · '+b.cores+' núc · '+b.scrap+' suc';
    els.stashText.textContent='COFRE: '+s.credits+' cr · '+s.cores+' núc · '+s.scrap+' suc';
    const allies=[...G.net.remote.values()].filter(e=>e.kind==='player'&&G.net.squad&&e.squad===G.net.squad).length;
    els.squadText.textContent='ESQUADRÃO: '+(G.net.squad||'—')+' · '+allies+' aliados';
  } else els.runHud.classList.add('hidden');
  els.levelText.textContent='NV '+player.level;
  els.classText.textContent=CLASSES[player.classId].name;
  els.hpText.textContent=Math.ceil(Math.max(0,player.hp))+' / '+player.maxHp;
  els.hpFill.style.width=(clamp(player.hp/player.maxHp,0,1)*100)+'%';
  els.armorText.textContent=Math.ceil(player.armor)+' / '+player.maxArmor;
  els.armorFill.style.width=(clamp(player.armor/player.maxArmor,0,1)*100)+'%';
  const cd=1-clamp(player.dashCdNow/CLASSES[player.classId].dashCd,0,1);
  els.dashFill.style.width=(cd*100)+'%'; els.dashText.textContent=cd>=1?'PRONTO':Math.round(cd*100)+'%';
  const need=xpNeed(player.level);
  els.xpText.textContent=player.xp+' / '+need;
  els.xpFill.style.width=(clamp(player.xp/need,0,1)*100)+'%';
  const w=WEAPONS[G.wi], a=G.ammo[G.wi];
  els.weaponName.textContent=w.name; els.weaponType.textContent=w.type;
  const ammoKey=a.mag+'/'+a.reserve;
  if(G.lastAmmoKey!==ammoKey){ G.lastAmmoKey=ammoKey; els.ammoLine.innerHTML=a.mag+' <span>/ '+a.reserve+'</span>'; }
  if(G.lastWeaponSlot!==G.wi){ G.lastWeaponSlot=G.wi; [...els.slots.children].forEach((s,i)=>s.classList.toggle('on',i===G.wi)); }
  els.reloadFill.style.width=G.reloadT>0?((1-G.reloadT/G.reloadTotal)*100)+'%':'0%';
  els.vignette.style.opacity=(.2+clamp(1-player.hp/player.maxHp,0,1)*.55).toFixed(2);
  if(!G.bountyRows||G.bountyRows.length!==G.bosses.length){
    els.bountyList.replaceChildren(); G.bountyRows=[];
    for(const b of G.bosses){
      const d=document.createElement('div');
      const pip=document.createElement('i'); pip.className='pip';
      const nm=document.createElement('span'); nm.className='nm'; nm.textContent=b.name;
      const st=document.createElement('span'); st.className='st';
      d.append(pip,nm,st); els.bountyList.append(d); G.bountyRows.push({d,st,b});
    }
  }
  for(const row of G.bountyRows){
    const b=row.b;
    row.d.className='bounty'+(b.engaged?' live':!b.alive?' done':'');
    const st=!b.alive?'OK':b.engaged?'ATIVO':'NV '+(b.def?b.def.zone*4+12:12);
    if(row.st.textContent!==st) row.st.textContent=st;
  }
  let engaged=G.bosses.find(b=>b.engaged&&b.alive);
  document.body.classList.toggle('boss-on',!!engaged);
  if(engaged){
    els.bossbar.classList.remove('hidden');
    els.bossName.textContent=engaged.name; els.bossTitle.textContent=engaged.title;
    els.bossHpText.textContent=Math.max(0,Math.ceil(engaged.hp))+' / '+engaged.maxHp;
    els.bossFill.style.width=(clamp(engaged.hp/engaged.maxHp,0,1)*100)+'%';
    els.bossPhase.textContent='FASE '+['I','II','III'][engaged.phase-1]+' · '+engaged.def.style.toUpperCase();
  } else els.bossbar.classList.add('hidden');
  if(G.net.extract){
    els.prompt.classList.remove('hidden');
    const left=Math.max(0,Math.ceil(G.net.extract.left));
    els.promptText.textContent='EXTRAINDO · '+left+'s — PERMANEÇA NA BALIZA';
    els.promptBar.style.display='block';
    els.promptBar.firstChild.style.width=(clamp(left/15,0,1)*100)+'%';
  } else if(player.recallActive){
    els.prompt.classList.remove('hidden'); els.promptText.textContent='RETORNO EM ANDAMENTO — NÃO SE MOVA';
    els.promptBar.style.display='block'; els.promptBar.firstChild.style.width=(player.recall/6*100)+'%';
  } else {
    let near=null,bd=2.6;
    for(const o of G.obelisks){ const d=len(o.x-player.x,o.y-player.y); if(d<bd){ bd=d; near=o; } }
    let hint=null;
    if(G.net.connected){
      G.nearVehicle=null;
      if(G.net.extracts.some(e=>Math.hypot(e.x-player.x,e.y-player.y)<4.5)) hint='[E] INICIAR EXTRAÇÃO';
      else if(G.net.corpses.some(c=>Math.hypot(c.x-player.x,c.y-player.y)<3.5)) hint='[E] SAQUEAR SACO DE LOOT';
      else if(G.net.boxes.some(b=>!b.opened&&Math.hypot(b.x-player.x,b.y-player.y)<3)) hint='COFRE: PERMANEÇA 3s PARA ABRIR';
      if(G.vehicle&&G.vehicles.get(G.vehicle)) hint='[E] SAIR DO VEÍCULO · [ESPAÇO] FREAR/BUZINAR';
      else {
        for(const v of G.vehicles.values()){
          if(v.destroyed||v.driver&&v.driver!==G.net.id) continue;
          if(Math.hypot(v.x-player.x,v.y-player.y)<3.2){ G.nearVehicle=v.id; hint='[E] DIRIGIR VEÍCULO · HP '+Math.ceil(v.hp)+'/'+v.maxHp; break; }
        }
      }
    }
    if(hint&&G.mode==='playing'){ els.prompt.classList.remove('hidden'); els.promptText.textContent=hint; els.promptBar.style.display='none'; }
    else if(near&&G.mode==='playing'){ els.prompt.classList.remove('hidden'); els.promptText.textContent='[E] SINTONIZAR OBELISCO'; els.promptBar.style.display='none'; }
    else els.prompt.classList.add('hidden');
  }
  drawMinimap(); drawCompass();
}
function drawMinimap(){
  const c=els.minimap.getContext('2d'), S=168, scale=2.4, tiles=S/scale, src=tiles*4;
  const sx=clamp((player.x-tiles/2)*4,0,MW*4-src), sy=clamp((player.y-tiles/2)*4,0,MH*4-src);
  c.drawImage(G.mapTiles,sx,sy,src,src,0,0,S,S);
  c.fillStyle='rgba(8,14,18,.25)'; c.fillRect(0,0,S,S);
  const px=(player.x-tiles/2)*4-sx, py=(player.y-tiles/2)*4-sy;
  const mapPt=(x,y)=>({x:x/4-sx/4*scale,y:y/4-sy/4*scale});
  for(const o of G.obelisks){ const p=mapPt(o.x*4,o.y*4); c.fillStyle='#ffd23f'; c.fillRect(p.x-2,p.y-2,4,4); }
  for(const b of G.bots){ const p=mapPt(b.x*4,b.y*4); c.fillStyle=b.color; c.fillRect(p.x-1.5,p.y-1.5,3,3); }
  for(const b of G.bosses) if(b.alive){ const p=mapPt(b.x*4,b.y*4); c.beginPath(); c.arc(p.x,p.y,4,0,TAU); c.fillStyle=b.engaged?'#ff3b30':b.def.color; c.fill(); c.strokeStyle='#0b1116'; c.lineWidth=1; c.stroke(); }
  if(G.waypoint){ const p=mapPt(G.waypoint.x*4,G.waypoint.y*4); c.strokeStyle='#ffffff'; c.lineWidth=2; c.beginPath(); c.arc(p.x,p.y,6,0,TAU); c.stroke(); }
  c.save(); c.translate(px*scale/4,py*scale/4); c.rotate(player.dir+Math.PI/2);
  c.fillStyle='#fff8e9'; c.strokeStyle='#0b1116'; c.lineWidth=2;
  c.beginPath(); c.moveTo(0,-7); c.lineTo(5,5); c.lineTo(0,2); c.lineTo(-5,5); c.closePath(); c.fill(); c.stroke(); c.restore();
}
function compassLabel(a){ const i=Math.round(wrap(a)/(Math.PI/2))%4; return ['E','S','W','N'][i]; }
function drawCompass(){
  const c=els.compass.getContext('2d'), W=els.compass.width, H=els.compass.height;
  c.clearRect(0,0,W,H); c.fillStyle='rgba(8,14,18,.6)'; c.fillRect(0,0,W,H);
  c.strokeStyle='rgba(255,248,233,.35)'; c.lineWidth=2; c.beginPath(); c.moveTo(0,H*.66); c.lineTo(W,H*.66); c.stroke();
  for(let deg=-180;deg<=180;deg+=15){
    const a=deg*Math.PI/180, x=W/2+a*112;
    if(x<0||x>W) continue;
    const major=deg%45===0;
    c.strokeStyle=major?'#ffd23f':'#8d9b9e'; c.lineWidth=major?3:2;
    c.beginPath(); c.moveTo(x,H*.34); c.lineTo(x,H*.66); c.stroke();
    if(major){ c.font='bold 18px "JetBrains Mono", monospace'; c.textAlign='center'; c.fillStyle='#fff8e9'; c.fillText(compassLabel(player.dir+a),x,H*.28); }
  }
  for(const p of G.pings){
    const a=wrapSigned(Math.atan2(p.y-player.y,p.x-player.x)-player.dir), x=W/2+a*112;
    if(x>0&&x<W){ c.fillStyle='#ffd23f'; c.fillRect(x-3,H*.6,6,6); }
  }
  if(G.net.airdrop){
    const a=wrapSigned(Math.atan2(G.net.airdrop.y-player.y,G.net.airdrop.x-player.x)-player.dir), x=W/2+a*112;
    if(x>0&&x<W){ c.fillStyle='#ffd23f'; c.beginPath(); c.moveTo(x,H*.66); c.lineTo(x-9,H*.92); c.lineTo(x+9,H*.92); c.closePath(); c.fill(); }
  }
  for(const ex of G.net.extracts){
    const a=wrapSigned(Math.atan2(ex.y-player.y,ex.x-player.x)-player.dir), x=W/2+a*112;
    if(x>0&&x<W){ c.fillStyle='#8be08a'; c.beginPath(); c.moveTo(x,H*.68); c.lineTo(x-8,H*.9); c.lineTo(x+8,H*.9); c.closePath(); c.fill(); }
  }
  if(G.waypoint){
    const a=wrapSigned(Math.atan2(G.waypoint.y-player.y,G.waypoint.x-player.x)-player.dir), x=W/2+a*112;
    if(x>0&&x<W){ c.fillStyle='#79dcff'; c.beginPath(); c.moveTo(x,H*.72); c.lineTo(x-9,H*.94); c.lineTo(x+9,H*.94); c.closePath(); c.fill(); }
  }
  c.fillStyle='#ffd23f'; c.beginPath(); c.moveTo(W/2,H); c.lineTo(W/2-10,H*.8); c.lineTo(W/2+10,H*.8); c.closePath(); c.fill();
}
function drawWorldMap(){
  const c=els.worldmap.getContext('2d'), S=576;
  c.drawImage(G.mapBase,0,0,S,S);
  for(const o of G.obelisks){ c.fillStyle='#ffd23f'; c.fillRect(o.x*4-3,o.y*4-3,6,6); }
  for(const b of G.bots){ c.fillStyle=b.color; c.fillRect(b.x*4-2,b.y*4-2,4,4); }
  for(const b of G.bosses){ c.beginPath(); c.arc(b.x*4,b.y*4,7,0,TAU); c.fillStyle=b.alive?b.def.color:'#8be08a'; c.fill(); c.strokeStyle='#0b1116'; c.lineWidth=2; c.stroke(); }
  c.beginPath(); c.arc(player.x*4,player.y*4,7,0,TAU); c.fillStyle='#fff8e9'; c.fill(); c.strokeStyle='#0b1116'; c.lineWidth=2; c.stroke();
  if(G.waypoint){ c.strokeStyle='#79dcff'; c.lineWidth=3; c.beginPath(); c.arc(G.waypoint.x*4,G.waypoint.y*4,10,0,TAU); c.stroke(); }
}
function diagSnapshot(){
  let mem=0;
  try{ if(performance.memory) mem=performance.memory.usedJSHeapSize; }catch(e){}
  return {
    version:VERSION,build:BUILD,updated:new Date().toISOString(),mode:G.mode,demo:G.demo,
    fps:Math.round(G.fps*10)/10,frameMs:Math.round(G.frameMs*100)/100,renderMs:Math.round(G.renderMs*100)/100,updateMs:Math.round(G.updateMs*100)/100,
    drawCalls:T3.renderer?T3.renderer.info.render.calls:0,triangles:T3.renderer?T3.renderer.info.render.triangles:0,renderer:T3.babylon?'babylon':'three',
    pitch:Math.round(player.pitch*100)/100,canvas:[G.W,G.H],quality:G.quality,
    settings:{sens:G.sens,fov:Math.round(G.fov*180/Math.PI),volume:G.volume},spectate:G.spectateId,
    three:T3.renderer?{calls:T3.renderer.info.render.calls,triangles:T3.renderer.info.render.triangles,geometries:T3.renderer.info.memory.geometries}:null,
    babylon:T3.babylon?T3.babylon.debug():null,
    entities:{mobs:G.mobs.filter(m=>m.alive).length,bots:G.bots.length,bosses:G.bosses.filter(b=>b.alive).length,projectiles:G.projectiles.length,particles:G.particles.length,pickups:G.pickups.length},
    player:{x:Math.round(player.x*10)/10,y:Math.round(player.y*10)/10,zone:ZONES[zoneAt(player.x,player.y)].name,hp:Math.ceil(player.hp),armor:Math.ceil(player.armor),level:player.level,xp:player.xp,kills:player.kills,deaths:player.deaths},
    progress:{credits:save.credits,cores:save.cores,bossKills:{...save.bossKills},zones:[...G.zonesSeen],obelisks:[...G.obelisksSeen],playtime:Math.round(G.playtime)},
    audio:!!audio,sound:G.sound,pointerLock:document.pointerLockElement===els.game,memoryBytes:mem,errors:[...G.errors],
    net:{connected:G.net.connected,id:G.net.id,url:G.net.url,room:G.net.room,state:G.net.state,round:G.net.round,timeLeft:G.net.timeLeft,remote:G.net.remote.size,players:G.net.roomPlayers,ping:G.net.ping,buffer:G.net.buf.length}
  };
}
function updateDiag(){
  if(G.mode!=='diag') return;
  const d=diagSnapshot(), rows=[];
  const add=(k,v)=>rows.push('<div class="kv"><span>'+k+'</span><span>'+v+'</span></div>');
  add('versão / build',VERSION+' · '+BUILD);
  add('modo / demo',d.mode+' / '+(d.demo?'sim':'não'));
  add('fps / frame',d.fps+' / '+d.frameMs+' ms');
  add('update / render',d.updateMs+' / '+d.renderMs+' ms');
  add('renderizador','Three.js'+(d.drawCalls?' · '+d.drawCalls+' calls / '+d.triangles+' tris':''));
  add('draw calls',d.drawCalls);
  add('triângulos',d.triangles);
  add('inclinação da câmera',d.pitch+' rad');
  add('canvas / passo',d.canvas.join('×')+' / '+d.step+' px');
  add('qualidade',d.quality);
  add('sens / fov / volume',d.settings.sens+' / '+d.settings.fov+'° / '+Math.round(d.settings.volume*100)+'%');
  add('espectador',d.spectate||'desligado');
  add('entidades',d.entities.mobs+' mobs · '+d.entities.bots+' bots · '+d.entities.bosses+' chefes');
  add('projéteis / partículas',d.entities.projectiles+' / '+d.entities.particles);
  add('setor / pos',d.player.zone+' · '+d.player.x+', '+d.player.y);
  add('vida / armadura',d.player.hp+' / '+d.player.armor);
  add('nível / xp',d.player.level+' · '+d.player.xp);
  add('abates / mortes',d.player.kills+' / '+d.player.deaths);
  add('créditos / núcleos',d.progress.credits+' / '+d.progress.cores);
  add('tempo de jogo',Math.floor(d.progress.playtime/60)+' min');
  add('áudio / ponteiro',(d.audio?'WebAudio':'off')+' / '+(d.pointerLock?'travado':'livre'));
  add('memória JS',d.memoryBytes?Math.round(d.memoryBytes/1048576)+' MB':'n/d');
  add('rede',d.net.connected?'ONLINE '+d.net.id+' · sala '+d.net.room+' · '+d.net.remote+' remotos':'offline');
  add('rodada',d.net.round+' · '+d.net.state+' · '+d.net.timeLeft+' s');
  add('erros',d.errors.length?d.errors.slice(-2).join(' | '):'nenhum');
  els.telemetry.innerHTML=rows.join('');
}
function updateWorld(dt){
  G.t+=dt;
  if(G.mode==='playing'||G.mode==='demo') G.playtime+=dt;
  if(G.mode==='playing'||G.mode==='demo'||G.mode==='lobby'||G.mode==='editor'){
    updatePlayer(dt); updateMobs(dt); updateBots(dt); updateBosses(dt);
    eachLocalEntity(e=>{ if(e.alive) applyGround(e,dt); });
    updateProjectiles(dt); updatePickups(dt); updateEffects(dt); updateDiscovery();
    if(G.mode==='lobby') player.dir+=dt*.055;
    if(G.t-G.lastSave>8){ G.lastSave=G.t; storeSave(); }
  } else { updateEffects(dt); }
  if(G.mode==='dead'&&(G.deadAt||0)>0){
    els.respawnTimer.textContent=Math.max(0,Math.ceil(G.deadAt+4-G.t));
    if(G.t>=G.deadAt+4) respawn();
  }
}
const playerToken=(()=>{
  try{
    let t=localStorage.getItem('rp-token');
    if(!t){ t=(crypto&&crypto.randomUUID?crypto.randomUUID():'rp-'+Date.now().toString(36)+Math.random().toString(36).slice(2)); localStorage.setItem('rp-token',t); }
    return t;
  }catch(e){ return 'fc-anon'; }
})();
const APP_PREFIX=location.pathname.startsWith('/fps')?'/fps':'';
function apiBase(){ return APP_PREFIX+'/api'; }
function adminHeaders(extra){
  const h={...(extra||{})};
  if(G.isAdmin){
    const k=(()=>{ try{ return sessionStorage.getItem('rataria_admin_key')||''; }catch(e){ return ''; } })()||adminKey();
    if(k) h['x-admin-key']=k;
  }
  return h;
}
function isSkinUnlocked(id){
  if(G.isAdmin) return true;
  const st=G.net.stash||{};
  return (st.unlockedSkins||[]).includes('*')||(st.unlockedSkins||[]).includes(id)||!((PLAYER_SKINS.find(s=>s.id===id)||G.skins[id]||{}).price);
}
function assetUrl(p){
  const rel=String(p||'').replace(/^\.?\//,'');
  return APP_PREFIX+'/'+rel;
}
async function fetchLobbyData(){
  try{
    const [rr,qr]=await Promise.all([fetch(apiBase()+'/rooms',{cache:'no-store'}),fetch(apiBase()+'/ranking?limit=6',{cache:'no-store'})]);
    const roomsData=await rr.json(), rankData=await qr.json();
    els.roomList.replaceChildren();
    if(!roomsData.rooms||!roomsData.rooms.length){
      els.roomList.textContent='Nenhuma sala online.';
    } else for(const r of roomsData.rooms){
      const d=document.createElement('div'); d.className='roomRow';
      const label=document.createElement('span'); label.textContent=r.id+' · '+r.players+'/'+(r.maxPlayers||8)+' · '+r.state+' '+(r.timeLeft||'')+'s';
      const btn=document.createElement('button'); btn.type='button'; btn.textContent='ENTRAR';
      btn.addEventListener('click',()=>{ els.roomName.value=r.id; sfx.click(); toast('SALA '+r.id,'cyan'); });
      d.append(label,btn); els.roomList.append(d);
    }
    els.rankList.replaceChildren();
    if(!rankData.players||!rankData.players.length) els.rankList.textContent='Sem registros ainda.';
    else rankData.players.forEach((p,i)=>{
      const d=document.createElement('div'); d.className='rankRow';
      const n=document.createElement('span'); n.textContent=(i+1)+'. '+p.name;
      const v=document.createElement('b'); v.textContent=p.kills+'K / '+p.wins+'V';
      d.append(n,v); els.rankList.append(d);
    });
  }catch(e){ if(Math.random()<.1) pushError('api: '+e.message); }
}
function prefillFromInvite(){
  const q=new URLSearchParams(location.search);
  if(q.get('room')) els.roomName.value=q.get('room').slice(0,20);
  if(q.get('squad')) els.squadInput.value=q.get('squad').slice(0,12);
}
function netJoin(force){
  const o={name:player.name||'OPERADOR',model:player.modelId||'padrao',
    room:(els.roomName.value||'geral').trim().replace(/[^a-zA-Z0-9_-]/g,'').slice(0,20)||'geral',
    token:playerToken,contract:els.contractSelect.value,skinId:els.lobbySkin.value,
    adminKey:G.isAdmin?(()=>{ try{ return sessionStorage.getItem('rataria_admin_key')||''; }catch(e){ return ''; } })():'',
    mods:G.net.mods||[],squad:(els.squadInput.value||'').trim().replace(/[^a-zA-Z0-9_-]/g,'').slice(0,12)};
  const sig=[o.name,o.model,o.room,o.contract,o.skinId,o.squad].join('|');
  if(!force&&G.net.joinSig===sig) return;
  G.net.joinSig=sig;
  netSend({type:'join',...o});
}
function netUrl(){
  const q=new URLSearchParams(location.search);
  if(q.get('ws')) return q.get('ws');
  const proto=location.protocol==='https:'?'wss:':'ws:';
  return proto+'//'+location.host+APP_PREFIX+'/ws';
}
function connectNet(){
  if(G.net.ws&&(G.net.ws.readyState===0||G.net.ws.readyState===1)) return;
  const url=netUrl(); G.net.url=url;
  try{
    const ws=new WebSocket(url); G.net.ws=ws;
    ws.addEventListener('open',()=>{ G.net.connected=true; addFeed('sys','Conectado ao servidor autoritativo.'); toast('ONLINE','green'); });
    ws.addEventListener('close',()=>{ G.net.connected=false; G.net.remote.clear(); G.net.mobs.clear(); addFeed('sys','Servidor desconectado — modo local.'); scheduleReconnect(); });
    ws.addEventListener('error',()=>{ G.net.connected=false; pushError('ws: conexão falhou'); });
    ws.addEventListener('message',ev=>netMessage(ev.data));
  }catch(e){ G.net.connected=false; pushError('ws: '+e.message); }
}
function scheduleReconnect(){
  if(G.net.retryT) return;
  if(!['playing','paused','map','diag','settings','demo'].includes(G.mode)) return;
  G.net.retryT=setTimeout(()=>{ G.net.retryT=0; connectNet(); },2500);
}
function netSend(obj){
  if(G.net.connected&&G.net.ws&&G.net.ws.readyState===1) G.net.ws.send(JSON.stringify(obj));
}
function netMessage(raw){
  let msg; try{ msg=JSON.parse(raw); }catch(e){ return; }
  if(msg.type==='welcome'){
    if(msg.isAdmin) G.isAdmin=true;
    G.net.id=msg.id; G.net.room=msg.room||G.net.room; G.net.state=msg.state||'WAITING'; G.net.round=msg.round||0;
    if(msg.spawn){ player.x=player.x0=msg.spawn.x; player.y=player.y0=msg.spawn.y; player.h=msg.spawn.h; }
    if(msg.mapObjects) setMapObjects(msg.mapObjects);
    if(msg.stash) G.net.stash=msg.stash;
    if(msg.backpack) G.net.backpack=msg.backpack;
    if(msg.contract) G.net.contract=msg.contract;
    if(msg.skinId) player.skinId=msg.skinId;
    if(msg.mods) G.net.mods=msg.mods;
    if(msg.squad) G.net.squad=msg.squad;
    G.net.airdrop=msg.airdrop||null;
    if(msg.extracts) G.net.extracts=msg.extracts;
    if(msg.entitySkins){ G.entitySkins=msg.entitySkins; for(const [k,s] of Object.entries(G.entitySkins)) G.skins[s.skinId]={...(G.skins[s.skinId]||{}),...s,id:s.skinId,imported:true}; }
    if(msg.customEntities) G.customEntities=msg.customEntities;
    if(msg.customWeapons) syncCustomWeapons(msg.customWeapons);
    if(msg.weaponSkins) G.weaponSkins=msg.weaponSkins;
    if(msg.modelInfo){ G.modelInfo=msg.modelInfo; if(SHARED) SHARED.invalidateCache(); for(const [id,m] of Object.entries(G.modelInfo)){ if(G.models[id]) G.models[id].bounds=G.models[id].bounds||m.bounds; } }
    if(msg.mechanics) G.mechanics=msg.mechanics;
    if(msg.mechanicPresets) G.mechanicPresets=msg.mechanicPresets;
    if(msg.vehicles) for(const v of msg.vehicles) G.vehicles.set(v.id,v);
    if(msg.challenges) G.net.challengeDone=msg.challenges;
    if(msg.weaponStats) G.net.challengeProgress=msg.weaponStats;
    netJoin(true);
  } else if(msg.type==='snapshot'){
    G.net.buf.push({t:performance.now(),data:msg});
    if(G.net.buf.length>5) G.net.buf.shift();
    G.net.room=msg.room; G.net.state=msg.state; G.net.round=msg.round; G.net.timeLeft=msg.timeLeft||0;
    G.net.roomPlayers=msg.count||(msg.players?msg.players.length:1);
    G.net.corpses=msg.corpses||[]; G.net.boxes=msg.boxes||[]; G.net.extracts=msg.extracts||[]; G.net.airdrop=msg.airdrop||null;
    G.worldEvent=msg.worldEvent||null;
    if(T3.babylon&&T3.babylon.setWorldEvent) T3.babylon.setWorldEvent(G.worldEvent);
    if(msg.vehicles) for(const v of msg.vehicles) G.vehicles.set(v.id,v);
    const me=msg.players.find(p=>p.id===G.net.id);
    if(me){ G.net.backpack=me.backpack||G.net.backpack; G.net.contract=me.contract||G.net.contract; G.net.extract=me.extract||null; G.net.mods=me.mods||G.net.mods; G.net.squad=me.squad||''; }
    for(const [list,kind] of [[msg.players,'player'],[msg.mobs,'mob'],[msg.bosses,'boss'],[msg.custom,'custom']]){
      for(const s of list||[]){
        if(s.id===G.net.id) continue;
        const e=netRemoteEntity(s.id,kind,s);
        if(s.squad) e.squad=s.squad;
        if(s.name) e.name=s.name;
      }
    }
    if(msg.state==='ACTIVE'&&!els.roundScreen.classList.contains('hidden')) els.roundScreen.classList.add('hidden');
  } else if(msg.type==='event'){
    netEvent(msg);
  } else if(msg.type==='weaponsUpdated'){
    syncCustomWeapons(msg.customWeapons||[]);
    G.weaponSkins=msg.weaponSkins||{};
    refreshWeaponStudio(); applyWeaponSkinModel(G.wi); toast('ARMAS SINCRONIZADAS','cyan');
  } else if(msg.type==='stats'){
    if(msg.isAdmin) G.isAdmin=true;
    G.net.stats=msg.stats;
    if(msg.spawn){ player.x=player.x0=msg.spawn.x; player.y=player.y0=msg.spawn.y; player.h=msg.spawn.h; }
    if(msg.stash) G.net.stash=msg.stash;
    if(msg.backpack) G.net.backpack=msg.backpack;
    if(msg.contract) G.net.contract=msg.contract;
    if(msg.skinId) player.skinId=msg.skinId;
    if(msg.mods) G.net.mods=msg.mods;
    if(msg.squad) G.net.squad=msg.squad;
  } else if(msg.type==='loot'){
    G.net.backpack=msg.loot;
    addFeed('loot','Mochila: '+msg.loot.credits+' créditos · '+msg.loot.cores+' núcleos · '+msg.loot.scrap+' sucatas.');
  } else if(msg.type==='extracted'){
    G.net.stash=msg.stash; G.net.backpack={credits:0,cores:0,scrap:0};
    els.extractSummary.innerHTML='';
    for(const line of [
      'Créditos: '+msg.loot.credits,
      'Núcleos de Domínio: '+msg.loot.cores,
      'Sucatas raras: '+msg.loot.scrap,
      'Bônus de contrato ('+msg.contract+'): '+msg.bonus+' XP',
      'Cofre agora: '+msg.stash.credits+' créditos · '+msg.stash.cores+' núcleos · '+msg.stash.scrap+' sucatas'
    ]){ const d=document.createElement('div'); d.textContent=line; els.extractSummary.append(d); }
    els.extractScreen.classList.remove('hidden');
    sfx.level();
  } else if(msg.type==='extractCancel'){
    G.net.extract=null; toast('EXTRAÇÃO CANCELADA: '+msg.reason,'red');
  } else if(msg.type==='pong'){
    G.net.ping=G.ping?G.ping.ack(msg.t):Math.max(0,Math.round(performance.now()-(Number(msg.t)||performance.now())));
  } else if(msg.type==='error'){
    if(msg.error) addFeed('sys','Servidor: '+msg.error);
  } else if(msg.type==='notice'){
    if(msg.text){ toast(msg.text,'gold'); addFeed('sys',msg.text); }
  } else if(msg.type==='toast'){
    if(msg.text) toast(msg.text,msg.tone||'cyan');
  }
}
function netEvent(ev){
  if(ev.kind==='vehicleEnter'){
    if(ev.driver===G.net.id){ G.vehicle=ev.id; toast('DIRIGINDO · WASD / ESPAÇO / E','green'); }
    else if(ev.driver) addFeed('war',ev.name+' entrou em um veículo.');
  } else if(ev.kind==='vehicleExit'){
    if(ev.driver===G.net.id){ G.vehicle=null; G.vehicleInput={}; }
  } else if(ev.kind==='vehicleHorn'){
    soundAt('impact',ev.x,ev.y,ev.z); particles(ev.x,ev.y,12,'#ffd23f',{speed:4,up:3,size:3});
  } else if(ev.kind==='vehicleDestroyed'){
    if(ev.x!==undefined){ particles(ev.x,ev.y,40,'#ff8a3d',{speed:10,up:12,size:6}); soundAt('roar',ev.x,ev.y,ev.z); }
    addFeed('war',ev.text||'Veículo destruído.');
  } else if(ev.kind==='impact'){
    const colors={metal:'#ffd23f',stone:'#8d8f96',wood:'#b3925d',ice:'#b9efff'};
    if(ev.x!==undefined) particles(ev.x,ev.y,12,colors[ev.surface]||'#8d8f96',{speed:5,up:3,size:3});
    soundAt('impact',ev.x,ev.y,ev.z);
    const v=G.vehicles.get(ev.id);
    if(ev.hp!==undefined&&v){ v.hp=ev.hp; if(v.hp/v.maxHp<.3&&!v.smoking){ v.smoking=true; addFeed('war','Veículo com fumaça — integridade crítica.'); } }
  } else if(ev.kind==='mechanicsUpdated'){
    toast('MECÂNICAS ATUALIZADAS','cyan');
  } else if(ev.kind==='challengeComplete'){
    toast('DESAFIO CONCLUÍDO','green'); addFeed('sys',ev.text||'Desafio de arma concluído.');
    if(G.mode==='lobby') refreshChallenges();
  } else if(ev.kind==='chat'){
    if(ev.from!==G.net.id) addFeed(ev.channel==='squad'?'war':'world','['+(ev.channel==='squad'?'ESQ':'SALA')+'] '+ev.name+': '+ev.text);
  } else if(ev.kind==='ping3d'){
    G.pings.push({x:ev.x,y:ev.y,z:ev.z,label:ev.label,name:ev.name,life:12,max:12});
    if(G.pings.length>8) G.pings.shift();
    addFeed('war',ev.text||'Ping tático: '+ev.label);
    soundAt('pickup',ev.x,ev.y,ev.z);
  } else if(ev.kind==='airdropSpawn'){
    toast('AIRDROP ORBITAL','gold'); addFeed('war',ev.text||'Airdrop detectado.');
    if(ev.x!==undefined) soundAt('roar',ev.x,ev.y,ev.z);
  } else if(ev.kind==='airdropOpened'){
    addFeed('loot',ev.text||'Airdrop saqueado.');
    if(ev.x!==undefined) particles(ev.x,ev.y,40,'#ffd23f',{speed:8,up:10,size:5});
  } else if(ev.kind==='airdropExpired'){
    addFeed('war',ev.text||'Airdrop expirado.');
  } else if(ev.kind==='rankUp'){
    toast('PATENTE: '+(ev.rank||'—'),'green'); addFeed('sys',ev.text||'Patente alcançada.');
    if(G.net.factions) refreshFactions();
  } else if(ev.kind==='extractStart'){
    toast('EXTRAÇÃO ATIVA: '+ev.name,'gold'); addFeed('war','Alerta de extração: '+ev.text);
    soundAt('pickup',ev.x,ev.y,ev.z);
  } else if(ev.kind==='corpseDropped'){
    addFeed('war',ev.text||'Saco de loot no chão.');
    if(ev.x!==undefined) particles(ev.x,ev.y,12,'#ffd23f',{speed:3,up:3,size:3});
  } else if(ev.kind==='boxOpened'){
    addFeed('loot',ev.text||'Cofre aberto.');
    soundAt('impact',ev.x,ev.y,ev.z);
    if(ev.x!==undefined) particles(ev.x,ev.y,18,'#ffd23f',{speed:4,up:4,size:4});
  } else if(ev.kind==='extracted'){
    if(ev.id!==G.net.id) addFeed('war',ev.text||'Jogador extraiu.');
  } else if(ev.kind==='skinsUpdated'){
    toast(ev.text||'SKINS ATUALIZADAS','cyan');
    refreshSkinList().catch(()=>{});
    if(G.mode==='editor') refreshSkinGallery();
  } else if(ev.kind==='mapUpdated'){
    if(ev.objects){ setMapObjects(ev.objects); toast('MAPA SINCRONIZADO','cyan'); addFeed('sys','Mapa atualizado pelo servidor.'); }
  } else if(ev.kind==='shot'){
    if(ev.shooter!==G.net.id){
      soundAt(ev.weapon==='shot'?'impact':'shot',ev.x,ev.y,ev.z);
      G.net.remoteShots=(G.net.remoteShots||0)+1;
      if(Array.isArray(ev.dir)){
        const d=ev.dir, len=Math.hypot(d[0],d[1],d[2])||1;
        const t= Math.min(60, 60/len);
        G.tracers.push({x1:ev.x,y1:ev.y,z1:(ev.z||0)+.05,
          x2:ev.x+d[0]/len*t,y2:ev.y+d[1]/len*t,z2:(ev.z||0)+d[2]/len*t,
          color:'#ffd23f',life:.14,max:.14});
        if(G.tracers.length>80) G.tracers.shift();
      }
    }
  } else if(ev.kind==='kill'){
    addFeed('war',ev.text||('Abate: '+ev.killer+' → '+ev.victim));
    if(ev.victim===G.net.id) toast('VOCÊ FOI ABATIDO','red');
  } else if(ev.kind==='hitConfirm'){
    if(ev.shooter===G.net.id){
      player.hitT=.2; player.critT=(ev.headshot||ev.damage>60)?.2:0;
      if(ev.headshot) sfx.crit(); else sfx.hit();
      if(ev.headshot) toast('HEADSHOT','gold');
    }
    if(ev.x!==undefined){ particles(ev.x,ev.y,8,'#ffd23f',{speed:3,up:2,size:3}); soundAt('impact',ev.x,ev.y,ev.z); }
  } else if(ev.kind==='damage'){
    if(ev.target===G.net.id){
      const dx=(ev.x===undefined?0:ev.x-player.x), dy=(ev.y===undefined?0:ev.y-player.y);
      G.net.damageInd.push({angle:wrapSigned(Math.atan2(dy,dx)-player.dir),life:1,max:1});
      if(G.net.damageInd.length>6) G.net.damageInd.shift();
    }
  } else if(ev.kind==='roundStart'){
    const sp=ev.spawns&&ev.spawns[G.net.id];
    if(sp){ player.x=player.x0=sp.x; player.y=player.y0=sp.y; player.h=sp.h; }
    toast(ev.text||('RODADA '+ev.round),'gold'); addFeed('sys','Rodada '+ev.round+' iniciada.'); els.roundScreen.classList.add('hidden'); sfx.level();
  } else if(ev.kind==='roundEnd'){
    G.net.lastScore=ev.score||[];
    els.roundTitle.textContent='RODADA '+(ev.round||G.net.round)+' — FIM';
    els.roundBody.replaceChildren();
    for(const s of G.net.lastScore){
      const tr=document.createElement('tr');
      for(const v of [s.name,s.kills,s.deaths]){ const td=document.createElement('td'); td.textContent=v; tr.append(td); }
      els.roundBody.append(tr);
    }
    els.roundNext.textContent='Próxima rodada em instantes…';
    els.roundScreen.classList.remove('hidden');
  } else if(ev.kind==='bossRotation'){
    toast('CHEFE: '+(ev.name||'?'),'red'); addFeed('war',ev.text||'Novo chefe na rodada.');
    soundAt('roar',34,36,terrainHeight(34,36)+1.5);
  } else if(ev.kind==='bossAttack'){
    addFeed('war',ev.text||'Chefe atacou.');
    const x=ev.x===undefined?34:ev.x, y=ev.y===undefined?36:ev.y, z=ev.z===undefined?1:ev.z;
    soundAt('roar',x,y,z);
    const col=ev.ability==='iceNova'?'#79dcff':ev.ability==='volley'?'#b58cff':'#ff8a3d';
    particles(x,y,26,col,{speed:6,up:4,size:4});
    if(ev.ability==='shockwave'||ev.ability==='quake') G.shake=Math.max(G.shake,2.4);
  } else if(ev.kind==='tactical'){
    if(T3.babylon&&T3.babylon.spawnProjectile) T3.babylon.spawnProjectile(ev.ability,ev.x,ev.y,ev.z,ev.fuse);
    if(ev.shooter===G.net.id) toast((ev.ability==='smoke'?'FUMAÇA':'GRANADA')+' LANÇADA · '+Math.round((ev.fuse||.5)*1000)+' ms','cyan');
  } else if(ev.kind==='explosion'){
    particles(ev.x,ev.y,ev.z||terrainHeight(ev.x,ev.y),ev.ability==='smoke'?'#9fb4c4':'#ff8a3d',{speed:9,up:6,size:6});
    if(T3.babylon&&T3.babylon.spawnExplosion) T3.babylon.spawnExplosion(ev.x,ev.y,ev.z,ev.ability,ev.radius);
    soundAt('roar',ev.x,ev.y,(ev.z||0)+1);
    if(ev.shooter===G.net.id) toast('DETONAÇÃO · '+ev.hits+' alvo(s)','gold');
  } else if(ev.kind==='worldEvent'){
    G.worldEvent=ev.action==='end'?null:ev;
    if(T3.babylon&&T3.babylon.setWorldEvent) T3.babylon.setWorldEvent(G.worldEvent);
    toast(ev.text||ev.name||'EVENTO DINÂMICO','gold'); addFeed('war',ev.text||ev.name||'Evento dinâmico.');
  } else if(ev.kind==='assetImported'){
    addFeed('sys','[PIPELINE] '+ev.text); toast('ASSET IMPORTADO: '+(ev.file||''),'green');
  } else if(ev.kind==='miss'&&ev.shooter===G.net.id){
    player.hitT=0;
  }
}
function netRemoteEntity(id,kind,s){
  let e=G.net.remote.get(id);
  if(!e){
    e={id,netId:id,kind,bob:rnd(TAU),atkAnim:0,hp:s.hp||100,scale:1.25,alive:true,
      botData:kind==='player'?{level:1}:undefined,color:kind==='mob'?(MOB_TYPES.scav||{}).color:'#ffd23f',type:kind==='mob'?'scav':undefined};
    if(kind==='boss'){ e.def={modelId:s.modelId||'colosso'}; e.scale=s.scale||3.5; e.color='#ffb347'; }
    if(kind==='custom'){ e.type='custom'; e.def={modelId:s.modelId||'custom_entity'}; e.scale=s.scale||1; e.color='#b58cff'; }
    G.net.remote.set(id,e);
  }
  e.x=s.x; e.y=s.y; e.h=s.z; e.dir=s.yaw; e.pitch=s.pitch||0; e.hp=s.hp; e.modelId=s.modelId||null; e.maxHp=s.maxHp||e.maxHp;
  if(s.skinId) e.skinId=s.skinId;
  if(s.scale) e.scale=s.scale;
  e.animState=s.animState||'idle';
  e.moving=s.animState==='walk'||s.animState==='run';
  e.atkAnim=s.animState==='attack'?.5:0;
  e.alive=s.hp>0;
  if(kind==='player'){
    const col={padrao:'#ffd23f',batedor:'#79dcff',demolidor:'#ff8a3d'}[s.model]||'#ffd23f';
    e.color=col; e.name=s.name||'OPERADOR';
  }
  return e;
}
function interpolateRemote(){
  const buf=G.net.buf;
  if(!G.net.connected||buf.length===0) return;
  const now=performance.now()-60;
  let a=buf[0], b=buf[buf.length-1];
  for(let i=0;i<buf.length;i++){ if(buf[i].t<=now) a=buf[i]; if(buf[i].t>now){ b=buf[i]; break; } }
  const alpha=clamp((now-a.t)/Math.max(1,b.t-a.t),0,1);
  const blend=(pa,pb,key,angular)=>{
    if(!pa||!pb) return pa?pa[key]:undefined;
    if(angular) return pa[key]+wrapSigned(pb[key]-pa[key])*alpha;
    return lerp(pa[key],pb[key],alpha);
  };
  const collect=(snap,kind)=>{ const key=kind==='player'?'players':kind==='boss'?'bosses':kind==='custom'?'custom':'mobs'; const m=new Map(); for(const e of (snap.data[key])||[]) m.set(e.id,e); return m; };
  const A={players:collect(a,'player'),mobs:collect(a,'mob'),bosses:collect(a,'boss'),custom:collect(a,'custom')}, B={players:collect(b,'player'),mobs:collect(b,'mob'),bosses:collect(b,'boss'),custom:collect(b,'custom')};
  const active=new Set();
  for(const [collection,kind] of [[B.players,'player'],[B.mobs,'mob'],[B.bosses,'boss'],[B.custom,'custom']]){
    for(const [id,pb] of collection){
      if(id===G.net.id) continue;
      const pa=(kind==='player'?A.players:kind==='boss'?A.bosses:kind==='custom'?A.custom:A.mobs).get(id)||pb;
      const s={x:blend(pa,pb,'x'),y:blend(pa,pb,'y'),z:blend(pa,pb,'z'),yaw:blend(pa,pb,'yaw',true),pitch:blend(pa,pb,'pitch',true),hp:pb.hp,maxHp:pb.maxHp,animState:pb.animState,model:pb.model,modelId:pb.modelId,name:pb.name,scale:pb.scale};
      netRemoteEntity(id,kind,s);
      active.add(id);
    }
  }
  for(const id of G.net.remote.keys()) if(!active.has(id)) G.net.remote.delete(id);
}
function updateNet(dt){
  if(!G.net.connected) return;
  interpolateRemote();
  const now=performance.now();
  if(now-G.net.lastSend>50){
    G.net.lastSend=now;
    netSend({type:'input',seq:++G.net.seq,x:player.x,y:player.y,h:player.h,vy:player.vh,yaw:player.dir,pitch:player.pitch,t:Date.now()});
  }
}
function netChat(text,channel){
  netSend({type:'chat',text,channel:channel||'room'});
}
function openChat(){
  G.net.chatOpen=true; G.keys.clear(); G.mouseDown=false;
  els.chatInput.dataset.channel=G.net.squad?'squad':'room';
  els.chatInput.placeholder=G.net.squad?'Chat do esquadrão ('+G.net.squad+')':'Chat da sala';
  els.chatInput.classList.remove('hidden');
  document.exitPointerLock?.();
  setTimeout(()=>{ try{ els.chatInput.focus(); }catch(e){} },0);
}
function closeChat(){
  els.chatInput.value=''; els.chatInput.classList.add('hidden'); els.chatInput.blur();
  G.net.chatOpen=false;
  if(G.mode==='playing') requestLock();
}
function netPing(label){
  const dx=Math.cos(player.dir), dy=Math.sin(player.dir);
  netSend({type:'ping3d',x:player.x+dx*9,y:player.y+dy*9,z:(player.h||0)+1.2,label:label||0});
}
function netSendShot(origin,dir,dmgMult,suppressed){
  netSend({type:'shot',seq:++G.net.seq,origin,dir,weapon:WEAPONS[G.wi].id,classId:player.classId,
    dmgMult:+dmgMult.toFixed(2),suppressed:!!suppressed,t:Date.now()});
}
let netSeq=1;
function netId(e){ if(!e.netId) e.netId='n'+(netSeq++); return e.netId; }
function round3(v){ return Math.round(v*1000)/1000; }
function syncEntities(){
  const out={};
  const pack=(id,kind,e,yaw,pitch)=>{
    const base=e.h===undefined?groundAt(e):e.h;
    out[id]={
      id,kind,x:round3(e.x),y:round3(e.y),z:round3(base),yaw:round3(yaw||0),pitch:round3(pitch||0),
      animState:e.atkAnim>0?'attack':(e.moving?'walk':'idle'),hp:Math.ceil(e.hp===undefined?0:e.hp),vy:round3(e.vh||0),
      modelId:e.def&&e.def.modelId?(e.def.modelId):e.botData?'bot':(MOB_TYPES[e.type]&&MOB_TYPES[e.type].modelId)||null
    };
  };
  pack('player','player',player,player.dir,player.pitch);
  out.player.name=player.name||'OPERADOR';
  out.player.modelId=player.modelId||'padrao';
  out.player.animState=player.flashT>0?'attack':(G.reloadT>0?'reload':(player.width?'walk':'idle'));
  for(const m of G.mobs) if(m.alive) pack(netId(m),'mob',m,m.dir===undefined?Math.atan2(player.y-m.y,player.x-m.x):m.dir,0);
  for(const b of G.bosses) if(b.alive) pack(b.id,'boss',b,b.dir===undefined?Math.atan2(player.y-b.y,player.x-b.x):b.dir,0);
  G.entities=out;
  return out;
}
function frame(now){
  requestAnimationFrame(frame);
  const raw=(now-(G.lastFrame||now))/1000;
  G.lastFrame=now;
  const dt=clamp(raw,0,.05);
  G.dt=dt;
  const t0=performance.now();
  updateWorld(dt);
  if(now-(G.lastEntitiesAt||0)>100){ G.lastEntitiesAt=now; syncEntities(); }
  updateNet(dt);
  G.planeLen=Math.tan(effectiveFov()/2);
  els.touchUI.classList.toggle('hidden',G.mode!=='playing'&&G.mode!=='demo');
  if((G.mode==='playing'||G.mode==='demo')&&G.t-(G.lastAmbient||0)>9){ G.lastAmbient=G.t; soundAt('ambient',player.x,player.y,player.h||0); }
  if((G.frames&3)===0) updateAudioListener();
  const t1=performance.now();
  renderWorld();
  renderPreview();
  renderLobbyPreview();
  drawOverlay();
  const t2=performance.now();
  G.updateMs=lerp(G.updateMs,t1-t0,.1); G.renderMs=lerp(G.renderMs,t2-t1,.1);
  G.frameMs=lerp(G.frameMs,raw*1000,.08);
  G.frames++;
  if(raw>0&&now-(G.fpsAt||0)>500){ G.fps=G.frames*1000/(now-(G.fpsAt||0)); G.frames=0; G.fpsAt=now; }
  if(now-G.lastHud>100){ G.lastHud=now; if(G.mode!=='lobby'&&G.mode!=='editor') updateHud(); }
  if(G.mode==='map'&&now-G.lastMap>250){ G.lastMap=now; drawWorldMap(); }
  if(G.mode==='diag'&&now-G.lastDiag>250){ G.lastDiag=now; updateDiag(); }
  if(G.scoreVisible&&now-G.lastMap>300){ G.lastMap=now; updateScore(); }
}

function bindEvents(){
  document.querySelectorAll('.classCard').forEach(btn=>btn.addEventListener('click',()=>{
    document.querySelectorAll('.classCard').forEach(b=>b.classList.remove('active'));
    btn.classList.add('active'); player.classId=btn.dataset.class;
    els.playerModel.value=({assault:'padrao',scout:'batedor',demolisher:'demolidor'})[player.classId]||'padrao';
    sfx.click();
  }));
  els.startBtn.addEventListener('click',()=>{ beginRun(false); });
  els.startDiagBtn.addEventListener('click',openDiag);
  els.resumeBtn.addEventListener('click',resumeGame);
  els.pauseMapBtn.addEventListener('click',openMap);
  els.pauseDiagBtn.addEventListener('click',openDiag);
  els.qualityBtn.addEventListener('click',()=>{
    const arr=['alto','medio','baixo']; G.quality=arr[(arr.indexOf(G.quality)+1)%3];
    els.qualityBtn.textContent='QUALIDADE: '+G.quality.toUpperCase(); if(T3.babylon) T3.babylon.setQuality(G.quality); if(T3.visual) T3.visual.setQuality(G.quality); resize(); storeSave(); sfx.click();
  });
  // Renderização unificada em Three.js — sem troca de renderizador.
  els.soundBtn.addEventListener('click',()=>{ G.sound=!G.sound; els.soundBtn.textContent='SOM: '+(G.sound?'LIGADO':'DESLIGADO'); if(G.sound){ audioInit(); sfx.click(); } storeSave(); });
  let resetArmed=false, resetAt=0;
  els.resetBtn.addEventListener('click',()=>{
    if(!resetArmed){ resetArmed=true; resetAt=Date.now(); els.resetBtn.textContent='CONFIRMAR APAGAR PROGRESSO'; setTimeout(()=>{ if(resetArmed){ resetArmed=false; els.resetBtn.textContent='RESETAR PROGRESSO'; } },4000); return; }
    resetArmed=false; localStorage.removeItem(SAVE_KEY); location.reload();
  });
  els.menuBtn.addEventListener('click',()=>{
    G.mode='lobby'; els.pause.classList.add('hidden'); els.hud.classList.add('hidden'); els.start.classList.remove('hidden');
    player.x=72.5; player.y=79.5; player.dir=-Math.PI/2; updateStartInfo(); sfx.click();
  });
  els.editorBtn.addEventListener('click',openEditor);
  els.editorExit.addEventListener('click',closeEditor);
  els.editorPublish.addEventListener('click',editorPublish);
  els.editorModel.addEventListener('change',()=>{ G.editor.modelId=els.editorModel.value; updateEditorAim(); sfx.click(); });
  els.objImport.addEventListener('click',()=>{
    const f=els.objFile.files[0];
    if(!f){ toast('SELECIONE UM .OBJ','red'); return; }
    (async()=>{
      const ext=f.name.split('.').pop().toLowerCase();
      try{
        const nm=els.objName.value||f.name.replace(/\.[^.]+$/,'');
        const budget=parseInt(els.objBudget.value,10)||12000;
        if(ext==='glb'){
          const nm=els.objName.value||f.name.replace(/\.[^.]+$/,'');
          const id='skin_'+String(nm).replace(/[^a-zA-Z0-9_-]/g,'').slice(0,32);
          G.pendingModel={id,name:'Skin '+nm,type:'operator_skin',glb:true,glbBuffer:await f.arrayBuffer(),
            color:els.objColor.value,price:300,scale:1};
          showModelPreview(G.pendingModel);
          toast('GLB PRONTO PARA UPLOAD','cyan');
          return;
        }
        let m;
        if(T3.ready&&['glb','gltf','obj','stl'].includes(ext)) m=await importWithLoaders(f,els.objColor.value,budget);
        else {
          const binary=['fbx','stl'].includes(ext);
          m=await new Promise((resolve,reject)=>{
            const rd=new FileReader();
            rd.onload=()=>parseModel(rd.result,nm,els.objColor.value,ext,budget).then(resolve,reject);
            rd.onerror=()=>reject(new Error('falha na leitura'));
            if(binary) rd.readAsArrayBuffer(f); else rd.readAsText(f);
          });
          m.id=nm.replace(/[^a-zA-Z0-9_-]/g,'').slice(0,40)||m.id;
        }
        registerModel(m);
        toast(Math.round(m.triangles)+' TRIÂNGULOS · '+ext.toUpperCase(),'green');
      }catch(err){ toast('FALHA: '+err.message,'red'); }
    })();
  });
  els.skinScale.addEventListener('input',()=>{
    els.skinScaleVal.textContent=parseFloat(els.skinScale.value).toFixed(1)+'x';
    if(G.pendingModel) showModelPreview(G.pendingModel);
  });
  els.skinHitbox.addEventListener('input',()=>{ els.skinHitboxVal.textContent=parseFloat(els.skinHitbox.value).toFixed(1); });
  els.skinTargetType.addEventListener('change',()=>{
    const opts=targetOptions(els.skinTargetType.value);
    els.skinTargetId.replaceChildren();
    for(const o of opts){ const op=document.createElement('option'); op.value=o; op.textContent=o; els.skinTargetId.append(op); }
    G.editor.targetType=els.skinTargetType.value;
  });
  els.entAddSpawn.addEventListener('click',()=>{
    if(!G.editor.target){ toast('MIRE O TERRENO PRIMEIRO','red'); return; }
    G.editor.spawnPoints.push({x:+G.editor.target.x.toFixed(1),z:+G.editor.target.z.toFixed(1),respawnSec:30});
    els.entSpawns.textContent=G.editor.spawnPoints.length+' pontos de spawn';
    toast('SPAWN MARCADO','green');
  });
  els.entPublish.addEventListener('click',async()=>{
    const body={id:els.entId.value,name:els.entName.value||els.entId.value,
      skinId:els.skinTargetType.value==='operator'?'':els.skinTargetId.value,
      behavior:els.entBehavior.value,hp:+els.entHp.value,speed:+els.entSpeed.value,
      damage:+els.entDamage.value,attackRange:+els.entRange.value,aggroRange:+els.entAggro.value,
      xpReward:40,creditReward:12,scale:parseFloat(els.skinScale.value)||1,
      spawnPoints:G.editor.spawnPoints,key:adminKey()};
    try{
      const r=await fetch(apiBase()+'/entities',{method:'POST',headers:editorHeaders(),body:JSON.stringify(body)}).then(x=>x.json());
      if(r.ok){ toast('ENTIDADE REGISTRADA','green'); G.customEntities[r.entity.id]=r.entity; }
      else toast('FALHA: '+(r.error||'erro'),'red');
    }catch(e){ toast('FALHA AO REGISTRAR','red'); }
  });
  els.modelPublish.addEventListener('click',publishModel);
  els.previewColor.addEventListener('input',()=>{
    if(!G.pendingModel) return;
    G.pendingModel.color=els.previewColor.value; showModelPreview(G.pendingModel);
  });
  els.previewSolid.addEventListener('change',()=>{ if(G.pendingModel) G.pendingModel.defaultSolid=els.previewSolid.checked; });
  let dragPreview=false, lastPX=0,lastPY=0;
  els.previewCanvas.addEventListener('pointerdown',e=>{ dragPreview=true; lastPX=e.clientX;lastPY=e.clientY; T3.previewDragged=true; els.previewCanvas.setPointerCapture(e.pointerId); els.previewCanvas.style.cursor='grabbing'; });
  els.previewCanvas.addEventListener('pointermove',e=>{
    if(!dragPreview) return;
    T3.previewYaw+=(e.clientX-lastPX)*.012;
    T3.previewPitch=clamp(T3.previewPitch+(e.clientY-lastPY)*.008,-.6,.6);
    lastPX=e.clientX;lastPY=e.clientY;
  });
  document.addEventListener('mousemove',()=>{
    if(G.mode==='editor'&&G.mouseDown&&G.editor.brush&&G.t-(G.lastBrush||0)>.15){ G.lastBrush=G.t; scatterBrush(); }
  });
  els.previewCanvas.addEventListener('pointerup',()=>{ dragPreview=false; els.previewCanvas.style.cursor='grab'; });
  els.previewCanvas.addEventListener('wheel',e=>{ e.preventDefault(); T3.previewZoom=clamp(T3.previewZoom+(e.deltaY>0?.25:-.25),1.6,7); T3.previewDragged=true; },{passive:false});
  els.serverLoad.addEventListener('click',async()=>{
    const id=els.serverModel.value; if(!id){ toast('SEM MODELO NO SERVIDOR','red'); return; }
    try{
      const j=await fetch(apiBase()+'/models?id='+encodeURIComponent(id),{cache:'no-store'}).then(r=>r.json());
      if(!j.ok) throw new Error('modelo não encontrado');
      const m=await parseNativeJSON(j.model,j.model.name,'#8a8f96',12000);
      m.id=id; registerModel(m);
    }catch(err){ toast('FALHA: '+err.message,'red'); }
  });
  document.querySelectorAll('[data-gen]').forEach(b=>b.addEventListener('click',()=>{
    const id=b.dataset.gen; buildBuiltinModels(); G.editor.modelId=id; renderModelSelect();
    registerModel(G.models[id]);
  }));
  els.fitGround.addEventListener('click',()=>smartFit('ground'));
  els.fitGrip.addEventListener('click',()=>smartFit('weapon'));
  for(const b of document.querySelectorAll('[data-rot]')) b.addEventListener('click',()=>rotatePreview(b.dataset.rot));
  els.helpClose.addEventListener('click',hideHelpModal);
  els.helpModal.addEventListener('click',e=>{ if(e.target===els.helpModal) hideHelpModal(); });
  els.helpLobby.addEventListener('click',()=>showHelpModal('inicio'));
  for(const b of document.querySelectorAll('[data-help]')) b.addEventListener('click',()=>showHelpModal(b.dataset.help));
  renderMechFields(null);
  els.mechKind.addEventListener('change',()=>renderMechFields(null));
  els.mechSkin.addEventListener('change',loadSelectedMechanic);
  els.mechSave.addEventListener('click',saveMechanic);
  els.mechClear.addEventListener('click',async()=>{
    const id=els.mechSkin.value; if(!id) return;
    const r=await fetch(apiBase()+'/skin-mechanics',{method:'POST',headers:editorHeaders(),body:JSON.stringify({skinId:id,remove:true,key:adminKey()})}).then(x=>x.json());
    if(r.ok){ G.mechanics=r.mechanics; if(G.modelInfo[id]) G.modelInfo[id].mechanic=null; renderMechFields(null); toast('MECÂNICA REMOVIDA','cyan'); }
  });
  els.gridToggle.addEventListener('click',()=>{ G.editor.grid=!G.editor.grid; els.gridToggle.textContent='GRADE: '+(G.editor.grid?'ON':'OFF')+' (G)'; });
  els.gizmoToggle&&els.gizmoToggle.addEventListener('click',()=>{
    G.editor.tool=G.editor.tool==='gizmo'?'fly':'gizmo';
    els.gizmoToggle.textContent='GIZMO: '+(G.editor.tool==='gizmo'?'ON':'OFF')+' (V)';
    if(G.editor.tool!=='gizmo'&&T3.gizmo) T3.gizmo.detach();
    else if(G.editor.selected&&T3.gizmo) T3.gizmo.attach(G.editor.selected);
    toast('MODO '+(G.editor.tool==='gizmo'?'GIZMO · W/E/R':'VOO · WASD'),'cyan');
  });
  els.rampToggle&&els.rampToggle.addEventListener('click',()=>{
    const o=G.editor.selected;
    if(!o){ toast('SELECIONE UM OBJETO PRIMEIRO','red'); return; }
    const on=!(o.mechanic&&o.mechanic.type==='ramp');
    o.mechanic=on?(G.modules&&G.modules.editor?G.modules.editor.rampMechanic():{kind:'ramp',type:'ramp',solid:false,blocksBullets:true,surface:'metal',minY:0,maxY:2}):null;
    setMapObjects(getMapObjects()); editorPushHistory();
    toast(on?'RAMPA ATIVA NO OBJETO':'RAMPA REMOVIDA','green');
  });
  els.gridSize.addEventListener('change',()=>{ G.editor.gridSize=parseFloat(els.gridSize.value); });
  els.brushToggle.addEventListener('click',()=>{
    G.editor.brush=!G.editor.brush;
    els.brushToggle.textContent='PINCEL VEGETAÇÃO: '+(G.editor.brush?'ON':'OFF');
  });
  els.mapExport.addEventListener('click',exportMapJSON);
  els.mapImport.addEventListener('change',e=>{ const f=e.target.files[0]; if(f) importMapJSON(f); });
  for(const b of document.querySelectorAll('#studioTabs button')) b.addEventListener('click',()=>selectStudioTab(b.dataset.tab));
  for(const b of document.querySelectorAll('#workshopTabs button')) b.addEventListener('click',()=>selectWorkshopTab(b.dataset.wtab));
  for(const b of document.querySelectorAll('[data-lobby-pose]')) b.addEventListener('click',()=>{
    G.stageAnim=b.dataset.lobbyPose;
    for(const x of document.querySelectorAll('[data-lobby-pose]')) x.classList.toggle('active',x===b);
    if(G.lobbyPreviewCtrl&&G.lobbyPreviewCtrl.setAnim) G.lobbyPreviewCtrl.setAnim(G.stageAnim);
    toast('POSE: '+G.stageAnim.toUpperCase(),'cyan');
  });
  for(const id of ['pbrMetal','pbrRough']){
    const el=$(id); if(!el) continue;
    el.addEventListener('input',()=>{
      const v=parseFloat(el.value)||0;
      const out=$(id==='pbrMetal'?'pbrMetalVal':'pbrRoughVal'); if(out) out.textContent=v.toFixed(2);
      G.pbrProfile={...(G.pbrProfile||{}),[id==='pbrMetal'?'metallic':'roughness']:v};
    });
    el.addEventListener('change',()=>persistPbrProfile());
  }
  for(const id of ['pbrPrimary','pbrSecondary']){
    const el=$(id); if(!el) continue;
    el.addEventListener('change',()=>{
      G.pbrProfile={...(G.pbrProfile||{}),[id==='pbrPrimary'?'primary':'secondary']:el.value};
      persistPbrProfile();
    });
  }
  const clipSel=$('lobbyAnimClip'); if(clipSel){
    fetch(apiBase()+'/animpack',{cache:'no-store'}).then(r=>r.json()).then(j=>{
      clipSel.replaceChildren();
      for(const k of Object.keys(j.glb||{})){
        const o=document.createElement('option'); o.value=k; o.textContent=k.toUpperCase(); clipSel.append(o);
      }
      if(G.stageAnim) clipSel.value=G.stageAnim;
    }).catch(()=>{});
  }
  if(clipSel) clipSel.addEventListener('change',()=>{
    G.stageAnim=clipSel.value;
    if(G.lobbyPreviewCtrl&&G.lobbyPreviewCtrl.setAnim) G.lobbyPreviewCtrl.setAnim(G.stageAnim);
  });
  if(els.modeMap) els.modeMap.addEventListener('click',()=>{ closeWorkshop(); els.modeMap.classList.add('active'); });
  if(els.modeWorkshop) els.modeWorkshop.addEventListener('click',openWorkshop);
  if(els.addMapBtn) els.addMapBtn.addEventListener('click',()=>{
    closeWorkshop();
    const s=document.getElementById('editorModel'); if(s) s.focus();
    toast('ESCOLHA O MODELO NO PAINEL E CLIQUE NO MAPA','cyan');
  });
  if(els.workshopClose) els.workshopClose.addEventListener('click',closeWorkshop);
  if(els.undoBtn) els.undoBtn.addEventListener('click',editorUndo);
  if(els.luaPanelBtn) els.luaPanelBtn.addEventListener('click',async()=>{
    if(els.luaDialog.showModal) els.luaDialog.showModal();
    else els.luaDialog.setAttribute('open','');
    try{
      const j=await fetch(apiBase()+'/lua',{cache:'no-store'}).then(r=>r.json());
      els.luaScriptList.replaceChildren();
      for(const name of Object.keys(j.files||{})){
        const o=document.createElement('option'); o.value=name; o.textContent=name; els.luaScriptList.append(o);
      }
      const first=els.luaScriptList.value; if(first) els.luaEditor.value=j.files[first];
    }catch(e){ els.luaOutput.textContent='FALHA AO LISTAR SCRIPTS: '+e.message; }
  });
  if(els.luaScriptList) els.luaScriptList.addEventListener('change',async()=>{
    const j=await fetch(apiBase()+'/lua',{cache:'no-store'}).then(r=>r.json());
    els.luaEditor.value=j.files[els.luaScriptList.value]||'';
  });
  if(els.luaRun) els.luaRun.addEventListener('click',async()=>{
    try{
      const L=await import('./src/lua/sandbox.js?v=7.4.1&b=mx28flnt');
      const r=L.initLua({getPlayer:id=>'JOGADOR-'+id,giveReward:n=>Number(n)||0,
        toast:m=>{ toast(String(m).slice(0,90),'cyan'); addFeed('sys','[LUA] '+m); },
        spawnAirdrop:()=>{},getTerrainHeight:(x,y)=>sharedTerrain(x,y),
        spawnProjectile:(kind,x,y,z,tx,ty)=>{ if(G.mode==='playing') netSend({type:'tactical',kind:kind||'frag',origin:[player.x,player.y,player.h+1.5],target:[x,y,z||ty],seq:++G.net.seq}); },
        areaDamage:(x,y,radius,damage)=>{ toast('LUA AREA '+Math.round(radius)+'m · '+Math.round(damage)+' dano','cyan'); return Math.round(damage); }});
      if(!r.ok){ els.luaOutput.textContent='ERRO: '+r.error; return; }
      const out=L.runLua(els.luaEditor.value);
      els.luaOutput.textContent=(out.ok?'OK · '+out.instructions+' instruções':'ERRO · '+out.error);
      if(G.modules&&G.modules.studio&&G.modules.studio.luaConsole) G.modules.studio.luaConsole.record(els.luaEditor.value,out);
    }catch(e){ els.luaOutput.textContent='ERRO: '+e.message; }
  });
  if(els.luaReload) els.luaReload.addEventListener('click',async()=>{
    const key=adminKey();
    const r=await fetch(apiBase()+'/admin/lua/reload',{method:'POST',headers:{'Content-Type':'application/json','x-admin-key':key},body:JSON.stringify({key})}).then(x=>x.json()).catch(()=>null);
    els.luaOutput.textContent=r&&r.ok?'SCRIPTS RECARREGADOS · '+r.files.length:'FALHA AO RECARREGAR';
  });
  if(els.luaClose) els.luaClose.addEventListener('click',()=>{
    if(els.luaDialog.close) els.luaDialog.close(); else els.luaDialog.removeAttribute('open');
  });
  if(els.babylonInspector) els.babylonInspector.addEventListener('click',async()=>{
    if(!T3.babylon){ toast('MOTOR BABYLON INDISPONÍVEL','red'); return; }
    const on=await T3.babylon.toggleInspector(); toast('BABYLON INSPECTOR '+(on?'ABERTO':'FECHADO'),'cyan');
  });
  if(els.redoBtn) els.redoBtn.addEventListener('click',editorRedo);
  for(const b of document.querySelectorAll('[data-ref]')) b.addEventListener('click',()=>{
    G.stageRef=b.dataset.ref;
    for(const x of document.querySelectorAll('[data-ref]')) x.classList.toggle('active',x===b);
    $('workshopStage').style.background=G.stageRef==='third'?'#132033':G.stageRef==='first'?'#0b1a18':'#111827';
    toast('REFERÊNCIA: '+b.textContent,'cyan');
  });
  for(const b of document.querySelectorAll('[data-stage-rot]')) b.addEventListener('click',()=>{
    const map={'x+':'x+','x-':'x-','y+':'y+','y-':'y-','180':'180'};
    const t=document.querySelector('[data-rot="'+map[b.dataset.stageRot]+'"]'); if(t) t.click();
  });
  const stageFitG=$('stageFitGround'), stageFitW=$('stageFitGrip');
  if(stageFitG) stageFitG.addEventListener('click',()=>els.fitGround&&els.fitGround.click());
  if(stageFitW) stageFitW.addEventListener('click',()=>els.fitGrip&&els.fitGrip.click());
  for(const b of document.querySelectorAll('[data-stage-anim]')) b.addEventListener('click',()=>{
    G.stageAnim=b.dataset.stageAnim;
    for(const x of document.querySelectorAll('[data-stage-anim]')) x.classList.toggle('active',x===b);
    toast('ANIMAÇÃO: '+b.textContent.trim(),'cyan');
  });
  if(els.stageBones) els.stageBones.addEventListener('click',()=>{
    if(!T3.previewRig){ toast('SELECIONE UM PERSONAGEM AUTO-RIGADO','red'); return; }
    G.showBones=!G.showBones; T3.previewRig.setBonesVisible(G.showBones);
    els.stageBones.textContent=G.showBones?'🦴 OCULTAR OSSOS':'🦴 MOSTRAR OSSOS';
  });
  if(els.autoRigToggle) els.autoRigToggle.addEventListener('change',()=>{
    const m=G.calibSkin&&(PLAYER_SKINS.find(s=>s.id===G.calibSkin)||G.skins[G.calibSkin]);
    if(m){ m.autoRig=els.autoRigToggle.checked; showModelPreview({...m,positions:m.positions||m.vertices||[]}); }
    toast('AUTO-RIG '+(els.autoRigToggle.checked?'ATIVADO':'DESATIVADO'),'cyan');
  });
  for(const [el,gameState] of [[els.animIdle,'idle'],[els.animRun,'run'],[els.animShoot,'shoot'],[els.animJump,'jump']]){
    if(!el) continue;
    el.addEventListener('change',()=>{
      const m=G.calibSkin&&(PLAYER_SKINS.find(s=>s.id===G.calibSkin)||G.skins[G.calibSkin]);
      if(m){ m.animBindings={...(m.animBindings||{}),[gameState]:el.value}; toast('ANIMAÇÃO VINCULADA: '+gameState+' → '+(el.value||'padrão'),'cyan'); }
    });
  }
  if($('convertAllFbx')) $('convertAllFbx').addEventListener('click',async()=>{
    const r=await fetch(apiBase()+'/animpack/convert',{method:'POST',headers:adminHeaders({'Content-Type':'application/json'}),
      body:JSON.stringify({all:true,key:adminKey()})}).then(x=>x.json()).catch(()=>null);
    toast(r&&r.ok?'CONVERSÃO INICIADA · '+r.status.total+' FBX':'FALHA AO INICIAR',r&&r.ok?'green':'red');
    if(r&&r.ok&&T3.babylon) setTimeout(()=>T3.babylon.loadAllAnimPack(),5000);
  });
  for(const b of document.querySelectorAll('[data-test-anim]')) b.addEventListener('click',()=>{
    G.stageAnim=b.dataset.testAnim==='idle'?'idle':b.dataset.testAnim;
    for(const x of document.querySelectorAll('[data-stage-anim]')) x.classList.toggle('active',x.dataset.stageAnim===G.stageAnim);
    toast('TESTANDO: '+G.stageAnim,'cyan');
  });
  if(els.frontYawDeg) els.frontYawDeg.addEventListener('change',()=>{
    const deg=parseFloat(els.frontYawDeg.value)||0;
    if(els.frontYawVal) els.frontYawVal.textContent=Math.round(deg);
    const m=G.calibSkin&&(PLAYER_SKINS.find(s=>s.id===G.calibSkin)||G.skins[G.calibSkin]);
    if(m){ m.frontYaw=deg*Math.PI/180; showModelPreview({...m,positions:m.positions||m.vertices||[]}); }
    toast('FRENTE DO MODELO: '+deg+'°','cyan');
  });
  if(els.rigMode) els.rigMode.addEventListener('change',()=>{
    const m=G.calibSkin&&(PLAYER_SKINS.find(s=>s.id===G.calibSkin)||G.skins[G.calibSkin]);
    if(m){ m.rigMode=els.rigMode.value; showModelPreview({...m,positions:m.positions||m.vertices||[]}); }
    toast('MODO DE RIG: '+els.rigMode.value.toUpperCase(),'cyan');
  });
  if(els.limbSep){
    els.limbSep.addEventListener('input',()=>{ if(els.limbSepVal) els.limbSepVal.textContent=parseFloat(els.limbSep.value).toFixed(2); });
    els.limbSep.addEventListener('change',()=>{
      const m=G.calibSkin&&(PLAYER_SKINS.find(s=>s.id===G.calibSkin)||G.skins[G.calibSkin]);
      if(m){ m.limbSeparation=parseFloat(els.limbSep.value); showModelPreview({...m,positions:m.positions||m.vertices||[]}); }
      toast('SEPARAÇÃO DE MEMBROS: '+m.limbSeparation.toFixed(2),'cyan');
    });
  }
  if($('stageAutoScale')) $('stageAutoScale').addEventListener('click',()=>{
    if(els.weaponAutoAlign) els.weaponAutoAlign.click();
    else if(els.skinScale){ els.skinScale.value=1; els.skinScale.dispatchEvent(new Event('input',{bubbles:true})); }
    toast('AUTO-ESCALA APLICADA','green');
  });
  if(els.dockResize) bindDockResize();
  if(els.studioCollapse) els.studioCollapse.addEventListener('click',()=>toggleStudioDock());
  if(els.editorPublishTop) els.editorPublishTop.addEventListener('click',editorPublish);
  if(els.sectorJump) els.sectorJump.addEventListener('change',()=>{
    const v=String(els.sectorJump.value||'').split(',');
    if(v.length===2&&G.mode==='editor'){ player.x=+v[0]; player.y=+v[1]; player.h=getSurfaceHeight(player.x,player.y,999); updateEditorAim(); toast('SETOR: '+els.sectorJump.options[els.sectorJump.selectedIndex].text,'cyan'); }
  });
  if(els.freecamBtn) els.freecamBtn.addEventListener('click',toggleFreecam);
  if(els.playHereBtn) els.playHereBtn.addEventListener('click',playHere);
  if(els.returnStudioBtn) els.returnStudioBtn.addEventListener('click',returnToStudio);
  if(els.gripStart) els.gripStart.addEventListener('click',startGrip);
  if(els.gripSave) els.gripSave.addEventListener('click',saveGrip);
  if(els.gripExit) els.gripExit.addEventListener('click',exitGrip);
  for(const b of document.querySelectorAll('[data-grip]')) b.addEventListener('click',()=>setGripTarget(b.dataset.grip));
  for(const b of document.querySelectorAll('[data-gripmode]')) b.addEventListener('click',()=>setGripMode(b.dataset.gripmode));
  if(els.toolSelect) els.toolSelect.addEventListener('click',()=>setEditorTool('select'));
  for(const b of document.querySelectorAll('#studioTopBar [data-tool]')) b.addEventListener('click',()=>setEditorTool(b.dataset.tool));
  if(els.showHitboxes) els.showHitboxes.addEventListener('click',()=>{
    G.editor.showHitboxes=!G.editor.showHitboxes;
    els.showHitboxes.textContent='HITBOXES: '+(G.editor.showHitboxes?'ON':'OFF');
    toast('HITBOXES '+(G.editor.showHitboxes?'VISÍVEIS':'OCULTAS'),'cyan');
  });
  if(els.assetImport) els.assetImport.addEventListener('click',()=>openAssetWizard(G.editor.modelCategory||'map_object'));
  for(const b of document.querySelectorAll('#assetTypes button')) b.addEventListener('click',()=>{
    G.assetType=b.dataset.asset;
    for(const x of document.querySelectorAll('#assetTypes button')) x.classList.toggle('active',x===b);
    if(els.skinCategory) els.skinCategory.value=G.assetType;
    applyCategoryVisibility(G.assetType);
  });
  if(els.assetAnalisar) els.assetAnalisar.addEventListener('click',analyzeAsset);
  if(els.assetFile) els.assetFile.addEventListener('change',()=>{ if(els.assetFile.files&&els.assetFile.files[0]) analyzeAsset(); });
  if(els.assetFechar) els.assetFechar.addEventListener('click',()=>els.assetWizard.classList.remove('open'));
  if(els.assetFixScale) els.assetFixScale.addEventListener('click',()=>{
    if(!G.assetReport||!G.assetReport.ok){ toast('ANALISE PRIMEIRO','red'); return; }
    const f=parseFloat(G.assetReport.dimensions[1])||1, s=+(1.75/Math.max(.01,f)).toFixed(3);
    toast('ESCALA SUGERIDA: '+s+'x · ajuste no painel de propriedades','cyan');
  });
  if(els.assetPlay) els.assetPlay.addEventListener('click',playAssetAnimation);
  if(els.assetSave) els.assetSave.addEventListener('click',saveAsset);
  const assetTest=$('assetTest');
  if(assetTest) assetTest.addEventListener('click',()=>{
    const first=WEAPONS.find(w=>w.custom||G.weaponSkins[w.id]);
    els.assetWizard.classList.remove('open');
    enterWeaponTest(first?first.id:WEAPONS[G.wi].id);
  });
  if(els.toolEyedropper) els.toolEyedropper.addEventListener('click',editorEyedropper);
  if(els.toolLine) els.toolLine.addEventListener('click',()=>{
    G.editor.lineStart=G.editor.target?{x:G.editor.target.x,z:G.editor.target.z}:null;
    toast(G.editor.lineStart?'LINHA: PONTO A MARCADO · CLIQUE NO PONTO B':'MIRE O PONTO A PRIMEIRO',G.editor.lineStart?'green':'red');
  });
  if(els.toolClearLine) els.toolClearLine.addEventListener('click',()=>{ G.editor.lineStart=null; toast('LINHA CANCELADA','cyan'); });
  if(els.outlinerRefresh) els.outlinerRefresh.addEventListener('click',renderOutliner);
  if(els.skinCategory) els.skinCategory.addEventListener('change',()=>{
    const map={map_object:'static_prop',character:'operator',weapon_consumable:'weapon',interactive:'interactive',vehicle:'vehicle'};
    els.skinTargetType.value=map[els.skinCategory.value]||'operator';
    renderCategoryFields(els.skinCategory.value);
    if(els.weaponAlignPanel) els.weaponAlignPanel.classList.toggle('hidden',els.skinCategory.value!=='weapon_consumable');
    if(els.weaponCrosshair) els.weaponCrosshair.classList.toggle('hidden',els.skinCategory.value!=='weapon_consumable');
  });
  if(els.weaponAutoAlign) els.weaponAutoAlign.addEventListener('click',()=>autoAlignWeaponPreview());
  if(els.weaponAlignApply) els.weaponAlignApply.addEventListener('click',()=>applyWeaponPreviewBinding());
  for(const id of ['waX','waY','waZ']) if(els[id]) els[id].addEventListener('input',applyWeaponPreviewTransform);
  for(const b of document.querySelectorAll('[data-wrot]')) b.addEventListener('click',()=>{
    const kind=b.dataset.wrot;
    G.weaponPreviewRot=G.weaponPreviewRot||{x:0,y:0,z:0};
    if(kind==='90') G.weaponPreviewRot.y+=Math.PI/2;
    else if(kind==='180') G.weaponPreviewRot.y+=Math.PI;
    else if(kind==='level'){ G.weaponPreviewRot.x=0; G.weaponPreviewRot.z=0; }
    applyWeaponPreviewTransform();
  });
  els.skinFilter.addEventListener('change',()=>{
    const cat=els.skinFilter.value;
    renderCategoryFields(cat);
    if(els.skinCategory&&cat!=='all') els.skinCategory.value=cat;
    if(cat!=='all') applyCategoryVisibility(cat);
    refreshSkinGallery();
  });
  for(const id of ['calibOffsetY','calibScale','calibAmp','calibWx','calibWy','calibWz']) if(els[id]) els[id].addEventListener('input',applyCalibrationPreview);
  document.querySelectorAll('[data-calrot]').forEach(b=>b.addEventListener('click',()=>{
    const d=b.dataset.calrot;
    if(d==='180') G.calibRot[1]+=Math.PI;
    else if(d==='x+') G.calibRot[0]+=Math.PI/2;
    else if(d==='x-') G.calibRot[0]-=Math.PI/2;
    else if(d==='y+') G.calibRot[1]+=Math.PI/2;
    else if(d==='y-') G.calibRot[1]-=Math.PI/2;
    applyCalibrationPreview();
  }));
  if(els.calibSave) els.calibSave.addEventListener('click',saveCalibration);
  els.weaponNewBtn.addEventListener('click',()=>els.weaponForm.classList.toggle('hidden'));
  els.weaponTestStart.addEventListener('click',()=>{ const first=WEAPONS.find(w=>w.custom||G.weaponSkins[w.id]); enterWeaponTest(first?first.id:WEAPONS[G.wi].id); });
  if(els.editorTestWeapons) els.editorTestWeapons.addEventListener('click',()=>{ selectStudioTab('testar'); refreshWeaponStudio(); });
  els.testWeaponsLobby.addEventListener('click',()=>{
    if(!G.isAdmin){ openAdminLogin(); toast('TESTE DE ARMAS DO ESTÚDIO EXIGE ADMIN','gold'); return; }
    const first=WEAPONS.find(w=>w.custom||G.weaponSkins[w.id]); enterWeaponTest(first?first.id:WEAPONS[G.wi].id);
  });
  for(const inp of [els.taX,els.taY,els.taZ,els.taR,els.taS]) inp.addEventListener('input',()=>{
    const wid=WEAPONS[G.wi].id;
    G.weaponSkins[wid]=G.weaponSkins[wid]||{skinId:'',pos:[.22,-.22,-.45],rot:[0,0,0],scale:1,adsPos:[0,-.16,-.35]};
    G.weaponSkins[wid].pos=[+els.taX.value,+els.taY.value,+els.taZ.value];
    G.weaponSkins[wid].rot=[0,+els.taR.value,0];
    G.weaponSkins[wid].scale=+els.taS.value;
    const o=T3.weaponSkinObjects&&T3.weaponSkinObjects.get(wid);
    if(o){ o.binding=G.weaponSkins[wid]; o.obj.position.fromArray(G.weaponSkins[wid].pos); o.obj.rotation.fromArray(G.weaponSkins[wid].rot); o.obj.scale.setScalar(G.weaponSkins[wid].scale); }
  });
  els.taAuto.addEventListener('click',()=>{
    els.taX.value=.25; els.taY.value=-.25; els.taZ.value=-.5; els.taR.value=1.57; els.taS.value=.25;
    els.taS.dispatchEvent(new Event('input'));
    toast('PRESET APLICADO · SALVE PARA PERSISTIR','cyan');
  });
  els.taExit.addEventListener('click',exitWeaponTest);
  els.taSave.addEventListener('click',async()=>{
    const wid=WEAPONS[G.wi].id, body={weaponId:wid,skinId:(G.weaponSkins[wid]||{}).skinId||'',
      pos:[+els.taX.value,+els.taY.value,+els.taZ.value],rot:[0,+els.taR.value,0],scale:+els.taS.value,
      adsPos:[0,-.16,-.35],key:adminKey()};
    const r=await fetch(apiBase()+'/weapon-skins',{method:'POST',headers:editorHeaders(),body:JSON.stringify(body)}).then(x=>x.json());
    toast(r.ok?'AJUSTE SALVO':'FALHA AO SALVAR',r.ok?'green':'red');
  });
  els.wName.addEventListener('input',()=>{ if(!els.wId.value) els.wId.value=els.wName.value.toLowerCase().replace(/[^a-z0-9]+/g,'_').replace(/^_|_$/g,''); });
  els.weaponSaveBtn.addEventListener('click',async()=>{
    const body={id:els.wId.value,name:els.wName.value,category:els.wCat.value,skinId:els.wSkin.value,
      damage:+els.wDamage.value,fireRate:+els.wRate.value,magSize:+els.wMag.value,reloadTime:+els.wReload.value,
      spread:+els.wSpread.value,range:+els.wRange.value,falloff:+els.wFalloff.value,pellets:+els.wPellets.value,
      headshotMult:+els.wHeadshot.value,adsFov:+els.wAds.value,soundProfile:els.wSound.value,priceCredits:+els.wPrice.value,
      key:adminKey()};
    const r=await fetch(apiBase()+'/weapons',{method:'POST',headers:editorHeaders(),body:JSON.stringify(body)}).then(x=>x.json());
    if(r.ok){ toast('ARMA SALVA: '+r.weapon.name,'green'); refreshWeaponStudio(); }
    else toast('FALHA: '+(r.error||'erro'),'red');
  });
  els.adminLock.addEventListener('click',openAdminLogin);
  els.adminLoginBtn.addEventListener('click',()=>tryAdminLogin(els.adminLoginKey.value.trim()));
  els.adminLoginCancel.addEventListener('click',()=>els.adminLogin.classList.add('hidden'));
  els.rankWindow.addEventListener('change',refreshRanking);
  els.factionSelect.addEventListener('change',async()=>{
    await fetch(apiBase()+'/factions',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({token:playerToken,faction:els.factionSelect.value})}).catch(()=>{});
    refreshFactions(); toast('FACÇÃO ALTERADA','cyan');
  });
  els.lobbySkin.addEventListener('change',()=>selectSkin(els.lobbySkin.value));
  els.buySkin.addEventListener('click',buySelectedSkin);
  if(els.equipSkin) els.equipSkin.addEventListener('click',equipSelectedSkin);
  let joyId=null;
  const setJoy=e=>{
    const r=els.joy.getBoundingClientRect();
    const x=clamp((e.clientX-r.left-r.width/2)/(r.width*.38),-1,1);
    const y=clamp((e.clientY-r.top-r.height/2)/(r.height*.38),-1,1);
    G.touch.x=x; G.touch.y=y;
    els.joyKnob.style.left=(38+x*34)+'px'; els.joyKnob.style.top=(38+y*34)+'px';
  };
  els.joy.addEventListener('pointerdown',e=>{ joyId=e.pointerId; els.joy.setPointerCapture(e.pointerId); setJoy(e); });
  els.joy.addEventListener('pointermove',e=>{ if(e.pointerId===joyId) setJoy(e); });
  const endJoy=e=>{ if(e.pointerId!==joyId) return; joyId=null; G.touch.x=0; G.touch.y=0; els.joyKnob.style.left='38px'; els.joyKnob.style.top='38px'; };
  els.joy.addEventListener('pointerup',endJoy); els.joy.addEventListener('pointercancel',endJoy);
  let lookId=null,lastLX=0,lastLY=0;
  els.touchLook.addEventListener('pointerdown',e=>{ lookId=e.pointerId; lastLX=e.clientX; lastLY=e.clientY; els.touchLook.setPointerCapture(e.pointerId); });
  els.touchLook.addEventListener('pointermove',e=>{
    if(e.pointerId!==lookId||G.mode!=='playing') return;
    player.dir+=(e.clientX-lastLX)*G.sens*1.6;
    player.pitch=clamp(player.pitch-(e.clientY-lastLY)*G.sens*1.6,-.85,.85);
    lastLX=e.clientX; lastLY=e.clientY;
  });
  const endLook=e=>{ if(e.pointerId===lookId) lookId=null; };
  els.touchLook.addEventListener('pointerup',endLook); els.touchLook.addEventListener('pointercancel',endLook);
  document.querySelectorAll('[data-touch]').forEach(b=>{
    const act=b.dataset.touch;
    b.addEventListener('pointerdown',e=>{
      e.preventDefault();
      if(act==='fire') G.touch.fire=true;
      else if(act==='jump') player.jumpQueued=1;
      else if(act==='dash') dash();
      else if(act==='reload') startReload();
      else if(act==='use') interact();
    });
    const stop=()=>{ if(act==='fire') G.touch.fire=false; };
    b.addEventListener('pointerup',stop); b.addEventListener('pointercancel',stop); b.addEventListener('pointerleave',stop);
  });
  els.settingsBtn.addEventListener('click',openSettings);
  const tBtn=$('tacticalBtn'), sBtn=$('smokeBtn');
  if(tBtn) tBtn.addEventListener('click',()=>useTactical('frag'));
  if(sBtn) sBtn.addEventListener('click',()=>useTactical('smoke'));
  els.inviteBtn&&els.inviteBtn.addEventListener('click',()=>copyInviteLink());
  const pauseInvite=$('pauseInviteBtn');
  if(pauseInvite) pauseInvite.addEventListener('click',()=>copyInviteLink());  els.settingsClose.addEventListener('click',closeSettings);
  for(const input of [els.setSens,els.setFov,els.setVol]) input.addEventListener('input',applySettings);
  if(els.setLaser) els.setLaser.addEventListener('change',applySettings);
  els.extractAgain.addEventListener('click',()=>{ els.extractScreen.classList.add('hidden'); toast('NOVA INCURSÃO','gold'); requestLock(); sfx.click(); });
  els.respawnBtn.addEventListener('click',respawn);
  els.mapClose.addEventListener('click',closeMap);
  els.diagClose.addEventListener('click',closeDiag);
  els.copyDiag.addEventListener('click',async()=>{
    const txt=JSON.stringify(diagSnapshot(),null,2);
    try{ await navigator.clipboard.writeText(txt); toast('RELATÓRIO COPIADO','green'); }
    catch(e){ toast('COPIA INDISPONÍVEL','red'); }
  });
  els.worldmap.addEventListener('click',e=>{
    const r=els.worldmap.getBoundingClientRect();
    const x=clamp((e.clientX-r.left)/r.width*MW,1,MW-1), y=clamp((e.clientY-r.top)/r.height*MH,1,MH-1);
    G.waypoint={x,y}; toast('WAYPOINT MARCADO','cyan'); drawWorldMap(); sfx.click();
  });
  document.addEventListener('keydown',e=>{
    const t=e.target, tag=t&&t.tagName?String(t.tagName).toUpperCase():'';
    const typing=tag==='INPUT'||tag==='TEXTAREA'||tag==='SELECT'||!!(t&&t.isContentEditable);
    if(typing){
      // Digitando no chat/lobby: nenhum atalho do jogo dispara e o texto
      // (inclusive espaço) segue normal.
      if(t===els.chatInput){
        if(e.code==='Enter'){
          const v=els.chatInput.value.trim();
          if(v) netChat(v,els.chatInput.dataset.channel||'room');
          closeChat();
        } else if(e.code==='Escape') closeChat();
      } else if(e.code==='Escape'&&t&&t.blur) t.blur();
      return;
    }
    if(['Tab','Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','F1','F3','F4'].includes(e.code)) e.preventDefault();
    if(e.code==='F1'){ showHelpModal('inicio'); return; }
    if(e.code==='KeyA'&&e.ctrlKey&&e.shiftKey){ openAdminLogin(); return; }
    if((e.code==='AltLeft'||e.code==='AltRight'||e.code==='Backquote')&&!e.ctrlKey&&!e.shiftKey){
      e.preventDefault(); toggleCursorLock(); return;
    }
    if(e.shiftKey&&e.code==='KeyP'&&G.isAdmin&&document.body.classList.contains('admin-session')){ toggleFreecam(); return; }
    if(e.code==='F5'&&G.isAdmin&&document.body.classList.contains('admin-session')){ e.preventDefault(); if(G.editorActive) playHere(); else returnToStudio(); return; }
    if(G.grip.active&&['KeyW','KeyE','KeyR'].includes(e.code)){
      const m={KeyW:'translate',KeyE:'rotate',KeyR:'scale'}[e.code];
      setGripMode(m); return;
    }
    if(G.mode==='editor'&&e.code==='KeyF'&&G.freecam.active){ freecamFocus(); return; }
    if(G.testMode&&e.code==='F2'){ e.preventDefault(); G.testAdjust=!G.testAdjust; els.testAdjustPanel.classList.toggle('hidden',!G.testAdjust); return; }
    if(G.testMode&&e.code==='Escape'){ exitWeaponTest(); return; }
    G.keys.add(e.code);
    if(G.vehicle&&['KeyW','KeyA','KeyS','KeyD','Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)){
      if(e.code==='Space'&&G.vehicles.get(G.vehicle)) netSend({type:'vehicle',action:'horn'});
      sendVehicleInput(); return;
    }
    if(G.mode==='editor'&&e.code==='KeyV'){
      G.editor.tool=G.editor.tool==='gizmo'?'fly':'gizmo';
      toast('MODO '+(G.editor.tool==='gizmo'?'GIZMO · W/E/R':'VOO · WASD'),'cyan');
      return;
    }
    if(G.mode==='editor'&&G.editor.tool==='gizmo'&&G.editor.selected&&['KeyW','KeyE','KeyR'].includes(e.code)){
      const m={KeyW:'translate',KeyE:'rotate',KeyR:'scale'}[e.code];
      if(T3.gizmo) T3.gizmo.setMode(m);
      toast('GIZMO: '+m.toUpperCase(),'cyan');
      return;
    }
    if(G.mode==='editor'&&e.code==='KeyH'){ toggleStudioDock(); return; }
    if(G.mode==='editor'&&e.code==='KeyI'){ editorEyedropper(); return; }
    if(G.mode==='editor'&&e.code==='KeyL'){
      G.editor.lineStart=G.editor.target?{x:G.editor.target.x,z:G.editor.target.z}:null;
      toast(G.editor.lineStart?'LINHA: PONTO A MARCADO':'MIRE O PONTO A PRIMEIRO',G.editor.lineStart?'green':'red'); return;
    }
    if(e.repeat) return;
    if(e.code==='Escape'){
      if(els.helpModal.open||!els.helpModal.classList.contains('hidden')){ hideHelpModal(); return; }
      if(G.mode==='editor'){ closeEditor(); return; }
      if(G.mode==='playing') pauseGame();
      else if(G.mode==='paused') resumeGame();
      else if(G.mode==='map') closeMap();
      else if(G.mode==='diag') closeDiag();
      else if(G.mode==='settings') closeSettings();
    } else if(e.code==='F4') cycleSpectator();
    else if(e.code==='F3'){ if(G.mode==='diag') closeDiag(); else openDiag(); }
    else if(e.code==='KeyM'){ if(G.mode==='map') closeMap(); else if(G.mode==='playing'||G.mode==='paused') openMap(); }
    else if(e.code==='Tab'){ if(G.mode==='playing'||G.mode==='demo') toggleScore(true); }
    else if(e.code==='KeyR') startReload();
    else if(G.mode==='editor'&&e.code==='KeyG'){ G.editor.grid=!G.editor.grid; if(els.gridToggle) els.gridToggle.textContent='GRADE: '+(G.editor.grid?'ON':'OFF')+' (G)'; toast('GRADE '+(G.editor.grid?'ON':'OFF'),'cyan'); }
    else if(G.mode==='editor'&&e.code==='KeyR'){ G.editor.yaw=wrap(G.editor.yaw+(e.shiftKey?Math.PI/2:Math.PI/4)); updateEditorAim(); }
    else if(G.mode==='editor'&&e.code==='KeyF'){ editorSelect(); }
    else if(G.mode==='editor'&&e.code==='KeyD'&&(e.ctrlKey||e.altKey)){ editorDuplicate(); }
    else if(G.mode==='editor'&&e.code==='KeyZ'&&e.ctrlKey){ editorUndo(); }
    else if(G.mode==='editor'&&e.code==='KeyY'&&e.ctrlKey){ editorRedo(); }
    else if(G.mode==='editor'&&e.code==='PageUp'){ editorNudge('h',G.editor.grid?G.editor.gridSize:.25); editorPushCurrent(); }
    else if(G.mode==='editor'&&e.code==='PageDown'){ editorNudge('h',-(G.editor.grid?G.editor.gridSize:.25)); editorPushCurrent(); }
    else if(G.mode==='editor'&&e.code==='ArrowLeft'){ editorNudge('x',-(G.editor.grid?G.editor.gridSize:.25)); editorPushCurrent(); }
    else if(G.mode==='editor'&&e.code==='ArrowRight'){ editorNudge('x',G.editor.grid?G.editor.gridSize:.25); editorPushCurrent(); }
    else if(G.mode==='editor'&&e.code==='ArrowUp'){ editorNudge('z',-(G.editor.grid?G.editor.gridSize:.25)); editorPushCurrent(); }
    else if(G.mode==='editor'&&e.code==='ArrowDown'){ editorNudge('z',G.editor.grid?G.editor.gridSize:.25); editorPushCurrent(); }
    else if(G.mode==='editor'&&e.code.startsWith('Digit')){
      // hotbar removida em v6.3.0 — slots 1-9 não selecionam mais props.
    }
    else if(e.code==='Digit1') switchWeapon(0);
    else if(e.code==='Digit2') switchWeapon(1);
    else if(e.code==='Digit3') switchWeapon(2);
    else if(e.code==='Digit4') switchWeapon(3);
    else if(e.code==='Space') player.jumpQueued=1;
    else if(e.code==='KeyQ') dash();
    else if(e.code==='KeyE'&&G.mode!=='editor') interact();
    else if(G.mode==='editor'&&(e.code==='Equal'||e.code==='NumpadAdd')){ G.editor.scale=clamp(G.editor.scale+.1,.3,4); updateEditorAim(); }
    else if(G.mode==='editor'&&(e.code==='Minus'||e.code==='NumpadSubtract')){ G.editor.scale=clamp(G.editor.scale-.1,.3,4); updateEditorAim(); }
    else if(e.code==='KeyT'&&G.mode==='playing'&&G.net.connected){
      openChat();
    }
    else if(e.code==='KeyG'&&G.mode==='playing'&&G.net.connected) netPing(0);
    else if(e.code==='KeyC'&&G.mode==='playing') G.crouch=!G.crouch;
    else if(e.code==='KeyY'&&G.mode==='playing'){ G.inspect=1.6; addFeed('sys','Inspecionando '+WEAPONS[G.wi].name+' · mods: '+(G.net.mods.join(', ')||'nenhum')+'.'); }
    else if(e.code==='KeyX'&&G.mode==='playing'&&G.net.connected){ useTactical(e.shiftKey?'smoke':'frag'); }
    else if(e.code==='KeyP'&&G.mode==='editor') editorPublish();
    else if(e.code==='KeyH'){ if(G.mode==='playing'&&!player.recallActive){ player.recallActive=true; player.recall=0; addFeed('sys','Canalizando retorno ao posto (6 s).'); } }
    else if(e.code==='Enter'&&G.mode==='dead') respawn();
  });
  document.addEventListener('keyup',e=>{
    G.keys.delete(e.code);
    if(G.vehicle) sendVehicleInput();
    if(e.code==='Tab') toggleScore(false);
  });
  window.addEventListener('blur',()=>{ G.keys.clear(); G.mouseDown=false; });
  els.game.addEventListener('mousedown',e=>{
    if(G.mode==='editor'){
      try{ const ae=document.activeElement; if(ae&&['INPUT','TEXTAREA','SELECT'].includes(ae.tagName)) ae.blur(); }catch(err){}
      if(e.button===2&&G.freecam.active){
        G.freecam.drag=true; G.freecam.lastX=e.clientX; G.freecam.lastY=e.clientY; e.preventDefault(); return;
      }
      if(e.button===0){
        G.mouseDown=true; requestLock();
        const mode=G.editor.toolMode||'select';
        if(mode==='select'||['translate','rotate','scale'].includes(mode)){
          const hit=pickEditorObject(); if(hit){ selectObject(hit,'scene'); return; }
        }
        if(mode==='eyedropper') editorEyedropper();
        else if(G.editor.brush||mode==='brush') scatterBrush();
        else editorPlace();
      }
      else if(e.button===2) editorRemove();
      else if(e.button===1) editorSelect();
      return;
    }
    if(e.button===1&&G.mode==='playing'&&G.net.connected){ e.preventDefault(); netPing(0); return; }
    if(e.button===2&&G.mode==='playing'){ G.ads=true; return; }
    if(G.mode!=='playing') return;
    if(e.button===0){ G.mouseDown=true; requestLock(); if(document.pointerLockElement!==els.game) player.dir+=0; else tryFire(); }
  });
  window.addEventListener('mouseup',e=>{ G.mouseDown=false; G.freecam.drag=false; if(e.button===2) G.ads=false; });
  document.addEventListener('mousemove',e=>{
    if(G.freecam.active){
      const f=G.freecam;
      if(f.drag){
        f.targetYaw-=(e.clientX-f.lastX)*.004;
        f.targetPitch=clamp(f.targetPitch-(e.clientY-f.lastY)*.004,-1.5,1.5);
        f.lastX=e.clientX; f.lastY=e.clientY; return;
      }
      // Cursor preso (Shift+P em jogo) ou arraste com botão esquerdo no canvas:
      // o mouse deve girar a FREECAM, não o boneco.
      if(document.pointerLockElement===els.game){
        f.targetYaw-=e.movementX*.003;
        f.targetPitch=clamp(f.targetPitch-e.movementY*.003,-1.5,1.5); return;
      }
      if((e.buttons&1)&&G.mouseDown&&!G.gizmoDragging&&!G.grip.active){
        f.targetYaw-=e.movementX*.004;
        f.targetPitch=clamp(f.targetPitch-e.movementY*.004,-1.5,1.5); return;
      }
    }
    if(G.net.chatOpen) return;
    if(G.mode!=='playing'&&G.mode!=='editor') return;
    if(document.pointerLockElement===els.game||G.mouseDown){
      player.dir+=e.movementX*G.sens;
      player.pitch=clamp(player.pitch-e.movementY*G.sens,-.85,.85);
      G.swayX=clamp(G.swayX-e.movementX*.002,-1,1);
    }
  });
  window.addEventListener('wheel',e=>{
    if(G.mode==='editor'){
      e.preventDefault();
      if(G.freecam.active){
        G.freecam.speed=clamp(G.freecam.speed*(e.deltaY>0?.88:1.14),4,80);
        toast('VELOCIDADE CÂMERA: '+Math.round(G.freecam.speed)+' m/s','cyan');
      } else { G.editor.yaw=wrap(G.editor.yaw+(e.deltaY>0?.18:-.18)); updateEditorAim(); }
      return;
    }
    if(G.mode!=='playing') return;
    e.preventDefault(); switchWeapon((G.wi+(e.deltaY>0?1:WEAPONS.length-1))%WEAPONS.length);
  },{passive:false});
  els.game.addEventListener('contextmenu',e=>e.preventDefault());
  document.addEventListener('pointerlockchange',()=>{
    if(document.pointerLockElement!==els.game&&G.mode==='playing'&&!G.demo&&!G.testMode&&!G.net.chatOpen&&!G.pointerToggle) pauseGame();
  });
  window.addEventListener('resize',resize);
  if(window.ResizeObserver&&els.game){ try{ new ResizeObserver(()=>resize()).observe(els.game); }catch(e){} }
}
function updateStartInfo(){
  const cleared=Object.values(save.bossKills).reduce((a,b)=>a+b,0);
  els.saveInfo.textContent=save.level>1||cleared?('Operador salvo · NV '+save.level+' · '+cleared+' domínios · '+save.cores+' núcleos · '+save.credits+' créditos'):'Operador novo · progresso salvo neste navegador.';
  document.querySelectorAll('.classCard').forEach(b=>b.classList.toggle('active',b.dataset.class===player.classId));
  els.playerName.value=player.name||'OPERADOR';
  els.playerModel.value=player.modelId||'padrao';
  els.soundBtn.textContent='SOM: '+(G.sound?'LIGADO':'DESLIGADO');
  els.qualityBtn.textContent='QUALIDADE: '+G.quality.toUpperCase();
  // Botão de renderizador removido: Three.js é o único motor.
}
const SCRATCH={};
const PART_POS=[0,0,0], PART_SIZE=[0,0,0];
const T3 = {THREE:null,renderer:null,scene:null,camera:null,ready:false,terrain:null,walls:null,platforms:null,mapGroup:null,
  charMeshes:{},weaponGroups:{},muzzle:null,dirLight:null,hemi:null,projectiles:null,tracers:null,ghost:null,preview:null,previewScene:null,previewCam:null,previewGroup:null,
 previewYaw:0,previewPitch:.05,previewZoom:3.2,previewDragged:false,playerRef:null};
function mat4Mul(out,a,b){
  for(let c=0;c<4;c++) for(let r=0;r<4;r++)
    out[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];
}
function finalizeMesh(P,N,name,color,budget){
  if(P.length<9) throw new Error('malha sem triângulos');
  if(!N||N.length!==P.length){
    const n2=[];
    for(let i=0;i<P.length/3;i++){
      const j=i*3;
      if(N&&N.length>=j+3&&Number.isFinite(N[j])) n2.push(N[j],N[j+1],N[j+2]);
      else n2.push(0,1,0);
    }
    N=n2;
  }
  const maxTri=clamp(Number(budget)||12000,500,60000), tris=P.length/9;
  if(tris>maxTri){
    const stride=Math.ceil(tris/maxTri), P2=[], N2=[];
    for(let t=0;t<tris;t+=stride) for(let k=0;k<9;k++){ P2.push(P[t*9+k]); N2.push(N[t*9+k]); }
    P=P2; N=N2;
  }
  let mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9];
  for(let i=0;i<P.length;i+=3) for(let k=0;k<3;k++){ mn[k]=Math.min(mn[k],P[i+k]); mx[k]=Math.max(mx[k],P[i+k]); }
  const size=Math.max(mx[0]-mn[0],mx[1]-mn[1],mx[2]-mn[2])||1, f=1.6/size;
  const cx=(mn[0]+mx[0])/2, cz=(mn[2]+mx[2])/2;
  for(let i=0;i<P.length;i+=3){
    P[i]=+((P[i]-cx)*f).toFixed(4); P[i+1]=+((P[i+1]-mn[1])*f).toFixed(4); P[i+2]=+((P[i+2]-cz)*f).toFixed(4);
    const l=Math.hypot(N[i],N[i+1],N[i+2])||1; N[i]=+(N[i]/l).toFixed(3);N[i+1]=+(N[i+1]/l).toFixed(3);N[i+2]=+(N[i+2]/l).toFixed(3);
  }
  return {id:String(name||'model').replace(/[^a-zA-Z0-9_-]/g,'').slice(0,40)||'model',name:name||'model',
    positions:P,normals:N,color:color||'#8a8f96',bounds:{min:[-.8,0,-.8],max:[.8,1.6,.8]},triangles:P.length/9};
}
function parseOBJ(text,name,color,budget){
  const vp=[],vn=[],P=[],N=[];
  for(const raw of String(text).split(/\r?\n/)){
    const s=raw.trim(); if(!s||s[0]==='#') continue;
    const a=s.split(/\s+/);
    if(a[0]==='v') vp.push([parseFloat(a[1])||0,parseFloat(a[2])||0,parseFloat(a[3])||0]);
    else if(a[0]==='vn') vn.push([parseFloat(a[1])||0,parseFloat(a[2])||0,parseFloat(a[3])||0]);
    else if(a[0]==='f'){
      const pts=a.slice(1).map(t=>{ const i=t.split('/').map(Number); return {v:vp[(i[0]||1)-1],n:vn[(i[2]||0)-1]}; }).filter(p=>p.v);
      for(let k=1;k<pts.length-1;k++) for(const p of [pts[0],pts[k],pts[k+1]]){ P.push(p.v[0],p.v[1],p.v[2]); N.push(p.n?p.n[0]:0,p.n?p.n[1]:1,p.n?p.n[2]:0); }
    }
  }
  return finalizeMesh(P,N,name,color,budget);
}
function parseNativeJSON(text,name,color,budget){
  const j=typeof text==='string'?JSON.parse(text):text;
  const pos=j.positions||j.vertices;
  if(!j||!Array.isArray(pos)) throw new Error('JSON de modelo inválido');
  return finalizeMesh(pos.slice(),Array.isArray(j.normals)?j.normals.slice():[],name||j.name,color||j.color,budget);
}
function parseSTL(text,name,color,budget){
  const P=[],N=[];
  const nums=String(text).match(/vertex\s+([-\d.eE+]+)\s+([-\d.eE+]+)\s+([-\d.eE+]+)/g)||[];
  for(let i=0;i+2<nums.length;i+=3){
    const v=nums.slice(i,i+3).map(s=>s.trim().split(/\s+/).slice(1).map(Number));
    const ax=v[1][0]-v[0][0],ay=v[1][1]-v[0][1],az=v[1][2]-v[0][2];
    const bx=v[2][0]-v[0][0],by=v[2][1]-v[0][1],bz=v[2][2]-v[0][2];
    let nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx;
    const l=Math.hypot(nx,ny,nz)||1; nx/=l;ny/=l;nz/=l;
    for(const p of v){ P.push(p[0],p[1],p[2]); N.push(nx,ny,nz); }
  }
  return finalizeMesh(P,N,name,color,budget);
}
function parseSTLBinary(buf,name,color,budget){
  const dv=new DataView(buf), count=dv.getUint32(80,true), P=[],N=[];
  for(let i=0;i<count;i++){
    const o=84+i*50;
    const nx=dv.getFloat32(o,true),ny=dv.getFloat32(o+4,true),nz=dv.getFloat32(o+8,true);
    for(let v=0;v<3;v++){
      const q=o+12+v*12;
      P.push(dv.getFloat32(q,true),dv.getFloat32(q+4,true),dv.getFloat32(q+8,true));
      N.push(nx,ny,nz);
    }
  }
  return finalizeMesh(P,N,name,color,budget);
}
function parseGLTF(text,name,color,budget){
  const j=JSON.parse(text), P=[],N=[];
  const buffers=(j.buffers||[]).map(b=>{
    if(!b.uri||!b.uri.startsWith('data:')) throw new Error('glTF com buffer externo não suportado');
    const b64=b.uri.slice(b.uri.indexOf(',')+1);
    const bin=atob(b64), u=new Uint8Array(bin.length);
    for(let i=0;i<bin.length;i++) u[i]=bin.charCodeAt(i);
    return u.buffer;
  });
  const read=(idx)=>{
    const a=j.accessors[idx], bv=j.bufferViews[a.bufferView], dv=new DataView(buffers[bv.buffer],(bv.byteOffset||0)+(a.byteOffset||0));
    const comp=a.componentType, size=a.type==='VEC3'?3:1, cs=comp===5126||comp===5125?4:2;
    const stride=bv.byteStride||size*cs;
    const out=[];
    for(let i=0;i<a.count;i++) for(let k=0;k<size;k++){
      const o=i*stride+k*cs;
      out.push(comp===5126?dv.getFloat32(o,true):comp===5125?dv.getUint32(o,true):dv.getUint16(o,true));
    }
    return out;
  };
  for(const mesh of j.meshes||[]) for(const prim of mesh.primitives||[]){
    if(prim.mode!==undefined&&prim.mode!==4) continue;
    const pos=read(prim.attributes.POSITION);
    const nor=prim.attributes.NORMAL!==undefined?read(prim.attributes.NORMAL):[];
    const idx=prim.indices!==undefined?read(prim.indices):null;
    const count=idx?idx.length:pos.length/3;
    for(let i=0;i+2<count;i+=3){
      for(const k of [0,1,2]){
        const vi=(idx?idx[i+k]:i+k)*3;
        P.push(pos[vi],pos[vi+1],pos[vi+2]);
        N.push(nor[vi]||0,nor[vi+1]||1,nor[vi+2]||0);
      }
    }
  }
  return finalizeMesh(P,N,name,color,budget);
}
function fbxNodes(buffer){
  const dv=new DataView(buffer), dec=new TextDecoder(), root=[];
  const version=dv.getUint32(23,true), wide=version>=7500, step=wide?8:4;
  let p=wide?27:23;
  const uint=()=>{ const v=wide?Number(dv.getBigUint64(p,true)):dv.getUint32(p,true); p+=step; return v; };
  function node(){
    const end=uint();
    if(end===0) return null;
    const pc=uint(), ll=uint();
    let name='';
    if(wide){
      const nl=dv.getUint8(p++);
      for(let i=0;i<nl&&p<end;i++) name+=String.fromCharCode(dv.getUint8(p++));
    } else {
      while(p<end&&dv.getUint8(p)!==0) name+=String.fromCharCode(dv.getUint8(p++));
      p++;
    }
    const values=[];
    for(let i=0;i<pc;i++){
      const t=String.fromCharCode(dv.getUint8(p++));
      if(t==='Y'){ values.push(dv.getInt16(p,true)); p+=2; }
      else if(t==='I'){ values.push(dv.getInt32(p,true)); p+=4; }
      else if(t==='L'){ values.push(Number(dv.getBigInt64(p,true))); p+=8; }
      else if(t==='F'){ values.push(dv.getFloat32(p,true)); p+=4; }
      else if(t==='D'){ values.push(dv.getFloat64(p,true)); p+=8; }
      else if(t==='S'||t==='R'){
        const n=dv.getUint32(p,true); p+=4;
        values.push(t==='S'?dec.decode(new Uint8Array(buffer,p,n)):new Uint8Array(buffer,p,n)); p+=n;
      }
      else if('bcdfil'.includes(t)){
        const n=dv.getUint32(p,true), code=dv.getUint32(p+4,true), len=dv.getUint32(p+8,true); p+=12;
        const bytes=new Uint8Array(buffer,p,len); p+=len;
        if(code!==0){ values.push({__compressed:{t,n,bytes}}); continue; }
        if(t==='f') values.push(new Float32Array(bytes.buffer,bytes.byteOffset,n));
        else if(t==='d') values.push(new Float64Array(bytes.buffer,bytes.byteOffset,n));
        else if(t==='i') values.push(new Int32Array(bytes.buffer,bytes.byteOffset,n));
        else if(t==='l') values.push(new BigInt64Array(bytes.buffer,bytes.byteOffset,n));
        else values.push(bytes);
      } else { p=end; break; }
    }
    const children=[];
    while(p<end){ const c=node(); if(!c) break; children.push(c); }
    p=end;
    return {name,values,children};
  }
  let guard=0;
  while(p<buffer.byteLength&&guard++<20000){ const n=node(); if(!n) break; root.push(n); }
  return root;
}
function arrayFromBytes(t,bytes,n){
  if(t==='f') return new Float32Array(bytes.buffer,bytes.byteOffset,n);
  if(t==='d') return new Float64Array(bytes.buffer,bytes.byteOffset,n);
  if(t==='i') return new Int32Array(bytes.buffer,bytes.byteOffset,n);
  if(t==='l') return new BigInt64Array(bytes.buffer,bytes.byteOffset,n);
  return bytes;
}
async function resolveFBXArray(v){
  if(!v||!v.__compressed) return v;
  const c=v.__compressed;
  if(typeof DecompressionStream==='undefined') throw new Error('Navegador sem DecompressionStream para FBX');
  let out=null;
  try{
    const ds=new DecompressionStream('deflate');
    out=await new Response(new Blob([c.bytes]).stream().pipeThrough(ds)).arrayBuffer();
  }catch(e){
    const ds=new DecompressionStream('deflate-raw');
    out=await new Response(new Blob([c.bytes.slice(2)]).stream().pipeThrough(ds)).arrayBuffer();
  }
  return arrayFromBytes(c.t,new Uint8Array(out),c.n);
}
async function parseFBXBinary(buffer,name,color,budget){
  const nodes=fbxNodes(buffer), geoms=[];
  const walk=n=>{ if(n.name==='Geometry') geoms.push(n); for(const c of n.children) walk(c); };
  for(const n of nodes) walk(n);
  const P=[],N=[];
  for(const geo of geoms){
    const pickArray=n=>n&&(n.values.find(v=>v&&v.__compressed)||n.values.find(v=>v&&ArrayBuffer.isView(v)));
    const verts=await resolveFBXArray(pickArray(geo.children.find(c=>c.name==='Vertices')));
    const idxNode=geo.children.find(c=>c.name==='PolygonVertexIndex');
    if(!verts||!idxNode) continue;
    const idx=await resolveFBXArray(pickArray(idxNode)); if(!idx) continue;
    let nor=[];
    for(const c of geo.children) if(c.name==='LayerElementNormal'){
      const nn=c.children.find(x=>x.name==='Normals'); if(nn&&nn.values[0]) nor=await resolveFBXArray(nn.values[0]);
    }
    let i=0;
    while(i<idx.length){
      const poly=[];
      while(i<idx.length){ const v=idx[i++]; poly.push(v<0?(~v):v); if(v<0) break; }
      for(let k=1;k+1<poly.length;k++){
        const tri=[poly[0],poly[k],poly[k+1]];
        if(tri.some(vi=>vi<0||vi*3+2>=verts.length||!Number.isFinite(vi))) continue;
        for(const vi of tri){
          P.push(verts[vi*3],verts[vi*3+1],verts[vi*3+2]);
          N.push(nor[vi*3]||0,nor[vi*3+1]||1,nor[vi*3+2]||0);
        }
      }
    }
  }
  return finalizeMesh(P,N,name,color,budget);
}
async function parseModel(data,name,color,ext,budget){
  const e=String(ext||'').toLowerCase().replace('.','');
  if(e==='fbx'){
    if(typeof data==='string') throw new Error('FBX binário: use o seletor de arquivo');
    return parseFBXBinary(data,name,color,budget);
  }
  if(e==='stl'){
    if(typeof data!=='string') return parseSTLBinary(data,name,color,budget);
    return parseSTL(data,name,color,budget);
  }
  if(e==='gltf'||e==='glb') return parseGLTF(data,name,color,budget);
  if(e==='json') return parseNativeJSON(data,name,color,budget);
  return parseOBJ(data,name,color,budget);
}
function appendBoxMesh(P,N,a,b){
  const faces=[
    [[a[0],a[1],b[2]],[b[0],a[1],b[2]],[b[0],b[1],b[2]],[a[0],b[1],b[2]],[0,0,1]],
    [[b[0],a[1],a[2]],[a[0],a[1],a[2]],[a[0],b[1],a[2]],[b[0],b[1],a[2]],[0,0,-1]],
    [[b[0],a[1],b[2]],[b[0],a[1],a[2]],[b[0],b[1],a[2]],[b[0],b[1],b[2]],[1,0,0]],
    [[a[0],a[1],a[2]],[a[0],a[1],b[2]],[a[0],b[1],b[2]],[a[0],b[1],a[2]],[-1,0,0]],
    [[a[0],b[1],b[2]],[b[0],b[1],b[2]],[b[0],b[1],a[2]],[a[0],b[1],a[2]],[0,1,0]],
    [[a[0],a[1],a[2]],[b[0],a[1],a[2]],[b[0],a[1],b[2]],[a[0],a[1],b[2]],[0,-1,0]]
  ];
  for(const f of faces){ const n=f[4]; for(const i of [0,1,2,0,2,3]){ const p=f[i]; P.push(p[0],p[1],p[2]); N.push(n[0],n[1],n[2]); } }
}
function buildBuiltinModels(){
  const make=(id,color,boxes)=>{
    const P=[],N=[];
    for(const b of boxes) appendBoxMesh(P,N,b[0],b[1]);
    G.models[id]={id,name:id,positions:P,normals:N,color,bounds:{min:[-1,0,-1],max:[1,2,1]}};
  };
  make('car','#c4473a',[
    [[-.9,.2,-.42],[.9,.7,.42]],[[-.38,.7,-.36],[.38,1.02,.36]],
    [[-.62,.02,-.46],[-.32,.28,-.34]],[[.32,.02,-.46],[.62,.28,-.34]],
    [[-.62,.02,.34],[-.32,.28,.46]],[[.32,.02,.34],[.62,.28,.46]]]);
  make('building','#8d8f96',[[[-1,0,-1],[1,3,1]],[[-.7,3,-.7],[.7,3.5,.7]]]);
  make('lamp','#5f6570',[[[-.06,0,-.06],[.06,2,-.06]],[[-.06,1.94,-.06],[.55,2.06,.06]],[[.5,1.86,-.12],[.72,2.02,.12]]]);
  make('barrier','#e0a93b',[[[-.9,0,-.12],[.9,.72,.12]],[[-.9,.28,-.14],[.9,.44,.14]]]);
  make('crate','#a07d50',[[[-.5,0,-.5],[.5,1,.5]]]);
  make('pickup_health','#ff5a4e',[[[-.3,0,-.3],[.3,.6,.3]]]);
  make('pickup_shield','#79dcff',[[[-.3,0,-.3],[.3,.6,.3]]]);
  make('pickup_ammo','#ff8a3d',[[[-.3,0,-.3],[.3,.6,.3]]]);
  make('extract_beacon','#8be08a',[[[-.25,0,-.25],[.25,2.2,.25]],[[-.6,2.1,-.6],[.6,2.35,.6]]]);
  make('loot_box','#e7c96b',[[[-.6,0,-.4],[.6,.7,.4]],[[-.65,.7,-.45],[.65,.82,.45]]]);
  G.models.extract_beacon.defaultSolid=false;
}
const RIGS = {};
function geoBox(topPivot){
  const y0=topPivot?-1:-.5, y1=topPivot?0:.5, v=[];
  const face=(pts,n)=>{ const tri=[0,1,2,0,2,3]; for(const i of tri){ const p=pts[i]; v.push(p[0],p[1],p[2],n[0],n[1],n[2]); } };
  face([[-.5,y0,.5],[.5,y0,.5],[.5,y1,.5],[-.5,y1,.5]],[0,0,1]);
  face([[.5,y0,-.5],[-.5,y0,-.5],[-.5,y1,-.5],[.5,y1,-.5]],[0,0,-1]);
  face([[.5,y0,.5],[.5,y0,-.5],[.5,y1,-.5],[.5,y1,.5]],[1,0,0]);
  face([[-.5,y0,-.5],[-.5,y0,.5],[-.5,y1,.5],[-.5,y1,-.5]],[-1,0,0]);
  face([[-.5,y1,.5],[.5,y1,.5],[.5,y1,-.5],[-.5,y1,-.5]],[0,1,0]);
  face([[-.5,y0,-.5],[.5,y0,-.5],[.5,y0,.5],[-.5,y0,.5]],[0,-1,0]);
  return new Float32Array(v);
}
function geoPrism(topPivot){
  const y0=topPivot?-1:-.5, y1=topPivot?0:.5, b=.5, t=.3, v=[];
  const face=(pts,n)=>{ for(const i of [0,1,2,0,2,3]){ const p=pts[i]; v.push(p[0],p[1],p[2],n[0],n[1],n[2]); } };
  face([[-b,y0,b],[b,y0,b],[t,y1,t],[-t,y1,t]],[0,.4,1]);
  face([[b,y0,-b],[-b,y0,-b],[-t,y1,-t],[t,y1,-t]],[0,.4,-1]);
  face([[b,y0,b],[b,y0,-b],[t,y1,-t],[t,y1,t]],[1,.4,0]);
  face([[-b,y0,-b],[-b,y0,b],[-t,y1,t],[-t,y1,-t]],[-1,.4,0]);
  face([[-t,y1,t],[t,y1,t],[t,y1,-t],[-t,y1,-t]],[0,1,0]);
  face([[-b,y0,-b],[b,y0,-b],[b,y0,b],[-b,y0,b]],[0,-1,0]);
  return new Float32Array(v);
}
function shade(hex,amount){
  const c=rgb(hex), t=rgb(amount<0?'#000000':'#ffffff'), a=Math.abs(amount);
  return '#'+c.map((v,i)=>Math.round(v+(t[i]-v)*a).toString(16).padStart(2,'0')).join('');
}
function humanoidRig(color,opt){
  opt=opt||{};
  const wide=opt.wide||1, dark=opt.limb||shade(color,-.38), light=opt.head||shade(color,.3), body=opt.body||color;
  const parts=[
    {geo:'box',parent:-1,pos:[0,.57,0],size:[.44*wide,.38,.27],color:body,role:'torso'},
    {geo:'box',parent:0,pos:[0,.3,0],size:[.24,.22,.23],color:light,role:'head'},
    {geo:'top',parent:0,pos:[0,.13,.28*wide],size:[.14,.36,.15],color:dark,role:'armR'},
    {geo:'box',parent:2,pos:[.12,-.25,0],size:[opt.weapon||.44,.08,.08],color:'#39434a',role:'weapon'},
    {geo:'top',parent:0,pos:[0,.13,-.28*wide],size:[.14,.36,.15],color:dark,role:'armL'},
    {geo:'top',parent:0,pos:[0,-.19,.12],size:[.16,.4,.17],color:dark,role:'legR'},
    {geo:'top',parent:0,pos:[0,-.19,-.12],size:[.16,.4,.17],color:dark,role:'legL'}
  ];
  if(opt.eyes){ parts.push({geo:'box',parent:1,pos:[.12,.02,.07],size:[.03,.05,.05],color:opt.eyes,role:'core'}); parts.push({geo:'box',parent:1,pos:[.12,.02,-.07],size:[.03,.05,.05],color:opt.eyes,role:'core'}); }
  if(opt.core) parts.push({geo:'box',parent:0,pos:[.2,0,0],size:[.04,.2,.16],color:opt.core,role:'core'});
  if(opt.pauldrons){ parts.push({geo:'box',parent:2,pos:[0,.02,0],size:[.26,.16,.26],color:light,role:'pauldron'}); parts.push({geo:'box',parent:4,pos:[0,.02,0],size:[.26,.16,.26],color:light,role:'pauldron'}); }
  if(opt.horns){ parts.push({geo:'top',parent:1,pos:[0,.08,.1],size:[.07,.24,.07],color:dark,role:'horn',rot:[0,0,-.3]}); parts.push({geo:'top',parent:1,pos:[0,.08,-.1],size:[.07,.24,.07],color:dark,role:'horn',rot:[0,0,.3]}); }
  if(opt.crown){ for(let i=-1;i<=1;i++) parts.push({geo:'top',parent:1,pos:[0,.12,i*.08],size:[.05,.2,.05],color:opt.crown,role:'crown'}); }
  return parts;
}
function wraithRig(spec){
  const body=spec.body||'#544978', head=spec.head||shade(body,.28), limb=spec.limb||shade(body,-.4), eyes=spec.eyes||'#79dcff';
  return [
    {geo:'prism',parent:-1,pos:[0,.42,0],size:[.52,.68,.36],color:body,role:'robe'},
    {geo:'box',parent:0,pos:[0,.24,0],size:[.22,.2,.22],color:head,role:'head'},
    {geo:'top',parent:0,pos:[0,.1,.26],size:[.11,.38,.13],color:limb,role:'armR'},
    {geo:'top',parent:0,pos:[0,.1,-.26],size:[.11,.38,.13],color:limb,role:'armL'},
    {geo:'box',parent:1,pos:[.13,0,.1],size:[.03,.04,.04],color:eyes,role:'core'},
    {geo:'box',parent:1,pos:[.13,0,-.1],size:[.03,.04,.04],color:eyes,role:'core'}
  ];
}
function rigFor(key){
  if(RIGS[key]) return RIGS[key];
  let spec;
  const skin=PLAYER_SKINS.find(s=>s.id===key)||G.skins[key];
  if(skin){
    spec={shape:'humanoid',body:skin.color||skin.body||'#8a8f96',head:skin.head||shade(skin.color||skin.body||'#8a8f96',.25),
      limb:skin.limb||shade(skin.color||skin.body||'#8a8f96',-.4),eyes:skin.eyes||'#79dcff',
      pauldrons:!!skin.pauldrons,weapon:.42,wide:skin.wide||1};
  } else if(key.startsWith('bot_')){
    const color=key.slice(4);
    spec={shape:'humanoid',body:shade(color,-.12),head:shade(color,.25),limb:shade(color,-.42),eyes:'#79dcff',weapon:.42};
  } else spec=MODELS[key]||MODELS.scav;
  let parts;
  if(spec.shape==='wraith'){
    parts=wraithRig(spec);
    if(spec.staff) parts.push({geo:'box',parent:2,pos:[.1,-.35,0],size:[.05,.7,.05],color:'#8d6a4a',role:'weapon'});
    if(spec.crown) parts.push({geo:'top',parent:1,pos:[0,.14,0],size:[.06,.26,.06],color:spec.crown,role:'crown'});
  } else {
    parts=humanoidRig(spec.body||'#b58cff',spec);
  }
  RIGS[key]=parts;
  return parts;
}
function rigKey(e){
  if(e.def&&e.id) return e.def.modelId||e.id;
  if(e.skinId) return e.skinId;
  if(e.botData) return 'bot_'+e.color;
  return (MOB_TYPES[e.type]&&MOB_TYPES[e.type].modelId)||e.type;
}
function mat4TRS(out,p,r,s){
  const cx=Math.cos(r[0]),sx=Math.sin(r[0]),cy=Math.cos(r[1]),sy=Math.sin(r[1]),cz=Math.cos(r[2]),sz=Math.sin(r[2]);
  const r00=cy*cz+sy*sx*sz,r01=-cy*sz+sy*sx*cz,r02=sy*cx;
  const r10=cx*sz,r11=cx*cz,r12=-sx;
  const r20=-sy*cz+cy*sx*sz,r21=sy*sz+cy*sx*cz,r22=cy*cx;
  out[0]=r00*s[0];out[1]=r10*s[0];out[2]=r20*s[0];out[3]=0;
  out[4]=r01*s[1];out[5]=r11*s[1];out[6]=r21*s[1];out[7]=0;
  out[8]=r02*s[2];out[9]=r12*s[2];out[10]=r22*s[2];out[11]=0;
  out[12]=p[0];out[13]=p[1];out[14]=p[2];out[15]=1;
}
const charLocal=new Float32Array(16), charScratch=new Float32Array(16);
function renderModelSelect(){
  els.editorModel.replaceChildren();
  for(const id of Object.keys(G.models)){
    const o=document.createElement('option'); o.value=id; o.textContent=id;
    if(id===G.editor.modelId) o.selected=true;
    els.editorModel.append(o);
  }
}
function adminKey(){
  try{ return sessionStorage.getItem('rataria_admin_key')||''; }catch(e){ return ''; }
}
// v7.3.1 — única fonte de verdade da visibilidade administrativa.
function applyAdminVisibility(on){
  const active=!!on;
  G.isAdmin=active;
  document.body.classList.toggle('admin-session',active);
  if(els.editorBtn) els.editorBtn.style.display=active?'':'none';
  if(els.testWeaponsLobby) els.testWeaponsLobby.style.display=active?'':'none';
  if(els.adminLock) els.adminLock.style.display=active?'none':'';
  if(!active){
    document.body.classList.remove('studio-mode');
    if(els.editorScreen) els.editorScreen.classList.add('hidden');
    const wk=$('studioWorkshop'); if(wk) wk.classList.remove('open');
    G.workshopOpen=false;
    const ld=$('luaDialog'); if(ld&&ld.open&&ld.close) ld.close();
  }
}
async function validateAdminSession(){
  const key=adminKey();
  if(!key){ applyAdminVisibility(false); return false; }
  try{
    const r=await fetch(apiBase()+'/admin/auth',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({key})});
    const j=await r.json();
    if(j.ok){ applyAdminVisibility(true); return true; }
  }catch(e){}
  try{ sessionStorage.removeItem('rataria_admin_key'); }catch(e){}
  applyAdminVisibility(false);
  return false;
}
function editorHeaders(){
  const key=adminKey();
  try{ localStorage.setItem('rp-admin-key',key); }catch(e){}
  return {'Content-Type':'application/json','x-admin-key':key};
}
function updateModelList(){
  fetch(apiBase()+'/models',{cache:'no-store'}).then(r=>r.json()).then(j=>{
    const list=j.models||[];
    els.modelList.textContent='Servidor: '+list.map(m=>m.id+' ('+m.vertices+'v)').join(' · ');
    els.serverModel.replaceChildren();
    for(const m of list){ const o=document.createElement('option'); o.value=m.id; o.textContent=m.id+' · '+m.vertices+'v'; els.serverModel.append(o); }
  }).catch(()=>{ els.modelList.textContent='Servidor indisponível (modelos locais ativos).'; });
}
function prepareModel(m){
  G.pendingModel=m;
  els.previewColor.value=m.color||'#8a8f96';
  els.skinScale.value=1;
  els.previewSolid.checked=m.defaultSolid!==false;
  showModelPreview(m);
  toast('MODELO PRONTO — AJUSTE E CONFIRME','cyan');
}
function publishModel(){
  const src=G.pendingModel; if(!src){ toast('NENHUM MODELO PARA CONFIRMAR','red'); return; }
  if(src.glbBuffer){
    fetch(apiBase()+'/skins/upload',{
      method:'POST',
      headers:{'Content-Type':'model/gltf-binary','x-admin-key':adminKey(),'x-skin-id':src.id,'x-skin-name':src.name,'x-skin-category':(els.skinCategory&&els.skinCategory.value)||'map_object',
        'x-target-type':els.skinTargetType.value,'x-target-id':els.skinTargetId.value,
        'x-scale':els.skinScale.value,'x-hitbox-height':els.skinHitbox.value,
        'x-fit-pos':JSON.stringify((G.pendingFitTransform&&G.pendingFitTransform.pos)||[]),
        'x-fit-rot':JSON.stringify((G.pendingFitTransform&&G.pendingFitTransform.rot)||[]),
        'x-fit-scale':String((G.pendingFitTransform&&G.pendingFitTransform.scale)||1),
        'x-bounds':JSON.stringify(currentPreviewBounds()||src.bounds||{})},
      body:src.glbBuffer
    }).then(r=>r.json()).then(j=>{
      if(!j.ok){ toast('FALHA: '+(j.error||'upload'),'red'); return; }
      const thumb=capturePreviewThumb();
      fetch(apiBase()+'/skins/apply',{method:'POST',headers:editorHeaders(),body:JSON.stringify({
        skinId:src.id,targetType:els.skinTargetType.value,targetId:els.skinTargetId.value||src.targetId||'',thumb,
        bounds:currentPreviewBounds()||src.bounds||null,mechanic:G.mechanics[src.id]||null,key:adminKey()})}).catch(()=>{});
      G.skins[src.id]={...j.skin,imported:true,color:src.color,thumb};
      refreshSkinList(); renderModelSelect();
      toast('SKIN GLB PUBLICADA: '+src.id,'green');
      addFeed('sys','Skin GLB '+src.id+' publicada no servidor.');
    }).catch(()=>toast('FALHA NO UPLOAD','red'));
    return;
  }
  const sf=clamp(parseFloat(els.skinScale.value)||1,.5,3);
  const asSkin=els.skinTargetType.value!=='operator';
  const id=asSkin?('skin_'+String(src.id||'operador').replace(/^skin_/,'')):src.id;
  const baked=bakePreviewFit(src), thumb=capturePreviewThumb();
  const realBounds=currentPreviewBounds();
  G.pendingFit=false; G.pendingFitTransform=null;
  const m={...baked,id,name:asSkin?('Skin '+(src.name||src.id)):src.name,type:asSkin?'operator_skin':(els.skinTargetType.value==='operator'?'map_model':'entity_skin'),
    thumb,bounds:realBounds||src.bounds||null,
    targetType:els.skinTargetType.value,targetId:els.skinTargetId.value,hitboxHeight:parseFloat(els.skinHitbox.value)||1.8,
    color:els.previewColor.value||src.color,scale:sf,defaultSolid:els.previewSolid.checked,updated:Date.now()};
  G.models[m.id]=m;
  if(asSkin){ G.skins[m.id]={...m,price:300,imported:true}; refreshSkinList(); }
  if(T3.ready) rebuildMapMeshes();
  G.editor.modelId=m.id;
  renderModelSelect(); updateModelList();
  fetch(apiBase()+'/models',{method:'POST',headers:editorHeaders(),body:JSON.stringify({...m,key:adminKey()})}).catch(()=>{});
  toast('MODELO PUBLICADO: '+m.id+' · '+sf.toFixed(1)+'x','green');
  addFeed('sys','Modelo '+m.id+' publicado no servidor.');
}
function registerModel(m){ prepareModel(m); }
function openEditor(){
  if(!G.isAdmin||!document.body.classList.contains('admin-session')||!adminKey()){
    openAdminLogin(); toast('O ESTÚDIO EXIGE ACESSO ADMIN · [Ctrl+Shift+A]','gold'); sfx.click(); return false;
  }
  setupStudioLayout(); closeWorkshop();
  buildBuiltinModels();
  try{ document.activeElement&&document.activeElement.blur&&document.activeElement.blur(); }catch(e){}
  G.prev=G.mode;
  if(G.mode==='playing') document.exitPointerLock?.();
  G.mode='editor'; G.editorActive=true;
  document.body.classList.add('studio-mode');
  els.roundScreen.classList.add('hidden'); els.dead.classList.add('hidden'); els.matchHud.classList.add('hidden');
  els.start.classList.add('hidden'); els.pause.classList.add('hidden'); els.hud.classList.add('hidden');
  els.editorScreen.classList.remove('hidden');
  player.x=72.5; player.y=79.5; player.h=terrainHeight(72.5,79.5)+4;
  player.dir=-Math.PI/2; player.pitch=-.28;
  G.editor.history=[editorSnapshot()]; G.editor.historyAt=0; G.editor.selected=null;
  renderModelSelect(); renderHotbar(); updateModelList(); refreshSkinGallery(); refreshWeaponStudio();
  renderCategoryFields(els.skinCategory?els.skinCategory.value:'map_object');
  renderExplorer(); renderProperties(); renderOutliner(); setEditorTool('select'); toggleStudioDock(false);
  if(!G.freecam.active) freecamStart();
  els.skinTargetType.dispatchEvent(new Event('change'));
  initPreview().catch(()=>{});
  // Com freecam ativa o cursor precisa ficar livre para arrastar gizmos e a câmera.
  if(G.freecam.active) document.exitPointerLock?.(); else requestLock();
  sfx.click();
}
function closeEditor(){
  closeWorkshop();
  exitGrip(); if(G.freecam.active) freecamStop();
  if(T3.gizmo) T3.gizmo.detach();
  G.editorActive=false; document.body.classList.remove('studio-mode');
  els.assetWizard.classList.remove('open');
  els.editorScreen.classList.add('hidden'); G.mode='lobby';
  els.start.classList.remove('hidden'); document.exitPointerLock?.(); sfx.click();
}
function updateEditorAim(){
  const cp=Math.cos(player.pitch), dx=Math.cos(player.dir)*cp, dy=Math.sin(player.pitch), dz=Math.sin(player.dir)*cp;
  let target=null;
  for(let t=.4;t<34;t+=.22){
    const x=player.x+dx*t, z=player.y+dz*t, hy=(player.h||0)+1.55+dy*t;
    const surf=getSurfaceHeight(x,z,999);
    if(hy<=surf||solidTile(Math.floor(x),Math.floor(z))){
      target={x,z,h:surf,dist:t}; break;
    }
  }
  if(target&&G.editor.grid){
    const g=G.editor.gridSize;
    target.x=Math.round(target.x/g)*g;
    target.z=Math.round(target.z/g)*g;
    target.h=Math.round(target.h/g)*g;
  }
  G.editor.target=target;
  const e=G.editor;
  els.editorInfo.textContent='Modelo: '+e.modelId+' · escala '+(e.scale||1).toFixed(2)+' · yaw '+Math.round((e.yaw||0)*180/Math.PI)+'°'+(target?' · alvo '+target.x.toFixed(1)+','+target.z.toFixed(1):' · sem alvo');
}
function renderHotbar(){ /* v6.3.0: hotbar numérica removida — uso Explorer/Oficina/+ ADICIONAR */ }
function scatterBrush(){
  const t=G.editor.target; if(!t) return;
  const list=getMapObjects(), r=G.editor.brushRadius;
  for(let i=0;i<4;i++){
    const x=t.x+rnd(r,-r), y=t.z+rnd(r,-r);
    list.push({id:G.editor.brushKind+'_'+Date.now()+'_'+i,modelId:G.editor.brushKind,
      x:+x.toFixed(2),y:+y.toFixed(2),z:+getSurfaceHeight(x,y,999).toFixed(2),
      yaw:+rnd(TAU).toFixed(3),scale:+(.6+wr()*.8).toFixed(2),solid:true});
  }
  setMapObjects(list); editorPushHistory(); toast('PINCEL: 4 PROPS','green');
}
function exportMapJSON(){
  const blob=new Blob([JSON.stringify({objects:getMapObjects(),version:VERSION},null,1)],{type:'application/json'});
  const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='rataria-mapa.json'; a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),2000);
}
function importMapJSON(file){
  const rd=new FileReader();
  rd.onload=()=>{ try{ const j=JSON.parse(rd.result); if(Array.isArray(j.objects)){ setMapObjects(j.objects); editorPushHistory(); toast('MAPA IMPORTADO','green'); } }catch(e){ toast('JSON INVÁLIDO','red'); } };
  rd.readAsText(file);
}
function editorSnapshot(){ return JSON.stringify(getMapObjects()); }
function editorPushHistory(){
  const s=editorSnapshot();
  if(G.editor.history[G.editor.historyAt]===s) return;
  G.editor.history=G.editor.history.slice(0,G.editor.historyAt+1);
  G.editor.history.push(s);
  if(G.editor.history.length>30) G.editor.history.shift();
  G.editor.historyAt=G.editor.history.length-1;
}
function editorRestore(){
  if(T3.gizmo) T3.gizmo.detach();
  setMapObjects(JSON.parse(G.editor.history[G.editor.historyAt]||'[]'));
  G.editor.selected=null;
}
function editorUndo(){
  if(G.editor.historyAt<=0){ toast('SEM MAIS DESFazer','red'); return; }
  G.editor.historyAt--; editorRestore(); toast('DESFEITO','cyan');
}
function editorRedo(){
  if(G.editor.historyAt>=G.editor.history.length-1){ toast('SEM MAIS REFAZER','red'); return; }
  G.editor.historyAt++; editorRestore(); toast('REFEITO','cyan');
}
function editorSelect(){
  const t=G.editor.target; if(!t){ toast('MIRE UM OBJETO','red'); return; }
  let best=null,bd=3;
  for(const o of getMapObjects()){ const d=Math.hypot(o.x-t.x,o.y-t.z); if(d<bd){ bd=d; best=o; } }
  if(!best){ toast('NENHUM OBJETO ALCANÇÁVEL','red'); return; }
  if(best.locked){ toast('OBJETO TRAVADO · DESBLOQUEIE NO OUTLINER','red'); return; }
  selectObject(best,'scene');
  toast('SELECIONADO: '+best.modelId+' · V alterna gizmo, W/E/R modo','gold');
}
function editorDuplicate(){
  const s=G.editor.selected; if(!s){ toast('SELECIONE UM OBJETO PRIMEIRO','red'); return; }
  const list=getMapObjects(), copy={...s,id:s.modelId+'_'+Date.now(),x:s.x+1,y:s.y+1};
  const cal=G.modules&&G.modules.studio&&G.modules.studio.calibrator;
  if(cal&&cal.snapObjectToGround) cal.snapObjectToGround(copy);
  list.push(copy); setMapObjects(list); editorPushHistory(); G.editor.selected=copy;
  toast('OBJETO DUPLICADO','green');
}
function editorNudge(axis,amount){
  const s=G.editor.selected; if(!s) return;
  if(axis==='x') s.x=+(s.x+amount).toFixed(2);
  if(axis==='z') s.y=+(s.y+amount).toFixed(2);
  if(axis==='h') s.z=+(s.z+amount).toFixed(2);
  if(axis==='yaw') s.yaw=wrap(s.yaw+amount);
  if(axis==='scale') s.scale=clamp((s.scale||1)+amount,.2,5);
  setMapObjects(getMapObjects());
}
function editorPushCurrent(){
  const list=getMapObjects(), i=list.indexOf(G.editor.selected);
  if(i>=0) list[i]={...G.editor.selected};
  setMapObjects(list); editorPushHistory();
}
function editorPlace(){
  const t=G.editor.target; if(!t) return;
  if(G.editor.lineStart){ editorFillLine(G.editor.lineStart,t); G.editor.lineStart=null; return; }
  const model=G.models[G.editor.modelId], isPickup=!!PICKUP_MODELS[G.editor.modelId];
  const baseScale=(model&&model.scale)||1;
  const obj={modelId:G.editor.modelId,x:+t.x.toFixed(2),y:+t.z.toFixed(2),z:+t.h.toFixed(2),yaw:+(G.editor.yaw||0).toFixed(3),
    rotX:+(G.editor.rotX||0).toFixed(3),rotZ:+(G.editor.rotZ||0).toFixed(3),
    scale:+((isPickup?1:(G.editor.scale||1))*baseScale).toFixed(2),solid:model&&model.defaultSolid!==undefined?model.defaultSolid:!isPickup};
  const cal=G.modules&&G.modules.studio&&G.modules.studio.calibrator;
  if(cal&&cal.snapObjectToGround) cal.snapObjectToGround(obj);
  setMapObjects([...getMapObjects(),obj]);
  editorPushHistory();

  toast('OBJETO COLADO','green'); sfx.pickup();
}
function editorRemove(){
  const t=G.editor.target; if(!t) return;
  const list=getMapObjects();
  let bi=-1,bd=2.6;
  list.forEach((o,i)=>{ const d=Math.hypot(o.x-t.x,o.y-t.z); if(d<bd){ bd=d; bi=i; } });
  if(bi<0) return;
  list.splice(bi,1); setMapObjects(list); editorPushHistory();

  toast('OBJETO REMOVIDO','red'); sfx.click();
}
function editorPublish(){
  fetch(apiBase()+'/maps',{
    method:'POST',headers:editorHeaders(),
    body:JSON.stringify({objects:getMapObjects(),by:player.name||'OPERADOR',key:adminKey()})
  }).then(r=>r.json()).then(j=>{
    if(j.ok){
      toast('MAPA PUBLICADO','green'); addFeed('sys',j.objects+' objetos publicados no mapa.');
      if(G.modules&&G.modules.studio&&G.modules.studio.drafts) G.modules.studio.drafts.markSaved();
      const btn=els.editorPublishTop; if(btn){ btn.textContent='✓ PUBLICADO'; setTimeout(()=>{btn.textContent='💾 PUBLICAR';},1600); }
    }
  }).catch(()=>toast('FALHA AO PUBLICAR','red'));
}
async function refreshForge(){
  try{
    const j=await fetch(apiBase()+'/forge?token='+encodeURIComponent(playerToken),{cache:'no-store',headers:adminHeaders()}).then(r=>r.json());
    const owned=(G.net.stash&&G.net.stash.unlockedMods)||[];
    els.forgeCores.textContent=j.cores||0;
    els.forgeList.replaceChildren();
    for(const m of WEAPON_MODS){
      const has=owned.includes(m.id);
      const row=document.createElement('div'); row.className='rankRow';
      const label=document.createElement('span'); label.textContent=m.name+' · '+m.desc;
      const btn=document.createElement('button'); btn.type='button';
      btn.textContent=has?(G.net.mods.includes(m.id)?'EQUIPADO ✓':'EQUIPAR'):(m.cores+' núc');
      btn.style.font='10px var(--mono)'; btn.style.border='1px solid var(--ink)'; btn.style.background=has?'#8be08a':'#ffd23f';
      btn.addEventListener('click',async()=>{
        if(!has){
          const r=await fetch(apiBase()+'/forge/buy',{method:'POST',headers:adminHeaders({'Content-Type':'application/json'}),
            body:JSON.stringify({token:playerToken,modId:m.id})}).then(x=>x.json());
          if(r.ok){ G.net.stash=r.stash; toast('MOD DESBLOQUEADO','green'); }
          else toast('FALHA: '+(r.error||'erro'),'red');
        } else {
          const i=G.net.mods.indexOf(m.id);
          if(i>=0) G.net.mods.splice(i,1); else { if(G.net.mods.length>=4) G.net.mods.shift(); G.net.mods.push(m.id); }
        }
        refreshForge();
      });
      row.append(label,btn); els.forgeList.append(row);
    }
  }catch(e){}
}
let helpModulePromise=null;
function ensureHelpModule(){
  if(G.modules&&G.modules.help) return Promise.resolve(G.modules.help);
  if(!helpModulePromise) helpModulePromise=import('./src/ui/help.js?v=7.4.1&b=mx28flnt').then(H=>{
    H.init({toast,openAdminLogin,openLuaConsole:()=>{ const b=document.getElementById('luaPanelBtn'); if(b) b.click(); },
      openWorkshop,showLobbySkin,editor:()=>openEditor()});
    G.modules.help=H; return H;
  });
  return helpModulePromise;
}
async function showHelpModal(topic){
  const H=await ensureHelpModule(); H.open(topic||'inicio');
}
function hideHelpModal(){
  if(G.modules&&G.modules.help){ G.modules.help.close(); return; }
  try{ els.helpModal.close(); }catch(e){}
  els.helpModal.classList.add('hidden');
}
async function refreshWeaponShop(){
  try{
    const j=await fetch(apiBase()+'/shop/weapons?token='+encodeURIComponent(playerToken),{cache:'no-store',headers:adminHeaders()}).then(r=>r.json());
    G.net.ownedWeapons=(G.net.stash&&G.net.stash.ownedWeapons)||[];
    els.weaponShop.replaceChildren();
    if(!(j.weapons||[]).length){ els.weaponShop.textContent='Nenhuma arma customizada publicada ainda.'; return; }
    for(const w of j.weapons){
      const row=document.createElement('div'); row.className='rankRow';
      const n=document.createElement('span'); n.textContent=w.name+' · '+(w.owned?'DESBLOQUEADA':(w.priceCredits||0)+' cr');
      const b=document.createElement('button'); b.type='button'; b.textContent=w.owned?'EQUIPAR':'COMPRAR';
      b.style.font='10px var(--mono)';
      b.onclick=async()=>{
        const action=w.owned?'equip':'buy';
        const r=await fetch(apiBase()+'/shop/weapons/'+action,{method:'POST',headers:adminHeaders({'Content-Type':'application/json'}),
          body:JSON.stringify({token:playerToken,weaponId:w.id})}).then(x=>x.json());
        if(r.ok){ G.net.stash=r.stash; G.net.equippedWeapon=r.stash.equippedWeapon;
          if(action==='equip'){ const wi=WEAPONS.findIndex(x=>x.id===w.id); if(wi>=0) G.wi=wi; }
          toast(action==='buy'?'ARMA DESBLOQUEADA':'ARMA EQUIPADA','green'); refreshWeaponShop();
        } else toast('FALHA: '+(r.error||'erro'),'red');
      };
      row.append(n,b); els.weaponShop.append(row);
    }
  }catch(e){}
}
async function refreshChallenges(){
  try{
    const j=await fetch(apiBase()+'/challenges?token='+encodeURIComponent(playerToken),{cache:'no-store'}).then(r=>r.json());
    G.net.challenges=j.challenges||[]; G.net.challengeProgress=j.progress||{}; G.net.challengeDone=j.completed||[];
    els.weaponChallenges.replaceChildren();
    for(const c of G.net.challenges){
      const done=G.net.challengeDone.includes(c.id);
      const st=(G.net.challengeProgress[c.weapon]||{})[c.metric]||0;
      const d=document.createElement('div'); d.className='rankRow';
      const n=document.createElement('span'); n.textContent=(done?'✓ ':'')+c.name+' · '+c.faction;
      const v=document.createElement('b'); v.textContent=Math.min(st,c.goal)+'/'+c.goal+(done?' · OK':'');
      d.append(n,v); els.weaponChallenges.append(d);
    }
  }catch(e){}
}
async function refreshRanking(){
  try{
    const win=els.rankWindow.value;
    const j=await fetch(apiBase()+'/ranking?limit=5&window='+win,{cache:'no-store'}).then(r=>r.json());
    els.lobbyRank.replaceChildren();
    (j.players||[]).forEach((p,i)=>{
      const d=document.createElement('div'); d.className='rankRow';
      const n=document.createElement('span'); n.textContent=(i+1)+'. '+p.name;
      const v=document.createElement('b'); v.textContent=p.kills+' abates / '+(p.extractions||0)+' extrações';
      d.append(n,v); els.lobbyRank.append(d);
    });
    if(!(j.players||[]).length) els.lobbyRank.textContent='Sem registros nesta janela.';
  }catch(e){}
}
async function refreshFactions(){
  try{
    const j=await fetch(apiBase()+'/factions?token='+encodeURIComponent(playerToken),{cache:'no-store'}).then(r=>r.json());
    G.net.factions=j; G.net.faction=j.stash.faction||'avalon';
    els.factionSelect.value=G.net.faction;
    const rep=j.stash.reputation||{}, rank=(j.ranks||[]).filter(r=>(j.stash.extractions||0)>=r.extractions).pop();
    els.repText.textContent='Facção '+(j.factions[G.net.faction]||{}).name+' · extrações '+(j.stash.extractions||0)+
      ' · reputação '+(rep[G.net.faction]||0)+' · '+(rank?rank.name:'RECRUTA')+' · títulos '+((j.stash.titles||[]).join(', ')||'nenhum');
  }catch(e){}
}
function selectStudioTab(name){
  if(name==='mapa'){ closeWorkshop(); renderOutliner(); return; }
  if(['skins','armas','itens','testar'].includes(name)){
    openWorkshop();
    selectWorkshopTab(name==='testar'||name==='armas'||name==='itens'?'calibrate':'gallery');
    return;
  }
  for(const b of document.querySelectorAll('#studioTabs button')) b.classList.toggle('active',b.dataset.tab===name);
  for(const p of document.querySelectorAll('.studio-tab')) p.classList.toggle('hidden',p.id!=='tab-'+name);
}
function refreshAnimPackPanel(){
  const V=T3.visualModule; if(!V) return;
  const clips=V.ANIM_PACK_CLIPS||new Map();
  if(els.animPackCount) els.animPackCount.textContent=clips.size+' clipe(s) carregado(s)';
  const pairs=[[els.animIdle,'idle'],[els.animRun,'run'],[els.animShoot,'shoot'],[els.animJump,'jump']];
  const m=G.calibSkin&&(PLAYER_SKINS.find(s=>s.id===G.calibSkin)||G.skins[G.calibSkin]);
  for(const [el,gameState] of pairs){
    if(!el) continue;
    el.replaceChildren();
    const none=document.createElement('option'); none.value=''; none.textContent='— padrão —'; el.append(none);
    for(const [state,clip] of clips){
      const o=document.createElement('option'); o.value=state;
      o.textContent=state+' · '+(V.ANIM_PACK_SOURCES&&V.ANIM_PACK_SOURCES.get(state)||clip.name);
      el.append(o);
    }
    el.value=(m&&m.animBindings&&m.animBindings[gameState])||'';
  }
}
function boundAnimState(state,skinId){
  const m=skinId?G.skins[skinId]:(G.calibSkin&&G.skins[G.calibSkin]);
  const b=(m&&m.animBindings)||{};
  const key=state==='attack'?'shoot':state==='walk'?'run':state;
  return b[key]||state;
}
function setupLobbyLayout(){
  const shell=$('startShell'); if(!shell||shell.dataset.ready) return;
  shell.dataset.ready='1';
  const hero=$('hero'), panel=$('classPanel');
  const stage=document.createElement('section'); stage.id='lobbyStage'; stage.className='paper';
  const title=document.createElement('div'); title.className='eyebrow'; title.textContent='PALCO 3D INTERATIVO · ARRASTE/GIRE/ZOOM';
  stage.append(title);
  for(const id of ['skinCatalog','lobbyPreview','skinInfo','equipSkin']){ const e=$(id); if(e) stage.append(e); }
  const poses=document.createElement('div'); poses.className='stagePoses';
  for(const [state,label] of [['idle','🧍 IDLE'],['run','🏃 RUN'],['attack','🎯 ATTACK']]){
    const b=document.createElement('button'); b.type='button'; b.dataset.lobbyPose=state; b.textContent=label;
    b.classList.toggle('active',state==='idle'); poses.append(b);
  }
  stage.append(poses);
  const pbr=document.createElement('div'); pbr.className='pbrRow';
  pbr.innerHTML='<label>COR PRIMÁRIA<input id="pbrPrimary" type="color" value="#79dcff"></label>'+
    '<label>COR SECUNDÁRIA<input id="pbrSecondary" type="color" value="#26354d"></label>'+
    '<label>METÁLICO <span id="pbrMetalVal">0.30</span><input id="pbrMetal" type="range" min="0" max="1" step="0.01" value="0.3"></label>'+
    '<label>RUGOSIDADE <span id="pbrRoughVal">0.70</span><input id="pbrRough" type="range" min="0" max="1" step="0.01" value="0.7"></label>';
  stage.append(pbr);
  const anims=document.createElement('label'); anims.className='lobbyField';
  anims.innerHTML='ANIMAÇÃO ANIMPACK<select id="lobbyAnimClip"><option value="idle">Idle</option></select>';
  stage.append(anims);
  shell.insertBefore(stage,panel);
  for(const id of ['playerName','playerModel','roomName','squadInput','inviteBtn']) if($(id)) hero.append($(id));
  const cp=$('lobbySkin'); if(cp) cp.style.display='none';
  const th=$('lobbySkinThumb'); if(th) th.style.display='none';
  const buy=$('buySkin'); if(buy) buy.style.display='none';
  const cv=$('lobbyPreview'); if(cv) cv.style.background='#0f172a';
  try{ G.skinThumbs=JSON.parse(localStorage.getItem('rp-skin-thumbs')||'{}')||{}; }catch(e){}
  try{
    G.pbrProfile=JSON.parse(localStorage.getItem('rp-pbr')||'{}')||{};
    const p=G.pbrProfile;
    if(p.primary&&$('pbrPrimary')) $('pbrPrimary').value=p.primary;
    if(p.secondary&&$('pbrSecondary')) $('pbrSecondary').value=p.secondary;
    if(p.metallic!==undefined&&$('pbrMetal')) $('pbrMetal').value=p.metallic;
    if(p.roughness!==undefined&&$('pbrRough')) $('pbrRough').value=p.roughness;
  }catch(e){}
}
function captureSkinThumb(id){
  if(!T3.babylon||!T3.babylon.capturePreviewThumb||!els.lobbyPreview) return;
  try{
    T3.babylon.capturePreviewThumb(els.lobbyPreview).then(url=>{
      if(!url||url.length<200) return;
      G.skinThumbs[id]=url;
      try{
        const all=JSON.parse(localStorage.getItem('rp-skin-thumbs')||'{}');
        all[id]=url;
        const raw=JSON.stringify(all);
        if(raw.length<3500000) localStorage.setItem('rp-skin-thumbs',raw);
      }catch(e){}
      renderSkinCatalog();
    }).catch(()=>{});
  }catch(e){}
}
function persistPbrProfile(){
  try{
    localStorage.setItem('rp-pbr',JSON.stringify(G.pbrProfile||{}));
    if(T3.babylon&&T3.babylon.applyPbrToPreview&&els.lobbyPreview)
      T3.babylon.applyPbrToPreview(els.lobbyPreview,G.pbrProfile);
    toast('MATERIAIS SALVOS NO PERFIL','green');
  }catch(e){}
}
function setupStudioLayout(){
  const w=$('studioWorkshop'); if(!w||w.dataset.ready) return;
  w.dataset.ready='1';
  const g=$('wtab-gallery'), imp=$('wtab-import'), cal=$('wtab-calibrate'), skins=$('tab-skins');
  if(skins){
    const kids=Array.from(skins.children);
    for(const i of [1,3]) if(kids[i]) g.append(kids[i]);
    if(kids[2]) cal.append(kids[2]);          // categoryFields: apenas na CALIBRAR
    for(const i of [4,5,6]) if(kids[i]) cal.append(kids[i]);
  }
  const wizard=$('assetWizard'); if(wizard) imp.append(wizard);
  const titles={'tab-armas':'🔫 ARMAS & BINDINGS','tab-itens':'🚗 VEÍCULOS, ITENS & FERRAMENTAS','tab-testar':'🎯 ESTANDE DE TIRO'};
  for(const id of Object.keys(titles)){
    const p=$(id); if(!p) continue;
    p.classList.remove('hidden');
    const d=document.createElement('details'), s=document.createElement('summary');
    s.textContent=titles[id]; d.append(s,p); cal.append(d);
  }
  const cv=$('previewCanvas');
  if(cv&&$('workshopStage')){
    cv.style.width='100%'; cv.style.height='100%'; cv.style.margin='0'; cv.style.background='#0f172a';
    $('workshopStage').insertBefore(cv,$('workshopStage').firstChild);
  }
  applyCategoryVisibility(G.editor.modelCategory||'map_object');
}
function openWorkshop(){
  if(!G.isAdmin||!document.body.classList.contains('admin-session')||!adminKey()){
    openAdminLogin(); toast('A OFICINA EXIGE ACESSO ADMIN · [Ctrl+Shift+A]','gold'); return false;
  }
  setupStudioLayout();
  $('studioWorkshop').classList.add('open'); G.workshopOpen=true;
  if(els.modeWorkshop) els.modeWorkshop.classList.add('active');
  if(els.modeMap) els.modeMap.classList.remove('active');
  if(T3.babylon&&T3.babylon.resizePreviews) setTimeout(()=>T3.babylon.resizePreviews(),50);
  const ws=G.modules&&G.modules.studio&&G.modules.studio.workshop;
  if(ws&&ws.generateMissingThumbs) setTimeout(()=>ws.generateMissingThumbs(4).catch(()=>{}),400);
  refreshSkinGallery(); sfx.click();
}
function closeWorkshop(){
  $('studioWorkshop').classList.remove('open'); G.workshopOpen=false;
  if(els.modeWorkshop) els.modeWorkshop.classList.remove('active');
  if(els.modeMap) els.modeMap.classList.add('active');
}
function selectWorkshopTab(name){
  for(const b of document.querySelectorAll('#workshopTabs button')) b.classList.toggle('active',b.dataset.wtab===name);
  for(const p of document.querySelectorAll('#workshopBody .studio-tab')) p.classList.toggle('active',p.id==='wtab-'+name);
  const wizard=$('assetWizard'); if(wizard) wizard.classList.toggle('open',name==='import');
  if(name==='gallery') refreshSkinGallery();
  if(name==='calibrate') refreshWeaponStudio();
}
function bindDockResize(){
  const el=els.dockResize, screen=els.editorScreen;
  let dragging=false;
  el.addEventListener('pointerdown',e=>{ dragging=true; el.setPointerCapture&&el.setPointerCapture(e.pointerId); e.preventDefault(); });
  const move=e=>{
    if(!dragging) return;
    const w=clamp(Math.round(innerWidth-e.clientX),300,520);
    screen.style.setProperty('--dockW',w+'px');
  };
  el.addEventListener('pointermove',move);
  window.addEventListener('pointermove',move);
  const stop=()=>dragging=false;
  window.addEventListener('pointerup',stop);
  window.addEventListener('pointercancel',stop);
}
function toggleStudioDock(force){
  if(!els.editorScreen) return;
  const collapse=force===undefined?!els.editorScreen.classList.contains('collapsed'):!!force;
  els.editorScreen.classList.toggle('collapsed',collapse);
  if(els.studioCollapse) els.studioCollapse.textContent=collapse?'👁️ MOSTRAR MENU (H)':'👁️ RECOLHER MENU (H)';
}
function editorEyedropper(){
  const t=G.editor.target; if(!t){ toast('MIRE UM OBJETO','red'); return; }
  let best=null,bd=3;
  for(const o of getMapObjects()){ const d=Math.hypot(o.x-t.x,o.y-t.z); if(d<bd){bd=d;best=o;} }
  if(!best){ toast('NENHUM OBJETO ALCANÇÁVEL','red'); return; }
  G.editor.modelId=best.modelId; G.editor.scale=best.scale||1; G.editor.yaw=best.yaw||0; G.editor.rotX=best.rotX||0; G.editor.rotZ=best.rotZ||0;
  G.editor.modelCategory=best.skinCategory||G.editor.modelCategory;
  G.editor.selected=best;
  updateEditorAim(); renderHotbar();
  if(T3.gizmo) T3.gizmo.attach(best);
  toast('CONTA-GOTAS: '+best.modelId+' · escala '+G.editor.scale,'green');
}
function editorFillLine(a,b){
  const list=getMapObjects(), spacing=Math.max(.5,parseFloat(els.lineSpacing&&els.lineSpacing.value)||2);
  const d=Math.hypot(b.x-a.x,b.z-a.z), n=Math.max(1,Math.floor(d/spacing));
  const yaw=Math.atan2(b.z-a.z,b.x-a.x);
  for(let i=0;i<=n;i++){
    const t=n?i/n:0, x=lerp(a.x,b.x,t), z=lerp(a.z,b.z,t);
    list.push({id:G.editor.modelId+'_'+Date.now()+'_'+i,modelId:G.editor.modelId,
      x:+x.toFixed(2),y:+z.toFixed(2),z:+getSurfaceHeight(x,z,999).toFixed(2),
      yaw:+yaw.toFixed(3),scale:G.editor.scale||1,solid:true,skinCategory:G.editor.modelCategory||'map_object'});
  }
  setMapObjects(list); editorPushHistory();
  toast('LINHA: '+(n+1)+' OBJETOS CRIADOS','green');
}
function renderOutliner(){
  if(!els.outliner) return;
  els.outliner.replaceChildren();
  const list=getMapObjects().filter(o=>Math.hypot(o.x-player.x,o.y-player.y)<28).slice(0,40);
  if(!list.length){ els.outliner.textContent='Nenhum objeto em 28 m.'; return; }
  for(const o of list){
    const row=document.createElement('div'); row.style.cssText='display:flex;gap:4px;align-items:center;border-bottom:1px solid rgba(11,17,22,.15)';
    const n=document.createElement('span'); n.textContent=o.modelId+' · '+Math.round(Math.hypot(o.x-player.x,o.y-player.y))+'m'; n.style.flex='1';
    const go=document.createElement('button'); go.type='button'; go.textContent='IR'; go.style.cssText='font:9px var(--mono)';
    go.onclick=()=>{ player.x=o.x; player.y=o.y; player.h=getSurfaceHeight(o.x,o.y,999); updateEditorAim(); };
    const lk=document.createElement('button'); lk.type='button'; lk.textContent=o.locked?'🔒':'🔓'; lk.style.cssText='font:9px var(--mono)';
    lk.onclick=()=>{ o.locked=!o.locked; renderOutliner(); };
    const del=document.createElement('button'); del.type='button'; del.textContent='✕'; del.style.cssText='font:9px var(--mono)';
    del.onclick=()=>{ setMapObjects(getMapObjects().filter(x=>x!==o)); renderOutliner(); editorPushHistory(); };
    row.append(n,go,lk,del); els.outliner.append(row);
  }
}
function clientSkinCategory(m){
  if(m&&m.skinCategory) return m.skinCategory;
  const t=(m&&m.targetType)||'';
  if(t==='weapon') return 'weapon_consumable';
  if(['operator','mob','boss','custom_entity'].includes(t)) return 'character';
  if(t==='vehicle') return 'vehicle';
  if(['interactive','pickup'].includes(t)) return 'interactive';
  return 'map_object';
}
const CATEGORY_FIELDS={
  map_object:[['solid','Sólido'],['blocksBullets','Bloqueia tiros'],['surfaceType','Superfície'],['isRamp','É rampa']],
  character:[['targetRole','Papel'],['hp','HP'],['speed','Velocidade'],['damage','Dano'],['offsetY','Offset Y'],['animAmp','Animação']],
  weapon_consumable:[['weaponId','ID da arma'],['posX','Mão X'],['posY','Mão Y'],['posZ','Mão Z'],['adsZ','ADS Z'],['scale','Escala']],
  interactive:[['interactionType','Tipo'],['durationSec','Duração (s)'],['respawnSec','Respawn (s)'],['lootCredits','Créditos']],
  vehicle:[['maxSpeed','Vel. máxima'],['turnSpeed','Curva'],['hp','HP'],['runOverDamage','Dano atropelo'],['seatOffset','Banco']]
};
function renderCategoryFields(cat,meta){
  if(!els.categoryFields) return;
  const fields=PROPERTY_FIELDS[cat]||[];
  els.categoryFields.replaceChildren();
  const title=document.createElement('div'); title.className='eyebrow'; title.textContent='CONFIGURAÇÃO · '+(cat||'—');
  els.categoryFields.append(title);
  const cfg=(meta&&meta.categoryConfig)||{};
  for(const [key,label] of fields){
    const l=document.createElement('label'); l.className='lobbyField'; l.style.flex='1';
    l.textContent=label;
    const i=document.createElement('input'); i.type=key==='solid'||key==='blocksBullets'||key==='isRamp'?'checkbox':'text';
    i.id='cfg_'+key;
    if(i.type==='checkbox') i.checked=!!cfg[key]; else i.value=cfg[key]===undefined?'':cfg[key];
    i.style.width=i.type==='checkbox'?'auto':'100%';
    l.append(i); els.categoryFields.append(l);
  }
  const b=document.createElement('button'); b.type='button'; b.className='btn small cyan'; b.textContent='SALVAR CONFIGURAÇÃO DA ÁREA';
  b.style.cssText='width:100%;margin-top:6px'; b.onclick=saveCategoryConfig;
  els.categoryFields.append(b);
  applyCategoryVisibility(cat);
}
function applyCategoryVisibility(cat){
  const show=(id,on)=>{ const e=document.getElementById(id); if(e) e.style.display=on?'':'none'; };
  show('mechPanel',cat==='map_object'||cat==='interactive'||cat==='vehicle');
  show('weaponAlignPanel',cat==='weapon_consumable');
  show('animPackPanel',cat==='character');
  show('calibPanel',cat==='character'||cat==='weapon_consumable');
  show('stagePoseBar',cat==='character');
  const cross=document.getElementById('weaponCrosshair'); if(cross) cross.classList.toggle('hidden',cat!=='weapon_consumable');
}
async function saveCategoryConfig(){
  if(!G.calibSkin){ toast('SELECIONE UMA SKIN NA GALERIA','red'); return; }
  const cfg={};
  for(const [key] of (CATEGORY_FIELDS[els.skinCategory.value]||[])){
    const i=document.getElementById('cfg_'+key); if(!i) continue;
    cfg[key]=i.type==='checkbox'?i.checked:i.value;
  }
  try{
    const r=await fetch(apiBase()+'/skins/calibrate',{method:'POST',headers:adminHeaders({'Content-Type':'application/json'}),
      body:JSON.stringify({skinId:G.calibSkin,skinCategory:els.skinCategory.value,categoryConfig:cfg,key:adminKey()})}).then(x=>x.json());
    toast(r.ok?'CONFIGURAÇÃO SALVA':'FALHA: '+(r.error||'erro'),r.ok?'green':'red');
  }catch(e){ toast('FALHA AO SALVAR','red'); }
}
function applyWeaponPreviewTransform(){
  const m=previewMesh(); if(!m) return;
  const r=G.weaponPreviewRot||{x:0,y:Math.PI/2,z:0};
  m.rotation.set(r.x,r.y,r.z);
  m.position.set(parseFloat(els.waX.value)||0,parseFloat(els.waY.value)||0,parseFloat(els.waZ.value)||0);
}
function autoAlignWeaponPreview(){
  const m=previewMesh();
  if(!m||!G.modules||!G.modules.weapons||!T3.THREE){ toast('PREVIEW DE ARMA INDISPONÍVEL','red'); return; }
  const r=G.modules.weapons.autoAlignWeapon(m,T3.THREE);
  if(!r){ toast('FALHA AO ALINHAR','red'); return; }
  G.weaponPreviewAlign=r;
  G.weaponPreviewRot={x:0,y:r.rot[1],z:0};
  els.waX.value=r.pos[0]; els.waY.value=r.pos[1]; els.waZ.value=r.pos[2];
  applyWeaponPreviewTransform();
  toast('ARMA ALINHADA · CANO PARA -Z · MUZZLE Z='+r.muzzle[2],'green');
}
async function applyWeaponPreviewBinding(){
  const wid=(WEAPONS[G.wi]&&WEAPONS[G.wi].id)||'ar';
  const r=G.weaponPreviewAlign||{rot:[0,Math.PI/2,0],scale:1,adsPos:[0,-.14,-.32]};
  const body={weaponId:wid,skinId:G.calibSkin||'',
    pos:[parseFloat(els.waX.value)||0,parseFloat(els.waY.value)||0,parseFloat(els.waZ.value)||0],
    rot:[0,r.rot[1],0],scale:r.scale,adsPos:r.adsPos,key:adminKey()};
  try{
    const res=await fetch(apiBase()+'/weapon-skins',{method:'POST',headers:editorHeaders(),body:JSON.stringify(body)}).then(x=>x.json());
    if(res.ok){ G.weaponSkins[wid]={...body}; toast('BINDING APLICADO À '+(WEAPONS[G.wi]||{}).name,'green'); }
    else toast('FALHA: '+(res.error||'erro'),'red');
  }catch(e){ toast('FALHA AO SALVAR BINDING','red'); }
}
function activeWeaponObject(){
  const wid=(WEAPONS[G.wi]&&WEAPONS[G.wi].id)||'ar';
  const sk=T3.weaponSkinObjects&&T3.weaponSkinObjects.get(wid);
  if(sk&&sk.obj) return sk.obj;
  const vg=T3.weaponGroups&&T3.weaponGroups[wid];
  return vg?vg.group:null;
}
function normalizeWeaponScale(obj){
  if(!obj||!T3.THREE) return;
  const box=new T3.THREE.Box3().setFromObject(obj), size=box.getSize(new T3.THREE.Vector3());
  const max=Math.max(size.x,size.y,size.z);
  if(max>.85){ obj.scale.multiplyScalar(.55/max); toast('ARMA NORMALIZADA: '+max.toFixed(2)+' m → 0,55 m','cyan'); }
}
function syncGripFromObject(){
  const obj=G.grip.object, v=G.grip.values; if(!obj) return;
  const pos=obj.position.toArray().map(n=>+n.toFixed(3));
  const rot=[obj.rotation.x,obj.rotation.y,obj.rotation.z].map(n=>+n.toFixed(3));
  const scale=+obj.scale.x.toFixed(3);
  if(G.grip.mode==='hip'){ v.pos=pos; v.rot=rot; v.scale=scale; }
  else if(G.grip.mode==='ads'){ v.adsPos=pos; v.adsRot=rot; }
  else v.handOffset=pos;
  if(els.gripInfo) els.gripInfo.textContent='POS '+pos.join(', ')+' · ROT '+rot.map(r=>Math.round(r*180/Math.PI)).join('/')+'° · ESCALA '+scale;
}
function clearGripRig(){
  if(G.grip.rig&&T3.camera) T3.camera.remove(G.grip.rig.group);
  G.grip.rig=null; G.grip.handWeapon=null;
  if(G.grip.hiddenObj) G.grip.hiddenObj.visible=true;
  G.grip.hiddenObj=null;
}
function startGrip(){
  if(!G.isAdmin){ toast('ADMIN NECESSÁRIO','red'); return; }
  const obj=activeWeaponObject(); if(!obj){ toast('ARMA INDISPONÍVEL','red'); return; }
  G.grip.active=true; document.exitPointerLock?.();
  normalizeWeaponScale(obj);
  G.grip.object=obj; G.grip.mode='hip';
  const v=G.grip.values;
  obj.position.fromArray(v.pos); obj.rotation.fromArray(v.rot);
  if(T3.gizmo&&T3.gizmo.controls){
    T3.gizmo.controls.attach(obj); T3.gizmo.controls.enabled=true; T3.gizmo.setMode('translate');
    if(G.grip.listener) T3.gizmo.controls.removeEventListener('objectChange',G.grip.listener);
    G.grip.listener=syncGripFromObject;
    T3.gizmo.controls.addEventListener('objectChange',G.grip.listener);
  }
  if(els.gripInfo) els.gripInfo.textContent='ARRASTE O GIZMO NA ARMA · W/E/R alternam modo · HIP ativo';
  toast('ENCAIXE DIRETO NA ARMA · cursor livre','cyan');
}
function setGripTarget(mode){
  if(!G.grip.active){ startGrip(); if(!G.grip.object) return; }
  G.grip.mode=mode;
  const v=G.grip.values, obj=G.grip.hiddenObj||G.grip.object; if(!obj) return;
  if(mode==='hip'||mode==='ads'){
    clearGripRig();
    G.grip.object=obj;
    obj.visible=true;
    if(mode==='hip'){ obj.position.fromArray(v.pos); obj.rotation.fromArray(v.rot); }
    else { obj.position.fromArray(v.adsPos); if(v.adsRot) obj.rotation.fromArray(v.adsRot); }
  } else {
    if(!T3.THREE||!createHumanoidSkeleton){ toast('BONECO 3D INDISPONÍVEL','red'); return; }
    const THREE=T3.THREE;
    if(!G.grip.rig){
      const skin=PLAYER_SKINS.find(s=>s.id===player.skinId)||G.skins[player.skinId]||{};
      const rig=createHumanoidSkeleton(THREE,skin.limb||skin.body||skin.color||'#8d6b43',skin.eyes||'#ffd23f','#39434a');
      rig.group.position.set(0,-1.55,-2.2); rig.group.rotation.y=-.7;
      T3.camera.add(rig.group); G.grip.rig=rig;
    }
    if(!G.grip.handWeapon){
      const src=obj, clone=src.clone(true);
      G.grip.rig.bones.Hand_R.add(clone);
      clone.position.fromArray(v.handOffset||[0,-.08,-.16]);
      clone.scale.setScalar(v.scale||1);
      G.grip.handWeapon=clone;
      G.grip.hiddenObj=obj; obj.visible=false;
    }
    G.grip.object=G.grip.handWeapon;
  }
  if(T3.gizmo&&T3.gizmo.controls){
    T3.gizmo.controls.attach(G.grip.object); T3.gizmo.controls.enabled=true;
  }
  if(els.gripInfo) els.gripInfo.textContent='MODO: '+mode.toUpperCase()+' · arraste e depois SALVAR';
  toast('MODO DE ENCAIXE: '+mode.toUpperCase(),'cyan');
}
function setGripMode(m){ if(T3.gizmo) T3.gizmo.setMode(m); toast('GIZMO: '+m.toUpperCase(),'cyan'); }
function exitGrip(){
  G.grip.active=false;
  if(T3.gizmo&&T3.gizmo.controls){
    if(G.grip.listener) T3.gizmo.controls.removeEventListener('objectChange',G.grip.listener);
    T3.gizmo.detach();
  }
  clearGripRig();
  if(els.gripInfo) els.gripInfo.textContent='Encaixe encerrado.';
}
function saveGrip(){
  syncGripFromObject();
  const v=G.grip.values;
  const wid=(WEAPONS[G.wi]&&WEAPONS[G.wi].id)||'ar';
  const body={weaponId:wid,skinId:G.calibSkin||((G.weaponSkins[wid]||{}).skinId)||'',pos:v.pos,rot:v.rot,
    scale:v.scale,adsPos:v.adsPos,adsRot:v.adsRot||[0,0,0],handOffset:v.handOffset,key:adminKey()};
  fetch(apiBase()+'/weapon-skins',{method:'POST',headers:adminHeaders({'Content-Type':'application/json'}),body:JSON.stringify(body)})
    .then(r=>r.json()).then(j=>{
      toast(j.ok?'ENCAIXE SALVO NA ARMA':'FALHA: '+(j.error||'erro'),j.ok?'green':'red');
      if(j.ok) G.weaponSkins[wid]={...body};
    }).catch(()=>toast('FALHA AO SALVAR ENCAIXE','red'));
}
function setEditorTool(mode){
  G.editor.toolMode=mode;
  if(['translate','rotate','scale'].includes(mode)){
    G.editor.tool='gizmo'; if(T3.gizmo) T3.gizmo.setMode(mode);
    if(T3.babylon) T3.babylon.setGizmoMode(mode);
  } else if(mode==='select'){ G.editor.tool='gizmo'; if(T3.babylon) T3.babylon.setGizmoMode('bounds'); }
  else G.editor.tool='fly';
  if(mode==='eyedropper') editorEyedropper();
  if(mode==='line'){ G.editor.lineStart=G.editor.target?{x:G.editor.target.x,z:G.editor.target.z}:null; }
  for(const b of document.querySelectorAll('#studioTopBar [data-tool]')) b.classList.toggle('active',b.dataset.tool===mode);
  if(els.toolSelect) els.toolSelect.classList.toggle('active',mode==='select');
  toast('FERRAMENTA: '+mode.toUpperCase(),'cyan');
}
function freecamStart(){
  if(!T3.camera) return; // Babylon usa a câmera do próprio motor
  const f=G.freecam;
  f.pos.x=T3.camera.position.x; f.pos.y=T3.camera.position.y; f.pos.z=T3.camera.position.z;
  f.yaw=f.targetYaw=T3.camera.rotation.y; f.pitch=f.targetPitch=T3.camera.rotation.x;
  f.active=true; f.focus=null;
  if(els.freecamHud) els.freecamHud.style.display='';
  toast('FREECAM · botão direito arrasta · WASD/E/Q · scroll velocidade · F foca','cyan');
}
function freecamStop(){
  G.freecam.active=false; G.freecam.drag=false; G.freecam.focus=null;
  if(els.freecamHud) els.freecamHud.style.display='none';
  toast('FREECAM DESATIVADA','cyan');
}
function toggleFreecam(){ if(G.freecam.active) freecamStop(); else freecamStart(); }
function freecamFocus(){
  const o=G.editor.selected; if(!o){ toast('SELECIONE UM OBJETO PARA FOCAR','red'); return; }
  const f=G.freecam, cx=o.x, cy=(o.z||0)+1, cz=o.y;
  const dx=cx-f.pos.x, dy=cy-f.pos.y, dz=cz-f.pos.z, d=Math.hypot(dx,dy,dz)||1;
  f.focus={target:{x:cx-dx/d*6,y:cy-dy/d*6,z:cz-dz/d*6},look:{x:cx,y:cy,z:cz}};
  toast('FOCANDO: '+(o.modelId||o.id),'cyan');
}
function freecamUpdate(dt){
  const f=G.freecam; if(!f.active) return;
  if(f.focus){
    const k=Math.min(1,dt*4), t=f.focus;
    for(const a of ['x','y','z']) f.pos[a]+=(t.target[a]-f.pos[a])*k;
    const dx=t.look.x-f.pos.x, dy=t.look.y-f.pos.y, dz=t.look.z-f.pos.z;
    f.targetYaw=Math.atan2(-dx,-dz); f.targetPitch=Math.atan2(dy,Math.hypot(dx,dz));
    if(Math.hypot(dx,dy,dz)<.6) f.focus=null;
  } else {
    f.yaw+=wrapSigned(f.targetYaw-f.yaw)*Math.min(1,dt*14);
    f.pitch+=(f.targetPitch-f.pitch)*Math.min(1,dt*14);
    const k=G.keys;
    const fwd=(k.has('KeyW')?1:0)-(k.has('KeyS')?1:0);
    const str=(k.has('KeyD')?1:0)-(k.has('KeyA')?1:0);
    const up=(k.has('KeyE')||k.has('Space')?1:0)-(k.has('KeyQ')||k.has('KeyC')?1:0);
    const sp=f.speed*(k.has('ShiftLeft')||k.has('ShiftRight')?3:1)*dt;
    const cy=Math.cos(f.yaw), sy=Math.sin(f.yaw), cp=Math.cos(f.pitch), sn=Math.sin(f.pitch);
    f.pos.x+=(-sy*cp*fwd+cy*str)*sp;
    f.pos.y+=(sn*fwd+up)*sp;
    f.pos.z+=(-cy*cp*fwd-sy*str)*sp;
  }
  if(els.freecamHud) els.freecamHud.textContent='🎥 FREECAM · '+Math.round(f.speed)+' m/s'+(f.drag?' · ARRASTANDO':'');
}
function playHere(){
  if(!G.isAdmin) return;
  closeWorkshop();
  G.studioSnapshot=editorSnapshot();
  const f=G.freecam;
  const sx=f.active?f.pos.x:player.x, sy=f.active?f.pos.z:player.y;
  player.x=clamp(sx,2,MW-2); player.y=clamp(sy,2,MH-2); player.h=getSurfaceHeight(player.x,player.y,999);
  G.editorActive=false; document.body.classList.remove('studio-mode');
  if(T3.babylon&&T3.babylon.setStudioCamera) T3.babylon.setStudioCamera('game');
  els.editorScreen.classList.add('hidden'); els.returnStudioBtn.style.display='';
  G.mode='playing'; requestLock();
  toast('JOGANDO AQUI · F5/⏹ para voltar','green');
}
function returnToStudio(){
  if(!G.studioSnapshot) return;
  setMapObjects(JSON.parse(G.studioSnapshot));
  G.editorActive=true; document.body.classList.add('studio-mode');
  if(T3.babylon&&T3.babylon.setStudioCamera) T3.babylon.setStudioCamera('game');
  els.editorScreen.classList.remove('hidden'); els.returnStudioBtn.style.display='none';
  G.mode='editor'; document.exitPointerLock?.();
  renderExplorer(); renderProperties(); renderOutliner();
  toast('ESTÚDIO RESTAURADO · edições preservadas','cyan');
}
function editorObjectCategory(o){
  if(!o) return G.editor.modelCategory||'map_object';
  if(o.skinCategory) return o.skinCategory;
  const id=String(o.modelId||'');
  if(/car|vehicle|truck|drone/.test(id)) return 'vehicle';
  if(/beacon|loot|obelisk|terminal|pickup|chest/.test(id)) return 'interactive';
  if(/mob|boss|npc|spawn|player|character/.test(id)) return 'character';
  if(/weapon|rifle|smg|shot|sniper|medkit|shield|ammo/.test(id)) return 'weapon_consumable';
  return 'map_object';
}
function renderExplorer(){
  if(G.modules&&G.modules.studio&&G.modules.studio.explorer) return G.modules.studio.explorer.render();
  if(!els.explorerTree) return;
  const groups={map_object:[],character:[],vehicle:[],interactive:[],spawns:[]};
  for(const o of getMapObjects()){
    const c=editorObjectCategory(o);
    (groups[c]||groups.map_object).push(o);
  }
  for(const e of G.net.remote.values()){
    groups.character.push({id:e.id,modelId:e.modelId||e.type||e.kind,x:e.x,y:e.y,z:e.h||0,
      yaw:e.dir||0,scale:e.scale||1,skinCategory:'character',__entity:e});
  }
  for(const v of G.vehicles.values()){
    groups.vehicle.push({id:v.id,modelId:v.modelId||'vehicle',x:v.x,y:v.y,z:v.z||0,
      yaw:v.yaw||0,scale:1,skinCategory:'vehicle',__vehicle:v});
  }
  const labels={map_object:'📂 Construções & Prédios',character:'📂 Personagens, Mobs & NPCs',
    vehicle:'📂 Veículos',interactive:'📂 Itens Interativos',spawns:'📂 Spawns & Pickups'};
  els.explorerTree.replaceChildren();
  for(const [key,list] of Object.entries(groups)){
    const d=document.createElement('details'); d.className='folder'; d.open=key==='map_object';
    const s=document.createElement('summary'); s.textContent=labels[key]+' ('+list.length+')'; d.append(s);
    for(const o of list){
      const row=document.createElement('div'); row.className='row';
      const n=document.createElement('span'); n.textContent=(o.hidden?'🚫 ':'')+o.modelId; n.title=o.id||'';
      n.onclick=()=>selectObject(o,'explorer');
      const eye=document.createElement('button'); eye.textContent=o.hidden?'👁':'👁️';
      const synthetic=!!(o.__entity||o.__vehicle);
      eye.onclick=()=>{ o.hidden=!o.hidden; if(!synthetic) setMapObjects(getMapObjects()); renderExplorer(); };
      const lk=document.createElement('button'); lk.textContent=o.locked?'🔒':'🔓';
      lk.onclick=()=>{ o.locked=!o.locked; renderExplorer(); };
      const del=document.createElement('button'); del.textContent='🗑️';
      del.onclick=()=>{ if(o.locked){ toast('OBJETO TRAVADO','red'); return; }
        if(synthetic){ toast('ENTIDADE AO VIVO — NÃO É OBJETO DE MAPA','red'); return; }
        setMapObjects(getMapObjects().filter(x=>x!==o)); editorPushHistory(); renderExplorer(); };
      row.append(n,eye,lk,del); d.append(row);
    }
    els.explorerTree.append(d);
  }
}
// v6.3.0 — Regra de ouro: cada categoria mostra SOMENTE seus próprios campos.
const PROPERTY_FIELDS={
  map_object:[['solid','Colisão sólida','bool'],['blocksBullets','Bloqueia tiros','bool'],
    ['ramp','É rampa / escada','bool'],['surface','Superfície de impacto','select:concreto,metal,madeira,asfalto,gelo'],
    ['scale','Escala','number']],
  character:[['role','Papel','select:Operador,Mob Comum,Mini-Chefe,Chefe,NPC'],
    ['hp','HP máximo','number'],['speed','Velocidade','number'],['damage','Dano','number'],
    ['hitboxHeight','Altura hitbox','number'],['price','Preço no Lobby (cr)','number']],
  weapon_consumable:[['category','Categoria','select:Rifle,SMG,Escopeta,Sniper,Consumível'],
    ['damage','Dano','number'],['rpm','Cadência RPM','number'],['mag','Pente','number'],
    ['spread','Dispersão','number'],['range','Alcance','number'],['ads','Zoom ADS','number'],
    ['posX','Mão X','number'],['posY','Mão Y','number'],['posZ','Mão Z','number']],
  vehicle:[['maxSpeed','Velocidade máxima','number'],['turnSpeed','Curva','number'],
    ['hp','HP do veículo','number'],['runOverDamage','Dano de atropelo','number'],
    ['seatOffset','Posição do motorista','text']],
  interactive:[['interaction','Tipo','select:Cofre de Saque,Baliza de Extração,Pickup de Vida,Pickup de Escudo,Pickup de Munição'],
    ['seconds','Tempo de interação (s)','number'],['credits','Recompensa créditos','number'],['cores','Recompensa núcleos','number']]
};
function renderProperties(){
  if(G.modules&&G.modules.studio&&G.modules.studio.properties) return G.modules.studio.properties.render();
  if(!els.propertiesBody) return;
  const o=G.editor.selected;
  els.propertiesBody.replaceChildren();
  if(!o){ const d=document.createElement('div'); d.className='row'; d.textContent='Selecione um objeto na cena ou no Explorer.'; els.propertiesBody.append(d); return; }
  const cat=editorObjectCategory(o);
  const h=document.createElement('div'); h.className='row'; h.textContent='⚙️ '+cat+' · '+(o.modelId||o.id)+''; els.propertiesBody.append(h);
  for(const [key,label,type] of (PROPERTY_FIELDS[cat]||[])){
    const l=document.createElement('label'); l.textContent=label;
    let input;
    if(type==='bool'){ input=document.createElement('input'); input.type='checkbox'; input.checked=!!o[key]; }
    else if(type==='degrees'){ input=document.createElement('input'); input.type='number'; input.step='1'; input.value=Math.round((o[key]||0)*180/Math.PI); }
    else if(type.startsWith('select:')){ input=document.createElement('select'); for(const v of type.slice(7).split(',')){ const op=document.createElement('option'); op.value=v; op.textContent=v; input.append(op); } input.value=o[key]||input.options[0].value; }
    else { input=document.createElement('input'); input.type=type==='number'?'number':'text'; input.step='any'; input.value=o[key]===undefined?'':o[key]; }
    input.onchange=()=>{
      o[key]=input.type==='checkbox'?input.checked:(type==='degrees'?Number(input.value)*Math.PI/180:(type==='number'?Number(input.value):input.value));
      if(T3.gizmo&&T3.gizmo.controls&&T3.gizmo.controls.object===T3.gizmo.proxy) T3.gizmo.attach(o);
      setMapObjects(getMapObjects()); renderProperties();
    };
    l.append(input); els.propertiesBody.append(l);
  }
  const b=document.createElement('button'); b.type='button'; b.textContent='APLICAR PROPRIEDADES'; b.style.cssText='font:10px var(--mono);width:100%;margin-top:6px';
  b.onclick=()=>{ setMapObjects(getMapObjects()); editorPushHistory(); toast('PROPRIEDADES APLICADAS','green'); };
  els.propertiesBody.append(b);
  const lv=document.createElement('button'); lv.type='button'; lv.textContent='⚖️ NIVELAR (Zerar X/Z)';
  lv.style.cssText='font:10px var(--mono);width:100%;margin-top:4px;background:#79dcff';
  lv.onclick=()=>{
    o.rotX=0; o.rotZ=0; G.editor.rotX=0; G.editor.rotZ=0;
    if(T3.gizmo) T3.gizmo.attach(o);
    setMapObjects(getMapObjects()); editorPushHistory(); renderProperties(); toast('OBJETO NIVELADO','green');
  };
  els.propertiesBody.append(lv);
}
function selectObject(o,source){
  if(!o||o.locked){ toast(o&&o.locked?'OBJETO TRAVADO':'OBJETO INVÁLIDO','red'); return; }
  G.editor.selected=o; G.editor.modelId=o.modelId||G.editor.modelId;
  G.editor.scale=o.scale||1; G.editor.yaw=o.yaw||0; G.editor.rotX=o.rotX||0; G.editor.rotZ=o.rotZ||0; G.editor.modelCategory=editorObjectCategory(o);
  if(T3.gizmo){ T3.gizmo.attach(o); if(T3.gizmo.proxy) T3.gizmo.proxy.material.color.set(0xffd23f); }
  if(T3.babylon) T3.babylon.attachGizmo(null);
  renderProperties(); renderExplorer(); renderHotbar();
  if(source!=='explorer') toast('SELECIONADO: '+(o.modelId||o.id),'gold');
}
function pickEditorObject(){
  const t=G.editor.target; if(!t) return null;
  let best=null,bd=3;
  for(const o of getMapObjects()){ if(o.hidden||o.locked) continue; const d=Math.hypot(o.x-t.x,o.y-t.z); if(d<bd){bd=d;best=o;} }
  if(!best){
    for(const e of G.net.remote.values()){
      if(e.locked) continue;
      const d=Math.hypot(e.x-t.x,e.y-t.z);
      if(d<bd){ bd=d; best={id:e.id,modelId:e.modelId||e.type||'mob',x:e.x,y:e.y,z:e.h||0,
        yaw:e.dir||0,scale:e.scale||1,skinCategory:e.kind==='player'?'character':'character',__entity:e}; }
    }
  }
  if(!best){ for(const v of G.vehicles.values()){ const d=Math.hypot(v.x-t.x,v.y-t.z); if(d<bd){bd=d;best={id:v.id,modelId:v.modelId||'vehicle',x:v.x,y:v.y,z:v.z||0,yaw:v.yaw||0,scale:1,skinCategory:'vehicle',__vehicle:v};} } }
  return best;
}
function openAssetWizard(type){
  els.assetWizard.classList.add('open');
  G.assetType=type||'map_object';
  applyCategoryVisibility(G.assetType);
  for(const b of document.querySelectorAll('#assetTypes button')) b.classList.toggle('active',b.dataset.asset===G.assetType);
}
function frameAssetPreview(buffer, sourceName){
  const canvas=document.getElementById('assetPreviewCanvas');
  if(!canvas||!T3.babylon||!T3.babylon.showPreview) return Promise.resolve(null);
  canvas.style.display='block'; canvas.style.background='#0f172a';
  const url=URL.createObjectURL(new Blob([buffer],{type:'model/gltf-binary'}));
  return T3.babylon.showPreview(canvas,url,G.stageAnim||'idle').then(ctrl=>{
    if(ctrl) G.assetPreviewCtrl=ctrl;
    G.assetFramed={source:sourceName||G.assetName||'asset',stage:'Babylon',background:'#0f172a'};
    setTimeout(()=>{ try{ URL.revokeObjectURL(url); }catch(e){} },6000);
    return ctrl;
  }).catch(()=>null);
}
async function analyzeAsset(){
  const f=els.assetFile.files&&els.assetFile.files[0];
  if(!f){ toast('SELECIONE UM ARQUIVO','red'); return; }
  try{
    const M=await import('./src/validator.js?v=7.4.1&b=mx28flnt');
    const buf=await f.arrayBuffer();
    if(/\.fbx$/i.test(f.name)){
      G.assetBuffer=buf; G.assetName=f.name;
      G.assetReport={ok:true,format:'FBX',bytes:buf.byteLength};
      els.assetReport.textContent='ARQUIVO: '+f.name+' · FBX\n✅ '+Math.round(buf.byteLength/1024)+' KB\nConvertendo prévia com FBX2glTF...';
      try{
        const r=await fetch(apiBase()+'/animpack/preview-fbx',{method:'POST',headers:{'x-admin-key':adminKey(),
          'x-file-name':f.name,'Content-Type':'application/octet-stream'},body:buf});
        if(!r.ok){ const j=await r.json().catch(()=>({})); throw new Error(j.error||('HTTP '+r.status)); }
        const glb=await r.arrayBuffer();
        G.assetPreviewGlb=glb;
        els.assetReport.textContent='ARQUIVO: '+f.name+' · FBX\n✅ '+Math.round(buf.byteLength/1024)+' KB\n✅ Prévia convertida para GLB ('+Math.round(glb.byteLength/1024)+' KB) no palco escuro.\nClique em SALVAR ATIVO NO SERVIDOR para registrar o ativo.';
        await frameAssetPreview(glb,f.name);
        toast('PRÉVIA FBX PRONTA · palco Babylon','green');
      }catch(e){
        els.assetReport.textContent='ARQUIVO: '+f.name+' · FBX\n⚠️ Prévia indisponível: '+e.message+'\nO envio/SALVAR ainda converte no servidor.';
        toast('FALHA NA PRÉVIA FBX: '+e.message,'red');
      }
      return;
    }
    const r=M.inspectAsset(buf,f.name);
    G.assetReport=r; G.assetBuffer=buf; G.assetName=f.name;
    const lines=[];
    lines.push('ARQUIVO: '+f.name+' · '+r.format);
    if(!r.ok){ lines.push('❌ '+((r.error)||r.warning||'formato não suportado')); }
    else{
      const cat=G.assetType||'map_object', budget=M.budgetFor(cat);
      lines.push('✅ GEOMETRIA: '+r.tris+' triângulos · '+r.dimensions.join(' × ')+' m');
      lines.push('✅ ORÇAMENTO: '+budget.toLocaleString('pt-BR')+' tris para esta categoria (recomendado 80.000).');
      if(r.tris>budget) lines.push('⚠️ Acima do limite de '+budget.toLocaleString('pt-BR')+' tris.');
      if(r.dimensions[1]>10||r.dimensions[1]<0.1) lines.push('⚠️ Escala suspeita — use CORRIGIR ESCALA.');
      lines.push('✅ MATERIAIS: '+r.materials+' · texturas: '+r.textures+' · imagens: '+r.images+' · PBR: '+r.pbr);
      lines.push((r.hasBaseColor?'✅':'⚠️')+' BaseColor · '+(r.hasNormal?'✅':'⚠️')+' Normal · '+(r.hasRoughness?'✅':'⚠️')+' Roughness');
      lines.push('✅ OSSOS: '+r.bones+' · nós: '+r.nodes);
      lines.push('✅ ANIMAÇÕES ('+r.animations.length+'): '+(r.animations.join(', ')||'nenhuma'));
      if(r.warning) lines.push('⚠️ '+r.warning);
    }
    els.assetReport.textContent=lines.join('\n');
    document.getElementById('assetPreviewCanvas').style.display='block';
    if(r.ok) frameAssetPreview(buf);
  }catch(e){ els.assetReport.textContent='ERRO: '+e.message; }
}
async function playAssetAnimation(){
  if(!G.assetBuffer){ toast('ANALISE O ARQUIVO PRIMEIRO','red'); return; }
  try{
    const src=G.assetBuffer;
    const gltf=await loadGLBSource(src,'asset_'+Date.now());
    toast('ANIMAÇÃO CARREGADA · '+((gltf.animations||[]).length)+' clipe(s)','green');
  }catch(e){ toast('FALHA: '+e.message,'red'); }
}
async function saveAsset(){
  if(!G.assetReport||!G.assetReport.ok){ toast('ANALISE O ARQUIVO PRIMEIRO','red'); return; }
  const id=String(G.assetName||'asset').replace(/\.[^.]+$/,'').toLowerCase().replace(/[^a-z0-9_-]/g,'_');
  const blob=new Blob([G.assetBuffer],{type:'model/gltf-binary'});
  if(/\.fbx$/i.test(G.assetName||'')){
    try{
      const r=await fetch(apiBase()+'/animpack/upload',{method:'POST',headers:{'x-admin-key':adminKey(),
        'x-file-name':G.assetName,'Content-Type':'application/octet-stream'},body:G.assetBuffer}).then(x=>x.json());
      if(r.ok){
        toast('FBX CONVERTIDO · '+r.report.animations+' animação(ões) · '+r.report.bones+' osso(s)','green');
        els.assetReport.textContent='ARQUIVO: '+r.file+'\n✅ Convertido: '+r.glb+'\n✅ Animações: '+r.report.animations+' · Ossos: '+r.report.bones+' · Materiais: '+r.report.materials;
        if(T3.babylon) T3.babylon.loadAllAnimPack();
      } else toast('FALHA: '+(r.error||'erro'),'red');
    }catch(e){ toast('FALHA AO CONVERTER FBX','red'); }
    return;
  }
  try{
    const r=await fetch(apiBase()+'/skins/upload',{method:'POST',headers:{'x-admin-key':adminKey(),
      'x-skin-id':id,'x-skin-name':id,'x-skin-category':G.assetType||'map_object'},body:G.assetBuffer}).then(x=>x.json());
    toast(r.ok?'ATIVO SALVO: '+id:'FALHA: '+(r.error||'erro'),r.ok?'green':'red');
    if(r.ok){
      refreshSkinGallery(); refreshAdminUnlocks().catch(()=>{}); els.assetWizard.classList.remove('open');
      const ws=G.modules&&G.modules.studio&&G.modules.studio.workshop;
      if(ws&&ws.captureFor) ws.captureFor({id,name:id,url:'./assets/skins/'+id+'.glb',glb:true}).catch(()=>{});
      const bt=$('assetTest'); if(bt) bt.style.display='';
      toast('ATIVO SALVO · use ▶ TESTAR NO JOGO AGORA','cyan');
    }
  }catch(e){ toast('FALHA AO SALVAR','red'); }
}
function targetOptions(type){
  if(type==='operator') return ['operador'];
  if(type==='weapon') return WEAPONS.map(w=>w.id);
  if(type==='mob') return ['scav','wraith','slag','golem','herald'];
  if(type==='boss') return ['colosso','nox','igneo','glacial','tita'];
  return Object.keys(G.customEntities);
}
const MECH_FIELDS={
  static_prop:[['solid','Colisão sólida ativa','check',true],['blocksBullets','Bloqueia tiros (cobertura)','check',true],
    ['surface','Superfície de impacto','select',['metal','stone','wood','ice']]],
  vehicle:[['maxSpeed','Velocidade máxima (m/s)','number',18],['turnSpeed','Velocidade de giro','number',2.2],
    ['hp','Integridade do veículo','number',800],['runOver','Atropelar com dano','check',true],['horn','Buzina/farol','check',true],
    ['surface','Superfície de impacto','select',['metal','stone','wood','ice']]],
  combat_entity:[['role','Papel','select',['Mob Comum','Mini-Chefe','Chefe Mundial']],['hp','Vida','number',60],
    ['moveSpeed','Velocidade','number',2],['damage','Dano','number',12],
    ['attackType','Tipo de ataque','select',['Corpo a Corpo','Projétil à Distância','Área/Slam']],
    ['aggroRadius','Raio de aggro','number',18],['lootCredits','Loot: créditos','number',14],['lootCores','Loot: núcleos','number',0]],
  interactive:[['interaction','Tipo','select',['Cofre de Saque','Baliza de Extração','Pickup de Vida','Pickup de Escudo','Pickup de Munição']],
    ['duration','Tempo de interação (s)','number',3],['credits','Créditos ao usar','number',60]]
};
function mechDefaults(kind){
  const out={kind};
  for(const [key,,type,def] of (MECH_FIELDS[kind]||[])) out[key]=type==='check'?!!def:def;
  return out;
}
function renderMechFields(prefill){
  const kind=els.mechKind.value, fields=MECH_FIELDS[kind]||[];
  els.mechFields.replaceChildren();
  for(const [key,label,type,def] of fields){
    const wrap=document.createElement('label'); wrap.className='lobbyField'; wrap.style.flex='1';
    const span=document.createElement('span'); span.textContent=label; wrap.append(span);
    let input;
    if(type==='check'){ input=document.createElement('input'); input.type='checkbox'; input.checked=prefill&&prefill[key]!==undefined?!!prefill[key]:!!def; }
    else if(type==='select'){ input=document.createElement('select'); for(const v of def){ const o=document.createElement('option'); o.value=v; o.textContent=v; input.append(o); } if(prefill&&prefill[key]) input.value=prefill[key]; }
    else { input=document.createElement('input'); input.type='number'; input.value=prefill&&prefill[key]!==undefined?prefill[key]:def; }
    input.dataset.mech=key; wrap.append(input); els.mechFields.append(wrap);
  }
}
function refreshMechSkins(){
  const current=els.mechSkin.value;
  els.mechSkin.replaceChildren();
  const ids=[...new Set([...Object.keys(G.skins),...Object.keys(G.models)])].sort();
  for(const id of ids){ const o=document.createElement('option'); o.value=id; o.textContent=id; els.mechSkin.append(o); }
  if(current&&ids.includes(current)) els.mechSkin.value=current;
}
function loadSelectedMechanic(){
  const id=els.mechSkin.value, m=G.mechanics[id];
  G.mechEditing=id;
  if(m&&m.kind&&MECH_FIELDS[m.kind]){ els.mechKind.value=m.kind; renderMechFields(m); }
  else renderMechFields(null);
}
async function saveMechanic(){
  const id=els.mechSkin.value; if(!id){ toast('ESCOLHA UMA SKIN','red'); return; }
  const kind=els.mechKind.value, cfg=mechDefaults(kind);
  for(const input of els.mechFields.querySelectorAll('[data-mech]')){
    cfg[input.dataset.mech]=input.type==='checkbox'?input.checked:(input.tagName==='SELECT'?input.value:Number(input.value));
  }
  cfg.kind=kind;
  try{
    const r=await fetch(apiBase()+'/skin-mechanics',{method:'POST',headers:editorHeaders(),body:JSON.stringify({skinId:id,...cfg,key:adminKey()})}).then(x=>x.json());
    if(!r.ok){ toast('FALHA: '+(r.error||'erro'),'red'); return; }
    G.mechanics=r.mechanics;
    const skin=G.skins[id]||G.models[id];
    if(skin){ skin.mechanic=cfg; G.modelInfo[id]=G.modelInfo[id]||{}; G.modelInfo[id].mechanic=cfg; if(SHARED) SHARED.invalidateCache(); }
    await fetch(apiBase()+'/skins/apply',{method:'POST',headers:editorHeaders(),body:JSON.stringify({
      skinId:id,targetType:(skin&&skin.targetType)||'operator',targetId:(skin&&skin.targetId)||'player',
      bounds:(skin&&skin.bounds)||null,mechanic:cfg,key:adminKey()})}).catch(()=>{});
    toast('MECÂNICA SALVA: '+id,'green'); addFeed('sys','Mecânica de '+id+' configurada ('+kind+').');
  }catch(e){ toast('FALHA: '+e.message,'red'); }
}
function refreshSkinGallery(){
  const filter=els.skinFilter.value;
  els.skinGallery.replaceChildren();
  fetch(apiBase()+'/skins',{cache:'no-store',headers:adminHeaders()}).then(r=>r.json()).then(j=>{
    const list=(j.skins||j.models||[]).filter(m=>filter==='all'||clientSkinCategory(m)===filter);
    const ws=G.modules&&G.modules.studio&&G.modules.studio.workshop;
    if(ws&&ws.renderGallery){ ws.renderGallery(list); return; }
    if(!list.length){ els.skinGallery.textContent='Nenhuma skin nesta categoria.'; return; }
    els.skinGallery.style.display='grid';
    els.skinGallery.style.gridTemplateColumns='repeat(auto-fill,minmax(160px,1fr))';
    els.skinGallery.style.gap='8px';
    for(const m of list){
      const card=document.createElement('div'); card.style.cssText='border:2px solid var(--ink);padding:6px;background:var(--paper-2)';
      if(m.thumb){ const im=document.createElement('img'); im.src=m.thumb; im.alt=m.name; im.style.cssText='width:100%;height:72px;object-fit:contain;background:#e9e4d8'; card.append(im); }
      const n=document.createElement('div'); n.textContent=m.name+' · '+m.targetType+':'+(m.targetId||'—'); n.style.cssText='font:10px var(--mono);margin:4px 0'; card.append(n);
      const sel=document.createElement('select'); sel.style.cssText='width:100%;font:10px var(--mono)';
      const opts=m.targetType==='weapon'?WEAPONS.map(w=>({v:w.id,l:w.name}))
        :m.targetType==='mob'?['scav','wraith','slag','golem','herald'].map(v=>({v,l:v}))
        :m.targetType==='boss'?['colosso','nox','igneo','glacial','tita'].map(v=>({v,l:v}))
        :[{v:'player',l:'Operador'}];
      for(const o of opts){ const op=document.createElement('option'); op.value=o.v; op.textContent=o.l; sel.append(op); }
      const price=document.createElement('select'); price.style.cssText='width:100%;font:10px var(--mono)';
      for(const v of [0,300,600,1200]){ const op=document.createElement('option'); op.value=v; op.textContent=v?v+' cr':'Grátis'; price.append(op); }
      const apply=document.createElement('button'); apply.type='button'; apply.textContent='APLICAR EM...'; apply.style.cssText='font:10px var(--mono);width:100%;margin-top:4px;background:#ffd23f;border:1px solid var(--ink)';
      apply.onclick=async()=>{
        const targetType=m.targetType==='player'?'operator':m.targetType;
        const r=await fetch(apiBase()+'/skins/apply',{method:'POST',headers:editorHeaders(),body:JSON.stringify({
          skinId:m.id,targetType,targetId:sel.value,price:+price.value,thumb:m.thumb||'',
          bounds:G.skins[m.id]&&G.skins[m.id].bounds||null,mechanic:G.mechanics[m.id]||null,key:adminKey()})}).then(x=>x.json());
        toast(r.ok?'APLICADO: '+m.name:'FALHA',r.ok?'green':'red');
      };
      const cal=document.createElement('button'); cal.type='button'; cal.textContent='CALIBRAR 3D'; cal.style.cssText='font:10px var(--mono);width:100%;margin-top:4px;background:#79dcff';
      cal.onclick=()=>openCalibration(m);
      const ver=document.createElement('button'); ver.type='button'; ver.textContent='VER NO PREVIEW'; ver.style.cssText='font:10px var(--mono);width:100%;margin-top:4px';
      ver.onclick=()=>{
        G.editor.modelId=m.id; openCalibration(m);
        fetch(apiBase()+'/skins?id='+encodeURIComponent(m.id)).then(r=>r.json()).then(d=>{
          if(d.ok){ const data=d.model; registerModel({...data,positions:data.positions||data.vertices||[],normals:data.normals||[],thumb:data.thumb||m.thumb}); }
        }).catch(()=>{});
      };
      card.append(sel,price,apply,cal,ver); els.skinGallery.append(card);
    }
  }).catch(()=>{ els.skinGallery.textContent='Servidor indisponível.'; });
}
function readCalibration(){
  const rot=G.calibRot||[0,0,0];
  return {offsetY:parseFloat(els.calibOffsetY.value)||0,fitScale:parseFloat(els.calibScale.value)||1,
    animAmp:parseFloat(els.calibAmp.value)||0,fitRot:{x:rot[0],y:rot[1]},
    weaponOffset:[parseFloat(els.calibWx.value)||0,parseFloat(els.calibWy.value)||0,parseFloat(els.calibWz.value)||0]};
}
function updateCalibrationLabels(){
  els.calibOffsetYVal.textContent=(parseFloat(els.calibOffsetY.value)||0).toFixed(2);
  els.calibScaleVal.textContent=(parseFloat(els.calibScale.value)||1).toFixed(2)+'x';
  els.calibAmpVal.textContent=(parseFloat(els.calibAmp.value)||0).toFixed(2);
}
function applyCalibrationPreview(){
  if(!G.calibSkin) return;
  const c=readCalibration();
  updateCalibrationLabels();
  const mesh=previewMesh();
  if(mesh){ mesh.position.y=c.offsetY; mesh.scale.setScalar(c.fitScale); mesh.rotation.set(c.fitRot.x,c.fitRot.y,0); }
  const sm=G.skins[G.calibSkin];
  if(sm) Object.assign(sm,{fitPos:[0,c.offsetY,0],fitScale:c.fitScale,fitRot:[c.fitRot.x,c.fitRot.y,0],
    animAmp:c.animAmp,weaponOffset:c.weaponOffset});
  G.calibMeta=c;
}
function openCalibration(m){
  G.calibSkin=m.id;
  if(els.autoRigToggle) els.autoRigToggle.checked=m.autoRig!==false;
  if(els.rigMode) els.rigMode.value=['auto','full','torso','smooth'].includes(m.rigMode)?m.rigMode:'auto';
  if(els.frontYawDeg){ els.frontYawDeg.value=Math.round((m.frontYaw||0)*180/Math.PI);
    if(els.frontYawVal) els.frontYawVal.textContent=els.frontYawDeg.value; }
  refreshAnimPackPanel();
  if(els.limbSep){ els.limbSep.value=clamp(Number(m.limbSeparation||m.separation)||.26,.15,.45);
    if(els.limbSepVal) els.limbSepVal.textContent=parseFloat(els.limbSep.value).toFixed(2); }
  const cat=clientSkinCategory(m);
  if(els.skinCategory) els.skinCategory.value=cat;
  renderCategoryFields(cat,m);
  // Personagens: AnimPack no topo da CALIBRAR; demais categorias sem AnimPack.
  const wtab=document.getElementById('wtab-calibrate'), anim=document.getElementById('animPackPanel');
  if(cat==='character'&&anim&&wtab&&anim.parentNode!==wtab) wtab.insertBefore(anim,wtab.firstChild);
  applyCategoryVisibility(cat);
  if(els.weaponCrosshair) els.weaponCrosshair.classList.toggle('hidden',cat!=='weapon_consumable');
  G.calibRot=Array.isArray(m.fitRot)?m.fitRot.slice(0,2):[0,0];
  const pos=Array.isArray(m.fitPos)?m.fitPos:[0,0,0], wo=Array.isArray(m.weaponOffset)?m.weaponOffset:[0,-.06,-.12];
  els.calibName.textContent=m.name||m.id;
  els.calibOffsetY.value=clamp(Number(pos[1])||0,-1,1);
  els.calibScale.value=clamp(Number(m.fitScale)||1,.2,4);
  els.calibAmp.value=clamp(m.animAmp===undefined?1:Number(m.animAmp),0,2);
  els.calibWx.value=clamp(Number(wo[0])||0,-2,2);
  els.calibWy.value=clamp(Number(wo[1])||0,-2,2);
  els.calibWz.value=clamp(Number(wo[2])||0,-2,2);
  showModelPreview({...m,positions:m.positions||m.vertices||[]});
  applyCalibrationPreview();
}
async function saveCalibration(){
  if(!G.calibSkin){ toast('SELECIONE UMA SKIN NA GALERIA','red'); return; }
  try{
    const r=await fetch(apiBase()+'/skins/calibrate',{method:'POST',headers:adminHeaders({'Content-Type':'application/json'}),
      body:JSON.stringify({skinId:G.calibSkin,...readCalibration(),key:adminKey(),
        autoRig:!!(els.autoRigToggle&&els.autoRigToggle.checked),
        limbSeparation:parseFloat(els.limbSep&&els.limbSep.value)||.26,
        rigMode:(els.rigMode&&els.rigMode.value)||'auto',
        frontYaw:((parseFloat(els.frontYawDeg&&els.frontYawDeg.value)||0)*Math.PI/180),
        animBindings:{idle:els.animIdle&&els.animIdle.value||'',run:els.animRun&&els.animRun.value||'',
          shoot:els.animShoot&&els.animShoot.value||'',jump:els.animJump&&els.animJump.value||''}})}).then(x=>x.json());
    if(r.ok){
      if(r.skin) G.skins[r.skin.id]={...(G.skins[r.skin.id]||{}),...r.skin};
      toast('CALIBRAÇÃO SALVA: '+(r.skin&&r.skin.name||G.calibSkin),'green');
      refreshSkinGallery(); if(G.isAdmin) refreshAdminUnlocks().catch(()=>{});
    } else toast('FALHA: '+(r.error||'erro'),'red');
  }catch(e){ toast('FALHA AO SALVAR','red'); }
}
function applyWeaponSkinModel(wi){
  if(T3.babylon&&T3.babylon.setWeaponSkin){
    const wid=WEAPONS[wi].id, binding=G.weaponSkins[wid];
    const skinId=binding?binding.skinId:WEAPONS[wi].skinId;
    const skin=skinId&&(G.skins[skinId]||G.models[skinId]);
    T3.babylon.setWeaponSkin(skin||null,binding||null).catch(()=>{});
    return;
  }
  if(!T3.ready||!T3.THREE) return;
  if(!T3.weaponSkinObjects) T3.weaponSkinObjects=new Map();
  for(const [id,o] of T3.weaponSkinObjects){ o.obj.visible=(id===WEAPONS[wi].id); }
  const wid=WEAPONS[wi].id, binding=G.weaponSkins[wid];
  const skinId=binding?binding.skinId:WEAPONS[wi].skinId;
  const skin=skinId&&(G.skins[skinId]||G.models[skinId]);
  const source=skin&&(skin.glbBuffer||assetUrl(skin.url||skin.glbUrl||''));
  if(!skin||!source||(!skin.positions&&!skin.glb&&!skin.url)) return;
  if(T3.weaponSkinObjects.has(wid)) return;
  loadGLBSource(source,skin.id||wid).then(async gltf=>{
    const {clone}=await getGLTFTools(), obj=clone(gltf.scene);
    obj.scale.setScalar(binding.scale||1);
    obj.position.fromArray(binding.pos||[.22,-.22,-.45]);
    obj.rotation.fromArray(binding.rot||[0,0,0]);
    T3.camera.add(obj);
    T3.weaponSkinObjects.set(wid,{obj,binding});
  }).catch(()=>{});
}
function enterWeaponTest(id){
  const wi=WEAPONS.findIndex(w=>w.id===id);
  if(wi<0){ toast('ARMA NÃO ENCONTRADA','red'); return; }
  G.testMode=true; G.prevMode=G.mode; G.mode='playing'; G.testWeaponId=id; G.wi=wi; G.infiniteAmmo=true;
  G.ammo[wi].mag=WEAPONS[wi].mag; G.ammo[wi].reserve=WEAPONS[wi].reserve;
  G.testTargets=[
    {id:'alvo1',name:'ALVO 1',x:72,y:80,z:terrainHeight(72,80),hp:99999,maxHp:99999,hitR:.6,scale:1.6,type:'scav',sprite:SPR.mobs.scav,alive:true,damageTaken:0},
    {id:'alvo2',name:'ALVO 2',x:76,y:81,z:terrainHeight(76,81),hp:99999,maxHp:99999,hitR:.6,scale:1.6,type:'scav',sprite:SPR.mobs.scav,alive:true,damageTaken:0},
    {id:'alvo3',name:'ALVO 3',x:68,y:81,z:terrainHeight(68,81),hp:99999,maxHp:99999,hitR:.6,scale:1.6,type:'scav',alive:true,damageTaken:0}
  ];
  player.x=72; player.y=74; player.h=terrainHeight(72,74); player.dir=Math.PI/2; player.pitch=0;
  for(const el of [els.start,els.editorScreen,els.roundScreen,els.settingsScreen,els.mapScreen,els.score,els.pause]) el.classList.add('hidden');
  requestLock();
  applyWeaponSkinModel(wi);
  toast('ESTANDE: '+WEAPONS[wi].name+' · MUNIÇÃO INFINITA','green');
}
function exitWeaponTest(){
  G.testMode=false; G.testWeaponId=null; G.infiniteAmmo=false; G.testTargets=[]; G.mode=G.prevMode||'lobby';
  els.testAdjustPanel.classList.add('hidden');
  if(G.isAdmin){ els.editorScreen.classList.remove('hidden'); selectStudioTab('testar'); }
  else els.start.classList.remove('hidden');
  document.exitPointerLock?.();
}
function refreshWeaponStudio(){
  if(!els.weaponCards) return;
  els.weaponCards.replaceChildren();
  for(const w of WEAPONS){
    const card=document.createElement('div'); card.className='hud-panel'; card.style.cssText='color:#f0eadb;background:#16222b;padding:8px';
    const title=document.createElement('div'); title.style.cssText='display:flex;align-items:center;gap:6px;color:#ffd23f;font:400 16px Bangers,Impact,sans-serif';
    const titleText=document.createElement('span'); titleText.textContent=w.name+' ('+(w.id==='ar'?'AR-7':w.custom?'CUSTOM':w.id)+')'; title.append(titleText);
    const gear=document.createElement('button'); gear.type='button'; gear.textContent='⚙️'; gear.title='Editar arma no estande';
    gear.style.cssText='margin-left:auto;font:11px var(--mono);padding:2px 5px;border:1px solid #26354d;background:#0f172a;color:#38bdf8;cursor:pointer';
    gear.onclick=()=>{ G.testWeaponId=w.id; els.weaponTestStart.click(); }; title.append(gear);
    const stats=document.createElement('div'); stats.textContent='Dano '+w.dmg+' · RPM '+w.rpm+' · Pente '+w.mag+' · Alc '+w.range; stats.style.cssText='font:10px var(--mono);margin:4px 0';
    const skin=document.createElement('div'); const binding=G.weaponSkins[w.id];
    skin.textContent='Skin: '+(binding?(G.skins[binding.skinId]&&G.skins[binding.skinId].name)||binding.skinId:'Modelo Nativo 3D'); skin.style.cssText='font:10px var(--mono)';
    const sel=document.createElement('select'); sel.style.cssText='width:100%;font:10px var(--mono);margin-top:5px';
    const nat=document.createElement('option'); nat.value=''; nat.textContent='Modelo Nativo Padrão'; sel.append(nat);
    for(const s of Object.values(G.skins)){ if(s.glb||s.url||s.positions){ const o=document.createElement('option'); o.value=s.id||s[0]; o.textContent=o.value; sel.append(o); } }
    if(binding) sel.value=binding.skinId;
    const inputs=document.createElement('div'); inputs.style.cssText='display:grid;grid-template-columns:repeat(5,1fr);gap:3px;margin-top:5px';
    for(const [key,val] of [['x',binding?binding.pos[0]:.22],['y',binding?binding.pos[1]:-.22],['z',binding?binding.pos[2]:-.45],['ry',binding?binding.rot[1]:0],['s',binding?binding.scale:1]]){
      const i=document.createElement('input'); i.type='number'; i.step='0.01'; i.value=val; i.dataset.k=key; i.style.cssText='width:100%;font:10px var(--mono)'; inputs.append(i);
    }
    const apply=document.createElement('button'); apply.type='button'; apply.textContent='APLICAR SKIN NA ARMA'; apply.style.cssText='font:10px var(--mono);margin-top:5px;background:#ffd23f;border:1px solid #0b1116';
    apply.onclick=async()=>{
      const vals=[...inputs.children].map(x=>Number(x.value));
      const body={weaponId:w.id,skinId:sel.value,pos:[vals[0],vals[1],vals[2]],rot:[0,vals[3],0],scale:vals[4],adsPos:[0,-.16,-.35],key:adminKey()};
      const r=await fetch(apiBase()+'/weapon-skins',{method:'POST',headers:editorHeaders(),body:JSON.stringify(body)}).then(x=>x.json());
      if(r.ok){ toast('SKIN APLICADA: '+w.name,'green'); refreshWeaponStudio(); }
    };
    card.append(title,stats,skin,sel,inputs,apply); els.weaponCards.append(card);
  }
  const up=[];
  for(const w of WEAPONS){ const b=G.weaponSkins[w.id]; if(b) up.push({id:w.id,name:w.name,skin:b.skinId,stats:'Dano '+w.dmg+' · RPM '+w.rpm}); }
  for(const w of G.customWeapons) up.push({id:w.id,name:w.name,skin:w.skinId||'nativa',stats:'Dano '+w.damage+' · RPM '+w.fireRate});
  els.weaponTestList.replaceChildren();
  if(!up.length) els.weaponTestList.textContent='Nenhuma arma customizada ainda.';
  for(const w of up){
    const row=document.createElement('div'); row.className='rankRow';
    const n=document.createElement('span'); n.textContent=w.name+' · '+w.skin+' · '+w.stats;
    const b=document.createElement('button'); b.type='button'; b.textContent='EQUIPAR E TESTAR AGORA'; b.style.font='10px var(--mono)';
    b.onclick=()=>enterWeaponTest(w.id);
    row.append(n,b); els.weaponTestList.append(row);
  }
  const skins=els.wSkin; skins.replaceChildren();
  const none=document.createElement('option'); none.value=''; none.textContent='Nenhuma';
  skins.append(none);
  for(const s of Object.values(G.skins)){ if(s.glb||s.url){ const o=document.createElement('option'); o.value=s.id||s[0]; o.textContent=o.value; skins.append(o); } }
}
async function tryAdminLogin(key){
  try{
    const r=await fetch(apiBase()+'/admin/auth',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({key})});
    const j=await r.json();
    if(!j.ok){ els.adminLoginMsg.textContent=j.error||'Chave inválida'; return false; }
    sessionStorage.setItem('rataria_admin_key',key);
    els.adminKey.value=key;
    applyAdminVisibility(true);
    els.adminLogin.classList.add('hidden');
    els.adminLoginMsg.textContent='';
    if(j.warning) toast(j.warning,'gold');
    await refreshAdminUnlocks();
    if(G.net.connected) netJoin(true);
    refreshWeaponStudio();
    return true;
  }catch(e){ els.adminLoginMsg.textContent='Erro ao autenticar'; return false; }
}
function openAdminLogin(){ els.adminLogin.classList.remove('hidden'); els.adminLoginKey.focus(); }
async function restoreAdminSession(){
  const key=sessionStorage.getItem('rataria_admin_key');
  if(!key){ applyAdminVisibility(false); return false; }
  const ok=await validateAdminSession();
  if(ok){ els.adminKey.value=key; refreshAdminUnlocks().catch(()=>{}); }
  return ok;
}
async function refreshAdminUnlocks(){
  if(!G.isAdmin) return;
  const ids=[...PLAYER_SKINS.map(s=>s.id),...Object.keys(G.skins)];
  G.net.stash={...(G.net.stash||{}),unlockedSkins:ids,unlockedMods:WEAPON_MODS.map(m=>m.id),
    ownedWeapons:['*'],credits:999999,cores:9999,scrap:9999};
  await Promise.allSettled([refreshSkinList(),refreshForge(),refreshWeaponShop()]);
  renderSkinCatalog(); updateSkinInfo();
  toast('ADMIN · TUDO DESBLOQUEADO','cyan');
}
async function preloadAllSkins(){
  G.skinAudit={};
  try{
    const [a,b]=await Promise.all([
      fetch(apiBase()+'/skins',{cache:'no-store',headers:adminHeaders()}).then(r=>r.json()),
      fetch(apiBase()+'/entity-skins',{cache:'no-store',headers:adminHeaders()}).then(r=>r.json())
    ]);
    for(const s of a.skins||[]) G.skins[s.id]={...(G.skins[s.id]||{}),...s};
    for(const [k,v] of Object.entries(b.skins||{})) G.entitySkins[k]=v;
    G.skinAuditList=(a.audit||[]).slice();
    const V=await import('./src/asset-validator.js?v=7.4.1&b=mx28flnt');
    const list=[...(a.skins||[]),...Object.values(b.skins||{})];
    await Promise.allSettled(list.map(async s=>{
      const id=s.id||s.skinId||'skin';
      const cat=s.skinCategory||s.targetType||'character';
      const url=s.glbUrl||s.url||(s.glb?'./assets/skins/'+id+'.glb':null);
      const res=url?await V.validateAsset(assetUrl(url)):{ok:true,format:'native',meshes:1};
      if(res.ok){
        G.skinAudit[id]={status:res.bones?'OK · RIGGED':'OK · MALHA',category:cat,meshes:res.meshes,bones:res.bones||0,
          animations:res.animations||0,materials:res.materials||0,tris:res.tris||0,source:'validator'};
        s.__valid=true;
      }else{
        G.skinAudit[id]={status:'ERRO',error:res.reason,category:cat};
        s.__valid=false;
      }
    }));
    addFeed('sys','Skins pré-carregadas: '+Object.keys(G.skinAudit).length+' · '+
      Object.values(G.skinAudit).filter(x=>x.status==='ERRO').length+' erro(s).');
  }catch(e){ pushError('preload skins: '+e.message); }
  G.skinAuditLoaded=true;
  renderSkinCatalog();
  if(T3.babylon) applyWeaponSkinModel(G.wi);
  if(G.mode==='lobby') showLobbySkin(player.skinId||els.lobbySkin.value||'ghillie');
  const ws=G.modules&&G.modules.studio&&G.modules.studio.workshop;
  if(ws&&ws.generateMissingThumbs) setTimeout(()=>ws.generateMissingThumbs(4).catch(()=>{}),700);
}
function renderSkinCatalog(){
  if(!els.skinCatalog) return;
  const all=[...PLAYER_SKINS,...Object.values(G.skins).filter(s=>(s.glb||s.url||s.imported)&&s.__valid!==false)];
  const current=player.skinId||'ghillie', selected=els.lobbySkin.value||current;
  els.skinCatalog.replaceChildren();
  for(const s of all){
    if(!s||!s.id) continue;
    const unlocked=isSkinUnlocked(s.id), audit=(G.skinAudit||{})[s.id];
    const tpl=document.getElementById('tplSkinCard');
    const card=tpl&&tpl.content?tpl.content.firstElementChild.cloneNode(true):document.createElement('div');
    card.style.cssText='display:flex;align-items:center;gap:6px;padding:4px 6px;border-bottom:1px solid #26354d;cursor:pointer;font:10px var(--mono);color:#e2e8f0;background:#162033';
    card.title='Clique para selecionar · duplo clique equipa';
    card.ondblclick=()=>equipSelectedSkin();
    if(s.id===selected) card.style.background='#134e4a';
    const im=card.querySelector('img');
    if(im){
      const thumb=(G.skinThumbs||{})[s.id]||s.thumb;
      if(thumb){ im.src=thumb; im.style.cssText='width:34px;height:34px;object-fit:contain;background:#0b1220;border:1px solid #26354d'; }
      else im.remove();
    }
    const name=card.querySelector('.name'); if(name) name.textContent=(s.name||s.id)+' · '+(s.targetType||'operador');
    const badge=card.querySelector('.badge'); badge.style.cssText='margin-left:auto';
    let text,color;
    if(audit&&audit.status==='ERRO'){ text='ERRO NO ARQUIVO'; color='#ff5a4e'; }
    else if(s.id===current){ text='EQUIPADA'; color='#2e8b57'; }
    else if(G.isAdmin){ text='ADMIN'; color='#79dcff'; }
    else if(unlocked){ text='DESBLOQUEADA'; color='#79dcff'; }
    else { text=(s.price||300)+' CR'; color='#b58c00'; }
    badge.textContent=text; badge.style.color=color;
    card.append(name,badge); card.onclick=()=>selectSkin(s.id);
    els.skinCatalog.append(card);
  }
}
function selectSkin(id){
  els.lobbySkin.value=id;
  const s=PLAYER_SKINS.find(x=>x.id===id)||G.skins[id];
  if(els.newSkinLabel) els.newSkinLabel.textContent='NOVA: '+((s&&s.name)||id);
  updateSkinInfo(); showLobbySkin(id); renderSkinCatalog(); sfx.click();
  if(G.workshopOpen&&G.mode==='editor'){
    const s=PLAYER_SKINS.find(x=>x.id===id)||G.skins[id];
    if(s&&T3.preview) showModelPreview({...s,positions:s.positions||s.vertices||[]});
    if(s) openCalibration(s);
  }
}
async function equipSelectedSkin(){
  const id=els.lobbySkin.value||'ghillie', skin=PLAYER_SKINS.find(s=>s.id===id)||G.skins[id]||{};
  if(!isSkinUnlocked(id)) await buySelectedSkin();
  player.skinId=id;
  if(els.currentSkinLabel) els.currentSkinLabel.textContent='ATUAL: '+(skin.name||id);
  showLobbySkin(id);
  if(G.net.connected) netJoin(true);
  els.lobbySkin.value=id;
  if(els.newSkinLabel) els.newSkinLabel.textContent='NOVA: '+(skin.name||id);
  toast('SKIN EQUIPADA: '+(skin.name||id),'green');
  renderSkinCatalog(); updateSkinInfo(); storeSave();
}
async function refreshSkinList(){
  const current=els.lobbySkin.value||'ghillie';
  try{
    const j=await fetch(apiBase()+'/skins',{cache:'no-store',headers:adminHeaders()}).then(r=>r.json());
    for(const s of j.skins||[]) G.skins[s.id]={...(G.skins[s.id]||{}),...s,color:(G.skins[s.id]&&G.skins[s.id].color)||s.color||'#8a8f96',body:s.color||'#8a8f96'};
    if(els.mechSkin) refreshMechSkins();
  }catch(e){}
  const unlocked=(G.net.stash&&G.net.stash.unlockedSkins)||[];
  els.lobbySkin.replaceChildren();
  const all=[...PLAYER_SKINS,...Object.values(G.skins).filter(s=>s.imported&&s.__valid!==false&&
    ['character','weapon_consumable'].includes(clientSkinCategory(s)))];
  for(const s of all){
    const o=document.createElement('option'); o.value=s.id;
    o.textContent=s.name+(s.price&&!unlocked.includes(s.id)?' 🔒 '+s.price+' cr':'');
    els.lobbySkin.append(o);
  }
  els.lobbySkin.value=all.some(s=>s.id===current)?current:'ghillie';
  const eq=PLAYER_SKINS.find(s=>s.id===player.skinId)||G.skins[player.skinId];
  if(els.currentSkinLabel) els.currentSkinLabel.textContent='ATUAL: '+((eq&&eq.name)||player.skinId||'ghillie');
  if(els.newSkinLabel) els.newSkinLabel.textContent='NOVA: '+((PLAYER_SKINS.find(s=>s.id===els.lobbySkin.value)||G.skins[els.lobbySkin.value]||{}).name||els.lobbySkin.value);
  updateSkinInfo(); showLobbySkin(els.lobbySkin.value);
  renderSkinCatalog();
}
function updateSkinInfo(){
  const id=els.lobbySkin.value, skin=PLAYER_SKINS.find(s=>s.id===id)||G.skins[id];
  const unlocked=isSkinUnlocked(id);
  els.skinInfo.textContent=skin?(skin.name+' · '+(unlocked?'LIBERADA'+(G.isAdmin?' (ADMIN)':''):skin.price+' créditos')):'—';
  els.buySkin.disabled=!skin||unlocked||!skin.price;
  if(els.equipSkin) els.equipSkin.textContent=unlocked?'EQUIPAR NOVA SKIN':'DESBLOQUEAR POR '+(skin&&skin.price||300)+' CR E EQUIPAR';
}
async function buySelectedSkin(){
  const id=els.lobbySkin.value;
  try{
    const j=await fetch(apiBase()+'/skins/buy',{method:'POST',headers:adminHeaders({'Content-Type':'application/json'}),
      body:JSON.stringify({token:playerToken,skinId:id})}).then(r=>r.json());
    if(j.ok){ G.net.stash=j.stash; toast('SKIN DESBLOQUEADA','green'); }
    else toast('FALHA: '+(j.error||'erro'),'red');
  }catch(e){ toast('FALHA AO COMPRAR','red'); }
  refreshSkinList();
}
function refreshSettingsUI(){
  els.setSens.value=G.sens; els.sensVal.textContent=G.sens.toFixed(4);
  els.setFov.value=G.fov; els.fovVal.textContent=Math.round(G.fov*180/Math.PI)+'°';
  els.setVol.value=G.volume; els.volVal.textContent=Math.round(G.volume*100)+'%';
  if(els.setLaser) els.setLaser.checked=!!G.laser;
}
function applySettings(){
  G.sens=clamp(parseFloat(els.setSens.value)||.0022,.0006,.006);
  G.fov=clamp(parseFloat(els.setFov.value)||1.16,.9,1.75);
  G.volume=clamp(parseFloat(els.setVol.value)||0,0,1);
  if(musicEl) musicEl.volume=clamp(G.volume*.3,0,1);
  if(els.setLaser) G.laser=!!els.setLaser.checked;
  if(master) master.gain.value=G.volume;
  G.planeLen=Math.tan(G.fov/2);
  resize(); storeSave(); refreshSettingsUI();
}
function openSettings(){
  G.prev=G.mode;
  if(G.mode==='playing') document.exitPointerLock?.();
  G.mode='settings'; els.settingsScreen.classList.remove('hidden'); refreshSettingsUI(); sfx.click();
}
function closeSettings(){
  els.settingsScreen.classList.add('hidden');
  G.mode=G.prev==='settings'?'paused':G.prev;
  if(G.mode==='playing') requestLock();
  sfx.click();
}
function cycleSpectator(){
  if(!G.net.connected||G.net.remote.size===0){ toast('SEM ESPECTADOR DISPONÍVEL','red'); return; }
  const ids=[...G.net.remote.keys()];
  if(!G.spectateId) G.spectateId=ids[0];
  else { const i=ids.indexOf(G.spectateId); G.spectateId=i>=0?ids[(i+1)%ids.length]:ids[0]; }
  const e=G.net.remote.get(G.spectateId);
  toast('ESPECTADOR: '+(e&&e.name?e.name:G.spectateId),'cyan');
}
function noiseCanvas(kind,size){
  const c=document.createElement('canvas'); c.width=c.height=size;
  const x=c.getContext('2d'), img=x.createImageData(size,size), d=img.data;
  const r=seeded(4200+kind.length*97);
  for(let i=0;i<size*size;i++){
    const n=r(), v=kind==='sand'?150+n*70:kind==='ice'?175+n*60:kind==='metal'?120+n*80:135+n*70;
    d[i*4]=v; d[i*4+1]=v*(kind==='ice'?1.03:.98); d[i*4+2]=v*(kind==='ice'?1.08:.92); d[i*4+3]=255;
  }
  x.putImageData(img,0,0);
  x.strokeStyle='rgba(30,30,30,.18)'; x.lineWidth=1;
  if(kind==='stone'||kind==='metal'){
    for(let i=0;i<26;i++){ const px=r()*size, py=r()*size; x.beginPath(); x.moveTo(px,py);
      for(let k=0;k<4;k++) x.lineTo(px+r()*90-45,py+r()*90-45); x.stroke(); }
  } else if(kind==='sand'){
    for(let y=0;y<size;y+=9){ x.beginPath(); for(let px=0;px<=size;px+=8) x.lineTo(px,y+Math.sin(px*.05+y)*3); x.stroke(); }
  } else if(kind==='ice'){
    for(let i=0;i<20;i++){ x.beginPath(); const px=r()*size,py=r()*size; x.moveTo(px,py); x.lineTo(px+r()*70-35,py+r()*70-35); x.stroke(); }
  }
  return c;
}
function makeThreeTextures(THREE){
  const terrain=noiseCanvas('sand',512), stone=noiseCanvas('stone',512), ice=noiseCanvas('ice',512), metal=noiseCanvas('metal',512);
  const tex=c=>{ const t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.colorSpace=THREE.SRGBColorSpace; return t; };
  const bump=c=>{ const t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; return t; };
  const terrainMap=tex(terrain); terrainMap.repeat.set(36,36);
  const stoneMap=tex(stone); stoneMap.repeat.set(1,1);
  return {terrainMap,bump:bump(terrain),stoneMap,stoneBump:bump(stone),iceMap:tex(ice),metalMap:tex(metal),metalBump:bump(metal)};
}
function zoneBlendColor(x,z){
  let r=0,g=0,b=0,ws=0;
  for(const zn of ZONES){
    const dx=x-zn.x, dz=z-zn.y, w=1/(dx*dx+dz*dz+90);
    const c=rgb(zn.floor); r+=c[0]*w; g+=c[1]*w; b+=c[2]*w; ws+=w;
  }
  return [r/ws,g/ws,b/ws];
}
async function initThree(){
  // v6.0.0 — Babylon.js é o motor principal; Three.js fica só como fallback legado.
  try{
    const BAB=await import('./src/babylon.js?v=7.4.1&b=eng938');
    const ok=await BAB.initBabylon({
      canvas:els.game, quality:G.quality, player, fov:effectiveFov(), getFov:()=>effectiveFov(),
      terrainHeight, zoneBlendColor, getMapObjects, getSurfaceHeight,
      SAFE_ZONE:SHARED&&SHARED.SAFE_ZONE, getAimRay,
      netRemote:()=>[...G.net.remote.values()], mobs:G.mobs,
      getSkin:id=>G.skins[id], weaponSkins:()=>G.weaponSkins, weaponId:'ar'
    });
    if(ok){
      T3.babylon=BAB; T3.ready=true;
      applyWeaponSkinModel(G.wi);
      return true;
    }
  }catch(e){ pushError('babylon: '+e.message); }
  try{
    const THREE=await import('three'); T3.THREE=THREE;
    SCRATCH.v3=new THREE.Vector3(); SCRATCH.v3b=new THREE.Vector3();
    SCRATCH.one=new THREE.Vector3(1,1,1); SCRATCH.axisZ=new THREE.Vector3(0,0,1);
    SCRATCH.color=new THREE.Color(); SCRATCH.mtx=new THREE.Matrix4();
    SCRATCH.scaleMtx=new THREE.Matrix4(); SCRATCH.quat=new THREE.Quaternion();
    const renderer=new THREE.WebGLRenderer({canvas:els.game,antialias:G.quality!=='baixo',powerPreference:'high-performance'});
    renderer.setPixelRatio(1);
    renderer.setSize(G.W,G.H,false);
    renderer.shadowMap.enabled=G.quality!=='baixo';
    renderer.shadowMap.type=THREE.PCFSoftShadowMap;
    renderer.outputColorSpace=THREE.SRGBColorSpace;
    const scene=new THREE.Scene();
    scene.background=new THREE.Color(ZONES[0].skyTop);
    scene.fog=new THREE.FogExp2(ZONES[0].fog,.012);
    const camera=new THREE.PerspectiveCamera(effectiveFov()*180/Math.PI,G.W/G.H,.05,280);
    camera.rotation.order='YXZ'; scene.add(camera);
    const hemi=new THREE.HemisphereLight(0xc8e2f2,0x4a4135,1.05); scene.add(hemi);
    const dl=new THREE.DirectionalLight(0xfff1cf,1.6); dl.castShadow=true;
    const sm=G.quality==='alto'?1024:G.quality==='medio'?512:256;
    dl.shadow.mapSize.set(sm,sm);
    dl.shadow.camera.left=-50; dl.shadow.camera.right=50; dl.shadow.camera.top=50; dl.shadow.camera.bottom=-50;
    dl.shadow.camera.near=1; dl.shadow.camera.far=180; dl.shadow.bias=-.0006;
    scene.add(dl); scene.add(dl.target);
    T3.renderer=renderer; T3.scene=scene; T3.camera=camera; T3.hemi=hemi; T3.dirLight=dl;
    try{
      const V=await import('./src/renderer.js?v=7.4.1&b=mx28flnt');
      T3.visualModule=V;
      T3.visual=await V.createVisual(renderer,scene,camera,G.quality);
      V.loadAnimPack('/AnimPack/',(state,file)=>{
        G.animPackProgress=(G.animPackProgress||0)+1;
      }).then(()=>{ G.animPackLoaded=true; refreshAnimPackPanel(); });
    }catch(e){ pushError('visual: '+e.message); }
    T3.tex=makeThreeTextures(THREE);
    buildThreeWorld(); buildAmbientLife(); buildCharacterInstances(); buildThreeViewmodels(); buildViewHands(THREE);
    if(T3.visual) T3.visual.boostGlow(T3.scene);
    try{
      const ET=await import('./src/editor-tools.js?v=7.4.1&b=mx28flnt');
      T3.gizmo=await ET.setupEditorTools(THREE,renderer,scene,camera,els.game,{
        onDrag:v=>{ G.gizmoDragging=!!v; },
        onDragEnd:t=>{
          if(!t||!G.editor.selected) return;
          Object.assign(G.editor.selected,t);
          G.editor.scale=t.scale; G.editor.yaw=t.yaw;
          setMapObjects(getMapObjects()); editorPushHistory();
          toast('TRANSFORMADO · '+t.x+', '+t.z+', '+t.y,'green');
        }
      });
      if(T3.gizmo) T3.gizmo.computeBVH(T3.scene);
    }catch(e){ pushError('gizmo: '+e.message); }
    T3.ready=true; return true;
  }catch(e){ pushError('three: '+e.message); return false; }
}
function buildThreeWorld(){
  const THREE=T3.THREE, S=T3.scene;
  const geo=new THREE.PlaneGeometry(MW,MH,72,72); geo.rotateX(-Math.PI/2);
  const pos=geo.attributes.position, cols=[];
  for(let i=0;i<pos.count;i++){
    const wx=pos.getX(i)+MW/2, wz=pos.getZ(i)+MH/2;
    pos.setY(i,terrainHeight(wx,wz));
    const c=zoneBlendColor(wx,wz); cols.push(c[0]/255,c[1]/255,c[2]/255);
  }
  geo.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));
  geo.translate(MW/2,0,MH/2); geo.computeVertexNormals();
  const mat=new THREE.MeshStandardMaterial({vertexColors:true,map:T3.tex.terrainMap,bumpMap:T3.tex.bump,bumpScale:.25,
    roughnessMap:T3.tex.bump,roughness:1,metalness:0});
  T3.terrain=new THREE.Mesh(geo,mat); T3.terrain.receiveShadow=true; S.add(T3.terrain);
  let count=0;
  for(let y=0;y<MH;y++) for(let x=0;x<MW;x++) if(tile(x,y)) count++;
  const wm=new THREE.MeshStandardMaterial({color:0xffffff,map:T3.tex.stoneMap,bumpMap:T3.tex.stoneBump,bumpScale:.18,
    roughnessMap:T3.tex.stoneBump,roughness:.95,metalness:.04});
  const walls=new THREE.InstancedMesh(new THREE.BoxGeometry(1,2.8,1),wm,count);
  walls.castShadow=true; walls.receiveShadow=true; walls.frustumCulled=false;
  const mtx=new THREE.Matrix4(), qt=new THREE.Quaternion(), one=new THREE.Vector3(1,1,1), col=new THREE.Color();
  let i=0;
  for(let y=0;y<MH;y++) for(let x=0;x<MW;x++){
    const t=tile(x,y); if(!t) continue;
    mtx.compose(new THREE.Vector3(x+.5,terrainHeight(x+.5,y+.5)+1.15,y+.5),qt,one);
    walls.setMatrixAt(i,mtx);
    col.set(MATERIALS[t-1].map); walls.setColorAt(i,col); i++;
  }
  walls.count=i; walls.instanceMatrix.needsUpdate=true;
  if(walls.instanceColor) walls.instanceColor.needsUpdate=true;
  T3.walls=walls; S.add(walls);
  const pm=new THREE.MeshStandardMaterial({color:0x9aa4ac,map:T3.tex.metalMap,bumpMap:T3.tex.metalBump,bumpScale:.12,roughness:.78,metalness:.3});
  const platforms=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),pm,Math.max(1,SHARED?SHARED.PLATFORMS.length:6));
  i=0;
  for(const p of (SHARED?SHARED.PLATFORMS:[])){
    const h=p.top-terrainHeight((p.x0+p.x1)/2,(p.z0+p.z1)/2);
    mtx.compose(new THREE.Vector3((p.x0+p.x1)/2,p.top-h/2,(p.z0+p.z1)/2),qt,new THREE.Vector3(p.x1-p.x0,Math.max(.2,h),p.z1-p.z0));
    platforms.setMatrixAt(i++,mtx);
  }
  platforms.count=i; platforms.castShadow=true; platforms.receiveShadow=true; S.add(platforms); T3.platforms=platforms;
  // Safe Zone: anel ciano no perímetro do Posto Avalon.
  if(SHARED&&SHARED.SAFE_ZONE){
    const sz=SHARED.SAFE_ZONE;
    const rg=new THREE.RingGeometry(sz.radius-.28,sz.radius+.28,96); rg.rotateX(-Math.PI/2);
    const rm=new THREE.MeshBasicMaterial({color:0x79dcff,transparent:true,opacity:.32,side:THREE.DoubleSide,depthWrite:false});
    T3.safeRing=new THREE.Mesh(rg,rm);
    T3.safeRing.position.set(sz.x,SHARED.getSurfaceHeight(sz.x,sz.y,undefined,G.modelInfo)+.08,sz.y);
    S.add(T3.safeRing);
    const dg=new THREE.CylinderGeometry(sz.radius,sz.radius,.06,96,1,true);
    const dm=new THREE.MeshBasicMaterial({color:0x79dcff,transparent:true,opacity:.045,side:THREE.DoubleSide,depthWrite:false});
    T3.safeDome=new THREE.Mesh(dg,dm);
    T3.safeDome.position.copy(T3.safeRing.position).setY(T3.safeRing.position.y+1.2);
    S.add(T3.safeDome);
  }
  T3.mapGroup=new THREE.Group(); S.add(T3.mapGroup);
  T3.vehicleGroup=new THREE.Group(); S.add(T3.vehicleGroup);
  const orbGeo=new THREE.SphereGeometry(.16,8,8), orbMat=new THREE.MeshBasicMaterial({color:0xffffff});
  T3.projectiles=new THREE.InstancedMesh(orbGeo,orbMat,80); T3.projectiles.frustumCulled=false; T3.projectiles.count=0; S.add(T3.projectiles);
  const ptGeo=new THREE.BufferGeometry();
  T3.particleBuf=new Float32Array(240*3); T3.particleColBuf=new Float32Array(240*3);
  ptGeo.setAttribute('position',new THREE.BufferAttribute(T3.particleBuf,3));
  ptGeo.setAttribute('color',new THREE.BufferAttribute(T3.particleColBuf,3));
  ptGeo.setDrawRange(0,0);
  T3.particles=new THREE.Points(ptGeo,new THREE.PointsMaterial({size:4,vertexColors:true,sizeAttenuation:true,transparent:true}));
  T3.particles.frustumCulled=false; S.add(T3.particles);
  const trGeo=new THREE.BufferGeometry();
  T3.tracerBuf=new Float32Array(80*6); T3.tracerColBuf=new Float32Array(80*6);
  trGeo.setAttribute('position',new THREE.BufferAttribute(T3.tracerBuf,3));
  trGeo.setAttribute('color',new THREE.BufferAttribute(T3.tracerColBuf,3));
  trGeo.setDrawRange(0,0);
  T3.tracers=new THREE.LineSegments(trGeo,new THREE.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.9}));
  T3.tracers.frustumCulled=false; S.add(T3.tracers);
  buildLaser();
  T3.bulletMesh=new THREE.InstancedMesh(new THREE.BoxGeometry(.06,.06,.7),
    new THREE.MeshBasicMaterial({color:0xffffff}),160);
  T3.bulletMesh.frustumCulled=false; T3.bulletMesh.count=0; S.add(T3.bulletMesh);
  T3.decalMesh=new THREE.InstancedMesh(new THREE.CircleGeometry(.13,8),
    new THREE.MeshBasicMaterial({color:0x111417,transparent:true,opacity:.75,side:THREE.DoubleSide,depthWrite:false}),80);
  T3.decalMesh.frustumCulled=false; T3.decalMesh.count=0; S.add(T3.decalMesh);
  const eg=new THREE.EdgesGeometry(new THREE.BoxGeometry(1.6,1.8,1.6));
  T3.ghost=new THREE.LineSegments(eg,new THREE.LineBasicMaterial({color:0x79dcff}));
  T3.ghost.visible=false; S.add(T3.ghost);
  T3.corpseMesh=new THREE.InstancedMesh(new THREE.BoxGeometry(.9,.5,.65),new THREE.MeshStandardMaterial({color:0xffd23f,emissive:0x8a6410,emissiveIntensity:.4,roughness:.7}),40);
  T3.corpseMesh.count=0; T3.corpseMesh.frustumCulled=false; S.add(T3.corpseMesh);
  const ag=new THREE.Group();
  const beam=new THREE.Mesh(new THREE.CylinderGeometry(1.6,2.8,40,12,1,true),new THREE.MeshBasicMaterial({color:0xffd23f,transparent:true,opacity:.14,side:THREE.DoubleSide,depthWrite:false}));
  beam.position.y=20; ag.add(beam);
  const crate=new THREE.Mesh(new THREE.BoxGeometry(1.2,.9,1.2),new THREE.MeshStandardMaterial({color:0xe7c96b,emissive:0x8a6410,emissiveIntensity:.5}));
  crate.position.y=.45; ag.add(crate);
  ag.visible=false; T3.airdropGroup=ag; S.add(ag);
}
function buildAmbientLife(){
  const THREE=T3.THREE, scene=T3.scene, r=seeded(7717);
  const grass=new THREE.InstancedMesh(new THREE.ConeGeometry(.16,.7,3),
    new THREE.MeshStandardMaterial({color:0x5f7d4c,roughness:1,flatShading:true,side:THREE.DoubleSide}),240);
  T3.grassBase=[];
  let n=0,guard=0;
  while(n<240&&guard++<4000){
    const x=r()*MW,z=r()*MH;
    if(solidTile(Math.floor(x),Math.floor(z))) continue;
    const m=new THREE.Matrix4().makeTranslation(x,terrainHeight(x,z)+.35,z);
    grass.setMatrixAt(n,m); T3.grassBase.push({x,z,y:terrainHeight(x,z)+.35,s:r()*TAU}); n++;
  }
  grass.count=n; grass.instanceMatrix.needsUpdate=true; grass.frustumCulled=false;
  scene.add(grass); T3.grass=grass;
  const wg=new THREE.BufferGeometry(), wp=new Float32Array(300*3);
  for(let i=0;i<300;i++){ wp[i*3]=(r()-.5)*44; wp[i*3+1]=r()*22; wp[i*3+2]=(r()-.5)*44; }
  wg.setAttribute('position',new THREE.BufferAttribute(wp,3));
  T3.weather=new THREE.Points(wg,new THREE.PointsMaterial({size:.15,color:0xd8c9a0,transparent:true,opacity:.6,depthWrite:false,sizeAttenuation:true}));
  T3.weather.frustumCulled=false; scene.add(T3.weather);
  T3.pointLights=[];
  for(let i=0;i<4;i++){ const l=new THREE.PointLight(0xffc96b,0,14); scene.add(l); T3.pointLights.push(l); }
  T3.drones=[];
  for(let i=0;i<3;i++){
    const g=new THREE.Group();
    const body=new THREE.Mesh(new THREE.BoxGeometry(.5,.16,.5),new THREE.MeshStandardMaterial({color:0x39434b,metalness:.5,roughness:.5}));
    g.add(body);
    for(const sx of [-1,1]) for(const sz of [-1,1]){
      const rotor=new THREE.Mesh(new THREE.BoxGeometry(.42,.03,.06),new THREE.MeshBasicMaterial({color:0x79dcff}));
      rotor.position.set(sx*.3,.12,sz*.3); g.add(rotor);
    }
    scene.add(g); T3.drones.push({group:g,zone:ZONES[(i*2+1)%ZONES.length],a:r()*TAU});
  }
}
function updateEditorHelpers(){
  const THREE=T3.THREE;
  if(!T3.editorLines){
    T3.editorLines=new THREE.LineSegments(new THREE.BufferGeometry(),
      new THREE.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.9,depthTest:false}));
    T3.editorLines.frustumCulled=false; T3.scene.add(T3.editorLines);
  }
  if(G.mode!=='editor'){ T3.editorLines.visible=false; return; }
  const pos=[],col=[], t=G.editor.target;
  const push=(a,b,c)=>{ pos.push(a[0],a[1],a[2],b[0],b[1],b[2]); col.push(c[0],c[1],c[2],c[0],c[1],c[2]); };
  if(G.editor.grid&&t){
    const g=G.editor.gridSize, y=t.h+.03;
    for(let i=-8;i<=8;i++){
      const v=i*g;
      push([t.x+v,y,t.z-8*g],[t.x+v,y,t.z+8*g],[.3,.85,1]);
      push([t.x-8*g,y,t.z+v],[t.x+8*g,y,t.z+v],[.3,.85,1]);
    }
  }
  const s=G.editor.selected;
  if(s){
    const h=(s.scale||1)*1.8, w=(s.scale||1)*1.6;
    const y0=s.z||0,y1=y0+h, x0=s.x-w,x1=s.x+w,z0=s.y-w,z1=s.y+w;
    const edges=[[[x0,y0,z0],[x1,y0,z0]],[[x1,y0,z0],[x1,y0,z1]],[[x1,y0,z1],[x0,y0,z1]],[[x0,y0,z1],[x0,y0,z0]],
      [[x0,y1,z0],[x1,y1,z0]],[[x1,y1,z0],[x1,y1,z1]],[[x1,y1,z1],[x0,y1,z1]],[[x0,y1,z1],[x0,y1,z0]],
      [[x0,y0,z0],[x0,y1,z0]],[[x1,y0,z0],[x1,y1,z0]],[[x1,y0,z1],[x1,y1,z1]],[[x0,y0,z1],[x0,y1,z1]]];
    for(const [a,b] of edges) push(a,b,[1,.85,.15]);
    const c=[s.x,y0+1,s.y];
    push(c,[c[0]+2,c[1],c[2]],[1,.2,.2]);
    push(c,[c[0],c[1]+2,c[2]],[.2,1,.2]);
    push(c,[c[0],c[1],c[2]+2],[.2,.4,1]);
  }
  T3.editorLines.visible=pos.length>0;
  if(T3.editorLines.visible){
    T3.editorLines.geometry.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    T3.editorLines.geometry.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
  }
}
function updateAmbient(dt){
  const THREE=T3.THREE;
  if(T3.grass&&Math.floor(G.t*8)!==T3.lastGrassTick){
    T3.lastGrassTick=Math.floor(G.t*8);
    const m=new THREE.Matrix4(), q=new THREE.Quaternion(), s=new THREE.Vector3(1,1,1), e=new THREE.Euler();
    T3.grassBase.forEach((b,i)=>{
      e.set(Math.sin(G.t*1.6+b.s)*.12,0,Math.cos(G.t*1.2+b.s)*.1);
      q.setFromEuler(e); m.compose(new THREE.Vector3(b.x,b.y,b.z),q,s);
      T3.grass.setMatrixAt(i,m);
    });
    T3.grass.instanceMatrix.needsUpdate=true;
  }
  const z=ZONES[zoneAt(player.x,player.y)], wp=T3.weather.geometry.attributes.position.array;
  const snow=z.id===4, ember=z.id===3, dust=z.id===1;
  const speed=snow?-4:ember?5:dust?1.5:.8;
  T3.weather.material.color.set(snow?0xe6f6ff:ember?0xff8a3d:dust?0xd8c9a0:0xb58cff);
  for(let i=0;i<wp.length;i+=3){
    wp[i+1]+=speed*dt;
    if(wp[i+1]>22) wp[i+1]=0;
    if(wp[i+1]<0) wp[i+1]=22;
  }
  T3.weather.geometry.attributes.position.needsUpdate=true;
  T3.weather.position.set(player.x,0,player.y);
  const cycle=(Math.sin(G.t*.03)+1)/2;
  T3.dirLight.intensity=1.1+cycle*.55;
  T3.dirLight.color.setHSL(.09+cycle*.03,.55,.72);
  T3.hemi.intensity=.75+cycle*.35;
  const lights=cachedLightObjects;
  T3.pointLights.forEach((l,i)=>{
    const o=lights[i];
    if(!o||Math.hypot(o.x-player.x,o.y-player.y)>28){ l.intensity=0; return; }
    l.position.set(o.x,(o.z||0)+1.6,o.y);
    if(l.userData.modelId!==o.modelId){ l.color.set(/beacon/.test(o.modelId)?0x8be08a:/obelisk/.test(o.modelId)?0xffd23f:0xffc96b); l.userData.modelId=o.modelId; }
    l.intensity=1.4+Math.sin(G.t*7+i)*.25;
  });
  for(const d of T3.drones){
    d.a+=dt*.25;
    d.group.position.set(d.zone.x+Math.cos(d.a)*13,13+Math.sin(d.a*2)*2,d.zone.y+Math.sin(d.a)*13);
    d.group.rotation.y=-d.a;
  }
}
function modelGeometry(m){
  const THREE=T3.THREE, g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(m.positions,3));
  g.setAttribute('normal',new THREE.Float32BufferAttribute(m.normals&&m.normals.length===m.positions.length?m.normals:new Array(m.positions.length).fill(0).map((_,i)=>i%3===1?1:0),3));
  g.computeBoundingBox(); return g;
}
function modelMaterial(m){
  const THREE=T3.THREE, mat=new THREE.MeshStandardMaterial({color:m.color||'#8a8f96',roughness:.82,metalness:.05,flatShading:true});
  const src=m.texture||m.textureData;
  if(src) new THREE.TextureLoader().load(src,t=>{ mat.map=t; mat.color.set(0xffffff); mat.needsUpdate=true; });
  if(/beacon|obelisk/.test(m.id||'')||m.defaultSolid===false){
    mat.emissive=new THREE.Color(m.color||'#79dcff'); mat.emissiveIntensity=.65;
  }
  return mat;
}
let gltfToolsPromise=null;
let dracoLoader=null;
async function getGLTFTools(){
  if(!gltfToolsPromise) gltfToolsPromise=Promise.all([
    import('three/addons/loaders/GLTFLoader.js'),
    import('three/addons/utils/SkeletonUtils.js'),
    import('three/addons/loaders/DRACOLoader.js')
  ]).then(([a,b,c])=>{
    dracoLoader=new c.DRACOLoader();
    dracoLoader.setDecoderPath('https://unpkg.com/three@0.160.0/examples/jsm/libs/draco/');
    return {GLTFLoader:a.GLTFLoader,clone:b.clone,draco:dracoLoader};
  });
  return gltfToolsPromise;
}
const glbCache=new Map();
async function loadGLBSource(source,id){
  if(glbCache.has(id)) return glbCache.get(id);
  const {GLTFLoader}=await getGLTFTools(), loader=new GLTFLoader();
  if(dracoLoader) loader.setDRACOLoader(dracoLoader);
  const p=typeof source==='string'?loader.loadAsync(source):loader.parseAsync(source,'');
  glbCache.set(id,p);
  try{ return await p; }catch(e){ glbCache.delete(id); throw e; }
}
function discoverRigBones(root){
  const out={spine:null,chest:null,head:null,handR:null,bones:[]};
  root.traverse(o=>{
    if(!o.isBone) return;
    out.bones.push(o);
    const n=(o.name||'').toLowerCase();
    if(!out.spine&&n.includes('spine')) out.spine=o;
    if(!out.chest&&(n.includes('chest')||n.includes('spine2'))) out.chest=o;
    if(!out.head&&n.includes('head')) out.head=o;
    if(!out.handR&&(n.includes('righthand')||n.includes('hand_r')||n.includes('mixamorighthand'))) out.handR=o;
  });
  return out;
}
function animPackStateFor(e){
  if(!e) return 'idle';
  if((e.atkAnim||0)>.3||e.animState==='attack'||e.flashT>0) return 'attack';
  if(e.animState==='run'||(e.moving&&e.animState!=='walk')) return 'run';
  if(e.animState==='walk') return 'walk';
  if(e.animState==='crouch'||e.crouch) return 'crouch';
  if(e.animState==='dead') return 'death';
  if(Math.abs(e.vh||0)>.6) return 'jump';
  return 'idle';
}
function applyRigPitch(rig,pitch){
  if(!rig) return;
  if(rig.spine) rig.spine.rotation.x+=pitch*.35;
  if(rig.chest) rig.chest.rotation.x+=pitch*.45;
  if(rig.head) rig.head.rotation.x+=pitch*.18;
}
function actionFor(mixer,gltf,state){
  const wanted=state==='attack'?'attack':state==='walk'||state==='run'?'run':state==='reload'?'idle':'idle';
  const clip=gltf.animations.find(a=>a.name.toLowerCase().includes(wanted))||gltf.animations[0];
  if(!clip) return null;
  let action=mixer.existingAction(clip);
  if(!action) action=mixer.clipAction(clip);
  if(!action.isRunning()){ action.reset().fadeIn(.25).play(); }
  return action;
}
function crossfadeAction(mixer,gltf,state,current){
  const next=actionFor(mixer,gltf,state);
  if(next&&current!==next){
    if(current) current.fadeOut(.25);
    next.reset().fadeIn(.25).play();
  }
  return next||current;
}
async function addGLBToGroup(group,gltf,opts={}){
  const {clone}=await getGLTFTools();
  const obj=clone(gltf.scene);
  if(opts.autoRig&&T3.THREE){
    obj.traverse(o=>{
      if(!o.isMesh||!o.material) return;
      const mats=Array.isArray(o.material)?o.material:[o.material];
      for(const m of mats){ if(m){ m.side=T3.THREE.DoubleSide; m.needsUpdate=true; } }
    });
  }
  if(opts.autoRig&&T3.visualModule){
    const V=T3.visualModule, clips=gltf.animations||[];
    const bindAfter=rig=>{ if(rig&&V.attachAnimPack&&V.ANIM_PACK_CLIPS&&V.ANIM_PACK_CLIPS.size) V.attachAnimPack(rig,rig.group||obj); };
    if(!clips.length&&V.hasHumanSkeleton&&V.hasHumanSkeleton(obj).bones>0&&V.createRealRigAnimator){
      const real=V.createRealRigAnimator(obj,{THREE:T3.THREE});
      if(real){ T3.lastAutoRig=real; bindAfter(real); group.add(obj); return obj; }
    }
    if(V.autoRigStaticCharacter){
      const rig=V.autoRigStaticCharacter(obj,{...opts,THREE:T3.THREE,animations:clips});
      if(rig){ T3.lastAutoRig=rig; bindAfter(rig); group.add(rig.group); return rig.group; }
    }
  }
  group.add(obj);
  return obj;
}
function rebuildMapMeshes(){
  if(!T3.ready||T3.babylon||!T3.mapGroup) return;
  const THREE=T3.THREE;
  while(T3.mapGroup.children.length){ const c=T3.mapGroup.children.pop(); if(c.geometry) c.geometry.dispose(); }
  const byId=new Map();
  for(const o of getMapObjects()){ if(!byId.has(o.modelId)) byId.set(o.modelId,[]); byId.get(o.modelId).push(o); }
  const mtx=new THREE.Matrix4(), qt=new THREE.Quaternion(), eul=new THREE.Euler(0,0,0,'YXZ');
  for(const [id,list] of byId){
    const model=G.models[id];
    const geo=model?modelGeometry(model):new THREE.BoxGeometry(1,1,1);
    const mat=model?modelMaterial(model):new THREE.MeshStandardMaterial({color:0x8a8f96,roughness:.8,metalness:.1,flatShading:true});
    const inst=new THREE.InstancedMesh(geo,mat,list.length); inst.castShadow=true; inst.receiveShadow=true; inst.frustumCulled=false;
    list.forEach((o,i)=>{
      eul.set(o.rotX||0,o.yaw||0,o.rotZ||0); qt.setFromEuler(eul);
      const sc=(o.scale||1)*((G.models[id]&&G.models[id].scale)||1);
      mtx.compose(new THREE.Vector3(o.x,o.z,o.y),qt,new THREE.Vector3(sc,sc,sc));
      inst.setMatrixAt(i,mtx);
    });
    inst.instanceMatrix.needsUpdate=true; T3.mapGroup.add(inst);
  }
}
// ---- Esqueleto humanoide real (THREE.Bone + Skeleton + SkinnedMesh) ----
const BONE_DEF=[
  {n:'Hips',p:null,pos:[0,.82,0]},
  {n:'Spine',p:'Hips',pos:[0,.24,0]},
  {n:'Chest',p:'Spine',pos:[0,.27,0]},
  {n:'Neck',p:'Chest',pos:[0,.24,0]},
  {n:'Head',p:'Neck',pos:[0,.12,0]},
  {n:'Shoulder_L',p:'Chest',pos:[.22,.18,0]},{n:'UpperArm_L',p:'Shoulder_L',pos:[.1,0,0]},
  {n:'LowerArm_L',p:'UpperArm_L',pos:[0,-.28,0]},{n:'Hand_L',p:'LowerArm_L',pos:[0,-.25,0]},
  {n:'Shoulder_R',p:'Chest',pos:[-.22,.18,0]},{n:'UpperArm_R',p:'Shoulder_R',pos:[-.1,0,0]},
  {n:'LowerArm_R',p:'UpperArm_R',pos:[0,-.28,0]},{n:'Hand_R',p:'LowerArm_R',pos:[0,-.25,0]},
  {n:'Thigh_L',p:'Hips',pos:[.13,-.06,0]},{n:'Shin_L',p:'Thigh_L',pos:[0,-.4,0]},{n:'Foot_L',p:'Shin_L',pos:[0,-.36,0]},
  {n:'Thigh_R',p:'Hips',pos:[-.13,-.06,0]},{n:'Shin_R',p:'Thigh_R',pos:[0,-.4,0]},{n:'Foot_R',p:'Shin_R',pos:[0,-.36,0]}
];
const BONE_SEGMENTS=[
  ['Hips',[0,0,0],[.34,.28,.22],0],['Spine',[0,0,0],[.32,.28,.22],0],
  ['Chest',[0,0,0],[.44,.34,.26],1],['Neck',[0,0,0],[.14,.12,.14],0],['Head',[0,.1,0],[.26,.28,.25],0],
  ['Shoulder_L',[0,0,0],[.16,.14,.18],0],['UpperArm_L',[0,-.13,0],[.14,.28,.14],0],
  ['LowerArm_L',[0,-.12,0],[.12,.26,.12],0],['Hand_L',[0,-.04,0],[.11,.12,.11],0],
  ['Shoulder_R',[0,0,0],[.16,.14,.18],0],['UpperArm_R',[0,-.13,0],[.14,.28,.14],0],
  ['LowerArm_R',[0,-.12,0],[.12,.26,.12],0],['Hand_R',[0,-.04,0],[.11,.12,.11],0],
  ['Thigh_L',[0,-.2,0],[.17,.4,.18],-2],['Shin_L',[0,-.19,0],[.14,.38,.15],-2],['Foot_L',[0,-.03,.06],[.16,.1,.26],-2],
  ['Thigh_R',[0,-.2,0],[.17,.4,.18],-2],['Shin_R',[0,-.19,0],[.14,.38,.15],-2],['Foot_R',[0,-.03,.06],[.16,.1,.26],-2]
];
function skelBindPositions(){
  const out={};
  for(const d of BONE_DEF){
    const p=d.pos.slice();
    if(d.p){ const q=out[d.p]; p[0]+=q[0]; p[1]+=q[1]; p[2]+=q[2]; }
    out[d.n]=p;
  }
  return out;
}
function pushSkelBox(P,N,C,I,SI,SW,cx,cy,cz,sx,sy,sz,col,bi){
  const hx=sx/2,hy=sy/2,hz=sz/2;
  const faces=[
    [[1,0,0],[[hx,-hy,-hz],[hx,hy,-hz],[hx,hy,hz],[hx,-hy,hz]]],
    [[-1,0,0],[[-hx,-hy,hz],[-hx,hy,hz],[-hx,hy,-hz],[-hx,-hy,-hz]]],
    [[0,1,0],[[-hx,hy,-hz],[-hx,hy,hz],[hx,hy,hz],[hx,hy,-hz]]],
    [[0,-1,0],[[-hx,-hy,hz],[-hx,-hy,-hz],[hx,-hy,-hz],[hx,-hy,hz]]],
    [[0,0,1],[[-hx,-hy,hz],[hx,-hy,hz],[hx,hy,hz],[-hx,hy,hz]]],
    [[0,0,-1],[[hx,-hy,-hz],[-hx,-hy,-hz],[-hx,hy,-hz],[hx,hy,-hz]]]
  ];
  for(const [n,vs] of faces){
    const start=P.length/3;
    for(const v of vs){
      P.push(cx+v[0],cy+v[1],cz+v[2]); N.push(n[0],n[1],n[2]);
      C.push(col.r,col.g,col.b); SI.push(bi,0,0,0); SW.push(1,0,0,0);
    }
    I.push(start,start+1,start+2,start,start+2,start+3);
  }
}
function createHumanoidSkeleton(THREE,colorHex,accentHex,weaponHex){
  const group=new THREE.Group(), bones={}, list=[];
  for(const d of BONE_DEF){
    const b=new THREE.Bone(); b.name=d.n; b.position.fromArray(d.pos);
    bones[d.n]=b; list.push(b);
  }
  for(const d of BONE_DEF) if(d.p) bones[d.p].add(bones[d.n]);
  const bind=skelBindPositions(), index={};
  list.forEach((b,i)=>index[b.name]=i);
  const P=[],N=[],C=[],I=[],SI=[],SW=[];
  const base=new THREE.Color(colorHex||'#8a8f96'), accent=new THREE.Color(accentHex||'#0b1116');
  const weapon=new THREE.Color(weaponHex||'#39434a');
  for(const [name,off,size,tone] of BONE_SEGMENTS){
    const p=bind[name], col=tone===1?accent:tone===-2?base.clone().multiplyScalar(.72):tone===0&&name==='Head'?accent:base;
    pushSkelBox(P,N,C,I,SI,SW,p[0]+off[0],p[1]+off[1],p[2]+off[2],size[0],size[1],size[2],col,index[name]);
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(P,3));
  geo.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));
  geo.setAttribute('color',new THREE.Float32BufferAttribute(C,3));
  geo.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(SI,4));
  geo.setAttribute('skinWeight',new THREE.Float32BufferAttribute(SW,4));
  geo.setIndex(I);
  const mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.82,metalness:.06,flatShading:true});
  const mesh=new THREE.SkinnedMesh(geo,mat);
  mesh.castShadow=true; mesh.receiveShadow=true; mesh.frustumCulled=false;
  mesh.add(bones.Hips); group.add(mesh);
  const skeleton=new THREE.Skeleton(list); mesh.bind(skeleton);
  // Arma em escala mundial acoplada ao osso da mão direita.
  const wm=new THREE.Group();
  const wb=new THREE.Mesh(new THREE.BoxGeometry(.1,.09,.52),new THREE.MeshStandardMaterial({color:weaponHex||'#39434a',roughness:.5,metalness:.5}));
  const wbarrel=new THREE.Mesh(new THREE.BoxGeometry(.05,.05,.26),new THREE.MeshStandardMaterial({color:0x20262d,metalness:.7,roughness:.4}));
  wbarrel.position.z=-.36; wm.add(wb,wbarrel); wm.position.set(0,-.08,-.16);
  bones.Hand_R.add(wm);
  return {group,bones,skeleton,mesh,weapon:wm,animator:new SkeletonAnimator(bones)};
}
class SkeletonAnimator{
  constructor(bones){ this.b=bones; this.t=Math.random()*10; this.recoil=0; }
  sample(dt,s){
    const b=this.b, THREE_=T3.THREE;
    const moving=clamp(s.moving?(s.speed?clamp(s.speed/5,0,1):1):0,0,1);
    const pitch=clamp(s.pitch||0,-1.2,1.2), crouch=s.crouch?1:0, air=s.air?1:0;
    this.t+=dt*(5+moving*7);
    const sw=Math.sin(this.t), cw=Math.cos(this.t);
    for(const k of ['Spine','Chest','Neck','Head','Shoulder_L','Shoulder_R','UpperArm_L','UpperArm_R','LowerArm_L','LowerArm_R','Thigh_L','Thigh_R','Shin_L','Shin_R','Foot_L','Foot_R']) b[k].rotation.set(0,0,0);
    b.Hips.position.set(0,.82-crouch*.42+Math.abs(sw)*.025*moving-air*.04,0);
    b.Spine.rotation.x=pitch*.35+Math.sin(this.t*.6)*.012+moving*.06;
    b.Chest.rotation.x=pitch*.45+Math.sin(this.t*.6+.7)*.018-this.recoil*.35;
    b.Neck.rotation.x=pitch*.12; b.Head.rotation.x=pitch*.18;
    b.Thigh_L.rotation.x=sw*.55*moving+crouch*.55+air*.25;
    b.Thigh_R.rotation.x=-sw*.55*moving+crouch*.55+air*.25;
    b.Shin_L.rotation.x=Math.max(0,-sw)*.7*moving+crouch*.75+air*.3;
    b.Shin_R.rotation.x=Math.max(0,sw)*.7*moving+crouch*.75+air*.3;
    b.Foot_L.rotation.x=-b.Shin_L.rotation.x*.45; b.Foot_R.rotation.x=-b.Shin_R.rotation.x*.45;
    b.Shoulder_L.rotation.x=-sw*.22*moving; b.Shoulder_R.rotation.x=sw*.22*moving+this.recoil*.55;
    b.UpperArm_L.rotation.x=.25+Math.abs(sw)*.18*moving; b.UpperArm_R.rotation.x=.25+Math.abs(sw)*.18*moving-this.recoil*.3;
    b.LowerArm_L.rotation.x=.5+Math.abs(sw)*.2*moving; b.LowerArm_R.rotation.x=.5+Math.abs(sw)*.2*moving;
    if(s.attack) this.recoil=1;
    this.recoil=Math.max(0,this.recoil-dt*6);
    b.Hips.rotation.y=cw*.03*moving;
    b.Hips.updateMatrixWorld(true);
  }
}
function skeletonForEntity(e,THREE){
  const key=rigKey(e);
  if(e.__skel&&e.__skelKey===key) return e.__skel;
  const parts=rigFor(key), col=(parts&&parts[0]&&parts[0].color)||'#8a8f96';
  const rig=createHumanoidSkeleton(THREE,col,'#0b1116','#39434a');
  rig.key=key;
  if(e.__skel){ T3.scene.remove(e.__skel.group); }
  if(!T3.skelOwners) T3.skelOwners=new Set();
  T3.skelOwners.add(e);
  T3.scene.add(rig.group);
  e.__skel=rig; e.__skelKey=key;
  return rig;
}
function emitSkeletonEntity(e,dt){
  const THREE=T3.THREE, rig=skeletonForEntity(e,THREE);
  const base=e.h===undefined?groundAt(e):e.h;
  const moved=Math.hypot(e.x-(e.__px===undefined?e.x:e.__px),e.y-(e.__py===undefined?e.y:e.__py));
  e.__px=e.x; e.__py=e.y;
  rig.group.visible=true;
  rig.group.position.set(e.x,base,e.y);
  // Mesma convenção da câmera: frente do modelo alinhada a -dir - π/2.
  rig.group.rotation.y=-(e.dir===undefined?Math.atan2(player.y-e.y,player.x-e.x):e.dir)-Math.PI/2;
  const sc=e.scale||1.25;
  rig.group.scale.setScalar(sc);
  const V=T3.visualModule;
  if(V&&V.ANIM_PACK_CLIPS.size&&!rig.animPack) V.attachAnimPack(rig,rig.group);
  if(rig.animPack){
    const st=(e.atkAnim||0)>.3?'attack':(e.animState==='run'||e.moving)?'run':(e.animState==='walk'?'walk':'idle');
    rig.animPack.crossFade(boundAnimState(st,e.skinId));
  }
  rig.animator.sample(dt,{moving:e.moving||e.animState==='walk'||e.animState==='run'||moved>.002,
    speed:moved/Math.max(.001,dt),pitch:e.pitch||0,air:Math.abs(e.vh||0)>.6||e.grounded===false,
    crouch:!!e.crouch,attack:(e.atkAnim||0)>.3});
}
function buildCharacterInstances(){
  const THREE=T3.THREE, S=T3.scene;
  const geos={
    box:new THREE.BoxGeometry(1,1,1),
    top:new THREE.BoxGeometry(1,1,1).translate(0,-.5,0),
    prism:new THREE.CylinderGeometry(.5,.32,1,4).rotateY(Math.PI/4)
  };
  for(const k of Object.keys(geos)){
    const mesh=new THREE.InstancedMesh(geos[k],new THREE.MeshStandardMaterial({color:0xffffff,roughness:.82,metalness:.05,flatShading:true}),1600);
    mesh.count=0; mesh.castShadow=true; mesh.frustumCulled=false; S.add(mesh);
    T3.charMeshes[k]={mesh,n:0};
  }
}
const threeMatrix=new Float32Array(16);
function emitCharacterThree(e){
  const THREE=T3.THREE, parts=rigFor(rigKey(e));
  let hash=0;
  for(const ch of String(e.id||e.netId||'e')) hash=(hash*31+ch.charCodeAt(0))|0;
  const variantTint=.86+(((hash>>>0)%100)/100)*.28;
  if(!e.__tintColor) e.__tintColor=new THREE.Color();
  if(!e.rootMat) e.rootMat=new Float32Array(16);
  if(!e.rigMats||e.rigMats.length!==parts.length) e.rigMats=parts.map(()=>new Float32Array(16));
  const facing=e.dir===undefined?Math.atan2(player.y-e.y,player.x-e.x):e.dir, sc=e.scale||1.25;
  mat4TRS(e.rootMat,[e.x,e.h===undefined?groundAt(e):e.h,e.y],[0,-facing,0],[sc,sc,sc]);
  const t=G.t*7+e.bob, mv=e.moving?1:0, atk=e.atkAnim||0;
  for(let i=0;i<parts.length;i++){
    const p=parts[i];
    let rx=p.rot?.[0]||0, ry=p.rot?.[1]||0, rz=p.rot?.[2]||0;
    const pos=PART_POS, size=PART_SIZE;
    pos[0]=p.pos[0]; pos[1]=p.pos[1]+mv*Math.abs(Math.sin(t))*.025; pos[2]=p.pos[2];
    size[0]=p.size[0]; size[1]=p.size[1]; size[2]=p.size[2];
    if(p.role==='armR') rx+=mv*Math.sin(t)*.55+atk*1.7;
    else if(p.role==='armL') rx+=-mv*Math.sin(t)*.55+atk*.6;
    else if(p.role==='legR') rx+=mv*Math.sin(t)*.7;
    else if(p.role==='legL') rx+=-mv*Math.sin(t)*.7;
    else if(p.role==='torso') ry+=mv*Math.sin(t)*.08;
    else if(p.role==='head') ry+=Math.sin(G.t*1.7+e.bob)*.12;
    else if(p.role==='core'){ const q=1+Math.sin(G.t*4+e.bob)*.12; size[0]*=q;size[1]*=q;size[2]*=q; }
    mat4TRS(charLocal,pos,[rx,ry,rz],[1,1,1]);
    const m=e.rigMats[i];
    if(p.parent>=0) mat4Mul(m,e.rigMats[partParentIndex(parts,i)],charLocal); else mat4Mul(m,e.rootMat,charLocal);
    const slot=T3.charMeshes[p.geo==='prism'?'prism':'top'===p.geo?'top':'box'];
    if(!slot||slot.n>=1600) continue;
    threeMatrix.set(m);
    const mat=SCRATCH.mtx.fromArray(threeMatrix);
    SCRATCH.scaleMtx.makeScale(size[0],size[1],size[2]);
    mat.multiply(SCRATCH.scaleMtx);
    slot.mesh.setMatrixAt(slot.n,mat);
    if(!p.__threeColor) p.__threeColor=new THREE.Color(p.color);
    e.__tintColor.copy(p.__threeColor).multiplyScalar(variantTint);
    slot.mesh.setColorAt(slot.n,e.__tintColor);
    slot.n++;
  }
}
function partParentIndex(parts,i){ return parts[i].parent; }
function buildThreeViewmodels(){
  const THREE=T3.THREE;
  for(let wi=0;wi<WEAPONS.length;wi++){
    const w=WEAPONS[wi], group=new THREE.Group();
    const body=new THREE.Mesh(new THREE.BoxGeometry(.16,.13,.55),new THREE.MeshStandardMaterial({color:wi===1?0x6f5238:wi===2?0x3c4b55:0x49565e,roughness:.6,metalness:.4}));
    const barrel=new THREE.Mesh(new THREE.BoxGeometry(.07,.07,w.id==='shot'?.22:.34),new THREE.MeshStandardMaterial({color:0x22282e,roughness:.5,metalness:.7}));
    barrel.position.set(0,.02,-.42);
    const grip=new THREE.Mesh(new THREE.BoxGeometry(.08,.19,.11),new THREE.MeshStandardMaterial({color:0x8d6b43,roughness:.9}));
    grip.position.set(0,-.15,.03);
    const accent=new THREE.Mesh(new THREE.BoxGeometry(.17,.02,.2),new THREE.MeshStandardMaterial({color:w.color,emissive:new THREE.Color(w.color),emissiveIntensity:.25}));
    accent.position.set(0,.075,-.05);
    group.add(body,barrel,grip,accent);
    const mag=new THREE.Mesh(new THREE.BoxGeometry(.09,.2,.1),new THREE.MeshStandardMaterial({color:0x2b3138,roughness:.7,metalness:.4}));
    mag.position.set(0,-.24,.02); group.add(mag);
    const muzzle=new THREE.Mesh(new THREE.SphereGeometry(.12,8,8),new THREE.MeshBasicMaterial({color:0xfff3b0,transparent:true,opacity:.85}));
    muzzle.position.set(0,.02,-.62); muzzle.visible=false; group.add(muzzle);
    if(w.id==='sniper'){
      const scope=new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,.34,10),new THREE.MeshStandardMaterial({color:0x20262d,metalness:.6,roughness:.4}));
      scope.rotation.x=Math.PI/2; scope.position.set(0,.16,-.1); group.add(scope);
      const lens=new THREE.Mesh(new THREE.CircleGeometry(.055,12),new THREE.MeshBasicMaterial({color:0x79dcff,transparent:true,opacity:.7}));
      lens.position.set(0,.16,-.28); group.add(lens);
      for(const sx of [-1,1]){
        const leg=new THREE.Mesh(new THREE.BoxGeometry(.025,.22,.025),new THREE.MeshStandardMaterial({color:0x2b3138,metalness:.7,roughness:.4}));
        leg.position.set(sx*.09,-.16,-.42); leg.rotation.x=-.35; group.add(leg);
      }
    }
    group.scale.setScalar(.55);
    group.visible=false; T3.camera.add(group);
    T3.weaponGroups[w.id]={group,muzzle,mag,accentMat:accent.material,gripMat:grip.material};
  }
}
function buildViewHands(THREE){
  const root=new THREE.Group();
  const gloveMat=new THREE.MeshStandardMaterial({color:0x3f4a52,roughness:.85,metalness:.05});
  const sleeveMat=new THREE.MeshStandardMaterial({color:0x59646d,roughness:.9,metalness:.02});
  function makeArm(){
    const g=new THREE.Group();
    const fore=new THREE.Mesh(new THREE.BoxGeometry(.11,.11,.4),sleeveMat); fore.position.set(0,0,.21);
    const wrist=new THREE.Mesh(new THREE.BoxGeometry(.12,.1,.12),gloveMat); wrist.position.set(0,0,.03);
    const palm=new THREE.Mesh(new THREE.BoxGeometry(.115,.065,.15),gloveMat); palm.position.set(0,-.01,-.06);
    g.add(fore,wrist,palm);
    for(let i=0;i<3;i++){ const f=new THREE.Mesh(new THREE.BoxGeometry(.032,.04,.11),gloveMat); f.position.set((i-1)*.042,-.02,-.15); g.add(f); }
    const thumb=new THREE.Mesh(new THREE.BoxGeometry(.04,.045,.09),gloveMat); thumb.position.set(.075,-.01,-.07); thumb.rotation.z=-.5; g.add(thumb);
    return g;
  }
  const right=makeArm(), left=makeArm();
  right.position.set(.04,-.06,.14);
  left.position.set(-.04,-.04,-.18); left.rotation.y=-.35;
  root.add(right,left); root.visible=false; T3.camera.add(root);
  T3.viewHands={root,right,left,gloveMat,sleeveMat};
}
function updateViewHands(){
  if(!T3.viewHands||!T3.THREE) return;
  const vh=T3.viewHands;
  const obj=activeWeaponObject?activeWeaponObject():null;
  vh.root.visible=!!obj&&obj.visible!==false&&G.mode!=='lobby'&&!G.grip.rig;
  if(!vh.root.visible) return;
  vh.root.position.copy(obj.position);
  vh.root.rotation.copy(obj.rotation);
  const skin=PLAYER_SKINS.find(s=>s.id===player.skinId)||G.skins[player.skinId]||{};
  vh.gloveMat.color.set(skin.limb||skin.color||'#3f4a52');
  vh.sleeveMat.color.set(skin.body||shade(skin.limb||skin.color||'#59646d',-.18));
  const reload=G.reloadT>0&&G.reloadTotal>0?Math.sin((1-G.reloadT/G.reloadTotal)*Math.PI):0;
  const inspect=G.inspect>0?clamp(G.inspect/1.6,0,1):0;
  vh.right.position.set(.04,-.06,.14);
  vh.right.rotation.set(inspect*-.25,0,0);
  vh.left.position.set(-.04-reload*.03,-.04-reload*.09,-.18+reload*.13);
  vh.left.rotation.set(-reload*.85+inspect*-.4,-.35+inspect*.25,0);
}
function updateVehicleMeshes(){
  const THREE=T3.THREE;
  if(!T3.vehicleGroup||!T3.ready) return;
  for(const v of G.vehicles.values()){
    let m=T3.vehicleGroup.userData[v.id];
    if(!m){
      const b=(G.modelInfo[v.modelId]&&G.modelInfo[v.modelId].bounds)||{min:[-1,0,-1.8],max:[1,1.4,1.8]};
      const w=Math.abs(b.max[0]-b.min[0])||2, h=Math.abs(b.max[1]-b.min[1])||1.4, d=Math.abs(b.max[2]-b.min[2])||3.6;
      m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshStandardMaterial({color:v.destroyed?0x2a2a2a:0x8a3030,roughness:.55,metalness:.45}));
      m.castShadow=true; m.receiveShadow=true;
      const smoke=new THREE.Mesh(new THREE.SphereGeometry(.5,6,6),new THREE.MeshBasicMaterial({color:0x222222,transparent:true,opacity:.5}));
      smoke.position.set(0,h*.9,0); smoke.visible=false; m.add(smoke); m.userData.smoke=smoke;
      T3.vehicleGroup.add(m); T3.vehicleGroup.userData[v.id]=m;
    }
    m.position.set(v.x,v.z||0,v.y); m.rotation.set(v.rotX||0,-(v.yaw||0),v.rotZ||0);
    m.userData.smoke.visible=!!(v.hp/v.maxHp<.3&&!v.destroyed);
    if(v.destroyed) m.material.color.setHex(0x2a2a2a);
  }
  for(const [id,m] of Object.entries(T3.vehicleGroup.userData)) if(!G.vehicles.has(id)){ T3.vehicleGroup.remove(m); delete T3.vehicleGroup.userData[id]; }
}
function updateThreeScene(){
  updateAmbient(G.dt||.016);
  updateEditorHelpers();
  updateVehicleMeshes();
  updateLaser();
  const THREE=T3.THREE, cam=G.spectateId?G.net.remote.get(G.spectateId):null;
  const yaw=cam?cam.dir:player.dir, pitch=cam?(cam.pitch||0):player.pitch;
  const cx=cam?cam.x:player.x, cz=cam?cam.y:player.y, ch=cam?cam.h:(player.h||0);
  const bob=cam?0:Math.sin(player.walk)*.035*(player.width?1:.2);
  const veh=G.vehicle&&G.vehicles.get(G.vehicle);
  if(veh&&!cam){
    T3.camera.position.set(veh.x-Math.cos(veh.yaw)*4.5,(veh.z||0)+2.9,veh.y-Math.sin(veh.yaw)*4.5);
    T3.camera.rotation.set(pitch-.08+G.recoilPitch,-veh.yaw-Math.PI/2+G.recoilYaw,0);
  } else {
    T3.camera.position.set(cx,ch+1.55+bob,cz);
    T3.camera.rotation.set(pitch+G.recoilPitch,-yaw-Math.PI/2+G.recoilYaw,0);
  }
  if(G.freecam.active){
    const f=G.freecam;
    T3.camera.position.set(f.pos.x,f.pos.y,f.pos.z);
    T3.camera.rotation.set(f.pitch,f.yaw,0);
    freecamUpdate(Math.min(.05,G.dt||.016));
  }
  const fovDeg=effectiveFov()*180/Math.PI;
  if(T3.camera.fov!==fovDeg){ T3.camera.fov=fovDeg; T3.camera.updateProjectionMatrix(); }
  const z=ZONES[zoneAt(player.x,player.y)];
  T3.scene.fog.color.set(z.fog); T3.scene.background.set(z.skyTop);
  T3.hemi.color.set(z.skyLow); T3.hemi.groundColor.set(z.floor);
  T3.dirLight.position.set(cx+24,ch+42,cz+12); T3.dirLight.target.position.set(cx,ch,cz); T3.dirLight.target.updateMatrixWorld();
  const all=[...(G.testMode?G.testTargets:[]),...G.net.remote.values(),...G.mobs];
  const glbIds=new Set();
  for(const e of G.net.remote.values()){
    const sm=e.skinId?G.skins[e.skinId]:null;
    if(sm&&(sm.glbUrl||sm.url||sm.glbBuffer)) glbIds.add(e.id);
  }
  const activeSkel=T3.activeSkeletons||(T3.activeSkeletons=new Set());
  activeSkel.clear();
  for(const e of all){
    if(e.alive===false) continue;
    if(glbIds.has(e.id)){
      // Skin .glb carregada: o boneco procedural nunca deve atravessar a malha.
      e.__glbSkin=true; if(e.__skel) e.__skel.group.visible=false; continue;
    }
    e.__glbSkin=false;
    const d=Math.hypot(e.x-cx,e.y-cz);
    if(d<62){ emitSkeletonEntity(e,G.dt||.016); activeSkel.add(e); }
  }
  for(const e of (T3.skelOwners||[])) if(e.__skel&&!activeSkel.has(e)) e.__skel.group.visible=false;
  let bi=0;
  const mtx=SCRATCH.mtx;
  const bq=SCRATCH.quat, bdir=SCRATCH.v3, bscale=SCRATCH.one, bcol=SCRATCH.color, bp=SCRATCH.v3b;
  for(const b of G.bullets){
    if(bi>=160) break;
    const t=clamp(b.travel/Math.max(.01,b.dist),0,1);
    bp.set(lerp(b.sx,b.tx,t),lerp(b.sy,b.tz,t),lerp(b.sz,b.ty,t));
    bdir.set(b.tx-b.sx,b.tz-b.sy,b.ty-b.sy).normalize();
    bq.setFromUnitVectors(SCRATCH.axisZ,bdir);
    mtx.compose(bp,bq,bscale); T3.bulletMesh.setMatrixAt(bi,mtx);
    bcol.set(b.color); T3.bulletMesh.setColorAt(bi,bcol); bi++;
  }
  T3.bulletMesh.count=bi; T3.bulletMesh.instanceMatrix.needsUpdate=true;
  if(T3.bulletMesh.instanceColor) T3.bulletMesh.instanceColor.needsUpdate=true;
  let di=0;
  for(const d of G.decals){
    if(di>=80) break;
    mtx.compose(SCRATCH.v3.set(d.x,d.z+.02,d.y),T3.camera.quaternion,SCRATCH.one);
    T3.decalMesh.setMatrixAt(di,mtx);
    const f=clamp(d.life/d.max,0,1); T3.decalMesh.setColorAt(di,SCRATCH.color.setScalar(f)); di++;
  }
  T3.decalMesh.count=di; T3.decalMesh.instanceMatrix.needsUpdate=true;
  if(T3.decalMesh.instanceColor) T3.decalMesh.instanceColor.needsUpdate=true;
  let pi=0; const mtx2=new THREE.Matrix4(), col=new THREE.Color();
  for(const p of G.projectiles){ if(pi>=80) break; mtx.makeTranslation(p.x,p.h,p.y); T3.projectiles.setMatrixAt(pi,mtx); col.set(p.color); T3.projectiles.setColorAt(pi,col); pi++; }
  T3.projectiles.count=pi; T3.projectiles.instanceMatrix.needsUpdate=true; if(T3.projectiles.instanceColor) T3.projectiles.instanceColor.needsUpdate=true;
  const pb=T3.particleBuf, pcb=T3.particleColBuf;
  let pi2=0;
  for(const p of G.particles){
    if(pi2>=240) break;
    const c=p.rgb||rgb(p.color||'#ffffff');
    pb[pi2*3]=p.x; pb[pi2*3+1]=p.z; pb[pi2*3+2]=p.y;
    pcb[pi2*3]=c[0]/255; pcb[pi2*3+1]=c[1]/255; pcb[pi2*3+2]=c[2]/255;
    pi2++;
  }
  T3.particles.geometry.setDrawRange(0,pi2);
  T3.particles.geometry.attributes.position.needsUpdate=true;
  T3.particles.geometry.attributes.color.needsUpdate=true;
  const tb=T3.tracerBuf, tcb=T3.tracerColBuf;
  let ti=0;
  for(const t of G.tracers){
    if(ti>=80) break;
    const c=rgb(t.color), a=clamp(t.life/t.max,0,1), o=ti*6;
    tb[o]=t.x1!==undefined?t.x1:cx+Math.cos(yaw)*.5;
    tb[o+1]=t.y1!==undefined?t.y1:ch+1.4;
    tb[o+2]=t.z1!==undefined?t.z1:cz+Math.sin(yaw)*.5;
    tb[o+3]=t.x2; tb[o+4]=t.z2||1; tb[o+5]=t.y2;
    const r=c[0]/255*a, g=c[1]/255*a, b=c[2]/255*a;
    tcb[o]=r; tcb[o+1]=g; tcb[o+2]=b; tcb[o+3]=r; tcb[o+4]=g; tcb[o+5]=b;
    ti++;
  }
  T3.tracers.geometry.setDrawRange(0,ti*2);
  T3.tracers.geometry.attributes.position.needsUpdate=true;
  T3.tracers.geometry.attributes.color.needsUpdate=true;
  if(!T3.skinGroups) T3.skinGroups=new Map();
  const activeSkins=new Set();
  if(!T3.glbInstances) T3.glbInstances=new Map();
  for(const e of G.net.remote.values()){
    const sm=e.skinId?G.skins[e.skinId]:null;
    if(!sm) continue;
    if(sm.glbUrl||sm.url||sm.glbBuffer){
      let inst=T3.glbInstances.get(e.id);
      if(inst&&inst.skinId!==e.skinId){ T3.scene.remove(inst.group); T3.glbInstances.delete(e.id); inst=null; }
      if(!inst){
        const anim=new THREE.Group();
        inst={group:new THREE.Group(),anim,mixer:null,gltf:null,action:null,skinId:e.skinId};
        inst.group.add(anim); T3.scene.add(inst.group); T3.glbInstances.set(e.id,inst);
        const glbSrc=sm.glbBuffer||assetUrl(sm.glbUrl||sm.url), srcId=e.skinId;
        loadGLBSource(glbSrc,srcId).then(async gltf=>{
          if(!T3.glbInstances.has(e.id)||T3.glbInstances.get(e.id).skinId!==srcId) return;
          clearGroup(inst.anim);
          const isChar=(e.kind==='player'||e.type==='scav'||e.type==='wraith'||e.type==='slag'||e.type==='golem'||e.type==='herald'||e.kind==='mob'||e.kind==='boss'||e.kind==='custom');
          inst.object=await addGLBToGroup(inst.anim,gltf,{autoRig:isChar&&sm.autoRig!==false,id:srcId,
            separation:sm.limbSeparation||sm.separation||.26,rigMode:sm.rigMode||'auto',frontYaw:sm.frontYaw||0,THREE});
          inst.autoRig=inst.object&&inst.object.userData&&inst.object.userData.autoRig||null;
          inst.gltf=gltf;
          const clips=gltf.animations||[];
          if(clips.length){
            inst.mixer=new THREE.AnimationMixer(inst.object);
            inst.rigBones=discoverRigBones(inst.object);
            if(inst.rigBones.handR&&!inst.worldWeapon){
              const wg=new THREE.Group();
              const wb=new THREE.Mesh(new THREE.BoxGeometry(.1,.09,.45),new THREE.MeshStandardMaterial({color:'#39434a',roughness:.5,metalness:.5}));
              wg.add(wb); wg.position.set(0,-.06,-.12); inst.rigBones.handR.add(wg); inst.worldWeapon=wg;
            }
            inst.action=actionFor(inst.mixer,gltf,e.animState||'idle');
          } else inst.mixer=null;
        }).catch(()=>{});
      }
      const fitScale=Number(sm.fitScale)||Number(sm.scale)||1;
      const offsetY=Array.isArray(sm.fitPos)?(Number(sm.fitPos[1])||0):(Number(sm.offsetY)||0);
      const rot=Array.isArray(sm.fitRot)?sm.fitRot:[0,0,0];
      inst.anim.userData.baseScale=fitScale;
      inst.anim.userData.baseY=offsetY;
      inst.anim.userData.rotX=Number(rot[0])||0;
      inst.anim.userData.rotY=Number(rot[1])||0;
      inst.group.position.set(e.x,e.h||0,e.y);
      inst.group.rotation.y=-e.dir-Math.PI/2;
      if(inst.worldWeapon&&Array.isArray(sm.weaponOffset)) inst.worldWeapon.position.fromArray(sm.weaponOffset);
      const animState={moving:!!e.moving,animState:e.animState||'idle',atkAnim:e.atkAnim||0,
        crouch:!!e.crouch,speed:e.moving?4.5:0,animAmp:sm.animAmp===undefined?1:sm.animAmp};
      if(inst.mixer&&inst.gltf&&(inst.gltf.animations||[]).length){
        inst.mixer.update(G.dt||.016);
        inst.action=crossfadeAction(inst.mixer,inst.gltf,e.animState||(e.moving?'run':'idle'),inst.action);
        applyRigPitch(inst.rigBones,e.pitch||0);
        inst.anim.position.y=offsetY;
        inst.anim.rotation.set(Number(rot[0])||0,Number(rot[1])||0,0);
        inst.anim.scale.setScalar(fitScale);
      } else if(inst.autoRig&&inst.autoRig.animator){
        if(inst.autoRig.animPack) inst.autoRig.animPack.crossFade(boundAnimState(animPackStateFor(e),e.skinId));
        inst.autoRig.animator.sample(G.dt||.016,{...animState,pitch:e.pitch||0});
        inst.anim.position.y=offsetY; inst.anim.rotation.set(Number(rot[0])||0,Number(rot[1])||0,0); inst.anim.scale.setScalar(fitScale);
      } else if(T3.visualModule&&T3.visualModule.animateStaticGLB){
        T3.visualModule.animateStaticGLB(inst.anim,animState,G.dt||.016,THREE);
      } else {
        inst.anim.position.y=offsetY; inst.anim.scale.setScalar(fitScale);
        inst.anim.rotation.set(Number(rot[0])||0,Number(rot[1])||0,e.moving?Math.sin(G.t*3.5)*.02:0);
      }
      activeSkins.add(e.id);
      continue;
    }
    if(e.kind!=='player'||!sm.positions) continue;
    let grp=T3.skinGroups.get(e.id);
    if(!grp){
      grp=new THREE.Group();
      grp.add(new THREE.Mesh(modelGeometry(sm),modelMaterial(sm)));
      T3.scene.add(grp); T3.skinGroups.set(e.id,grp);
    }
    grp.position.set(e.x,e.h||0,e.y);
    grp.rotation.set((e.moving?Math.sin(G.t*7)*.035:0),-e.dir-Math.PI/2,(e.moving?Math.sin(G.t*3.5)*.02:0));
    activeSkins.add(e.id);
  }
  for(const [id,inst] of T3.glbInstances) if(!activeSkins.has(id)){ T3.scene.remove(inst.group); T3.glbInstances.delete(id); }
  for(const [id,grp] of T3.skinGroups) if(!activeSkins.has(id)){ T3.scene.remove(grp); T3.skinGroups.delete(id); }
  for(const e of G.net.remote.values()){
    if(!e.alive||e.hp>=e.maxHp) continue;
    const v=SCRATCH.v3.set(e.x,e.z+(e.scale||1)*1.3,e.y).project(T3.camera);
    e.sx=(v.x*.5+.5)*G.W; e.sy=(-v.y*.5+.5)*G.H; e.barVisible=v.z<1;
  }
  for(const p of G.pings){
    const v=SCRATCH.v3.set(p.x,p.z,p.y).project(T3.camera);
    p.sx=(v.x*.5+.5)*G.W; p.sy=(-v.y*.5+.5)*G.H; p.visible=v.z<1;
  }
  G.labels=[];
  if(G.mode==='playing'||G.mode==='demo'){
    const pts=[];
    for(const e of G.net.extracts||[]) pts.push({x:e.x,y:e.y,z:e.z||0,text:'BALIZA DE EXTRAÇÃO',color:'#79dcff'});
    for(const b of G.net.boxes||[]) if(!b.opened) pts.push({x:b.x,y:b.y,z:b.z||0,text:'COFRE',color:'#ffd23f'});
    for(const v of G.vehicles.values()) if(!v.destroyed) pts.push({x:v.x,y:v.y,z:v.z||0,text:'VEÍCULO · '+Math.ceil(v.hp)+'/'+v.maxHp+' HP',color:v.hp/v.maxHp<.3?'#ff5a4e':'#8be08a'});
    for(const e of G.net.remote.values()){
      if(e.kind==='custom'||e.kind==='boss') pts.push({x:e.x,y:e.y,z:e.z||0,text:e.name||'ENTIDADE',color:'#b58cff'});
      else if(e.kind==='player'){
        const ally=!!(G.net.squad&&e.squad&&e.squad===G.net.squad);
        const dist=Math.hypot(e.x-player.x,e.y-player.y);
        pts.push({x:e.x,y:e.y,z:e.z||0,
          text:G.modules&&G.modules.ui?G.modules.ui.squadLabel(e.name,dist,ally,e.hp):
            ((ally?'◆ ':'')+(e.name||'OPERADOR')+(ally?' · '+Math.round(dist)+' m':' · '+Math.ceil(e.hp||100)+' HP')),
          color:ally?'#8be08a':'#79dcff',range:ally?140:26});
      }
    }
    for(const o of pts){
      if(Math.hypot(o.x-player.x,o.y-player.y)>(o.range||12)) continue;
      const v=SCRATCH.v3.set(o.x,o.z+1.7,o.y).project(T3.camera);
      if(v.z>=1) continue;
      G.labels.push({x:(v.x*.5+.5)*G.W,y:(-v.y*.5+.5)*G.H,text:o.text,color:o.color});
    }
  }
  const ad=G.net.airdrop;
  if(T3.airdropGroup){
    T3.airdropGroup.visible=!!ad;
    if(ad){ T3.airdropGroup.position.set(ad.x,ad.z,ad.y); T3.airdropGroup.children[0].rotation.y=G.t*.3; }
  }
  let ci=0; const cmtx=new THREE.Matrix4();
  for(const c of G.net.corpses){ if(ci>=40) break; cmtx.makeTranslation(c.x,c.z+.25,c.y); T3.corpseMesh.setMatrixAt(ci++,cmtx); }
  T3.corpseMesh.count=ci; T3.corpseMesh.instanceMatrix.needsUpdate=true;
  const currentId=WEAPONS[G.wi].id;
  if(G.lastWeaponId!==currentId){ G.lastWeaponId=currentId; applyWeaponSkinModel(G.wi); }
  if(!G.grip.active){
    if(T3.weaponSkinObjects) for(const [id,o] of T3.weaponSkinObjects){
      o.obj.visible=(id===currentId&&!!cam===false);
      if(o.obj.visible){
        const b=o.binding, target=G.ads&&b.adsPos?b.adsPos:b.pos;
        o.obj.position.lerp(SCRATCH.v3.fromArray(target),.25);
      }
    }
    for(const w of WEAPONS) if(T3.weaponGroups[w.id]) T3.weaponGroups[w.id].group.visible=false;
  }
  if(!cam&&!G.grip.active){
    const vg=T3.weaponGroups[currentId];
    if(vg){
      vg.group.visible=!(T3.weaponSkinObjects&&T3.weaponSkinObjects.has(currentId));
      const skin=PLAYER_SKINS.find(s=>s.id===player.skinId)||G.skins[player.skinId];
      if(skin&&vg.gripMat){ vg.gripMat.color.set(skin.limb||skin.color||'#8d6b43'); vg.accentMat.color.set(skin.eyes||'#ffd23f'); }
      const adsX=G.ads?0:.32+G.swayX*.05, adsZ=G.ads?-.52:-.78, adsY=G.ads?-.14:-.28;
      vg.group.position.set(adsX, adsY+Math.abs(Math.cos(player.walk))*.015*(player.width?1:.2)-player.kick*.04, adsZ);
      vg.group.rotation.set(player.kick*.12+(G.inspect>0?-.35:0),G.reloadT>0?.25:(G.inspect>0?.5:0),G.inspect>0?.3:0);
      if(vg.mag){
        const rp=G.reloadT>0?1-G.reloadT/G.reloadTotal:0;
        vg.mag.position.y=-.24-(G.reloadT>0?Math.sin(rp*Math.PI)*.22:0);
      }
      if(vg.muzzle) vg.muzzle.visible=player.flashT>0;
    }
  }
  updateViewHands();
  if(G.mode==='editor'&&G.editor.target){
    const t=G.editor.target, s=G.editor.scale||1;
    T3.ghost.visible=true; T3.ghost.position.set(t.x,t.h+.9*s,t.y);
    T3.ghost.rotation.set(G.editor.rotX||0,-(G.editor.yaw||0),G.editor.rotZ||0); T3.ghost.scale.set(s,s,s);
  } else T3.ghost.visible=false;
}
function updateHitboxVisuals(){
  if(!T3.THREE||!T3.scene) return;
  const THREE=T3.THREE;
  if(!T3.hitboxGroup){ T3.hitboxGroup=new THREE.Group(); T3.scene.add(T3.hitboxGroup); }
  const g=T3.hitboxGroup; g.visible=true;
  if(G.t-(T3.hitboxAt||0)<.35) return;
  T3.hitboxAt=G.t;
  while(g.children.length) g.remove(g.children[0]);
  for(const o of getMapObjects()){
    if(o.hidden||Math.hypot(o.x-player.x,o.y-player.y)>30) continue;
    const b=SHARED&&SHARED.objectBounds?SHARED.objectBounds(o,G.modelInfo):{min:[-.5,0,-.5],max:[.5,1,.5]};
    const size=new THREE.Vector3(b.max[0]-b.min[0],b.max[1]-b.min[1],b.max[2]-b.min[2]);
    const box=new THREE.Box3().setFromCenterAndSize(new THREE.Vector3(o.x,o.z+size.y/2,o.y),size);
    g.add(new THREE.Box3Helper(box,0x79dcff));
  }
  for(const e of G.net.remote.values()){
    if(Math.hypot(e.x-player.x,e.y-player.y)>30) continue;
    const box=new THREE.Box3().setFromCenterAndSize(new THREE.Vector3(e.x,(e.h||0)+.9,e.y),new THREE.Vector3(1.1,1.8,1.1));
    g.add(new THREE.Box3Helper(box,0xff8a3d));
  }
}
function renderThree(){
  if(!T3.ready) return;
  if(T3.babylon){
    T3.babylon.setSnap(G.keys.has('ShiftLeft')||G.keys.has('ShiftRight'));
    T3.babylon.render(Math.min(.05,G.dt||.016));
    return;
  }
  updateThreeScene();
  if(G.editorActive&&G.editor.showHitboxes) updateHitboxVisuals();
  else if(T3.hitboxGroup) T3.hitboxGroup.visible=false;
  if(T3.gizmo){ T3.gizmo.setSnap(G.keys.has('ShiftLeft')||G.keys.has('ShiftRight')); T3.gizmo.update(); }
  if(T3.visual) T3.visual.render(); else T3.renderer.render(T3.scene,T3.camera);
}
async function initPreview(){
  if(T3.preview||!T3.THREE) return;
  const THREE=T3.THREE;
  T3.preview=new THREE.WebGLRenderer({canvas:els.previewCanvas,alpha:true,antialias:true,preserveDrawingBuffer:true});
  T3.preview.setSize(960,720,false);
  T3.previewScene=new THREE.Scene();
  T3.previewCam=new THREE.PerspectiveCamera(45,960/720,.1,50);
  T3.previewScene.add(new THREE.HemisphereLight(0xffffff,0x444444,1.5));
  const l=new THREE.DirectionalLight(0xffffff,1.2); l.position.set(2,4,3); T3.previewScene.add(l);
  const grid=new THREE.GridHelper(24,24,0x38bdf8,0x26354d);
  grid.material.transparent=true; grid.material.opacity=.35; grid.position.y=-.01;
  T3.previewScene.add(grid);
  T3.previewGroup=new THREE.Group(); T3.previewScene.add(T3.previewGroup);
  const ref=new THREE.Mesh(new THREE.BoxGeometry(.5,1.75,.34),new THREE.MeshBasicMaterial({color:0x155f7e,transparent:true,opacity:.22,depthWrite:false}));
  ref.position.set(1.25,.875,0);
  const edges=new THREE.LineSegments(new THREE.EdgesGeometry(ref.geometry),new THREE.LineBasicMaterial({color:0x155f7e}));
  ref.add(edges);
  T3.playerRef=ref; T3.previewScene.add(ref);
}
function clearGroup(group){ while(group.children.length) group.remove(group.children[0]); }
function showModelPreview(model){
  if(T3.babylon&&!T3.THREE){
    const src=model&&(model.glbUrl||model.url);
    if(src&&els.previewCanvas) T3.babylon.showPreview(els.previewCanvas,assetUrl(src),G.stageAnim||'idle');
    return;
  }
  if(!T3.preview) return;
  const THREE=T3.THREE;
  G.pendingFit=false; G.pendingFitTransform=null;
  T3.previewYaw=0; T3.previewPitch=.05; T3.previewZoom=3.2; T3.previewDragged=false;
  els.skinScaleVal.textContent=(parseFloat(els.skinScale.value)||1).toFixed(1)+'x';
  if(model.glbBuffer||model.glbUrl||model.url){
    clearGroup(T3.previewGroup); T3.previewMixer=null; T3.previewRig=null;
    const cat=clientSkinCategory(model), src=model.glbBuffer||assetUrl(model.glbUrl||model.url);
    loadGLBSource(src,model.id||'preview_'+Date.now()).then(async gltf=>{
      clearGroup(T3.previewGroup);
      const obj=await addGLBToGroup(T3.previewGroup,gltf,{autoRig:cat==='character'&&model.autoRig!==false,
        id:model.id,separation:model.limbSeparation||model.separation||.26,rigMode:model.rigMode||'auto',frontYaw:model.frontYaw||0,animations:gltf.animations||[],THREE});
      T3.previewRig=obj&&obj.userData&&obj.userData.autoRig||null;
      if(!T3.previewRig){
        T3.previewMixer=new THREE.AnimationMixer(obj);
        if((gltf.animations||[]).length) T3.previewMixer.clipAction(gltf.animations[0]).play();
      }
      toast(T3.previewRig?'AUTO-RIG ARTICULADO ATIVO':'GLB TEXTURIZADO CARREGADO','green');
    }).catch(e=>toast('FALHA GLB: '+e.message,'red'));
    return;
  }
  while(T3.previewGroup.children.length) T3.previewGroup.children.pop();
  const mesh=new THREE.Mesh(modelGeometry(model),modelMaterial({...model,color:els.previewColor.value||model.color}));
  const sf=parseFloat(els.skinScale.value)||1;
  mesh.scale.setScalar(sf);
  T3.previewGroup.add(mesh);
  mesh.updateMatrixWorld(true);
  const box=new THREE.Box3().setFromObject(mesh);
  const helper=new THREE.Box3Helper(box,0x79dcff); T3.previewGroup.add(helper);
  G.pendingFit=false; G.pendingFitTransform=null;
  T3.previewYaw=0; T3.previewPitch=.05; T3.previewZoom=3.2; T3.previewDragged=false;
  els.skinScaleVal.textContent=sf.toFixed(1)+'x';
}
function previewMesh(){
  if(!T3.previewGroup) return null;
  return T3.previewGroup.children.find(c=>(c.isMesh||c.isGroup)&&!c.isBox3Helper)||null;
}
function currentPreviewBounds(){
  const root=previewMesh(), THREE=T3.THREE;
  if(!root||!T3.previewGroup) return null;
  const old=T3.previewGroup.rotation.clone();
  T3.previewGroup.rotation.set(0,0,0);
  T3.previewGroup.updateMatrixWorld(true);
  const box=new THREE.Box3().setFromObject(root);
  T3.previewGroup.rotation.copy(old);
  T3.previewGroup.updateMatrixWorld(true);
  if(box.isEmpty()) return null;
  return {min:box.min.toArray().map(v=>+v.toFixed(3)),max:box.max.toArray().map(v=>+v.toFixed(3))};
}
function trackFit(mesh){
  G.pendingFitTransform={pos:mesh.position.toArray().map(v=>+v.toFixed(4)),
    rot:[mesh.rotation.x,mesh.rotation.y,mesh.rotation.z].map(v=>+v.toFixed(4)),
    scale:+mesh.scale.x.toFixed(4)};
}
function smartFit(mode){
  const THREE=T3.THREE, mesh=previewMesh(); if(!mesh){ toast('CARREGUE UMA SKIN PRIMEIRO','red'); return; }
  mesh.updateMatrixWorld(true);
  const box=new THREE.Box3().setFromObject(mesh), size=box.getSize(new THREE.Vector3()), center=box.getCenter(new THREE.Vector3());
  if(mode==='ground'){
    const target=els.skinTargetType.value==='boss'?3.2:1.75;
    const k=target/Math.max(size.x,size.y,size.z,0.01);
    mesh.scale.multiplyScalar(k);
    mesh.position.set(-center.x*k,-box.min.y*k,-center.z*k);
    toast('PIVÔ NO CHÃO · '+target+'m','green');
  } else if(mode==='weapon'){
    const k=.35/Math.max(size.x,size.y,size.z,0.01);
    mesh.scale.multiplyScalar(k);
    mesh.rotation.set(0,Math.PI/2,0);
    mesh.position.set(-center.x*k,-center.y*k,-center.z*k);
    toast('PIVÔ NA EMPUNHADURA · 0,35m','green');
  }
  trackFit(mesh);
  G.pendingFit=true;
}
function rotatePreview(axis){
  const mesh=previewMesh(); if(!mesh) return;
  const step=Math.PI/2;
  if(axis==='180') mesh.rotation.y+=Math.PI;
  else if(axis==='x+') mesh.rotation.x+=step;
  else if(axis==='x-') mesh.rotation.x-=step;
  else if(axis==='y+') mesh.rotation.y+=step;
  else if(axis==='y-') mesh.rotation.y-=step;
  trackFit(mesh);
  G.pendingFit=true;
}
function capturePreviewThumb(){
  if(!T3.preview||!previewMesh()) return '';
  try{
    T3.preview.setSize(128,128,false);
    T3.preview.render(T3.previewScene,T3.previewCam);
    let url=T3.preview.domElement.toDataURL('image/webp',.8);
    if(!url||url.length<50) url=T3.preview.domElement.toDataURL('image/png');
    T3.preview.setSize(960,720,false);
    if(url&&url.length>=50) return url;
    const c=document.createElement('canvas'); c.width=c.height=128;
    const x=c.getContext('2d');
    x.fillStyle='#e9e4d8'; x.fillRect(0,0,128,128);
    x.fillStyle='#0b1116'; x.fillRect(6,6,116,116);
    x.fillStyle=(G.pendingModel&&G.pendingModel.color)||'#8be08a';
    const isWeapon=els.skinTargetType.value==='weapon';
    if(isWeapon){ x.fillRect(22,58,78,16); x.fillRect(82,52,18,28); x.fillRect(38,74,14,30); }
    else { x.beginPath(); x.arc(64,42,15,0,TAU); x.fill(); x.fillRect(47,58,34,50); x.fillRect(34,60,12,40); x.fillRect(82,60,12,40); }
    x.fillStyle='#ffd23f'; x.fillRect(14,108,100,4);
    return c.toDataURL('image/webp',.8);
  }catch(e){ G.lastThumbError=e.message; return ''; }
}
function bakePreviewFit(m){
  const mesh=previewMesh(); if(!mesh||!G.pendingFit) return m;
  const THREE=T3.THREE;
  mesh.updateMatrixWorld(true);
  const mat=new THREE.Matrix4().compose(mesh.position,new THREE.Quaternion().setFromEuler(mesh.rotation),mesh.scale);
  const P=m.positions.slice(), N=(m.normals||[]).slice();
  const v=new THREE.Vector3(), n=new THREE.Vector3();
  for(let i=0;i<P.length;i+=3){
    v.set(P[i],P[i+1],P[i+2]).applyMatrix4(mat); P[i]=v.x;P[i+1]=v.y;P[i+2]=v.z;
    if(N.length>=i+3){ n.set(N[i],N[i+1],N[i+2]).transformDirection(mat).normalize(); N[i]=n.x;N[i+1]=n.y;N[i+2]=n.z; }
  }
  return {...m,positions:P,normals:N};
}
function renderPreview(){
  if(!T3.preview||G.mode!=='editor') return;
  if(!T3.previewDragged) T3.previewYaw+=.006;
  if(T3.previewMixer) T3.previewMixer.update(G.dt||.016);
  if(T3.previewRig&&T3.previewRig.animator){
    const a=G.stageAnim||'idle';
    if(T3.previewRig.animPack) T3.previewRig.animPack.crossFade(boundAnimState(a));
    T3.previewRig.animator.sample(G.dt||.016,{moving:a==='run',speed:a==='run'?5:0,
      attack:a==='shoot',crouch:a==='crouch',pitch:a==='shoot'?.12:0});
  }
  T3.previewGroup.rotation.set(T3.previewPitch,T3.previewYaw,0);
  T3.playerRef.rotation.y=T3.previewYaw;
  const ref=G.stageRef||'ground';
  if(ref==='first'){ T3.previewCam.position.set(0,1.15,1.45); T3.previewCam.lookAt(0,1.05,-.1); T3.previewZoom=1.45; }
  else if(ref==='third'){ T3.previewCam.position.set(Math.sin(T3.previewYaw)*2.8,1.6,Math.cos(T3.previewYaw)*2.8); T3.previewCam.lookAt(0,.9,0); }
  else { T3.previewCam.position.set(Math.sin(T3.previewYaw)*0, .95, T3.previewZoom); T3.previewCam.lookAt(0,.8,0); }
  T3.preview.render(T3.previewScene,T3.previewCam);
}
function makeLobbyView(canvas){
  const THREE=T3.THREE;
  const renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true});
  renderer.setSize(240,150,false);
  const scene=new THREE.Scene();
  const cam=new THREE.PerspectiveCamera(42,240/150,.1,50);
  cam.position.set(0,1.0,3.1); cam.lookAt(0,.85,0);
  scene.add(new THREE.HemisphereLight(0xffffff,0x444444,1.6));
  const l=new THREE.DirectionalLight(0xffffff,1.3); l.position.set(2,4,3); scene.add(l);
  const group=new THREE.Group(); scene.add(group);
  return {renderer,scene,cam,group};
}
function bindPreviewDrag(canvas,group,cam){
  let dragging=false,lastX=0;
  canvas.addEventListener('pointerdown',e=>{ dragging=true; lastX=e.clientX; try{ canvas.setPointerCapture(e.pointerId); }catch(_){} });
  canvas.addEventListener('pointermove',e=>{ if(!dragging) return; group.rotation.y+=(e.clientX-lastX)*.02; lastX=e.clientX; });
  canvas.addEventListener('pointerup',()=>dragging=false);
  canvas.addEventListener('pointerleave',()=>dragging=false);
  canvas.addEventListener('wheel',e=>{
    if(!cam) return;
    e.preventDefault(); cam.position.z=clamp(cam.position.z+(e.deltaY>0?.35:-.35),1.6,6.5);
  },{passive:false});
}
function initLobbyPreview(){
  if(T3.lobbyPreview||!T3.THREE) return;
  const cur=makeLobbyView(els.lobbyPreview);
  T3.lobbyPreview=cur.renderer; T3.lobbyScene=cur.scene; T3.lobbyCam=cur.cam; T3.lobbyGroup=cur.group;
  bindPreviewDrag(els.lobbyPreview,T3.lobbyGroup,T3.lobbyCam);
}
function showLobbySkin(id){
  if(T3.babylon&&!T3.THREE){
    const skin=PLAYER_SKINS.find(s=>s.id===id)||G.skins[id];
    const src=skin&&(skin.glbUrl||skin.url);
    if(els.lobbyPreview){
      if(src) T3.babylon.showPreview(els.lobbyPreview,assetUrl(src),G.stageAnim||'idle')
        .then(c=>{ if(c){ G.lobbyPreviewCtrl=c; captureSkinThumb(id); } });
      else if(skin&&T3.babylon.showNativePreview) G.lobbyPreviewCtrl=T3.babylon.showNativePreview(els.lobbyPreview,skin);
    }
    return;
  }
  const renderer=T3.lobbyPreview, group=T3.lobbyGroup;
  if(!renderer||!group) return;
  const THREE=T3.THREE;
  while(group.children.length) group.children.pop();
  const skin=PLAYER_SKINS.find(s=>s.id===id)||G.skins[id];
  T3.lobbyMixer=null; T3.lobbyStaticAmp=0; T3.lobbyRig=null;
  if(skin&&skin.thumb){ els.lobbySkinThumb.src=skin.thumb; els.lobbySkinThumb.style.display='block'; }
  else els.lobbySkinThumb.style.display='none';
  const check=()=>els.lobbySkin.value===id;
  const applyCalib=()=>{
    if(!skin) return;
    const pos=Array.isArray(skin.fitPos)?skin.fitPos:[0,0,0], rot=Array.isArray(skin.fitRot)?skin.fitRot:[0,0,0];
    const sc=Number(skin.fitScale)||1;
    group.position.y=Number(pos[1])||0;
    group.scale.setScalar(sc);
    group.rotation.set(Number(rot[0])||0,Number(rot[1])||0,0);
    T3.lobbyBaseScale=sc;
    T3.lobbyStaticAmp=Number(skin.animAmp===undefined?0:skin.animAmp);
  };
  if(skin&&(skin.glbUrl||skin.url)){
    loadGLBSource(assetUrl(skin.glbUrl||skin.url),skin.id||id).then(async gltf=>{
      if(!check()) return;
      clearGroup(group);
      const obj=await addGLBToGroup(group,gltf,{autoRig:skin&&clientSkinCategory(skin)==='character'&&skin.autoRig!==false,
        id:skin&&skin.id,separation:(skin&&(skin.limbSeparation||skin.separation))||.26,rigMode:(skin&&skin.rigMode)||'auto',frontYaw:(skin&&skin.frontYaw)||0,animations:gltf.animations||[],THREE});
      T3.lobbyRig=obj&&obj.userData&&obj.userData.autoRig||null;
      const clips=gltf.animations||[];
      if(clips.length&&!T3.lobbyRig){ T3.lobbyMixer=new THREE.AnimationMixer(obj); T3.lobbyMixer.clipAction(clips[0]).play(); }
      applyCalib();
      group.updateMatrixWorld(true);
      const box=new THREE.Box3().setFromObject(group);
      group.add(new THREE.Box3Helper(box,0x79dcff));
    }).catch(()=>{});
    return;
  }
  if(skin&&skin.positions){
    group.add(new THREE.Mesh(modelGeometry(skin),modelMaterial(skin)));
  } else {
    const parts=rigFor(id);
    for(const p of parts){
      const geo=p.geo==='prism'?new THREE.CylinderGeometry(.5,.32,1,4):new THREE.BoxGeometry(1,1,1);
      const mesh=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color:p.color,roughness:.85,flatShading:true}));
      mesh.scale.set(p.size[0],p.size[1],p.size[2]);
      mesh.position.set(p.pos[0],p.pos[1]+(p.geo==='top'?p.size[1]/2:0),p.pos[2]);
      group.add(mesh);
    }
  }
  applyCalib();
  group.updateMatrixWorld(true);
  const box=new THREE.Box3().setFromObject(group);
  group.add(new THREE.Box3Helper(box,0x79dcff));
}
function renderLobbyPreview(){
  if(G.mode!=='lobby'||!T3.lobbyPreview||!T3.lobbyGroup) return;
  T3.lobbyGroup.rotation.y+=.008;
  if(T3.lobbyMixer) T3.lobbyMixer.update(G.dt||.016);
  else if(T3.lobbyRig&&T3.lobbyRig.animator) T3.lobbyRig.animator.sample(G.dt||.016,{moving:false});
  else if(T3.lobbyStaticAmp) T3.lobbyGroup.scale.y=(T3.lobbyBaseScale||1)*(1+Math.sin(G.t*2.5)*.015*T3.lobbyStaticAmp);
  T3.lobbyPreview.render(T3.lobbyScene,T3.lobbyCam);
}
async function importWithLoaders(file,color,budget){
  const ext=file.name.split('.').pop().toLowerCase();
  const buf=await file.arrayBuffer();
  let geometry=null, matColor=color, textureData=null;
  if(ext==='glb'||ext==='gltf'){
    const {GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js');
    const loader=new GLTFLoader();
    const gltf=await new Promise((res,rej)=>loader.parse(buf,'',res,rej));
    const geos=[];
    gltf.scene.traverse(o=>{
      if(o.isMesh){
        if(o.material&&o.material.color) matColor='#'+o.material.color.getHexString();
        if(!textureData&&o.material&&o.material.map&&o.material.map.image){
          try{
            const img=o.material.map.image, cv=document.createElement('canvas');
            cv.width=img.width||256; cv.height=img.height||256;
            cv.getContext('2d').drawImage(img,0,0,cv.width,cv.height);
            textureData=cv.toDataURL('image/png');
          }catch(e){}
        }
        const g=o.geometry.clone(); if(o.matrixWorld) g.applyMatrix4(o.matrixWorld); geos.push(g);
      }
    });
    if(!geos.length) throw new Error('glTF sem malhas');
    const {mergeGeometries}=await import('three/addons/utils/BufferGeometryUtils.js');
    geometry=mergeGeometries(geos,false)||geos[0];
  } else if(ext==='fbx'){
    const {FBXLoader}=await import('three/addons/loaders/FBXLoader.js');
    const loader=new FBXLoader();
    const obj=await new Promise((res,rej)=>loader.parse(buf,'',res,rej));
    const geos=[]; obj.traverse(o=>{ if(o.isMesh) geos.push(o.geometry.clone()); });
    if(!geos.length) throw new Error('FBX sem malhas');
    const {mergeGeometries}=await import('three/addons/utils/BufferGeometryUtils.js');
    geometry=mergeGeometries(geos,false)||geos[0];
  } else if(ext==='obj'){
    const {OBJLoader}=await import('three/addons/loaders/OBJLoader.js');
    const obj=new OBJLoader().parse(new TextDecoder().decode(buf));
    const geos=[]; obj.traverse(o=>{ if(o.isMesh) geos.push(o.geometry.clone()); });
    geometry=geos[0];
  } else if(ext==='stl'){
    const {STLLoader}=await import('three/addons/loaders/STLLoader.js');
    geometry=new STLLoader().parse(buf);
  } else throw new Error('Formato não suportado: '+ext);
  if(!geometry) throw new Error('Falha ao ler geometria');
  const pos=Array.from(geometry.attributes.position.array);
  const nor=geometry.attributes.normal?Array.from(geometry.attributes.normal.array):[];
  const model=finalizeMesh(pos,nor,file.name.replace(/\.[^.]+$/,'')||'modelo',matColor,budget);
  if(textureData) model.textureData=textureData;
  showModelPreview(model);
  return model;
}
function init(){
  save=loadSave(); applySave(); buildAssets(); generateWorld(); buildMapBases();
  createBosses(); createProps(); createMobs(); createBots(); resize();
  const finish=()=>{
    setupLobbyLayout();
    setupStudioLayout();
    applyAssetIcons();
    bindEvents();
    buildBuiltinModels();
    try{
      Promise.all([
        import('./src/network.js?v=7.4.1&b=mx28flnt'), import('./src/weapons.js?v=7.4.1&b=mx28flnt'),
        import('./src/ui.js?v=7.4.1&b=mx28flnt'), import('./src/editor.js?v=7.4.1&b=mx28flnt')
      ]).then(([N,W,U,E])=>{
        G.modules={network:N,weapons:W,ui:U,editor:E};
        Promise.all([
          import('./src/core/state.js?v=7.4.1&b=mx28flnt'), import('./src/core/loop.js?v=7.4.1&b=mx28flnt'),
          import('./src/combat/ballistics.js?v=7.4.1&b=mx28flnt'), import('./src/ui/lobby.js?v=7.4.1&b=mx28flnt'),
          import('./src/ui/hud.js?v=7.4.1&b=mx28flnt'), import('./src/studio/explorer.js?v=7.4.1&b=mx28flnt'),
          import('./src/studio/properties.js?v=7.4.1&b=mx28flnt'), import('./src/studio/workshop.js?v=7.4.1&b=mx28flnt'),
          import('./src/studio/calibrator.js?v=7.4.1&b=mx28flnt')
        ]).then(M=>{ G.modules.v7={state:M[0],loop:M[1],ballistics:M[2],lobby:M[3],hud:M[4],
          explorer:M[5],properties:M[6],workshop:M[7],calibrator:M[8]}; })
          .catch(e=>pushError('modulos-v7: '+e.message));
        import('./src/ui/help.js?v=7.4.1&b=mx28flnt').then(H=>{
          H.init({toast,openAdminLogin,openLuaConsole:()=>{ const b=document.getElementById('luaPanelBtn'); if(b) b.click(); },
            openWorkshop,showLobbySkin,editor:()=>openEditor()});
          G.modules.help=H; helpModulePromise=Promise.resolve(H);
        }).catch(e=>pushError('help-v7: '+e.message));
        import('./src/studio/index.js?v=7.4.1&b=mx28flnt').then(S=>{
          G.modules.studio=S.initStudio({
            state:G, els:{...els, explorerTree:els.explorerTree, propertiesBody:els.propertiesBody},
            getMapObjects, setMapObjects, editorPushHistory, selectObject, editorObjectCategory,
            terrainHeight, getSurfaceHeight, toast, addFeed, apiBase, adminHeaders, adminKey, assetUrl,
            babylon:new Proxy({}, { get:(_,k)=>T3.babylon&&T3.babylon[k] }), refreshSkinGallery, refreshAdminUnlocks,
            skinCategory:clientSkinCategory, openCalibration, weapons:WEAPONS,
            selectStudioTab, renderExplorer, openWorkshop,
            previewOnStage:(item,anim)=>{
              if(!T3.babylon||!els.previewCanvas||!item) return Promise.resolve(null);
              const src=item.glbUrl||item.url||(item.glb?'./assets/skins/'+item.id+'.glb':null);
              G.stageAnim=anim||'idle';
              if(!src){
                if(T3.babylon.showNativePreview) return Promise.resolve(T3.babylon.showNativePreview(els.previewCanvas,item));
                return Promise.resolve(null);
              }
              return T3.babylon.showPreview(els.previewCanvas,assetUrl(src),G.stageAnim);
            },
            applySkin:async(item,targetType,targetId,price)=>{
              const r=await fetch(apiBase()+'/skins/apply',{method:'POST',headers:editorHeaders(),body:JSON.stringify({
                skinId:item.id,targetType,targetId,price:+price,thumb:item.thumb||'',
                bounds:G.skins[item.id]&&G.skins[item.id].bounds||null,mechanic:G.mechanics[item.id]||null,key:adminKey()})}).then(x=>x.json()).catch(()=>({ok:false}));
              toast(r.ok?'APLICADO: '+(item.name||item.id):'FALHA AO APLICAR',r.ok?'green':'red');
              return r;
            },
            fields:PROPERTY_FIELDS, freecamStart, freecamStop, playHere
          });
          const api=G.modules.studio;
          api.drafts.restoreDraft(false);
          if(els.studioCameraMode) els.studioCameraMode.addEventListener('change',()=>{
            const m=els.studioCameraMode.value;
            if(m==='orbit'){
              if(G.freecam.active) freecamStop();
              if(T3.babylon&&T3.babylon.setStudioCamera) T3.babylon.setStudioCamera('orbit');
              toast('CÂMERA ÓRBITA · arraste para girar, roda para zoom','cyan');
            } else if(m==='play'){ playHere(); }
            else {
              if(T3.babylon&&T3.babylon.setStudioCamera) T3.babylon.setStudioCamera('game');
              if(!G.freecam.active&&G.editorActive) freecamStart();
              toast('VOO LIVRE · WASD mover, roda mudar velocidade','cyan');
            }
          });
          if(G.editorActive) renderExplorer();
        }).catch(e=>pushError('studio-v7: '+e.message));
        G.ping=new N.PingMeter(o=>netSend(o));
        G.ping.start();
      }).catch(e=>pushError('modulos: '+e.message));
    }catch(e){ pushError('modulos: '+e.message); }
    try{ els.adminKey.value=localStorage.getItem('rp-admin-key')||''; }catch(e){}
    fetch(apiBase()+'/maps',{cache:'no-store'}).then(r=>r.json()).then(j=>{ if(j.objects) setMapObjects(j.objects); }).catch(()=>{});
    fetch(apiBase()+'/weapons',{cache:'no-store'}).then(r=>r.json()).then(j=>{
      syncCustomWeapons(j.customWeapons||[]); G.weaponSkins=j.weaponSkins||{};
      applyWeaponSkinModel(G.wi);
    }).catch(()=>{});
    fetch(apiBase()+'/entity-skins',{cache:'no-store',headers:adminHeaders()}).then(r=>r.json()).then(j=>{
      G.entitySkins=j.skins||{};
      for(const [key,skin] of Object.entries(G.entitySkins)) G.skins[skin.skinId]={...(G.skins[skin.skinId]||{}),...skin,id:skin.skinId,imported:true};
    }).catch(()=>{});
    fetch(apiBase()+'/entities',{cache:'no-store'}).then(r=>r.json()).then(j=>{ G.customEntities=j.entities||{}; }).catch(()=>{});
    addFeed('sys','RatariaPVP v'+VERSION+' inicializada · render Babylon.js.');
    if(new URLSearchParams(location.search).has('smoke')){
      let n=0;
      const watch=setInterval(()=>{
        if(window.CINZA&&CINZA.boot().done){
          clearInterval(watch);
          setTimeout(()=>{
            let helpOpen=false, adminBefore=null, adminAfter=null;
            try{ adminBefore=CINZA.adminVisibility(); }catch(e){}
            try{ document.dispatchEvent(new KeyboardEvent('keydown',{code:'F1',key:'F1',bubbles:true})); }catch(e){}
            let helpTries=0;
            const afterHelp=()=>{
              try{ helpOpen=helpOpen||!!(document.getElementById('helpModal')&&document.getElementById('helpModal').open); }catch(e){}
              if(!helpOpen&&++helpTries<25){ setTimeout(afterHelp,100); return; }
              try{ hideHelpModal(); }catch(e){}
              try{ document.getElementById('startBtn').click(); }catch(e){}
              const finish=()=>{
                try{ adminAfter=CINZA.adminVisibility(); }catch(e){}
                let tactical=false;
                try{ document.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyX',key:'x',bubbles:true})); tactical=!!(G.nextTactical&&G.nextTactical>Date.now()); }catch(e){}
                const sk=CINZA.skinState?CINZA.skinState():null;
                const result={version:VERSION,boot:true,helpOpen,tactical,adminBefore,adminAfter,
                  weaponSkin:!!(sk&&sk.babylon&&sk.babylon.weaponSkin),previewMeshes:sk&&sk.preview?sk.preview.meshes:0,
                  errors:(CINZA.diag().errors||[]).length};
                document.body.setAttribute('data-smoke-results',JSON.stringify(result));
                fetch(apiBase()+'/smoke/results',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(result),keepalive:true}).catch(()=>{});
              };
              try{ Promise.resolve(CINZA.adminLogin('123')).then(()=>setTimeout(finish,500)).catch(finish); }catch(e){ setTimeout(finish,500); }
            };
            afterHelp();
          },700);
        }
        if(++n>300) clearInterval(watch);
      },100);
    }
    for(const z of G.zonesSeen) if(ZONES[z]) ZONES[z].seen=true;
    updateStartInfo(); applyAdminVisibility(false); restoreAdminSession();
    preloadAllSkins().catch(()=>{});
    fetch(apiBase()+'/stash?token='+encodeURIComponent(playerToken),{cache:'no-store',headers:adminHeaders()}).then(r=>r.json()).then(j=>{
      if(j.stash) G.net.stash=j.stash;
      refreshForge(); refreshFactions(); refreshRanking(); refreshChallenges(); refreshWeaponShop();
      if(T3.ready) initLobbyPreview();
      refreshSkinList();
    }).catch(()=>{ if(T3.ready) initLobbyPreview(); refreshSkinList(); });
    const q=new URLSearchParams(location.search);
    prefillFromInvite();
    if(q.get('room')||q.get('squad')){
      addFeed('sys','Convite carregado · sala '+(els.roomName.value||'geral')+(els.squadInput.value?' · esquadrão '+els.squadInput.value:'')+'. Clique em JOGAR.');
      toast('CONVITE CARREGADO · '+els.roomName.value.toUpperCase(),'cyan');
    }
    if(q.get('editor')==='1'){ validateAdminSession().then(ok=>{ if(ok) openEditor(); else openAdminLogin(); }); }
    const demo=q.get('demo');
    if(demo!==null){ startDemo(demo==='1'?'colosso':demo); }
    else {
      if(q.get('diag')==='1') openDiag();
      if(q.get('map')==='1') openMap();
    }
    fetchLobbyData();
    setInterval(()=>{ if(G.mode==='lobby') fetchLobbyData(); },2500);
    requestAnimationFrame(frame);
    if(window.__bootDone) window.__bootDone();
  };
  initThree().then(ok=>{
    if(ok){ if(T3.renderer) T3.renderer.setSize(G.W,G.H,false); resize(); finish(); }
    else showBootError('Falha ao inicializar o motor gráfico.');
  });
}
function startDemo(bossId='colosso'){
  beginRun(true);
  G.demo=true;
  const b=G.bosses.find(x=>x.id===bossId)||G.bosses[0];
  if(!b) return;
  const a=arenas.find(x=>x.def.id===b.id)||arenas[0];
  if(a.side==='e'){ player.x=b.ax+b.half-2; player.y=b.ay; }
  else if(a.side==='w'){ player.x=b.ax-b.half+2; player.y=b.ay; }
  else if(a.side==='s'){ player.x=b.ax; player.y=b.ay+b.half-2; }
  else { player.x=b.ax; player.y=b.ay-b.half+2; }
  player.dir=Math.atan2(b.y-player.y,b.x-player.x);
  player.hp=player.maxHp; player.armor=player.maxArmor;
  addFeed('sys','MODO DEMO — combate automatizado em '+b.name+'.');
  return diagSnapshot();
}
window.__RP_STATE=G;
window.CINZA={
  version:VERSION,build:BUILD,start:()=>beginRun(false),demo:startDemo,diag:diagSnapshot,
  teleport:(x,y)=>{ player.x=clamp(x,2,MW-2); player.y=clamp(y,2,MH-2); player.h=getSurfaceHeight(player.x,player.y,999); return diagSnapshot(); },
  boss:id=>{ const b=G.bosses.find(x=>x.id===id); return b?startDemo(id):null; },
  tick:seconds=>{ const n=clamp(Math.round(seconds*60),1,900); for(let i=0;i<n;i++){ updateWorld(1/60); syncEntities(); } renderWorld(); updateHud(); return diagSnapshot(); },
  give:o=>{ if(o.level){ player.level=clamp(o.level,1,999); syncStats(); player.hp=player.maxHp; } if(o.cores) save.cores+=o.cores; if(o.credits) save.credits+=o.credits; return diagSnapshot(); },
  quality:q=>{ if(['alto','medio','baixo'].includes(q)){ G.quality=q; if(T3.visual) T3.visual.setQuality(q); resize(); } return G.quality; },
  renderer:()=>'three',pitch:v=>{ player.pitch=clamp(v,-.85,.85); return player.pitch; },
  editor:openEditor,closeEditor,publish:editorPublish,importOBJ:parseModel,importLoader:importWithLoaders,models:()=>Object.keys(G.models),
  look:(dir,pitch)=>{ player.dir=dir; player.pitch=pitch; updateEditorAim(); return G.editor.target; },
  thumbTest:()=>{ const len=capturePreviewThumb().length; return {len,err:G.lastThumbError||null,w:T3.preview&&T3.preview.domElement.width,h:T3.preview&&T3.preview.domElement.height}; },
  editorState:()=>({grid:G.editor.grid,gridSize:G.editor.gridSize,selected:G.editor.selected&&G.editor.selected.id,
    history:G.editor.history.length,at:G.editor.historyAt,brush:G.editor.brush,target:G.editor.target,objects:getMapObjects().length}),
  place:editorPlace,remove:editorRemove,aim:()=>G.editor.target,setAim:t=>{G.editor.target=t;},objects:()=>getMapObjects(),
  pickups:()=>G.pickups.map(p=>({kind:p.kind,x:p.x,y:p.y,mapSpawn:!!p.mapSpawn})),
  entitySkins:()=>JSON.parse(JSON.stringify(G.entitySkins)),custom:()=>JSON.parse(JSON.stringify(G.customEntities)),
  skins:()=>Object.keys(G.skins).map(k=>({id:k,url:G.skins[k].url||null,glbUrl:G.skins[k].glbUrl||null,glb:!!G.skins[k].glb,thumb:!!G.skins[k].thumb})),
  vehicleState:()=>({current:G.vehicle,near:G.nearVehicle||null,list:[...G.vehicles.values()].map(v=>({id:v.id,x:v.x,y:v.y,hp:v.hp,driver:v.driver,speed:v.speed}))}),
  showHelp:showHelpModal,
  helpState:()=>({open:document.getElementById('helpModal').open,title:document.getElementById('helpTitle').textContent,
    tabs:[...document.querySelectorAll('#helpTabs button')].map(b=>b.dataset.helpTab),blocks:document.getElementById('helpBody').children.length,
    banners:document.querySelectorAll('.firstTimeBanner').length,tour:document.getElementById('tourDialog').open}),
  helpSearch:q=>{ const i=document.getElementById('helpSearch'); i.value=q; i.dispatchEvent(new Event('input',{bubbles:true})); return document.getElementById('helpBody').children.length; },
  bounds:()=>currentPreviewBounds(),mechanics:()=>JSON.parse(JSON.stringify(G.mechanics)),
  weaponSkins:()=>JSON.parse(JSON.stringify(G.weaponSkins)),ownedWeapons:()=>JSON.parse(JSON.stringify(G.net.ownedWeapons)),
  gun:()=>({ads:G.ads,crouch:G.crouch, bullets:G.bullets.length,decals:G.decals.length,
    weapon:WEAPONS[G.wi].id,fov:Math.round(effectiveFov()*180/Math.PI),recoil:+G.recoilPitch.toFixed(3),inspect:+G.inspect.toFixed(1)}),
  previewInfo:()=>({lobbyChildren:T3.lobbyGroup?T3.lobbyGroup.children.length:0,lobbyMixer:!!T3.lobbyMixer,editorChildren:T3.previewGroup?T3.previewGroup.children.length:0,editorMixer:!!T3.previewMixer,glbCache:glbCache.size}),
  remoteBosses:()=>G.net.buf.length?G.net.buf[G.net.buf.length-1].data.bosses||[]:[],
  net:()=>({connected:G.net.connected,id:G.net.id,url:G.net.url,room:G.net.room,state:G.net.state,round:G.net.round,timeLeft:G.net.timeLeft,remote:G.net.remote.size,buffer:G.net.buf.length,stats:G.net.stats||null,skinId:player.skinId,stash:G.net.stash,mods:G.net.mods,custom:Object.keys(G.customEntities).length}),
  connect:connectNet,fire:()=>tryFire(),chat:netChat,ping:netPing,pings:()=>JSON.parse(JSON.stringify(G.pings)),
  extract:()=>netSend({type:'extract'}),lootBag:id=>netSend({type:'loot',target:id}),run:()=>JSON.parse(JSON.stringify(G.net)),
  entities:()=>JSON.parse(JSON.stringify(G.entities)),
  snapshot:()=>({tick:round3(G.t),mode:G.mode,entities:JSON.parse(JSON.stringify(G.entities)),
    projectiles:G.projectiles.map(p=>({x:round3(p.x),y:round3(p.y),z:round3(p.h||0),vx:round3(p.vx),vy:round3(p.vy),vh:round3(p.vh||0),dmg:p.dmg})),
    pickups:G.pickups.map(p=>({kind:p.kind,x:round3(p.x),y:round3(p.y),z:round3(terrainHeight(p.x,p.y))}))}),
  threeDebug:()=>({ready:T3.ready,calls:T3.renderer?T3.renderer.info.render.calls:0,triangles:T3.renderer?T3.renderer.info.render.triangles:0,geometries:T3.renderer?T3.renderer.info.memory.geometries:0,renderer:'three'}),
  openDiag,closeDiag,openMap,closeMap,save:storeSave,
  reset:()=>{ localStorage.removeItem(SAVE_KEY); location.reload(); },
  mode:()=>G.mode,
  aim:()=>{ const r=getAimRay(); return {origin:r.origin.map(v=>+v.toFixed(3)),dir:r.dir.map(v=>+v.toFixed(3))}; },
  boot:()=>({done:!!(BOOT.screen&&BOOT.screen.dataset.done),pct:BOOT.pct&&BOOT.pct.textContent,tip:BOOT.tip&&BOOT.tip.textContent.slice(0,40)}),
  tracers:()=>G.bullets.slice(-3).map(b=>({from:[b.sx,b.sz,b.sy].map(v=>+v.toFixed(2)),to:[b.tx,b.ty,b.tz].map(v=>+v.toFixed(2)),surface:b.surface})),
  skeletons:()=>{ const all=[...(T3.skelOwners||[])]; return {total:all.length,visible:all.filter(e=>e.__skel&&e.__skel.group.visible).length,
    sample:all.slice(0,4).map(e=>({id:e.id||e.netId||'?',bones:e.__skel?Object.keys(e.__skel.bones).length:0,
      skinned:!!(e.__skel&&e.__skel.mesh&&e.__skel.mesh.isSkinnedMesh),visible:!!(e.__skel&&e.__skel.group.visible),
      chestX:e.__skel?+e.__skel.bones.Chest.rotation.x.toFixed(3):0}))}; },
  laserState:()=>({visible:!!(T3.laser&&T3.laser.beam.visible),on:!!(G.ads||hasMod('sight')||G.laser)}),
  audioState:()=>audio?audio.state:'none',
  setAds:v=>{ G.ads=!!v; return G.ads; },
  remoteState:()=>({count:G.net.remote.size,players:[...G.net.remote.values()].filter(e=>e.kind==='player').map(e=>({id:e.id,name:e.name,squad:e.squad||'',x:+e.x.toFixed(2),y:+e.y.toFixed(2),h:+e.h.toFixed(2),dir:+e.dir.toFixed(2),pitch:e.pitch,moving:e.moving,anim:e.animState,skelVisible:!!(e.__skel&&e.__skel.group.visible)})),items:[...G.net.remote.values()].slice(0,4).map(e=>({id:e.id,kind:e.kind}))}),
  labels:()=>(G.labels||[]).map(l=>({text:l.text,color:l.color})),
  modules:()=>Object.keys(G.modules||{}),
  visualState:()=>({toneMapping:T3.visual?T3.visual.renderer.toneMapping:null,exposure:T3.visual?T3.visual.renderer.toneMappingExposure:null,
    composer:!!(T3.visual&&T3.visual.composer),bloom:!!(T3.visual&&T3.visual.bloom),environment:!!(T3.scene&&T3.scene.environment),
    gizmo:!!T3.gizmo,bvh:!!(T3.gizmo&&T3.gizmo.bvh),quality:G.quality,
    active:T3.visual&&T3.visual.quality==='baixo'?'direct':(T3.visual&&T3.visual.composer?'composer':'direct')}),
  gizmoState:()=>T3.gizmo?{mode:T3.gizmo.mode,attached:!!(T3.gizmo.controls&&T3.gizmo.controls.object),dragging:!!G.gizmoDragging,snap:T3.gizmo.snap,bvh:!!T3.gizmo.bvh}:null,
  adminState:()=>({isAdmin:G.isAdmin,credits:(G.net.stash||{}).credits,cores:(G.net.stash||{}).cores,
    skins:(G.net.stash||{}).unlockedSkins||[],mods:(G.net.stash||{}).unlockedMods||[]}),
  skinAudit:()=>({loaded:!!G.skinAuditLoaded,count:Object.keys(G.skinAudit||{}).length,items:G.skinAudit||{}}),
  preloadSkins:preloadAllSkins,
  compare:()=>({current:player.skinId,selected:els.lobbySkin.value,views:!!T3.lobbyPreview}),
  freecam:()=>({...G.freecam}),
  grip:()=>({active:G.grip.active,mode:G.grip.mode,values:JSON.parse(JSON.stringify(G.grip.values)),
    attached:!!(T3.gizmo&&T3.gizmo.controls&&T3.gizmo.controls.object),rig:!!G.grip.rig,handWeapon:!!G.grip.handWeapon,
    hands:!!(T3.viewHands&&T3.viewHands.root.visible),handPos:G.grip.handWeapon?G.grip.handWeapon.position.toArray().map(n=>+n.toFixed(3)):null}),
  playHere, returnToStudio, focusSelected:freecamFocus,
  editorUI:()=>({active:G.editorActive,tool:G.editor.toolMode,selected:(G.editor.selected&&G.editor.selected.modelId)||null,
    explorer:els.explorerTree&&els.explorerTree.children.length,properties:els.propertiesBody&&els.propertiesBody.children.length,hitboxes:!!G.editor.showHitboxes}),
  assetReport:()=>G.assetReport||null,
  assetFramed:()=>G.assetFramed||null,
  cursor:()=>({locked:!!document.pointerLockElement,mode:G.mode,toggle:!!G.pointerToggle,paused:!document.getElementById('pause').classList.contains('hidden')}),
  studioUI:()=>{
    const bar=$('studioTopBar'), dock=$('editorDockPanel'), wk=$('studioWorkshop');
    return {barHeight:bar.getBoundingClientRect().height,barScrollW:bar.scrollWidth,barClientW:bar.clientWidth,
      wrapped:bar.scrollWidth>bar.clientWidth+1,dockWidth:Math.round(dock.getBoundingClientRect().width),
      workshop:!!(wk&&wk.classList.contains('open')),refs:!!$('wtab-gallery').children.length,
      gallery:!!$('skinGallery')&&$('skinGallery').children.length,stageCanvas:!!$('previewCanvas')};
  },
  openWorkshop,closeWorkshop,selectWorkshopTab,
  adminLogin:key=>tryAdminLogin(key||'123'),
  adminVisibility:()=>({isAdmin:!!G.isAdmin,session:document.body.classList.contains('admin-session'),
    editor:els.editorBtn&&els.editorBtn.style.display!=='none',test:els.testWeaponsLobby&&els.testWeaponsLobby.style.display!=='none',
    lock:els.adminLock&&els.adminLock.style.display!=='none',studio:!document.getElementById('editorScreen').classList.contains('hidden')}),
  applyWeaponSkin:wi=>applyWeaponSkinModel(wi||0),
  weaponBinding:()=>({wi:G.wi,id:WEAPONS[G.wi].id,binding:G.weaponSkins[WEAPONS[G.wi].id]||null}),
  skinState:()=>({babylon:T3.babylon&&T3.babylon.skinDump?T3.babylon.skinDump():null,
    preview:T3.babylon&&T3.babylon.previewMeshDump?T3.babylon.previewMeshDump(document.getElementById('lobbyPreview')):null,
    selected:els.lobbySkin.value,playerSkin:player.skinId}),
  mapObjects:()=>getMapObjects(),
  quickEdit:()=>Object.keys(G.modules.studio&&G.modules.studio.quickEdit||{}),
  applyMapPreset:id=>G.modules.studio.quickEdit.applyMapPreset(id),
  refreshGallery:()=>refreshSkinGallery(),
  galleryState:()=>{
    const cards=[...document.querySelectorAll('#skinGallery .skin-card')];
    return {count:cards.length,selected:cards.filter(c=>c.classList.contains('selected')).map(c=>c.dataset.skinId),
      badges:[...document.querySelectorAll('#skinGallery .skin-badges span')].map(s=>s.textContent).slice(0,20),
      thumbs:cards.filter(c=>c.querySelector('img')&&c.querySelector('img').src).length,
      bg:getComputedStyle(document.getElementById('skinGallery')).backgroundColor,
      cardBg:cards.length?getComputedStyle(cards[0]).backgroundColor:'',
      pending:document.querySelectorAll('#skinGallery .thumbPending').length};
  },
  previewFBX:async(name)=>{
    const f=name||'Tree.fbx';
    const src=await fetch(apiBase().replace(/\/api$/,'')+'/AnimPack/'+encodeURIComponent(f)).then(r=>r.arrayBuffer());
    const r=await fetch(apiBase()+'/animpack/preview-fbx',{method:'POST',headers:{'x-admin-key':adminKey(),
      'x-file-name':f,'Content-Type':'application/octet-stream'},body:src});
    if(!r.ok) throw new Error('HTTP '+r.status);
    const glb=await r.arrayBuffer();
    await frameAssetPreview(glb,f);
    return {bytes:glb.byteLength,cat:G.assetType};
  },
  stageUI:()=>({poseBar:!!document.getElementById('stagePoseBar')&&document.getElementById('stagePoseBar').style.display!=='none',
    previewBg:getComputedStyle(document.getElementById('previewCanvas')).backgroundColor,
    importBg:getComputedStyle(document.getElementById('assetPreviewCanvas')).backgroundColor,
    previewMeshes:T3.babylon&&T3.babylon.previewMeshDump?T3.babylon.previewMeshDump(document.getElementById('assetPreviewCanvas')):null,
    stageMeshes:(()=>{ const S=G.modules&&G.modules.studio; const b=S&&S.getStudioContext&&S.getStudioContext().babylon;
      return b&&b.previewMeshDump?b.previewMeshDump(document.getElementById('previewCanvas')):null; })()}),
  equipSkin:id=>{ player.skinId=id; if(G.net.connected) netJoin(true); return player.skinId; },
  rigBoneAngles:()=>{
    const r=T3.previewRig||T3.lastAutoRig||null; if(!r) return null;
    const out={}; for(const k of ['Spine','Chest','Thigh_L','Thigh_R','UpperArm_L','UpperArm_R','Hand_R']) {
      const b=r.bones[k]; out[k]=b?[+b.rotation.x.toFixed(3),+b.rotation.y.toFixed(3),+b.rotation.z.toFixed(3)]:null;
    } return out;
  },
  remoteFacing:()=>[...G.net.remote.values()].filter(e=>e.kind==='player').map(e=>{
    const inst=T3.glbInstances&&T3.glbInstances.get(e.id);
    const sk=e.__skel;
    return {id:e.id,dir:+e.dir.toFixed(3),
      glbRotY:inst?+inst.group.rotation.y.toFixed(3):null,
      skelRotY:sk?+sk.group.rotation.y.toFixed(3):null,
      expected:+(-e.dir-Math.PI/2).toFixed(3)};
  }),
  remoteGLBState:()=>[...(T3.glbInstances||new Map()).entries()].map(([id,i])=>({id,
    autoRig:!!(i.object&&i.object.userData&&i.object.userData.autoRig),
    bones:i.object&&i.object.userData&&i.object.userData.autoRig?Object.keys(i.object.userData.autoRig.bones).length:0})),
  materialSides:()=>{
    const out=new Set();
    const visit=root=>root&&root.traverse&&root.traverse(o=>{if(!o.isMesh||!o.material)return;
      for(const m of (Array.isArray(o.material)?o.material:[o.material])) if(m&&m.side!==undefined) out.add(m.side);});
    visit(T3.previewGroup); visit(T3.lobbyGroup);
    for(const i of (T3.glbInstances||new Map()).values()) visit(i.anim);
    return [...out];
  },
  rigPose:()=>{
    const r=T3.previewRig||T3.lastAutoRig||null; if(!r||!r.bones) return null;
    r.group.updateMatrixWorld(true);
    const h=r.bones.Hips, w=r.weapon;
    const wp=w&&w.getWorldPosition?w.getWorldPosition(new T3.THREE.Vector3()):null;
    return {hipsRot:h?[+h.rotation.x.toFixed(3),+h.rotation.y.toFixed(3),+h.rotation.z.toFixed(3)]:null,
      hipsPos:h?[+h.position.x.toFixed(3),+h.position.y.toFixed(3),+h.position.z.toFixed(3)]:null,
      weaponWorld:wp?[+wp.x.toFixed(2),+wp.y.toFixed(2),+wp.z.toFixed(2)]:null,
      weaponRotY:w?+w.rotation.y.toFixed(2):null};
  },
  helperState:()=>{
    const r=T3.previewRig||T3.lastAutoRig||null; if(!r||!r.helper) return null;
    r.group.updateMatrixWorld(true); r.helper.updateMatrixWorld(true);
    const m=r.meshes&&r.meshes[0]||null;
    const hp=r.helper.matrixWorld.elements, mp=m?m.matrixWorld.elements:null;
    return {helper:[+hp[12].toFixed(3),+hp[13].toFixed(3),+hp[14].toFixed(3)],
      mesh:mp?[+mp[12].toFixed(3),+mp[13].toFixed(3),+mp[14].toFixed(3)]:null,
      parent:r.helper.parent&&r.helper.parent.type,visible:r.helper.visible};
  },
  animPack:()=>{
    const V=T3.visualModule||null, r=T3.previewRig||T3.lastAutoRig||null;
    return {loaded:!!G.animPackLoaded,progress:G.animPackProgress||0,
      files:(V&&V.ANIM_PACK_FILES||[]).length,clips:V?[...V.ANIM_PACK_CLIPS.keys()]:[],
      sources:V&&V.ANIM_PACK_SOURCES?Object.fromEntries(V.ANIM_PACK_SOURCES):{},
      attached:!!(r&&r.animPack),actions:r&&r.animPack?[...r.animPack.actions.keys()]:[],
      current:r&&r.animPack&&r.animPack.current?r.animPack.current.getClip().name:null};
  },
  babylon:()=>T3.babylon?T3.babylon.debug():{ready:false,engine:'three-fallback'},
  callShowLobbySkin:id=>showLobbySkin(id),
  lobbyDebug:id=>{
    const skin=PLAYER_SKINS.find(s=>s.id===id)||G.skins[id];
    return {bab:!!T3.babylon,three:!!T3.THREE,hasFn:!!(T3.babylon&&T3.babylon.showPreview),
      skin:!!skin,url:skin&&(skin.glbUrl||skin.url),canvas:!!document.getElementById('lobbyPreview'),
      elsCanvas:!!els.lobbyPreview};
  },
  testPreview:async()=>{
    if(!T3.babylon||!T3.babylon.showPreview) return 'no api';
    const c=await T3.babylon.showPreview(document.getElementById('lobbyPreview'),'/fps/assets/skins/skin_hooded_rogue.glb','idle');
    return c?{ok:true,scene:c.scene.meshes.length}:{ok:false};
  },
  luaTest:async()=>{
    const L=await import('./src/lua/sandbox.js?v=7.4.1&b=mx28flnt');
    const i=L.initLua({getPlayer:id=>'P',giveReward:n=>n,toast:m=>addFeed('sys','[LUA] '+m),spawnAirdrop:()=>{},getTerrainHeight:sharedTerrain,spawnProjectile:()=>{},areaDamage:n=>n});
    if(!i.ok) return i;
    return L.runLua('rp.broadcast_toast("OI LUA")');
  },
  v7Modules:()=>Object.keys(G.modules.v7||{}),
  engineMode:()=>({babylon:!!T3.babylon,three:!!T3.THREE,preview:!!T3.preview,lobby:!!T3.lobbyPreview,stage:document.getElementById('lobbyPreview')&&document.getElementById('lobbyPreview').width}),
  captureThumb:()=>T3.babylon&&T3.babylon.capturePreviewThumb
    ? T3.babylon.capturePreviewThumb(els.lobbyPreview).then(s=>s?s.length:0).catch(()=>0) : Promise.resolve(0),
  thumbnails:()=>Object.keys(G.skinThumbs||{}).map(k=>({id:k,bytes:(G.skinThumbs[k]||'').length})),
  babylonMeshes:()=>T3.babylon&&T3.babylon.meshDump?T3.babylon.meshDump():[],
  inspector:()=>T3.babylon&&T3.babylon.toggleInspector(),
  assets:()=>({icons:Object.keys(ASSET_ICONS).length,applied:document.querySelectorAll('.asset-icon').length,
    samples:[...audioSamples.keys()],music:!!musicEl,musicPlaying:!!(musicEl&&!musicEl.paused),
    font:getComputedStyle(document.documentElement).getPropertyValue('--tactical').trim()}),
  playSample,startMusic,
  rigState:()=>{
    const r=T3.previewRig||T3.lastAutoRig||null;
    return {active:!!r,bones:r?Object.keys(r.bones).length:0,skinned:r?r.meshes.length:0,
      height:r?+r.height.toFixed(3):0,width:r?+r.width.toFixed(3):0,separation:r?r.separation:0,
      bonesVisible:!!(r&&r.helper&&r.helper.visible),anim:G.stageAnim||'idle',
      category:(G.calibSkin&&(PLAYER_SKINS.find(s=>s.id===G.calibSkin)||G.skins[G.calibSkin])||{}).skinCategory||null,
      rigMode:r?r.rigMode:null,realRig:!!(r&&r.isRealRig),tPose:r?!!r.tPose:null,
      shoulderNx:r&&r.maxShoulderNx?+r.maxShoulderNx.toFixed(2):null,hipNx:r&&r.maxHipNx?+r.maxHipNx.toFixed(2):null,
      separateArms:r?!!r.separateArms:null,realBones:r&&r.realBones||0,
      weaponY:r&&r.weapon?+r.weapon.position.y.toFixed(2):null,
      weaponZ:r&&r.weapon?+r.weapon.position.z.toFixed(2):null};
  },
  selectedRotation:()=>{ const o=G.editor.selected; return o?{rotX:o.rotX||0,yaw:o.yaw||0,rotZ:o.rotZ||0}:null; },
  gizmoRead:()=>T3.gizmo&&T3.gizmo.read?T3.gizmo.read():null,
  gripTestMove:(dx=0,dy=0,dz=0)=>{
    const c=T3.gizmo&&T3.gizmo.controls, o=c&&c.object; if(!o) return null;
    o.position.x+=dx; o.position.y+=dy; o.position.z+=dz;
    c.dispatchEvent({type:'objectChange'});
    return {pos:o.position.toArray().map(n=>+n.toFixed(3)),values:JSON.parse(JSON.stringify(G.grip.values))};
  },
  setCalibSkin:id=>{ G.calibSkin=id; return id; },
  applyWeaponBinding:()=>applyWeaponPreviewBinding(),
  safeZone:()=>({inZone:!!(SHARED&&SHARED.isInSafeZone&&SHARED.isInSafeZone(player.x,player.y)),zone:SHARED&&SHARED.SAFE_ZONE||null,badge:els.safeZoneBadge&&els.safeZoneBadge.textContent}),
  glbState:()=>[...G.net.remote.values()].filter(e=>e.skinId&&G.skins[e.skinId]&&(G.skins[e.skinId].glbUrl||G.skins[e.skinId].url||G.skins[e.skinId].glbBuffer)).map(e=>{
    const inst=T3.glbInstances&&T3.glbInstances.get(e.id);
    return {id:e.id,skin:e.skinId,skelVisible:!!(e.__skel&&e.__skel.group.visible),
      animY:inst?+inst.anim.position.y.toFixed(3):null,animScale:inst?+inst.anim.scale.y.toFixed(3):null,
      animAmp:inst?+(G.skins[e.skinId].animAmp===undefined?1:G.skins[e.skinId].animAmp):null};
  }),
};
const BOOT_TIPS=[
  'DICA: Atire nos 22% superiores do inimigo para Headshot (1,8× dano).',
  'DICA: Use a tecla C para agachar e reduzir a dispersão dos tiros.',
  'DICA: Extraia nas balizas antes de morrer para salvar seu loot no Cofre.',
  'DICA: Cofres levam 3 s para abrir — fique parado perto deles.',
  'DICA: [E] dirige veículos; WASD acelera, ESPAÇO freia e buzina.',
  'DICA: Mire com o botão direito (ADS) para aproximar e atirar com mais precisão.',
  'DICA: O mapa é compartilhado — o tiro para na lataria do carro antes de acertar quem está atrás.'
];
const BOOT={screen:$('boot-screen'),status:$('boot-status'),bar:$('boot-bar-fill'),pct:$('boot-pct'),tip:$('boot-tip'),offline:$('boot-offline-btn'),nowebgl:$('boot-nowebgl')};
const nextFrame=()=>new Promise(r=>requestAnimationFrame(r));
function unlockAudio(){
  audioInit();
  if(audio&&audio.state==='suspended') audio.resume().catch(()=>{});
  try{ const b=audio.createBuffer(1,1,audio.sampleRate), s=audio.createBufferSource(); s.buffer=b; s.connect(audio.destination); s.start(0); }catch(e){}
}
document.addEventListener('pointerdown',unlockAudio,{once:true,capture:true});
function showBootError(msg){
  if(BOOT.status) BOOT.status.textContent=msg;
  if(BOOT.tip) BOOT.tip.textContent='WebGL/Babylon.js é obrigatório — ative a aceleração de hardware do navegador.';
  if(BOOT.bar) BOOT.bar.style.width='100%';
  if(BOOT.pct) BOOT.pct.textContent='100%';
  if(BOOT.offline) BOOT.offline.classList.add('hidden');
  if(BOOT.nowebgl) BOOT.nowebgl.classList.remove('hidden');
  if(BOOT.screen) BOOT.screen.classList.remove('hidden');
}
function setBootProgress(pct,msg){
  if(BOOT.bar) BOOT.bar.style.width=pct+'%';
  if(BOOT.pct) BOOT.pct.textContent=pct+'%';
  if(BOOT.status&&msg) BOOT.status.textContent=msg;
}
function finishBoot(){
  if(!BOOT.screen||BOOT.screen.dataset.done) return;
  BOOT.screen.dataset.done='1';
  setBootProgress(100,'Incursão pronta');
  BOOT.screen.style.opacity='0';
  setTimeout(()=>{ BOOT.screen.style.display='none'; },260);
}
async function runBoot(){
  try{
    const c=document.createElement('canvas');
    if(!window.WebGLRenderingContext||(!c.getContext('webgl2')&&!c.getContext('webgl'))){
      showBootError('Ative a Aceleração de Hardware do navegador para rodar o RatariaPVP 3D.');
      return;
    }
  }catch(e){ showBootError('Ative a Aceleração de Hardware do navegador para rodar o RatariaPVP 3D.'); return; }
  if(BOOT.tip) BOOT.tip.textContent=BOOT_TIPS[Math.floor(Math.random()*BOOT_TIPS.length)];
  const offlineTimer=setTimeout(()=>{ if(BOOT.offline) BOOT.offline.classList.remove('hidden'); },5000);
  if(BOOT.offline) BOOT.offline.onclick=()=>{ clearTimeout(offlineTimer); finishBoot(); };
  setBootProgress(6,'Iniciando motor 3D...'); await nextFrame();
  setBootProgress(15,'Carregando terreno e física compartilhada...');
  try{ terrainHeight(72.5,79.5); if(SHARED) SHARED.invalidateCache(); }catch(e){}
  await nextFrame();
  setBootProgress(35,'Gerando texturas PBR 512×512 e relevo...'); await nextFrame();
  setBootProgress(60,'Compilando shaders Three.js e armas 3D...'); await nextFrame();
  setBootProgress(85,'Sincronizando catálogo e servidor...');
  const timeout=ms=>new Promise(r=>setTimeout(r,ms));
  const getJSON=url=>Promise.race([fetch(url,{cache:'no-store'}).then(r=>r.json()).catch(()=>null),timeout(3500)]);
  await Promise.allSettled([
    getJSON(apiBase()+'/weapons'), getJSON(apiBase()+'/skins'),
    getJSON(apiBase()+'/entity-skins'), getJSON(apiBase()+'/skin-mechanics')
  ]);
  try{ if(T3.ready&&T3.renderer&&T3.renderer.compile) T3.renderer.compile(T3.scene,T3.camera); }catch(e){}
  try{ prefillFromInvite(); }catch(e){}
  try{ connectNet(); }catch(e){}
  clearTimeout(offlineTimer);
  await nextFrame();
  window.__bootDone=finishBoot;
  init();
}
runBoot();
})();
