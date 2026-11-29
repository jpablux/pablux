#!/usr/bin/env bash
# v4 · stylized illustration: restyles every scene and art piece, then regenerates the scroll film from the hero master.
set -u
cd "$(dirname "$0")/.."
P=fonte/character/prompts.md
bloco() { awk -v h="## $1" '$0==h{f=1;next} /^## /{f=0} f' "$P" | tr '\n' ' '; }
ID=$(bloco IDENTITY); SUIT=$(bloco SUIT); ST=$(bloco STYLE); NEG=$(bloco NEGATIVE)
REFS="--ref fonte/character/references/toon-portrait.png --ref fonte/character/references/toon-uniform-sheet.png"
gera() { # out aspect prompt refs...
  local out=$1 a=$2 pr=$3; shift 3
  for t in 1 2 3; do
    r=$(python tools/or_image_ref.py --modelo google/gemini-3-pro-image --aspect $a --resolucao 2K "$@" --saida "$out" --prompt "$pr" 2>&1 | tail -1)
    echo "$(basename $out) try $t: ${r:0:110}"; case "$r" in OK*) return;; esac; sleep 60
  done
}
CENA="Redraw the FIRST image as a stylized illustration. Keep its exact composition, framing, camera angle, the man's pose and position, the environment and every object in it. Replace the realistic man with the illustrated character from the SECOND image (his face, hair and smile; he no longer wears any glasses or visor) wearing the uniform from the THIRD image. Render the whole frame, character and environment, in the illustration style of the second image."
for c in mission-brief mission-control expertise about contact; do
  case $c in mission-brief) a="4:3";; *) a="16:9";; esac
  gera "fonte/scenes/$c.png" $a "$CENA $ID $SUIT $ST $NEG" --ref "fonte/scenes/v3/$c.png" $REFS
done
ARTE="Redraw the FIRST image as a stylized illustration in the exact rendering style of the SECOND image (the illustrated portrait), but WITHOUT any person: do not add the man or any character. Keep the first image's exact composition, framing, subject, objects, colours and the dark edges that fade to black. $ST $NEG"
gera fonte/contato.png 16:9 "$ARTE" --ref fonte/v3-arte/contato.png --ref fonte/character/references/toon-portrait.png
gera fonte/expertise.png 16:9 "$ARTE" --ref fonte/v3-arte/expertise.png --ref fonte/character/references/toon-portrait.png
gera fonte/missoes.png 16:9 "$ARTE" --ref fonte/v3-arte/missoes.png --ref fonte/character/references/toon-portrait.png
gera fonte/bento-estacao.png 4:3 "$ARTE The laptop screen shows only abstract shapes, no readable text or numbers." --ref fonte/v3-arte/bento-estacao.png --ref fonte/character/references/toon-portrait.png
gera fonte/bento-terra.png 1:1 "$ARTE Keep Central America and Guatemala clearly in the same place on the globe." --ref fonte/v3-arte/bento-terra.png --ref fonte/character/references/toon-portrait.png

for t in 1 2 3 4 5 6; do
  out=$(python ~/.claude/skills/site-cinematografico/scripts/or_video.py --modelo google/veo-3.1 --primeiro-quadro fonte/hero/hero-master-1080.png --duracao 8 --resolucao 1080p --aspect 16:9 \
    --saida fonte/hero/cinematic-sequence/abertura-explorer.mp4 --prompt "One continuous slow cinematic shot, no cuts, in the exact stylized illustrated look of the first frame (polished digital illustration, clean smooth shading, not photorealistic) maintained throughout. The young man with curly hair in the white spacesuit, with a slight relaxed smile and no helmet or glasses, floats weightless and calm; his face, hair and suit stay exactly the same throughout. The camera drifts smoothly forward and slightly to the right, gliding gently past him while he slowly turns a little in zero gravity, then continues toward the curved blue planet horizon as its thin atmosphere glows brighter and fills more of the frame. Fine luminous particles drift slowly, stars stay stable, soft blue nebula haze. Calm, majestic, smooth steady motion, natural minimal facial movement, no talking, no flashes, no new objects, no scene change." 2>&1 | tail -1)
  echo "video try $t: ${out:0:120}"; case "$out" in OK*) break;; esac; sleep 90
done
echo DONE
