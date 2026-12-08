#!/usr/bin/env python3
"""Status dos designs do My Family Pal: lista, move entre etapas e verifica.

Cada componente, tela e fluxo vive na pasta da sua etapa:

    05-design/design-system/componentes/<etapa>/<Componente>/
    05-design/telas/<etapa>/<modulo>/<Tela>/
    05-design/fluxos/<etapa>/<modulo>/<fluxo>/

Etapas: 1-rascunho -> 2-em-revisao -> 3-aprovado. Só o que está em 3-aprovado
pode ser implementado. Mover um item com este script faz `git mv`, atualiza o
front matter (`status`, `atualizado`, `aprovado_em`) e reescreve os links
relativos e os caminhos citados em todo o repositório.

Uso (a partir da raiz do repositório):

    python3 -I 05-design/_ferramentas/design_status.py listar
    python3 -I 05-design/_ferramentas/design_status.py verificar
    python3 -I 05-design/_ferramentas/design_status.py mover componente Button aprovado
    python3 -I 05-design/_ferramentas/design_status.py mover tela identidade-e-familia/Login em-revisao
    python3 -I 05-design/_ferramentas/design_status.py mover fluxo identidade-e-familia/01-entrada aprovado

Regras de dependência (checadas em `mover ... aprovado` e em `verificar`):
uma tela só é aprovada com todos os componentes do seu `componentes:` aprovados;
um fluxo só é aprovado com todas as telas do seu `telas:` aprovadas.
"""
from __future__ import annotations

import datetime as _dt
import os
import posixpath
import re
import subprocess
import sys

ETAPAS = ["1-rascunho", "2-em-revisao", "3-aprovado"]
ALIAS = {
    "rascunho": "1-rascunho", "1-rascunho": "1-rascunho",
    "em-revisao": "2-em-revisao", "revisao": "2-em-revisao", "2-em-revisao": "2-em-revisao",
    "aprovado": "3-aprovado", "3-aprovado": "3-aprovado",
}
# Etapa da pasta -> valor de `status` no front matter (enum do AGENTS.md).
STATUS_FM = {"1-rascunho": "rascunho", "2-em-revisao": "proposto", "3-aprovado": "aprovado"}
TIPOS = {
    "componente": "05-design/design-system/componentes",
    "tela": "05-design/telas",
    "fluxo": "05-design/fluxos",
}
PROFUNDIDADE = {"componente": 1, "tela": 2, "fluxo": 2}  # níveis abaixo da etapa
# Registros históricos: não são reescritos (contam o que era verdade na época).
NAO_REESCREVER = ("09-memoria-multi-sessao/logs/", "98-prompt/", "08-governanca/atas-e-decisoes/", "99-temp/", ".git/")
EXT_TEXTO = (".md", ".html", ".css", ".json", ".ts", ".tsx", ".js", ".kt", ".swift", ".yml", ".yaml", ".toml", ".txt")
EXT_CAMINHO = ("md", "html", "css", "js", "json", "jpg", "jpeg", "png", "svg", "drawio", "ts", "tsx", "kt", "swift")


# ---------------------------------------------------------------- utilidades

def raiz() -> str:
    out = subprocess.run(["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True, check=True)
    return out.stdout.strip()


def arquivos_git(r: str) -> list[str]:
    out = subprocess.run(["git", "ls-files", "-co", "--exclude-standard"], cwd=r, capture_output=True, text=True, check=True)
    return [l for l in out.stdout.splitlines() if l and os.path.exists(os.path.join(r, l))]


def conjunto_antigo(arqs: list[str]) -> set[str]:
    s = set(arqs)
    for a in arqs:
        d = posixpath.dirname(a)
        while d:
            s.add(d)
            d = posixpath.dirname(d)
    return s


def front_matter(caminho: str) -> dict:
    try:
        txt = open(caminho, encoding="utf-8").read()
    except FileNotFoundError:
        return {}
    m = re.match(r"---\n(.*?)\n---\n", txt, re.S)
    if not m:
        return {}
    fm = {}
    for linha in m.group(1).splitlines():
        if ":" in linha and not linha.startswith(" "):
            k, v = linha.split(":", 1)
            v = v.split("#", 1)[0].strip()
            if v.startswith("[") and v.endswith("]"):
                fm[k.strip()] = [x.strip() for x in v[1:-1].split(",") if x.strip()]
            else:
                fm[k.strip()] = v
    return fm


def atualizar_front_matter(caminho: str, etapa: str) -> None:
    if not os.path.exists(caminho):
        return
    txt = open(caminho, encoding="utf-8").read()
    m = re.match(r"---\n(.*?)\n---\n", txt, re.S)
    if not m:
        return
    hoje = _dt.date.today().isoformat()
    linhas = [l for l in m.group(1).splitlines() if not l.startswith("aprovado_em:")]
    novas = []
    for l in linhas:
        if l.startswith("status:"):
            l = f"status: {STATUS_FM[etapa]}"
        elif l.startswith("atualizado:"):
            l = f"atualizado: {hoje}"
        novas.append(l)
    if etapa == "3-aprovado":
        novas.append(f"aprovado_em: {hoje}")
    open(caminho, "w", encoding="utf-8").write("---\n" + "\n".join(novas) + "\n---\n" + txt[m.end():])


# ------------------------------------------------------- reescrita de links

TOKEN = re.compile(r"(?<![\w./@-])((?:\.\.?/)*[\w@.{}-]+(?:/[\w@.{}-]+)*/?)")


def _mapear(p: str, mapa: list[tuple[str, str]]) -> str:
    for velho, novo in mapa:
        if p == velho:
            return novo
        if p.startswith(velho + "/"):
            return novo + p[len(velho):]
    return p


def _inverso(p: str, mapa: list[tuple[str, str]]) -> str:
    return _mapear(p, [(n, v) for v, n in mapa])


def reescrever_links(r: str, mapa: list[tuple[str, str]], antigos: set[str], arqs_novos: list[str]) -> int:
    """Reescreve, em todos os arquivos de texto, caminhos que apontam para algo movido."""
    mapa = sorted(mapa, key=lambda x: -len(x[0]))
    alterados = 0
    for novo in arqs_novos:
        if novo.startswith(NAO_REESCREVER) or not novo.endswith(EXT_TEXTO):
            continue
        velho = _inverso(novo, mapa)
        dir_velho, dir_novo = posixpath.dirname(velho), posixpath.dirname(novo)
        movido = velho != novo
        caminho = os.path.join(r, novo)
        try:
            txt = open(caminho, encoding="utf-8").read()
        except (UnicodeDecodeError, FileNotFoundError):
            continue

        def troca(m: re.Match) -> str:
            tok = m.group(1)
            nucleo = tok.rstrip(".")
            sufixo_pontos = tok[len(nucleo):]
            barra = nucleo.endswith("/")
            base = nucleo.rstrip("/")
            if not base or ("/" not in base and not base.rsplit(".", 1)[-1] in EXT_CAMINHO):
                return tok
            relativo = True
            alvo = posixpath.normpath(posixpath.join(dir_velho, base))
            sem_md = False
            if alvo not in antigos:
                if alvo + ".md" in antigos and "/" in base:
                    sem_md = True
                elif not base.startswith(".") and (base in antigos or base + ".md" in antigos):
                    relativo, alvo = False, base
                    sem_md = base not in antigos
                else:
                    return tok
            alvo_completo = alvo + (".md" if sem_md else "")
            alvo_novo = _mapear(alvo_completo, mapa)
            if alvo_novo == alvo_completo and not (movido and relativo):
                return tok
            if sem_md:
                alvo_novo = alvo_novo[:-3]
            if relativo:
                novo_tok = posixpath.relpath(alvo_novo, dir_novo or ".")
                if base.startswith("./") and not novo_tok.startswith("."):
                    novo_tok = "./" + novo_tok
            else:
                novo_tok = alvo_novo
            return novo_tok + ("/" if barra else "") + sufixo_pontos

        novo_txt = TOKEN.sub(troca, txt)
        if novo_txt != txt:
            open(caminho, "w", encoding="utf-8").write(novo_txt)
            alterados += 1
    return alterados


def relocar(mapa: list[tuple[str, str]]) -> int:
    """git mv de cada (origem, destino) e reescrita de links no repositório inteiro."""
    r = raiz()
    antigos = conjunto_antigo(arquivos_git(r))
    for velho, novo in mapa:
        os.makedirs(os.path.join(r, posixpath.dirname(novo)), exist_ok=True)
        subprocess.run(["git", "mv", velho, novo], cwd=r, check=True)
    return reescrever_links(r, mapa, antigos, arquivos_git(r))


# ------------------------------------------------------------ inventário

def itens(r: str) -> list[dict]:
    res = []
    for tipo, base in TIPOS.items():
        for etapa in ETAPAS:
            d = os.path.join(r, base, etapa)
            if not os.path.isdir(d):
                continue
            for dirpath, dirnames, _ in os.walk(d):
                dirnames[:] = sorted(x for x in dirnames if not x.startswith(("_", ".")))
                rel = os.path.relpath(dirpath, d).replace(os.sep, "/")
                if rel == "." or rel.count("/") + 1 != PROFUNDIDADE[tipo]:
                    continue
                fm = front_matter(os.path.join(dirpath, "README.md"))
                res.append({"tipo": tipo, "nome": rel, "etapa": etapa, "fm": fm,
                            "caminho": f"{base}/{etapa}/{rel}"})
    return res


def etapa_de(lista: list[dict], tipo: str, nome: str) -> str | None:
    for i in lista:
        if i["tipo"] == tipo and i["nome"] == nome:
            return i["etapa"]
    return None


def pendencias(lista: list[dict], item: dict) -> list[str]:
    dep_tipo, campo = {"tela": ("componente", "componentes"), "fluxo": ("tela", "telas")}.get(item["tipo"], (None, None))
    if not dep_tipo:
        return []
    faltam = []
    for nome in item["fm"].get(campo, []) or []:
        e = etapa_de(lista, dep_tipo, nome)
        if e != "3-aprovado":
            faltam.append(f"{dep_tipo} {nome} ({e or 'não encontrado'})")
    return faltam


# --------------------------------------------------------------- comandos

def cmd_listar(lista: list[dict]) -> None:
    for tipo in TIPOS:
        print(f"\n{tipo.upper()}S")
        for etapa in ETAPAS:
            nomes = [i["nome"] for i in lista if i["tipo"] == tipo and i["etapa"] == etapa]
            print(f"  {etapa:<13} {len(nomes):>3}  {', '.join(nomes) if nomes else '—'}")


def cmd_verificar(lista: list[dict]) -> int:
    erros = 0
    for i in lista:
        esperado = STATUS_FM[i["etapa"]]
        if i["fm"].get("status") not in (esperado, "implementado" if i["etapa"] == "3-aprovado" else esperado):
            print(f"[status] {i['caminho']}: front matter diz '{i['fm'].get('status')}', a pasta diz '{esperado}'")
            erros += 1
        if i["etapa"] == "3-aprovado":
            for p in pendencias(lista, i):
                print(f"[dependência] {i['caminho']} está aprovado, mas depende de {p}")
                erros += 1
    print("OK" if not erros else f"{erros} problema(s)")
    return 1 if erros else 0


def cmd_mover(lista: list[dict], tipo: str, nome: str, destino: str, forcar: bool) -> int:
    if tipo not in TIPOS:
        sys.exit(f"tipo inválido: {tipo} (use {', '.join(TIPOS)})")
    destino = ALIAS.get(destino) or sys.exit(f"etapa inválida: {destino}")
    item = next((i for i in lista if i["tipo"] == tipo and i["nome"] == nome), None)
    if not item:
        sys.exit(f"{tipo} '{nome}' não encontrado. Rode `listar`.")
    if item["etapa"] == destino:
        sys.exit(f"{tipo} '{nome}' já está em {destino}.")
    if destino == "3-aprovado" and not forcar:
        faltam = pendencias(lista, item)
        if faltam:
            print("Não dá para aprovar ainda. Falta aprovar:\n  " + "\n  ".join(faltam))
            return 1
    if item["etapa"] == "3-aprovado":
        dependentes = [i["caminho"] for i in lista if i["etapa"] == "3-aprovado" and
                       nome in (i["fm"].get("componentes" if tipo == "componente" else "telas", []) or [])]
        if dependentes:
            print("Atenção: estes itens aprovados dependem deste e devem voltar para revisão:\n  " + "\n  ".join(dependentes))
    base = TIPOS[tipo]
    origem, novo = item["caminho"], f"{base}/{destino}/{nome}"
    n = relocar([(origem, novo)])
    atualizar_front_matter(os.path.join(raiz(), novo, "README.md"), destino)
    print(f"{origem} -> {novo} ({n} arquivo(s) com links atualizados)")
    return 0


def main(argv: list[str]) -> int:
    if not argv or argv[0] in ("-h", "--help"):
        print(__doc__)
        return 0
    lista = itens(raiz())
    if argv[0] == "listar":
        cmd_listar(lista)
        return 0
    if argv[0] == "verificar":
        return cmd_verificar(lista)
    if argv[0] == "mover" and len(argv) >= 4:
        return cmd_mover(lista, argv[1], argv[2], argv[3], "--forcar" in argv)
    print(__doc__)
    return 2


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
