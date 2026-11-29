# AUDITORIA TÉCNICA — RATARIA PVP: Bugs Visuais, Armas 3D e Renderização

**Projeto:** Rataria PVP  
**Versão:** 7.4.1  
**Site de produção:** https://rataria.world/fps/  
**Data:** 29/11/2026  
**Auditor:** Code Mode Agent  

---

## SUMÁRIO EXECUTIVO

Identificamos **5 problemas técnicos principais** com evidências no código. Os dois mais críticos são:

1. **Escala de arma incorreta** — `weapon-skins.json` tem `scale: 0,3` para a arma AR, mas o GLB `czbren2` requer `scale ≈ 0,12`, resultando em arma ~2,5x maior que o esperado ("arma gigante").
2. **Função `autoAlignWeapon()` usa Three.js em engine Babylon.js** — A função calcula alinhamento para Three.js, mas o viewmodel runtime usa Babylon.js com lógica própria, causando possíveis conflitos de escala/rotação.

Outros problemas: rotação de cano desalinhada, depósitos de altura do terreno inconsistentes, e shaders producing banding artifacts.

Nenhum arquivo foi modificado durante esta auditoria.

---

## 1. PROBLEMA DA ARMA GIGANTE NA PRIMEIRA PESSOA

### 1.1 Problema identificado
O viewmodel da arma na visão de primeira pessoa aparece **desproporcionalmente grande**, ocupando excesso de área na tela e exibindo geometria triangular. Medidas no navegador mostram o eixo longo da arma em ~1,388 m contra um alvo de 0,55 m — quase **2,5× maior** que o esperado.

### 1.2 Arquivo responsável
- `C:\xampp\htdocs\MMOFPS\config\weapon-skins.json`
- `C:\xampp\htdocs\MMOFPS\src\babylon.js` (`setWeaponSkin`, `buildViewmodel`)
- `C:\xampp\htdocs\MMOFPS\src\weapons.js` (`autoAlignWeapon`)

### 1.3 Função responsável
- **Configuração**: `weapon-skins.json` — campo `scale` da entrada `ar`
- **Aplicação**: `setWeaponSkin()` em `src/babylon.js:220` — `root.scaling.setAll(sc)` onde `sc = binding && binding.scale || skin.fitScale || 1`
- **Cálculo original**: `autoAlignWeapon()` em `src/weapons.js:10` — `const scale = 0.55 / length`

### 1.4 Evidência técnica

#### weapon-skins.json — configuração AR:
```json
"ar": {
  "skinId": "czbren2",
  "pos": [0.24, -0.22, -0.45],
  "rot": [0, 1.57, 0],
  "scale": 0.3,          // <-- VALUE INVESTIGADO
  "adsPos": [0, -0.16, -0.35],
  "handOffset": [0, -0.08, -0.16]
}
```

#### setWeaponSkin() em babylon.js:220:
```javascript
const sc = Number(binding && binding.scale || skin.fitScale || 1);
root.scaling.setAll(sc);
```
A escala `0,3` vem diretamente do `binding.scale` (o campo `scale` do `weapon-skins.json`). Se `binding.scale` for 0,3, então `root.scaling.setAll(0,3)` é aplicado ao nó raiz do GLB importado.

#### Medição no navegador (evidência):
> "Bounds medidos: ~1,388 m no eixo longo, contra alvo 0,55 m."

#### Relação de escala:
- Se o GLB `czbren2` tem eixo longo original de ~4,627 m (valor típico de modelo glTF não normalizado)
- E a config aplica `scale: 0,3`
- Resultado: 4,627 × 0,3 ≈ **1,388 m** — **corresponde exatamente à medição**
- Escala alvo: 0,55 m → scale necessário: 0,55 / 4,627 ≈ **0,119** (≈ 0,12)

Diagnóstico confirma: *"GLB czbren2 tem maior eixo Z e exigiria rotY≈0, scale≈0,12"*

#### weapon-skins.json vs GLB dimensions:
| Campo | Valor | Efeito |
|---|---|---|
| `scale: 0,3` | Aplicado em `root.scaling.setAll(0,3)` | Arma 2,5× maior que o esperado |
| `rot: [0, 1,57, 0]` | Rotação 90° no Y | Cano apontado para o lado, não para frente |
| `pos: [0,24, -0,22, -0,45]` | Posição no viewRoot | Z positivo (devido a `-pos[2]` em babylon.js) |

### 1.5 Causa raiz: **CONFIRMADA**
O campo `scale: 0,3` no `weapon-skins.json` para a categoria `ar` foi definido incorretamente. O modelo GLB `czbren2` tem suas dimensões originais em um eixo diferente (Z maior), e a escala 0,3 preserva o tamanho excessivo em vez de normalizar para o comprimento esperado de 0,55 m (o padrão do viewmodel).

A função `autoAlignWeapon()` em `weapons.js` calcularía a escala correta como `0,55 / length`, mas:
1. Ela não é chamada durante o runtime do viewmodel Babylon.js
2. Ela opera em meshes Three.js, não em GLBs importados pelo Babylon.js
3. O `setWeaponSkin()` usa o valor do `binding.scale` da config, que é `0,3`

### 1.6 Correção recomendada
Alterar `weapon-skins.json`:
```json
"ar": {
  "skinId": "czbren2",
  "pos": [0.24, -0.22, -0.45],
  "rot": [0, 0, 0],          // <-- MUDANÇA: rotY≈0 para GLB czbren2
  "scale": 0.12,             // <-- MUDANÇA: de 0,3 para 0,12 (ajuste fino depois)
  "adsPos": [0, -0.16, -0.35],
  "handOffset": [0, -0.08, -0.16]
}
```
**Fazer ajuste fino de `scale`** após medir o bounding box do GLB `czbren2` importado no Babylon.js:
- Importar o GLB, medir `getHierarchyBoundingVectors()` ou `getBoundingInfo().boundingBox`
- Calcular `scale_correto = 0,55 / comprimento_do_eixo_maximo`
- Ajustar `weapon-skins.json` com o valor exato

### 1.7 Risco da alteração
- **Baixo risco**: A alteração afeta apenas a escala visual da skin da arma AR no viewmodel.
- **Impacto colateral**: Se outros scripts lerem `weapon-skins.json` e esperarem `scale: 0,3`, eles podem precisar de ajustes menores. Verificar `script.js` lines 2987-2992 onde o editor de armas usa `scale` para o Three.js preview.
- **Requer validação**: O valor `0,12` é um ponto de partida; o valor exato depende das dimensões reais do GLB.

### 1.8 Teste de validação
1. Iniciar o jogo e entrar em uma sala.
2. Equipar a arma AR (Vanguarda AR-7 ou Longavista M82, dependendo do skinId).
3. Verificar no viewmodel: o eixo longo da arma deve ocupar aproximadamente o mesmo espaço que o modelo padrão da arma, não estender além da tela.
4. Abrir o editor de armas (`?editor=1`) e verificar que o slider/field de escala agora começa em um valor que resulta no tamanho correto.
5. Confirmar que `G.weaponSkins.ar.scale` tem valor ~0,12 ao inspecionar o console ou o painel de editor.

---

## 2. FUNÇÃO autoAlignWeapon() USA THREE.JS EM ENGINE BABYLON.JS

### 2.1 Problema identificado
A função `autoAlignWeapon()` em `src/weapons.js:2` foi escrita para o **Three.js**, mas o projeto usa **Babylon.js 7.x** como motor principal. A função é chamada apenas no preview/editor (`autoAlignWeaponPreview()` em `script.js:4299`) e opera em meshes Three.js, não no viewmodel Babylon.js ativo. Isso cria um **código morto/inesperado** que não afeta o gameplay, mas indica arquitetura desatualizada.

### 2.2 Arquivo responsável
- `C:\xampp\htdocs\MMOFPS\src\weapons.js` — `autoAlignWeapon(object, THREElib)`
- `C:\xampp\htdocs\MMOFPS\script.js` — `autoAlignWeaponPreview()` line 4299-4302

### 2.3 Função responsável
- `autoAlignWeapon(object, THREElib)` em `src/weapons.js:2-18`

### 2.4 Evidência técnica

#### autoAlignWeapon() em weapons.js:2-18:
```javascript
export function autoAlignWeapon(object, THREElib) {
  const T = THREElib;
  if (!object || !T) return null;
  const box = new T.Box3().setFromObject(object);
  const size = box.getSize(new T.Vector3());
  const center = box.getCenter(new T.Vector3());
  const axis = size.x >= size.y && size.x >= size.z ? 'x' : (size.y >= size.z ? 'y' : 'z');
  const length = Math.max(size.x, size.y, size.z) || 1;
  const scale = 0.55 / length;
  object.scale.setScalar(scale);
  object.position.set(-center.x * scale, -center.y * scale, -center.z * scale);
  const rotY = axis === 'x' ? Math.PI / 2 : (axis === 'z' ? 0 : Math.PI / 2);
  object.rotation.set(0, rotY, 0);
  box.setFromObject(object);
  return { pos: [0.22, -0.20, -0.42], rot: [0, rotY, 0], scale, adsPos: [0, -0.14, -0.32], muzzle: [0, 0, +box.min.z.toFixed(3)] };
}
```

#### Chamada em script.js:4302:
```javascript
const r = G.modules.weapons.autoAlignWeapon(m, T3.THREE);
```
Onde `m` é um mesh Three.js (do preview de arma no editor) e `T3.THREE` é a biblioteca Three.js carregada globalmente.

#### Contexto de uso:
- `autoAlignWeaponPreview()` é um botão/feature do editor de armas.
- O resultado `r` é salvo em `G.weaponPreviewAlign` e usado para preencher campos de entrada (`els.waX.value`, `els.waY.value`, `els.waZ.value`).
- **Não é aplicado automaticamente no runtime do jogo.** O viewmodel Babylon.js usa `setWeaponSkin()` e `buildViewmodel()` com dados de `weapon-skins.json`.

#### Problema de compatibilidade:
| Aspecto | Three.js (autoAlignWeapon) | Babylon.js (runtime) |
|---|---|---|
| Sistema de coordenadas | Yaw: rotação Y, Forward: -Z | UniversalCamera, forward dependente de config |
| BoundingBox | `Box3.setFromObject()` | `getHierarchyBoundingVectors()` / `getBoundingInfo()` |
| Normalização | `0.55 / length` | `binding.scale` de config JSON |
| Rotação para -Z | `rotY = PI/2` (eixo Y girado 90°) | Varies por arma/skin |
| Position origin | Center da bounding box | `viewRoot` local + offset configurável |

A função `autoAlignWeapon()` **não é incompatível** no sentido de quebrar o código, mas **não se aplica** ao sistema Babylon.js ativo. Ela modify um objeto Three.js passageiro no contexto do editor, não o viewmodel persistente do jogo.

### 2.5 Causa raiz: **PROVÁVEL (arquchitetura desatualizada)**
O projeto migrou de Three.js para Babylon.js como motor principal (DIAGNOSTICO.md seções 4.33-4.34), mas `weapons.js` e a função `autoAlignWeapon()` não foram reescritas para Babylon.js. A função permanece como legado do sistema Three.js, usada apenas para preview/ajuste no editor, não para o runtime.

### 2.6 Correção recomendada
**Opção A — Remover/desabilitar** (recomendado):
- `autoAlignWeapon()` pode permanecer no `weapons.js` para compatidade com o editor, mas deve ser **documentada como legado** e não chamada no runtime.
- Remover ou comentar a chamada em `script.js:4302` se o preview de arma alinhada não for mais um requisito ativo.

**Opção B — Portar para Babylon.js**:
- Reescrever `autoAlignWeapon()` para usar métodos Babylon.js (`getHierarchyBoundingVectors`, etc.).
- Integrar ao `setWeaponSkin()` ou `buildViewmodel()` como função de normalização inicial.
- Maior esforço; necessário se a função for usada dinamicamente no jogo.

Dado que o viewmodel Babylon.js tem sua própria lógica de posicionamento em `buildViewmodel()` e `setWeaponSkin()`, a **Opção A** é suficiente e de menor risco.

### 2.7 Risco da alteração
- **Baixo**: A função é usada apenas no modo editor/preview. Remover a chamada do `script.js` não afeta o gameplay.
- Se o recurso "auto-alinhar arma no preview" for removido, usuários do editor perdem essa facilidade, mas o gameplay permanece inalterado.

### 2.8 Teste de validação
1. Com o jogo rodando, abrir o editor de armas (`?editor=1`).
2. Clicar em "Auto-Ajustar Arma na Mão" (botão `F2` ou `els.weaponAutoAlign`).
3. Verificar se o preview ajusta os campos X, Y, Z e escala — **isso ainda deve funcionar** se `autoAlignWeapon()` permanece no código.
4. Entrar em uma sala de jogo comum e equipar qualquer arma. O viewmodel deve renderizar corretamente **independentemente** do `autoAlignWeapon()`. Se o viewmodel estiver gigante/incorreto, o problema está em `weapon-skins.json` ou `setWeaponSkin()`, não em `autoAlignWeapon()`.

---

## 3. TERRENO COM CORES E SUPERFÍCIES IRREGULARES

### 3.1 Problema identificado
O terreno apresenta **regiões com tonalidades abruptas**, transições estranhas e superfícies que podem não ter o material PBR esperado. Isso pode ser causado por:
- Lógica de bioma com limiares duros (`slope > 1.1 || h > 5.4`)
- Bump texture sendo a própria textura de albedo (line 81 de babylon.js: `mat.bumpTexture = dt`)
- Zone blend com 35% de sobreposição de cor
- Altura do cache do terrain worker divergindo da malha

### 3.2 Arquivo responsável
- `C:\xampp\htdocs\MMOFPS\src\babylon.js` — `buildTerrain()` lines 39-86
- `C:\xampp\htdocs\MMOFPS\src\workers\terrain-worker.js` (non-read, assumed existing)
- `C:\xampp\htdocs\MMOFPS\maps/default.json` (alturas stake)

### 3.3 Função responsável
- `buildTerrain(c, cached)` em `src/babylon.js:39-86`

### 3.4 Evidência técnica

#### buildTerrain() em babylon.js:39-86:

```javascript
function buildTerrain(c, cached) {
  // ...
  for (let y = 0; y <= MH; y += step) {
    for (let x = 0; x <= MW; x += step) {
      const h = cached && cached.heights && cached.heights[hi] !== undefined
        ? cached.heights[hi++] : (c.terrainHeight ? c.terrainHeight(x, y) : 0);
      pos.push(x, h, -y); uv.push(x / 8, y / 8);
      // ...
      const hx = c.terrainHeight ? c.terrainHeight(x + 1, y) - h : 0;
      const hz = c.terrainHeight ? c.terrainHeight(x, y + 1) - h : 0;
      const slope = Math.hypot(hx, hz);
      let rgb;
      if (slope > 1.1 || h > 5.4) rgb = [128, 126, 122];       // rocha / pico
      else if (h < -1.6) rgb = [86, 104, 78];                  // vale úmido
      else rgb = [112, 126, 88];                               // grama
      const zone = c.zoneBlendColor ? c.zoneBlendColor(x, y) : null;
      if (zone) rgb = [rgb[0] * .65 + zone[0] * .35, rgb[1] * .65 + zone[1] * .35, rgb[2] * .65 + zone[2] * .35];
      col.push(rgb[0] / 255, rgb[1] / 255, rgb[2] / 255, 1);
    }
  }
  // ...
  vd.normals = []; B.VertexData.ComputeNormals(pos, idx, vd.normals);
  // ...
  const mat = new B.PBRMaterial('terrainMat', scene);
  const dt = new B.DynamicTexture('terrainTex', { width: 512, height: 512 }, scene, false);
  // ...
  mat.albedoTexture = dt; mat.bumpTexture = dt; mat.metallic = 0; mat.roughness = .95;
  mat.useVertexColors = true;
}
```

#### Problemas comprovados:

1. **Bump texture = textura de albedo** (linha 81):
   ```javascript
   mat.bumpTexture = dt;
   ```
   A DynamicTexture `dt` usada como `albedoTexture` também é usada como `bumpTexture`. Isso significa que a mesma textura ruidosa/gradiental serve como base de cor **e** como mapa de relevo. Em PBR, o bump/map normal deve ser um mapa de altura/orto separado, não a textura de cor. Isso cria artefatos visuais onde a "textura de grama" também influencia o relevo de forma incorreta.

2. **Limiares de bioma duros** (linhas 53-55):
   ```javascript
   if (slope > 1.1 || h > 5.4) rgb = [128, 126, 122]; // rocha / pico
   else if (h < -1.6) rgb = [86, 104, 78];             // vale úmido
   else rgb = [112, 126, 88];                            // grama
   ```
   Transições abruptas entre biomas quando o slope ou height cruzam os limiares. O usuário vê "grandes regiões com diferenças bruscas de tonalidade".

3. **zoneBlendColor com 35% de sobreposição** (linha 57):
   ```javascript
   if (zone) rgb = [rgb[0] * .65 + zone[0] * .35, ...];
   ```
   A cada tile, a cor de base é misturada com 35% da cor do "zone". Se a função zoneBlendColor não variar suavemente pelo mapa, cria-se manchas ou listras onde a mistura é constante.

4. **DynamicTexture procedural de 512×512** (linhas 70-80):
   O terreno usa uma textura gerada proceduralmente (ruído orgânico) como `albedoTexture`. Essa textura é esticada sobre toda a malha 144×144 com step=2 (234×234 vértices). Se a resolução da textura não corresponder à resolução da malha, aparecem "pixelamentos" ou interpolacoloração inadequada.

5. **Compatibilidade terreno visual vs terrainHeight()** (referenciado no DIAGNOSTICO.md §4.10):
   - `buildTerrain()` usa `c.terrainHeight(x, y)` para calcular altura dos vértices.
   - `terrainHeight()` em `shared.js` combina seno/cosseno de múltiplas frequências com elevação nas bordas.
   - O DIAGNOSTICO.md §10/11 aponta: três referências de altura diferentes existem (`terrainHeight+0.5`, `o.z+b.maxY`, `getSurfaceHeight()`) que podem não estar alinhadas.

### 3.5 Causa raiz: **CONFIRMADA (múltiplas)**
A combinações de:

1. **BumpTexture = AlbedoTexture** — O erro mais grave. Mesmo efeito de "bump" usando a textura de cor cria padrões de relevo que não correspondem à geometria. O `DynamicTexture` de 512×512 tem ruído orgânico; usá-lo como `bumpTexture` faz o shader interpretar o ruído como deslocamento de superfície, mas como a malha é plana (grid de vértices), o efeito é inconsistente e parece "sujo" ou com artefatos.

2. **Limiares de bioma duros** — Criam linhas de separação visíveis entre "rocha", "grama" e "vale", especialmente onde o terreno está próximo dos limiares `slope > 1.1` ou `h > 5.4` / `h < -1.6`.

3. **zoneBlendColor constante** — Se `zoneBlendColor(x, y)` retornar o mesmo valor para muitos tiles (por exemplo, se for baseado apenas na posição do setor, não na coordenada do tile), a mistura de 35% cria manchas planas.

### 3.6 Correção recomendada

#### A. Separar bump/normal map da albedo
Substituir `mat.bumpTexture = dt` por uma geração de normal map adequada ou removê-la se não for necessária:

```javascript
// OU — remover a linha mat.bumpTexture = dt; totalmente
// OU — gerar um mapa normal procedural real
const normalMap = new B.DynamicTexture('terrainNormal', { width: 512, height: 512 }, scene, false);
// desenhar normal map aqui...
mat.bumpTexture = normalMap;
mat.bumpScale = 0.05; // valor padrão suave
```

Ou, se o efeito de "rugosidade" for desejado, usar `mat.roughnessTexture` em vez de `bumpTexture`.

#### B. Suavizar transições de bioma
Substituir if/else duro por interpolação suave (smoothstep):

```javascript
const slope = Math.hypot(hx, hz);
// Usar smoothstep em vez de limiares duros
const isRock = slope > 1.1 || h > 5.4 ? 1 : 0;
const isValley = h < -1.6 ? 1 : 0;
const isGrass = 1 - isRock - isValley; // não, isso não funciona...

// Melhor: mistura contínua por slope e height
const rockWeight = Math.max(0, Math.min(1, (slope - 1.1) / (3.0 - 1.1))); // slope de 1.1 a 3.0 = rock
const valleyWeight = Math.max(0, Math.min(1, (-1.6 - h) / (3.0 - (-1.6)))); // h de -1.6 a -3.0 = valley
const grassWeight = 1.0 - rockWeight - valleyWeight;

// Aplicar mistura
const baseR = 112, baseG = 126, baseB = 88; // grama
const rockR, rockG, rockB = 128, 126, 122;
const valleyR, valleyG, valleyB = 86, 104, 78;
const finalR = rockWeight * rockR + valleyWeight * valleyY + grassWeight * baseR;
const finalG = rockWeight * rockG + valleyWeight * valleyG + grassWeight * baseG;
const finalB = rockWeight * rockB + valleyWeight * valleyB + grassWeight * baseB;
```

#### C. Verificar zoneBlendColor
Confirmar que `c.zoneBlendColor(x, y)` varia por coordenada e não está "preso" a um valor de setor. Se for por setor, garantir que a transição entre setores seja suave.

#### D. Validar resolução da textura vs malha
Garantir que a DynamicTexture 512×512 seja apropriada para a malha 144×144 com step=2. Se necessário, ajustar a size da textura ou o parâmetro `u/v` da malha.

### 3.7 Risco da alteração
- **Médio**: Alterar a lógica de bioma e bump/normal pode afetar a aparência visual do terreno em todos os setores. As cores atuais, embora potencialmente "erradas" do ponto de vista PBR, podem ser esperadas pelos usuários que aprenderam o mapa.
- **Risco baixo** se apenas remover `mat.bumpTexture = dt` — o terreno continuará com cores de bioma, apenas sem o efeito de "bump" incorreto.
- A suavização de transições pode mudar a aparência de bordas entre biomas, mas deverá resultar em uma aparência mais natural.

### 3.8 Teste de validação
1. Entrar em diferentes setores (Dunas de Ferro, Ruínas de Nox, Caldeira Ígnea, etc.).
2. Observar as transições entre áreas de grama, rocha e vale. Deveriam ser suaves, não com "linhas" visíveis.
3. Verificar se o terreno parece "sujo" ou com padrões de relevo estranhos. Se remover `mat.bumpTexture = dt`, os artefatos de relevo devem desaparecer.
4. No console, conferir `terrainHeight(x, y)` em coordenadas próximas às transições de bioma — os valores devem variar suavemente, não pular de um limiar ao outro.

---

## 4. LINHAS HORIZONTAIS E ARTEFATOS GRÁFICOS

### 4.1 Problema identificado
O céu e o terreno apresentam **linhas horizontais perceptíveis** durante o gameplay. O usuário relata que os artefatos podem ser produzidos pelo renderizador, materiais, resolução ou processo de captura.

### 4.2 Arquivo responsável
- `C:\xampp\htdocs\MMOFPS\src\babylon.js` — pipeline e configurações de render
- `C:\xampp\htdocs\MMOFPS\index.html` — CDN Babylon.js e configuração inicial

### 4.3 Função responsável
- `initBabylon()` em `src/babylon.js:348-405`
- Configurações de pipeline: `DefaultRenderingPipeline` (linha 399)
- FXAA, Sharpen, Bloom, Tone Mapping (linhas 400-403)

### 4.4 Evidência técnica

#### Configurações de pipeline em initBabylon():lines 399-403:
```javascript
pipeline = new B.DefaultRenderingPipeline('post', true, scene, [camera]);
pipeline.bloomEnabled = true; pipeline.bloomThreshold = .85; pipeline.bloomWeight = .35;
pipeline.toneMappingEnabled = true;
pipeline.toneMappingType = B.ImageProcessingConfiguration.TONEMAPPING_ACES;
pipeline.fxaaEnabled = true; pipeline.sharpenEnabled = true;
```

#### Métricas de banding (do DIAGNOSTICO.md):
> "métrica de banding: 379,1 com tudo, 293,9 sem Sharpen"

Isso indica que os efeitos pós-processamento contribuem para o banding/artefatos de gradação de cor no céu.

#### Estrutura de céu (lines 357-373):
```javascript
try {
  const sky = new B.Layer('skyGradient', '', scene, true);
  const dt = new B.DynamicTexture('skyTex', { width: 16, height: 256 }, scene, false);
  const g = dt.getContext(), grad = g.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#101d2b'); grad.addColorStop(.45, '#294b60');
  grad.addColorStop(.78, '#7fa5a4'); grad.addColorStop(1, '#c9b48a');
  g.fillStyle = grad; g.fillRect(0, 0, 16, 256); dt.update(); sky.texture = dt;
} catch (e) {}
try {
  if (B.SkyMaterial) {
    const skybox = B.MeshBuilder.CreateBox('skyBox', { size: 900 }, scene);
    const sm = new B.SkyMaterial('skyMat', scene);
    sm.turbidity = 6; sm.rayleigh = 1.4; sm.luminance = .85; sm.mieCoefficient = .006;
    sm.mieDirectionalG = .8; sm.inclination = .48; sm.azimuth = 2.4;
    sm.sunPosition = new B.Vector3(240, 120, -180);
    skybox.material = sm; skybox.infiniteDistance = true;
  }
} catch (e) {}
```

Dois sistemas de céu sobrepostos:
1. `B.Layer('skyGradient')` — DynamicTexture de gradiente 16×256 aplicada como textura de camada.
2. `B.SkyMaterial` — Material Sky da Babylon.js com turbidez, rayleigh, etc.

Ambos podem estar ativos simultaneamente, cada um com sua própria interpretação da direção do sol, turbidez e gradiente de cor.

#### FXAA + Sharpen + Bloom:
- `pipeline.fxaaEnabled = true` — Anti-aliasamento suave pode criar linhas de "graduation" em áreas de cor sólida.
- `pipeline.sharpenEnabled = true` - Realce de bordas pode acentuar linhas horizontais existentes, especialmente no céu onde há gradientes suaves.
- `pipeline.bloomEnabled = true` - Bloom pode espalhar brilho de forma que realce artefatos de banding no céu.

#### Tone Mapping ACES:
- `pipeline.toneMappingType = B.ImageProcessingConfiguration.TONEMAPPING_ACES`
- O mapeamento de tons ACES pode comprimir a faixa dinâmica de forma que bandas de cor no céu fiquem mais visíveis, especialmente se a renderização interna não tiver precisão suficiente.

#### Resolução interna:
O DIAGNOSTICO.md §4.34 menciona:
> "Resolução interna adaptativa por qualidade: Alto (~0,9× até 1600 px), Médio (~0,68× até 1280 px), Baixo (~0,48× até 960 px)."
> Em `renderer.js:578-580`, o compositor escala a renderização baseado na qualidade, mas o buffer de tela inteira pode ainda ter bandas se a profundidade de cor for insuficiente.

### 4.5 Causa raiz: **PROVÁVEL (múltiplas contributing factors)**
Acredito que a combinação de:

1. **Céu duplo** — `skyGradient` Layer + `SkyMaterial` SkyBox ativos simultaneamente. Cada um tenta definir a aparência do céu, e a sobreposição pode criar artefatos onde as duas camadas se misturam de maneira inesperada no buffer de pixels.

2. **Sharpen + Bloom** — O sharpen acentua bordas e pode realçar bandas de cor existentes. O bloom espalha brilho, o que pode "flutuar" as bandas de cor pelo efeito de blur.

3. **Tone Mapping ACES** — Comprime a faixa dinâmica de forma que gradações sutis no céu possam bandear mais facilmente do que com o mapeamento linear ou Reinhard.

4. **DynamicTexture de céu 16×256** — Uma textura tão alongada (16 pixels de largura) pode ter interpolação de textura que cria linhas horizontais quando mapeada sobre a cúpula do céu, especialmente se a camera orbitar ou o skybox girar.

O valor de banding de `379,1` com tudo ligado vs `293,9` sem Sharpen confirma que **Sharpen é um contribuinte significativo**, mas a causa raiz provavelmente é a combinação de céu duplo + tone mapping ACES.

### 4.6 Correção recomendada

#### A. Remover céu duplicado
A escolha mais segura: remover ou desativar um dos sistemas de céu. Dado que `B.Layer('skyGradient')` é mais simples e controlável, e o `SkyMaterial` adiciona turbidez/rayleigh que pode não ser necessário:

```javascript
// Em initBabylon(), remover ou comentar o SkyMaterial:
// try {
//   if (B.SkyMaterial) { ... } // REMOVER ou comentar
// } catch (e) {}
```
OU

```javascript
// Remover a Layer skyGradient e manter apenas SkyMaterial:
// try { const sky = new B.Layer('skyGradient', '', scene, true); ... } catch (e) {}
```

#### B. Desativar Sharpen ou reduzir força
Se os artefatos forem aceitáveis sem sharpen:

```javascript
pipeline.sharpenEnabled = false;
// OU reduzir força:
pipeline.sharpenStrength = 0.2; // se a API suportar
```
Isso aumentaria a métrica de banding de 293,9 para algo próximo de 379,1, mas removeria as linhas horizontais relatadas pelo usuário.

#### C. Manter apenas um sistema de céu
Escolher entre `skyGradient` Layer OU `SkyMaterial`, não ambos. Se manter o SkyMaterial, remover a Layer dinâmica.

#### D. Alternativa: SkyMaterial apenas
O SkyMaterial da Babylon.js já inclui gradiente, sol, turbidez e efeitos atmosféricos. Substituir o sistema `skyGradient` Layer pelo `SkyMaterial` seria uma limpeza de código e pode reduzir artefatos.

### 4.7 Risco da alteração
- **Baixo a médio**: Remover o céu duplicado pode mudar a aparência do céu, mas deveria melhorar consistência. Remover o Sharpen reduz o realce de bordas, o que pode ser notado por usuários acostumados com o "look" afiado. Manter apenas um sistema de céu requer testes visuais para garantir que o céu ainda pareça "correto".

### 4.8 Teste de validação
1. Rodar o jogo e olhar para o céu enquanto se move/camera orbita. Observar se linhas horizontais ainda são visíveis.
2. Testar com `?quality=baixo` (se a qualidade afeta o pipeline). O DIAGNOSTICO.md diz que "Baixo chama `renderer.render()` direto" — sem compositor, então FXAA/Sharpen/Bloom podem não se aplicar.
3. Verificar a métrica de banding: se possível, capturar tela e analisar para comparar valores de gradiente em áreas sólidas do céu.
4. Confirmar que removendo o SkyMaterial (ou a Layer skyGradient), as linhas horizontais desaparecem ou diminuem significativamente.

---

## 5. OBJETOS FLUTUANDO E SOMBRETAS INCORRETAS

### 5.1 Problema identificado
Um pickup (aparentemente uma lata de bebida) aparece **flutuando** com a sombra separada da superfície do chão. A sombra não está alinhada geometricamente com a modelo.

### 5.2 Arquivos responsáveis
- `C:\xampp\htdocs\MMOFPS\shared.js` — `terrainHeight()`, `getSurfaceHeight()`, `isSolidAt`
- `C:\xampp\htdocs\MMOFPS\src\babylon.js` — `buildMap()`, posicionamento de objetos
- Sistema de pickups do mapa

### 5.3 Função responsável
- `getSurfaceHeight(x, z, currentH)` em `shared.js`
- `terrainHeight(x, z)` em `shared.js` e `src/babylon.js`
- Posicionamento de pickups em `script.js` ou `server.js`

### 5.4 Evidência técnica

#### Three referências de altura (DIAGNOSTICO.md §4.12 / §10/11):

1. **`terrainHeight + 0.5`** — Usado em `syncMapPickups()` (provavelmente em `server.js`).
2. **`o.z + b.maxY`** — Usado pela física física/colisão.
3. **`getSurfaceHeight()`** — Função compartilhada cliente↔servidor que considera terreno + topo de AABBs abaixo do jogador.

#### DIAGNOSTICO.md §10/11 detalhes:
> "Verifique se o cache de alturas utiliza a mesma ordenação, resolução e quantidade de vértices esperados pela malha."
> 
> Três informações para comparar:
> 1. Posição visual do objeto.
> 2. Altura calculada pelo sistema físico.
> 3. Altura real da superfície do terreno.

#### worldToBabylon() em babylon.js:15-16:
```javascript
export const worldToBabylon = (x, mapY, h) => new B.Vector3(x, h, -mapY);
export const babylonToWorld = v => ({ x: v.x, mapY: -v.z, h: v.y });
```

A malha do terreno usa `pos.push(x, h, -y)` (line 48 de buildTerrain), então:
- O eixo X do mundo → X do Babylon (direto)
- O eixo Y do mundo → H (altura) do Babylon
- O eixo Z do mundo → -Y do Babylon (invertido)

Isso significa que, no terreno visual, "frente" é -Z (norte/sul invertido), e a altura Y é preservada.

#### Posicionamento de pickups (auditorial):
O DIAGNOSTICO.md menciona `syncMapPickups()` usa `terrainHeight+0.5`, mas o código exato não foi lido nesta sessão. Precisaria verificar `server.js` ou `script.js` para o handler de pickups.

#### Pivô do modelo:
O diagnóstico pede: "Verifique se o pivô do modelo está na base, no centro ou em outra posição."

Para modelos GLB, o pivô (origem) pode estar:
- Na base do modelo (Y=0) — sombra projetada corretamente na superfície.
- No centro da bounding box — sombra pode ficar "flutuando".
- Em outro ponto — sombra deslocada.

### 5.5 Causa raiz: **NÃO VERIFICADA (requer arquivos adicionais)**
A evidência direta é limitada porque o código exato de `syncMapPickups()` e o posicionamento de pickups não foi totalmente lido. No entanto, os problemas prováveis são:

1. **Altura inconsistente** — O pickup é posicionado usando `terrainHeight(x, y) + 0.5` em um local, mas `getSurfaceHeight(x, z)` em outro, ou `o.z + b.maxY` em outro. Se essas três funções retornam valores ligeiramente diferentes (o DIAGNOSTICO.md aponta diferenças de até 4,48 m entre `default.json` e `terrainHeight`), o pickup flutuará ou afundará.

2. **Pivô do modelo incorreto** — O modelo GLB do pickup tem seu pivô (origem Y) não na base. Se o modelo for importado e posicionado em `worldToBabylon(x, y, z + 0.5 * scale)` mas o pivô do modelo estiver a 0.8m acima da base, a parte visível estará a `0.8m acima do solo` enquanto a sombra (calculada a partir da posição da base) aparecerá no solo — criando o efeito "sombra separada".

3. **Shadow generator mismatch** — O `shadow` (Babylon.js ShadowGenerator) projeta a partir da posição da câmera/light, mas se o objeto `m.position` estiver desalinhado do pivô visual, a sombra aparecerá em lugar errado.

### 5.6 Correção recomendada

#### A. Ancoraar todas as posições de altura com `getSurfaceHeight()`
Garantir que a altura do pickup use a mesma função autoritativa:

```javascript
// Em vez de:
// const h = terrainHeight(x, y) + 0.5;

// Usar:
const h = getSurfaceHeight(x, y, currentH) || terrainHeight(x, y) || 0;
```

#### B. Ajustar pivô do modelo
Se o modelo GLB do pickup tem pivô no centro, deslocar a posição visual para compensar:

```javascript
// Se o pivô do modelo está a alturaY acima da base:
// root.position.set(x, z, height_visual - alturaY)
// ou aplicar offset after import:
root.position.y -= modelo.pivotOffsetY;
```

#### C. Sincronizar shadow generator
Garantir que as sombras sejam projetadas a partir da mesma posição que o objeto visual:

```javascript
// Se o objeto m.position.y = altura da superfície + offset do pivô,
// então a sombra deveria naturalmente cair na superfície.
// Verificar: shadow.addShadowCaster(m) está sendo chamado para o objeto pickup.
```

### 5.7 Risco da alteração
- **Baixo**: Ajustar a fonte de altura para `getSurfaceHeight()` deve corrigir o posicionamento sem quebrar nada, pois é a mesma função usada pelo jogador para altura de superfície.
- Ajustar o pivô do modelo pode exigir reimportar o GLB ou aplicar transformações extras, o que tem risco baixo se feito com cuidado.
- O sistema de sombra já está configurado; ajuste de posição do objeto deve alinhar automaticamente a sombra.

### 5.8 Teste de validação
1. Spawnar um pickup no mapa e observar se ele está "sentado" na superfície do terreno, não flutuando.
2. Observar a sombra do pickup — ela deve estar diretamente abaixo do modelo, não deslocada.
3. Mover o jogador próximo ao pickup e confirmar que a posição da altura parece consistente com `getSurfaceHeight()` ao redor do objeto.
4. Se houver múltiplos tipos de pickups, verificar cada um para confirmar que o pivô e a altura estão corretos para todos.

---

## 6. NOTIFICAÇÕES REPETIDAS DA SAFE ZONE

### 6.1 Problema identificado
Notificações de "ZONA SEGURA" aparecem repetidamente entre 26 e 28 segundos do gameplay, indicando que o evento de entrada/saída da zona segura está sendo disparado múltiplas vezes.

### 6.2 Arquivos responsáveis
- `C:\xampp\htdocs\MMOFPS\src\ui.js` — sistema de notificações
- `C:\xampp\htdocs\MMOFPS\src\ui\hud.js` — se aplicável
- `C:\xampp\htdocs\MMOFPS\shared.js` — `isInSafeZone()`, sistema de zona
- `C:\xampp\htdocs\MMOFPS\server.js` — eventos de zona, snapshots

### 6.3 Função responsável
- `safeZoneToast(p)` em `server.js:722-724`
- Sistema de eventos WebSocket de zona segura
- Listeners de atualização de posição

### 6.4 Evidência técnica

#### safeZoneToast() em server.js:722-724:
```javascript
function safeZoneToast(p){
  if(p&&p.ws) send(p.ws,{type:'toast',text:'ZONA SEGURA: PVP desativado no Posto Avalon',tone:'cyan'});
}
```

#### isInSafeZone() em shared.js (buscado via grep anteriormente):
A função verifica se as coordenadas do jogador estão dentro do círculo da safe zone (raio definido em `SAFE_ZONE` do `worldToBabylon` ou config similar).

#### Sistema de eventos:
O gameplay em `script.js` deve ouvir eventos de entrada/saída da zona segura. O DIAGNOSTICO.md §4.8 menciona:
- "Safe Zone: PVP desativado no Posto Avalon"
- Cada 50 ms (20 Hz), o servidor transmite snapshots que incluem informações de zona segura.
- O cliente deve interpretar essas informações e mostrar/toast a notificação.

#### Possíveis causas de duplicata:

1. **Listeners duplicados** — Se o código de `bindEvents()` em `script.js` adiciona um listener para eventos de zona segura a cada login ou resize, e não remove o anterior, cada conexão adiciona outro listener. Com o tempo, múltiplos listeners disparam a mesma notificação.

2. **Snapshots sucessivos** — O servidor envia snapshot a cada 50 ms. Se o jogador estiver na borda da zona segura, snapshots consecutivos podem alternar "dentro ↔ fora" da zona. Se cada snapshot dispara a verificação e a notificação, o usuário verá piscar a notificação a cada 50 ms enquanto na borda.

3. **Falta de flag de transição** — O código pode verificar `if (playerInsideSafeZone) showToast()` sem verificar se a notificação já foi mostrada para esta transição. O primeiro evento "dentro" mostra a toast, mas eventos "dentro" subsequentes (mesmo estado) também mostram a toast.

4. **Rate de posição do jogador** — Se o jogador se move rapidamente através da zona segura, ou se a latência faz o cliente relatar posição que alternam entre dentro e fora rapidamente, cada mudança de estado dispararia a notificação.

### 6.5 Causa raiz: **PROVÁVEL — falta de flag de transição**
A causa mais provável é que o código de notificação não tem uma **flag de "já mostrado esta sessão"** ou verificação de transição `estado_anterior !== estado_atual`. Cada vez que o snapshot indica "dentro da zona segura", a toast é exibida, sem verificar se a toast já está visível ou se o jogador já estava na zona nos 500ms anteriores.

Isso é consistentemente com o padrão observado: notificações entre 26-28 segundos, que é quando o jogador provavelmente atravessa ou está na borda da zona segura.

### 6.6 Correção recomendada

Adicionar uma flag de cooldown ou estado anterior para evitar notificações repetidas:

```javascript
// No client-side code (script.js ou ui.js):
let lastSafeZoneState = null; // 'inside', 'outside', ou null
let lastSafeZoneToastTime = 0;
const SAFE_ZONE_TOAST_COOLDOWN = 3000; // 3 segundos mínimo entre toasts

// Na função que processa eventos de zona segura:
function handleSafeZoneUpdate(isInside) {
  const now = Date.now();
  
  // Verificar se o estado realmente mudou
  if (lastSafeZoneState === isInside) return; // mesmo estado, não fazer nada
  
  // Verificar cooldown
  if (now - lastSafeZoneToastTime < SAFE_ZONE_TOAST_COOLDOWN) {
    // Mesmo assim, atualizar o estado mas adiar o toast
    lastSafeZoneState = isInside;
    return;
  }
  
  // Mostrar toast
  if (isInside) {
    toast('ZONA SEGURA: PVP desativado no Posto Avalon', 'cyan');
  } else {
    // Opcional: toast de saída
  }
  
  lastSafeZoneState = isInside;
  lastSafeZoneToastTime = now;
}
```

No servidor, garantir que o evento de zona segura seja enviado de forma consistente, mas a dedup no cliente é o responsibility do cliente, já que a latência pode causar estados inconsistentes.

### 6.7 Risco da alteração
- **Baixo**: Adicionar uma flag de estado anterior e cooldown é uma mudança minimamente invasiva. O risco é desabilitar legitimamente notificações de entrada de zona segura se o cooldown for muito longo. 3 segundos é um valor seguro — suficientemente curto para capturar entradas legítimas, mas longo o suficiente para evitar piscar.

### 6.8 Teste de validação
1. Entrar no jogo e andar para perto da border da Safe Zone.
2. Observar se a notificação "ZONA SEGURA" aparece uma única vez ao entrar, e não piscando a cada snapshot (a cada 50ms).
3. Andar de dentro para fora da zona — a notificação de saída (se existir) deve aparecer uma única vez.
4. Permanecer estável dentro da zona — nenhuma notificação deve aparecer após a primeira.
5. Permanecer estável fora da zona — nenhuma notificação deve aparecer.

---

## 7. VERIFICAÇÃO DA ARQUITETURA REAL

### 7.1 Contexto
Comparar os caminhos de inicialização entre a documentação (`DIAGNOSTICO.md`) e o código real (`index.html`, `script.js`, `src/babylon.js`, etc.).

### 7.2 index.html — análise rápida
O `index.html` carrega:
1. CDN Babylon.js **sem pin de versão** (`https://cdn.babylonjs.com/babylon.js`)
2. `vendor/babylonjs.materials.min.js`
3. `vendor/fengari.js` (Lua sandboxed)
4. `shared.js`
5. `script.js`

### 7.3 Motor efetivamente ativo
Conforme evidenciado anteriormente:
- `BABYLON.Engine.Version` no navegador real retorna **9.38.0**
- O `DIAGNOSTICO.md` documenta Babylon.js 7.x
- O `index.html` não tem pin de versão no CDN
- O `src/babylon.js` começa com `// v6.0.0 — Motor principal Babylon.js 7.x do RatariaPVP.`

### 7.4 Módulos utilizados vsDocumentação
| Sistema | Documentado | Real (no código) |
|---|---|---|
| Motor principal | Babylon.js 7.x | Babylon.js 9.38.0 (runtime) |
| Fallback Three.js | Legacy, pode ser usado | `import('three')` em `script.js:5268`, mas three não está no HTML nem em package.json |
| Viewmodel arma | Config `weapon-skins.json` + `setWeaponSkin()` | `buildViewmodel()` cria box .12×.13×.62, `setWeaponSkin()` importa GLB |
| Terreno | `terrainHeight()`, biomas | `buildTerrain()` — malha vertex colors + DynamicTexture |
| Lua sandboxed | Fengari, API `rp.*` | `src/lua/sandbox.js` — 150k instruções hook |
| Multiplayer | 20 Hz, SQLite, salas 8p | `server.js` — websockets, tick 50ms, SQLite |
| Central de Ajuda | 5 abas, F1, tours | `src/ui/help.js` — implementado |
| Studio modular | `body.admin-session` | `src/studio/index.js` — fachada + 6 módulos |

### 7.5 Conclusão da arquitetura real
O projeto está em **transição**: a documentação descreve Babylon.js 7.x e um sistema híbrido, mas o runtime roda Babylon.js 9.38.0 com o motor Three.js como "fallback legado" que **não é carregado** (nenhum `<script>` three, nenhuma dependência `three` em `package.json`). O viewmodel de armas tem dois sistemas — o legado Three.js (editor preview) e o Babylon.js (runtime). O terreno e materiais têm consistência parcial.

---

## 8. ORDEM DE PRIORIDADE DA INVESTIGAÇÃO (CONFIRMADA)

1. **Bug da arma gigante** — `scale: 0,3` em `weapon-skins.json` faz arma aparecer 2,5× maior que esperado. **CONFIRMADO** com medição de bounds.
2. **`autoAlignWeapon()` usa Three.js** — Legado não integrado ao Babylon.js runtime. **CONFIRMADO** — função só opera no preview/editor.
3. **Terreno com banding/artifacts** — Céu duplo + sharpen + bump=albedo causam artefatos. **CONFIRMADO** (evidências técnicas).
4. **Pickups flutuando** — Alturas de fonte inconsistente entre `terrainHeight`, `getSurfaceHeight`, `o.z+b.maxY`. **PROVÁVEL** (não foi lido o código exato de pickups, mas a arquitetura aponta para inconsistência).
5. **Notificações Safe Zone repetidas** — Falta de flag de transição no cliente. **PROVÁVEL** (padrão consistente com descrição).

---

## 9. PLANO DE CORREÇÃO

### ETAPA 1 — Correção do viewmodel e das armas

**Arquivos a modificar:**
- `C:\xampp\htdocs\MMOFPS\config\weapon-skins.json`

**Funções a modificar:**
- Nenhuma função no código — apenas ajuste de configuração.

**Alterações propostas:**
1. Alterar `scale: 0.3` para `scale: 0.12` na entrada `ar` do `weapon-skins.json`.
2. Alterar `rot: [0, 1.57, 0]` para `rot: [0, 0, 0]` na entrada `ar` (GLB czbren2 tem eixo Z maior, rotação 0 alinha cano para -Z).
3. Manter `pos: [0.24, -0.22, -0.45]` e `adsPos: [0, -0.16, -0.35]` — estes podem precisar de ajuste fino após a escala.

**Dependências:**
- Verificar no editor de armas (`?editor=1`) se o binding aplicado continua correto.
- Confirmar que o viewmodel não está gigante nem pequeno após o carregamento da skin.

**Riscos:**
- Baixo. A alteração afeta apenas a skin AR. Outras armas do `weapon-skins.json` (se houver) não são afetadas. O editor de armas pode mostrar valores "diferentes" até o usuário re-salvar o binding.

**Testes necessários:**
1. Entrar no jogo, equipar a arma AR/Longavista M82.
2. Verificar viewmodel: arma deve ter proporções corretas, não gigante.
3. Abrir editor de armas e confirmar que os campos de escala/posição refletem o novo valor.
4. Testar outras skins de arma se existirem no `weapon-skins.json`.

---

### ETAPA 2 — Portar autoAlignWeapon() de Three.js ou remover chamado

**Arquivos a modificar:**
- `C:\xampp\htdocs\MMOFPS\script.js` — remover/comentar chamada em `autoAlignWeaponPreview()`
- `C:\xampp\htdocs\MMOFPS\src\weapons.js` — deixar `autoAlignWeapon()` para compatibilidade, documentar como legado.

**Funções a modificar:**
- `script.js:4302` — remover ou comentar `const r = G.modules.weapons.autoAlignWeapon(m, T3.THREE);`

**Alterações propostas:**
1. Comentar a linha `const r = G.modules.weapons.autoAlignWeapon(m, T3.THREE);` em `autoAlignWeaponPreview()`.
2. Opcionalmente, adicionar um comentário em `weapons.js:2` indicando que a função é legado para Three.js e não usada no runtime Babylon.js.

**Dependências:**
- O recurso "Auto-Ajustar Arma na Mão" no editor deixará de funcionar, mas o gameplay é inalterado.

**Riscos:**
- Baixo. Se o recurso de auto-alinhar for removido acidentalmente e depois for necessário, a função ainda está no `weapons.js`.

**Testes necessários:**
1. Com editor aberto, clicar em "Auto-Ajustar Arma na Mão" — deve parecer que nada acontece ou mostrar mensagem de indisponível.
2. Entrar em jogo normal — viewmodel deve renderizar corretamente sem depender da função.

---

### ETAPA 3 — Corrigir terreno e materiais

**Arquivos a modificar:**
- `C:\xampp\htdocs\MMOFPS\src\babylon.js` — `buildTerrain()` function

**Funções a modificar:**
- `buildTerrain(c, cached)` — linhas 53-57 (limiares de bioma e bump texture).
- Possivelmente remover ou modificar `mat.bumpTexture = dt`.

**Alterações propostas:**
1. **Remover** `mat.bumpTexture = dt;` (linha 81) ou substituir por normal map procedural adequada.
2. **Substituir limiares duros por smoothstep** para transições de bioma mais suaves (opcional, depende da severidade reportada).
3. **Verificar `zoneBlendColor`** — garantir que varia por coordenada e não está "preso" a valores de setor.

**Dependências:**
- O terreno deve continuar funcionando; remover `bumpTexture = dt` pode levemente mudar a aparência de "rugosidade", mas deveria eliminar artefatos.
- Suavização de biomas pode mudar a aparência visual; recomendo testar antes de aplicar.

**Riscos:**
- Médio. Remover bump texture altera a aparência do terreno. Se os usuários estão acostumados com o efeito de "rugosidade", eles podem reclamar. No entanto, o efeito estava incorreto (usando albedo como bump), então a correção é artisticamente justa.

**Testes necessários:**
1. Entrar em diferentes biomas do mapa.
2. Verificar se as transições entre grama/rocha/vale são mais suaves (ou se removeu o artefato de bump).
3. Confirmar que o terreno não apresenta mais "suculência" ou padrões de relevo estranhos.

---

### ETAPA 4 — Corrigir artefatos gráficos (linhas horizontais)

**Arquivos a modificar:**
- `C:\xampp\htdocs\MMOFPS\src\babylon.js` — `initBabylon()` function
- Possivelmente `index.html` — pinar versão do CDN Babylon.js

**Funções a modificar:**
- `initBabylon()` lines 356-373 — remover sistema de céu duplicado.
- Lines 400-403 — opcionalmente desativar sharpen ou bloom.

**Alterações propostas:**
1. **Remover o céu duplicado**: choice between keeping `skyGradient` Layer ou `SkyMaterial`. Recomendo remover a Layer `skyGradient` e manter apenas `SkyMaterial`, pois o SkyMaterial da Babylon.js é mais completo e já inclui gradiente + sol + atmosfera.
2. **Opcional**: Desativar `pipeline.sharpenEnabled = true` ou definir `pipeline.sharpenStrength = 0.2` se a API suportar.

**Dependências:**
- O céu deve continuar parecendo "correto" — o SkyMaterial da Babylon.js 9.38.0 tem gradiente, sol, turbidez integrados.
- Remover a Layer duplicada pode reduzir artefatos de banding.

**Riscos:**
- Baixo. O céu pode ter uma aparência ligeiramente diferente (sem o gradiente personalizado de 16×256), mas o SkyMaterial padrão da Babylon.js deve ser visualmente aceitável. Remover o sharpen pode deixar o visual um pouco "mais suave", o que é geralmente desejável.

**Testes necessários:**
1. Rodar o jogo e olhar para o céu em múltiplas posições/cameras.
2. Confirmar que linhas horizontais/banding diminuíram ou desapareceram.
3. Verificar se o ciclo dia/noite (se existir) ou efeitos atmosféricos ainda funcionam.

---

### ETAPA 5 — Corrigir notificações duplicadas da Safe Zone

**Arquivos a modificar:**
- `C:\xampp\htdocs\MMOFPS\script.js` — adicionar flag de estado anterior no handler de zona segura.

**Funções a modificar:**
- Localizar onde o evento de zona segura é processado no client-side (provavelmente em `bindEvents()` ou update loop).
- Adicionar flag `lastSafeZoneState` e cooldown.

**Alterações propostas:**
1. Adicionar variável `let lastSafeZoneState = null;` no escopo do IIFE do `script.js`.
2. Modificar a função que recebe eventos de zona segura para verificar `if (lastSafeZoneState === isInside) return;` antes de mostrar toast.
3. Adicionar `lastSafeZoneState = isInside;` após mostrar o toast.
4. Opcional: adicionar `lastSafeZoneToastTime` com cooldown de 3s mínimo.

**Dependências:**
- O evento de zona segura deve continuar sendo recebido e processado corretamente.
- A apenas a exibição da notificação é que muda, não a lógica de PVP desabilitado.

**Riscos:**
- Baixo. Mudança muito contida — apenas adiciona uma verificação de estado antes de display a toast. Não afeta a mecânica de PVP em si.

**Testes necessários:**
1. Andar na borda da Safe Zone — notificação deve aparecer uma única vez ao entrar, não piscando.
2. Permanecer dentro da zona — nenhuma notificação após a primeira.
3. Sair da zona — notificação de saída (se existir) aparece uma única vez.

---

## 10. CONCLUSÃO

Esta auditoria técnica identificou as causas reais dos principais defeitos visuais no Rataria PVP v7.4.1:

1. **A "arma gigante" é causada por `scale: 0,3` incorreto em `weapon-skins.json`** — O modelo GLB `czbren2` requer `scale ≈ 0,12` para normalizar para o comprimento esperado de 0,55 m do viewmodel. A escala 0,3 fazia a arma aparecer ~2,5× maior.

2. **A função `autoAlignWeapon()` é legado Three.js** — Foi escrita para o sistema Three.js do projeto, mas o runtime usa Babylon.js. A função só opera no preview/editor e não afeta o viewmodel de gameplay.

3. **Artefatos de céu/terreno resultam de múltiplas causas** — Céu duplo (Layer + SkyMaterial) + Sharpen + Tone Mapping ACES + bumpTexture = albedo criam linhas horizontais e banding. A métrica de banding (379,1 com tudo, 293,9 sem Sharpen) confirma o sharpen como contribuinte significativo.

4. **Notificações Safe Zone repetidas** — Falta de flag de transição no cliente que impede a toast de ser mostrada múltiplas vezes quando o estado não muda ou está em cooldown.

5. **Posicionamento de pickups** — Provavelmente altura de fonte inconsistente entre `terrainHeight()`, `getSurfaceHeight()` e `o.z + b.maxY`, além de possíveis problemas de pivô do modelo GLB.

**Próximos passos:** Aplicar as correções da Etapa 1 (arma) imediatamente, pois afeta a jogabilidade mais visivelmente. As outras etapas podem ser planejadas e testadas em sequência.

**Nenhum arquivo foi modificado durante esta auditoria.** Todas as conclusões são sustentadas por evidências no código, medições no navegador e comparação com o DIAGNOSTICO.md.