#!/usr/bin/env bash
# Adds the approved cyber visor + slight smile to every scene, then regenerates the scroll film from the clean hero master.
set -u
cd "$(dirname "$0")/.."
mkdir -p fonte/scenes/v1
EDIT="Edit the first image. Keep EVERYTHING exactly identical — framing, composition, camera, the man's pose, body, suit, hair, environment, lighting and colours — and change only his face in two ways, matching the character sheet (second image): (1) he wears the slim futuristic cyber visor: one flat narrow horizontal band of clear transparent acrylic only as tall as the eye area, angular V-shaped cut-out on the nose bridge, squared ends wrapping slightly around the temples, edges edge-lit in blue #60A5FA with fine glowing blue HUD engravings and a small targeting ring over one eye, eyes visible through the clear acrylic, correct perspective for his head angle; (2) a slight natural closed-mouth smile, a relaxed happy smirk, no teeth. His identity must not change. Do NOT insert, paste, frame or show any of the reference images, thumbnails, cards or insets anywhere in the output; the output is only the edited first image."
for c in mission-brief mission-control expertise about contact; do
  [ -f "fonte/scenes/v1/$c.png" ] || cp "fonte/scenes/$c.png" "fonte/scenes/v1/$c.png"
  case $c in mission-brief) a="4:3";; *) a="16:9";; esac
  python tools/or_image_ref.py --modelo google/gemini-3-pro-image --aspect $a --resolucao 2K \
    --ref "fonte/scenes/v1/$c.png" --ref fonte/character/master/01-face-sheet-v4.png --ref fonte/character/glasses/ref-visor-product.png \
    --saida "fonte/scenes/$c.png" --prompt "$EDIT" 2>&1 | tail -1 | cut -c1-120
done

python ~/.claude/skills/site-cinematografico/scripts/or_video.py --modelo google/veo-3.1 --primeiro-quadro fonte/hero/hero-master-1080.png --duracao 8 --resolucao 1080p --aspect 16:9 \
  --saida fonte/hero/cinematic-sequence/abertura-explorer.mp4 --prompt "One continuous slow cinematic shot, no cuts. The young man in the white spacesuit, wearing slim clear futuristic visor glasses with soft blue edge light and a slight relaxed smile, floats weightless and calm; his face, visor, curly hair and suit stay exactly the same throughout. The camera drifts smoothly forward and slightly to the right, gliding gently past him while he slowly turns a little in zero gravity, then continues toward the curved blue planet horizon as its thin atmosphere glows brighter and fills more of the frame. Fine luminous data particles drift slowly through space, stars stay stable, soft blue nebula haze. Calm, majestic, premium science-fiction film, smooth steady motion, natural minimal facial movement, no talking, no flashes, no new objects, no scene change." 2>&1 | tail -1
