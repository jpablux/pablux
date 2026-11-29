#!/usr/bin/env python3
"""Generate an image on OpenRouter with reference images (identity / style conditioning).

Same endpoint as the skill's or_image.py (POST /api/v1/images), plus:
  --ref PATH        reference image (repeatable, up to 14 for Gemini 3 Pro Image)
  --fundo           background: auto | transparent | opaque (models that support it)
  --qualidade       quality for models that support it (e.g. high)

Example:
  python tools/or_image_ref.py --ref fonte/character/references/front.png --prompt "..." \
      --aspect 16:9 --resolucao 2K --saida fonte/character/master/sheet.png
"""
import argparse
import base64
import mimetypes
import sys
from pathlib import Path

SKILL = Path.home() / ".claude/skills/site-cinematografico/scripts"
sys.path.insert(0, str(SKILL))
from or_comum import custo, requisicao  # noqa: E402


def data_url(caminho):
    p = Path(caminho)
    tipo = mimetypes.guess_type(p.name)[0] or "image/png"
    return f"data:{tipo};base64,{base64.b64encode(p.read_bytes()).decode()}"


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--prompt", required=True)
    ap.add_argument("--modelo", default="google/gemini-3-pro-image")
    ap.add_argument("--ref", action="append", default=[])
    ap.add_argument("--aspect", default="16:9")
    ap.add_argument("--resolucao")
    ap.add_argument("--fundo")
    ap.add_argument("--qualidade")
    ap.add_argument("--saida", required=True)
    a = ap.parse_args()

    corpo = {"model": a.modelo, "prompt": a.prompt, "aspect_ratio": a.aspect}
    if a.resolucao:
        corpo["resolution"] = a.resolucao
    if a.fundo:
        corpo["background"] = a.fundo
    if a.qualidade:
        corpo["quality"] = a.qualidade
    if a.ref:
        corpo["input_references"] = [{"type": "image_url", "image_url": {"url": data_url(r)}} for r in a.ref]

    r = requisicao("POST", "/images", corpo, timeout=600)
    itens = r.get("data") or []
    if not itens or not itens[0].get("b64_json"):
        sys.exit(f"No image in response: {str(r)[:500]}")
    saida = Path(a.saida)
    tipo = itens[0].get("media_type", "image/png")
    ext = {"image/jpeg": ".jpg", "image/webp": ".webp"}.get(tipo, ".png")
    if saida.suffix.lower() != ext:
        saida = saida.with_suffix(ext)
    saida.parent.mkdir(parents=True, exist_ok=True)
    saida.write_bytes(base64.b64decode(itens[0]["b64_json"]))
    print(f"OK: {saida} {custo(r.get('usage'))}")


if __name__ == "__main__":
    main()
