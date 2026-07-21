"""Audita um GLB no Blender sem modificar o arquivo original.

Uso:
  blender --background --python tools/audit_glb.py -- models/a320.glb reports/a320_audit.json
"""

from __future__ import annotations

import json
import sys
from pathlib import Path

import bpy


def args_after_double_dash() -> list[str]:
    if "--" not in sys.argv:
        return []
    return sys.argv[sys.argv.index("--") + 1 :]


def vec(values) -> list[float]:
    return [float(v) for v in values]


def main() -> None:
    args = args_after_double_dash()
    if len(args) != 2:
        raise SystemExit(
            "Uso: blender --background --python tools/audit_glb.py -- input.glb output.json"
        )

    input_path = Path(args[0]).resolve()
    output_path = Path(args[1]).resolve()

    if not input_path.is_file():
        raise FileNotFoundError(f"GLB não encontrado: {input_path}")

    bpy.ops.wm.read_factory_settings(use_empty=True)
    result = bpy.ops.import_scene.gltf(filepath=str(input_path))
    if "FINISHED" not in result:
        raise RuntimeError(f"Falha ao importar {input_path}")

    objects = []
    for obj in sorted(bpy.data.objects, key=lambda item: item.name.lower()):
        mesh = obj.data if obj.type == "MESH" else None
        objects.append(
            {
                "name": obj.name,
                "type": obj.type,
                "parent": obj.parent.name if obj.parent else None,
                "location": vec(obj.location),
                "rotation_euler": vec(obj.rotation_euler),
                "scale": vec(obj.scale),
                "dimensions": vec(obj.dimensions),
                "visible_viewport": not obj.hide_viewport,
                "mesh": {
                    "name": mesh.name,
                    "vertices": len(mesh.vertices),
                    "edges": len(mesh.edges),
                    "polygons": len(mesh.polygons),
                    "materials": [slot.material.name if slot.material else None for slot in obj.material_slots],
                    "shape_keys": (
                        [key.name for key in mesh.shape_keys.key_blocks]
                        if mesh.shape_keys
                        else []
                    ),
                }
                if mesh
                else None,
            }
        )

    actions = []
    for action in sorted(bpy.data.actions, key=lambda item: item.name.lower()):
        actions.append(
            {
                "name": action.name,
                "frame_range": [float(action.frame_range[0]), float(action.frame_range[1])],
                "fcurves": len(action.fcurves),
            }
        )

    report = {
        "source": str(input_path),
        "object_count": len(bpy.data.objects),
        "mesh_count": len(bpy.data.meshes),
        "material_count": len(bpy.data.materials),
        "image_count": len(bpy.data.images),
        "action_count": len(bpy.data.actions),
        "objects": objects,
        "materials": sorted(material.name for material in bpy.data.materials),
        "images": sorted(image.name for image in bpy.data.images),
        "actions": actions,
    }

    output_path.parent.mkdir(parents=True, exist_ok=True)
    output_path.write_text(json.dumps(report, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"Relatório criado: {output_path}")


if __name__ == "__main__":
    main()
