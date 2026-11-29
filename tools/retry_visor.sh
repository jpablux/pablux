#!/usr/bin/env bash
set -u
cd "$(dirname "$0")/.."
TINT="Edit this exact image. Keep EVERYTHING pixel-identical — framing, composition, the man's face shape, smile, skin, hair, beard, pose, suit, environment, lighting and colours. Change ONLY the lens of his futuristic visor glasses: make the acrylic a dark smoked tint (deep navy-blue, about 80 percent opaque), so his eyes are only barely visible behind it as faint dark shapes; keep the visor's exact shape, its blue #60A5FA edge light and the fine blue HUD engravings (they should now glow clearly against the dark lens), with a subtle glossy reflection on the lens surface. Do not add any inset, thumbnail, card, text or extra person."
for c in expertise about contact; do
  for i in 1 2 3 4 5 6 7 8; do
    out=$(python tools/or_image_ref.py --modelo google/gemini-3-pro-image --resolucao 2K --aspect 16:9 --ref "fonte/scenes/v2/$c.png" --saida "fonte/scenes/$c.png" --prompt "$TINT" 2>&1 | tail -1)
    echo "$c try $i: ${out:0:80}"
    case "$out" in OK*) break;; esac
    sleep 75
  done
done
