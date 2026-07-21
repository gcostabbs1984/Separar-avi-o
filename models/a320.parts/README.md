# Partes do A320

Envie nesta pasta todos os arquivos gerados pelo divisor:

- `a320.glb.part001`
- `a320.glb.part002`
- `a320.glb.part003` (quando existir)
- `a320.glb.manifest.json`

Cada parte deve ter menos de 25 MiB para poder ser enviada pelo navegador do GitHub.

Depois, execute:

```bash
python tools/reassemble_glb.py models/a320.parts models/a320.glb
```

O script confere a ordem, o tamanho das partes e o cabeçalho GLB antes de gerar `models/a320.glb`.
