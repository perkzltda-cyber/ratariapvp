# RATARIA PVP — Notas de Lançamento v3.2.0

**Servidor:** `rataria.world/fps` · **Modo:** MMOFPS de mundo aberto com extração (Rob Run)

---

## Entre na incursão

1. Acesse **rataria.world/fps**.
2. Escolha sua **facção** (Avalon, Sindicato ou Nômades), **skin**, **contrato** e, se quiser, um **código de esquadrão**.
3. Clique em **JOGAR · ENTRAR EM RATARIA**.
4. Saqueie cofres, enfrente os 5 chefes de domínio, dispute airdrops e **extraia vivo** para salvar tudo no seu cofre SQLite.
5. Se morrer, seu saco de loot cai no chão e qualquer jogador pode saqueá-lo.

**Dica:** use `M` para o mapa, `F4` para espectador, `F3` para diagnóstico e `T` para conversar com o esquadrão.

---

## O que já está no servidor

- **Mundo aberto 144×144** com 6 setores, terreno contínuo, dunas, montanhas e biomas com transição suave.
- **5 chefes** com fases, habilidades próprias e recompensas de domínio.
- **4 armas** com balística híbrida, ADS, recuo, headshot e decalques: AR-7, Corta-Cinzas 12, Vesper-9 e a Longavista M82 (luneta 3×).
- **Forja** com 4 modificadores usando Núcleos de Domínio do cofre.
- **Rob Run:** mochila de incursão, corpse bags, 6 balizas de extração e cofres trancados.
- **Eventos vivos:** airdrops orbitais, facções com patentes, desafios de arma e ranking semanal.
- **Multiplayer autoritativo** a 20 Hz com salas, esquadrões, fogo amigo desativado e proteção contra cheat de posição.
- **Editor in-game** com importador OBJ/FBX/glTF/STL e criador de entidades personalizadas.

---

## Patch notes v3.2.0

- Desafios de arma por facção com progressão no SQLite.
- Luneta, lente emissiva e bipé 3D na Longavista M82.
- Balanceamento: M82 (88 dano / 0.08 falloff) e Corta-Cinzas (0.060 dispersão).
- Auditoria de colisão, rate limit por IP via Cloudflare e proteção contra força bruta no `/admin`.
- Texturas PBR procedurais, clima por bioma, vegetação com vento e drones.

---

## Administração

Acesse `/fps/admin`. A chave inicial é **123** e o painel exige a troca no primeiro login. Depois disso, a chave fica salva em `config/admin-key.json`.

---

*RatariaPVP — entre, saqueie, extraia. Se morrer, tudo fica no chão.*
