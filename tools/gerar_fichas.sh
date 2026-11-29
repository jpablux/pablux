#!/usr/bin/env bash
# Phase 2 — master character reference sheets for "The Pablux Digital Explorer".
set -u
cd "$(dirname "$0")/.."
P=fonte/character/prompts.md
bloco() { awk -v h="## $1" '$0==h{f=1;next} /^## /{f=0} f' "$P" | tr '\n' ' '; }
ID=$(bloco IDENTITY); SUIT=$(bloco SUIT); LOOK=$(bloco LOOK)
R="--ref fonte/character/references/pablo-front.png --ref fonte/character/references/pablo-three-quarter.png"
X="--ref fonte/character/references/pablux-x.png --ref fonte/character/suit/03-suit-details.png"
G="python tools/or_image_ref.py --modelo google/gemini-3-pro-image --aspect 16:9 --resolucao 2K"

$G $R $X --saida fonte/character/master/01-face-sheet-v2.png --prompt "Professional character reference sheet (face), clean presentation on a seamless dark navy #0B1120 studio background. Six head-and-shoulders portraits of the SAME man, arranged in a neat 3x2 grid with even spacing: top row — front view neutral expression, left three-quarter view, right three-quarter view; bottom row — left side profile, front view close-up neutral, front view natural subtle closed-mouth smile. In every portrait only the suit collar and upper chest are visible. Identity must be identical in all six. $ID $SUIT $LOOK No text, no labels, no captions." 2>&1 | tail -1 | cut -c1-200

$G $R $X --saida fonte/character/master/02-body-turnaround-v2.png --prompt "Professional full-body character turnaround sheet on a seamless dark navy #0B1120 studio floor and background, even soft lighting. Four full-body views of the SAME man standing in a relaxed neutral pose, arms slightly away from the body, shown left to right: front view, three-quarter front view, side view, rear view (showing the backpack). Consistent scale, feet visible, same suit in every view. $ID $SUIT $LOOK No text, no labels, no captions." 2>&1 | tail -1 | cut -c1-200

# suit details v1 approved as reference; not regenerated
