"""Screen map for UI specs (BKL-013 and BKL-014), used by especificacao.py.

From the approved prototype of a screen it lists the design system blocks and
variants it uses (CSS classes mfp-<block>--<variant>), how each is named in the
stack (stacks.json) and whether it exists in the code, and the measurements the
prototype CSS gives them (mfp-components.css, proto.css and the prototype's own
<style>), with tokens resolved. From the module's capture script
(roteiro-de-captura.json) it lists the captures the stack must produce.
Only the standard library.
"""
from __future__ import annotations

import glob
import json
import os
import re

PROPS = ("padding", "padding-inline", "padding-block", "padding-top", "padding-bottom", "padding-left", "padding-right",
         "margin", "margin-inline", "margin-block", "margin-top", "margin-bottom", "gap", "row-gap", "column-gap",
         "height", "min-height", "max-height", "width", "min-width", "max-width", "border-radius", "font", "font-size",
         "line-height", "border")
CSS_DS = "05-design/design-system/componentes/mfp-components.css"
CSS_PROTO = "05-design/telas/_compartilhado/proto.css"
TOKENS = "05-design/design-system/tokens/tokens.css"
IGNORAR = {"app", "shell", "screen", "stack", "cluster", "visually-hidden", "scrim", "list"}  # layout helpers, not components


def _ler(root: str, p: str) -> str:
    try:
        return open(os.path.join(root, p), encoding="utf-8").read()
    except FileNotFoundError:
        return ""


def _tokens(root: str) -> dict[str, str]:
    txt = _ler(root, TOKENS)
    m = re.search(r":root\s*\{(.*?)\n\}", txt, re.S)
    out = {}
    for k, v in re.findall(r"(--[\w-]+)\s*:\s*([^;]+);", m.group(1) if m else ""):
        out.setdefault(k, v.strip())
    return out


def _resolver(v: str, tk: dict[str, str], n: int = 0) -> str:
    if n > 6:
        return v
    def troca(m: re.Match) -> str:
        nome, padrao = m.group(1), m.group(2)
        if nome in tk:
            return _resolver(tk[nome], tk, n + 1)
        return padrao.strip() if padrao else m.group(0)
    r = re.sub(r"var\((--[\w-]+)(?:\s*,\s*([^()]*))?\)", troca, v)
    r = re.sub(r",\s*-apple-system.*$|,\s*system-ui.*$", "", r)
    return r


def _regras(css: str) -> list[tuple[str, str, str]]:
    """(media, selector, body) of every rule, one level of @media/@container."""
    css = re.sub(r"/\*.*?\*/", "", css, flags=re.S)
    out, i = [], 0
    pat = re.compile(r"([^{}]+)\{")
    while True:
        m = pat.search(css, i)
        if not m:
            break
        sel = m.group(1).strip()
        if sel.startswith("@media") or sel.startswith("@container"):
            depth, j = 1, m.end()
            while j < len(css) and depth:
                depth += {"{": 1, "}": -1}.get(css[j], 0)
                j += 1
            cond = re.sub(r"^@(media|container)\s*(proto\s*)?", "", sel).strip()
            cond = cond[1:-1] if cond.startswith("(") and cond.endswith(")") and cond.count("(") == 1 else cond
            for _, s, b in _regras(css[m.end():j - 1]):
                out.append((cond, s, b))
            i = j
            continue
        end = css.find("}", m.end())
        out.append(("", sel, css[m.end():end]))
        i = end + 1
    return out


def _decl(body: str, tk: dict[str, str]) -> list[str]:
    out = []
    for k, v in re.findall(r"([\w-]+)\s*:\s*([^;]+)", body):
        if k in PROPS:
            out.append(f"{k} {_resolver(v.strip(), tk)}")
    return out


ALIAS_DS = {"NavigationRail": "nav-rail", "ProgressBar": "progress", "Dialog": "dialog", "ActionDock": "action-dock"}


def bloco_do_componente(nome: str) -> str:
    """Design system component name (Button, ActionDock) -> CSS block (button, action-dock)."""
    return ALIAS_DS.get(nome) or re.sub(r"(?<!^)([A-Z])", r"-\1", nome).lower()


def _pascal(bloco: str) -> str:
    return "".join(p.capitalize() for p in bloco.split("-"))


def _sem_controles(html: str) -> str:
    """Drops the prototype's own controls (the `proto-dock` with state, size and theme pickers)."""
    while True:
        i = html.find('class="proto-dock"')
        if i < 0:
            return html
        ini = html.rfind("<", 0, i)
        tag = re.match(r"<(\w+)", html[ini:]).group(1)
        depth, j = 0, ini
        for m in re.finditer(rf"<(/?){tag}\b[^>]*>", html[ini:]):
            depth += -1 if m.group(1) else 1
            if depth == 0:
                j = ini + m.end()
                break
        else:
            return html[:ini]
        html = html[:ini] + html[j:]


class Mapa:
    def __init__(self, root: str):
        self.root = root
        self.tk = _tokens(root)
        self.regras = _regras(_ler(root, CSS_DS)) + _regras(_ler(root, CSS_PROTO))
        cfg = json.loads(_ler(root, "11-especificacoes/_ferramentas/stacks.json") or "{}")
        self.stacks = cfg.get("stacks", {})
        self._fontes: dict[str, str] = {}

    def _codigo(self, pasta: str) -> str:
        if pasta not in self._fontes:
            txt = []
            for f in glob.glob(os.path.join(self.root, pasta, "**", "*.*"), recursive=True):
                if f.endswith((".kt", ".swift", ".tsx", ".ts")):
                    txt.append(open(f, encoding="utf-8", errors="ignore").read())
            self._fontes[pasta] = "\n".join(txt)
        return self._fontes[pasta]

    def nome_na_stack(self, bloco: str, stack: str) -> tuple[str, bool | None]:
        st = self.stacks.get(stack)
        if not st:
            return "—", None
        nome = st.get("nomes", {}).get(bloco) or f"{st['componente']['prefixo']}{_pascal(bloco)}{st['componente']['sufixo']}"
        base = nome.split(" ")[0]
        if not re.fullmatch(r"\w+", base):
            return nome, None
        existe = re.search(st["padrao_existe"].replace("{nome}", re.escape(base)), self._codigo(st["procurar_em"])) is not None
        return nome, existe

    def medidas(self, sel_alvos: list[str], extra: list[tuple[str, str, str]] = ()) -> list[str]:
        out = []
        for media, sel, body in list(self.regras) + list(extra):
            partes = [s.strip() for s in sel.split(",")]
            if not any(p in sel_alvos for p in partes):
                continue
            if "prefers-color-scheme" in media or "forced-colors" in media or "reduced-motion" in media:
                continue
            d = _decl(body, self.tk)
            if d:
                alvo = next(p for p in partes if p in sel_alvos)
                out.append(f"`{alvo}`" + (f" ({media})" if media else "") + ": " + " · ".join(d))
        return out

    def medidas_do_componente(self, nome: str) -> list[str]:
        """Measurements of a design system component and all its variants (BKL-014)."""
        b = bloco_do_componente(nome)
        alvos = sorted({s.strip() for _, sel, _ in self.regras for s in sel.split(",")
                        if re.fullmatch(rf"\.mfp-{re.escape(b)}(--[a-z0-9-]+|__[a-z0-9-]+)?", s.strip())})
        return self.medidas(alvos)

    def tela(self, proto: str, stack: str) -> dict:
        """Blocks, variants, stack names and measurements of one prototype."""
        html = _sem_controles(_ler(self.root, proto))
        classes = set(re.findall(r"mfp-[a-z0-9]+(?:-[a-z0-9]+)*(?:--[a-z0-9-]+)?", html))
        blocos: dict[str, set[str]] = {}
        for c in classes:
            if "__" in c:
                continue
            b, _, var = c[4:].partition("--")
            if b.startswith("text-") or b in IGNORAR or b.startswith("color") or b.startswith("space"):
                continue
            if f".mfp-{b}" not in _ler(self.root, CSS_DS):
                continue
            blocos.setdefault(b, set())
            if var:
                blocos[b].add(var)
        local = []
        for css in re.findall(r"<style[^>]*>(.*?)</style>", html, re.S):
            local += _regras(css)
        linhas = []
        for b in sorted(blocos):
            nome, existe = self.nome_na_stack(b, stack)
            alvos = [f".mfp-{b}"] + [f".mfp-{b}--{v}" for v in sorted(blocos[b])]
            linhas.append({"bloco": b, "variantes": sorted(blocos[b]), "nome": nome, "existe": existe,
                           "medidas": self.medidas(alvos)})
        locais = []
        for media, sel, body in local:
            if sel.startswith(".proto") or ":root" in sel:
                continue
            d = _decl(body, self.tk)
            if d:
                locais.append(f"`{sel}`" + (f" ({media})" if media else "") + ": " + " · ".join(d))
        return {"blocos": linhas, "locais": locais}

    def capturas(self, modulo: str, rid: str, stack: str) -> list[dict]:
        st = self.stacks.get(stack, {})
        plat = st.get("capturas", {}).get("plataforma")
        rot = json.loads(_ler(self.root, f"06-qualidade/auditorias-de-desenvolvimento/{modulo}/roteiro-de-captura.json") or "{}")
        out = []
        for it in rot.get("capturas", []):
            if rid not in it.get("rfs", []) or plat not in it.get("plataformas", []):
                continue
            tamanhos = (it.get("web") or {}).get("tamanhos", ["compact"]) if plat in ("web", "admin") else ["compact"]
            estado = it.get("estado_movel") if plat not in ("web", "admin") and it.get("estado_movel") else it.get("estado", "")
            out.append({"id": it["id"], "tela": it["tela"], "estado": estado, "tamanhos": tamanhos,
                        "por_tamanho": {k: v.get("tela", it["tela"]) for k, v in (it.get("design_por_tamanho") or {}).items()},
                        "so_evidencia": plat in it.get("so_evidencia", []), "video": bool(it.get("video")),
                        "arquivo": f"{plat}-{it['id']}-<tamanho>"})
        return out
