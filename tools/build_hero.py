"""Inserts the layered hero (plate + idle character + orbiting software tiles) into site/index.html.
Re-runnable: replaces the block between <!-- HERO-LAYERS --> markers."""
import re
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
ICONES = RAIZ / "fonte/icones"
INDEX = RAIZ / "site/index.html"

# name, simple-icons file (None = lettered tile), colour, lettering
LOGOS = [
    ("Claude", "claude", "#D97757", None),
    ("ChatGPT", "openai", "#F8FAFC", None),
    ("Figma", "figma", "#F24E1E", None),
    ("Google Analytics 4", "googleanalytics", "#E37400", None),
    ("Microsoft Clarity", None, "#60A5FA", "Cl"),
    ("Shopify", "shopify", "#7AB55C", None),
    ("GitHub", "github", "#F8FAFC", None),
    ("React", "react", "#61DAFB", None),
    ("JavaScript", "javascript", "#F7DF1E", None),
    ("WordPress", "wordpress", "#3A9BDC", None),
    ("Elementor", "elementor", "#E2507A", None),
    ("Webflow", "webflow", "#4D8EF7", None),
    ("WooCommerce", "woocommerce", "#A46BBF", None),
    ("Klaviyo", None, "#F8FAFC", "K"),
    ("Yotpo", None, "#93C5FD", "Y"),
    ("Recharge", None, "#93C5FD", "Rc"),
    ("Rebuy", None, "#93C5FD", "Rb"),
    ("Adobe Photoshop", "adobephotoshop", "#31A8FF", None),
    ("Adobe Illustrator", "adobeillustrator", "#FF9A00", None),
]


def tile(nome, arq, cor, letra):
    if arq:
        d = re.search(r'<path d="([^"]+)"', (ICONES / f"{arq}.svg").read_text(encoding="utf-8")).group(1)
        g = f'<svg viewBox="0 0 24 24"><path fill="{cor}" d="{d}"/></svg>'
    else:
        g = f'<b style="color:{cor}">{letra}</b>'
    return f'<span class="orb-tile" title="{nome}">{g}</span>'


tiles = "\n      ".join(tile(*l) for l in LOGOS)
nomes = ", ".join(l[0] for l in LOGOS)

BLOCO = f'''<!-- HERO-LAYERS -->
    <div class="heroi" data-heroi aria-hidden="true">
      <img class="heroi-plate" src="assets/hero/background/plate.webp" alt="" width="1920" height="1080" fetchpriority="high"/>
      <svg class="heroi-orbitas heroi-orbitas--tras"></svg>
      <img class="heroi-personagem" src="assets/hero/character/explorer.webp" alt="" width="1920" height="1080" fetchpriority="high"/>
      <svg class="heroi-orbitas heroi-orbitas--frente"></svg>
      <div class="heroi-tiles">
      {tiles}
      </div>
    </div>
    <p class="sr-only">Pablo Estrada as the Pablux Digital Explorer, floating in space, surrounded by the tools he works with: {nomes}.</p>
    <!-- /HERO-LAYERS -->'''

html = INDEX.read_text(encoding="utf-8")
if "<!-- HERO-LAYERS -->" in html:
    html = re.sub(r"<!-- HERO-LAYERS -->.*?<!-- /HERO-LAYERS -->", lambda m: BLOCO, html, flags=re.S)
else:
    alvo = '<canvas class="cine-canvas" aria-hidden="true"></canvas>'
    html = html.replace(alvo, alvo + "\n    " + BLOCO, 1)
html = html.replace('<link rel="preload" as="image" href="assets/frames/desktop/f_0001.webp"/>',
                    '<link rel="preload" as="image" href="assets/hero/background/plate.webp"/>\n<link rel="preload" as="image" href="assets/hero/character/explorer.webp"/>')
INDEX.write_text(html, encoding="utf-8")
print("hero layers:", len(LOGOS), "tiles")
