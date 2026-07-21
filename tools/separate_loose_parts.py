"""Separa apenas partes desconectadas de malhas do cockpit em uma CÓPIA do GLB.

Uso:
  blender --background --python tools/separate_loose_parts.py -- models/a320.glb output/a320_loose_parts.glb

O script não tenta cortar peças soldadas e não altera o arquivo original.
"""

from __future__ import annotations

import sys
from pathlib import Path

import bpy


def args_after_double_dash() -> list[str]:
    if "--" not in sys.argv:
        return []
    return sys.argv[sys.argv.index("--") + 1 :]


def main() -> None:
    args = args_after_double_dash()
    if len(args) != 2:
        raise SystemExit(
            "Uso: blender --background --python tools/separate_loose_parts.py -- input.glb output.glb"
        )

    input_path = Path(args[0]).resolve()
    output_path = Path(args[1]).resolve()

    if not input_path.is_file():
        raise FileNotFoundError(f"GLB não encontrado: {input_path}")
    if input_path == output_path:
        raise ValueError("O arquivo de saída deve ser diferente do original.")

    bpy.ops.wm.read_factory_settings(use_empty=True)
    result = bpy.ops.import_scene.gltf(filepath=str(input_path))
    if "FINISHED" not in result:
        raise RuntimeError(f"Falha ao importar {input_path}")

    original_names = {obj.name for obj in bpy.data.objects}

    for obj in list(bpy.data.objects):
        if obj.type != "MESH":
            continue

        bpy.ops.object.select_all(action="DESELECT")
        obj.select_set(True)
        bpy.context.view_layer.objects.active = obj

        bpy.ops.object.mode_set(mode="EDIT")
        bpy.ops.mesh.select_all(action="SELECT")
        bpy.ops.mesh.separate(type="LOOSE")
        bpy.ops.object.mode_set(mode="OBJECT")

    # Nomes estáveis para facilitar o mapeamento no jogo.
    used: set[str] = set()
    for obj in sorted(bpy.data.objects, key=lambda item: item.name.lower()):
        base = obj.name
        candidate = base
        index = 1
        while candidate in used:
            index += 1
            candidate = f"{base}_part_{index:03d}"
        obj.name = candidate
        used.add(candidate)

    output_path.parent.mkdir(parents=True, exist_ok=True)
    result = bpy.ops.export_scene.gltf(
        filepath=str(output_path),
        export_format="GLB",
        export_apply=False,
        export_yup=True,
        export_animations=True,
        export_materials="EXPORT",
        export_cameras=True,
        export_lights=True,
    )
    if "FINISHED" not in result:
        raise RuntimeError(f"Falha ao exportar {output_path}")

    created = sorted(name for name in (obj.name for obj in bpy.data.objects) if name not in original_names)
    print(f"GLB de trabalho criado: {output_path}")
    print(f"Objetos novos após separação: {len(created)}")


if __name__ == "__main__":
    main()
