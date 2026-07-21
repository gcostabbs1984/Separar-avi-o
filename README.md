# Separar avião

Projeto para analisar o Airbus A320 original do simulador, identificar os objetos do cockpit, preservar o modelo e tornar os controles interativos.

## Estrutura esperada

- `index.html` — versão atual do simulador.
- `models/a320.glb` — modelo original completo do Airbus A320.
- `models/airport-pushback.glb` — trator de pushback.
- `models/ground-power-unit.glb` — GPU.
- `referencias/pushback-303L.png` — trajetória de saída do stand 303L.
- `tools/audit_glb.py` — auditoria de nós, malhas, materiais e animações.
- `tools/separate_loose_parts.py` — separação segura somente de partes desconectadas.

## Regras do projeto

1. Nunca substituir ou recriar o A320 original.
2. Nunca criar blocos visíveis sobre os botões.
3. Preservar materiais, texturas, UVs, escala, posição e hierarquia.
4. Primeiro auditar o GLB; depois classificar cada controle.
5. Objetos separados serão animados diretamente.
6. Partes desconectadas poderão ser separadas em uma cópia.
7. Peças fundidas usarão hotspot invisível quando não houver separação segura.
8. O pushback deve sair em ré do 303L, curvar à direita e alinhar com a taxiway.

## Controles prioritários

- ENG MASTER 1 e 2
- ENGINE MODE SELECTOR: CRANK / NORM / IGN START
- LANDING LIGHTS
- RUNWAY TURN OFF LIGHTS
- NOSE LIGHT
- NAV & LOGO
- BEACON
- STROBE
- SEAT BELTS
- GEAR LEVER
- PARKING BRAKE
- SIDE STICK
- ENGINE FIRE GUARDS
- FCU e MCDU
