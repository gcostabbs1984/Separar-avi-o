"""Reconstrói o A320 GLB a partir de partes menores de 25 MiB.

Uso:
    python tools/reassemble_glb.py models/a320.parts models/a320.glb
"""

from __future__ import annotations

import json
import sys
from pathlib import Path


def main() -> None:
    if len(sys.argv) != 3:
        raise SystemExit(
            "Uso: python tools/reassemble_glb.py models/a320.parts models/a320.glb"
        )

    parts_dir = Path(sys.argv[1]).resolve()
    output_path = Path(sys.argv[2]).resolve()
    manifest_path = parts_dir / "a320.glb.manifest.json"

    if not manifest_path.is_file():
        raise FileNotFoundError(f"Manifesto não encontrado: {manifest_path}")

    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    if manifest.get("format") != "a320-glb-parts-v1":
        raise ValueError("Formato de manifesto inválido.")

    entries = manifest.get("parts") or []
    if not entries:
        raise ValueError("O manifesto não contém partes.")

    output_path.parent.mkdir(parents=True, exist_ok=True)
    total = 0

    with output_path.open("wb") as destination:
        for index, entry in enumerate(entries, start=1):
            name = entry.get("name")
            expected_size = int(entry.get("size", -1))
            part_path = parts_dir / name

            if not part_path.is_file():
                raise FileNotFoundError(f"Parte ausente: {part_path}")

            actual_size = part_path.stat().st_size
            if actual_size != expected_size:
                raise ValueError(
                    f"Tamanho incorreto em {name}: esperado {expected_size}, encontrado {actual_size}"
                )

            with part_path.open("rb") as source:
                while chunk := source.read(1024 * 1024):
                    destination.write(chunk)
                    total += len(chunk)

            print(f"Parte {index}/{len(entries)} adicionada: {name}")

    expected_total = int(manifest.get("originalSize", -1))
    if total != expected_total:
        output_path.unlink(missing_ok=True)
        raise ValueError(
            f"Tamanho final incorreto: esperado {expected_total}, encontrado {total}"
        )

    header = output_path.read_bytes()[:12]
    if len(header) < 12 or header[:4] != b"glTF":
        output_path.unlink(missing_ok=True)
        raise ValueError("O arquivo reconstruído não possui um cabeçalho GLB válido.")

    declared_length = int.from_bytes(header[8:12], "little")
    if declared_length != total:
        output_path.unlink(missing_ok=True)
        raise ValueError(
            f"Comprimento declarado pelo GLB ({declared_length}) difere do arquivo ({total})."
        )

    print(f"GLB reconstruído com sucesso: {output_path} ({total:,} bytes)")


if __name__ == "__main__":
    main()
