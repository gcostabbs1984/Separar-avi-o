"""Extrai o maior GLB incorporado em base64 de um HTML.

Uso:
  python tools/extract_embedded_glb.py jogo.html models/a320.glb

O script procura data URIs e blocos base64 que decodifiquem para o cabeçalho GLB `glTF`.
"""

from __future__ import annotations

import base64
import re
import sys
from pathlib import Path


def candidates(text: str):
    patterns = [
        r"data:model/gltf-binary;base64,([A-Za-z0-9+/=\r\n]+)",
        r"data:application/octet-stream;base64,([A-Za-z0-9+/=\r\n]+)",
        r"['\"]([A-Za-z0-9+/]{100000,}={0,2})['\"]",
    ]
    seen: set[str] = set()
    for pattern in patterns:
        for match in re.finditer(pattern, text, flags=re.IGNORECASE):
            raw = re.sub(r"\s+", "", match.group(1))
            if raw not in seen:
                seen.add(raw)
                yield raw


def main() -> None:
    if len(sys.argv) != 3:
        raise SystemExit("Uso: python tools/extract_embedded_glb.py jogo.html models/a320.glb")

    input_path = Path(sys.argv[1]).resolve()
    output_path = Path(sys.argv[2]).resolve()

    if not input_path.is_file():
        raise FileNotFoundError(input_path)

    text = input_path.read_text(encoding="utf-8", errors="ignore")
    valid: list[bytes] = []

    for raw in candidates(text):
        try:
            data = base64.b64decode(raw, validate=False)
        except Exception:
            continue
        if len(data) >= 20 and data[:4] == b"glTF":
            valid.append(data)

    if not valid:
        raise RuntimeError("Nenhum GLB incorporado foi encontrado no HTML.")

    data = max(valid, key=len)
    output_path.parent.mkdir(parents=True, exist_ok=True)
    output_path.write_bytes(data)
    print(f"GLB extraído: {output_path} ({len(data):,} bytes)")


if __name__ == "__main__":
    main()
