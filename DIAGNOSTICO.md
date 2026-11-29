# DIAGNÓSTICO — RATARIA PVP

**Projeto:** RatariaPVP — MMOFPS 3D de mundo aberto com chefes e multiplayer autoritativo  
**Versão:** 7.4.1 · **Build:** 29/11/2026 · **Status:** Babylon.js 9.38.0 motor principal (CDN oficial fixado) — skins de arma/operador/entidade funcionais em todos os modos  
**Atualizado em:** 29/11/2026 — após auditoria de skins, correção do viewmodel Babylon, preview nativo, precificação unificada e estabilização do motor Babylon 9.38.0  
**Arquivos:** `index.html`, `admin.html`, `script.js`, `shared.js`, `server.js`, `server/*` (inclui `spatial.js`), `src/*`, `scripts/lua/*` (5 scripts), `tools/*` (inclui `asset-pipeline.js`, `lua-vm.js`, `smoke-test.js`), `assets/inbox/`, `vendor/*`, `assets/*`, `config/*`, `maps/*`; gerados: `data.db`, `version.json`, `AnimPack/.cache/*.glb`

---

## 1. Objetivo e relação com o projeto base

O projeto original desta pasta é uma página de 1,3 MB que documenta, em forma de conversa, o **piloto de RPG isométrico em Canvas 2D** (cavaleiro estilo Hades, animação por esqueleto invisível com IK de 2 ossos, arte HQ pintada por código, sem engine e sem imagens externas). Essa página foi preservada como **`piloto-rpg.html`** — nada da conversa original foi apagado.

A nova `index.html` reaproveita a filosofia do projeto base:

- tudo desenhado por código, sem WebGL, sem engine e sem assets de imagem;
- estética HQ de quadrinhos (contorno de tinta preto, cores chapadas, tipografia `Bangers` + `JetBrains Mono`);
- texturas e sprites pintados uma vez em canvas fora da tela e reaproveitados a cada quadro;
- foco em protótipo jogável, com documentação e diagnóstico sempre atualizados.

A mudança de gênero (RPG isométrico → MMOFPS) trocou a projeção 3/4 por **visão em primeira pessoa**. Na v0.2.0 o raycasting virou **WebGL 3D sem engine**; na v0.3.0 os billboards viraram **modelos low-poly articulados**; na v0.4.0 surgiu o **terreno contínuo**, pulo, dados data-driven, lobby e estado serializável; na v0.5.0 esse estado foi conectado a um **servidor autoritativo Node.js/ws**; na v0.6.0 o servidor passou a gerenciar **salas, rodadas e IA**; na v0.7.0 vieram **SQLite, ranking, server browser e áudio posicional**; na v0.8.0 foi adicionado um **editor de mapas in-game** com importador OBJ e modelos urbanos low-poly, e na v0.9.0 a colisão passou a respeitar o yaw dos objetos, o mapa ganhou **pickups com respawn**, as classes passaram a ter **armas/cadências próprias** e a publicação pode ser protegida por **chave ADMIN**. O raycasting Canvas 2D segue como fallback.

---

## 2. Como executar

- **XAMPP:** copie a pasta para `htdocs` e abra `http://localhost/MMOFPS/`.
- **Servidor estático qualquer:** `python -m http.server 8000` dentro da pasta e abra `http://localhost:8000/`.
- **Parâmetros de teste:** `?demo=colosso` inicia combate automático contra um chefe; `?demo=1` usa o Colosso; `?diag=1` abre o diagnóstico; `?map=1` abre o mapa; aceita também `?demo=nox|igneo|glacial|tita`.
- **Editor:** botão no lobby ou `?editor=1` abre o modo construtor com câmera livre. Modelos e mapas são salvos pelo servidor em `assets/models/` e `maps/default.json`.
- **Renderizador:** padrão 3D WebGL; `?render=canvas` força o modo 2D. O botão `RENDER: 3D/2D` na pausa alterna entre os dois (recarrega a página para trocar o contexto do canvas).
- **Servidor multiplayer:** instale com `npm install` e inicie com `npm start` (porta 3001, configurável por `PORT`; `ROUND_TIME`, `WAIT_TIME` e `END_TIME` ajustam o ciclo). Defina `ADMIN_KEY` no ambiente para exigir `x-admin-key` nos POSTs de mapas/modelos. O cliente conecta ao iniciar; `?ws=wss://host/caminho` força outra URL e `?room=arena1` define a sala. Sem servidor, o jogo continua em PVE local.
- **API HTTP leve:** `GET /health`, `GET /api/rooms` (salas, lotação, estado e tempo) e `GET /api/ranking?limit=10` (top jogadores). O lobby consulta esses endpoints a cada 2,5 s; em produção use os caminhos relativos `/fps/api/...`.
- **Identidade:** um `playerToken` UUID é gerado no `localStorage` (`fc-token`) e enviado no `join`; nenhum e-mail ou senha é necessário.
- **Processo em produção:** `pm2 start ecosystem.config.js && pm2 save` (inclui `--watch`, restart automático e limite de 256 MB) ou instale `ratariapvp.service` via systemd (`systemctl enable --now ratariapvp`).
- **Deploy em `rataria.world/fps`:** todos os caminhos internos são relativos (`./script.js`, `./shared.js`, `./piloto-rpg.html`, `./DIAGNOSTICO.md`). Use o arquivo `deploy-nginx.conf` incluído:

```nginx
location /fps {
    alias /var/www/rataria.world/fps;
    index index.html;
    try_files $uri $uri/ /fps/index.html;
}

location = /fps/ {
    return 301 /fps;
}

location /fps/ws {
    proxy_pass http://127.0.0.1:3001;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection "Upgrade";
    proxy_set_header Host $host;
}

location /fps/api/ {
    proxy_pass http://127.0.0.1:3001/api/;
    proxy_set_header Host $host;
    add_header Cache-Control "no-store";
}
```

Requisitos: navegador Chromium/Chrome/Edge moderno, teclado e mouse. O clique em “Entrar na fronteira” trava o ponteiro; `ESC` libera e pausa. Se o travamento falhar, o jogo continua jogável com clique-e-arraste para mirar.

---

## 3. Controles

| Ação | Tecla |
|---|---|
| Mover / correr | `WASD` / `Shift` |
| Mirar / atirar | Mouse X/Y (pointer lock, com inclinação vertical) / botão esquerdo |
| Pulo / Dash | `Espaço` / `Q` |
| Recarregar | `R` |
| Trocar de arma | `1`, `2`, `3` ou roda do mouse |
| Sintonizar obelisco | `E` perto do obelisco |
| Retorno ao posto (6 s, cancela ao mover ou levar dano) | `H` |
| Mapa / waypoint | `M` / clique no mapa |
| Placar | manter `Tab` |
| Diagnóstico em tempo real | `F3` |
| Pausa | `Esc` |

No **lobby** (estado `lobby`, antes do `requestPointerLock`) é possível definir nome do operador e modelo (Soldado CINZA, Batedor NÔMADES ou Demolidor FERRO). O botão **JOGAR** aplica a classe, inicia o loop e captura o mouse.

---

## 4. Arquitetura e sistemas implementados

### 4.1 Renderização (`script.js`)
**Renderizador principal — WebGL 3D (sem engine):**
- Matrizes de projeção e view próprias; câmera com **yaw e pitch** e matriz MVP enviada por uniform.
- Paredes são **caixas 3D** geradas uma única vez em VBO estático (faces laterais onde há espaço vazio + face superior), com atlas de 6 texturas procedurais de 64×64.
- Piso é uma malha texturizada com o mapa de biomas; iluminação direcional simples (dot do normal com luz) e névoa por distância no shader.
- Céu em shader de tela cheia: gradiente por setor, sol, brilho e silhueta de montanhas, com direção derivada da câmera.
- Sprites (mobs, chefes, bots, props, pickups, projéteis) são quads em billboard empacotados num atlas 2048×1024, ordenados por distância e ocluídos pelo depth buffer.
- Rastros de tiro em linhas GL, partículas em `gl.POINTS` com `gl_PointCoord`, mistura alfa e depth mask desligada para transparências.
- **Terreno contínuo:** `terrainHeight(x,z)` combina seno/cosseno de múltiplas frequências (dunas suaves) com uma elevação nas bordas do mapa (montanhas). A malha do piso é uma grade 2×2 com vértices nessa altura e normais por diferença finitas, destacando o relevo na luz direcional. As paredes assentam na altura do terreno de cada tile.
- **Personagens low-poly:** tronco, cabeça, braços, pernas, armas, chifres/coroas e núcleos são caixas e prismas rígidos com paleta por tipo. Cada parte tem uma junta com matriz local (posição + rotação); a matriz mundial é `juntaPai × juntaLocal`. Animação senoidal por papel (`armR`, `armL`, `legR`, `legL`, `torso`, `cabeça`, `core`) produz caminhada, balanço e pose de ataque (`atkAnim`) sem skinning nem matrizes de ossos.
- Todas as personagens visíveis são emitidas em **um único VBO dinâmico** (até 80 entidades) e desenhadas em **uma draw call**, com vértices já transformados na CPU (`aPos`, `aNorm`, `aColor`). O uso de memória é constante: o buffer de 420.000 floats é realocado uma vez e reaproveitado.
- Arma, mira, hitmarker e flash de boca são desenhados numa camada 2D (`#fx`) sobre o canvas 3D, padrão comum em FPS.

**Modo alternativo — Canvas 2D:**
- Raycasting DDA com **z-buffer por coluna** (`passo = 2 px`), 8 variantes de sombreamento por material, céu e piso procedurais e billboards com oclusão por coluna.
- O pitch da câmera desloca o horizonte nesse modo, mantendo compatibilidade com o protótipo original.

**Comum a ambos:**
- Resolução interna adaptativa por qualidade: Alto (~0,9× até 1600 px), Médio (~0,68× até 1280 px), Baixo (~0,48× até 960 px).
- Shake de câmera, vinheta de dano, números de dano flutuantes e HUD idênticos nos dois modos.

### 4.2 Mundo aberto
- Mapa procedural **144×144 tiles**, gerado com RNG determinístico (seed `0xC1A2A37`).
- 6 setores: Posto Avalon (seguro), Dunas de Ferro, Ruínas de Nox, Caldeira Ígnea, Cripta Glacial e Coração do Titã.
- Arenas muradas com portão para cada chefe, estradas cinzeladas até o posto e verificações de caminhabilidade.
- ~460 props decorativos e 5 obeliscos sintonizáveis (com XP e registro persistente).
- Descoberta de setores concede XP e aparece no mapa; waypoint clicável aparece no minimapa e na bússola.

### 4.3 Combate e progressão
- 3 armas: **Vanguarda AR-7** (rifle 480 rpm), **Corta-Cinzas 12** (espingarda 9 pellets) e **Vesper-9** (SMG 820 rpm). Cada uma com dano, cadência, dispersal, alcance, queda de dano, carregador e reserva próprios.
- Hitscan com raycast de parede, busca do alvo mais próximo, 15% de chance de crítico (×2), queda de dano a distância e rastro visual.
- No modo 3D o tiro usa o **pitch da câmera**: a altura do raio em cada distância é comparada com a altura do modelo, então é possível errar por mirar alto/baixo; no modo 2D a verificação é apenas horizontal.
- Vida, armadura (absorção de 55%), regeneração lenta fora de combate, dash com recarga, níveis, XP, créditos e núcleos de domínio (+3% de dano cada).
- Morte: renascimento no posto após 4 s com perda de 10% dos créditos e reset dos chefes engajados.
- Progresso salvo em `localStorage` (`ratariapvp-v1`): nível, XP, abates, mortes, créditos, núcleos, chefes derrotados, setores, obeliscos, tempo, classe, qualidade e som.

### 4.4 Inimigos e chefes

| Chefe | Setor | Padrão de ataque | Recompensa |
|---|---|---|---|
| Colosso de Ferro | Dunas de Ferro | Slam corpo a corpo + salvas de projéteis | 600 XP, 320 créditos, 1 núcleo |
| Rainha Nox | Ruínas de Nox | Projéteis em leque, invocação e controle de distância | 760 XP, 410 créditos, 2 núcleos |
| Devorador Ígneo | Caldeira Ígnea | Carga telegrafada, anel de fogo, slam | 900 XP, 480 créditos, 2 núcleos |
| Tirana Glacial | Cripta Glacial | Leque triplo, invocação, reposicionamento | 1050 XP, 560 créditos, 3 núcleos |
| Titã Cinzento | Coração do Titã | Chefe de mundo: slam, anéis, salvas e invocações | 3200 XP, 1600 créditos, 5 núcleos |

Cada chefe tem 3 fases (100–66%, 66–33%, 33–0%), barra dedicada, telegrafia, reset ao sair da arena, loot no chão e respawn (120–180 s).

Inimigos comuns: Saqueador, Espectro, Escória, Golem Glacial e Arauto Cinzento — com IA de patrulha, aggro por linha de visão, ataques corpo a corpo ou à distância, leash e respawn em âncora.

### 4.5 Camada MMO (simulada)
- 6 operadores com nomes, guildas, níveis e cores próprios que percorrem o mundo, trocam mensagens no chat e abatem inimigos.
- Chat com canais `[SIS]`, `[MUN]`, `[GUE]` e `[LOOT]`, placar com `Tab`, contagem de domínios e lista de recompensas no HUD.
- **Importante:** é uma simulação local para dar sensação de mundo persistente; não há servidor, autenticação ou sincronização entre jogadores.

### 4.6 Áudio e interface
- WebAudio com síntese procedural: tiros, acerto, crítico, dano, pickup, recarga, subida de nível, rugido de chefe e morte. Sem arquivos de áudio.
- HUD completo: vida, armadura, dash, XP, munição, slots, bossbar, minimapa giratório, bússola, feed, recompensas, prompt de interação e avisos.
- Menus: seleção de classe (Assalto, Batedor, Demolidor), pausa com qualidade/som/reset, morte, mapa, placar e diagnóstico.

---

### 4.7 Dados, lobby e preparação de rede
- `MODELS` é um registro puro de receitas visuais (`shape`, cores, `weapon`, `horns`, `crown`, `pauldrons`, `core`); `humanoidRig()` e `wraithRig()` apenas materializam essas receitas em peças com `role`.
- `MOB_TYPES` concentra atributos de combate (HP, velocidade, dano, alcance, XP, raio, escala) e o campo `modelId` que aponta para `MODELS`. Chefes usam `BOSS_DEFS[].modelId`. Criar um inimigo novo é adicionar uma entrada em `MOB_TYPES` e, se necessário, uma receita em `MODELS` — sem tocar no renderizador.
- `updateWorld(dt)` (estado) e `renderWorld()` (desenho) são funções separadas; `syncEntities()` roda entre elas e publica `G.entities`, um dicionário indexado por id.
- Cada entidade é serializável como `{id, kind, x, y, z, yaw, pitch, animState, hp, vy, modelId}` — `z` é a altura (internamente `h`). `CINZA.snapshot()` devolve esse registro mais projéteis e pickups, pronto para ser enviado por WebSockets.
- Estados de animação exportados: `idle`, `walk`, `attack`, `reload`.

### 4.8 Multiplayer autoritativo (v0.5.0)
- **`shared.js`** é um módulo UMD usado tanto pelo navegador quanto por Node: contém a exata mesma `terrainHeight(x,z)` e `getSurfaceHeight(x,z,currentH)`, além das plataformas.
- **`server.js`** roda em Node com `ws` na porta 3001 e mantém autoridade sobre posição, altura e HP dos jogadores e 8 mobs de área. A cada 50 ms (20 Hz) transmite um snapshot com `players` e `mobs`.
- **Validação:** mensagens `input` são limitadas a 6,6 unidades/s (com tolerância), altura mínima é o resultado de `getSurfaceHeight`, e saltos são limitados por velocidade vertical máxima. A origem de um `shot` precisa estar a menos de 2,6 unidades da posição aceita do atirador; o servidor faz o hitscan contra jogadores e mobs e devolve `hit`/`miss`.
- **Cliente:** `connectNet()` escolhe `wss://rataria.world/fps/ws` em produção ou `ws://host:3001` localmente. Envia `input` a 20 Hz e `shot` no instante do clique, mantendo o hitscan local para resposta visual imediata.
- **Interpolação:** os dois últimos snapshots são guardados; jogadores e mobs remotos são interpolados linearmente (x/y/z) com interpolação angular curta no yaw, com 60 ms de atraso para suavizar jitter. Entidades remotas reaproveitam os modelos low-poly.
- **Plataformas:** `getSurfaceHeight` considera o terreno e o topo de AABBs abaixo do jogador; 6 plataformas foram adicionadas visualmente e ao solo lógico.

### 4.9 Salas, rodadas e IA autoritativa (v0.6.0)
- **Salas:** `rooms` é um `Map` em memória. Cada sala tem no máximo 8 jogadores, seus próprios mobs, chefe, estado e pontuação. O lobby envia `join` com o nome da sala; snapshots e eventos são transmitidos apenas aos participantes.
- **Ciclo:** `WAITING` (5 s) → `ACTIVE` (180 s) → `ROUND_END` (8 s, com placar de abates/mortes) → reset de mapa/mobs/chefe e volta a `WAITING`. O cliente exibe o estado no HUD e uma tela de resultado com o placar.
- **IA no servidor:** 8 mobs e 1 Colosso por sala rodam a 20 Hz com aggro do jogador mais próximo, perseguição usando `getSurfaceHeight`, cooldown de ataque e `animState` (`idle`/`run`/`attack`) enviado ao cliente apenas para animar o modelo.
- **Feedback de combate:** eventos `kill`, `hitConfirm`, `damage`, `roundStart`, `roundEnd` e `bossAttack`. O cliente gera killfeed, confirma o acerto com hitmarker/áudio e desenha um **indicador direcional de dano** na camada `#fx`.
- **Rate limiting:** por socket, no máximo 30 `input` e 15 `shot` por segundo; pacotes excedentes são descartados. `maxPayload` do WebSocket é 4096 bytes.
- **Operação:** `ecosystem.config.js` (PM2) e `ratariapvp.service` (systemd) garantem reinício automático.

### 4.10 Persistência, server browser e áudio (v0.7.0)
- **SQLite:** o servidor usa `node:sqlite` nativo (sem dependência compilada) para gravar `data.db` com `kills`, `deaths`, `wins` e `bossKills` por token. Se o módulo não existir, há fallback em memória.
- **Ranking:** `GET /api/ranking` ordena por abates e vitórias; o lobby exibe os 6 primeiros. Estatísticas são enviadas ao cliente em `stats` e atualizadas em abates, mortes, fim de rodada e morte de chefe.
- **Server browser:** `GET /api/rooms` lista nome da sala, jogadores/limite, estado e tempo restante; um clique na linha preenche o campo de sala do lobby.
- **Áudio:** sintetizador Web Audio com `PannerNode` (modelo `inverse`, refDistance 4, rolloff 1,7). O listener segue a câmera (posição, forward e up). Tiros remotos, impactos, passos, rugido do chefe e alerta de rodada são gerados por osciladores e ruído filtrado — nenhum arquivo de áudio é baixado.

### 4.11 Editor de mapas e assets (v0.8.0)
- **Importador OBJ:** parser de ~60 linhas lê `v`, `vn` e `f`, triangula faces, calcula normais ausentes, centraliza/normaliza a malha para ~1,6 unidade e gera `bounds` AABB. O JSON resultante `{id, vertices, normals, colors, bounds, scale}` é enviado por `POST /api/models` e salvo em `assets/models/<id>.json`.
- **Modelos urbanos locais:** carro, prédio, poste, barreira e caixa são gerados por código (caixas rígidas com normais), sem baixar packs externos — evita problemas de direito autoral e mantém o VBO enxuto. São listados no seletor do editor.
- **Câmera livre:** no modo editor a gravidade é desligada; `WASD` move, `Espaço` sobe, `Shift` desce. Um raio a partir da mira projeta um **ghost** (caixa em linhas ciano) sobre `terrainHeight(x,z)`.
- **Controles:** roda do mouse gira o objeto no eixo Y, `+`/`-` ajustam escala, clique esquerdo cola o objeto e clique direito remove o mais próximo. `PUBLICAR MAPA` envia `POST /api/maps`.
- **Sincronização:** `shared.js` mantém `MAP_OBJECTS`; `getSurfaceHeight` e `isSolidAt` consideram os AABBs publicados, então plataformas/construções valem para física local e validação no servidor. O servidor transmite `mapUpdated` para todas as salas e inclui o mapa no `welcome` de quem entra depois.
- **Renderização:** todas as instâncias de mapa são transformadas na CPU e desenhadas em **uma única draw call** com o mesmo shader de personagens (`aPos`, `aNorm`, `aColor`), mantendo o orçamento de ~60 FPS.

### 4.12 Colisão rotacionada, pickups e classes (v0.9.0)
- **OBB:** `toLocal(obj,x,z)` transforma o ponto do jogador para o espaço local com `cos(-yaw)`/`sin(-yaw)`; `isSolidAt` e `getSurfaceHeight` usam esse ponto contra o AABB escalado. Carros e barreiras girados no editor agora bloqueiam e suportam o jogador corretamente.
- **Pickups de mapa:** objetos com `modelId` `pickup_health`, `pickup_shield` ou `pickup_ammo` são spawn points não-sólidos. O cliente gera entidades a partir de `MAP_OBJECTS`, aplica cura/armadura/munição pesada e reenvia o pickup após 22 s.
- **Classes:** Assalto usa AR-7 (100% dano/cadência), Batedor começa com Vesper-9 (+18% cadência, -10% dano, -15% dispersão) e Demolidor com Corta-Cinzas (+15% dano, -12% cadência). O cliente envia o dano calculado no tiro e o servidor o limita entre 5 e 60.
- **Admin:** se `ADMIN_KEY` estiver definida, `POST /api/maps` e `POST /api/models` exigem o valor no header `x-admin-key` ou no campo `key`; o editor oferece um campo de chave persistido no `localStorage`.

### 4.13 Formatos de modelo suportados (v1.1.0)
| Formato | Como importar | Observações |
|---|---|---|
| `.obj` | Upload no editor | `v`, `vn`, `f`, triângulos/quads; o mais leve e recomendado |
| `.fbx` (binário 7.x) | Upload no editor | Nós 64-bit, arrays zlib comprimidos, geometria `Vertices`/`PolygonVertexIndex`/`Normals`; **não** suporta animações/skinning |
| `.gltf` (2.0) | Upload no editor | Buffers embutidos em `data:`; `.glb` e buffers externos não são lidos |
| `.stl` | Upload no editor | ASCII e binário; normais calculadas por triângulo |
| `.json` | Upload ou `CARREGAR DO SERVIDOR` | Formato nativo `{id, positions, normals, color, bounds}` |
| Modelos urbanos | Botões do editor | Carro, prédio, poste, barreira, caixa e pickups, gerados por código |

Todos os formatos passam pelo `finalizeMesh`: decimação até o orçamento escolhido, centralização em X/Z, base em Y=0, escala para ~1,6 unidade e AABB `[-0.8,0,-0.8] … [0.8,1.6,0.8]`. Isso mantém um único VBO de mapa e preserva a estabilidade do renderizador.

### 4.14 Migração Three.js e rebranding (v2.0.0)
- **Engine:** `THREE.Scene`, `THREE.PerspectiveCamera` com yaw/pitch acoplado à física existente e `THREE.WebGLRenderer` com anti-aliasing por qualidade e `PCFSoftShadowMap` (desligado no modo Baixo).
- **Cena:** terreno `PlaneGeometry` subdividido com alturas de `terrainHeight` e vertex colors por bioma; paredes e plataformas em `InstancedMesh`; personagens em três `InstancedMesh` (caixa, topo, prisma) atualizados por matrizes locais — o mesmo sistema de juntas da v0.3.0.
- **Iluminação:** `HemisphereLight`, `DirectionalLight` com sombras dinâmicas acompanhando a câmera e `FogExp2` com cor do setor.
- **Viewmodel:** AR-7, Vesper-9 e Corta-Cinzas são `THREE.Group` anexados à câmera com recuo, sway e muzzle flash; a mira/HUD numérico permanece na camada `#fx`.
- **Importadores oficiais:** `GLTFLoader`, `OBJLoader` e `STLLoader` são carregados como ES Modules via import map do CDN. FBX continua usando o parser nativo validado com arquivos binários 7.x comprimidos (o `FBXLoader` oficial não lê bem esse caso e pode travar). Todos os modelos são normalizados para o JSON interno e recebem AABB para o `shared.js`.
- **Preview:** canvas 3D separado no editor com rotação automática e `Box3Helper` mostrando a caixa de colisão antes da publicação.
- **Telemetria:** o painel `F3` exibe `renderer.info.render.calls`, triângulos e geometrias do Three.js.
- **Identidade:** título, menus, logs, chave `ratariapvp-v2`, `ratariapvp.service` e PM2 renomeados. `piloto-rpg.html` e o fallback `?render=canvas` foram preservados.

### 4.15 Inspetor de modelos (v2.1.0)
- **Navegação manual:** arrastar no canvas gira o modelo em yaw/pitch e o scroll ajusta o zoom (1,6× a 7×). A rotação automática só continua enquanto o usuário não interage.
- **Comparador de escala:** uma caixa semitransparente azul ao lado representa um jogador de 1,75 m, permitindo avaliar cobertura e proporção antes de publicar.
- **Edição antes do POST:** cor base, multiplicador de escala (0,5× a 3,0×) e flag de colisão são ajustados no próprio preview. O botão **CONFIRMAR MODELO** aplica as alterações e só então envia `POST /api/models`.
- A escala escolhida é gravada como `model.scale` e multiplicada pela escala do objeto no mapa (`obj.scale`), tanto no renderizador Three quanto no `shared.js`, preservando a AABB autoritativa.

### 4.16 Modo Rob Run / Extração (v2.2.0)
- **Cofre vs mochila:** `stash` é persistido em SQLite (`credits`, `cores`, `scrap`, `xp`) e `backpack` vive apenas na sessão do servidor. Abates, chefes e cofres alimentam a mochila; só a extração transfere para o cofre.
- **Morte:** a mochila é convertida em `corpseBag` no local da morte, transmitida a todos da sala e saqueável por qualquer jogador próximo (`E`).
- **Extração:** balizas `extract_beacon` posicionadas no editor (mais o Posto Avalon) iniciam contagem de 15 s via `E`. Sair do raio ou levar dano cancela; ao concluir, o servidor grava o loot no SQLite, aplica bônus de contrato e envia um relatório de extração ao cliente.
- **Alerta:** `extractStart` é transmitido para a sala, com marcador na bússola e áudio posicional — o objetivo é criar tensão de emboscada nos últimos segundos.
- **Contratos:** `core`, `credits` e `airdrop` são escolhidos no lobby, enviados no `join` e avaliados no momento da extração.
- **Hotspots:** objetos `loot_box` do editor são cofres que abrem após 3 s de proximidade, com evento posicional `boxOpened`.
- **Interest management:** snapshots são filtrados por raio de 120 unidades por jogador; eventos globais (killfeed/extração) continuam indo para a sala inteira.
- **Fluxo contínuo:** o mundo não reseta; após extrair o jogador renasce em um ponto de inserção nas bordas e pode reentrar imediatamente pelo relatório.

### 4.17 Sistema de skins de operador (v2.3.0)
- **Catálogo nativo:** `PLAYER_SKINS` com Ghillie Tático, Infiltrador Neon, Mercenário Ferro (600 créditos do cofre) e Veterano Avalon. Rigs articulados reaproveitam `humanoidRig` com paletas/ombreiras.
- **Economia:** coluna `unlockedSkins` (JSON) na tabela `stash` do SQLite, com migração automática; `POST /api/skins/buy` valida preço, debita créditos e grava a skin desbloqueada. `GET /api/skins` devolve catálogo + skins importadas.
- **Lobby:** seletor de skin, preview 3D giratório com `Box3Helper`, status de liberação e botão de compra. O `skinId` escolhido é enviado no `join`, validado no servidor e transmitido no snapshot de 20 Hz.
- **Primeira pessoa:** luvas e detalhes do viewmodel 3D recebem as cores da skin ativa (palma/visor).
- **Skins importadas:** o editor marca `type:'operator_skin'` via checkbox. Modelos estáticos (sem ossos, como o FBX do Tripo) recebem bobbing/tilt procedural no cliente. `GLTFLoader` preserva texturas `_BaseColor` embutidas em `.glb` com **Pack Resources**, convertidas para `data:` e aplicadas no material PBR; o FBX binário do Tripo continua pelo parser nativo porque as texturas são externas ao arquivo.
- **Observação:** exporte `.glb` com recursos empacotados no Blender para levar a pintura completa. FBX com `.png` em `/tmp/...` só traz a geometria/cor-base.

### 4.18 GLB completo e animações (v2.4.0)
- **Upload binário:** `POST /api/skins/upload` exige `ADMIN_KEY`, recebe o GLB cru (até 60 MB) com headers `x-skin-id`/`x-skin-name`, grava em `assets/skins/<id>.glb` e cria um `.json` de metadados. O arquivo é servido pelo mesmo alias `/fps/`.
- **PBR preservado:** o cliente carrega o GLB via `GLTFLoader` diretamente do URL, sem reencodar texturas em `data:`. BaseColor, Normal, Roughness e Metallic seguem intactos.
- **Esqueleto e animação:** cada jogador remoto usa `SkeletonUtils.clone()`; `AnimationMixer` toca `Idle/Run/Attack` com crossfade de 0,25 s guiado pelo `animState` do snapshot. Malhas estáticas recebem bobbing/tilt procedural.
- **Previews:** lobby e editor exibem o GLB texturizado e animado antes da confirmação do upload/compra.
- **Validação prática:** `hooded-rogue.glb` (21 MB, 3 texturas JPEG embutidas, 1 malha, sem esqueleto/animações) foi uploadado, listado em `GET /api/skins` e carregado no preview com materiais PBR e mixer ativo.

### 4.19 Polimento v2.5.0
- **Draco:** `DRACOLoader` configurado com decodificadores oficiais do CDN e anexado ao `GLTFLoader`; GLBs comprimidos com `KHR_draco_mesh_compression` carregam sem alterar o pipeline de skins/animações.
- **Forja:** coluna `unlockedMods` no SQLite com migração, `GET /api/forge` e `POST /api/forge/buy` usando Núcleos de Domínio do cofre. Quatro modificadores: mira holográfica (-20% dispersão), carregador estendido (+30% pente), cano silenciado (tiro furtivo) e freio de boca (-30% recuo). Até quatro são equipados no lobby e enviados no `join`, sendo refletidos no viewmodel e na cadência/dispersão.
- **Touch:** joystick virtual à esquerda, área de mira à direita e botões de tiro/pulo/dash/recarga/usar, exibidos apenas em dispositivos `pointer:coarse`. O movimento do joystick é convertido para as coordenadas da câmera e integrado ao `updateWorld`.

### 4.20 Engajamento v2.6.0
- **Facções:** `avalon`, `sindicato` e `nomades` são escolhidas no lobby via `POST /api/factions`; `GET /api/factions` devolve reputação, extrações, títulos e patentes (Recruta → Operador → Veterano → Lendário).
- **Progressão:** cada extração incrementa `extractions` e a reputação da facção no SQLite; patentes concedem XP, núcleos, créditos e, no nível máximo, a skin `skin_lendario`.
- **Airdrop:** o servidor gera quedas periódicas (padrão 90 s, configurável por `AIRDROP_TIME`) em hotspots, com 60 s de validade. O Three.js desenha um feixe cilíndrico translúcido e um caixote; marcador na bússola e eventos `airdropSpawn/Opened/Expired`.
- **Esquadrão:** código via lobby ou `?squad=xyz`. Jogadores do mesmo esquadrão aparecem como aliados no HUD e o `rayTarget` do servidor ignora fogo amigo entre eles.

### 4.21 Operação e engajamento v2.7.0
- **Backups:** rotina a cada 6 horas copia `data.db` e `maps/default.json` para `backups/` com data, mantendo os últimos 7 dias; `POST /api/admin/backup` força um backup imediato.
- **Admin:** `/admin` serve um dashboard protegido por `ADMIN_KEY` com estado das salas, expulsão, banimento de token, disparo manual de airdrop, backup e restauração de mapa. A chave inicial é **123** e o painel exige a troca no primeiro login (`POST /api/admin/change-key`), persistindo a nova chave em `config/admin-key.json`; enquanto a chave for 123, as demais ações admin ficam bloqueadas.
- **Chat/ping:** `T` abre o chat (quando há esquadrão, as mensagens vão para ele); `G` ou botão do meio envia ping tático 3D (`inimigo`, `extrair`, `airdrop`, `ajuda`) com ícone projetado na camada `#fx` e marcador na bússola, visível apenas para aliados.
- **Temporadas:** tabela `activity` registra abates/extrações por token; `GET /api/ranking?window=week` agrega os últimos 7 dias, com filtro Semanal/Global no lobby.

### 4.22 Release candidate v2.7.1
- **Deploy:** `deploy-nginx.conf` cobre `/fps`, `/fps/ws`, `/fps/api/` e `/fps/admin` com proxy para `127.0.0.1:3001`. `ecosystem.config.js` repassa `ADMIN_KEY`, `PORT`, `EXTRACT_TIME` e `AIRDROP_TIME`; `ratariapvp.service` usa `EnvironmentFile=/etc/ratariapvp/admin.env` e reinício automático. O servidor avisa no log quando `ADMIN_KEY` está vazia.
- **Mapa inicial:** `maps/default.json` com 32 objetos curados — 6 balizas de extração, 5 cofres de alto valor, coberturas (carros, barreiras, caixotes), postes e pickups — posicionados no posto, dunas, ruínas, caldeira, cripta e trono do Titã.
- **Balanceamento:** dano do slam do chefe de 24 → 20, recompensa de airdrop de 400–700 → 350–600 créditos e patente Veterano de +50 → +80 créditos.
- **Limpeza:** banco de testes removido e recriado vazio (`stash=0`, `players=0`); skins/maps/assets de conteúdo foram preservados.

### 4.23 Servidor único (v2.7.3)
- O próprio `server.js` agora serve os arquivos estáticos do projeto (com sanitização de caminho e whitelist de extensões), além da API, do WebSocket e de `/admin` — não é necessário um servidor web separado nesta máquina.
- Escuta em `0.0.0.0:80` (configurável por `PORT`), com PM2 gerenciando o processo e `pm2 save` persistindo a lista.
- Rotas com ou sem prefixo `/fps` funcionam: `/fps`, `/fps/ws`, `/fps/api/...` e `/fps/admin`. O cliente detecta o prefixo pelo `location.pathname` e usa URLs same-origin.
- Validação: site, script, health, rooms, admin e WebSocket respondendo na porta 80; dois clientes conectados em `/fps/ws` com 9 e 10 entidades remotas, sem erros.

### 4.24 Skins de entidades e criador (v2.8.0)
- **Alvo da skin:** `POST /api/skins/upload` aceita `x-target-type` (`operator|mob|boss|custom_entity`), `x-target-id`, `x-scale` e `x-hitbox-height`. O vínculo é salvo em `config/entity-skins.json`, exposto por `GET /api/entity-skins` e enviado no `welcome`.
- **Entidades customizadas:** `POST /api/entities` (protegido por `ADMIN_KEY`) registra `id`, `name`, `skinId`, atributos de combate (`hp`, `speed`, `damage`, `attackRange`, `aggroRange`, `behavior`), `scale`, recompensas e `spawnPoints`. Tudo em `config/custom-entities.json`, também enviado no `welcome`.
- **IA autoritativa:** o servidor faz spawn, aggro, perseguição e ataque das entidades customizadas a 20 Hz; abates alimentam a mochila de incursão com créditos/XP e aplicam o `respawnSec` configurado.
- **Three.js:** mobs, chefes e entidades customizadas com `skinId` usam `SkeletonUtils.clone()` + `AnimationMixer` com os mesmos materiais PBR; sem skin vinculada, o rig low-poly procedural permanece como fallback. `animState` do snapshot (`idle/run/attack/death`) controla o crossfade.
- **Editor:** seletores de alvo/ID, escala e altura da hitbox, mais painel para marcar spawn points com um clique e registrar a entidade sem editar código.
- **Hitscan/barras:** o tiro vertical usa a `scale` da entidade e as barras de vida são projetadas na camada `#fx` para entidades remotas danificadas.

### 4.25 Auditoria e mundo vivo (v3.0.0)
- **Auditoria:** colisão OBB validada no servidor (`Shared.isSolidAt` no `validateMovement`), escala/hitbox de `entity-skins.json` e atributos de `custom-entities.json` alinhados com o snapshot; limpeza de variáveis órfãs no renderizador.
- **Segurança:** `cf-connecting-ip` respeitado no rate-limit HTTP (180 req/min) e no limite de conexões WebSocket por IP (6); 10 falhas de `ADMIN_KEY` no mesmo IP bloqueiam o painel por 5 minutos.
- **Texturas:** CanvasTexture 512×512 com ruído orgânico, rachaduras, ondulação de areia e facetas de gelo, gerando `map`, `bumpMap` e `roughnessMap` para terreno, paredes e plataformas.
- **Splatting:** `zoneBlendColor` mistura as seis cores de bioma por distância inversa ao centro, eliminando fronteiras retangulares.
- **Atmosfera:** ciclo de luz solar, `HemisphereLight`,partículas por setor (brasas, neve, poeira, esporos), vegetação em `InstancedMesh` com vento, luzes cintilantes em balizas/postes e drones patrulhando o céu.
- **Vida:** variações de tonalidade por entidade e áudio ambiente posicional por bioma.

### 4.26 Gunplay e balística (v3.1.0)
- **Especificações compartilhadas:** `SHARED.WEAPON_SPECS` define cadência, dano, alcance, falloff, multiplicador de headshot, pellets e velocidade do traçante para AR-7, Vesper-9, Corta-Cinzas 12 e a nova **Longavista M82** (sniper com ADS 3×).
- **Balística híbrida:** o cliente mantém hitscan para resposta imediata, mas gera traçantes 3D (`InstancedMesh` emissivo) que viajam ao ponto de impacto com velocidade própria; o servidor valida cadência, dispersão por pellet, falloff e headshot no terço superior da hitbox.
- **ADS/recuo:** botão direito reduz FOV (66° → 48°; sniper → 39°), centraliza o viewmodel, corta 45% da dispersão e da velocidade; `C` agacha. Recoil vertical/horizontal recuperável é aplicado à câmera e ao viewmodel, atenuado pelo freio de boca.
- **Feedback:** partículas por superfície (metal, pedra, gelo, areia, carne), decalques instanciados de buraco de bala, retícula dinâmica, hitmarker dourado e áudio distinto por arma, com variação abafada do silenciador e clique seco quando o pente esvazia.
- **Inspeção:** `Y` gira o viewmodel e anuncia mods da Forja; a recarga anima o pente saindo e encaixando.

### 4.27 Desafios de arma e balanceamento (v3.2.0)
- **Desafios:** `WEAPON_CHALLENGES` define três metas por facção — 3 headshots com M82 (Sindicato), 5 abates a até 8 m com a Corta-Cinzas (Nômades) e 10 abates com AR-7 (Avalon). O servidor registra `weaponStats` e `challenges` no SQLite e entrega recompensas ao concluir.
- **API/UI:** `GET /api/challenges` devolve definições, progresso e concluídos; o lobby exibe as barras, e eventos `challengeComplete` atualizam o painel em tempo real.
- **Viewmodel da M82:** luneta cilíndrica, lente emissiva e bipé articulado são adicionados ao `THREE.Group` da arma e ficam alinhados no ADS.
- **Balanceamento:** M82 95 → 88 de dano e falloff 0.12 → 0.08; Corta-Cinzas dispersão 0.072 → 0.060 e falloff 0.62 → 0.58.

### 4.28 Estúdio administrativo v3.3.0
- **Autenticação:** `POST /api/admin/auth` valida `key`/`x-admin-key`, aplica contagem de brute-force em falhas e informa quando a chave padrão `123` ainda está ativa. O editor fica oculto até autenticar (sessão em `sessionStorage`), `?editor=1` sem sessão abre o modal e `CINZA.editor/place/remove/publish` são bloqueados.
- **Configs:** `config/weapon-skins.json` (vincula skin GLB por arma com `pos`, `rot`, `scale`, `adsPos`) e `config/custom-weapons.json` (array de armas criadas), carregados no boot e enviados no `welcome` e no broadcast `weaponsUpdated`.
- **Rotas:** `GET /api/weapons` público (base 4 armas + custom + bindings), `POST/DELETE /api/weapons`, `POST /api/weapon-skins`, todos administrativos exceto o GET. Upload de skin aceita `targetType:'weapon'`.
- **Validação:** `weaponSpec()` consulta base e custom weapons para cadência, dano, pellets, alcance, falloff e headshot; o cliente nunca define dano sozinho.
- **Interface:** 4 abas (Mapa & Props, Skins & Entidades, Armas & Troca de Skin, Armas Upadas/Testar), galeria filtrável, formulário completo de nova arma, cards com ajuste fino do viewmodel e estande de tiro com munição infinita, 3 alvos, ADS e painel F2 para salvar ajustes.

### 4.29 Arsenal e alinhamento rápido (v3.4.0)
- **F2:** botão **Auto-Ajustar Arma na Mão** aplica `scale=0.25`, `pos=[0.25,-0.25,-0.5]`, `rotY=1.57` e `adsPos=[0,-0.16,-0.35]`, com persistência via `POST /api/weapon-skins`. Ideal para GLBs com pivô no chão vindos do Tripo/Blender.
- **Economia:** colunas `ownedWeapons` e `equippedWeapon` no SQLite; `GET /api/shop/weapons` lista armas do Estúdio com preço/posse, `POST /buy` debita créditos do cofre e `POST /equip` define a arma ativa.
- **Lobby:** painel "Arsenal · Armas do Estúdio" com COMPRAR/EQUIPAR; jogadores comuns recebem `customWeapons`, `weaponSkins`, posse e equipamento no `welcome`, aplicando a arma escolhida ao entrar.

### 4.30 Estúdio estilo engine e skins inteligentes (v3.5.0)
- **Construção:** `G` alterna grade visual projetada no chão (`0,5/1/2/4 m`), `R` gira em passos de 45° (90° com Shift). O ghost usa `getSurfaceHeight(x,z,999)` — mesma função compartilhada cliente↔servidor — e detecta o topo de objectos já colocados, permitindo empilhar caixotes sobre plataformas sem enterrar no chão.
- **Manipulação:** botão do meio ou `F` seleciona o objecto mirado (contorno amarelo + gizmo X vermelho / Y verde / Z azul). `Ctrl+D` duplica mantendo rotação/escala/altura. `Ctrl+Z`/`Ctrl+Y` desfaz/refaz até 30 passos. `PageUp/PageDown` e setas ajustam altura/posição no snap.
- **Hotbar:** 9 slots fixos (1–9) no rodapé do editor para alternar props sem abrir o painel. Pincel de vegetação (clicar/arrastar) espalha 4 props por passo com rotação e escala aleatórias. `EXPORTAR JSON` / `IMPORTAR JSON` fazem backup local do cenário.
- **Auto-fit de pivô:** ao importar GLB (inclusive Group do glTF), `Pivô no Chão` centraliza X/Z, assenta a base em Y=0 e escala para 1,75 m (ou 3,2 m para chefe); `Pivô na Empunhadura` centraliza a massa, aponta o eixo longo para −Z, escala para 0,35 m e registra `fitPos/fitRot/fitScale` no metadata enviado ao servidor. Botões X±90°, Y±90° e 180° corrigem orientação.
- **Miniaturas:** captura `canvas.toDataURL('image/webp',0.8)` 128×128 no preview e salva com a skin (`thumb`). O servidor também gera uma miniatura SVG por tipo como fallback. Cards visuais aparecem na galeria do Estúdio, no seletor de arma e no Lobby.
- **Aplicação rápida:** cada card da galeria tem dropdown de destino (operador / mob / chefe / arma), preço (Grátis/300/600/1200) e botão **APLICAR EM...** que chama `POST /api/skins/apply`; para armas, grava o binding de viewmodel e transmite `weaponsUpdated` aos clientes.

### 4.31 Ajuda, mecânicas e limites reais da malha (v3.6.0)
- **Ajuda contextual:** botões `[?]` no Lobby e nas quatro abas do Estúdio abrem `showHelpModal(topic)`: controles do Rob Run, construção (grid/gizmo/undo/hotbar/pincel), tabela completa de extensões (`.glb`, `.gltf`, `.fbx`, `.obj`, `.stl`, `.json`) com dicas de export, balística de armas e passo a passo das mecânicas.
- **Configurador de mecânicas:** `GET/POST /api/skin-mechanics` (POST protegido por `ADMIN_KEY`) salva `config/skin-mechanics.json`. Perfis: `static_prop` (colisão, bloqueio de tiros, superfície metal/pedra/madeira/gelo), `vehicle` (`maxSpeed`, `turnSpeed`, `hp`, atropelo, buzina), `combat_entity` (papel, hp, velocidade, dano, ataque, aggro, loot) e `interactive` (cofre/extração/pickups).
- **Veículos:** objetos com mecânica `vehicle` viram entidades sincronizadas a 20 Hz no WebSocket. `[E]` entra/sai, WASD acelera/esterça sobre `terrainHeight` com OBB (ignorando o próprio objeto), ESPAÇO freia/buzina, câmera em 3ª pessoa a 4,5 m, fumaça abaixo de 30% HP e dano por atropelo em mobs.
- **Bounds reais:** `Box3` da malha já transformada é salva em `bounds:{min,max}` nos metadados da skin/modelo e enviada no `welcome` e em `GET /api/skins`/`/api/models`. `shared.js` expõe `objectBounds` (escala do objeto × escala do modelo), `rayOBB` (slab test no espaço local do yaw), `entityBounds` e `rayEntity` (cilindro vertical e headshot nos 22% superiores).
- **Tiros:** cliente e servidor testam o raio contra o OBB real antes das entidades, então uma parede/carro/árvore importada bloqueia o tiro no limite visual. Impactos geram partículas por superfície (faíscas/poeira/lascas/cristais) e eventos de dano ao veículo; etiquetas flutuantes aparecem a menos de 12 m na camada `#fx`.

### 4.32 Auditoria, otimização e engine multiplayer (v3.7.0)
- **Scan completo:** `script.js`, `server.js`, `shared.js`, configs, mapa, PM2/systemd, nginx e admin auditados em três frentes paralelas; 50 itens priorizados por severidade.
- **Correções críticas de autoridade:** `weaponSpec()` normaliza `headshotMult` e converte RPM em `cooldownMs` (antes, headshot gerava `NaN` e a M82 disparava a cada 55 ms). Cooldown global com `seq` monotônico, `dmgMult` limitado a 2x e eixos `origin=[x,mapY,altura]` convertidos também no cliente.
- **Anti-exploit e estado:** atalho que abria cofres instantaneamente removido; `resetCombat()` agora limpa veículos, drivers, extrações, cofres, corpos e airdrop; ID do chefe permanece estável entre rodadas; `MAX_PLAYERS=8` aplicado com distribuição em salas e TTL de 60 s para salas vazias.
- **Segurança/admin:** `ADMIN_KEY` do ambiente prevalece sobre o arquivo; modelos e mapas usam a mesma autenticação de admin; `admin.html` respeita o prefixo `/fps`; nginx usa upstream `3001` com `X-Forwarded-For` e `clientIP()` só confia em `cf-connecting-ip` quando há `CF-RAY`.
- **Performance:** cache espacial com AABB pré-computado em `shared.js` (broad-phase em `getSurfaceHeight`, `isSolidAt`, `rayOBB` e tiros); snapshot construído **uma vez por sala** e reutilizado por jogador; `extractionPoints()` e prepared statements em cache; compactação gzip de arquivos estáticos; bounds normalizados.
- **Cliente:** buffers de partículas/traçantes pré-alocados com `setDrawRange`, scratches de `Matrix4/Vector3/Color`, cache de luzes do mapa, `syncEntities` a 10 Hz, limites para `bullets`/`decals`/`errors` e escritas de DOM condicionais. `updateMs` caiu de ~0,85 ms para ~0,34 ms no navegador de teste.

### 4.33 Mira 3D e carregamento assíncrono (v3.8.0)
- **`getAimRay()`:** origem no olho (`[player.x, player.y, h+1.55]`) e direção 3D normalizada. No Three.js usa `camera.getWorldDirection()` com conversão explícita `[v.x, v.z, v.y]`; no Canvas 2D usa `[cos(yaw)·cos(pitch), sin(yaw)·cos(pitch), sin(pitch)]`. Recoil e ADS entram na mesma direção da câmera.
- **Dispersão 3D:** aplicada aos três eixos antes da normalização, incluindo o vertical (`dirH`), com fator extra de 1,2× na altura.
- **Traçante do cano:** `getMuzzlePos()` usa `muzzle.getWorldPosition()` do viewmodel 3D (convertido para `[x, mapY, altura]`); o destino é o ponto de impacto do raio — se não houver alvo, `origin + dir·range`, seguindo o pitch para o céu ou para o solo.
- **Impacto no solo:** `groundRayDistance()` faz marching + refinamento binário contra `getSurfaceHeight`, eliminando o decalque horizontal quando se mira para baixo.
- **`#boot-screen`:** overlay imediato com logo, status, barra 0→100%, porcentagem, dica tática aleatória e botão de fallback PVE após 5 s. Sequência em etapas (15/35/60/85/100) com `requestAnimationFrame` entre cada etapa, `Promise.allSettled` com timeout de 3,5 s para catálogos, `renderer.compile()` e transição de opacidade de 250 ms.

### 4.34 Unificação 3D, esqueletos e laser (v3.9.0)
- **Renderer único:** Three.js é o único motor ativo — remoção do raycaster Canvas, do WebGL clássico (`GLX`), do parâmetro `?render=canvas`, do botão `RENDER: 3D/2D` e da persistência de `renderer`. Sem WebGL, o `#boot-screen` exibe mensagem pedindo aceleração de hardware e não libera o lobby. `resize()` usa `setPixelRatio(min(dpr,2))`, atualiza aspect e FOV, com `ResizeObserver`.
- **Cache-busting:** `shared.js?v=3.9.0` e `script.js?v=3.9.0` no `index.html`, garantindo versão idêntica entre PCs atrás da Cloudflare.
- **Esqueletos reais:** `createHumanoidSkeleton()` constrói 19 ossos nomeados (`Hips → Spine → Chest → Neck → Head`, braços até `Hand_R`, pernas até `Foot_L/R`) com `THREE.Bone`, `THREE.Skeleton` e `SkinnedMesh` com `skinIndex/skinWeight`. A arma 3D em escala mundial é filha de `Hand_R`.
- **`SkeletonAnimator`:** estados idle/run/crouch/air/attack com balanço de braços, flexão de joelhos, amortecimento do quadril e recuo no ombro direito; o pitch remoto gira `Spine` (0,35) e `Chest` (0,45) e a cabeça (0,18). Modelos `.glb` rigados continuam com `SkeletonUtils.clone()` + `AnimationMixer`, com descoberta de ossos e sobreposição de pitch.
- **Laser e áudio:** feixe aditivo do muzzle até o impacto do `getAimRay()`, com ponto emissivo, ativo em ADS/mod `sight` ou por toggle nas Configurações. O `AudioContext` é criado/resumido no primeiro gesto da tela de boot com buffer silencioso de 1 sample.

### 4.35 Diagnóstico de rede e modo PvP (hotfix v3.9.0)
- **Logs PM2:** sem erros de backend — apenas `ws listening` e avisos de `ADMIN_KEY=123`.
- **Conexão:** `netUrl()` gera `ws://<host>/fps/ws`; duas abas conectaram como `p1`/`p2` no mesmo `geral`, com snapshots contendo ambos. `CINZA.remote` era aparentemente vazio apenas porque `JSON.stringify` não serializa `Map`; o HUD reportava `ONLINE · N REMOTOS`.
- **Causa real da "invisibilidade":** os dois jogadores nasciam exatamente no mesmo ponto (72,5/79,5) com o mesmo nome (`OPERADOR`), e o cliente enviava sua posição local a 20 Hz, sobrescrevendo qualquer spawn escalonado do servidor.
- **Correções:** spawn autoritativo enviado em `welcome`, `stats` e `roundStart` e aplicado ao jogador local; spawn escalonado por índice no servidor (`72,5+cos(índice·2,4)·3`); nomes padrão únicos (`OPERADOR-<id>`); etiquetas flutuantes com nome/HP sobre jogadores remotos.
- **PvP com mobs:** bots aliados e chefes removidos (`createBots()`/`createBosses()` vazios, sem `room.bosses`); snapshot contém apenas `player` + `mob`. Tiros remotos geram traçante 3D usando `dir` enviado pelo servidor.
- **Sincronização confirmada entre duas abas:** movimento (75,50→68,06/76,86), yaw −1,57→1,10, pitch 0→0,42, `remoteShots=1`, esqueleto remoto visível e `animState` walk/idle.

### 4.36 Auditoria de portas, Cloudflare Tunnel e multiplayer online (v3.9.2/3.9.3)
- **Varredura real da máquina:** portas abertas relevantes — 80 (Node `ratariapvp-server`, PID 11732), 8080/8443 (Apache XAMPP), 3306 (MySQL), 8765 (servidor estático de teste), 2096/3101/30000/30001 (serviços auxiliares), 11434 (Ollama), 20241 (métricas do cloudflared). O cloudflared roda com token e publica ingress remoto.
- **Descoberta crítica do túnel:** o ingress de `rataria.world` apontava para `http://localhost:8080` (Apache/CMS), não para a porta 80 — `/fps` retornava 404. `tiro.rataria.world` apontava para a porta 80 e funcionava; `fps.rataria.world` apontava para 8765, um servidor estático de teste sem API e sem WebSocket.
- **Correção de roteamento:** o vhost `rataria.world` no Apache (porta 8080) agora faz proxy de `/fps/ws` (ws://127.0.0.1:80) e `/fps` (http://127.0.0.1:80), preservando o CMS na raiz. O processo de teste na 8765 foi substituído por um redirecionamento 302 para `https://rataria.world/fps/`, agora gerenciado pelo PM2 como `rataria-fps-redirect`. Apache reiniciado com `httpd -t` OK; backup em `httpd-vhosts.conf.bak-rataria`.
- **Correção de IP atrás do túnel:** `clientIP()` agora confia em `cf-connecting-ip` quando a conexão vem do proxy local (ou `TRUST_PROXY=1`), normaliza `::ffff:`/`::1` e só aceita `x-forwarded-for` como fallback. O limite antigo de 6 conexões/minuto por IP foi substituído por 16 simultâneas/60 por minuto por IP público (48/240 em loopback de teste). Teste: 20 IPs Cloudflare distintos conectaram 20/20; 20 conexões do mesmo IP: 16 aceitas, 4 limitadas.
- **Correção do bug dos convites:** o boot conectava o WebSocket **antes** de aplicar `?room=`/`?squad=`, então todo amigo caía na sala `geral`. Agora o prefill ocorre antes de conectar e o `join` é reenviado ao clicar em JOGAR se nome/sala/esquadrão mudaram (`netJoin()` com assinatura).
- **Usabilidade:** botão “CONVIDAR AMIGOS · COPIAR LINK DA SALA” no lobby (copia `origin + /fps/?room=...&squad=...`), ping real por ping/pong a cada 3 s e contagem de jogadores no HUD, marcadores verdes `◆ NOME · X m` sobre aliados do esquadrão (visíveis através de paredes/dunas), reconexão automática em 2,5 s e aviso de sala lotada.
- **Correções de bug adicionais:** digitar no chat ou nos campos do lobby não dispara WASD/R/M/F3/G/C nem bloqueia espaço; chat abre sem travar o ponteiro; entidades `custom` deixaram de ser removidas pela interpolação; chat de sala agora chega a quem está em esquadrão; texto de abate por mob deixou de mostrar “undefined”; `decodeURIComponent` malformado e promessas sem `.catch` tratados; handlers globais contra `unhandledRejection`/`uncaughtException`; `/api/health` adicionado.
- **Validação ponta a ponta via Cloudflare:** sessão em `rataria.world/fps` e outra em `fps.rataria.world` (redirecionada) entraram na mesma sala `amigos`, viram os esqueletos um do outro, receberam movimento/rotação/tiro e exibiram ping 21–30 ms com 0 erros de console.

### 4.37 v4.0.0 — Render AAA, gizmo oficial, rampas e módulos `src/`
- **Visual:** `renderer.js` aplica ACESFilmicToneMapping (exposição 1,12), `PMREMGenerator.fromScene(new RoomEnvironment(), 0.04)` em `scene.environment` e `EffectComposer` com `RenderPass` + `UnrealBloomPass(0.35, 0.4, 0.88)` + `OutputPass`. Qualidade Alto/Médio usa composer (Médio com resolução interna 80%); Baixo chama `renderer.render()` direto.
- **Editor:** `editor-tools.js` usa `TransformControls` oficial e `three-mesh-bvh`. Gizmo anexado a um proxy do objeto selecionado; `V` alterna modo Gizmo/Voo, `W/E/R` trocam translação/rotação/escala, Shift ativa snap (0,5 m / 15° / 0,1×) e o soltar registra no histórico de Desfazer. Botões “GIZMO” e “RAMPA NO SELECIONADO” no estúdio.
- **Física:** `shared.js` ganhou `STEP_HEIGHT = 0.55` (degraus transponíveis) e mecânica `ramp` com interpolação linear ao longo do eixo Z local (respeita yaw). Preset `ramp` no servidor e no configurador de mecânicas; a mesma função é usada por cliente, servidor, veículos e projéteis.
- **Arquitetura:** módulos ES nativos em `src/` (`renderer.js`, `editor.js`, `editor-tools.js`, `network.js`, `weapons.js`, `ui.js`), carregados via `import()` com `?v=4.0.1`; `script.js` permanece como orquestrador e expõe `CINZA.modules()` e `CINZA.visualState()`. A extração total do loop legado é incremental — nenhuma rota/API mudou.
- **Raycast:** `three-mesh-bvh` acelera seleção no editor e refina o ponto visual do traçante; a autoridade de dano continua no `shared.js` do servidor.
- **Hotfix admin:** `/api/admin/change-key` passou a aceitar `currentKey` enviado pelo painel (antes exigia `key`/`x-admin-key`, causando “chave atual inválida” no primeiro login); `admin.html` agora envia ambos. Teste pela UI: troca concluída, `needsKeyChange=false`; estado restaurado para `123` com troca obrigatória.

### 4.38 v4.1.0 — Admin desbloqueado, auditoria de skins e comparador 3D
- **Admin tudo liberado:** `isAdminReq()`/`virtualStash()` no servidor cobrem `/api/skins`, `/api/entity-skins`, `/api/stash`, `/api/forge`, `/api/forge/buy`, `/api/shop/weapons*` e `/api/skins/buy`, além do `join` do WebSocket (`adminKey`). Administradores recebem `isAdmin:true`, `unlockedSkins/unlockedMods/ownedWeapons:['*']`, 999999 créditos e 9999 núcleos **sem persistir** esses valores no SQLite. O cliente envia `x-admin-key` via `adminHeaders()` e chama `refreshAdminUnlocks()` no login/restauração de sessão.
- **Auditoria de skins:** `repairSkinMetadata()` roda no boot e cria/corrige `.json` de metadados para todo `.glb` em `assets/skins/`. `GET /api/skins` passa a devolver `audit[]` com `id`, `categoria`, `thumb`, `glb` e status.
- **Pré-carregamento:** `preloadAllSkins()` busca skins + entity-skins, pré-carrega GLBs no `glbCache` e grava `G.skinAudit` com `OK · NATIVA`, `OK · RIGGED` ou `ERRO NO ARQUIVO`. O Lobby mostra uma lista rolável com miniatura, categoria e badge (EQUIPADA / ADMIN / DESBLOQUEADA / preço / ERRO).
- **Comparador:** o `<select>` foi mantido oculto para compatibilidade; a troca passou a usar a lista clicável e dois quadros 3D lado a lado (**ATUAL** e **NOVA**), com rotação por arraste e botão EQUIPAR que atualiza o quadro esquerdo e reenvia o `join` ao servidor.

### 4.39 v4.2.0 — Skins .glb vivas, calibrador, Safe Zone e lobby limpo
- **Sobreposição eliminada:** entidades com skin `.glb` entram em `glbIds`; o boneco procedural é oculto (`e.__skel.group.visible=false`) e nunca é atualizado. Voltar para uma skin nativa remove a instância GLB e reativa o esqueleto.
- **Animação procedural:** `animateStaticGLB()` em `src/renderer.js` aplica respiração, bob de passos, roll/pitch, recuo de tiro e crouch em GLBs sem clipes; GLBs rigados continuam com `AnimationMixer`. Calibração `offsetY`/`fitScale`/`fitRot`/`animAmp` é aplicada à instância.
- **Calibrador:** novo painel na aba Skins do Estúdio com sliders de offsetY, escala, animAmp, rotação e weaponOffset; `POST /api/skins/calibrate` grava no `.json` da skin, atualiza `SKIN_MECHANICS` e transmite `skinsUpdated` pelo WebSocket.
- **Safe Zone:** `SAFE_ZONE={x:72.5,y:79.5,radius:18}` e `isInSafeZone()` no `shared.js`. Servidor bloqueia tiro, dano de área/atropelo e ataques de mobs, envia toast ao atirador e faz leash dos mobs para fora do círculo. Anel ciano + domo translúcido no 3D e badge `🛡️ ZONA SEGURA · PVP DESATIVADO` / `⚔️ FRONTEIRA HOSTIL · PVP ATIVO` no HUD.
- **Lobby:** comparador duplo removido — resta uma única janela 3D de 260 px com arraste e zoom, alimentada pela skin selecionada e pela calibração salva.

### 4.40 v4.3.0 — Estúdio em dock, 5 áreas de skins e ferramentas de mapa
- **Dock retrátil:** o modal central foi substituído por painel lateral direito de 390 px (`top:44px; bottom:0`) e barra superior de 44 px com abas, salto de setor, publicar e sair. `H` ou 👁️ RECOLHER MENU esconde o painel (`transform:translateX(102%)`) liberando o mapa inteiro.
- **Sem chave repetida:** o campo de CHAVE ADMIN foi removido; `adminKey()` lê `sessionStorage.rataria_admin_key` e todas as chamadas administrativas usam `editorHeaders()`/`adminHeaders()`.
- **5 áreas:** `skinCategory` (`map_object`, `character`, `weapon_consumable`, `interactive`, `vehicle`) passa a fazer parte dos metadados, do repair no boot, do upload (`x-skin-category`) e de `GET /api/skins`. A galeria filtra por área e `renderCategoryFields()` mostra só os campos da categoria; `POST /api/skins/calibrate` aceita `categoryConfig`.
- **Armas:** `autoAlignWeapon()` em `src/weapons.js` normaliza o maior eixo para 0,55 m, centraliza, aplica `rotY=π/2` (cano para -Z) e sugere `pos=[0.22,-0.20,-0.42]`, `adsPos=[0,-0.14,-0.32]` e muzzle no `-Z` do Box3. Preview em 1ª pessoa com cruz, giros rápidos e sliders X/Y/Z; binding salvo em `/api/weapon-skins`.
- **Ferramentas:** conta-gotas `I`, linha/muro `L` (preenche fileira com espaçamento configurável), salto para 6 setores na barra superior e outliner com IR/travar/excluir objetos próximos.

### 4.41 v4.4.0 — Estúdio isolado, Explorer/Properties e validador de ativos
- **Isolamento:** `G.editorActive` e `body.studio-mode` ocultam overlays de rodada, morte, dano e HUD de sobrevivência enquanto o estúdio está aberto; `updateHud()` retorna cedo nesse modo. Botão esquerdo seleciona objetos do mapa, entidades remotas ou veículos via raycast/aim; o gizmo colorido e o destaque amarelo marcam a seleção.
- **Ribbon:** barra superior com SELECIONAR, MOVER W, ROTACIONAR E, ESCALAR R, CONTA-GOTAS I, LINHA L, PINCEL, HITBOXES ON/OFF, + IMPORTAR NOVO ATIVO, salto de setor, publicar e sair.
- **Explorer/Properties:** árvore em 5 pastas (Construções, Personagens/Mobs, Veículos, Itens Interativos, Spawns/Pickups) com olho/cadeado/lixeira; o painel de propriedades troca os campos conforme o tipo real do selecionado (map_object, character, weapon_consumable, vehicle, interactive).
- **Validador:** `src/validator.js` inspeciona GLB antes do upload — triângulos, dimensões, materiais/texturas PBR (BaseColor/Normal/Roughness), ossos, animações e alertas de escala/orçamento, com botão para testar clipes no preview e salvar somente após a checagem.

### 4.42 v4.5.0 — Freecam Roblox, encaixe de arma arrastável e Play Here
- **Freecam:** estado desacoplado de `player` (`G.freecam`), botão direito arrasta yaw/pitch com suavização e cursor livre ao soltar; WASD voa no vetor 3D da câmera, E/Space sobem, Q/C descem, Shift = turbo 3×, scroll ajusta 4–80 m/s com HUD discreto. `F` interpola a câmera até 6 m do objeto selecionado. Atalho Shift+P para administradores.
- **Grip studio:** modo ✋ AJUSTAR NA MÃO (ARRASTAR) com TransformControls preso ao viewmodel, cursor livre, modos HIP-FIRE / ADS / MÃO 3ª PESSOA e W/E/R para mover/girar/escalar. `SALVAR POSIÇÃO DA ARMA` persiste `pos`, `rot`, `scale`, `adsPos`, `adsRot` e `handOffset` via `/api/weapon-skins`.
- **Play Here:** ▶ JOGAR AQUI (F5) guarda snapshot das edições, teleporta o personagem para a posição da freecam e entra em jogo; ⏹ VOLTAR AO ESTÚDIO restaura o mapa não publicado e o modo edição.

### 4.43 v4.5.1 — Hotfix de usabilidade do Estúdio e importação
- **Teclado imediato:** `openEditor()` faz `blur()` do elemento focado e ativa a Freecam automaticamente; clicar no canvas também faz `blur()` de inputs da lateral. WASD/E/Q passam a mover a câmera sem clique prévio, e continuam bloqueados apenas dentro de `<input>`/`<textarea>`.
- **Importação maior:** limite de upload em `server.js` subiu de 60 MB para 150 MB. Orçamento de triângulos por categoria em `src/validator.js`: 150.000 para armas/veículos/construções/itens (recomendado 80.000) e 800.000 para personagens/chefes — Hooded Rogue (624k) e armas detalhadas (ex.: czbren2, 53,3k) passam sem alerta de orçamento.
- **Auto-enquadramento:** ao analisar um GLB, o assistente calcula `Box3`/`Sphere` e posiciona a câmera do preview a `raio × 2,4` do centro, com near/far ajustados — modelos gigantes em milímetros aparecem inteiros antes de qualquer correção de escala.
- **Ajuste de mouse:** a freecam automática não trava mais o ponteiro ao abrir o estúdio; `mousemove` agora alimenta `targetYaw/targetPitch` da freecam tanto no arraste com botão direito quanto no arraste com botão esquerdo no canvas (ou `movementX/Y` com ponteiro preso). O boneco deixou de capturar o mouse nesse modo.

### 4.44 v4.5.2 — Rotação 3D e cursor livre por Alt
- **Rotação 3D:** `TransformControls` agora lê/grava `rotX`, `yaw` e `rotZ` no objeto; `rebuildMapMeshes()` aplica `Euler(rotX, yaw, rotZ)` em props e veículos; o cache AABB do `shared.js` considera a inclinação. Duplicar/Desfazer/Publicar/Exportar preservam os 3 ângulos.
- **Properties:** Transform mostra Rot X/Y/Z em graus e botão ⚖️ NIVELAR (zera X/Z).
- **Cursor livre:** `Alt` (ou `Backquote`) libera/trava o ponteiro sem abrir pausa; `G.pointerToggle` suprime o `pointerlockchange` que pausaria o jogo, e clicar no canvas volta a mirar. Atalho registrado na tabela de controles e no help `[?]`.

### 4.45 v4.5.3 — Gizmo direto na arma e viewmodel com mãos
- **Gizmo na arma:** o TransformControls é anexado diretamente ao grupo da arma ativa (nativo ou GLB), o update do viewmodel é pausado enquanto `G.grip.active`, e `objectChange` sincroniza `pos/rot/scale` (HIP) ou `adsPos/adsRot`/`handOffset` em tempo real. Escalas acima de 0,85 m são normalizadas para 0,55 m ao abrir o encaixe.
- **Mãos 1ª pessoa:** `buildViewHands()` cria antebraços, pulsos, palmas e dedos com as cores da skin ativa, seguros no punho e guarda-mão, com animação de recarga (R) e inspeção (Y). Acompanham a arma mesmo durante o ajuste.
- **Mão 3ª pessoa:** o modo 3 acopla um boneco esqueletado a 2,2 m em 3/4 da câmera, prende uma cópia da arma ao osso `Hand_R` e liga o gizmo ao encaixe da mão.

### 4.46 v5.0.0 — Reforma visual do Rataria Studio
- **Barra única:** 44 px, `flex-wrap:nowrap`, 3 blocos — modos (MUNDO / OFICINA / JOGAR AQUI), ferramentas compactas com tooltip (Q/W/E/R/G/I/L/pincel/hitboxes/freecam) e sessão (desfazer/refazer/setor/publicar/ocultar UI/sair). Sem botão de chave duplicado e sem quebra em duas linhas.
- **Oficina 3D:** modal amplo (62% palco / 38% inspetor) com palette escura, `GridHelper` métrico no preview (960×720), references Chão/1ª pessoa/3ª pessoa, barra rápida de pivô/rotação/auto-escala e 3 sub-abas: GALERIA, IMPORTAR (validador) e CALIBRAR (calibração, mecânicas, armas, itens, estande).
- **Dock lateral:** tema escuro (#0d1320 / #162033 / #26354d / #e2e8f0 / #38bdf8), redimensionável de 300 a 520 px pela borda esquerda, mantendo Explorer e Properties.
- **Fluxo preservado:** seleção no Explorer/3D, gizmo, rotação XYZ, Play Here (F5) e retorno continuam funcionando; a calibração da skin selecionada é aberta automaticamente ao clicar na galeria.

### 4.47 v5.1.0 — Auto-Rig de personagens estáticos no Palco 3D
- **Motor:** `src/renderer.js` exporta `autoRigStaticCharacter()` — detecta 0 ossos/0 animações, normaliza o Box3 (pés no chão, centro X/Z) e gera `skinIndex/skinWeight` suaves por região anatômica (cabeça, braços, peito, tronco, pernas com dobra no joelho), preservando materiais/texturas PBR. Esqueleto de 19 ossos + `SkinnedMesh` + `SkeletonHelper` + arma presa em `Hand_R`.
- **Animação:** `AutoRigAnimator` replica o SkeletonAnimator do jogo (corrida com joelhos e braços opostos, respiração, pitch do tronco, crouch, recuo de tiro). Usado no Palco 3D, no preview do lobby e em jogadores remotos com `.glb` sem ossos. Cache de geometrias por skin+separação.
- **Controles:** no Palco 3D da Oficina, botões PARADO/CORRENDO/ATIRANDO/AGACHADO, MOSTRAR OSSOS, checkbox AUTO-RIG e slider SEPARAÇÃO OMBROS/PERNAS (0,15–0,45), persistidos em `/api/skins/calibrate`.
- **Correção de categoria:** skins com `targetType:operator/mob/boss/custom_entity` passam a ser reportadas como `character` pelo `/api/skins` (o Hooded Rogue estava classificado como `map_object` e por isso não recebia auto-rig).

### 4.48 v5.1.1 — Auto-rig sem distorção de capa e ossos reais
- **Detecção de postura:** o corte de braços agora exige `ny >= 0,56`, `|nx| > 0,42` e extensão lateral real; T-Pose só é detectada quando a largura dos ombros é ≥ 0,78 e pelo menos 1,7× a largura do quadril. Casacos/capas (Hooded Rogue: ombros 0,79 / quadris 1,00) ficam com braços e capa presos ao `Chest`, sem rasgos.
- **Modos de rig:** Automático, Corpo Completo, Tronco & Pernas e Apenas Movimento Suave no painel CALIBRAR; salvos em `rigMode` nos metadados da skin.
- **Ossos reais:** GLBs já rigados (Free Rigged / Mixamo, mesmo sem animações) usam `createRealRigAnimator()` — os ossos reais são mapeados por nome e animados com `AutoRigAnimator` respeitando a pose original (rotações base), sem re-skin.
- **Arma limpa:** quando não há T-Pose, a arma é presa ao `Chest` em `[0.18, -0.08, -0.35]` (frente do ombro direito), acompanhando pitch e recuo, em vez de atravessar a capa.

### 4.49 v5.2.0 — AnimPack Library e mocap real
- **Servidor:** `AnimPack/` é servido em `/AnimPack/...` e `/fps/AnimPack/...` (.fbx/.gltf/.bvh/.json/.ma/.mb); `GET /api/animpack` lista os 30 arquivos (29 FBX + ReadMe).
- **Cliente:** `loadAnimPack()` carrega FBX via FBXLoader (e GLB via GLTFLoader), normaliza os arquivos em clipes canônicos (idle, run, walk, jump, attack, crouch, death) com duração ajustada e armazena em `ANIM_PACK_CLIPS`/`ANIM_PACK_SOURCES`. Registro de rigs permite adicionar clipes que terminam de carregar depois.
- **Retarget:** `retargetClipToSkeleton()` converte trilhas (ex.: `pelvis.quaternion`, `mixamorigHips`) para os nomes dos ossos alvo e descarta trilhas de posição exceto no osso raiz, evitando esticamento. Crossfade de 0,18 s em `crossFadeTo`.
- **Cobertura:** clipes aplicados a skins com ossos reais, auto-rigadas e esqueletos nativos de operadores/mobs.
- **Rosto/capuz:** materiais de skins `.glb` passam a `THREE.DoubleSide` e a rotação vertical do osso `Head` é limitada a ±0,35 rad.
- **Oficina:** seção 🎬 ANIMAÇÕES DO ANIMPACK na aba CALIBRAR com selects por estado (parado/correr/atirar/pular), testes ao vivo no Palco 3D e persistência de `animBindings`.

### 4.50 v5.2.1 — Correção de alinhamento do esqueleto e mocap efetivo
- **Bind pose:** o `Skeleton` agora é criado **depois** de `group.updateMatrixWorld(true)`, garantindo inverses corretos; antes disso a bind pose ficava na origem e a malha/helper divergiam.
- **Espaço de coordenadas:** a geometria dos GLBs é "assada" em coordenadas de mundo (`applyMatrix4(mesh.matrixWorld)`) antes de normalizar o Box3 —Armature com scale 0,01 e rotação −90° não desloca mais o cálculo da caixa, pivô nem pesos.
- **SkeletonHelper:** anexado ao mesmo pai do osso raiz (`bones.Hips.parent`), e não à cena global, herdando matrixWorld da SkinnedMesh/container.
- **Retarget:** removido descarte de `rotation`/`scale`; quaternions são convertidos para o bind pose do alvo (`base.q * (srcBind⁻¹ * srcQ)`), trilhas de posição do osso raiz são reescaladas pela proporção entre bind de origem/destino, e o "pre-roll" dos FBX é subtraído dos tempos. Duração do clipe passa a ser o intervalo real dos keys (não um teto fixo), e a amplitude é normalizada para o viewport.
- **Resultado:** Heavy Punch no Hooded Rogue produz rotações reais de braço (até ~0,64 rad) e perna (~−0,50 rad), com crossfade e 0 erros.

### 4.51 v5.2.3 — Postura ereta, arma no peito e CALIBRAR limpa
- **Hips travado:** no retarget, pitch/roll do osso raiz são limitados a ±0,22 rad, deslocamento Z do Hips é fixado no bind e X/Y ficam dentro de ±0,06 m — personagem corre e golpeia em pé, sem tombar.
- **Arma:** encaixe no peito/mão a ~1,15 m de altura mundial (`weaponWorld≈[-0,18, 1,08-1,21, -0,23..-0,30]`), à frente do tronco e alinhado ao eixo frontal, sem atravessar costas/quadril.
- **CALIBRAR:** para skins `character`, `🎬 ANIMAÇÕES DO ANIMPACK` é movido para o topo da aba e o painel de mecânica de Prop Estático é oculto; para outras categorias a ordem padrão é restaurada.

### 4.52 v5.2.4 — Orientação do personagem remoto
- Personagens remotos (esqueleto nativo, GLB auto-rigado e GLB com ossos reais) agora usam a **mesma convenção da câmera**: `rotation.y = -dir - π/2`. Antes era usado apenas `-dir`, deixando o jogador de lado (desvio de 90°) para os outros clientes.
- Novo ajuste **FRENTE DO MODELO (°)** na CALIBRAR (`frontYaw`): gira a geometria bakeada antes do cálculo dos pesos/caixa, permitindo alinhar modelos exportados com frente em +X/+Z ao eixo dianteiro do motor. Salvo no servidor e aplicado no lobby, palco e multiplayer.
- Validação: com `dir=0`, esqueleto remoto em `-1,571` rad (esperado `-1,571`); com `dir=1,1`, `-2,671` rad (esperado `-2,671`), 0 erros.

### 4.53 v5.2.5 — Assets reais integrados (wiki r/rpg_brasil)
- **Ícones:** 15 SVGs do [game-icons.net](https://game-icons.net/) (CC BY 3.0, Lorc/Delapouite) em `assets/icons/` — mira, fuzil, capacete, granada, cofre, save, operador, bússola, engrenagem, correr, andar, fogo, gota, escudo, medkit. Aplicados na ribbon do Estúdio e em HUD (rede, zona segura, esquadrão, mochila, cofre).
- **Áudio:** 7 arquivos CC0/domínio público do Wikimedia Commons em `assets/audio/` — tiro, sons de guerra, passos, grito de dor, ambiente, clique, recarga. Ligados a `sfx.shoot/hurt/reload/click` e `soundAt('shot'|'impact'|'step')`; ambiente toca em loop no início da incursão, com volume atrelado às Configurações.
- **Fonte:** Oxanium (SIL OFL 1.1) auto-hospedada em `assets/fonts/`, aplicada como `--tactical` na barra do Estúdio e em labels/títulos do HUD. Bangers continua no logo.
- **Créditos:** `assets/CREDITS.md` registra origem, autores e licença de cada arquivo. Apenas licenças verificadas foram baixadas; FreePD está fora do ar e fontes com licença por imagem (Getty/RISD/Yale/rawpixel) foram ignoradas.
- Servidor passa a servir `.ogg`, `.wav`, `.ttf`, `.woff2`.

### 4.54 v6.0.0 — Babylon.js como motor principal
- `index.html` carrega `babylon.js` e `babylonjs.loaders.min.js` via CDN; Inspector é injetado sob demanda. Cache-bust `?v=6.0.x`.
- `src/babylon.js` cria Engine/Scene/UniversalCamera, conversão única `worldToBabylon(x,mapY,h) = (x,h,-mapY)`, IBL `.env`, Hemispheric+Directional com `ShadowGenerator` PCF, `DefaultRenderingPipeline` (Bloom/ACES/FXAA/Sharpen), fog EXP2, terreno VertexData com cores por bioma e textura PBR procedural, instâncias de props, anel da Safe Zone, viewmodel com mãos e laser.
- Servidor, `shared.js`, `maps/default.json`, `assets/skins/`, `AnimPack/` e todas as rotas permaneceram inalterados — sincronização de rede continua a 20 Hz.
- Gizmo nativo (`GizmoManager`) com modos posição/rotação/escala/bounds e snap; botão 🛠️ INSPECTOR abre `scene.debugLayer.show({embedMode:true})`.
- **Limitações conhecidas desta entrega:** o upload de FBX do AnimPack não é suportado pelo Babylon SceneLoader; os clipes continuam sendo usados como fallback procedural, e `retargetAnimationGroup()` só é aplicado quando o GLB traz `AnimationGroup`+`Skeleton`. Pré-visualizações antigas do Lobby/Oficinaainda usam fallback. Conversão completa dos assets auxiliares é incremental.

### 4.55 v6.1.0 — AnimPack GLB, cena rica e previews Babylon
- **Conversão automática:** servidor converte 7 clipes essenciais (`idle`, `run`, `walk`, `jump`, `attack`, `crouch`, `death`) de `AnimPack/*.fbx` para `AnimPack/.cache/*.glb` no boot, usando o binário oficial [FBX2glTF](https://github.com/godotengine/FBX2glTF) em `tools/fbx2gltf/` (BSD-3 + licença Autodesk FBX SDK incluída na pasta). `GET /api/animpack` passa a devolver o mapa `glb` com as URLs.
- **Retarget real:** `src/babylon.js` carrega cada GLB convertido com `SceneLoader.ImportMeshAsync` e aplica `animationGroup.retargetAnimationGroup(skeleton)` com `enableBlending=true` e `blendingSpeed=0.14` nas skins com esqueleto.
- **Visual:** sky gradient via `BABYLON.Layer`, terreno PBR com ruído 512×512 e `roughness=.85`, vegetação em `thinInstance`, poeira por `ParticleSystem`, shadow PCF e backFaceCulling desligado nas skins.
- **Previews:** Lobby e Palco da Oficina usam mini-`BABYLON.Engine` com `ArcRotateCamera` (arrastar/zoom) e pipeline própria — o Hooded Rogue aparece inteiro e texturizado no palco.

### 4.56 v6.2.0 — Conversão FBX autônoma e ilimitada
- O boot passa a converter **todos** os `.fbx` de `AnimPack/` (inclusive subpastas) para `AnimPack/.cache/*.glb`, com fila assíncrona e status em `GET /api/animpack` (`fbx`, `glb`, `status`).
- Novo `POST /api/animpack/upload`: qualquer `.fbx` enviado pela Oficina é salvo, convertido com FBX2glTF e devolvido com relatório extraído do GLB (ossos, animações, materiais). `+ IMPORTAR` detecta `.fbx` e usa esse fluxo automaticamente.
- Novo `POST /api/animpack/convert` (`all:true`) converte/rec converte o pacote inteiro sob demanda; botão na seção AnimPack da Oficina.
- `src/babylon.js` carrega todos os GLBs convertidos em `ANIM_GROUPS` no boot e aplica `retargetAnimationGroup()` com blending nas skins com esqueleto — sem recarregar por skin.

### 4.57 v6.3.0 — Reforma cirúrgica do Estúdio Babylon
- **Hotbar removida:** 9 slots antigos e o atalho 1–9 foram eliminados; criação/seleção passa pelo Explorer, Oficina e botão + MAPA. `#fx` é oculto em `studio-mode`.
- **Palco escuro:** mini-scene Babylon com `clearColor=(0.035,0.05,0.08,1)`, fundo CSS `#0f172a`, luz ambiente 0.65 e sem Bloom — modelo nítido sobre o grid.
- **Blocos texturizados:** materiais PBR por categoria (concreto/metal/madeira/asfalto/gelo) com `DynamicTexture`, `bumpTexture` e `roughness=0.82`, agrupados por tipo em instâncias. Céu com `SkyMaterial` oficial (`babylonjs.materials.min.js`).
- **Categorias isoladas:** `PROPERTY_FIELDS` reescrito; cada categoria mostra exclusivamente seus campos, e `applyCategoryVisibility()` oculta AnimPack/mechânica/encaixe de arma conforme o tipo. `categoryFields` ficou apenas na aba CALIBRAR.
- Observação: pacotes externos (Khronos/Quaternius/KayKit/Kenney) **não** foram baixados nesta entrega — a reforma priorizou corrigir os bugs visuais e a separação dos formulários; novos assets exigem verificação de licença antes da importação.

### 4.58 v6.4.0 — Validação de catálogo, lobby tático e mundo procedural
- **Validador assíncrono:** `src/asset-validator.js` faz parse do cabeçalho GLB (magic/versão/tamanho/chunk JSON) e reporta malhas, ossos, animações e materiais antes de liberar o item. `preloadAllSkins()` usa o validador; itens inválidos ficam marcados e fora do catálogo do Lobby.
- **Prévia/câmera:** mini-engine Babylon com `clearColor` escuro, `getHierarchyBoundingVectors()` para auto-enquadramento, `ArcRotateCamera` com zoom/arraste, luzes dedicadas e `setAnim()` via `retargetAnimationGroup()`. FOV suave no ADS, `minZ/maxZ` revisados e pitch aplicado aos ossos Head/Spine/Chest após animações.
- **Lobby 3 colunas:** esquerda (perfil/sala/esquadrão), centro (palco 3D + poses Idle/Run/Attack + cards de skins), direita (arsenal/forja/contratos). Controles PBR (primária/secundária/metálico/rugosidade) persistidos em `rp-pbr`.
- **Assets CC0:** 3 modelos Kenney via `shorepine/kenney` (blaster, rocha, árvore) validados e registrados; `cc0_blaster` vira arma funcional em `config/custom-weapons.json`; créditos em `assets/cc0/manifest.json` e `assets/CREDITS.md`.
- **Terreno:** `shared.js` agora usa fBm determinístico com seed `0x5eed1337`; Babylon pinta por altitude/inclinação (vale, encosta rochosa, pico claro) e o mapa padrão ficou só com balizas/pickups (9 objetos).

### 4.59 v6.4.1 — Ajustes de acabamento
- Cabeçalho do relatório atualizado para v6.4.0/6.4.1 e build 29/11/2026 (antes ainda indicava 3.9.0).
- Miniaturas WebP geradas offscreen pela mini-scene Babylon (`Tools.CreateScreenshot`, 128×128) e guardadas em `rp-skin-thumbs`; cards do Lobby passam a usar a imagem renderizada em vez do SVG fallback.
- Vegetação CC0 (`assets/cc0/tree.glb`, `cliff-rock.glb`) carregada e espalhada por `thinInstance` com seed determinística, respeitando a Safe Zone e a altura fBm.

### 4.60 v7.0.0 — Arquitetura modular, HTML5 semântico e Lua sandboxed
- **Modularização:** `script.js` vira orquestrador com `window.__RP_STATE=G` e carrega 9 módulos ES (`src/core/{state,loop}`, `src/combat/ballistics`, `src/ui/{lobby,hud}`, `src/studio/{explorer,properties,workshop,calibrator}`). Servidor extrai `server/db.js` (SQLite/cofre), `server/rooms.js` (spawn), `server/combat.js` (dano/direção) e `server/routes.js` (CORS/nomes). Rotas e multiplayer 20 Hz permanecem intactos.
- **Build:** `npm run check` (`tools/check-all.js`) valida 33 arquivos JS; `npm run build` (`tools/build.js`) gera `version.json` com `stamp` e reescreve cache-busting (`?v=7.0.0&b=<stamp>`) no `index.html` e nos imports dinâmicos.
- **HTML5:** `<dialog>` nativo para o Lobby, o painel 📜 SCRIPTS LUA e a troca obrigatória de chave em `admin.html`, `<template>` para clonar cards/linhas com `textContent` (sem concatenação HTML/XSS), `<main>/<header>/<section>/<aside>`, `manifest.webmanifest` PWA fullscreen e `src/workers/terrain-worker.js` pré-calculando o fBm em `Float32Array` fora da thread principal.
- **Lua:** Fengari local (`vendor/fengari.js`) com `os/io/require/package/debug/loadfile/dofile/collectgarbage` bloqueados, hook de contagem e API segura `rp.get_player`, `rp.give_reward`, `rp.broadcast_toast`, `rp.spawn_airdrop`, `rp.get_terrain_height`. Scripts em `scripts/lua/{gamemode_robrun,events_airdrop,weapons_modifiers}.lua`, listados por `GET /api/lua`, recarregados por `POST /api/admin/lua/reload` e editados/executados no painel do Estúdio. Loop infinito é abortado pelo limite de instruções.
- **Preservação:** Babylon.js, AnimPack GLB, assets CC0, Estúdio por categorias, SQLite e `ADMIN_KEY=123` com troca obrigatória seguem operacionais.

### 4.61 v7.1.0 — Rebuild do Rataria Studio e micro-automações
- **Studio modular:** `src/studio/index.js` injeta contexto e inicializa `explorer.js`, `properties.js`, `workshop.js`, `calibrator.js`, `lua-console.js`, `drafts.js` e `context.js`. `script.js` mantém apenas delegações finas em `renderExplorer()`/`renderProperties()` e o fallback legado.
- **Ergonomia:** barra fixa com estado de publicação (`studioSaveState`), botão ↺ RASCUNHO, seletor 🎥 Voo Livre / 🌀 Órbita / ▶ Jogar Aqui (F5) e feedback visual no publish. Explorer com busca instantânea, filtro por categoria, pastas colapsáveis, seleção múltipla Shift/Ctrl e ações em lote (ocultar, travar, duplicar, solo, normal). Properties com scrubbing por alça ⠿, resets `0,0,0`/`1.0` e preview `⬚ BOUNDS` via `BABYLON.showBounds()`.
- **Palco:** luzes key/fill/rim no mini-engine, grid 1 m, silhueta de referência 1,75 m e captura WebP automática de miniaturas faltantes (`src/studio/workshop.js`) ao abrir Lobby/Oficina ou salvar um ativo.
- **Auto-snap:** ao colar/duplicar props, a base é ajustada a `getSurfaceHeight(x,z)`; atalho **Alt+G** e botão ⌁ aplicam o snap à seleção. `calibrator.js` também alinha `rotX/rotZ` à normal do terreno.
- **Rascunho:** `drafts.js` salva a cada 15 s em `rp-map-draft`, sinaliza alterações não publicadas e oferece restauração manual sem sobrescrever o mapa publicado.
- **Lua Console:** histórico de 30 execuções e autocomplete da API `rp.*` (`<datalist>`), execução por Ctrl+Enter.
- **Build:** `tools/build.js` agora relata GLBs órfãos em `assets/skins/` e `assets/cc0/` e grava o resultado em `version.json`.

### 4.62 v7.2.0 — Auditoria de coerência e Ajuda Interativa
- **Auditoria (antes de escrever):** `showHelpModal()` usava `innerHTML` estático e continha afirmações falsas na v7.2.0 — hotbar `1–9` de props (removida na v6.3.0), `G` descrito como snap, e `Three.js 3D` no Lobby. Nada disso permanece.
- **Simplificações aplicadas:** duplo clique no card de skin equipa; 🔗 copiar link também na Pausa; botão ▶ TESTAR NO JOGO AGORA aparece após salvar ativo; botões de Estúdio/Oficina/Teste sempre visíveis e com feedback de login Admin; badges `[F5]`, `[Alt+G]`, `[Ctrl+Enter]`, `[Ctrl+Shift+A]` nos controles.
- **Câmera Órbita real:** `setStudioCamera('orbit')` ativa uma `ArcRotateCamera` no Estúdio; `game` restaura a `UniversalCamera`. Antes a opção apenas desligava o freecam.
- **Central de Ajuda:** `src/ui/help.js` substitui os tópicos antigos por `<dialog id=helpModal>` com 5 abas (Primeiros Passos, Controles, Studio, Oficina, Lua/Admin), busca por atalho/botão/fluxo, tabelas e exemplos renderizados por `<template>` + `textContent` (sem HTML concatenado). Abertura por `[F1]`, `[?]` do Lobby e `[?]` de cada painel; fechamento por `[ESC]`.
- **Micro-tutoriais:** banner “Primeira vez aqui?” no Lobby e no Estúdio, com tour guiado de 3 passos que destaca elementos reais (`skinCatalog`, `lobbyPreview`, `inviteBtn` / `explorerTree`, `propertiesBody`, `editorPublishTop`); `rp-help-seen` no `localStorage` evita repetição.
- **Revisão cruzada:** cada linha das tabelas foi comparada aos listeners reais (`keydown`, `mousedown`, `wheel`, Studio e Lua) — nenhum atalho removido ou função inexistente é prometida.

### 4.63 v7.3.0 — Táticas Lua, pipeline de assets, grid espacial e testes
- **Granadas & equipamento:** `[X]` lança Fragmentação (6 s) e `[Shift+X]` Fumaça/Pulso (9 s), com botões 💥/💨 no HUD e contador de recarga. Servidor valida origem, distância (2–28 m), Safe Zone e cooldown; dano em área com queda por distância e slow de 5 s em mobs. `scripts/lua/tactical_abilities.lua` expõe `rp.spawn_projectile` e `rp.area_damage` com raio/fuso/dano configuráveis.
- **Eventos dinâmicos:** `tickWorldEvents()` alterna a cada 90 s entre TEMPESTADE DE CINZAS (fog 0.014, luz ambiente reduzida, +25% XP na extração) e SINAL DE SOBRECARGA (hotspot no anel de 7 m + guarda de 3 mobs). `scripts/lua/world_events.lua` documenta e anuncia via `rp.broadcast_toast`; o Babylon interpola suavemente `fogDensity` e intensidades hemi/sun.
- **Pipeline de assets:** `assets/inbox/` + `tools/asset-pipeline.js` watcher idempotente (SHA-256 em `.hashes.json`), valida GLB, converte FBX com FBX2glTF, classifica a categoria pelo nome, move para `assets/skins/` e grava `.json`. `tools/build.js` executa o pipeline e auto-repara metadados órfãos antes da auditoria (3 reparos na primeira execução).
- **Rede:** `server/spatial.js` (hash grid 16×16 m) indexa jogadores, mobs, chefes, entidades, veículos, corpos, cofres e OBBs; usado em `rayTarget()` (broadphase do hitscan), `nearestPlayer()` (aggro) e no filtro de interesse de 120 m dos snapshots. Grid reconstruído a cada tick de 20 Hz.
- **Testes:** `npm test` (`tools/smoke-test.js`) valida 5 endpoints HTTP, admin auth, VM Lua real (script válido, loop infinito e `os` bloqueados por hook de 150.000 instruções), 2 clientes WS na mesma sala com Safe Zone isolada e boot headless do navegador com F1 + `[X]` e 0 erros. `tools/lua-vm.js` reusa o mesmo Fengari do navegador com shim `window`.

### 4.64 v7.3.1 — Correção de acesso e palco de importação
- **Acesso Admin rígido:** botões de Estúdio/Oficina/Teste começam ocultos; apenas 🔑 ADMIN fica visível no Lobby. `validateAdminSession()` revalida a chave do `sessionStorage` via `POST /api/admin/auth` antes de liberar `body.admin-session`; CSS `body:not(.admin-session) #editorScreen/#studioWorkshop/#luaDialog{display:none}` barra qualquer tentativa de exibição. `openEditor()`, `openWorkshop()`, `CINZA.editor()`, `Shift+P`, `F5` e `?editor=1` exigem sessão validada; ao perder a validação, a interface é recolhida.
- **Preview FBX:** novo `POST /api/animpack/preview-fbx` (admin) converte um FBX temporário com FBX2glTF e devolve o GLB; `ANALISAR ARQUIVO` (e a seleção do arquivo) já carrega o modelo no palco Babylon escuro, enquadrado com grid e silhueta. `Tree.fbx` gerou prévia de 4.870.716 bytes e 6 malhas na mini-scene.
- **Palco consistente:** `assetPreviewCanvas` e `previewCanvas` usam `clearColor (0.035, 0.05, 0.08, 1)` em todas as abas; `frameAssetPreview()` foi migrado de Three.js/Canvas bege para `showPreview()` Babylon com Blob URL e plugin `.glb`. Corrigido também o vazamento de contexto WebGL: `CubeTexture.env` agora é criada na cena preview correta.
- **Poses isoladas:** botões PARADO/CORRENDO/ATIRANDO/AGACHADO/MOSTRAR OSSOS ficam em `#stagePoseBar`, visíveis somente quando a categoria é PERSONAGEM / MOB; prédio, arma e veículo ocultam a barra.
- **Central de Ajuda:** textos de acesso e importação atualizados para refletir o gate e a prévia automática.

### 4.65 v7.3.2 — Reforma da `1. GALERIA`
- **Cards escuros:** `refreshSkinGallery()` agora delega a `src/studio/workshop.js`; os cards usam `#162033`, borda `#26354d`, texto `#e2e8f0` e destaque ciano `#38bdf8` no selecionado, via `<template id=tplWorkshopSkinCard>` + `textContent` (sem HTML inseguro).
- **Miniaturas reais:** ícone genérico substituído pela WebP do `Tools.CreateScreenshot` (`rp-skin-thumbs`); se faltar, `generateMissingThumbs()` entra em fila ao abrir a galeria ou trocar o filtro e atualiza o `<img>` do card em vivo, sem recarregar a lista.
- **Badges técnicos:** categoria (👤/🗺️/🔫/🚗/📦), 🦴 RIGGED ou 🎬 ANIMADA(N) ou 🗿 ESTÁTICA, 🎨 PBR e contagem de triângulos (`624k tris`). Dados vêm de `asset-validator.js` (que agora também soma triângulos dos accessors) e de `skinAudit`.
- **Auto-seleção:** ao abrir a Oficina na galeria ou trocar a Área, o primeiro item válido **com GLB** é carregado no palco escuro; clicar em um card troca o modelo e inicia `Idle`/`Run` quando há animação/AnimPack.
- **Cache-busting unificado:** `tools/build.js` agora reescreve `?v=7.3.2&b=<stamp>` em todos os módulos de `src/studio/`, eliminando instâncias duplicadas de `context.js` que impediam o acesso da galeria ao estado.
- Proteção `body.admin-session`, preview FBX, Babylon, 20 Hz, Lua e F1 permanecem intactos.

### 4.66 v7.4.0 — Mapa Ceossain e edição rápida no Estúdio
- **Anexo analisado:** `52-ceossain-terrain-.rar` contém apenas `tech.c4d` (20.246.891 bytes), um projeto Cinema 4D. Não há exportador C4D instalado (Blender/SDK ausentes) e o Babylon não lê `.c4d`; a conversão exata da malha/texturas não foi possível. Para importar o modelo original, é necessário exportar `.glb`/`.fbx` + texturas do C4D.
- **Preset implementado:** `maps/ceossain.json` (45 objetos) gerado por `tools/make-ceossain-preset.js` com seed fixa: 6 balizas de extração, 3 pickups, 22 árvores e 14 rochas, todas com `z` calculado por `shared.terrainHeight()`. `propMaterial()` ganhou o tipo `rocha` para encostas cinzentas.
- **Atalhos na barra:** 🌄 CEOSAIN aplica o preset ao Estúdio sem publicar; ⚙️ ARMAS abre o editor das armas já existentes (cards com ⚙️ individual que abre o estande); ⚙️ OPERADORES abre a galeria filtrada para `character`, com ⚙️ em cada card para calibrar.
- **Módulo:** `src/studio/quick-edit.js` (contexto injetado) integrado à facade do Studio; todos os botões respeitam `body.admin-session`.

### 4.67 v7.4.1 — Auditoria de skins em todos os jogos/modos
- **Jogos auditados:** `index.html` (Lobby/Campo, Demo, Estande, Estúdio/Oficina), `admin.html` (sem sistema de skin 3D) e `piloto-rpg.html` (projeto base Canvas 2D, usa apenas paleta `PAL.skin`, fora do pipeline GLB). Nenhuma alteração foi feita no piloto.
- **Skin de arma (bug crítico):** `applyWeaponSkinModel()` retornava cedo porque exigia `T3.THREE`. Agora chama `setWeaponSkin()` no Babylon: carrega o GLB no `viewRoot`, oculta o cubo/barrel padrão, aplica pos/rot/scale do binding, faz transição suave para `adsPos` e usa token atômico para descartar cargas antigas.
- **Skins nativas do Lobby:** `ghillie/neon/iron/veteran` não tinham URL e deixavam o palco vazio. `showNativePreview()` cria um mannequin PBR colorido (corpo/cabeça/membros/ombros) no mesmo palco escuro com grid/silhueta; também é usado no auto-preview da galeria.
- **Skins de entidades remotas:** `updateEntities()` agora compara `root.metadata.skinId` com a skin atual e recarrega quando o jogador troca de operador, em vez de manter o GLB antigo para sempre.
- **Precificação unificada:** `skinPrice()` no servidor lê `SKIN_PRICES`, `assets/skins/*.json` e `skinList()`. Skins importadas com `price:0` (ex.: `skin_hooded_rogue`) agora são aceitas no join e na compra, em vez de revertidas para `ghillie`.
- **Validação:** arma com binding `czbren2` renderizou no viewmodel (default oculto); preview nativo com 7 malhas; equipar Hooded Rogue persistiu `player.skinId`; cliente WS com `skin_hooded_rogue` apareceu no Babylon como `entitySkins p3`.

### 4.68 v7.4.1-p1 — Estabilização do motor Babylon.js (pin 9.38.0)
- **Engine/loaders fixados:** `index.html` passou a carregar `https://cdn.babylonjs.com/v9.38.0/babylon.js` e `https://cdn.babylonjs.com/v9.38.0/loaders/babylonjs.loaders.min.js`. O CDN "latest" era mutável: em 29/11/2026 a URL sem versão servia 8.941.169 bytes (hash `C0A6EF67…89DD`), enquanto o release `v9.38.0` servia 8.938.250 bytes (hash `891CD2D2…486E`), ambos reportando `Engine.Version = 9.38.0`.
- **Materiais preservados:** `vendor/babylonjs.materials.min.js` é byte-a-byte `babylonjs-materials@9.38.0` (SHA-256 `2FEACF43…952E`), compatível com engine/loaders fixados.
- **Inspector fixado:** `src/babylon.js` carrega `https://cdn.babylonjs.com/v9.38.0/inspector/babylon.inspector.bundle.js` sob demanda.
- **Verificação no boot:** `initBabylon()` compara `B.Engine.Version` com `EXPECTED_BABYLON='9.38.0'`, emite `console.warn` em divergência (sem bloquear) e expõe `engineVersion`/`expectedEngine`/`engineMatch` em `debug()` (visível em `CINZA.babylon()` e no F3).
- **Mensagem de falha:** o boot agora informa `WebGL/Babylon.js é obrigatório` em vez de citar Three.js.
- **Compatibilidade:** Three.js não foi removido; armas, materiais, terreno, HUD, mobs, multiplayer e banco não foram alterados.
- **Validação:** `node --check` 46 arquivos do projeto + 2 cópias de backup = 48, 0 falhas; smoke isolado (servidor em porta 3201, banco novo) 22/23, com a mesma falha flaky observada na linha de base isolada em `Browser skin de arma no viewmodel` (timing do `preloadAllSkins`), 0 erros de console.

### 4.69 v7.4.1-p2 — Normalização de armas GLB (czbren2 / AR-7)
- **Normalizador Babylon:** `setWeaponSkin()` em `src/babylon.js` usa um wrapper (`weaponSkinWrapper`) com pos/rot/scale **absolutos**; o modelo filho nunca é escalado — idempotente e sem aplicação duplicada. Novo modo explícito `scaleMode:"normalized"` com `length` (comprimento de referência, m) e `lengthScale` (multiplicador extra). Sem `scaleMode`, o legado é idêntico ao anterior.
- **czbren2:** dimensões medidas 0,6367 × 1,8638 × 4,6274 m (maior eixo Z). Binding da AR-7 migrado para `scaleMode:"normalized"`, `length:0.55`, `lengthScale:1` e `rot:[0,0,0]` — o cano (material “front”) já aponta para +Z no Babylon; o maior eixo **não** determina a direção (orientação é sempre manual via `rot`). `scale:0.6` foi preservado no arquivo (ignorado no modo normalizado). Runtime medido: `maxLength=0.55 m`, cano (`Plane.015`) em `frontZ +0.735` à frente da câmera, sem erros.
- **Servidor:** `POST /api/weapon-skins` preserva `scaleMode/length/lengthScale` em saves da UI que não os enviam (merge com o binding existente); bindings legados inalterados.
- **Medição:** `weaponMeasure()` exportado e exposto em `debug()` (F3 e `CINZA.babylon()`) — dimensões finais, frente/trás no espaço da câmera e projeção em pixels.
- **Pendências:** com `pos.y=1.22` (valor editado via Studio antes desta etapa) a arma fica acima do viewport (projeção em pixels y −2127 a −362); a referência medida com `pos.y=-0.22` enquadra corretamente (pixels 759,398 → 1103,903). Ajustar Y no estande ou autorizar o ajuste.
- **PM2:** `ratariapvp-server` reiniciado com `--update-env`; `GET /api/weapons` confirma o novo binding em produção.

## 5. Diagnóstico em tempo real

- Tecla `F3` abre o painel “Diagnóstico de campo” com telemetria viva: versão/build, modo, FPS, tempos de update/render, renderizador ativo, raios, draw calls, triângulos GL, inclinação da câmera, resolução interna, qualidade, entidades, setor, posição, vida, nível, progresso, áudio, ponteiro, memória JS e erros capturados.
- O painel também lista os sistemas (pronto / simulado / planejado) e o changelog.
- A telemetria inclui vértices de personagem e o total de triângulos GL (parede + piso + personagens).
- API de inspeção e teste disponível no console: `CINZA.diag()`, `CINZA.glDebug()` (inclui `charVerts`), `CINZA.demo('nox')`, `CINZA.tick(segundos)`, `CINZA.teleport(x,y)`, `CINZA.give({level,cores,credits})`, `CINZA.quality('baixo')`, `CINZA.renderer()`, `CINZA.setRenderer('canvas')`, `CINZA.pitch(0.3)`, `CINZA.openDiag()`, `CINZA.openMap()`, `CINZA.entities()`, `CINZA.snapshot()`, `CINZA.editor()`, `CINZA.closeEditor()`, `CINZA.place()`, `CINZA.remove()`, `CINZA.publish()`, `CINZA.importOBJ()`, `CINZA.models()`, `CINZA.objects()`, `CINZA.pickups()`,
`CINZA.net()` (inclui sala/estado/rodada e estatísticas), `CINZA.connect()`, `CINZA.fire()`, `CINZA.save()`, `CINZA.reset()`, `CINZA.mode()`.
- Botão “Copiar relatório JSON” copia um snapshot completo.

---

## 6. Testes executados e evidências

| Teste | Resultado |
|---|---|
| `node --check script.js` | OK — nenhum erro de sintaxe |
| Carregamento da página em navegador Chromium | Sem erros no console; título e HUD presentes |
| Inicialização do modo demo contra Colosso | Chefe engajou, barra apareceu, HP caiu de 2200 → 1782 em 1,6 s |
| Combate automatizado por 14 s contra Rainha Nox | Sem exceções; 13 projéteis e 90 partículas ativos; memória ~9,7 MB |
| Derrota de chefe | Drop de núcleo, XP e créditos concedidos; `bossKills.colosso = 1` gravado |
| Recarregamento da página | Progresso restaurado do `localStorage` (NV 3, 1 núcleo, 374 créditos) |
| Troca de arma e pausa por teclado | `Digit2` → Corta-Cinzas 12; `Escape` → modo `paused` com menu visível |
| Mapa e diagnóstico | Mapa com 5 arenas, obeliscos, bots e waypoint; painel F3 com telemetria preenchida |
| Feed de eventos | Canais corrigidos para `[SIS]` / `[MUN]` / `[GUE]` / `[LOOT]` após teste de DOM |
| Overlay de menu em viewport baixa | Ajustado para rolagem e layout mais compacto |
| Inicialização do WebGL 3D | `glReady = true`, 36 sprites no atlas, ~10,6 mil triângulos de parede, sem erros de shader |
| Renderização 3D do Colosso e da Rainha Nox | Chefes, paredes com face superior, piso texturizado e céu em shader visíveis; depth buffer ocluindo corretamente |
| Inclinação da câmera (pitch) | `CINZA.pitch(0.45)` inclinou a visão para o céu; telemetria confirmou 0,45 rad |
| Alternância de renderizador | `?render=canvas` e botão `RENDER` na pausa restauram o raycasting 2D com arma/mira na camada `#fx` |
| Painel F3 em 3D | Exibe `3D WebGL`, triângulos GL, pitch e contadores de draw call |
| Modelos low-poly do Colosso, Tirana Glacial e Rainha Nox | Cabeça, olhos, braços, pernas, ombreiras, coroa e arma visíveis; paletas por chefe; 0 erros |
| Animação hierárquica | Juntas com matriz local/pai, poses por papel e ataque com `atkAnim`; sem skinning |
| Hitboxes verticais | Tiro com pitch relevante e rastro ajustado à altura do impacto |
| Fallback 2D após mudança | `?render=canvas` continua usando billboards e HUD na camada `#fx`, sem erros |
| Heightmap e malha de terreno | Dunas e elevações nas bordas visíveis; paredes assentadas no terreno; normais por diferença finita |
| Pulo e gravidade | `Espaço` elevou o jogador de z≈1,01 para z≈2,29 e a gravidade o trouxe de volta a z≈1,45; `vy` zerado ao aterrissar |
| Lobby | Estado inicial `lobby`; nome `KRAIT` e modelo `batedor` aplicados ao iniciar; sem erros |
| Entidades serializáveis | `CINZA.snapshot()` retornou 54 entidades com `{id, kind, x, y, z, yaw, pitch, animState, hp, vy, modelId}` |
| Caminhos relativos | `index.html` usa `./script.js`, `./shared.js`, `./piloto-rpg.html` e `./DIAGNOSTICO.md`; config nginx incluída |
| Servidor autoritativo | `GET /health` retornou `{"ok":true,"players":0,"mobs":8}`; 20 snapshots/s |
| Duas abas conectadas | IDs `p1` e `p2`; cada cliente recebeu 9 entidades remotas (outro jogador + 8 mobs) e exibiu `ONLINE` |
| Interpolação remota | Posições/yaw suavizados em 60 FPS a partir de snapshots a 20 Hz |
| Predição de tiro | `CINZA.fire()` enviou origem/direção; servidor validou e broadcastou `hit`/`miss` sem erros |
| Terreno compartilhado | Cliente e servidor usam o mesmo `shared.js`; sem divergência de altura |
| Salas isoladas | 3 abas: `arena1` com 2 jogadores (10 entidades remotas) e `outro` com 1 (9 remotas); `/health` reportou `rooms:3, players:3` |
| Ciclo de rodada | Com `ROUND_TIME=8/WAIT_TIME=2/END_TIME=4`: `WAITING → ACTIVE → ROUND_END` com overlay e placar, depois `ACTIVE` rodada 2 |
| IA autoritativa | Chefe e mobs perseguem/atacam no servidor; clientes recebem apenas posição, HP e `animState` |
| Rate limiting | Flood de 200 inputs + 100 tiros em um socket descartado sem derrubar o processo; `/health` permaneceu OK |
| PM2/systemd | Arquivos `ecosystem.config.js` e `ratariapvp.service` incluídos |
| SQLite e token | `/health` reportou `sqlite:true`; `data.db` criado; token UUID em `localStorage` |
| API de salas/ranking | `/api/rooms` listou `geral 0/8` e `v0teste 1/8`; `/api/ranking` retornou o jogador `KRAIT` |
| Identidade persistente | Nome salvo no banco (`KRAIT`), estatísticas reenviadas no `stats` após reconexão |
| Áudio posicional | Web Audio criado no clique; listener atualizado com posição/forward da câmera; 0 erros |
| Endpoints de assets/mapa | `POST /api/models` gravou `test_car`; `GET /api/models` listou 3 vértices; `POST /api/maps` gravou 4 objetos em `maps/default.json` |
| Parser OBJ | Triângulo `v/vn/f` convertido em 9 posições, 9 normais e AABB `[-0.8,0,-0.8] … [0.8,1.6,0.8]` |
| Editor in-game | `?editor=1` abriu o construtor com fly-cam, ghost e 5 modelos disponíveis; clique posicionou objeto e publicação sincronizou |
| CORS local | Preflight `OPTIONS` tratado com `Access-Control-Allow-Headers: Content-Type`; POST do navegador funcionou |
| OBB rotacionado | Objeto 2×1 com yaw 90°: ponto (10.8, 10) fora, ponto (10, 10.8) dentro; colisão acompanha a rotação |
| ADMIN_KEY | Com `ADMIN_KEY=segredo`: POST sem chave → `unauthorized`; com `x-admin-key` → `ok` |
| Pickups publicados | Mapa com `pickup_health` em (60,60); cliente conectado listou o pickup com `mapSpawn:true` |
| Armas por classe | Lobby com modelo `batedor` iniciou com `VESPER-9` e classe `BATEDOR` |
| Importação de `Tree.fbx` | FBX 7.7 binário (4,8 MB) convertido para 10.468 triângulos, 94.212 posições, AABB normalizado, ~90 ms |
| Multi-formato | Parsers de OBJ, glTF, STL e JSON validados pelo mesmo pipeline `finalizeMesh`; modelos publicados aparecem no seletor do servidor |
| Three.js ativo | `renderer=three`, `renderer.info`: 14 calls e ~47,7 mil triângulos com sombras em 512 px; sem erros no console |
| Fallback preservado | `?render=canvas` continuou com 278 raios e 301 draw calls em 2D |
| Loaders oficiais | `OBJLoader` via `three/addons` converteu triângulo de teste; `Tree.fbx` pelo parser nativo gerou 10.468 triângulos com preview e AABB |
| Rebranding | Título, HUD, save `ratariapvp-v2`, `ratariapvp.service` e PM2 `ratariapvp-server` atualizados |
| Preview v2.1 | Arraste/zoom no canvas, silhueta de 1,75 m e edição de cor/escala/colisão antes do POST testados com `Tree.fbx` |
| Rob Run | Contrato `core` selecionado no lobby, mochila/cofre zerados recebidos no `join`, 1 baliza de extração listada |
| Extração | `CINZA.extract()` iniciou a contagem e o relatório de extração apareceu com bônus de contrato e estado do cofre |
| Estabilidade | Corrigido `ReferenceError` em `damagePlayer` durante dano de IA; servidor permaneceu saudável após extração |
| Skins SQLite | Migração `unlockedSkins` aplicada; compra de `iron` debitou 600 créditos e gravou `["iron"]` |
| Lobby/join | Catálogo com 4 skins, preview 3D e `skinId=iron` confirmado no snapshot após entrar na incursão |
| FBX Tripo | Arquivo binário 7.7 de 900 KB identificado como malha estática; suportado pelo parser nativo e pelo fluxo de skin importada |
| GLB Hooded Rogue | 21 MB, 3 texturas JPEG embutidas, upload binário autorizado gravou `.glb` + `.json`; lazily carregado no preview com `glbCache=1`, mixer ativo e 0 erros |
| Forja | Compra de `sight` debitou 2 núcleos, gravou `unlockedMods:["sight"]` e apareceu como equipada no lobby |
| Draco | `getGLTFTools()` agora importa `DRACOLoader` e configura o decoder path; GLB não comprimido segue carregando normalmente (regressão OK) |
| Touch | Controles adicionados e visíveis apenas em `pointer:coarse`; integrados ao movimento e tiro |
| Facções | Troca para `nomades` gravada no SQLite; `GET /api/factions` retornou 4 patentes e reputação |
| Airdrop/esquadrão | `AIRDROP_TIME=4` gerou queda em (37, 30.9) com `left≈57s`; dois clientes em `ESQ1` receberam o evento e o tiro entre aliados não gerou `hitConfirm` |
| Backup/admin | Backup forçado gravou `data-2026-11-27.db` e `map-2026-11-27.json`; `/admin` serviu a página e chave inválida foi rejeitada |
| Chat/ping | Dois aliados em `ESQ9` receberam `chat` e `ping3d` (`label=inimigo`); outsider não recebeu nenhum |
| Ranking semanal | `GET /api/ranking?window=week` respondeu com janela semanal e tabela `activity` criada |
| Skins por entidade | Upload GLB com `x-target-type=mob`, `x-target-id=scav`, escala 1.1 e hitbox 1.9 gravou `mob:scav` em `config/entity-skins.json` |
| Entidade customizada | `POST /api/entities` registrou `ladrao_teste` (150 HP, 3 vel, 18 dano, spawn 70/70); snapshot entregou a entidade ao cliente |
| Cliente v2.8 | Dois navegadores em `/fps/ws` receberam 11 entidades remotas, binding `mob:scav` e entidade customizada, sem erros |
| v3.0 visual | Terreno/PBR com texturas 512px, splatting, clima, vegetação, drones e luzes: 29 draw calls / ~48 mil triângulos, 0 erros |
| Segurança | 10 falhas de ADMIN_KEY com `cf-connecting-ip=9.9.9.9` bloquearam o IP por 5 min; rate-limit HTTP e WS ativos |
| Gunplay v3.1 | ADS por botão direito (FOV 66°→48°, sniper 39°), troca para M82 via `4`, disparo com recoil e zero erros no console |
| v3.2 desafios | `GET /api/challenges` retornou 3 metas (0/3, 0/5, 0/10); lobby exibiu as barras e M82 entrou em ADS 39° sem erros |
| v3.3 auth/editor | Sem login: editor oculto, `?editor=1` abriu modal. Com `123`: 4 abas, 4 cards de arma e 0 erros |
| v3.3 armas | Skin de arma (`skin_ar_test`) e `plasma_rifle` gravados em `config/weapon-skins.json` e `config/custom-weapons.json`; GET retornou 4 base + 1 custom |
| v3.3 estande | `ARMAS UPADAS / TESTAR` equipou a arma, disparou com munição infinita e ADS 48° ativo, sem erros no console |
| v3.4 arsenal | `plasma_rifle` comprada por 100 créditos e equipada; cofre caiu 500→400 e `equippedWeapon=plasma_rifle` persistiu |
| v3.4 preset F2 | Auto-Ajustar aplicou pos [0.25,-0.25,-0.5], rotY 1.57 e scale 0.25 ao viewmodel em tempo real, 0 erros |
| v3.5 grid/gizmo | `G` ligou a grade; mira em `crate_2`, `F` selecionou, `Ctrl+D` duplicou (32→33 objectos) e `Ctrl+Z` desfez (33→32), 0 erros |
| v3.5 hotbar/pincel/JSON | Hotbar com 9 slots; `R` girou 45°, pincel ON e exportação/importação de JSON disponíveis, 0 erros |
| v3.5 auto-fit GLB | Importado GLB de teste como `skin_arma_fit`; `Pivô na Empunhadura` aplicou scale 0,35 e rotY 1,5708, persistindo `fitPos`/`fitRot`/`fitScale` e miniatura WebP de 1251 bytes |
| v3.5 aplicar em 1 clique | Card "Skin arma_fit" → **APLICAR EM...** retornou "APLICADO" e gravou o binding `ar` = `{skinId:'skin_arma_fit',pos:[0.24,-0.22,-0.45],rot:[0,1.57,0],scale:0.25}` |
| v3.5 miniatura no Lobby | Seleção de `skin_arma_fit` no Lobby exibiu `<img>` com `data:image/webp;base64,...` |
| v3.6 ajuda (?) | Lobby e 4 abas abriram modais com 672–1089 caracteres; tabela de `.glb/.gltf/.fbx/.obj/.stl/.json` visível, 0 erros |
| v3.6 bounds/OBB | `rayOBB` acertou objeto assimétrico escalado 2,5× e yaw 45° a 8,94 m; `isSolidAt` passou a bloquear após `setMapObjects` |
| v3.6 headshot real | Entidade com bounds 0–4 m: `headY=3,12`; tiro a 3,5 m = headshot, a 1,0 m = corpo, a 5,0 m = erro |
| v3.6 veículo | `car` configurado como `vehicle` (maxSpeed 22, hp 650); enter → WASD moveu 43,00→49,12 (13,3 m/s) → buzina → exit, eventos `vehicleEnter/Horn/Exit` sincronizados |
| v3.6 tiro no OBB | Tiro contra `car_31` gerou `impact` em x=83,62/y=74,34 com `surface:'metal'` e HP do veículo 650→627, sem atravessar |
| v3.7 headshot/cadência | 6 tiros de M82 em sequência → **1 aceito** (cooldown correto); acerto no alto da hitbox gerou dano **176** (88×2), finito e sem corromper HP |
| v3.7 multiplayer 2 clientes | Movimento A replicado em B (78,00/85,00), `hitConfirm` + `damage` entregues, HP 77, 0 erros |
| v3.7 carga 60 clientes | 60/60 vivos, 0 ociosos, 10.252 snapshots em 10 s (~970/s, ~17/cliente), 0 erros — snapshot único por sala |
| v3.7 gzip | `GET /fps/script.js` com `Accept-Encoding: gzip` respondeu `Content-Encoding: gzip` |
| v3.7 loop do cliente | Navegador sem erros; `updateMs` 0,85 → 0,34 ms e `frameMs` 177 → 123 ms no mesmo cenário |
| v3.8 boot | Progressão 85% → 100% → `display:none`; dica visível e 0 erros no console |
| v3.8 pitch +0,5 | `aim.dir=[0,-0,878,+0,48]`; traçante do cano `[72,82,78,39,3,45]` → `[72,49,64,11,64]` (sobe 8,19 m em 14,39 m horizontais, ≈ tan 0,5) |
| v3.8 pitch −0,5 | `aim.dir=[0,-0,878,-0,479]`; traçante termina em `[72,5,76,64,1,59]` com `surface:'ground'` — impacto no ponto da cruz |
| v3.8 canvas | `?render=canvas`: `getAimRay()` fallback devolveu `[0,-0,878,+0,479]` para pitch 0,5, sem erros |
| v3.8 servidor | Raios com `dir=[0,1,0,0,995]` (cima) e `[0,1,0,-0,995]` (baixo) aceitos; `shot` emitido com origem 3,15,-sem zerar o eixo vertical |
| v3.9 3D único | `CINZA.renderer()` = `three`, `threeDebug` com 63 calls/50k tris; nenhum botão de render nem `?render=canvas`; boot 100% e 0 erros |
| v3.9 esqueletos | 51 rigs nativos criados, 15 visíveis; cada um com 19 ossos e `SkinnedMesh`, `chestX` variando por frame (pitch/respiração) |
| v3.9 laser/áudio | ADS ligou o laser (`visible:true`) e ao soltar desligou; `audioState()` = `running` já no Lobby |
| v3.9 tiro | Após remoção dos motores legados, tiro com pitch 0,5 ainda gera traçante do cano `[72,5,78,68,3,45]` → `[72,47,64,11,52]` |
| Rede 2 abas | `p1`/`p2` no mesmo room, spawns distintos (75,50/79,50 e 71,20/80,69), nomes `OPERADOR-1`/`OPERADOR-2`, 0 erros |
| Rede sync | A viu B mover, girar (yaw 1,10 / pitch 0,42) e atirar (`remoteShots=1`); B viu A mover 75,50→68,06/76,86 |
| PvP | Snapshot sem bots e sem chefes: apenas `player` + mobs (`scav`, `wraith`, `slag`, `golem`, `herald`) |
| Portas/túnel | `rataria.world/fps/health` 200 via Cloudflare→Apache 8080→Node 80; `wss://rataria.world/fps/ws` retornou `welcome`; `fps.rataria.world` redireciona 302 para a URL canônica |
| Convite | Dois navegadores, um em `rataria.world/fps/?room=amigos&squad=time1` e outro vindo de `fps.rataria.world` com o mesmo link, entraram em `amigos` e se viram (`ONLINE · 2 JOGADORES`, 21–30 ms) |
| Limite de IP | 20 IPs Cloudflare distintos: 20/20 conexões; mesmo IP: 16/20 (limite intencional) |
| v4.0.0 sintaxe | `node --check` OK em `server.js`, `shared.js`, `script.js` e todos os `src/*.js` |
| v4.0.0 visual | `CINZA.visualState()`: ACES (toneMapping 4), exposição 1,12, PMREM/environment ativo, composer+bloom ativos; Baixo → `direct`, Alto/Médio → `composer`; 0 erros WebGL |
| v4.0.0 gizmo | Editor: objeto selecionado, gizmo anexado, `V` ativa modo, `W/E/R` alternam translate/rotate/scale, Shift → snap ativo, botão de rampa aplica `mechanic.type='ramp'` |
| v4.0.0 física | Simulação em `shared.js`: rampa 3,2 → 7,39 m; degrau de 0,55 m transponível (`isSolidAt` falso no topo) |
| v4.0.0 online | Duas sessões via Cloudflare (`rataria.world` e `fps.rataria.world`→302): mesma sala `v4online`, ping 8–12 ms, marcador `◆ OPERADOR · 24 m`, esqueletos visíveis, 5 tiros remotos recebidos, 0 erros |
| v4.0.0 FPS | ~32 FPS no Chromium headless com renderizador de software; em GPU o bloom roda no composer (Médio a 80% da resolução) |
| v4.1.0 sintaxe | `node --check` OK em server, shared, script e todos os `src/*.js` |
| v4.1.0 admin | APIs com `x-admin-key:123`: `isAdmin:true`, `['*']`, 999999 cr/9999 núc; compra/equipe de skin, arma e mod sem débito; stash real do token permaneceu com 0 créditos |
| v4.1.0 auditoria | `preloadAllSkins()` carregou 5 skins (4 nativas + Hooded Rogue `OK · RIGGED`), 0 erros 404, lista com badges |
| v4.1.0 comparador | Selecionar skin muda só o quadro direito; EQUIPAR atualiza o esquerdo (`ghillie → neon`) e mantém a seleção; 0 erros de console |
| v4.1.0 multiplayer | Administrador e jogador comum na mesma sala viram um ao outro (`3 JOGADORES`, ping 0–6 ms), 0 erros |
| v4.2.0 sintaxe | `node --check` OK em server, shared, script e todos os `src/*.js` |
| v4.2.0 .glb | Hooded Rogue em remoto: `skelVisible=false`, `animY≈0,33`, `animScale≈0,98` (respiração); voltar para ghillie restaurou `skelVisible=true` e removeu a instância GLB |
| v4.2.0 calibrador | Salvo `offsetY=0,35` e `animAmp=1,6` via UI; `GET /api/skins` confirmou `fitPos=[0,0.35,0]`/`animAmp=1.6`; remoto passou a `animY≈0,33–0,41` com `animAmp=1.6`; calibração restaurada para neutra após o teste |
| v4.2.0 Safe Zone | Dois clientes WS dentro do raio: 0 dano, `toast` recebido; fora do raio: tiro processado e HP do alvo caiu 100→84 |
| v4.2.0 lobby | Apenas 1 canvas `lobbyPreview` (260 px), sem quadro duplo, sem foto do boneco azul (`display:none`), lista com 6 cards |
| v4.3.0 sintaxe | `node --check` OK em server, shared, script e todos os `src/*.js` |
| v4.3.0 dock | Painel 390 px, barra 44 px, nenhum input `password` no Estúdio; `H` e botão recolher alternaram `collapsed` com 0 erros |
| v4.3.0 áreas | Filtro e formulários dinâmicos alternaram entre as 5 áreas (ex.: vehicle → Vel. máxima/Curva/HP; weapon_consumable → Mão X/Y/Z/ADS) |
| v4.3.0 armas | `autoAlignWeapon()` retornou `rotY=π/2`, escala 0,275 e muzzle `z=-0,275`; binding aplicado à AR-7 com `rot=[0,1.57,0]` e `adsPos` salvo |
| v4.3.0 mapa | Conta-gotas copiou `extract_beacon`; linha L criou 3 objetos; salto de setor levou a 108,36; outliner listou 12 objetos |
| v4.3.0 rede | Duas sessões na mesma sala se viram (2 jogadores, ping 0–2 ms), 0 erros |
| v4.4.0 sintaxe | `node --check` OK em server, shared, script e todos os `src/*.js` |
| v4.4.0 isolamento | `studio-mode` ativo, `roundScreen` oculto no editor; ao fechar, voltou para `playing` sem overlays forçados |
| v4.4.0 Explorer | 5 pastas na árvore; selecionar um mob abriu 12 campos de PROPERTIES (Nome, Papel, HP, Velocidade, Dano, Aggro…), 0 erros |
| v4.4.0 ferramentas | MOVER W trocou o gizmo para translate; HITBOXES alternou ON; clique no 3D selecionou `extract_beacon` |
| v4.4.0 validador | Hooded Rogue: 624.438 tris, 1.025×1.78×0.361 m, 1 material/3 texturas, BaseColor+Normal+Roughness OK, 0 ossos/0 animações com aviso procedural; teste de animação sem erros |
| v4.5.0 sintaxe | `node --check` OK em server, shared, script e todos os `src/*.js` |
| v4.5.0 freecam | Ativação por botão, arraste com botão direito (yaw 0 → -0,64), scroll 18 → 20,52 m/s, WASD moveu 72,5/79,5 → 73,75/77,82, F focou em objeto, 0 erros |
| v4.5.0 grip | Encaixe ativado com cursor livre, ADS salvo (`adsPos`/`adsRot`) e `handOffset` persistidos em `GET /api/weapons` |
| v4.5.0 play here | `editor → playing → editor` com 33 objetos preservados e botão ⏹ alternando corretamente, 0 erros |
| v4.5.1 sintaxe | `node --check` OK em server, shared, script e `src/*.js` |
| v4.5.1 teclado | Estúdio aberto com input focado → `BODY` após blur, freecam ativa; WASD sem clicar no canvas moveu 75,5/79,5 → 77,15/53,67, 0 erros |
| v4.5.1 orçamento | Hooded Rogue (624.438 tris) como `character`: "800.000 tris" e nenhum alerta de orçamento; limite HTTP 150 MB |
| v4.5.1 auto-frame | GLB analisado enquadrado automaticamente: centro [0, 0.89, -0.03], raio 1,04, câmera a ~2,5 m, preview visível, 0 erros |
| v4.5.1 mouse | Estúdio aberto sem pointer lock; arrastar com botão esquerdo no canvas girou a freecam (yaw -0,063 → -0,543, pitch -0,12), 0 erros |
| v4.5.2 rotação | Rot X 30° e Rot Z 20° aplicados via Properties: 0,5236/0,3491 rad; gizmo `read()` retornou os mesmos valores; publicado em `/api/maps` e preservado após recarregar |
| v4.5.2 cursor | Com ponteiro travado (mock), Alt → livre e Backquote → travado, `mode=playing` e pausa fechada nos dois estados, 0 erros |
| v4.5.3 gizmo | Arma anexada ao gizmo, mãos visíveis; mover X/Y/Z atualizou `pos` [0,27/-0,20/-0,50] e `scale=0,55` sem voltar ao lugar; ADS sincronizou `adsPos` [-0,03/-0,12/-0,27] |
| v4.5.3 3ª pessoa | Boneco criado, arma no `Hand_R`, gizmo anexado (`rig=true`, `handWeapon=true`, `hands=false`), 0 erros |
| v4.5.3 persistência | SALVAR gravou pos/adsPos/scale/handOffset em `/api/weapons`; jogo iniciado com mãos 1ª pessoa visíveis |
| v5.0.0 sintaxe | `node --check` OK em server, shared, script e todos os `src/*.js` |
| v5.0.0 barra | 44 px, `nowrap`, `scrollWidth=clientWidth` (1016 px no teste), 19 botões sem TROCAR CHAVE e sem quebra — em 1366/1920 há espaço adicional |
| v5.0.0 oficina | Modal aberto: palco 578 px / inspetor 354 px, 3 sub-abas; importador visível, validador do Hooded Rogue com 624.438 tris e PBR OK, palco 960×720 |
| v5.0.0 calibração | Selecionar skin na galeria abriu a calibração; `fitScale=1.4`/`animAmp=1.3` salvos no servidor e depois restaurados para neutro |
| v5.0.0 dock/fluxos | Redimensionamento 400 → 300 px; Explorer selecionou objeto (14 campos), F5 foi para `playing` e voltou ao `editor`, 0 erros |
| v5.1.0 sintaxe | `node --check` OK em server, shared, script e todos os `src/*.js` |
| v5.1.0 auto-rig | Hooded Rogue (624.438 tris, 0 ossos) → `active=true`, 19 ossos, 1 SkinnedMesh, 1,78 m de altura; animações parado/corrido/agachado alteraram joelhos e braços; SkeletonHelper alternou visível, 0 erros |
| v5.1.0 multiplayer | Jogador com Hooded Rogue visto por outro cliente: `autoRig=true`, 19 ossos no remoto, boneco procedural oculto, ping 1–9 ms, 0 erros |
| v5.1.0 persistência | `autoRig=false`/`0.35` e depois `true`/`0.26` gravados via `/api/skins/calibrate` e confirmados em `GET /api/skins` |
| v5.1.1 sintaxe | `node --check` OK em server, shared, script e todos os `src/*.js` |
| v5.1.1 postura | Hooded Rogue em modo Automático: `tPose=false`, `separateArms=false`, quadris 1,00 vs ombros 0,79; arma no peito `y=-0,08/z=-0,35`; 19 ossos ativos, 0 erros |
| v5.1.1 modos | full → braços separados e arma na mão; torso/smooth → braços ao Chest e arma no peito; auto → detectou casaco; todos salvos via `rigMode` e confirmados em `GET /api/skins` |
| v5.1.1 ossos reais | GLB sintético com 8 ossos Mixamo → `realBones=8`, 19 canais mapeados, `Hand_R` encontrado e animação aplicada sem erros |
| v5.1.1 multiplayer | Hooded Rogue equipado em incursão: outro cliente recebeu `autoRig=true` com 19 ossos, ping 0–1 ms, 0 erros |
| v5.2.0 sintaxe | `node --check` OK em server, shared, script e todos os `src/*.js` |
| v5.2.0 endpoint | `GET /api/animpack` listou 30 arquivos; `Arnold_Idle.fbx` servido com 200 e 2.498.848 bytes; textura do MayaFiles também 200 |
| v5.2.0 carregamento | 6 clipes reais mapeados (Idle/Sprint/Walk/Jump/Heavy Punch/Crouch) de 30 arquivos; 6 ações retargetadas no mixer, 0 erros |
| v5.2.0 visual | Hooded Rogue no Palco 3D: current Idle → Sprint → Heavy Punch com crossfade; materiais `DoubleSide` (side=2); braços/pernas/tronco com rotações de mocap; 0 erros |
| v5.2.0 persistência | `animBindings` gravados via `/api/skins/calibrate` e confirmados em `GET /api/skins` |
| v5.2.0 multiplayer | Dois clientes com AnimPack carregado viram 3 jogadores auto-rigados (19 ossos), ping 1–2 ms, 0 erros |
| v5.2.1 sintaxe | `node --check` OK em server, shared, script e `src/renderer.js` |
| v5.2.1 helper | SkeletonHelper filho do SkinnedMesh (origem no quadril, `y≈0,82`) e matrixWorld atualizada — alinhado ao container da malha |
| v5.2.1 mocap | Heavy Punch no Hooded Rogue: braço direito 0,18 → 0,64 rad e coxa −0,16 → −0,50 rad; Idle → Sprint → Heavy Punch com crossfade, 0 erros |
| v5.2.3 sintaxe | `node --check` OK em server, shared, script e `src/renderer.js` |
| v5.2.3 postura | Hips em repouso `y=0,867`; durante Heavy Punch `y=0,79` e pitch `−0,159` rad (dentro de ±0,22), sem tombamento; 0 erros |
| v5.2.3 arma | Posição mundial da arma `y≈1,21` em Idle e `y≈1,08` em ataque, à frente do tronco (`z≈−0,23/−0,30`) |
| v5.2.3 UI | Primeiro elemento da aba CALIBRAR = `animPackPanel`; `mechPanel` oculto para personagens |
| v5.2.4 sintaxe | `node --check` OK em server, shared, script e `src/renderer.js` |
| v5.2.4 facing | Remoto com `dir=0` → `-1,571` rad e `dir=1,1` → `-2,671` rad, iguais ao esperado `-dir-π/2`, 0 erros |
| v5.2.5 sintaxe | `node --check` OK em server, shared, script e `src/renderer.js` |
| v5.2.5 arquivos | SVG/audio/TTF/CREDITS servidos com 200 e MIME corretos (`audio/ogg`, `font/ttf`, `image/svg+xml`) |
| v5.2.5 integração | 13 ícones aplicados, 15 mapeados, `--tactical='Oxanium'`, música em loop ativa e sample de tiro disparado, 0 erros |
| v6.0.0 sintaxe | `node --check` OK em server, shared, script e todos os `src/*.js` |
| v6.0.0 boot | Babylon.ready=true, pipeline ativo, boot 100%, 0 erros; duas sessões `ONLINE` com ping 0–1 ms |
| v6.0.0 editor | GizmoManager ativo no Estúdio e Inspector CDN carregado (`hasInspector=true`), 0 erros |
| v6.1.0 sintaxe | `node --check` OK em server, shared, script e `src/babylon.js` |
| v6.1.0 conversão | 7 GLBs gerados em `AnimPack/.cache/` e servidos com 200 (`idle.glb` 1.300.012 bytes); `/api/animpack` lista 72 arquivos |
| v6.1.0 boot | `Babylon.ready=true`, 22 materiais/56 malhas, pipeline ativa, boot 100%, 0 erros |
| v6.1.0 preview | Palco da Oficina renderizou Hooded Rogue completo em mini-engine Babylon com grid e 0 erros |
| v6.2.0 sintaxe | `node --check` OK em server, shared, script e `src/babylon.js` |
| v6.2.0 conversão | 31 FBX → 31 GLB, fila concluída (`running=false`), 0 falhas |
| v6.2.0 upload | FBX enviado pela API retornou `bones=2`, `animations=1`, `materials=2` e GLB servido |
| v6.2.0 boot | Babylon com 13 skeletons / 13 AnimationGroups carregados do AnimPack, 48 materiais/95 malhas, 0 erros |
| v6.3.0 sintaxe | `node --check` OK em server, shared, script e `src/babylon.js` |
| v6.3.0 limpeza | Hotbar ausente, `#fx display:none` no estúdio, barra 44 px sem quebra, 0 erros |
| v6.3.0 categorias | 5 categorias testadas: cada uma exibiu somente seus campos; AnimPack só em character, encaixe só em arma |
| v6.3.0 visual | 61 materiais/116 malhas, SkyMaterial e materiais PBR por tipo; palco com fundo escuro e modelo centralizado |
| v6.4.0 sintaxe | `node --check` OK em server, shared, script e todos os `src/*.js` |
| v6.4.0 validador | 8 entradas auditadas: 0 "ERRO NO ARQUIVO"; `czbren2` (12 malhas) e Hooded Rogue passaram no parse GLB |
| v6.4.0 preview | Palco escuro renderizou Hooded Rogue centralizado, poses Idle/Run/Attack e controles PBR, 0 erros |
| v6.4.0 multiplayer | Duas sessões Babylon conectadas, `ONLINE · 2 JOGADORES · 0 ms` |
| v6.4.1 sintaxe | `node --check` OK em server, shared, script e `src/babylon.js` |
| v6.4.1 thumbs | Mini-scene Babylon gerou WebP de 911 bytes para Hooded Rogue; cards passaram a usar a imagem renderizada |
| v6.4.1 vegetação | 3 bases CC0/tree+rock instanciadas no terreno fBm, 0 erros |
| v7.0.0 build | `npm run check`: 33 arquivos, 0 falhas; `version.json` com stamp `mx23dq0c` |
| v7.0.0 módulos | 9 módulos v7 carregados; 2 `<dialog>`, 3 `<template>`, manifest PWA presente |
| v7.0.0 lua | 3 scripts executados com OK; loop infinito abortado; painel exibiu `OK · 20 instruções` |
| v7.0.0 runtime | Lobby/Estúdio/PM2 sem erros de console; duas sessões `ONLINE · 2 JOGADORES · 0 ms` |
| v7.1.0 build | `npm run check`: 39 arquivos, 0 falhas; `npm run build` sem GLBs órfãos |
| v7.1.0 assets | `vendor/babylonjs.materials.min.js` e `assets/cc0/Textures/colormap.png` corrigidos: 0 requisições 4xx no console |
| v7.1.0 studio | 6 módulos ativos; busca filtrou 17→6 linhas; multisseleção + lote `ground` aplicados |
| v7.1.0 properties | 5 botões rápidos + alças de scrubbing presentes; `0,0,0`, `1.0`, `BOUNDS` e `Alt+G` respondendo |
| v7.1.0 lua console | `OK · 20 instruções`, 11 sugestões `rp.*` no datalist e histórico com 1 entrada |
| v7.1.0 publicação/estado | `ALTERAÇÕES NÃO PUBLICADAS` → botão `✓ PUBLICADO` → `✓ SALVO` |
| v7.1.0 preview | Palco com luz 3 pontos, grid e silhueta 1,75 m; 30 skeletons, 86 materiais, 0 erros |
| v7.2.0 ajuda | F1 abriu a central; 5 abas com 3–10 blocos cada; busca “Alt+G” devolveu 2 resultados; ESC fechou |
| v7.2.0 tour | Tour iniciou no passo 1/3 com 1 elemento destacado; 3 avanços marcaram `rp-help-seen` |
| v7.2.0 fluxos | Login Admin apareceu ao clicar no Estúdio sem auth; link copiado na Pausa; órbita Babylon ativa |
| v7.2.0 coerência | 0 erros de console, 0 requisições 4xx, nenhum texto sobre hotbar 1–9 ou `?render=canvas` |
| v7.3.0 check/build | `npm run check`: 44 arquivos, 0 falhas; build sem GLBs órfãos e 3 metadados auto-reparados |
| v7.3.0 npm test | 19/19 verificações (2 execuções consecutivas): HTTP, admin, Lua, 2 WS, Safe Zone e navegador headless |
| v7.3.0 help | Aba Controles documenta `[X]`/`[Shift+X]`; aba Lua lista `rp.spawn_projectile`/`rp.area_damage` e 5 scripts |
| v7.3.0 runtime | Boot 7.3.0, 5 scripts Lua no console, HUD tático presente, 0 erros e 0 requisições 4xx |
| v7.3.1 gate | Sem login: `editor:false, lock:true, session:false`; após `adminLogin('123')`: `editor:true, session:true, lock:false` |
| v7.3.1 fbx | `Tree.fbx` → 4.870.716 bytes de GLB; mini-scene com 6 malhas, `clearColor [0.035,0.05,0.08,1]`, 0 warnings WebGL |
| v7.3.1 poses | Prédio/props ocultaram `#stagePoseBar`; personagem reapresentou a barra |
| v7.3.1 npm test | 21/21 verificações passaram, incluindo os dois estados de visibilidade Admin |
| v7.3.2 galeria | 8 cards escuros (`bg rgb(15,23,42)`), 4 WebP já renderizadas e 4 em fila, badges 👤/🔫/🦴/🎨/🔺 visíveis |
| v7.3.2 palco | Primeiro ativo com GLB auto-selecionado (`cc0_blaster`); mini-scene com 5 malhas e `clearColor [0.035,0.05,0.08,1]` |
| v7.3.2 coerência | 0 erros de console, 0 requisições 4xx, proteção Admin e F1 preservadas |
| v7.4.0 anexo | `tech.c4d` identificado (20 MB); sem conversor C4D — exportação GLB/FBX necessária para o mapa exato |
| v7.4.0 preset | 🌄 CEOSAIN carregou 45 objetos (6 balizas, 36 árvores/rochas) no Estúdio, 0 erros |
| v7.4.0 atalhos | ⚙️ ARMAS abriu 5 cards com 5 engrenagens; ⚙️ OPERADORES abriu 7 cards `character` com 7 engrenagens |
| v7.4.1 arma | `skinState().babylon = {weaponSkin:true, defaultWeapon:false}` com binding `czbren2` |
| v7.4.1 nativa | Preview de `ghillie` com 7 malhas no palco escuro; GLB de Hooded Rogue com 4 malhas |
| v7.4.1 equip | `equipSkin` persistiu `player.skinId = skin_hooded_rogue` após correção de `skinPrice()` |
| v7.4.1 remoto | WS com skin importada renderizou `entitySkins: [{id:'p3',skinId:'skin_hooded_rogue'}]` |

**Medições no navegador de teste** (viewport ~823×733, qualidade Média, canvas interno 555×486):

- render 3D: **0,6 – 2,4 ms/quadro**; render 2D: **1,1 – 1,9 ms/quadro**; update: **0,2 – 1,1 ms/quadro**;
- WebGL: **~30 mil triângulos** (10,4 mil de terreno + 10 mil de paredes + personagens) e **5–7 draw calls** por quadro;
- ~10 mil vértices de personagem por quadro em um único VBO dinâmico;
- Canvas 2D: ~278 raios e ~280–330 draw calls por quadro;
- FPS informado entre 21 e 60 conforme o agendamento de frames do navegador de teste (headless); em janela normal tende a 60;
- heap JS observado entre 5 e 24 MB durante os testes (inclui sessões longas com múltiplos chefes);
- **0 erros** capturados em `window.onerror`, `unhandledrejection` e console.

> Observação: o FPS medido no navegador automatizado não é comparável a uma sessão interativa com GPU; os tempos de update/render são os indicadores confiáveis de custo do motor.

---

## 7. Limitações conhecidas

1. Salas, rodadas e entidades vivem em memória; há SQLite para cofre/reputação, mas não há contas com senha, matchmaking persistente ou anti-cheat completo.
2. O OBB é axis-aligned no espaço local do objeto: respeita `yaw` e escala, mas não cobre cisalhamento nem malhas côncavas.
3. Rampas inclinadas e degraus de até 0,55 m já funcionam em `shared.js` (cliente, servidor e veículos); combate vertical em prédios de múltiplos andares e escadas com malha dedicada ainda é parcial.
4. Rigs procedurais são caixas/prismas articulados (sem skinning/blend shapes); modelos GLB externos com esqueleto são suportados via `AnimationMixer`. No fallback Canvas 2D o relevo é ignorado.
5. O mapa é finito (144×144); as transições entre biomas agora são suavizadas por `zoneBlendColor`, mas seguem sendo regiões definidas.
6. Fontes do Google vêm da internet; sem conexão há fallback do sistema. `piloto-rpg.html` depende dos arquivos em `img/`.

---

## 8. Roadmap

- [x] Servidor autoritativo com salas, snapshots a 20 Hz e SQLite.
- [x] Forja de armas, skins GLB/PBR e entidades customizadas.
- [x] Missões de facção, ranking semanal e esquadrões.
- [x] Controles touch, editor de mapas e painel admin.
- [x] Texturas PBR procedurais, splatting, atmosfera e ecossistema.
- [x] Editor estilo engine (grid, gizmo, undo/redo, hotbar, pincel, JSON) e auto-fit de skins com miniaturas.
- [x] Ajuda contextual, mecânicas por skin e colisão/tiro/headshot nos bounds reais da malha.
- [ ] Escadas/interiores e combate vertical completo.
- [ ] Anti-cheat com servidor de replay e contas formais.

---

## 9. Changelog

### 7.4.1 — 29/11/2026
- Skins de arma passaram a funcionar no viewmodel Babylon (antes só no legado Three).
- Skins nativas ganharam preview 3D no Lobby e na Oficina.
- Troca de skin remota recarrega o GLB; preços de skins importadas unified no servidor.

### 7.4.0 — 29/11/2026
- Anexo `.c4d` analisado: conversão direta indisponível; preset Ceossain criado proceduralmente como alternativa.
- Preset com 45 objetos e atalho 🌄 CEOSAIN no Estúdio (sem publicação automática).
- Botões ⚙️ de edição rápida para armas e operadores já presentes no jogo.

### 7.3.2 — 29/11/2026
- Galeria da Oficina reconstruída com cards escuros, miniaturas WebP e badges técnicos.
- Auto-seleção do primeiro ativo com GLB e reprodução automática de Idle/Run.
- Build unifica cache-busting dos módulos do Studio para evitar contextos duplicados.

### 7.3.1 — 29/11/2026
- Estúdio e Oficina totalmente ocultos até autenticação Admin validada no servidor.
- Prévia FBX convertida e exibida no palco Babylon escuro na importação.
- Barra de poses restrita a personagens/mobs; preview sem vazamento de contexto WebGL.

### 7.3.0 — 29/11/2026
- Granadas `[X]`/`[Shift+X]`, fumaça com slow e HUD de recarga; API Lua `rp.spawn_projectile`/`rp.area_damage`.
- Eventos dinâmicos de clima/hotspot com XP bônus e fog/luz interpolados no Babylon.
- Pipeline idempotente `assets/inbox/` e auto-reparo de metadados no build.
- Spatial grid 16×16 m para hitscan/aggro/snapshots e suíte `npm test` headless.

### 7.2.0 — 29/11/2026
- Auditoria de coerência e remoção de textos/atalhos obsoletos da ajuda.
- Central de Ajuda unificada em 5 abas com busca e navegação por F1.
- Tours contextuais de 3 passos e simplificações de fluxo (link na pausa, teste pós-importação, equipar por duplo clique).

### 7.1.0 — 29/11/2026
- Rebuild do Rataria Studio com módulos dedicados (Explorer, Properties, Oficina, Calibrador, Console Lua, Rascunhos).
- Micro-automações: auto-save a cada 15 s, thumbnails WebP ausentes, snap ao solo/normal e auditoria de GLBs órfãos no build.
- Grade completa de arquivos e seção de teorias de evolução adicionadas a este relatório.

### 7.0.0 — 29/11/2026
- Clean architecture no cliente e no servidor; build/check automatizados.
- HTML5 semântico com dialogs/templates/PWA e Web Worker de terreno.
- Scripting Lua sandboxed com API segura e reload em tempo real.

### 6.4.0 — 29/11/2026
- Catálogo validado assincronamente (GLB) antes de aparecer na UI.
- Lobby tático em 3 colunas com palco Babylon, poses e PBR persistente.
- Assets Kenney CC0 integrados e terreno fBm compartilhado com o servidor.

### 6.3.0 — 29/11/2026
- Hotbar antiga removida e HUD limpa no modo Estúdio.
- Palco da Oficina com fundo escuro e iluminação equilibrada.
- Blocos do mapa com PBR procedural e céu SkyMaterial.
- Formulários por categoria isolados, sem mistura de campos.

### 6.2.0 — 29/11/2026
- Conversão automática de todos os FBX do AnimPack e de uploads feitos na Oficina.
- Fila/conversão sob demanda e cache GLB compartilhado com o Babylon.
- RetargetAnimationGroup aplicado a partir do cache central de animações.

### 6.1.0 — 29/11/2026
- Conversão automática FBX→GLB do AnimPack e retargetAnimationGroup nativo no Babylon.
- Céu, vegetação instanciada, partículas e skins PBR na cena Babylon.
- Previews do Lobby e da Oficina migrados para mini-cenas Babylon.

### 6.0.0 — 29/11/2026
- Babylon.js 7.x passa a ser o motor principal, com pipeline PBR/ACES/Bloom/FXAA e ShadowGenerator PCF.
- Conversão única de coordenadas e GizmoManager/Inspector no Estúdio.
- Compatibilidade total de rotas, SQLite, mapas, skins e AnimPack preservada; migração de recursos legados é incremental.

### 5.2.5 — 29/11/2026
- Assets gratuitos da wiki r/rpg_brasil integrados: ícones game-icons.net, SFX/ambiente do Wikimedia Commons e fonte Oxanium (OFL).
- Créditos e licenças documentados em `assets/CREDITS.md`.

### 5.2.4 — 29/11/2026
- Orientação de jogadores remotos alinhada à câmera (-dir - π/2).
- Controle FRENTE DO MODELO (frontYaw) no calibrador, salvo no servidor.

### 5.2.3 — 29/11/2026
- Clamp de pitch/roll e deslocamento do Hips no retarget.
- Arma alinhada na altura do peito/mão, à frente do tronco.
- AnimPack no topo da CALIBRAR e mecânicas de prop ocultas para personagens.

### 5.2.1 — 29/11/2026
- Skeleton invertido criado após atualizar matrixWorld; helper preso ao pai do osso raiz.
- Geometria de GLB assada em coordenadas de mundo antes da normalização.
- Retarget com correção de bind pose, alinhamento de tempo e amplitude visível.

### 5.2.0 — 29/11/2026
- Biblioteca central de animações do AnimPack no servidor e no cliente.
- Retargeting de clipes FBX com crossfade para skins rigadas, auto-rigadas e nativas.
- Correção de capuz/rosto invisível (DoubleSide + clamp de Head).
- Seletor de animações por estado na Oficina com persistência.

### 5.1.1 — 29/11/2026
- Correção do fatiamento braços/capa com detecção de T-Pose por largura ombros/quadris.
- Seletor de modo de rig e persistência em `rigMode`.
- Animação de ossos reais de GLBs já rigados e arma posicionada à frente do torso.

### 5.1.0 — 29/11/2026
- Auto-rig procedural de personagens sem esqueleto no Palco 3D da Oficina.
- Animação real (corrida, tiro, agachamento) via AutoRigAnimator no preview, lobby e rede.
- Controles de teste de animação, ossos e separação de membros salvos no servidor.

### 5.0.0 — 29/11/2026
- Rataria Studio reformulado: barra única de 44 px em 3 blocos, Oficina de Skins & Armas em palco 3D amplo e dock lateral escuro redimensionável.
- Importador, validador e calibrador retirados da lateral estreita; galeria, importação e calibração em sub-abas.

### 4.5.3 — 28/11/2026
- TransformControls ligado diretamente à arma, sem sobrescrita do viewmodel e com normalização de escala.
- Mãos/antebraços táticos em 1ª pessoa com animações de recarga e inspeção.
- Modo 3ª pessoa com boneco esqueletado e arma presa ao osso Hand_R.

### 4.5.2 — 28/11/2026
- Rotação completa X/Y/Z salva pelo gizmo, aplicada no Three.js e preservada em publicar/recarregar.
- Botão NIVELAR no inspetor de propriedades.
- Alt/` alterna cursor livre sem pausar a partida.

### 4.5.1 — 28/11/2026
- WASD imediato ao abrir o Estúdio, com blur automático de inputs.
- Upload até 150 MB e orçamentos por categoria (150k / 800k tris).
- Auto-enquadramento do preview no assistente de importação.

### 4.5.0 — 28/11/2026
- Freecam estilo Roblox Studio com voo 3D, turbo, scroll de velocidade e foco em objeto.
- Encaixe visual de arma arrastável (HIP/ADS/mão 3ª pessoa) com persistência no servidor.
- Jogar Aqui (F5) com retorno instantâneo preservando edições não publicadas.

### 4.4.0 — 28/11/2026
- Modo edição isolado (sem overlays de rodada/morte) e seleção direta na cena 3D.
- Ribbon estilo Roblox Studio com ferramentas, hitboxes e importação.
- Explorer em 5 pastas e PROPERTIES dinâmico por tipo de objeto.
- Assistente pré-upload com relatório de geometria, PBR, ossos e animações.

### 4.3.0 — 28/11/2026
- Estúdio convertido em dock lateral retrátil com barra superior e autenticação por sessão.
- Sistema de skins dividido em 5 áreas com metadados, filtros e formulários dinâmicos.
- Smart-align de armas importadas com preview 1ª pessoa e salvamento de binding.
- Conta-gotas, linha/muro, salto de setores e outliner no editor de mapa.

### 4.2.0 — 28/11/2026
- Correção da sobreposição de malhas em skins .glb e animação procedural para modelos sem esqueleto.
- Calibrador visual em tempo real no Estúdio, salvo via `/api/skins/calibrate` e difundido por WebSocket.
- Safe Zone autoritativa no Posto Avalon com anel/domo 3D, badge no HUD, bloqueio de dano e leash de mobs.
- Lobby com uma única janela 3D grande, arraste/zoom e calibração aplicada.

### 4.1.0 — 28/11/2026
- Modo Admin Tudo Desbloqueado em APIs e WebSocket, sem gravar saldo virtual no SQLite.
- Auditoria e auto-reparo de metadados de skins no boot; pré-carregamento com status por skin.
- Lista visual clicável e comparador 3D lado a lado (ATUAL vs NOVA) com equipamento instantâneo.

### 4.0.0 — 28/11/2026
- Visual AAA: ACESFilmic + exposição 1,12, IBL via PMREM/RoomEnvironment e Bloom seletivo com EffectComposer/UnrealBloomPass/OutputPass, com chave de qualidade.
- Editor profissional: TransformControls oficial (W/E/R em modo gizmo, Shift=snap, undo) e raycast acelerado por three-mesh-bvh.
- Física: degraus de 0,55 m e mecânica `ramp` interpolada em `shared.js`, presets no servidor e botão no editor.
- Arquitetura: módulos ES em `src/` (`renderer`, `editor`, `editor-tools`, `network`, `weapons`, `ui`); `script.js` como orquestrador; CINZA expõe `modules()`, `visualState()` e `gizmoState()`.

### 3.9.3 — 28/11/2026
- Corrigido o bug que fazia amigos entrarem em `geral` ao abrir links com `?room=`/`?squad=`.
- `fps.rataria.world` redireciona para `https://rataria.world/fps/`; ponteiro/chat sem conflito de atalhos; reconexão automática.

### 3.9.2 — 28/11/2026
- Auditoria de portas e Cloudflare Tunnel: `/fps` e `/fps/ws` proxyados no vhost `rataria.world`; `clientIP()` confia em `cf-connecting-ip`; limite por IP ampliado.
- Ping no HUD, contagem de jogadores, botão de convite e marcadores de esquadrão.

### 3.9.1 — 28/11/2026
- Hotfix de multiplayer: spawn autoritativo sincronizado no cliente, spawns escalonados, nomes únicos e etiquetas de jogadores.
- Servidor PvP com mobs: bots aliados e chefes removidos; tiros remotos com traçante 3D.

### 3.9.0 — 28/11/2026
- Renderização exclusiva em Three.js: remoção dos motores Canvas 2D e WebGL clássico, do botão de render e do parâmetro `?render=canvas`; mensagem clara sem WebGL e cache-busting `?v=3.9.0`.
- Esqueletos reais (`THREE.Bone`/`Skeleton`/`SkinnedMesh`) com 19 ossos, animador unificado, pitch noupper-body e arma acoplada em `Hand_R`; GLB rigados preservam `AnimationMixer` com sobreposição de pitch.
- Laser de mira 3D com toggle nas configurações e `AudioContext` desbloqueado no boot.

### 3.8.0 — 28/11/2026
- Tela de carregamento `#boot-screen` com etapas assíncronas, dicas do Rob Run, barra de progresso e fallback offline após 5 s.
- `getAimRay()` único para câmera Three.js e Canvas 2D; dispersão 3D completa; traçante saindo do cano até o impacto exato; raycast ao solo com refinamento.
- Servidor recebe e valida o vetor vertical integral sem clamp; testes de pitch ±0,5 documentados.

### 3.7.0 — 28/11/2026
- Auditoria dos arquivos com três relatórios paralelos e correção de bugs críticos: `NaN` em headshot, RPM tratado como ms, eixos trocados no tiro do cliente, exploit do cofre e auth divergente.
- Engine multiplayer: cooldown global com sequência, `MAX_PLAYERS`, TTL de salas, reset completo de rodada, snapshot único por sala e cache de prepared statements.
- Otimização: cache espacial OBB, buffers pré-alocados, scratches Three.js, HUD com escritas condicionais e gzip de estáticos.
- Deploy: nginx e systemd alinhados em `3001` com proxy e headers de IP; `admin.html` com prefixo `/fps`.

### 3.6.0 — 28/11/2026
- Botões `[?]` e guia rápido no Lobby e nas abas do Estúdio, com tabela de formatos 3D suportados e instruções de mecânicas.
- Configurador de mecânicas por skin (`config/skin-mechanics.json`): prop estático, veículo dirigível, entidade de combate e objeto interativo de Rob Run.
- Bounds reais (`Box3`) salvos e distribuídos; colisão, tiros OBB e headshot por altura real da skin no cliente e no servidor.
- Veículos com direção sincronizada, câmera 3ª pessoa, buzina, fumaça crítica e atropelamento; partículas de impacto por tipo de superfície e etiquetas flutuantes.

### 3.5.0 — 28/11/2026
- Estúdio de mapas estilo engine: grid snap (G), rotação 45°/90° (R), surface snap, gizmo e seleção (F), duplicar (Ctrl+D), desfazer/refazer (Ctrl+Z/Y), hotbar 1–9, pincel de props e backup JSON.
- Skins: auto-fit de pivô no chão/empunhadura com correção de orientação, persistência de `fitPos/fitRot/fitScale`, miniaturas WebP e aplicação rápida em operador/mob/chefe/arma via cards visuais.
- Correção: `previewMesh()` passa a localizar Groups de GLB, permitindo auto-fit também em modelos glTF externos.

### 3.4.0 — 28/11/2026
- Preset Auto-Ajustar no painel F2 do estande de tiro.
- Arsenal público: jogadores compram e equipam armas customizadas com créditos do cofre.
- `Cache-Control: no-store` para arquivos estáticos e versionamento do `script.js`.

### 3.3.0 — 28/11/2026
- Endpoint `/api/admin/auth` com brute-force e aviso de chave padrão.
- Editor bloqueado por ADMIN_KEY com modal de login e bloqueio de `?editor=1`.
- Estúdio em 4 abas com galeria de skins, upload categorizado e criador de entidades.
- CRUD de armas (`/api/weapons`) e troca de skin (`/api/weapon-skins`) com persistência e broadcast.
- Viewmodel GLB customizado com pos/rot/scale/adsPos e estande de tiro com ajuste em tempo real via F2.

### 3.2.0 — 28/11/2026
- Desafios de arma por facção com progressão/recompensas no cofre SQLite.
- Luneta, lente e bipé 3D na Longavista M82.
- Ajustes de dano/falloff da M82 e de dispersão/falloff da Corta-Cinzas.

### 3.1.0 — 28/11/2026
- Balística híbrida com traçantes físicos, validação autoritativa de cadência/falloff/headshot e eventos de acerto separados.
- ADS com FOV suavizado, viewmodel centralizado, dispersão reduzida e caminhada lenta; agachamento com `C`.
- Recoil recuperável, bloom dinâmico da retícula, decalques e partículas por superfície.
- Áudio em camadas por arma, silenciador/clique seco e tecla `Y` de inspeção.
- 4ª arma: Longavista M82 com luneta 3× no ADS; PM2 reiniciado e salvo.

### 3.0.0 — 28/11/2026
- Auditoria completa de sincronização cliente/servidor, com validação autoritativa de OBB e escalas customizadas.
- Rate-limit HTTP/WebSocket por IP (incluindo `cf-connecting-ip`) e bloqueio temporário por força bruta na ADMIN_KEY.
- Texturas PBR procedurais 512px com bump/roughness, splatting suave de biomas e ciclo de iluminação.
- Partículas climáticas por setor, vegetação com vento, luzes cintilantes, drones e variações visuais de mobs.
- Limitações e roadmap atualizados; PM2 reiniciado e estado salvo.

### 2.8.0 — 28/11/2026
- Skins GLB passaram a ter alvo configurável (`operator|mob|boss|custom_entity`) com escala e hitbox persistidos.
- Criador de entidades customizadas via `POST /api/entities` e painel do Editor, com spawn points e IA autoritativa no servidor.
- Renderização unificada: mobs, chefes e entidades customizadas usam GLB com PBR/AnimationMixer, com fallback procedural.
- Barras de vida projetadas na camada `#fx` e hitscan vertical ajustado à escala da entidade.

### 2.7.3 — 27/11/2026
- Servidor Node passou a servir site estático, API, WebSocket e admin em uma única porta (80), com whitelist de arquivos e bloqueio de pastas sensíveis.
- Cliente usa rotas same-origin com prefixo automático `/fps` quando aplicável.
- PM2/systemd configurados para porta 80.

### 2.7.2 — 27/11/2026
- ADMIN_KEY padrão definida como `123` no PM2/systemd e no servidor.
- Painel `/admin` exige troca obrigatória no primeiro acesso, com validação de tamanho mínimo e persistência em `config/admin-key.json`.
- Enquanto a chave padrão estiver ativa, apenas `GET /api/admin/state` e a troca de chave são permitidos.

### 2.7.1 — 27/11/2026
- Revisão final das rotas Nginx (`/fps`, `/fps/ws`, `/fps/api/`, `/fps/admin`) e das configurações PM2/systemd com `ADMIN_KEY`.
- Mapa inicial curado com extrações, cofres e cobertura.
- Ajustes de dano do chefe, recompensa de airdrop e patente Veterano.
- Banco de testes limpo e recriado para o lançamento.

### 2.7.0 — 27/11/2026
- Backup automático a cada 6 horas com retenção de 7 dias e endpoint de backup manual.
- Painel admin em `/admin` protegido por `ADMIN_KEY` (salas, kick, ban, airdrop, backup, restauração de mapa).
- Chat de sala/esquadrão e ping tático 3D com ícone projetado na camada `#fx` e marcador na bússola.
- Ranking semanal com tabela `activity` e filtro Semanal/Global no lobby.

### 2.6.0 — 27/11/2026
- Adicionadas facções, patentes por extrações e recompensas no cofre SQLite.
- Criado airdrop orbital autoritativo com feixe luminoso no Three.js e disputa entre jogadores.
- Implementados esquadrões com código, marcadores aliados e bloqueio de fogo amigo no servidor.

### 2.5.0 — 27/11/2026
- Adicionado `DRACOLoader` ao pipeline de GLB para skins comprimidas com Draco.
- Criada forja com `unlockedMods` no SQLite, endpoints `/api/forge` e `/api/forge/buy`, quatro modificadores e equipamento no lobby.
- Adicionados controles touch (joystick, mira por arraste, tiro e ações) com layout responsivo para celular.

### 2.4.0 — 27/11/2026
- Criado `POST /api/skins/upload` protegido por `ADMIN_KEY`, com armazenamento binário em `assets/skins/` e metadados listados em `GET /api/skins`.
- Skins GLB passaram a ser carregadas diretamente via `GLTFLoader`, preservando texturas e materiais PBR.
- Instanciamento remoto com `SkeletonUtils.clone()` e `AnimationMixer` com crossfade por `animState`.
- Previews do lobby e do editor atualizados para GLB texturizado e animado.

### 2.3.0 — 27/11/2026
- Adicionado catálogo `PLAYER_SKINS` com quatro operadores e paletas/accessórios próprios.
- Criada coluna `unlockedSkins` no SQLite com migração automática e endpoints `GET /api/skins` / `POST /api/skins/buy`.
- Adicionado seletor de skin com preview 3D giratório no lobby e validação de `skinId` no `join`/snapshot.
- Viewmodel em primeira pessoa agora usa luvas/detalhes com a cor da skin ativa.
- Editor ganhou opção `Salvar como Skin de Operador`; skins estáticas recebem bobbing/tilt procedural.
- `GLTFLoader` passou a preservar texturas GLB embutidas como `data:` no material PBR.

### 2.2.0 — 27/11/2026
- Separado cofre persistente (SQLite) de mochila de incursão (memória do servidor), com transferência apenas na extração.
- Adicionado saque de jogadores mortos (`corpseBag`) e saque de cofres de alto valor por proximidade no editor.
- Criadas balizas de extração com contagem de 15 s, cancelamento por dano/distância, alerta global e relatório de extração.
- Adicionados contratos de incursão no lobby e bônus por objetivo cumprido.
- Implementado interest management por raio de 120 unidades nos snapshots.
- Novos modelos de editor: `extract_beacon` e `loot_box`.

### 2.1.0 — 27/11/2026
- Preview 3D com arraste para rotação livre e scroll para zoom.
- Silhueta comparativa de jogador (1,75 m) ao lado do modelo.
- Edição de cor, multiplicador de escala e colisão no próprio preview, com publicação explícita via `CONFIRMAR MODELO`.
- `model.scale` passou a multiplicar a escala do objeto no mapa e na AABB do `shared.js`.

### 2.0.0 — 27/11/2026
- Rebranding completo para **RatariaPVP**: título, menus, logs, chave de save `ratariapvp-v2`, `ratariapvp.service` e `ecosystem.config.js`.
- Substituição do renderizador manual por **Three.js** com câmera acoplada à física, PBR, sombras PCF, `FogExp2` e instancing.
- Terreno, paredes, plataformas, personagens, projéteis e mapa reconstruídos como objetos Three; viewmodel 3D das armas na câmera.
- Loaders oficiais (`GLTFLoader`, `OBJLoader`, `STLLoader`) via import map; FBX mantém parser nativo otimizado.
- Preview 3D com wireframe da AABB no editor; telemetria Three no painel F3.
- Preservados `shared.js`, `server.js`, salas, rodadas, IA autoritativa, SQLite, ADMIN_KEY e fallback Canvas 2D.

### 1.1.0 — 27/11/2026
- Importador ampliado: **FBX binário 7.x** com leitura de nós 64-bit, propriedades comprimidas via `DecompressionStream` e triangulação de polígonos.
- Suporte adicional a **glTF 2.0** (buffers `data:` embutidos), **STL** ASCII/binário e **JSON nativo** do próprio servidor.
- Orçamento de polígonos selecionável (4.000 / 12.000 / 30.000 triângulos) e normalização automática de escala/base/AABB.
- Modelos publicados podem ser recarregados do servidor pelo editor (`CARREGAR DO SERVIDOR`).
- Validação prática com `Tree.fbx` (4,8 MB, FBX 7.7): 10.468 triângulos dentro do limite, conversão em ~90 ms.

### 1.0.0 — 27/11/2026
- Rotação de chefes por rodada com habilidades distintas (`shockwave`, `iceNova`, `volley`, `charge`, `quake`) sincronizadas via `bossAttack`.
- HUD tático na camada `#fx`: arma, munição, recarga, dash e feedback de pickups.
- Painel de configurações persistido (sensibilidade, FOV e volume) e câmera de espectador via `F4`.

### 0.9.0 — 27/11/2026
- Implementada colisão AABB rotacionada: o ponto é transformado para o espaço local do objeto com `cos(-yaw)`/`sin(-yaw)` antes do teste.
- Adicionados pickups de mapa (vida, escudo, munição pesada) com spawn a partir de `MAP_OBJECTS` e respawn após 22 s.
- Diferenciadas armas e estatísticas de tiro por classe; dano calculado no cliente é enviado e limitado no servidor.
- Adicionada chave `ADMIN_KEY` opcional para proteger `POST /api/maps` e `POST /api/models`, com campo no editor.

### 0.8.0 — 27/11/2026
- Criado editor de mapas in-game (`?editor=1` ou botão no lobby) com fly-cam, raycast no terreno e ghost de posicionamento.
- Adicionados rotação pela roda do mouse, escala com `+`/`-`, colagem com clique esquerdo e remoção com clique direito.
- Implementado parser leve de OBJ que gera `{vertices, normals, bounds}` normalizados e calcula AABB automático.
- Adicionados modelos urbanos procedurais (carro, prédio, poste, barreira, caixa) em estilo low-poly, gerados por código.
- Criados endpoints `POST/GET /api/models` e `POST/GET /api/maps`, com persistência em `assets/models/` e `maps/default.json`.
- Integrados `MAP_OBJECTS` em `shared.js` para `getSurfaceHeight`/`isSolidAt`, sincronização via `welcome` e evento `mapUpdated`.
- Mapas publicados passam a renderizar em uma única draw call com o shader de personagens.

### 0.7.0 — 27/11/2026
- Adicionado `node:sqlite` no servidor com tabela de estatísticas por token (`kills`, `deaths`, `wins`, `bossKills`) e fallback em memória.
- Criado token de jogador no `localStorage` do navegador e envio no `join`; nome e estatísticas sincronizados em `stats`.
- Criados endpoints `GET /api/rooms`, `GET /api/ranking` e proxy correspondente no nginx.
- Adicionado server browser e ranking global ao lobby, atualizados a cada 2,5 s.
- Melhoria do áudio para Web Audio posicional com `PannerNode`, listener acoplado à câmera, passos, tiros remotos, impactos e rugido do chefe sintetizados.

### 0.6.0 — 27/11/2026
- Adicionadas salas em memória com limite de 8 jogadores, seletor no lobby e `?room=`.
- Implementado ciclo `WAITING → ACTIVE → ROUND_END` com placar, reset de mapa/mobs/chefe e tela de resultado.
- Migrada a IA de mobs e do Colosso para o servidor (aggro, perseguição com `getSurfaceHeight`, cooldown, `animState`).
- Adicionados eventos de rede: killfeed, confirmação de hit, dano com indicador direcional, início/fim de rodada e ataque de chefe.
- Adicionado rate limiting por socket (30 inputs/s, 15 tiros/s) e `maxPayload` de 4 KB.
- Adicionados `ecosystem.config.js` (PM2) e `ratariapvp.service` (systemd) para produção contínua.

### 0.5.0 — 27/11/2026
- Criado `shared.js` (UMD) com `terrainHeight` e `getSurfaceHeight` compartilhados cliente/servidor.
- Criado `server.js` + `package.json`: servidor autoritativo Node.js/ws a 20 Hz com validação de movimento, altura e tiro, mobs de área e respawn.
- Adicionado proxy WebSocket em `deploy-nginx.conf` para `/fps/ws`.
- Implementado cliente de rede: lobby conecta automaticamente, `input` a 20 Hz, `shot` com origem/direção, snapshots em buffer com interpolação linear e angular de entidades remotas.
- Adicionado status de rede no HUD, jogadores remotos no placar e telemetria de rede no F3.
- Adicionadas plataformas simples com `getSurfaceHeight` e representação visual em geometria.
- Testes com duas abas conectadas, health check, tiro validado e renderização 3D concluídos sem erros.

### 0.4.0 — 27/11/2026
- Adicionado `terrainHeight(x,z)` determinístico (dunas + montanhas nas bordas), malha de piso subdividida 2×2 com normais por diferença finita e paredes assentadas no relevo.
- Adicionadas altura e velocidade vertical (`h`/`vh`) para jogador, inimigos e projéteis, com pulo (`Espaço`), gravidade e colisão com o solo; dash passou para `Q`.
- Convertidas personagens em arquitetura data-driven: registro `MODELS` de receitas visuais e fábrica `MOB_TYPES` com atributos de combate + `modelId`.
- Criado estado de lobby com nome e modelo do operador, botão JOGAR e captura de ponteiro.
- Separado `updateWorld(dt)` de `renderWorld()` e criado `syncEntities()` com dicionário serializável por id (`CINZA.entities()` / `CINZA.snapshot()`).
- Trocados caminhos internos por relativos (`./`) e adicionado `deploy-nginx.conf` para `/fps`.

### 0.3.0 — 27/11/2026
- Substituídos os billboards de mobs, chefes e bots por **modelos low-poly articulados**.
- Criadas primitivas de caixa e prisma, paletas por tipo de personagem e juntas hierárquicas com matrizes locais.
- Implementadas animações senoidais de caminhada e pose de ataque por papel (`armR`, `armL`, `legR`, `legL`, torso, cabeça, núcleo), sem skinning.
- Agrupadas todas as personagens visíveis em **um único VBO dinâmico** e uma draw call.
- Ajustado o hitscan para usar o pitch da câmera e verificar a altura do alvo; rastro de tiro acompanha o impacto.
- Atualizados diagnóstico (vértices de personagem, triângulos, sistemas) e documentação.

### 0.2.0 — 27/11/2026
- Adicionado renderizador **3D WebGL** próprio: matrizes de câmera com pitch, caixas de parede com face superior, piso texturizado, céu em shader, iluminação e névoa.
- Sprites empacotados em atlas 2048×1024 com billboards ocluídos por depth buffer; rastros em linhas GL e partículas em `gl.POINTS`.
- Criada camada `#fx` para arma, mira e hitmarker sobre a cena 3D.
- Mantido o raycasting Canvas 2D como fallback/modo alternativo, com alternância por botão na pausa e parâmetro `?render=canvas`.
- Corrigido o posicionamento dos sprites em 3D (coordenada do mapa não era usada como altura).
- Diagnóstico ampliado com renderizador, triângulos GL, pitch e `CINZA.glDebug()`; versão atualizada para 0.2.0.

### 0.1.0 — 27/11/2026
- Criada nova `index.html`: menu, HUD, pausa, morte, mapa, placar e diagnóstico.
- Preservada a conversa original como `piloto-rpg.html`.
- Implementado motor de raycasting em Canvas 2D com texturas procedurais, z-buffer e sprites ocluídos.
- Gerado mundo aberto 144×144 com 6 setores, arenas, estradas, obeliscos e 460 props.
- Adicionados 5 chefes com fases, padrões, loot e respawn; 5 tipos de inimigos com IA.
- Adicionadas 3 armas, recarga, críticos, vida/armadura, níveis, núcleos e persistência.
- Adicionada camada MMO simulada (6 bots, chat, placar) e áudio sintetizado.
- Adicionado painel F3 com telemetria, lista de sistemas, changelog e API `CINZA.*`.
- Corrigidos: canal do feed, sobreposição do HUD em combate, enquadramento do modo demo, rolagem dos overlays e spam de avisos de chefe.
- Testes de sintaxe, navegador, combate, persistência e 14 s de stress concluídos sem erros.

---

## 10. Checklist de manutenção (manter sempre atualizado)

Ao alterar qualquer arquivo do jogo:

1. Atualizar `VERSION` e `BUILD` no topo de `script.js`.
2. Atualizar a versão exibida no menu (`index.html`) e a data/versão no cabeçalho deste `DIAGNOSTICO.md`.
3. Acrescentar a mudança ao array `CHANGELOG` em `script.js` **e** à seção 9 deste arquivo.
4. Se um sistema novo for criado, adicioná-lo ao array `SYSTEMS` para aparecer no painel `F3`.
5. Rodar `node --check script.js`, abrir `?demo=colosso`, verificar console e executar `CINZA.tick(10)`.
6. Registrar aqui novos números de desempenho e quaisquer limitações descobertas.

---

## 11. Estrutura e Grade Completa de Arquivos do Projeto

Camadas: **Cliente** (render/UI no navegador), **Servidor** (Node/WS/SQLite), **Compartilhado** (cliente + servidor), **Build** (ferramentas/CI), **Assets** (dados binários/texto), **Lua** (scripts de gameplay). Arquivos gerados em runtime são marcados como *(gerado)*.

| Caminho | Camada | Responsabilidade principal · dependências-chave |
|---|---|---|
| `index.html` | Cliente | Shell SPA, `<dialog>`/`template`, CDNs Babylon/Fengari, cache-busting. Depende de `script.js`, `shared.js`, `vendor/fengari.js`. |
| `admin.html` | Cliente | Painel administrativo semântico, troca obrigatória de chave e ações de sala. Depende de `/api/admin/*`. |
| `script.js` | Cliente | Orquestrador fino: boot, loop, rede, HUD e delegação ao Studio. Depende de `src/*`, `shared.js`. |
| `shared.js` | Compartilhado | Física autoritativa, OBB, `terrainHeight()` fBm, `getSurfaceHeight()`, mapa. Usado por servidor e cliente. |
| `server.js` | Servidor | HTTP/WS 20 Hz, rotas `/fps/api/*`, static, upload, PM2 app. Depende de `shared.js`, `server/*`, `node:sqlite`, `ws`. |
| `server/db.js` | Servidor | Init SQLite, cofre/stash, ranking, backups e cache de `stmt`. Depende de `node:sqlite`. |
| `server/rooms.js` | Servidor | Helpers de sala/spawn e posicionamento na Safe Zone. Depende de `shared.getSurfaceHeight`. |
| `server/combat.js` | Servidor | Validação autoritativa de dano, direção e limites de tiro. |
| `server/routes.js` | Servidor | CORS e normalização segura de nomes/ids de API. |
| `server/spatial.js` | Servidor | Spatial Hash Grid 16×16 m: hitscan, aggro e filtro de interesse de snapshots. |
| `src/babylon.js` | Cliente | Engine principal: Scene, `DefaultRenderingPipeline`, `SkyMaterial`, Gizmo, IBL, viewmodel, previews, `showBounds()`, `retargetAnimationGroup()`. |
| `src/asset-validator.js` | Cliente | Parse assíncrono de GLB e filtragem do catálogo antes da UI. |
| `src/network.js` | Cliente | WebSocket, ping, snapshots e reconexão. |
| `src/weapons.js` | Cliente | Viewmodel, ADS, recuo e integração com balística. |
| `src/renderer.js` | Cliente | Compatibilidade/legado de render e utilitários de cena. |
| `src/editor-tools.js` | Cliente | Gizmo e ferramentas de edição de baixo nível. |
| `src/editor.js` | Cliente | Fachada legada do estúdio (`setupEditorTools`, mecânicas). Novas lógicas vivem em `src/studio/`. |
| `src/validator.js` | Cliente | Validação genérica de formulários/entradas. |
| `src/ui.js` | Cliente | HUD, feed e painéis gerais do jogo. |
| `src/core/state.js` | Cliente | Estado global `G`, leitura/escrita de perfil em `localStorage`. |
| `src/core/loop.js` | Cliente | Acumulador de passo fixo (`fixedStep`). |
| `src/combat/ballistics.js` | Cliente | Vetores de mira/recipiente puro e limites de recuo. |
| `src/ui/lobby.js` | Cliente | Formatação de link de convite/sala. |
| `src/ui/hud.js` | Cliente | Formatação do status de rede. |
| `src/ui/help.js` | Cliente | Central de Ajuda em `<dialog>`/`<template>` (5 abas, busca), banners de primeira vez e tours de 3 passos. Depende dos IDs reais do `index.html`. |
| `src/studio/index.js` | Cliente | Fachada do Studio: injeta contexto e inicializa todos os módulos. |
| `src/studio/context.js` | Cliente | Contexto injetado (sem globais) compartilhado pelos módulos do Studio. |
| `src/studio/explorer.js` | Cliente | Busca, filtro, pastas, multisseleção e ações em lote da árvore da cena. |
| `src/studio/properties.js` | Cliente | Campos isolados por categoria, scrubbing, resets e bounds. |
| `src/studio/field.js` | Cliente | Leitura tipada de inputs (`bool`, `number`, `degrees`, `text`). |
| `src/studio/workshop.js` | Cliente | Oficina: palco, silhueta 1,75 m e geração automática de WebP. |
| `src/studio/calibrator.js` | Cliente | Limites de calibração, snap ao solo, normal e atalho Alt+G. |
| `src/studio/lua-console.js` | Cliente | Histórico de execuções e autocomplete da API `rp.*`. |
| `src/studio/drafts.js` | Cliente | Auto-save a cada 15 s e restauração de rascunho. |
| `src/studio/quick-edit.js` | Cliente | Atalhos ⚙️: preset de mapa, editor de armas e editor de operadores. |
| `src/lua/sandbox.js` | Cliente | VM Fengari sandboxed, globals bloqueados, hook de instruções e API `rp.*`. |
| `src/workers/terrain-worker.js` | Cliente | Web Worker que pré-calcula fBm em `Float32Array`. |
| `scripts/lua/gamemode_robrun.lua` | Lua | Regras de extração, contratos e multiplicadores de loot. |
| `scripts/lua/events_airdrop.lua` | Lua | Spawn/recompensa de airdrops e eventos dinâmicos. |
| `scripts/lua/weapons_modifiers.lua` | Lua | Mods da Forja (mira, pente, silenciador, freio). |
| `scripts/lua/tactical_abilities.lua` | Lua | Config de Fragmentação/Fumaça; usa `rp.spawn_projectile` e `rp.area_damage`. |
| `scripts/lua/world_events.lua` | Lua | Eventos climáticos/hotspot; usa `rp.broadcast_toast` e `rp.get_terrain_height`. |
| `tools/build.js` | Build | Executa pipeline de inbox, auto-repara metadados, gera `version.json` e cache-busting. |
| `tools/make-ceossain-preset.js` | Build | Gera o preset `maps/ceossain.json` com seed determinística e alturas fBm. |
| `tools/asset-pipeline.js` | Build | Watcher idempotente: valida/converte/move GLB e grava metadados detectados. |
| `tools/lua-vm.js` | Build/Teste | VM Fengari no Node com hook de instruções; usada por `/api/lua/validate` e `npm test`. |
| `tools/smoke-test.js` | Build/Teste | Suíte HTTP + Lua + WS + navegador headless (`npm test`). |
| `tools/check-all.js` | Build | `node --check` recursivo (ignora `node_modules`, `logs`). |
| `tools/fps-redirect.js` | Build/Servidor | Redirecionador leve na porta 8765 (PM2 `rataria-fps-redirect`). |
| `tools/loadtest.js` | Build | Carga de clientes WebSocket para teste de snapshots. |
| `tools/fbx2gltf/FBX2glTF-windows-x86_64/` | Build | Binário oficial FBX→GLB e licenças; converte `AnimPack/*.fbx`. |
| `vendor/fengari.js` | Cliente | VM Lua em JS puro, servida localmente (sem CDN externo). |
| `manifest.webmanifest` | Cliente | PWA fullscreen, tema e escopo `/fps/`. |
| `package.json` / `package-lock.json` | Build | Versão, scripts `start`/`check`/`build`, dependência `ws`. |
| `ecosystem.config.js` | Build | Definição PM2 (`ratariapvp-server`, `ADMIN_KEY=123`, porta 80). |
| `ratariapvp.service` / `deploy-nginx.conf` | Build | Unit systemd e proxy reverso/SSL de referência. |
| `maps/default.json` | Assets | Mapa persistido (objetos, balizas e pickups). *(gerado/editável)* |
| `maps/ceossain.json` | Assets | Preset natural com 45 objetos (balizas, pickups, árvores e rochas), alturas fBm. | |
| `data.db` | Servidor | SQLite de jogadores, banimentos e cofre. *(gerado)* |
| `version.json` | Build | Manifesto de versão/build/stamp e GLBs órfãos. *(gerado)* |
| `config/custom-weapons.json` | Assets | Armas customizadas, inclui `cc0_blaster`. |
| `config/entity-skins.json` | Assets | Skins de entidades (mob/boss/veículo). |
| `config/custom-entities.json` | Assets | Entidades personalizadas do Estúdio. |
| `config/weapon-skins.json` | Assets | Acoplamento de skins ao osso `Hand_R`. |
| `config/skin-mechanics.json` | Assets | Mecânicas (colisão, rampa, veículo) por skin. |
| `assets/CREDITS.md` | Assets | Licenças e proveniência de todos os assets integrados. |
| `assets/inbox/` | Assets | Bandeja de entrada do pipeline (GLB/FBX), hash e log de processamento. |
| `assets/skins/*.glb` + `*.json` | Assets | Skins validadas (Hooded Rogue, czbren2, prop_importado, cc0_blaster + importações do inbox). |
| `assets/cc0/*.glb` + `manifest.json` | Assets | Kenney CC0: blaster, rocha e árvore; manifesto validado. |
| `assets/models/*.json` | Assets | Modelos low-poly legados usados como fallback. |
| `assets/audio/*.ogg` | Assets | Áudio sintetizado (tiro, reload, passo, ambience). |
| `assets/fonts/Oxanium.ttf` + `OFL-Oxanium.txt` | Assets | Tipografia e licença OFL. |
| `assets/icons/*.svg` | Assets | Ícones da UI/HUD (16 arquivos). |
| `img/*.webp` | Assets | ~200 miniaturas WebP de cards/skins renderizadas offscreen. |
| `AnimPack/*.fbx` + `*.glb` + `*.fbm/` | Assets | Pacote de animações original, conversões diretas e texturas. Não alterar originais. |
| `AnimPack/.cache/*.glb` | Assets | Cache FBX2glTF servido ao Babylon. *(gerado)* |
| `backups/*` | Assets | Backups diários de `data.db` e `maps/default.json`. |
| `logs/*` | Servidor | Logs stdout/erro do PM2. *(gerado)* |
| `piloto-rpg.html` | Cliente | Projeto base preservado (piloto RPG Canvas 2D, fora do motor ativo). |
| `DIAGNOSTICO.md` / `RELEASE_NOTES.md` | Documentação | Relatório vivo, arquitetura, testes e notas de release. |

## 12. Arquitetura Futura: Teorias de Otimização e Automação

### 12.1 Pipeline de Assets & CI Local
- **Watch de inbox:** `fs.watch('assets/inbox/')` (ou `chokidar`) disparando uma fila serial: validar magic/JSON do GLB → `FBX2glTF` quando `.fbx` → otimizar com `gltf-transform` (`dedup`, `prune`, `resize`, KTX2/WebP) → gerar thumbnail com Babylon headless (`Tools.CreateScreenshot`) → gravar `assets/skins/<id>.json` e atualizar `assets/cc0/manifest.json`.
- **Idempotência:** hash SHA-256 do arquivo de origem no manifesto; reprocessar apenas se o hash mudar. Isso elimina reconversões e permite cache incremental no CI.
- **Gate de qualidade:** `npm run build` falha se houver GLB órfão, malha sem material, rig sem `Hand_R` ou thumbnail ausente — hoje o build apenas reporta órfãos; o próximo passo é transformar o relatório em erro de saída.
- **Publicação atômica:** escrever metadados em arquivo temporário e renomear apenas após validação, evitando catálogo pela metade durante upload.

### 12.2 Rede & Escalabilidade
- **Snapshots binários:** substituir `JSON.stringify` por `ArrayBuffer`/`DataView` com layout fixo (id uint16, x/y/z float32, yaw/pitch int16 quantizado, flags uint8). Expectativa: ~5–8× menos bytes por snapshot e zero custo de parse de strings.
- **Delta compression:** enviar apenas entidades cujo `revision` mudou, mantendo um `baseline` no cliente eACK periódico. Combinado com taxa adaptativa (10 Hz para entidades distantes, 20 Hz para próximas).
- **Spatial hashing:** grid uniforme de 8×8 m no servidor; consultas de tiro, aggro e visibilidade passam de O(n) para O(k) vizinhos. Permite erguer de ~20 para 60+ jogadores por sala no mesmo hardware.
- **Interpolação:** ring buffer de 3 snapshots no cliente com interpolação por timestamp (já existe base em `src/network.js`), suavizando teleporte e latência variável.

### 12.3 Mundo Procedural & Streaming
- **Chunks:** dividir o terreno 144×144 em tiles de 24×24 m (6×6), cada um com `VertexData` próprio e `LOD` (step 2 perto, step 4/8 longe). Carregar/descarregar por distância do jogador com histerese de 8 m.
- **ThinInstance por distância:** rochas/árvores CC0 já usam `thinInstance`; agrupar por chunk e alternar densidade conforme LOD reduz draw calls e triângulos sem pops visíveis.
- **Biomas por Lua:** expor `rp.get_biome(x,z)` e `rp.place_structure(name,x,z)` para que `scripts/lua/` decida vegetação, ruínas e spawns por semente — o mesmo script roda no servidor (autoritativo) e no cliente (visual).
- **Worker pool:** `terrain-worker.js` hoje calcula o mapa inteiro de uma vez; evoluir para pool de 2–4 workers retornando chunks conforme a câmera se move, com `Transferable` `Float32Array` (zero-copy).

### 12.4 Testes Automatizados & Telemetria
- **`npm test`:** smoke test headless (Playwright) cobrindo boot até 100%, login `ADMIN_KEY=123`, abertura dos `<dialog>`, execução de um script Lua e conexão de 2 clientes WebSocket na mesma sala com ping < 50 ms — os mesmos cenários validados manualmente nesta entrega.
- **Testes de contrato:** asserts sobre `/api/health`, `/api/animpack`, `/api/lua` e formato do snapshot binário, rodando antes de cada `pm2 restart`.
- **Telemetria:** enviar contadores (fps, draw calls, ms de tick, packets/s, erros de console) para um endpoint `/api/telemetry` e agregar por build em `version.json`, permitindo comparar regressões de desempenho entre versões.
- **Canário:** publicar cada build primeiro em uma sala de teste; promover para produção somente se a taxa de erro e a latência estiverem dentro do limite por 5 minutos.
