"""Builds the case-study pages (site/work/<slug>.html) from content/cases.json.

Usage:  python build_cases.py
"""
import html
import json
from pathlib import Path

RAIZ = Path(__file__).resolve().parent
dados = json.loads((RAIZ / "content" / "cases.json").read_text(encoding="utf-8"))
SAIDA = RAIZ / "site" / "work"
SAIDA.mkdir(parents=True, exist_ok=True)
e = html.escape

WHATS_SVG = (RAIZ / "site" / "index.html").read_text(encoding="utf-8").split('<a class="whats"', 1)[1].split("</a>", 1)[0]
WHATS_SVG = WHATS_SVG[WHATS_SVG.index("<svg"):]


def paragrafos(texto):
    return "\n".join(f"<p>{e(p.strip())}</p>" for p in texto.split("\n\n") if p.strip())


def pagina(i, caso, casos):
    secoes = []
    pendentes = 0
    for n, (chave, titulo) in enumerate(dados["sections"], 1):
        bloco = caso["content"].get(chave, {})
        if bloco.get("text", "").strip():
            corpo = paragrafos(bloco["text"])
        else:
            pendentes += 1
            corpo = f'<p class="pendente">To be added: {e(bloco.get("pending") or titulo)}</p>'
        secoes.append(f'<section class="painel revelar" aria-labelledby="s-{chave}"><h2 id="s-{chave}" data-n="{n:02d}">{e(titulo)}</h2>\n{corpo}\n</section>')

    meta = "\n".join(
        f"<div><dt>{e(k)}</dt><dd>{e(v) if v else 'To be added'}</dd></div>" for k, v in caso["meta"].items()
    )
    tags = "".join(f"<li>{e(t)}</li>" for t in caso["tags"])
    ant, prox = casos[i - 1], casos[(i + 1) % len(casos)]
    num = f"{i + 1:02d}"
    robots = '<meta name="robots" content="noindex"/>\n' if pendentes else ""

    return f"""<!DOCTYPE html>
<html lang="en" data-theme="dark" data-base="../">
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1"/>
<title>{e(caso['title'])} · Case study · Pablo Estrada</title>
<meta name="description" content="{e(caso['summary'])}"/>
{robots}<meta property="og:type" content="article"/>
<meta property="og:site_name" content="Pablux"/>
<meta property="og:title" content="{e(caso['title'])} · Pablo Estrada"/>
<meta property="og:description" content="{e(caso['summary'])}"/>
<meta property="og:image" content="https://pablux.vercel.app/assets/social/og.jpg"/>
<meta name="twitter:card" content="summary_large_image"/>
<meta name="theme-color" content="#030712"/>
<link rel="icon" type="image/png" href="../assets/favicon.png"/>
<link rel="apple-touch-icon" href="../assets/apple-touch-icon.png"/>
<script>try{{var t=localStorage.getItem("pablux-theme");if(t)document.documentElement.dataset.theme=t}}catch(e){{}}</script>
<link rel="preconnect" href="https://fonts.googleapis.com"/>
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin=""/>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&amp;family=Inter:wght@400;500;600&amp;family=Plus+Jakarta+Sans:wght@500;600;700;800&amp;display=swap"/>
<link rel="stylesheet" href="../estilo.css"/>
</head>
<body>
<canvas class="estrelas" aria-hidden="true"></canvas>
<a class="pular" href="#conteudo">Skip to content</a>
<header class="topo">
  <a class="marca" href="../index.html" aria-label="Pablux, home">
    <img src="../assets/logo.png" alt="Pablux" class="marca-logo marca-logo--claro" width="920" height="270"/>
    <img src="../assets/logo-escuro.png" alt="" aria-hidden="true" class="marca-logo marca-logo--escuro" width="920" height="270"/>
  </a>
  <nav class="menu" aria-label="Main">
    <a href="../index.html" class="menu-extra">Home</a>
    <a href="../index.html#work" aria-current="page">Work</a>
    <a href="../index.html#expertise" class="menu-extra">Expertise</a>
    <a href="../index.html#about" class="menu-extra">About</a>
    <a href="../index.html#contact" class="menu-extra">Contact</a>
    <a class="menu-cta" href="#" data-curriculo data-track="resume_download" hidden>Resume</a>
    <button class="tema" type="button" aria-label="Switch to light mode" data-tema-botao>
      <svg class="tema-sol" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/></svg>
      <svg class="tema-lua" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.6A8.3 8.3 0 0 1 9.4 4a8.3 8.3 0 1 0 10.6 10.6Z"/></svg>
    </button>
  </nav>
</header>

<main id="conteudo" class="caso-pagina">
  <img src="../assets/img/missoes.webp" alt="" class="arte arte--fundo"/>
  <nav class="migalha" aria-label="Breadcrumb"><a href="../index.html#work">← All work</a></nav>
  <header class="painel caso-cabeca revelar">
    <span class="rotulo"><b>{num}</b> Mission · Case study</span>
    <h1>{e(caso['title'])}</h1>
    <p>{e(caso['summary'])}</p>
    <ul class="chips chips--mini">{tags}</ul>
    <dl class="caso-meta">
{meta}
    </dl>
  </header>
  <div class="caso-corpo">
{chr(10).join(secoes)}
  </div>
  <nav class="caso-nav" aria-label="More case studies">
    <a class="painel" href="{ant['slug']}.html" data-track="case_study_open" data-label="{ant['slug']}"><small>Previous</small>{e(ant['title'])}</a>
    <a class="painel proximo" href="{prox['slug']}.html" data-track="case_study_open" data-label="{prox['slug']}"><small>Next</small>{e(prox['title'])}</a>
  </nav>
</main>

<footer class="rodape">
  <div class="painel rodape-painel">
    <img src="../assets/logo.png" alt="Pablux" class="rodape-logo marca-logo--claro" width="920" height="270" loading="lazy"/>
    <img src="../assets/logo-escuro.png" alt="" aria-hidden="true" class="rodape-logo marca-logo--escuro" width="920" height="270" loading="lazy"/>
    <span class="rodape-lema">Design. Data. Digital Experiences.</span>
    <a href="mailto:mail@jpabloestrada.com">mail@jpabloestrada.com</a>
    <span data-link="linkedin" hidden><a href="#" rel="noopener" target="_blank">LinkedIn</a></span>
    <span data-link="github" hidden><a href="#" rel="noopener" target="_blank">GitHub</a></span>
    <span>© <span data-ano></span> Pablo Estrada · Guatemala City</span>
    <a href="#conteudo" class="voltar">Back to top <span aria-hidden="true">↑</span></a>
  </div>
</footer>

<a class="whats" data-whats aria-label="Message Pablo on WhatsApp" rel="noopener" target="_blank" data-track="whatsapp_click">
  {WHATS_SVG}
</a>

<div class="aviso-privacidade" data-consentimento hidden role="region" aria-label="Analytics consent">
  <p>This site uses Google Analytics and Microsoft Clarity to understand how it's used. No ads, no data sold.</p>
  <div class="acoes"><button class="botao botao--mini" type="button" data-aceitar>Accept</button><button class="botao botao--linha botao--mini" type="button" data-recusar>Decline</button></div>
</div>

<script src="../config.js"></script>
<script src="../app.js"></script>
</body>
</html>
""", pendentes


casos = dados["cases"]
for i, caso in enumerate(casos):
    conteudo, pendentes = pagina(i, caso, casos)
    (SAIDA / f"{caso['slug']}.html").write_text(conteudo, encoding="utf-8")
    print(f"work/{caso['slug']}.html  ({pendentes} section(s) still pending{', noindex' if pendentes else ''})")
