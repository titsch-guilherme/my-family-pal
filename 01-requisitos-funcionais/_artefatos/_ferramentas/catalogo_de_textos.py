#!/usr/bin/env python3
"""Catálogo de textos (ART-TEXTOS): uma fonte para os textos e traduções dos apps.

O catálogo (`01-requisitos-funcionais/_artefatos/catalogo-de-textos/catalogo-de-textos.json`)
guarda cada texto visível ao usuário, em en-US (idioma primário) e pt-BR, com os
parâmetros e os destinos (app e módulo) que o usam. Este script gera, a partir dele,
os recursos de cada plataforma:

- Android: `res/values/strings.xml` (en-US) e `res/values-pt/strings.xml` (pt-BR) de cada módulo;
- iOS: `Strings.swift` de cada pacote (enum com um texto por propriedade ou função);
- web-app: `texts.generated.ts` de cada módulo e do shell (`PT_BR` e `EN_US`, mesma forma).

Os arquivos gerados não se editam à mão: muda-se o catálogo e roda-se `gerar`.

Uso (a partir da raiz do repositório; só biblioteca padrão, Python 3.9+):

    python3 -I 01-requisitos-funcionais/_artefatos/_ferramentas/catalogo_de_textos.py gerar
    python3 -I 01-requisitos-funcionais/_artefatos/_ferramentas/catalogo_de_textos.py verificar
    python3 -I 01-requisitos-funcionais/_artefatos/_ferramentas/catalogo_de_textos.py status

`verificar` sai com código 1 se o catálogo tiver erro (idioma faltando, parâmetro
diferente entre idiomas, destino desconhecido, chave repetida num destino) ou se
algum arquivo gerado estiver diferente do que `gerar` escreveria.
`status` lista os textos por destino e os textos iguais com ids diferentes
(candidatos a unificar).
"""
from __future__ import annotations

import argparse
import json
import re
import sys
from collections import OrderedDict, defaultdict
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[3]
CATALOGO = RAIZ / "01-requisitos-funcionais/_artefatos/catalogo-de-textos/catalogo-de-textos.json"
GERADOR = "01-requisitos-funcionais/_artefatos/_ferramentas/catalogo_de_textos.py"
FONTE = "01-requisitos-funcionais/_artefatos/catalogo-de-textos/catalogo-de-textos.json"
PLATAFORMAS = ("android", "ios", "web")
PARAM = re.compile(r"\{([A-Za-z][A-Za-z0-9]*)\}")
ID = re.compile(r"^[a-z][A-Za-z0-9]*(\.[a-z][A-Za-z0-9]*)*$")
SWIFT_RESERVADAS = {"default", "in", "is", "as", "case", "class", "func", "let", "var", "return", "self", "static", "struct", "enum", "protocol", "where", "repeat", "operator"}


# ---------------------------------------------------------------- catálogo

def carregar() -> dict:
    return json.loads(CATALOGO.read_text(encoding="utf-8"), object_pairs_hook=OrderedDict)


def parametros(entrada: dict) -> list[tuple[str, str]]:
    """[(nome, tipo)]; tipo `string` salvo `nome:number`."""
    out = []
    for p in entrada.get("parametros", []):
        nome, _, tipo = p.partition(":")
        out.append((nome, tipo or "string"))
    return out


def idiomas(cat: dict) -> list[str]:
    return [cat["idiomas"]["padrao"], *cat["idiomas"]["traducoes"]]


def valores(entrada: dict, idioma: str) -> list[str]:
    v = entrada[idioma]
    return v if isinstance(v, list) else [v]


def chave(entrada: dict, ident: str, destino: str) -> str | None:
    """Chave explícita do texto no destino (`chaves[destino]` ou `chaves[plataforma]`)."""
    chaves = entrada.get("chaves", {})
    return chaves.get(destino) or chaves.get(destino.split(":")[0])


def snake(ident: str) -> str:
    return re.sub(r"([A-Z])", lambda m: "_" + m.group(1).lower(), ident.replace(".", "_"))


def camel(chave_android: str) -> str:
    return re.sub(r"_([a-z0-9])", lambda m: m.group(1).upper(), chave_android)


def base_de_lista(ident: str) -> str:
    """`adult.leaveItems` -> `adult.leaveItem` (os itens viram `..Item1`, `..Item2`)."""
    return ident[:-1] if ident.endswith("Items") else ident + "Item"


def entradas_do_destino(cat: dict, destino: str):
    for ident, e in cat["textos"].items():
        if destino in e["destinos"]:
            yield ident, e


def validar(cat: dict) -> list[str]:
    erros = []
    langs = idiomas(cat)
    destinos = cat["destinos"]
    for d, cfg in destinos.items():
        if cfg.get("plataforma") not in PLATAFORMAS or not d.startswith(cfg["plataforma"] + ":"):
            erros.append(f"destino {d}: plataforma inválida")
    chaves_por_destino: dict[str, dict[str, str]] = defaultdict(dict)
    for ident, e in cat["textos"].items():
        if not ID.match(ident):
            erros.append(f"{ident}: id fora do padrão (segmentos em camelCase separados por ponto)")
        nomes = [n for n, _ in parametros(e)]
        lista = isinstance(e.get(langs[0]), list)
        for lang in langs:
            if lang not in e or e[lang] in ("", []):
                erros.append(f"{ident}: falta {lang}")
                continue
            if isinstance(e[lang], list) != lista or (lista and len(e[lang]) != len(e[langs[0]])):
                erros.append(f"{ident}: {lang} não tem a mesma forma (texto ou lista do mesmo tamanho) de {langs[0]}")
                continue
            usados = {p for v in valores(e, lang) for p in PARAM.findall(v)}
            if usados - set(nomes):
                erros.append(f"{ident} ({lang}): parâmetro sem declaração: {sorted(usados - set(nomes))}")
            if set(nomes) - usados:
                erros.append(f"{ident} ({lang}): parâmetro declarado e não usado: {sorted(set(nomes) - usados)}")
            if lista:
                for i, v in enumerate(valores(e, lang)):
                    ref = set(PARAM.findall(valores(e, langs[0])[i]))
                    if set(PARAM.findall(v)) != ref:
                        erros.append(f"{ident} ({lang}) item {i + 1}: parâmetros diferentes de {langs[0]}")
        if not e.get("destinos"):
            erros.append(f"{ident}: sem destinos")
        for d in e.get("destinos", []):
            if d not in destinos:
                erros.append(f"{ident}: destino desconhecido {d}")
                continue
            for k in chaves_geradas(ident, e, d):
                outro = chaves_por_destino[d].get(k)
                if outro:
                    erros.append(f"{d}: chave {k} repetida em {outro} e {ident}")
                chaves_por_destino[d][k] = ident
    return erros


def chaves_geradas(ident: str, e: dict, destino: str) -> list[str]:
    plat = destino.split(":")[0]
    explicita = chave(e, ident, destino)
    lista = isinstance(e.get("en-US"), list)
    if plat == "web":
        return [explicita or ident]
    if plat == "android":
        if lista:
            base = explicita or snake(base_de_lista(ident))
            return [f"{base}{i + 1}" for i in range(len(e["en-US"]))]
        return [explicita or snake(ident)]
    # ios: segue a chave do Android em camelCase
    if lista:
        base = explicita or camel(snake(base_de_lista(ident)))
        return [f"{base}{i + 1}" for i in range(len(e["en-US"]))]
    return [explicita or camel(chave(e, ident, "android:" + destino.split(":")[1]) or snake(ident))]


def itens(e: dict, lang: str) -> list[tuple[str, list[tuple[str, str]]]]:
    """Cada texto (ou item da lista) com os parâmetros que ele usa, na ordem declarada."""
    params = parametros(e)
    out = []
    for v in valores(e, lang):
        usados = set(PARAM.findall(v))
        out.append((v, [(n, t) for n, t in params if n in usados] if isinstance(e[lang], list) else params))
    return out


# ---------------------------------------------------------------- Android

def xml_android(texto: str, params: list[tuple[str, str]]) -> str:
    s = texto.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
    s = s.replace("\\", "\\\\").replace("'", "\\'").replace('"', '\\"').replace("\n", "\\n")
    if s[:1] in ("@", "?"):
        s = "\\" + s
    pos = {n: i + 1 for i, (n, _) in enumerate(params)}
    if params:
        # Text with arguments goes through String.format: a literal % (e.g. "30%") has to be %%.
        s = s.replace("%", "%%")
    return PARAM.sub(lambda m: f"%{pos[m.group(1)]}$s", s)


def gerar_android(cat: dict, destino: str) -> dict[Path, str]:
    cfg = cat["destinos"][destino]
    res = RAIZ / cfg["res"]
    out = {}
    for lang in idiomas(cat):
        qual = cat["idiomas"]["android"][lang]
        linhas = ['<?xml version="1.0" encoding="utf-8"?>',
                  f"<!-- GERADO por {GERADOR} a partir de {FONTE} ({lang}). Não edite à mão. -->"]
        if cfg.get("comentario"):
            linhas.append(f"<!-- {cfg['comentario']} -->")
        linhas.append("<resources>")
        grupo = None
        for ident, e in entradas_do_destino(cat, destino):
            g = ident.split(".")[0]
            if grupo is not None and g != grupo:
                linhas.append("")
            grupo = g
            for k, (texto, params) in zip(chaves_geradas(ident, e, destino), itens(e, lang)):
                linhas.append(f'    <string name="{k}">{xml_android(texto, params)}</string>')
        linhas.append("</resources>")
        pasta = "values" if not qual else f"values-{qual}"
        out[res / pasta / "strings.xml"] = "\n".join(linhas) + "\n"
    return out


# ---------------------------------------------------------------- iOS

def swift_str(texto: str) -> str:
    s = texto.replace("\\", "\\\\").replace('"', '\\"').replace("\n", "\\n")
    return PARAM.sub(lambda m: "\\(" + swift_nome(m.group(1)) + ")", s)


def swift_nome(n: str) -> str:
    return f"`{n}`" if n in SWIFT_RESERVADAS else n


def gerar_ios(cat: dict, destino: str) -> dict[Path, str]:
    cfg = cat["destinos"][destino]
    langs = idiomas(cat)
    if langs != ["en-US", "pt-BR"]:
        raise SystemExit("o gerador iOS só conhece en-US e pt-BR; estenda gerar_ios para o novo idioma")
    enum = cfg["enum"]
    linhas = [
        f"// GERADO por {GERADOR} a partir de {FONTE}. Não edite à mão.",
        "// en-US (idioma primário) e pt-BR. O idioma vem do aparelho (`Locale.preferredLanguages`); pt* usa pt-BR, o resto en-US (RNF-I18N-001).",
        "// swiftlint:disable all",
        "import Foundation",
        "",
        f"{cfg.get('visibilidade', '')}enum {enum} {{".lstrip(),
        "    /// Idioma dos textos; os testes podem fixar.",
        '    nonisolated(unsafe) static var portuguese: Bool = Locale.preferredLanguages.first?.hasPrefix("pt") ?? false',
        "    private static func pick(_ pt: String, _ en: String) -> String { portuguese ? pt : en }",
        "",
    ]
    for ident, e in entradas_do_destino(cat, destino):
        en, pt = itens(e, "en-US"), itens(e, "pt-BR")
        for k, (ten, params), (tpt, _) in zip(chaves_geradas(ident, e, destino), en, pt):
            corpo = f'pick("{swift_str(tpt)}", "{swift_str(ten)}")'
            if params:
                tipos = {"string": "String", "number": "Int"}
                assin = ", ".join(f"_ {swift_nome(n)}: {tipos[t]}" for n, t in params)
                linhas.append(f"    static func {k}({assin}) -> String {{ {corpo} }}")
            else:
                linhas.append(f"    static var {k}: String {{ {corpo} }}")
    linhas.append("}")
    return {RAIZ / cfg["arquivo"]: "\n".join(linhas) + "\n"}


# ---------------------------------------------------------------- web

def ts_str(texto: str) -> str:
    if "'" in texto and '"' not in texto:
        return '"' + texto.replace("\\", "\\\\").replace("\n", "\\n") + '"'
    return "'" + texto.replace("\\", "\\\\").replace("'", "\\'").replace("\n", "\\n") + "'"


def ts_template(texto: str) -> str:
    s = texto.replace("\\", "\\\\").replace("`", "\\`").replace("${", "\\${").replace("\n", "\\n")
    return "`" + PARAM.sub(lambda m: "${" + m.group(1) + "}", s) + "`"


def ts_valor(e: dict, lang: str) -> str:
    params = parametros(e)
    def um(v: str) -> str:
        return ts_template(v) if PARAM.search(v) else ts_str(v)
    if isinstance(e[lang], list):
        corpo = "[" + ", ".join(um(v) for v in e[lang]) + "]"
    else:
        corpo = um(e[lang])
    if not params:
        return corpo
    assin = ", ".join(f"{n}: {t}" for n, t in params)
    return f"({assin}) => {corpo}"


def arvore(cat: dict, destino: str) -> OrderedDict:
    raiz: OrderedDict = OrderedDict()
    for ident, e in entradas_do_destino(cat, destino):
        caminho = chaves_geradas(ident, e, destino)[0].split(".")
        no = raiz
        for parte in caminho[:-1]:
            no = no.setdefault(parte, OrderedDict())
            if not isinstance(no, OrderedDict):
                raise SystemExit(f"{destino}: {ident} usa um caminho que já é um texto")
        if caminho[-1] in no:
            raise SystemExit(f"{destino}: caminho {'.'.join(caminho)} repetido")
        no[caminho[-1]] = e
    return raiz


def ts_objeto(no: OrderedDict, lang: str, nivel: int = 1) -> list[str]:
    pad = "  " * nivel
    out = []
    for k, v in no.items():
        if isinstance(v, OrderedDict) and "destinos" not in v:
            out.append(f"{pad}{k}: {{")
            out.extend(ts_objeto(v, lang, nivel + 1))
            out.append(f"{pad}}},")
        else:
            out.append(f"{pad}{k}: {ts_valor(v, lang)},")
    return out


def gerar_web(cat: dict, destino: str) -> dict[Path, str]:
    cfg = cat["destinos"][destino]
    langs = idiomas(cat)
    nomes = {lang: lang.replace("-", "_").upper() for lang in langs}
    arv = arvore(cat, destino)
    primeiro = langs[1] if len(langs) > 1 else langs[0]  # pt-BR dá o tipo, como nos catálogos anteriores
    linhas = [
        f"// GERADO por {GERADOR} a partir de",
        f"// {FONTE}. Não edite à mão: mude o catálogo e rode `gerar`.",
        "",
        f"export const {nomes[primeiro]} = {{",
        *ts_objeto(arv, primeiro),
        "};",
        "",
        f"export type Texts = typeof {nomes[primeiro]};",
    ]
    for lang in langs:
        if lang == primeiro:
            continue
        linhas += ["", f"export const {nomes[lang]}: Texts = {{", *ts_objeto(arv, lang), "};"]
    return {RAIZ / cfg["arquivo"]: "\n".join(linhas) + "\n"}


GERADORES = {"android": gerar_android, "ios": gerar_ios, "web": gerar_web}


def arquivos(cat: dict) -> dict[Path, str]:
    out: dict[Path, str] = {}
    for d, cfg in cat["destinos"].items():
        out.update(GERADORES[cfg["plataforma"]](cat, d))
    return out


# ---------------------------------------------------------------- comandos

def cmd_gerar(_args) -> int:
    cat = carregar()
    erros = validar(cat)
    if erros:
        print("\n".join(erros), file=sys.stderr)
        return 1
    mudou = 0
    for p, conteudo in arquivos(cat).items():
        if not p.exists() or p.read_text(encoding="utf-8") != conteudo:
            p.parent.mkdir(parents=True, exist_ok=True)
            p.write_text(conteudo, encoding="utf-8")
            print(f"escrito {p.relative_to(RAIZ)}")
            mudou += 1
    print(f"{mudou} arquivo(s) atualizado(s)")
    return 0


def cmd_verificar(_args) -> int:
    cat = carregar()
    erros = validar(cat)
    if not erros:
        for p, conteudo in arquivos(cat).items():
            if not p.exists() or p.read_text(encoding="utf-8") != conteudo:
                erros.append(f"{p.relative_to(RAIZ)} desatualizado: rode `gerar`")
    if erros:
        print("\n".join(erros), file=sys.stderr)
        return 1
    print(f"ok: {len(cat['textos'])} textos, {len(cat['destinos'])} destinos")
    return 0


def cmd_status(_args) -> int:
    cat = carregar()
    por_destino = defaultdict(int)
    for e in cat["textos"].values():
        for d in e["destinos"]:
            por_destino[d] += 1
    print(f"{len(cat['textos'])} textos")
    for d in cat["destinos"]:
        print(f"  {d:22} {por_destino[d]:4}")
    iguais = defaultdict(list)
    for ident, e in cat["textos"].items():
        iguais[json.dumps([e[lang] for lang in idiomas(cat)], ensure_ascii=False)].append(ident)
    dup = [ids for ids in iguais.values() if len(ids) > 1]
    print(f"\n{len(dup)} grupo(s) de textos iguais com ids diferentes (candidatos a unificar):")
    for ids in dup:
        print("  " + ", ".join(ids))
    return 0


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    sub.add_parser("gerar").set_defaults(f=cmd_gerar)
    sub.add_parser("verificar").set_defaults(f=cmd_verificar)
    sub.add_parser("status").set_defaults(f=cmd_status)
    args = ap.parse_args()
    return args.f(args)


if __name__ == "__main__":
    sys.exit(main())
