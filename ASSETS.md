# Pablux — Digital Explorer asset map

Masters (high-res, never published) live in `fonte/`. Optimized production files live in `site/assets/`.
Personal reference photos stay in `fonte/character/references/` only — they are not part of the public site.

## Character (approved)
| What | Master |
|---|---|
| Reference photos + logo/X | `fonte/character/references/` |
| **Current style (v4): stylized illustration, no visor** | portrait `fonte/character/references/toon-portrait.png` · uniform sheet `fonte/character/references/toon-uniform-sheet.png` |
| Earlier photoreal sheets (v3 and before, retired) | `fonte/character/master/`, `fonte/character/suit/`, `fonte/character/glasses/`, spec in `fonte/character/prompts-v3-realista.md` |
| Prompt blocks reused in every generation | `fonte/character/prompts.md` |

## Hero
| Layer | Master | Production |
|---|---|---|
| A · Background without the character | `fonte/hero/background/hero-plate.png` | `site/assets/hero/background/plate.webp` (1920×1080) |
| B · Character, transparent, exact hero pose | `fonte/hero/character/hero-character.png` (+ `hero-mask*.png`) | `site/assets/hero/character/explorer.webp` (1920×1080, alpha) |
| C/D · Particles, stars | drawn in code (starfield canvas, `app.js`) | — |
| E · Software logos | `fonte/icones/*.svg` (Simple Icons, CC0) | inlined in `index.html` by `tools/build_hero.py` |
| F · Orbital paths | drawn in code (SVG, `app.js` · Hero) | — |
| G · Full composition | `fonte/hero/hero-master.png` | `site/assets/social/og.jpg` |
| H · Idle animation | code: 12px float, 1.4° tilt, 7s loop | — |
| I · Scroll film (frame 1 = G) | `fonte/hero/cinematic-sequence/abertura-explorer.mp4` | `site/assets/hero/cinematic-sequence/{desktop,mobile}/` (160 frames) |

Earlier versions (photoreal): no visor in `fonte/hero/v1/` + `fonte/scenes/v1/`; clear visor in `v2/`; dark visor in `v3/` (+ `fonte/v3-arte/` for the art without the character). The raw v4 hero frame is `fonte/hero/v4/hero-raw.png`.

Hand-off: during the first 5% of the scroll the film holds on frame 1, the float settles to zero, the tiles drift out and fade,
then the layers cross-fade into the film. All of it is a function of scroll position, so scrolling back up reverses it.

## Scenes with the character
| Section | Master | Production |
|---|---|---|
| Mission Brief (bento) | `fonte/scenes/mission-brief.png` | `site/assets/mission-brief/explorer-laptop.webp` |
| Mission Control | `fonte/scenes/mission-control.png` | `site/assets/mission-control/explorer-analyst.webp` |
| Expertise | `fonte/scenes/expertise.png` | `site/assets/expertise/explorer-network.webp` |
| About | `fonte/scenes/about.png` | `site/assets/about/explorer-moon.webp` |
| Contact | `fonte/scenes/contact.png` | `site/assets/contact/explorer-transmission.webp` |

## Regenerating
- `tools/gerar_v4.sh` — v4 restyle: five scenes, five art pieces, then the scroll film.
- `tools/or_image_ref.py` — image generation with reference images (identity conditioning).
- `tools/escurecer_visor.sh` — smoked-lens pass · `tools/atualizar_oculos.sh` — visor + smile pass over the scenes and the film · `tools/gerar_fichas.sh` — character sheets · `tools/gerar_cenas.sh` — section scenes · `tools/build_hero.py` — hero tiles.
- Missing official SVGs (lettered tiles for now): Microsoft Clarity, Klaviyo, Yotpo, Recharge, Rebuy → drop them in `fonte/icones/` and add the file name in `tools/build_hero.py`.
