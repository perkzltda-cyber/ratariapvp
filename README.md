# RatariaPVP 🐀

**MMOFPS 3D de mundo aberto com extração (Rob Run), multiplayer autoritativo e Babylon.js.**

Entre na fronteira, saqueie cofres, enfrente chefes de domínio, dispute airdrops e **extraia vivo** para salvar o loot no cofre. Se morrer, seu saco cai no chão e qualquer um pode saqueá-lo.

**Versão:** 7.4.1 · **Build:** 29/11/2026 · **Motor:** Babylon.js 9.38.0 (CDN oficial fixado)

---

## Destaques

- 🌍 Mundo procedural **144×144** (fBm determinístico) com 6 setores e Safe Zone
- 🔫 4 armas nativas (AR-7, Corta-Cinzas 12, Vesper-9, Longavista M82) + arsenal customizável do Estúdio
- 🧟 Mobas, chefes com fases, veículos dirigíveis, pickups e balizas de extração
- 🌐 Multiplayer **autoritativo a 20 Hz** (WebSocket) com salas, esquadrões, chat e ping tático
- 🗄️ Persistência **SQLite** (`node:sqlite`): stash, ranking, facções, desafios e banimento
- 🎨 Skins GLB com PBR, esqueleto e animações (AnimPack com retarget)
- 🛠️ **Rataria Studio** (admin): editor de mapa, propriedades, oficina de skins, calibrador, console **Lua sandboxed** (Fengari, `rp.*`, limite de instruções)
- ❓ Central de Ajuda (`F1`) com 5 abas, busca e tours de primeiro acesso
- 📦 Pipeline de assets idempotente (`assets/inbox/` + `tools/asset-pipeline.js`), conversão FBX→GLB

## Como executar

### Servidor (multiplayer + API + estáticos)

```bash
npm install          # única dependência: ws
node server.js       # porta 80 por padrão; PORT=3001 para dev
```

Abra **http://localhost/fps/** (ou a porta escolhida).

Sem o servidor, o jogo ainda roda em modo PVE local.

### XAMPP

Copie a pasta para `htdocs` e abra `http://localhost/MMOFPS/` — o WebSocket/API continua vindo do servidor Node.

### Produção

```bash
pm2 start ecosystem.config.js && pm2 save   # processo ratariapvp-server
# ou instale ratariapvp.service (systemd)
```

Proxy reverso de referência: `deploy-nginx.conf` (rotas `/fps`, `/fps/ws`, `/fps/api/`, `/fps/admin`).

## Testes

```bash
npm run check   # node --check em toda a árvore JS
npm run build   # version.json, cache-busting, pipeline de inbox, auditoria de GLBs
npm test        # smoke: HTTP, admin, Lua sandboxed, WS 2 clientes, Safe Zone, navegador headless
```

## Controles

| Ação | Tecla |
|---|---|
| Mover / correr | `WASD` / `Shift` |
| Mirar / atirar | Mouse / botão esquerdo |
| Pulo / Dash | `Espaço` / `Q` |
| Recarregar / trocar arma | `R` / `1-3` ou roda |
| Interagir / extrair / dirigir | `E` |
| Retorno ao posto | `H` |
| Mapa / waypoint | `M` / clique |
| Placar | `Tab` |
| Diagnóstico | `F3` |
| Ajuda | `F1` |
| Chat / ping tático | `T` / `G` |
| Equipamento tático | `X` / `Shift+X` |
| Pausa | `Esc` |

## Estrutura

```
server.js            HTTP + WebSocket autoritativo 20 Hz (rotas, combate, snapshot)
shared.js            física/terreno compartilhado (UMD, cliente + servidor)
script.js            orquestrador do cliente (boot, loop, rede, HUD)
src/babylon.js       motor Babylon: cena, terreno, viewmodel, previews, pipeline
src/studio/          Estúdio modular (explorer, properties, workshop, calibrator, Lua...)
src/lua/             VM Lua sandboxed (Fengari)
server/              db (SQLite), spatial (grid 16 m), rooms, combat, routes
tools/               build, check, smoke, asset-pipeline, lua-vm, loadtest
config/              armas, skins, entidades e mecânicas
maps/ · assets/ · AnimPack/
scripts/lua/         gamemode, airdrop, modificadores, táticas e eventos
```

Documentação completa: **[DIAGNOSTICO.md](DIAGNOSTICO.md)** (arquitetura, versões, testes e changelog).

## Segurança

- **Nunca** versionar `data.db`, `logs/`, `backups/` ou `config/admin-key.json` — já cobertos pelo `.gitignore`.
- A chave admin padrão é `123`; o painel `/fps/admin` **exige a troca no primeiro login**.
- Os endpoints administrativos (`/api/weapons`, `/api/maps`, `/api/skins/*`, `/api/admin/*`) exigem `x-admin-key`.

## Licenças e créditos

- Assets CC0 (Kenney): blaster, rocha e árvore — ver `assets/CREDITS.md`.
- **Atenção:** as animações `AnimPack/Arnold*` e skins importadas podem ter restrições de redistribuição (ex.: Mixamo/Adobe). Confira os direitos antes de redistribuir este repositório.
- Babylon.js (Apache-2.0), Fengari (MIT), `ws` (MIT), FBX2glTF (BSD-3-Clause).

*Entre, saqueie, extraia. Se morrer, tudo fica no chão.*
