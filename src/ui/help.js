// v7.2.0 — Central de Ajuda Unificada + micro-tutoriais (HTML5 dialog/template).
// Todo o texto abaixo foi validado contra os listeners reais da v7.2.0.
let ctx = null, current = 'inicio', initialized = false;
const SEEN_KEY = 'rp-help-seen';
const alias = { lobby: 'inicio', mapa: 'studio', skins: 'oficina', armas: 'oficina', mecanicas: 'oficina' };

const TOPICS = {
  inicio: {
    label: '1. PRIMEIROS PASSOS', title: '1. PRIMEIROS PASSOS & ROB RUN',
    blocks: [
      { t: 'p', text: 'No Lobby, escolha a classe em ASSALTO / BATEDOR / DEMOLIDOR, o operador em MODELO DO OPERADOR e o nome da sala em SALA / ROOM. Clique num card em SKIN DO OPERADOR e use EQUIPAR SKIN — duplo clique no card também equipa.' },
      { t: 'p', text: 'No painel direito, defina CONTRATO DE INCURSÃO, FACÇÃO e CÓDIGO DE ESQUADRÃO. 🔗 CONVIDAR AMIGOS · COPIAR LINK DA SALA gera um link com ?room= e &squad=. O mesmo botão existe na pausa [ESC].' },
      { t: 'p', text: 'Clique em JOGAR · ENTRAR EM RATARIA. O mouse trava; [ALT] ou [ ` ] libera o cursor sem pausar. [F1] abre esta ajuda a qualquer momento.' },
      { t: 'h', text: 'SAFE ZONE, MOCHILA E EXTRAÇÃO' },
      { t: 'p', text: 'O Posto Avalon é a Safe Zone inicial: área segura para organizar equipamento, facção e esquadrão. Ao incursionar, o butim fica na mochila até você chegar a uma baliza de extração e interagir com [E].' },
      { t: 'p', text: 'A extração exige permanecer parado na baliza; quando concluída, mochila → cofre (créditos, núcleos, sucata e XP). Durante TEMPESTADE DE CINZAS a extração rende +25% XP; SINAL DE SOBRECARGA marca um hotspot com guarda de mobs na bússola. A Forja gasta núcleos do cofre em mods de arma.' },
      { t: 'warn', text: 'Se morrer antes da extração, um saco com seu butim cai no chão e outro jogador pode coletá-lo.' },
      { t: 'action', label: 'VER CONTROLES E COMBATE →', action: 'tab:controles' }
    ]
  },
  controles: {
    label: '2. CONTROLES', title: '2. CONTROLES & COMBATE (v7.2.0)',
    blocks: [
      { t: 'table', cols: ['Tecla', 'Ação'], rows: [
        ['[WASD]', 'Mover'], ['[SHIFT]', 'Correr'], ['[ESPAÇO]', 'Pular'], ['[C]', 'Agachar'],
        ['[MOUSE]', 'Mirar (com inclinação 3D)'], ['[CLIQUE ESQ]', 'Atirar'],
        ['[BOTÃO DIR]', 'ADS — mira com zoom suave'], ['[R]', 'Recarregar'], ['[Q]', 'Dash'],
        ['[1]–[4] / [RODA]', 'Trocar de arma'], ['[Y]', 'Inspecionar arma e mods'],
        ['[X]', 'Granada de Fragmentação (HUD 💥, 6 s recarga)'],
        ['[Shift+X]', 'Granada de Fumaça/Pulso (HUD 💨, 9 s recarga, cega e deixa mobs lentos)'],
        ['[E]', 'Interagir: cofre, veículo, baliza, obelisco (fora do Estúdio)'],
        ['[H]', 'Retorno ao posto (6 s; cancela ao mover ou levar dano)'],
        ['[G]', 'Ping tático em jogo · alterna grade no Estúdio'],
        ['[T]', 'Chat da sala ou esquadrão'], ['[ALT] ou [ ` ]', 'Cursor livre sem pausar'],
        ['[TAB]', 'Placar'], ['[M]', 'Mapa'], ['[F1]', 'Central de Ajuda'],
        ['[F3]', 'Diagnóstico'], ['[F4]', 'Espectador'],
        ['[F5]', 'Admin: Jogar Aqui / voltar ao Estúdio'], ['[F2]', 'No estande: ajustar viewmodel'],
        ['[ESC]', 'Pausa ou fechar janela'], ['[Ctrl+Shift+A]', 'Acesso Admin']
      ] },
      { t: 'warn', text: 'Não existe mais hotbar numérica de props no Estúdio: [1]–[4] sempre selecionam armas. No Estúdio, a criação de objetos acontece pelo Explorer, pela Oficina ou pelo botão + MAPA.' },
      { t: 'p', text: 'O HUD exibe ⚠ o evento dinâmico ativo e o contador de recarga do equipamento tático. Granadas têm arco parabólico no Babylon e o dano em área é validado no servidor (Safe Zone bloqueia).' },
      { t: 'action', label: 'ABRIR GUIA DO STUDIO →', action: 'tab:studio' }
    ]
  },
  studio: {
    label: '3. RATARIA STUDIO', title: '3. RATARIA STUDIO · MAPAS',
    blocks: [
      { t: 'p', text: 'Acesso: botão discreto 🔑 ADMIN no Lobby (ou [Ctrl+Shift+A]) → chave validada no servidor. Só depois disso aparecem 🛠️ RATARIA STUDIO e 🎨 OFICINA 3D. Sem sessão admin válida, o Estúdio fica oculto no Lobby, na Pausa e no HUD. A chave padrão é 123 e a troca é obrigatória no primeiro login.' },
      { t: 'h', text: 'CÂMERA E FERRAMENTAS' },
      { t: 'table', cols: ['Controle', 'Função'], rows: [
        ['Seletor 🎥 / 🌀 / ▶', 'Voo Livre / Órbita (arraste + roda) / Jogar Aqui [F5]'],
        ['[V]', 'Alterna gizmo e voo'], ['[W] [E] [R]', 'Mover / girar / escalar'],
        ['[F]', 'Selecionar objeto no mapa'], ['[I]', 'Conta-gotas'], ['[L]', 'Linha / muro'],
        ['[G]', 'Grade'], ['[H]', 'Ocultar/mostrar dock'], ['[Ctrl+D]', 'Duplicar'],
        ['[Ctrl+Z] / [Ctrl+Y]', 'Desfazer / refazer'], ['Setas / PageUp / PageDown', 'Ajustar posição e altura'],
        ['[+ / -]', 'Escala do ghost'], ['[P]', 'Publicar mapa'], ['[Alt+G]', 'Alinhar base ao solo fBm']
      ] },
      { t: 'p', text: 'Explorer: busca instantânea, filtro por categoria, pastas colapsáveis, Shift/Ctrl + clique para seleção múltipla e ações em lote (ocultar, travar, duplicar, solo, normal). Properties mostra somente os campos da categoria selecionada, com alças ⠿ para arrastar valores, resets 0,0,0 / escala 1.0 e ⬚ BOUNDS.' },
      { t: 'p', text: 'Atalhos ⚙️ na barra: 🌄 CEOSAIN carrega o preset natural (45 objetos com árvores/rochas e balizas) sem publicar; ⚙️ ARMAS abre o editor das armas já existentes; ⚙️ OPERADORES abre a galeria de personagens jogáveis. O card de cada arma/personagem também tem ⚙️ para editar direto.' },
      { t: 'p', text: 'Rascunho: o mapa é salvo automaticamente no localStorage (rp-map-draft) a cada 15 s. O indicador na barra mostra ● ALTERAÇÕES NÃO PUBLICADAS; ↺ RASCUNHO restaura o rascunho. 💾 PUBLICAR envia ao servidor e o botão passa a ✓ PUBLICADO / ✓ SALVO.' },
      { t: 'action', label: 'ABRIR OFICINA 3D →', action: 'tab:oficina' }
    ]
  },
  oficina: {
    label: '4. OFICINA 3D', title: '4. OFICINA 3D · SKINS & ARMAS',
    blocks: [
      { t: 'h', text: 'IMPORTAÇÃO EM 5 PASSOS' },
      { t: 'p', text: '1) No Estúdio, clique em 🎭 OFICINA e abra 2. IMPORTAR. Escolha a categoria (prédio/prop, personagem, arma, veículo ou item interativo) e selecione um arquivo .glb, .fbx, .gltf, .obj ou .stl.' },
      { t: 'p', text: '2) Clique em ANALISAR ARQUIVO. O validador assíncrono lê o cabeçalho GLB e conta malhas, ossos, animações e materiais antes de exibir o item — arquivos quebrados não aparecem no catálogo.' },
      { t: 'p', text: '3) Ao analisar um .fbx, o endpoint /api/animpack/preview-fbx converte uma prévia temporária com FBX2glTF e já mostra o modelo no palco escuro (#0f172a). SALVAR ATIVO envia para /api/animpack/upload e registra em AnimPack/.cache/*.glb, preservando ossos e animações. Use CORRIGIR ESCALA AUTOMATICAMENTE para assentar o pivô.' },
      { t: 'p', text: '4) Abra CALIBRAR: OFFSET Y, ESCALA, ANIMAÇÃO, rotações X/Y ±90°/180°, ARMA X/Y/Z, AUTO-RIG, modo de rig, clipes do AnimPack e SALVAR CALIBRAÇÃO NO SERVIDOR.' },
      { t: 'p', text: '5) Na galeria, APLICAR EM... define operador/arma/mob/chefe e preço. SALVAR ATIVO NO SERVIDOR registra a skin e libera ▶ TESTAR NO JOGO AGORA, que entra no estande com a primeira arma customizada.' },
      { t: 'h', text: 'PBR E BINDING' },
      { t: 'p', text: 'A aba 1. GALERIA mostra cards escuros com miniatura WebP real e badges: categoria, 🦴 RIGGED / 🎬 ANIMADA(N) / 🗿 ESTÁTICA, 🎨 PBR e contagem de triângulos. O primeiro ativo válido com GLB é carregado automaticamente no palco; clicar em um card troca o modelo e inicia Idle/Run quando há animação. No Lobby, o palco 3D tem COR PRIMÁRIA, COR SECUNDÁRIA, METÁLICO e RUGOSIDADE salvos no perfil.' },
      { t: 'warn', text: 'Categorias nunca misturam campos: construção mostra só colisão/tiro/rampa/superfície; arma mostra dano/RPM/pente/ADS/mão; personagem mostra papel/HP/velocidade/dano/AnimPack. A barra de poses PARADO/CORRENDO/ATIRANDO/AGACHADO/MOSTRAR OSSOS aparece somente para PERSONAGEM / MOB.' },
      { t: 'action', label: 'ABRIR SCRIPTING LUA →', action: 'tab:lua' }
    ]
  },
  lua: {
    label: '5. LUA & ADMIN', title: '5. SCRIPTING LUA (`rp.*`) & ADMIN',
    blocks: [
      { t: 'p', text: 'No Estúdio, clique em 📜 LUA. O painel lista scripts/lua/*.lua (gamemode_robrun, events_airdrop, weapons_modifiers, tactical_abilities, world_events). Selecione um script, edite e use EXECUTAR [Ctrl+Enter]. O console mantém histórico de 30 execuções e sugere a API rp.* enquanto você digita.' },
      { t: 'h', text: 'API SEGURA' },
      { t: 'table', cols: ['Função', 'Uso'], rows: [
        ['rp.get_player(id)', 'dados do jogador'],
        ['rp.give_reward(xp)', 'concede XP e devolve o valor'],
        ['rp.broadcast_toast(msg)', 'mensagem no feed de todos'],
        ['rp.spawn_airdrop(x, y)', 'spawn de airdrop no mundo'],
        ['rp.get_terrain_height(x, y)', 'altura fBm do terreno'],
        ['rp.spawn_projectile(kind,x,y,z,tx,ty)', 'lança frag/smoke com arco validado'],
        ['rp.area_damage(x,y,z,radius,damage)', 'dano em área validado no servidor']
      ] },
      { t: 'code', text: 'function on_extract(player_id, contract)\n  rp.broadcast_toast("EXTRAÇÃO: " .. contract)\n  rp.give_reward(100)\nend\n\nfunction on_hotspot(x, y)\n  local h = rp.get_terrain_height(x, y)\n  rp.spawn_projectile("frag", x, y, h, x + 5, y)\n  rp.area_damage(x, y, h, 6, 64)\nend' },
      { t: 'p', text: 'A VM Fengari roda isolada: os, io, require, package, debug, loadfile, dofile e collectgarbage estão bloqueados, e um hook de instruções aborta loops infinitos. RECARREGAR (admin) recarrega os scripts ao vivo via POST /api/admin/lua/reload, sem reiniciar o servidor.' },
      { t: 'p', text: 'Administração: [Ctrl+Shift+A] no jogo ou /admin.html no navegador. A chave padrão é 123 e o painel força a troca no primeiro login; salas, bans e backup também ficam em /admin.html.' },
      { t: 'action', label: 'ABRIR CONSOLE LUA AGORA', action: 'lua' },
      { t: 'action', label: 'INICIAR TOUR RÁPIDO (3 PASSOS)', action: 'tour' }
    ]
  }
};

function template(id) { return document.getElementById(id); }
function cloneFrom(id, selector) {
  const tpl = template(id);
  const node = tpl && tpl.content ? tpl.content.firstElementChild.cloneNode(true) : document.createElement(selector);
  return node;
}
function nodeFor(block) {
  if (block.t === 'h') { const n = cloneFrom('tplHelpH', 'h3'); n.textContent = block.text; return n; }
  if (block.t === 'p') { const n = cloneFrom('tplHelpP', 'p'); n.textContent = block.text; return n; }
  if (block.t === 'warn') { const n = cloneFrom('tplHelpWarn', 'p'); n.textContent = block.text; return n; }
  if (block.t === 'code') { const n = cloneFrom('tplHelpCode', 'pre'); n.textContent = block.text; return n; }
  if (block.t === 'action') {
    const n = cloneFrom('tplHelpAction', 'button'); n.textContent = block.label;
    n.addEventListener('click', () => runAction(block.action)); return n;
  }
  if (block.t === 'table') {
    const table = cloneFrom('tplHelpTable', 'table');
    const head = table.querySelector('tr');
    for (const c of block.cols) { const th = cloneFrom('tplHelpTh', 'th'); th.textContent = c; head.append(th); }
    const body = table.querySelector('tbody');
    for (const row of block.rows) {
      const tr = document.createElement('tr');
      for (const cell of row) { const td = cloneFrom('tplHelpTd', 'td'); td.textContent = cell; tr.append(td); }
      body.append(tr);
    }
    return table;
  }
  const n = document.createElement('p'); n.textContent = block.text || ''; return n;
}
function runAction(action) {
  if (!ctx) return;
  if (action.startsWith('tab:')) select(action.slice(4));
  else if (action === 'lua') { close(); if (ctx.openLuaConsole) ctx.openLuaConsole(); }
  else if (action === 'tour') { close(); startTour(); }
}
function select(topic) {
  current = alias[topic] || (TOPICS[topic] ? topic : 'inicio');
  const title = document.getElementById('helpTitle');
  if (title) title.textContent = TOPICS[current].title + ' · [F1]';
  for (const b of document.querySelectorAll('#helpTabs button'))
    b.classList.toggle('active', b.dataset.helpTab === current);
  render(TOPICS[current].blocks);
}
function render(blocks) {
  const body = document.getElementById('helpBody'); if (!body) return;
  body.replaceChildren();
  for (const b of blocks) body.append(nodeFor(b));
}
function search(q) {
  const query = q.trim().toLowerCase();
  if (!query) { select(current); return; }
  const body = document.getElementById('helpBody'); body.replaceChildren();
  const hits = [];
  for (const [id, topic] of Object.entries(TOPICS)) {
    const matched = topic.blocks.filter(b => JSON.stringify(b).toLowerCase().includes(query));
    if (matched.length) hits.push({ id, topic, matched });
  }
  if (!hits.length) {
    const n = cloneFrom('tplHelpP', 'p'); n.textContent = 'Nenhum resultado para “' + q + '”. Tente Alt+G, Lua, extração, ADS ou publicar.';
    body.append(n); return;
  }
  for (const h of hits) {
    const title = cloneFrom('tplHelpH', 'h3'); title.textContent = TOPICS[h.id].title; body.append(title);
    for (const b of h.matched) body.append(nodeFor(b));
  }
}

export function open(topic) {
  const dlg = document.getElementById('helpModal'); if (!dlg) return false;
  if (!initialized) init(ctx);
  dlg.classList.remove('hidden');
  if (!dlg.open && dlg.showModal) dlg.showModal(); else if (!dlg.open) dlg.setAttribute('open', '');
  const searchEl = document.getElementById('helpSearch');
  if (searchEl) { searchEl.value = ''; }
  select(topic || 'inicio');
  return true;
}
export function close() {
  const dlg = document.getElementById('helpModal'); if (!dlg) return;
  if (dlg.open && dlg.close) dlg.close(); else dlg.removeAttribute('open');
  dlg.classList.add('hidden');
}
export function openTopic(topic) { return open(topic); }

/* ---------- Micro-tutoriais ---------- */
const TOURS = {
  lobby: [
    { title: '1. Escolha e equipe', text: 'Clique num card em SKIN DO OPERADOR e use EQUIPAR SKIN. Duplo clique no card também equipa.', target: 'skinCatalog' },
    { title: '2. Palco 3D e PBR', text: 'Gire/zoom no palco e ajuste COR PRIMÁRIA, METÁLICO e RUGOSIDADE. As cores ficam salvas no perfil.', target: 'lobbyPreview' },
    { title: '3. Sala e convite', text: 'Defina SALA / ROOM e CÓDIGO DE ESQUADRÃO, depois use 🔗 CONVIDAR AMIGOS · COPIAR LINK DA SALA.', target: 'inviteBtn' }
  ],
  studio: [
    { title: '1. Explorer', text: 'Busque, filtre e selecione objetos. Shift/Ctrl + clique seleciona vários para ações em lote.', target: 'explorerTree' },
    { title: '2. Properties e solo', text: 'Arraste as alças ⠿ para ajustar valores. [Alt+G] alinha a base ao terreno fBm.', target: 'propertiesBody' },
    { title: '3. Rascunho e publicação', text: 'O rascunho salva sozinho a cada 15 s. 💾 PUBLICAR envia ao servidor; ↺ RASCUNHO recupera alterações.', target: 'editorPublishTop' }
  ]
};
let tourSteps = [], tourAt = 0, highlighted = null;
function highlight(id) {
  if (highlighted) highlighted.classList.remove('tourHighlight');
  highlighted = null;
  const el = id && document.getElementById(id);
  if (el && el.offsetParent !== null) { el.classList.add('tourHighlight'); el.scrollIntoView({ block: 'nearest', inline: 'nearest' }); highlighted = el; }
}
function showTourStep() {
  const s = tourSteps[tourAt]; if (!s) return;
  const title = document.getElementById('tourTitle'), text = document.getElementById('tourText'), step = document.getElementById('tourStep');
  if (title) title.textContent = s.title;
  if (text) text.textContent = s.text;
  if (step) step.textContent = 'PASSO ' + (tourAt + 1) + ' DE ' + tourSteps.length;
  highlight(s.target);
}
export function startTour(which) {
  const dlg = document.getElementById('tourDialog'); if (!dlg) return false;
  tourSteps = TOURS[which] || (document.body.classList.contains('studio-mode') ? TOURS.studio : TOURS.lobby);
  tourAt = 0;
  if (!dlg.open && dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
  showTourStep();
  return true;
}
function endTour() {
  const dlg = document.getElementById('tourDialog');
  if (dlg && dlg.open && dlg.close) dlg.close(); else if (dlg) dlg.removeAttribute('open');
  if (highlighted) highlighted.classList.remove('tourHighlight');
  highlighted = null;
  try { localStorage.setItem(SEEN_KEY, '1'); } catch (e) {}
  for (const id of ['bannerLobby', 'bannerStudio']) { const b = document.getElementById(id); if (b) b.remove(); }
}
function banner(id, which) {
  if (document.getElementById(id)) return;
  const seen = (() => { try { return localStorage.getItem(SEEN_KEY) === '1'; } catch (e) { return false; } })();
  if (seen) return;
  const host = which === 'studio'
    ? (document.getElementById('editorDockPanel') || document.getElementById('editorScreen'))
    : document.getElementById('classPanel');
  if (!host) return;
  const el = document.createElement('div'); el.id = id; el.className = 'firstTimeBanner';
  const msg = document.createElement('span'); msg.textContent = '👋 PRIMEIRA VEZ AQUI? ';
  const b = document.createElement('b'); b.textContent = '3 passos rápidos'; msg.append(b);
  const go = document.createElement('button'); go.type = 'button'; go.textContent = 'INICIAR TOUR';
  go.addEventListener('click', () => startTour(which));
  const no = document.createElement('button'); no.type = 'button'; no.textContent = 'Não mostrar novamente';
  no.addEventListener('click', () => { try { localStorage.setItem(SEEN_KEY, '1'); } catch (e) {} el.remove(); });
  el.append(msg, go, no); host.insertBefore(el, host.firstChild);
}

export function init(context) {
  ctx = context || {};
  if (initialized) return;
  initialized = true;
  const tabs = document.getElementById('helpTabs');
  if (tabs) tabs.addEventListener('click', e => {
    const b = e.target.closest('[data-help-tab]'); if (b) { const q = document.getElementById('helpSearch'); if (q) q.value = ''; select(b.dataset.helpTab); }
  });
  const searchEl = document.getElementById('helpSearch');
  if (searchEl) searchEl.addEventListener('input', () => search(searchEl.value));
  const next = document.getElementById('tourNext');
  if (next) next.addEventListener('click', () => {
    tourAt++;
    if (tourAt >= tourSteps.length) { endTour(); return; }
    showTourStep();
  });
  const shut = document.getElementById('tourClose');
  if (shut) shut.addEventListener('click', endTour);
  banner('bannerLobby', 'lobby');
  banner('bannerStudio', 'studio');
}
