# Interações do cockpit

Esta etapa implementa somente a identificação, o toque/clique e o movimento visual dos controles. Os sistemas completos da aeronave serão ligados depois.

## Estado atual

O código já oferece:

- distinção entre toque curto e arrasto da câmera;
- suporte a mouse e tela sensível ao toque;
- identificação do controle pelo nome do nó GLB;
- nome, finalidade e estado ao apontar;
- animação suave de botão, chave, seletor, proteção e alavanca;
- estados discretos, como `CRANK`, `NORM` e `IGN_START`;
- evento `cockpit-control-change` para futura conexão com os sistemas do avião;
- preservação da matriz original do nó.

## Dependência obrigatória

O arquivo `models/a320.glb` precisa ser enviado ao repositório. Sem ele, os campos `nodeNames` em `src/cockpit/default-controls.js` permanecem vazios e nenhum objeto real pode ser ligado ao código.

Depois do envio, execute:

```bash
blender --background --python tools/audit_glb.py -- models/a320.glb reports/a320_audit.json
```

O relatório deve ser usado para descobrir quais objetos correspondem a `Objeto 2`, `Objeto 30`, `Objeto 70` e aos demais controles.

## Carregamento correto no Cesium

O modelo precisa ser criado com seleção habilitada:

```js
const aircraftModel = await Cesium.Model.fromGltfAsync({
  url: "models/a320.glb",
  modelMatrix,
  allowPicking: true,
  incrementallyLoadTextures: true
});
viewer.scene.primitives.add(aircraftModel);
```

Depois do carregamento:

```js
import { installCockpitInteractions } from "./src/cockpit/install.js";

const cockpit = await installCockpitInteractions({
  Cesium,
  viewer,
  model: aircraftModel,
  onControlChange({ id, previousState, state }) {
    console.log(`[Cockpit] ${id}: ${previousState} -> ${state}`);
  }
});
```

## Como mapear um objeto real

Ao confirmar que `Objeto_70` é o seletor de modo dos motores, preencha:

```js
{
  id: "engine_mode_selector",
  // ...
  nodeNames: ["Objeto_70"]
}
```

É possível informar mais de um nome candidato quando diferentes exportações do GLB usam nomes distintos:

```js
nodeNames: ["ENG_MODE_SELECTOR", "EngineMode", "Objeto_70"]
```

## Ajuste da animação

Cada controle possui uma configuração semelhante a:

```js
animation: {
  kind: "rotate",
  axis: [0, 1, 0],
  angleDeg: 90,
  durationMs: 190,
  pivot: [0, 0, 0]
}
```

- `axis`: eixo local da peça.
- `angleDeg`: movimento total entre o primeiro e o último estado.
- `durationMs`: duração da animação.
- `pivot`: pivô local, usado somente quando a origem do objeto não está na dobradiça ou no eixo.

Para um botão de pressão:

```js
animation: {
  kind: "press",
  axis: [0, 0, -1],
  distanceMeters: 0.003,
  durationMs: 110
}
```

## Regras de segurança

- Não mover o painel inteiro para simular um botão.
- Não adivinhar o nome de um nó.
- Não separar peças soldadas antes de gerar uma cópia e uma prévia.
- Preservar o GLB original.
- Ajustar eixo, ângulo e pivô somente depois de observar o movimento real.
