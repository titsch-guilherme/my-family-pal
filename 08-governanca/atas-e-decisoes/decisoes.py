#!/usr/bin/env python3
"""Ciclo de vida das decisões de implementação (DEC-NNN): perenes e temporárias.

Comandos (rodar da raiz do repositório):
  python3 08-governanca/atas-e-decisoes/decisoes.py verificar
      Confere que toda decisão de decisoes/ tem a coluna "Vida" válida.
  python3 08-governanca/atas-e-decisoes/decisoes.py arquivar [--cumprido "módulo 03 fechado" ...] [--sem-gh] [--dry-run]
      Move para o arquivo morto as decisões cujo gatilho foi atingido e regera o índice.
  python3 08-governanca/atas-e-decisoes/decisoes.py indice
      Gera 08-governanca/decisoes-vigentes.md, que fica fora do git (DEC-1360).

Coluna "Vida":
  perene                                 vale até ser substituída por outra DEC
  temporária até PR <n> mergeado         conferido pelo `gh pr view`
  temporária até ADR-<nnnn> aprovado     conferido pelo frontmatter do ADR
  temporária até AAAA-MM-DD              conferido pela data de hoje
  temporária até <condição em texto>     atingido só com --cumprido "<condição>" (ex.: "módulo 03 fechado")
Também vai para o arquivo a linha cuja "Situação" começa com "substituída por" ou "sem efeito".
"""
from __future__ import annotations

import argparse
import datetime as dt
import json
import re
import subprocess
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[2]
REGISTRO = RAIZ / '08-governanca/atas-e-decisoes/decisoes'   # um arquivo por DEC (DEC-1360)
ARQUIVO = RAIZ / '08-governanca/atas-e-decisoes/arquivo/decisoes-arquivadas.md'
INDICE = RAIZ / '08-governanca/decisoes-vigentes.md'
CONFIGS = '06-qualidade/auditorias-de-desenvolvimento/*/config.json'
ADRS = RAIZ / '03-arquitetura/01-sistema/02-decisoes-adr'

VIDA = re.compile(r'^(perene|temporária até (?P<gatilho>.+))$')
PR = re.compile(r'^PR (\d+) mergeado$')
ADR = re.compile(r'^ADR-(\d{4}) aprovado$')
DATA = re.compile(r'^\d{4}-\d{2}-\d{2}$')
SEP = re.compile(r'(?<!\\)\|')

CAB_ARQUIVO = """---
id: GOV-DECISOES-ARQUIVADAS
status: ativo
deriva_de: [08-governanca/atas-e-decisoes/decisoes-de-implementacao.md]
afeta: []
atualizado: {hoje}
---

# Decisões arquivadas

Decisões de implementação que deixaram de valer: temporárias cujo gatilho foi atingido e perenes substituídas.
Gerado por `decisoes.py arquivar`; não edite à mão. Os IDs nunca são reaproveitados.

| ID | Data | Decisão | Onde vale | Origem | Situação | Vida | Arquivada em | Motivo |
|---|---|---|---|---|---|---|---|---|
"""


def celulas(linha: str) -> list[str]:
    return [c.strip() for c in SEP.split(linha.rstrip())[1:-1]]


def ler_registro() -> list[tuple[Path, list[str]]]:
    arquivos = sorted(REGISTRO.glob('DEC-*.md'), key=lambda p: int(p.stem[4:]))
    return [(p, celulas(l)) for p in arquivos for l in p.read_text().splitlines() if l.startswith('| DEC-')]


def verificar() -> int:
    decs = ler_registro()
    erros = [f'{c[0]}: {len(c)} colunas' for _, c in decs if len(c) != 7]
    erros += [f'{c[0]}: Vida inválida "{c[6]}"' for _, c in decs if len(c) == 7 and not VIDA.match(c[6])]
    for e in erros:
        print(e, file=sys.stderr)
    print(f'{len(decs)} decisões, {len(erros)} erros')
    return 1 if erros else 0


def pr_mergeado(n: str, cache: dict[str, bool], sem_gh: bool) -> bool:
    if sem_gh:
        return False
    if n not in cache:
        r = subprocess.run(['gh', 'pr', 'view', n, '--json', 'state'], capture_output=True, text=True, cwd=RAIZ)
        cache[n] = r.returncode == 0 and json.loads(r.stdout).get('state') == 'MERGED'
    return cache[n]


def status_adr(n: str) -> str | None:
    for f in ADRS.glob(f'{n}-*.md'):
        m = re.search(r'^status:\s*(\S+)', f.read_text(), re.M)
        return m.group(1) if m else None
    return None


def motivo_arquivo(c: list[str], cumpridos: set[str], cache: dict[str, bool], sem_gh: bool) -> str | None:
    situacao = c[5].lower()
    if situacao.startswith('substituída por') or situacao.startswith('sem efeito'):
        return c[5]
    m = VIDA.match(c[6])
    g = m and m.group('gatilho')
    if not g:
        return None
    if (p := PR.match(g)) and pr_mergeado(p.group(1), cache, sem_gh):
        return f'{g} (conferido)'
    if (a := ADR.match(g)) and status_adr(a.group(1)) == 'aprovado':
        return f'{g} (conferido)'
    if DATA.match(g) and g < dt.date.today().isoformat():
        return f'validade {g} vencida'
    if g in cumpridos:
        return f'{g} (informado)'
    return None


def citadas_nas_configs(raiz: Path = RAIZ) -> dict[str, list[str]]:
    """DEC que sustenta uma entrada da config.json da auditoria (campo `decisao`) -> módulos que a citam."""
    citadas: dict[str, list[str]] = {}

    def percorre(no: object, modulo: str) -> None:
        if isinstance(no, dict):
            dec = no.get('decisao')
            if isinstance(dec, str) and modulo not in citadas.setdefault(dec, []):
                citadas[dec].append(modulo)
            for v in no.values():
                percorre(v, modulo)
        elif isinstance(no, list):
            for v in no:
                percorre(v, modulo)

    for f in sorted(raiz.glob(CONFIGS)):
        percorre(json.loads(f.read_text()), f.parent.name)
    return citadas


def arquivar(cumpridos: set[str], sem_gh: bool, dry_run: bool) -> int:
    decs = ler_registro()
    hoje = dt.date.today().isoformat()
    cache: dict[str, bool] = {}
    sair: dict[Path, str] = {}
    citadas = citadas_nas_configs()
    for p, c in decs:
        motivo = motivo_arquivo(c, cumpridos, cache, sem_gh)
        # A substituída (ou sem efeito) sai mesmo citada: no registro, o gate continuaria aceitando a entrada por ela.
        if motivo and c[0] in citadas and motivo != c[5]:
            print(f'aviso: {c[0]} fica no registro ({motivo}): a config.json de {", ".join(citadas[c[0]])} ainda depende dela; '
                  'tire a entrada ou peça decisão nova antes de arquivar', file=sys.stderr)
        elif motivo:
            sair[p] = '| ' + ' | '.join(c + [hoje, motivo]) + ' |'
    gatilhos = {c[6].split(' até ', 1)[-1] for _, c in decs}
    for g in sorted(cumpridos - gatilhos):
        print(f'aviso: nenhuma decisão tem o gatilho "{g}"', file=sys.stderr)
    for p, linha in sair.items():
        print(f'arquiva {p.stem}: {celulas(linha)[-1]}')
    if dry_run or not sair:
        print(f'{len(sair)} decisões a arquivar' + (' (dry-run)' if dry_run else ''))
        return 0
    ARQUIVO.parent.mkdir(parents=True, exist_ok=True)
    texto = ARQUIVO.read_text() if ARQUIVO.exists() else CAB_ARQUIVO.format(hoje=hoje)
    texto = re.sub(r'^atualizado: .*$', f'atualizado: {hoje}', texto, count=1, flags=re.M)
    ARQUIVO.write_text(texto.rstrip('\n') + '\n' + '\n'.join(sair.values()) + '\n')
    for p in sair:
        p.unlink()
    indice()
    print(f'{len(sair)} decisões arquivadas em {ARQUIVO.relative_to(RAIZ)}')
    return 0


def resumo(texto: str, limite: int = 180) -> str:
    m = re.search(r'\*\*(.+?)\*\*', texto)
    t = m.group(1) if m and m.start() < 3 else re.sub(r'\*\*', '', texto)
    t = re.sub(r'^\(Faixa[^)]*\)\s*', '', t)
    t = re.sub(r'\[([^\]]+)\]\([^)]*\)', r'\1', t)
    return (t if len(t) <= limite else t[:limite].rsplit(' ', 1)[0].rstrip('\\') + '…').replace('\n', ' ')


def indice() -> int:
    decs = ler_registro()
    perenes = [c for _, c in decs if c[6] == 'perene']
    temporarias = [c for _, c in decs if c[6] != 'perene']
    adrs = []
    for f in sorted(ADRS.glob('[0-9]*.md')):
        t = f.read_text()
        st = re.search(r'^status:\s*(\S+)', t, re.M)
        tit = re.search(r'^# (.+)$', t, re.M)
        if st and st.group(1) in ('aprovado', 'proposto'):
            adrs.append((f.name, tit.group(1) if tit else f.stem, st.group(1)))
    rel = '../03-arquitetura/01-sistema/02-decisoes-adr/'
    s = [
        '---', 'id: GOV-DECISOES-VIGENTES', 'status: ativo',
        'deriva_de: [08-governanca/atas-e-decisoes/decisoes-de-implementacao.md, 03-arquitetura/01-sistema/02-decisoes-adr]',
        'afeta: [AGENTS.md, .claude/skills]', '---', '',
        '# Decisões vigentes',
        '',
        'Índice único do que vale hoje. Gerado por `python3 08-governanca/atas-e-decisoes/decisoes.py indice`, fora do git (DEC-1360); não edite à mão.',
        'O texto completo de cada DEC está no arquivo dela, em [`decisoes/`](atas-e-decisoes/decisoes); as que deixaram de valer, no [arquivo](atas-e-decisoes/arquivo/decisoes-arquivadas.md).',
        'Decisões adiadas (ainda sem decisão) ficam em [`09-memoria-multi-sessao/decisoes-adiadas.md`](../09-memoria-multi-sessao/decisoes-adiadas.md) e perguntas em [`backlog/perguntas-em-aberto.md`](backlog/perguntas-em-aberto.md).',
        '',
        f'## Decisões de implementação perenes ({len(perenes)})', '',
        '| ID | Decisão | Onde vale |', '|---|---|---|',
        *[f'| [{c[0]}](atas-e-decisoes/decisoes/{c[0]}.md) | {resumo(c[2])} | {resumo(c[3], 120)} |' for c in perenes],
        '',
        f'## Decisões de implementação temporárias abertas ({len(temporarias)})', '',
        'Saem para o arquivo quando o gatilho é atingido (`decisoes.py arquivar`).', '',
        '| ID | Gatilho | Decisão |', '|---|---|---|',
        *[f'| [{c[0]}](atas-e-decisoes/decisoes/{c[0]}.md) | {c[6].split(" até ", 1)[1]} | {resumo(c[2], 140)} |' for c in temporarias],
        '',
        f'## ADRs aprovados e propostos ({len(adrs)})', '',
        'ADRs são perenes: deixam de valer só pelo status (substituído ou rejeitado), no próprio arquivo.', '',
        '| ADR | Status |', '|---|---|',
        *[f'| [{t}]({rel}{n}) | {st} |' for n, t, st in adrs],
        '',
    ]
    INDICE.write_text('\n'.join(s))
    print(f'índice: {len(perenes)} perenes, {len(temporarias)} temporárias, {len(adrs)} ADRs')
    return 0


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest='cmd', required=True)
    sub.add_parser('verificar')
    sub.add_parser('indice')
    a = sub.add_parser('arquivar')
    a.add_argument('--cumprido', action='append', default=[], help='condição em texto que foi atingida')
    a.add_argument('--sem-gh', action='store_true', help='não consultar o GitHub')
    a.add_argument('--dry-run', action='store_true')
    args = ap.parse_args()
    if args.cmd == 'verificar':
        return verificar()
    if args.cmd == 'indice':
        return indice()
    if verificar():
        return 1
    return arquivar(set(args.cumprido), args.sem_gh, args.dry_run)


if __name__ == '__main__':
    sys.exit(main())
