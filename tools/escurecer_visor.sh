#!/usr/bin/env bash
# Darkens the visor lens (smoked tint) on the face sheet, the hero master and every scene. One reference = the image itself.
set -u
cd "$(dirname "$0")/.."
TINT="Edit this exact image. Keep EVERYTHING pixel-identical — framing, composition, the man's face shape, smile, skin, hair, beard, pose, suit, environment, lighting and colours. Change ONLY the lens of his futuristic visor glasses: make the acrylic a dark smoked tint (deep navy-blue, about 80 percent opaque), so his eyes are only barely visible behind it as faint dark shapes; keep the visor's exact shape, its blue #60A5FA edge light and the fine blue HUD engravings (they should now glow clearly against the dark lens), with a subtle glossy reflection on the lens surface. Do not add any inset, thumbnail, card, text or extra person."
G="python tools/or_image_ref.py --modelo google/gemini-3-pro-image --resolucao 2K"
$G --aspect 16:9 --ref fonte/character/master/01-face-sheet-v4.png --saida fonte/character/master/01-face-sheet-v5.png --prompt "$TINT Apply it to every portrait in the sheet, with correct perspective." 2>&1 | tail -1 | cut -c1-110
$G --aspect 16:9 --ref fonte/hero/v2/hero-master.png --saida fonte/hero/hero-master-tint-raw.png --prompt "$TINT" 2>&1 | tail -1 | cut -c1-110
for c in mission-brief mission-control expertise about contact; do
  case $c in mission-brief) a="4:3";; *) a="16:9";; esac
  $G --aspect $a --ref "fonte/scenes/v2/$c.png" --saida "fonte/scenes/$c.png" --prompt "$TINT" 2>&1 | tail -1 | cut -c1-110
done
