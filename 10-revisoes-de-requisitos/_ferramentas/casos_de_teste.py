#!/usr/bin/env python3
"""Casos de teste dos RFs: verificar a tabela de cada RF e propor um rascunho onde falta.

Cada RF termina com a tabela **Casos de teste** (template em
`01-requisitos-funcionais/_template-modulo/capacidades/_template-capacidade/historias-de-usuario/README.md`;
regras em `06-qualidade/estrategia-de-testes/README.md` §2.9): uma linha por cenário Gherkin e as camadas em que o
caso é implementado (unitário, mockado, screenshot, E2E), com os componentes.

Uso (a partir da raiz do repositório; só biblioteca padrão):

    python3 -I 10-revisoes-de-requisitos/_ferramentas/casos_de_teste.py verificar <modulo>|todos
    python3 -I 10-revisoes-de-requisitos/_ferramentas/casos_de_teste.py sugerir <modulo> [--rfs RF-X,RF-Y] [--aplicar]

`verificar` lista, por RF, a falta da tabela e as incoerências (as mesmas da auditoria de requisitos) e sai com
código 1 se houver incoerência. `sugerir` escreve um rascunho só nos RFs sem tabela. O rascunho é ponto de
partida, pelo texto do cenário (o que a pessoa vê vira screenshot, regra vira unitário, falha e estado que o
ambiente real não produz vira mockado, e o que o ambiente de dev alcança vira E2E): revise cada linha antes do PR. A tabela não muda o hash do RF (aprovação própria, item `CT:<RF>`).
"""
from __future__ import annotations

import argparse
import importlib.util
import json
import os
import re
import sys

AQUI = os.path.dirname(os.path.abspath(__file__))


def _carregar(nome: str, caminho: str):
    spec = importlib.util.spec_from_file_location(nome, caminho)
    mod = importlib.util.module_from_spec(spec)
    sys.modules[nome] = mod
    spec.loader.exec_module(mod)
    return mod


rr = _carregar("revisao_requisitos", os.path.join(AQUI, "revisao_requisitos.py"))
rr.R = rr.raiz()
val = _carregar("validacao", os.path.join(rr.R, "06-qualidade/validacoes/_ferramentas/validacao.py"))
val.rr = rr

E2E_ABREV = {"and", "ios", "web", "admin", "land"}

# Palavras que indicam o tipo de verificação de um cenário (rascunho; a revisão decide).
VISUAL = re.compile(r"\b(v[êe]|mostra|aparece|exibe|exibid|apresenta|bot[ãa]o|selo|campo|cart[ãa]o|[íi]cone|tela|lista|aviso|"
                    r"nota|texto|t[íi]tulo|r[óo]tulo|menu|aba|abas|vazio|vazia|gr[áa]fico|layout|barra|chip|destaque|link)\b", re.I)
REGRA = re.compile(r"\b(regra|calcul|soma|total|limite|m[áa]ximo|m[íi]nimo|inv[áa]lid|obrigat[óo]ri|n[ãa]o pode|recusa|rejeit|"
                   r"permiss|sem papel|papel de|expira|ordena|ordem|convert|arredond|macro|kcal|caloria|meta|"
                   r"valida|duplicad|[úu]nico|idempot|auditad|registr|evento|token|grava|salva|persist|apaga|exclu)", re.I)
FALHA = re.compile(r"(sem conex[ãa]o|offline|falha|erro do servidor|erro inesperado|indispon[íi]vel|tempo esgotado|timeout|"
                   r"n[ãa]o foi poss[íi]vel|tente de novo|tentar de novo)", re.I)
FORA_DO_E2E = re.compile(r"(sem conex[ãa]o|offline|falha|erro do servidor|erro inesperado|indispon[íi]vel|tempo esgotado|timeout|"
                         r"expirad|\b\d+ dias\b|\b24 ?h|meia-noite|fuso|login com google|entrar com google|entra com google|"
                         r"folha de compartilhamento nativa|abre a folha de compartilhamento|notifica[çc][ãa]o push|segundo aparelho|outro aparelho|"
                         r"app de outro ambiente|n[ãa]o tem o app instalado|instalou o app|loja|google play|app store|"
                         r"leitor de tela|voiceover|talkback|tamanho de fonte|modo escuro|tema escuro|girar|rota[çc][ãa]o)", re.I)


def ler(p: str) -> str:
    return rr.ler(p)


def comps_do_rf(rf: dict) -> list[str]:
    return [c for c in rf.get("comps_abrev", []) if c in rr.COMPONENTES_ABREV]


def capturas_por_rf(mod: str) -> dict[str, dict[str, set[str]]]:
    """RF → plataforma → {C01…} citados pelos itens do roteiro de captura (só o que já está ligado)."""
    out: dict[str, dict[str, set[str]]] = {}
    rot = json.loads(ler(f"06-qualidade/auditorias-de-desenvolvimento/{mod}/roteiro-de-captura.json") or "{}")
    for it in rot.get("capturas", []):
        for rid in it.get("rfs", []):
            for plat in it.get("plataformas", []):
                d = out.setdefault(rid, {}).setdefault(plat, set())
                for c in it.get("criterios", []):
                    m = re.match(r"^(?:(RF-[A-Z]+-[A-Z]+-\d{3}):)?(C\d{2})$", str(c))
                    if m and (not m.group(1) or m.group(1) == rid):
                        d.add(m.group(2))
    return out


def registro(mod: str, rf: dict) -> list[dict]:
    p = val.caminho_registro_rf(mod, rf["capacidade"], rf["id"])
    return val.ler_registro(p)["criterios"] if rr.existe(p) else []


def sugerir_rf(mod: str, rf: dict, caps: dict, telemetria: set[str]) -> list[dict]:
    comps = comps_do_rf(rf)
    ui = [c for c in comps if c in rr.UI_ABREV]
    srv = [c for c in comps if c not in rr.UI_ABREV]
    tem_tela = bool(rf.get("telas")) or bool(ui)
    linhas = []
    for i, (tit, texto) in enumerate(val.cenarios_texto(rf["historia"]), 1):
        cid = f"C{i:02d}"
        cam: dict[str, list[str]] = {c: [] for c in rr.CAMADAS}

        def add(camada: str, abrevs) -> None:
            for a in abrevs:
                if a in comps and a not in cam[camada]:
                    cam[camada].append(a)

        obs = ""
        if cid in telemetria:
            obs = "observado em uso por telemetria (ADR-0053); sem teste determinístico"
        # 2. Pelo texto do cenário
        if not obs:
            visual, regra, falha = bool(VISUAL.search(texto)), bool(REGRA.search(texto)), bool(FALHA.search(texto))
            if regra or not ui:
                add("unitário", srv or ui)
            if falha and ui:
                add("mockado", ui)
            if visual and tem_tela and ui:
                add("screenshot", ui)
            if ui and not FORA_DO_E2E.search(texto):
                add("e2e", [c for c in ui if c in E2E_ABREV])
            if not any(cam.values()):
                add("mockado" if ui else "unitário", ui or srv)
        linhas.append({"id": cid, "titulo": tit, "camadas": cam, "obs": obs})
    return linhas


def tabela_md(linhas: list[dict]) -> str:
    com_obs = any(l["obs"] for l in linhas)
    cab = "| Caso de teste | Unitário | Mockado | Screenshot | E2E |" + (" Observação |" if com_obs else "")
    sep = "|---|---|---|---|---|" + ("---|" if com_obs else "")
    out = ["**Casos de teste**", "", cab, sep]
    for l in linhas:
        cel = [", ".join(l["camadas"][c]) or "—" for c in rr.CAMADAS]
        tit = l["titulo"].replace("|", "/")
        out.append(f"| {l['id']} {tit} | " + " | ".join(cel) + " |" + (f" {l['obs'] or '—'} |" if com_obs else ""))
    return "\n".join(out)


def inserir(txt: str, rid: str, bloco: str) -> str:
    """Põe o bloco no fim da seção `### <rid>` (antes do próximo título e de um `---` final)."""
    m = re.search(rf"^###\s+{re.escape(rid)}\b.*$", txt, re.M)
    if not m:
        raise SystemExit(f"{rid}: seção não encontrada")
    fim = re.search(r"^#{1,3}\s", txt[m.end():], re.M)
    fim_pos = m.end() + fim.start() if fim else len(txt)
    sec = txt[m.start():fim_pos]
    corpo = sec.rstrip()
    cauda = ""
    while corpo.endswith("---"):
        corpo = corpo[:-3].rstrip()
        cauda = "\n\n---" + cauda
    nova = corpo + "\n\n" + bloco + cauda + "\n\n"
    return txt[: m.start()] + nova + txt[fim_pos:].lstrip("\n")


def modulos(arg: str) -> list[str]:
    if arg == "todos":
        return [m for m in rr.listar_dirs(rr.PASTA_RF) if re.match(r"^\d{2}-", m)]
    return [rr.resolver_modulo(arg)]


def cmd_verificar(a) -> None:
    total_err = 0
    for mod in modulos(a.modulo):
        n_err = n_sem = n_ok = 0
        inv = rr.coletar(mod)
        tel = rr.cenarios_por_telemetria()
        for rid in inv["rfs"]:
            rf = inv["itens"][f"RF:{rid}"]
            ct = rr.checar_casos(rid, rf["historia"], rf["casos_bloco"], set(rf.get("comps_abrev", [])), tel.get(rid, set()))
            if not rf["casos_bloco"]:
                n_sem += 1
                if a.detalhe:
                    print(f"  · {rid}: sem tabela de casos de teste")
            elif ct["erros"]:
                n_err += 1
                print(f"  ✗ {rid}: " + "; ".join(ct["erros"]))
            else:
                n_ok += 1
                for w in ct["avisos"]:
                    print(f"  ! {rid}: {w}")
        print(f"{mod}: {n_ok} RF(s) com casos coerentes, {n_err} com incoerência, {n_sem} sem tabela")
        total_err += n_err
    if total_err:
        sys.exit(1)


def cmd_sugerir(a) -> None:
    mod = rr.resolver_modulo(a.modulo)
    inv = rr.coletar(mod)
    est = rr.carregar_estado_global(mod)
    rr.auditar_inv(inv, est)  # preenche telas e componentes de cada RF
    caps = capturas_por_rf(mod)
    tel = rr.cenarios_por_telemetria()
    alvo = {x.strip() for x in (a.rfs or "").split(",") if x.strip()}
    por_arquivo: dict[str, list[tuple[str, str]]] = {}
    for rid in inv["rfs"]:
        rf = inv["itens"][f"RF:{rid}"]
        if rf["casos_bloco"] or (alvo and rid not in alvo):
            continue
        bloco = tabela_md(sugerir_rf(mod, rf, caps, tel.get(rid, set())))
        por_arquivo.setdefault(rf["fontes"][1], []).append((rid, bloco))
        if not a.aplicar:
            print(f"### {rid} — {rf['titulo']}\n{bloco}\n")
    if a.aplicar:
        for arq, itens in por_arquivo.items():
            txt = ler(arq)
            for rid, bloco in itens:
                txt = inserir(txt, rid, bloco)
            rr.escrever(arq, txt)
            print(f"escrito: {arq} (+{len(itens)} tabela(s))")
        print(f"Revise cada linha e rode `casos_de_teste.py verificar {mod}`.")


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    v = sub.add_parser("verificar", help="falta e incoerência das tabelas de casos de teste")
    v.add_argument("modulo")
    v.add_argument("--detalhe", action="store_true", help="lista também os RFs sem tabela")
    v.set_defaults(f=cmd_verificar)
    s = sub.add_parser("sugerir", help="rascunho da tabela nos RFs que não têm")
    s.add_argument("modulo")
    s.add_argument("--rfs", help="só estes RFs (separados por vírgula)")
    s.add_argument("--aplicar", action="store_true", help="escreve nos arquivos de histórias")
    s.set_defaults(f=cmd_sugerir)
    a = ap.parse_args()
    os.chdir(rr.R)
    a.f(a)


if __name__ == "__main__":
    main()
