#!/usr/bin/env python3
"""Empacota um relatório HTML do repositório num único arquivo que abre em qualquer máquina.

Serve para a revisão (`revisao_requisitos.py revisar|consolidar`) e para a auditoria de
desenvolvimento (`auditoria_dev.py auditar`). O HTML gerado abre com dois cliques (file://),
sem servidor e sem internet:

- imagens, capturas e vídeos locais ficam embutidos uma só vez (base64) e viram `blob:` ao abrir;
- cada protótipo e cada prévia de componente (HTML em `05-design/`) é embutido com o CSS, o JS,
  as imagens e as fontes, e carregado no iframe por `srcdoc`. Os parâmetros que o protótipo lê
  de `location.search` (`state`, `size`, `theme`) passam por `window.__MFP_Q`, então os
  seletores de estado e de tamanho da página continuam funcionando;
- as fontes do Google Fonts (DM Sans, Fraunces) são baixadas uma vez, guardadas em
  `~/.cache/mfp-standalone/` e embutidas como `data:` (só os subconjuntos latin e latin-ext);
- links para documentos do repositório (Markdown etc.) deixam de ser links: o caminho fica na
  dica (title), porque o arquivo não vai junto. Dentro dos protótipos, links para outras
  páginas não navegam.

Uso (a partir da raiz do repositório; só biblioteca padrão):

    python3 -I 10-revisoes-de-requisitos/_ferramentas/empacotar_standalone.py <relatorio.html> <saida.html> [--titulo "…"]
"""
from __future__ import annotations

import argparse
import base64
import hashlib
import html
import json
import mimetypes
import os
import re
import sys
import urllib.parse
import urllib.request

CACHE = os.path.join(os.path.expanduser("~"), ".cache", "mfp-standalone")
UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36"
SUBCONJUNTOS = ("latin", "latin-ext")
MIME_EXTRA = {".webm": "video/webm", ".mp4": "video/mp4", ".mov": "video/quicktime", ".svg": "image/svg+xml",
              ".woff2": "font/woff2", ".json": "application/json", ".js": "text/javascript", ".css": "text/css",
              ".html": "text/html", ".md": "text/markdown"}


def mime_de(p: str) -> str:
    ext = os.path.splitext(p)[1].lower()
    return MIME_EXTRA.get(ext) or mimetypes.guess_type(p)[0] or "application/octet-stream"


def data_uri(p: str) -> str:
    with open(p, "rb") as f:
        return f"data:{mime_de(p)};base64,{base64.b64encode(f.read()).decode()}"


def local(ref: str) -> bool:
    return bool(ref) and not re.match(r"^(#|[a-z][a-z0-9+.-]*:|//|\{\{|\$\{)", ref, re.I) and not ref.startswith("/")


def separar(ref: str) -> tuple[str, str, str]:
    """caminho, ?query, #fragmento"""
    ref = html.unescape(ref)
    caminho, _, frag = ref.partition("#")
    caminho, _, q = caminho.partition("?")
    return urllib.parse.unquote(caminho), ("?" + q if q else ""), ("#" + frag if frag else "")


def raiz(base: str) -> str:
    p = base
    while p != os.path.dirname(p):
        if os.path.exists(os.path.join(p, ".git")):
            return p
        p = os.path.dirname(p)
    return base


def e_proto(c: str, r: str) -> bool:
    """HTML de design (protótipo de tela ou prévia de componente): vai embutido e abre por srcdoc."""
    return c.endswith(".html") and os.path.relpath(c, r).startswith("05-design" + os.sep)


# ------------------------------------------------------------------ fontes do Google

def baixar(url: str) -> bytes:
    os.makedirs(CACHE, exist_ok=True)
    alvo = os.path.join(CACHE, hashlib.sha256(url.encode()).hexdigest()[:24])
    if os.path.exists(alvo):
        with open(alvo, "rb") as f:
            return f.read()
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=30) as r:
        dados = r.read()
    with open(alvo, "wb") as f:
        f.write(dados)
    return dados


def css_google(url: str) -> str:
    """CSS do Google Fonts com as fontes woff2 embutidas (só latin e latin-ext)."""
    css = baixar(html.unescape(url)).decode()
    saida = []
    for sub, bloco in re.findall(r"/\*\s*([\w-]+)\s*\*/\s*(@font-face\s*\{[^}]*\})", css):
        if sub in SUBCONJUNTOS:
            saida.append(re.sub(r"url\((https://[^)]+)\)",
                                lambda m: "url(data:font/woff2;base64," + base64.b64encode(baixar(m.group(1))).decode() + ")", bloco))
    if not saida:
        raise SystemExit(f"Google Fonts sem os subconjuntos {SUBCONJUNTOS}: {url}")
    return "\n".join(saida)


def ajustar_js(js: str) -> str:
    """O protótipo lê ?state/?size/?theme de location.search; no srcdoc eles vêm de window.__MFP_Q."""
    return re.sub(r"\b(?:window\.)?location\.search\b", "(window.__MFP_Q!=null?window.__MFP_Q:location.search)", js)


def proteger_tabelas(html: str) -> str:
    """Tabelas e listas de opções do `<x-dc>` com os nomes que o runtime do protótipo usa (`sc-raw-*`).

    O navegador tira de dentro da tabela um `<sc-for>` que está no `<tbody>`. Aberto por http, o protótipo relê a
    própria página e desfaz isso; por `srcdoc` ele não tem o que reler, e a tabela sairia com uma linha vazia.
    """
    nomes = r"(</?)(table|thead|tbody|tfoot|tr|td|th|caption|select)(?=[\s>])"
    return re.sub(r"<x-dc\b.*</x-dc>", lambda m: re.sub(nomes, r"\1sc-raw-\2", m.group(0), flags=re.I), html, flags=re.S)


# Injetado no início de cada protótipo embutido (%(q)s = parâmetros da URL)
ROTEIRO_PROTO = r"""<script>window.__MFP_Q=%(q)s;window.__resources=window.__resources||{};
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href]');if(!a)return;var h=a.getAttribute('href')||'';
if(h.charAt(0)==='#'||/^(mailto:|tel:|javascript:)/i.test(h))return;e.preventDefault();},true);
document.addEventListener('DOMContentLoaded',function(){if(window.mfpLandingSize){window.mfpLandingSize.go=function(z){try{parent.postMessage({mfpSize:z},'*')}catch(_){}};}});
</script>"""

# Injetado no relatório: resolve os assets e carrega os protótipos por srcdoc
RUNTIME = r"""
(function(){
var cache={};
function bytes(id){var b=atob(document.getElementById('mfp-'+id).textContent.trim());var u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u;}
function texto(id){return new TextDecoder('utf-8').decode(bytes(id));}
function blobUrl(id){if(cache[id])return cache[id];var el=document.getElementById('mfp-'+id);return cache[id]=URL.createObjectURL(new Blob([bytes(id)],{type:el.dataset.mime}));}
var ROTEIRO=JSON.parse(document.getElementById('mfp-roteiro').textContent);
// "</script" e "<!--" dentro de JS embutido fechariam o <script> ou o deixariam aberto (estado "escaped" do parser)
function montar(id,q){var t=texto(id).replace(/\/\*MFP:(a\d+)\*\//g,function(_,a){return texto(a).replace(/<\/(script|style)/gi,'<\\/$1').replace(/<!--/g,'<\\!--');});
  var r=ROTEIRO.split('%(q)s').join(JSON.stringify(q));var i=t.indexOf('<!--MFP_HEAD-->');return t.slice(0,i)+r+t.slice(i+15);}
function parse(v){var m=/^mfp:proto:(a\d+)(\?[^#]*)?/.exec(v||'');return m?{id:m[1],q:m[2]||''}:null;}
var d=Object.getOwnPropertyDescriptor(HTMLIFrameElement.prototype,'src');
Object.defineProperty(HTMLIFrameElement.prototype,'src',{configurable:true,enumerable:true,
  get:function(){return this.dataset.mfpProto||d.get.call(this);},
  set:function(v){var p=parse(v);if(!p){d.set.call(this,v);return;}this.dataset.mfpProto=v;this.srcdoc=montar(p.id,p.q);}});
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[data-mfp-href]');if(!a)return;e.preventDefault();
  var p=parse(a.dataset.mfpHref);var q=(p.q?p.q+'&':'?')+'inframe=1';
  window.open(URL.createObjectURL(new Blob([montar(p.id,q)],{type:'text/html'})),'_blank');},true);
window.addEventListener('message',function(e){var m=e.data||{};if(!m.mfpSize)return;
  document.querySelectorAll('iframe').forEach(function(fr){if(fr.contentWindow!==e.source)return;var box=fr.closest('.ibody')||document;
    var b=box.querySelector('button[data-size="'+m.mfpSize+'"]');if(b)b.click();});});
function resolver(el){['src','poster'].forEach(function(at){var v=el.getAttribute('data-mfp-'+at);if(v){el.removeAttribute('data-mfp-'+at);el.setAttribute(at,blobUrl(v));}});
  var ds=el.getAttribute('data-mfp-dsrc');if(ds){el.removeAttribute('data-mfp-dsrc');el.dataset.src=blobUrl(ds);}}
var io='IntersectionObserver' in window?new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting){io.unobserve(x.target);resolver(x.target);}});},{rootMargin:'1200px'}):null;
function iniciar(){document.querySelectorAll('[data-mfp-src],[data-mfp-poster]').forEach(function(el){io?io.observe(el):resolver(el);});
  document.addEventListener('click',function(e){var f=e.target.closest&&e.target.closest('[data-mfp-dsrc]');if(f)resolver(f);},true);}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',iniciar);else iniciar();
})();
"""


class Pacote:
    def __init__(self, r: str) -> None:
        self.r = r
        self.assets: dict[str, tuple[str, str]] = {}   # id → (mime, base64)
        self.por_chave: dict[str, str] = {}
        self.protos: dict[str, str] = {}               # caminho → id do template
        self.avisos: list[str] = []

    def asset(self, chave: str, mime: str, dados: bytes) -> str:
        if chave not in self.por_chave:
            aid = f"a{len(self.assets)}"
            self.assets[aid] = (mime, base64.b64encode(dados).decode())
            self.por_chave[chave] = aid
        return self.por_chave[chave]

    def arquivo(self, p: str) -> str:
        with open(p, "rb") as f:
            return self.asset("f:" + p, mime_de(p), f.read())

    def texto(self, chave: str, mime: str, txt: str) -> str:
        return self.asset(chave, mime, txt.encode("utf-8"))

    def google(self, url: str) -> str:
        return "<style>/*MFP:" + self.texto("gf:" + url, "text/css", css_google(url)) + "*/</style>"

    def css(self, p: str, pilha: tuple = ()) -> str:
        with open(p, encoding="utf-8") as f:
            txt = f.read()
        base = os.path.dirname(p)

        def imp(m: re.Match) -> str:
            alvo = m.group(2)
            if alvo.startswith("https://fonts.googleapis.com"):
                return css_google(alvo)
            cam = os.path.normpath(os.path.join(base, separar(alvo)[0]))
            if local(alvo) and os.path.isfile(cam) and cam not in pilha:
                return self.css(cam, pilha + (p,))
            self.avisos.append(f"@import não embutido em {p}: {alvo}")
            return ""
        txt = re.sub(r"""@import\s+(?:url\()?\s*(['"]?)([^'")\s;]+)\1\s*\)?[^;]*;""", imp, txt)

        def url(m: re.Match) -> str:
            alvo = m.group(2)
            if not local(alvo):
                return m.group(0)
            cam = os.path.normpath(os.path.join(base, separar(alvo)[0]))
            if os.path.isfile(cam):
                return f"url({data_uri(cam)})"
            self.avisos.append(f"url() não encontrado em {p}: {alvo}")
            return m.group(0)
        return re.sub(r"""url\(\s*(['"]?)([^'")]+)\1\s*\)""", url, txt)

    def proto(self, p: str) -> str:
        """Embute um HTML de design com tudo o que ele carrega; devolve o id do template."""
        if self.protos.get(p):
            return self.protos[p]
        with open(p, encoding="utf-8") as f:
            txt = f.read()
        base = os.path.dirname(p)

        def caminho(ref: str) -> str:
            return os.path.normpath(os.path.join(base, separar(ref)[0]))

        def link(m: re.Match) -> str:
            tag = m.group(0)
            href = re.search(r'href="([^"]+)"', tag)
            rel = re.search(r'rel="([^"]+)"', tag)
            if not href or not rel:
                return tag
            h, r = href.group(1), rel.group(1)
            if "stylesheet" in r:
                if h.startswith("https://fonts.googleapis.com"):
                    return self.google(h)
                if local(h) and os.path.isfile(caminho(h)):
                    return "<style>/*MFP:" + self.texto("css:" + caminho(h), "text/css", self.css(caminho(h))) + "*/</style>"
                self.avisos.append(f"CSS não embutido em {p}: {h}")
            if "preconnect" in r or "dns-prefetch" in r or "preload" in r:
                return ""
            if "icon" in r and local(h) and os.path.isfile(caminho(h)):
                return tag.replace(href.group(0), f'href="{data_uri(caminho(h))}"')
            return tag
        txt = re.sub(r"<link\b[^>]*>", link, txt)

        def script(m: re.Match) -> str:
            src = m.group(2)
            if local(src) and os.path.isfile(caminho(src)):
                with open(caminho(src), encoding="utf-8") as f:
                    js = ajustar_js(f.read())
                return "<script" + m.group(1) + m.group(3) + ">/*MFP:" + self.texto("js:" + caminho(src), "text/javascript", js) + "*/</script>"
            self.avisos.append(f"script não embutido em {p}: {src}")
            return m.group(0)
        txt = re.sub(r'<script\b([^>]*?)\ssrc="([^"]+)"([^>]*)>\s*</script>', script, txt)

        def ref(m: re.Match) -> str:
            cam = caminho(m.group(2))
            return m.group(1) + data_uri(cam) + m.group(1) if os.path.isfile(cam) else m.group(0)
        txt = re.sub(r"""(["'])(\.{1,2}/[^"'?#\s]+\.(?:svg|png|jpe?g|webp|gif|json|woff2?))\1""", ref, txt)
        # imagem na mesma pasta da página, sem `./` (só em `src=`, para não confundir com textos e chaves de script)
        txt = re.sub(r"""(?<=\ssrc=)(["'])([\w-][^"'?#\s:]*\.(?:svg|png|jpe?g|webp|gif))\1""", ref, txt)
        txt = proteger_tabelas(ajustar_js(txt))
        m = re.search(r"<head[^>]*>", txt)
        txt = txt[:m.end()] + "<!--MFP_HEAD-->" + txt[m.end():] if m else "<!--MFP_HEAD-->" + txt
        self.protos[p] = self.texto("proto:" + p, "text/html", txt)
        return self.protos[p]


def empacotar(entrada: str, saida: str, titulo: str = "") -> dict:
    with open(entrada, encoding="utf-8") as f:
        doc = f.read()
    base = os.path.dirname(os.path.abspath(entrada))
    pk = Pacote(raiz(base))
    st = {"midias": 0, "refs_prototipo": 0, "links_doc": 0}

    def atributo(m: re.Match) -> str:
        nome, ref = m.group(1), m.group(2)
        if not local(ref):
            return m.group(0)
        c = os.path.normpath(os.path.join(base, separar(ref)[0]))
        if not os.path.isfile(c):
            if nome != "href":
                pk.avisos.append(f"arquivo não encontrado: {ref}")
            return f'title="{html.escape("Não encontrado: " + ref, quote=True)}" data-repo-href="{ref}"' if nome == "href" else m.group(0)
        if e_proto(c, pk.r):
            st["refs_prototipo"] += 1
            v = html.escape("mfp:proto:" + pk.proto(c) + separar(ref)[1], quote=True)
            return f'href="#" data-mfp-href="{v}"' if nome == "href" else f'{nome}="{v}"'
        if nome in ("src", "poster"):
            st["midias"] += 1
            return f'data-mfp-{nome}="{pk.arquivo(c)}"'
        if nome == "data-src":
            st["midias"] += 1
            return f'data-mfp-dsrc="{pk.arquivo(c)}"'
        if nome == "href" and mime_de(c).startswith(("image/", "video/")):
            st["midias"] += 1
            return f'href="#" data-mfp-dsrc="{pk.arquivo(c)}" onclick="event.preventDefault();window.open(this.dataset.src,\'_blank\')"'
        if nome == "href":
            st["links_doc"] += 1
            return f'title="{html.escape("No repositório: " + os.path.relpath(c, pk.r), quote=True)}" data-repo-href="{ref}"'
        return m.group(0)

    doc = re.sub(r'\b(src|href|data-src|data-base|poster)="([^"]*)"', atributo, doc)
    if titulo:
        doc = re.sub(r"<title>.*?</title>", lambda _: f"<title>{html.escape(titulo)}</title>", doc, count=1, flags=re.S)
    aviso = ('<div style="background:#fbf0d9;color:#6b4a00;padding:6px 14px;font:13px system-ui,sans-serif;border-bottom:1px solid #e2ded4">'
             'Versão autônoma: tudo está embutido neste arquivo, que abre sem servidor e sem internet. '
             'Links para documentos do repositório mostram o caminho ao passar o mouse.</div>')
    blocos = "".join(f'<script type="application/octet-stream" id="mfp-{aid}" data-mime="{mime}">{b64}</script>'
                     for aid, (mime, b64) in pk.assets.items())
    roteiro = json.dumps(ROTEIRO_PROTO).replace("</", "<\\/")
    blocos += f'<script type="application/json" id="mfp-roteiro">{roteiro}</script>'
    doc = doc.replace("</head>", "<style>a[data-repo-href]{text-decoration:underline dotted;cursor:help}</style></head>", 1)
    doc = re.sub(r"(<body[^>]*>)", lambda m: m.group(1) + aviso, doc, count=1)
    # os dados e o runtime entram antes do primeiro script da página (que monta iframes e figuras)
    i = doc.find("<script", doc.find("<body"))
    pre = blocos + "<script>" + RUNTIME + "</script>"
    doc = doc[:i] + pre + doc[i:] if i >= 0 else doc.replace("</body>", pre + "</body>")
    os.makedirs(os.path.dirname(os.path.abspath(saida)), exist_ok=True)
    with open(saida, "w", encoding="utf-8") as f:
        f.write(doc)
    st.update(assets=len(pk.assets), prototipos=len(pk.protos), bytes=os.path.getsize(saida), avisos=pk.avisos)
    return st


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("entrada")
    ap.add_argument("saida")
    ap.add_argument("--titulo", default="")
    a = ap.parse_args()
    st = empacotar(a.entrada, a.saida, a.titulo)
    for av in st.pop("avisos"):
        print("aviso:", av, file=sys.stderr)
    print(json.dumps(st, ensure_ascii=False))


if __name__ == "__main__":
    main()
