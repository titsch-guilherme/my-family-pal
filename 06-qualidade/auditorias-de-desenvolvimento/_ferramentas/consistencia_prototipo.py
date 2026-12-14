"""Consistência dos protótipos: uma mudança parcial de layout contra o escopo inteiro do RF e da capacidade.

Lê a estrutura que o `estrutura-prototipo.cjs` extrai (cada tela em cada estado e tamanho) e compara:

- `parcial`  um bloco `mfp-*` mudou (variante, lugar, região) ou saiu numa célula e continua como era em outra do
             escopo: outro tamanho do mesmo estado, outro estado, outra tela da mesma capacidade;
- `entrou`   um bloco entrou num tamanho de um estado e não nos outros, onde o vizinho dele existe;
- `ordem`    dois blocos trocaram de ordem num tamanho e não nos outros;
- `texto`    um texto entrou ou saiu num tamanho de um estado e não nos outros;
- `cenario`  um texto citado num cenário Gherkin de um RF da tela saiu de todos os protótipos do módulo;
- `irmao`    o roteiro diz que noutro tamanho a tela segue outro protótipo (`design_por_tamanho`) e esse protótipo não
             mostra um texto que a tela mostra (bloqueia quando uma das duas mudou; senão é para conferir);
- `regra`    navegação e ActionDock fora do que `adaptatividade.md` (3.1 e 3.6) pede para o tamanho (regras do app da
             família: não valem para módulo que só tem o web-admin-app, que é de desktop);
- `tamanho`  resumo: a tela mudou em alguns tamanhos de um estado e não em outros.

As quatro primeiras e a `tamanho` precisam de uma base (o protótipo antes da mudança). Cada achado diz se bloqueia:
bloqueia o que ficou para trás no mesmo estado (outro tamanho) ou no protótipo irmão, o `cenario`, a `regra` e o
`irmao` de uma tela que mudou; o resto é para conferir. Este módulo só compara: não lê arquivo nem roda navegador (quem faz isso é o `auditoria_dev.py`).
Só a biblioteca padrão.
"""
from __future__ import annotations

import re
from collections import Counter, defaultdict

TAMANHOS = ("compact", "medium", "expanded", "large")
NAV_ESPERADA = {"compact": ("barra", "sem"), "medium": ("rail", "sem"), "expanded": ("rail", "sem"), "large": ("gaveta", "sem")}
DOCK_ESPERADO = {"compact": "total", "medium": "fim", "expanded": "fim", "large": "fim"}
ROTULO_NAV = {"barra": "TabBar", "rail": "NavigationRail", "gaveta": "rail expandido (gaveta)", "sem": "sem navegação"}
BLOQUEIAM = ("parcial", "entrou", "ordem", "texto", "cenario", "irmao", "regra")


def partes(celula: str) -> tuple[str, str]:
    estado, _, tam = celula.rpartition("@")
    return estado, tam


def chave(el: dict) -> tuple[str, str]:
    return el["b"], el["t"]


def forma(el: dict) -> tuple:
    """O que vale em qualquer tamanho: variantes, blocos que contêm o elemento e região da tela."""
    return tuple(el["v"]), tuple(el["em"]), el["reg"]


def medida(el: dict) -> tuple:
    """Forma mais largura, posição e fonte: só se compara entre células do mesmo tamanho."""
    return forma(el) + (el["w"], el["x"], el["fs"])


def indice(cel: dict, f) -> dict[tuple, tuple]:
    out: dict[tuple, list] = defaultdict(list)
    for el in cel.get("elementos", []):
        out[chave(el)].append(f(el))
    return {k: tuple(sorted(v)) for k, v in out.items()}


def nome(k: tuple[str, str]) -> str:
    return f"`mfp-{k[0]}`" + (f" \"{k[1][:70]}{'…' if len(k[1]) > 70 else ''}\"" if k[1] else "")


def resumir(cels, limite: int = 6) -> str:
    """`Tela: estado@tamanho, …`, agrupado por tela."""
    por_tela: dict[str, list[str]] = defaultdict(list)
    for tela, c in sorted(cels):
        por_tela[tela].append(c)
    out = []
    for tela, cs in por_tela.items():
        out.append(f"{tela}: {', '.join(cs[:limite])}" + (f" (+{len(cs) - limite})" if len(cs) > limite else ""))
    return "; ".join(out)


def _descreve(antes: tuple | None, depois: tuple | None) -> str:
    if depois is None:
        return "saiu"
    a, d = antes[0], depois[0]
    if len(antes) == len(depois) == 1:
        if a[0] != d[0]:
            return f"variantes {list(a[0]) or '—'} → {list(d[0]) or '—'}"
        if a[1] != d[1]:
            return f"passou de dentro de {list(a[1]) or 'nada'} para {list(d[1]) or 'nada'}"
        if a[2] != d[2]:
            return f"região {a[2]} → {d[2]}"
        if len(a) > 3:
            return f"largura/posição/fonte {a[3:]} → {d[3:]} (vigésimos da tela, px)"
    return f"{len(antes)}× → {len(depois)}×, ou com outra forma"


class Analise:
    def __init__(self, head: dict, base: dict | None, escopo: dict, irmaos: list[dict], cenarios: dict, regras_de_tamanho: bool = True):
        self.regras_de_tamanho = regras_de_tamanho
        self.h = {t: v["celulas"] for t, v in head["telas"].items()}
        self.b = {t: v["celulas"] for t, v in (base or {"telas": {}})["telas"].items() if t in self.h}
        self.escopo, self.irmaos, self.cenarios = escopo, irmaos, cenarios
        self.achados: list[dict] = []
        self.mud: dict = {}
        self.reportados: set[str] = set()      # textos dos blocos já apontados: o achado de texto não repete
        self._if = {(t, c): indice(cel, forma) for t, cs in self.h.items() for c, cel in cs.items()}
        self._im = {(t, c): indice(cel, medida) for t, cs in self.h.items() for c, cel in cs.items()}
        self._bf = {(t, c): indice(cel, forma) for t, cs in self.b.items() for c, cel in cs.items()}
        self._bm = {(t, c): indice(cel, medida) for t, cs in self.b.items() for c, cel in cs.items()}
        # Pares (célula da tela, célula do protótipo que vale noutro tamanho), nos dois sentidos.
        self._par: dict[tuple, set] = defaultdict(set)
        for i in irmaos:
            for z in TAMANHOS:
                a, b = (i["a"][0], f"{i['a'][1]}@{z}"), (i["b"][0], f"{i['b'][1]}@{i['tamanho']}")
                self._par[a].add(b)
                self._par[b].add(a)

    def acha(self, checagem: str, tela: str, detalhe: str, onde: list, bloqueia: bool) -> None:
        self.achados.append({"checagem": checagem, "tela": tela, "detalhe": detalhe, "onde": [f"{t}:{c}" for t, c in sorted(onde)][:12],
                             "ocorrencias": len(onde), "bloqueia": bloqueia})

    def telas_do_escopo(self, tela: str) -> list[str]:
        return [tela] + [t for t in self.escopo.get(tela, {}).get("telas", []) if t in self.h and t != tela]

    def _forte(self, mudou: set, ficou: tuple) -> bool:
        """Ficou para trás no mesmo estado (outro tamanho) ou no protótipo irmão de uma célula que mudou."""
        for t, c in mudou:
            if (t == ficou[0] and partes(c)[0] == partes(ficou[1])[0]) or ficou in self._par.get((t, c), ()):
                return True
        return False

    # -------------------------------------------------------------- com base: o que mudou e o que ficou para trás
    def mudancas(self) -> dict[str, dict[str, list[str]]]:
        """tela → estado → tamanhos em que a célula desenha outra coisa que na base."""
        out: dict[str, dict[str, list[str]]] = {}
        for t, cs in self.b.items():
            for c, cel in cs.items():
                atual = self.h[t].get(c)
                if atual is not None and atual != cel:
                    e, z = partes(c)
                    out.setdefault(t, {}).setdefault(e, []).append(z)
        return out

    def parciais(self) -> None:
        for passo, bi, hi in (("forma", self._bf, self._if), ("medida", self._bm, self._im)):
            grupos: dict[tuple, set] = defaultdict(set)
            mexido: dict[tuple, set] = defaultdict(set)
            for cel, antes in bi.items():
                depois = hi.get(cel)
                if depois is None:
                    continue
                for k, a in antes.items():
                    d = depois.get(k)
                    if a == d:
                        continue
                    # No passo das medidas só entra o que tem a mesma forma: a mudança de forma já foi vista.
                    if passo == "medida" and self._bf[cel].get(k) != self._if[cel].get(k):
                        continue
                    grupos[(k, a, d)].add(cel)
                    mexido[k].add(cel)
            for (k, a, d), mudou in sorted(grupos.items(), key=lambda x: (x[0][0], str(x[0][1:]))):
                telas = {x for t, _ in mudou for x in self.telas_do_escopo(t)}
                tams = {partes(c)[1] for _, c in mudou}
                ficou = [cel for cel, idx in hi.items() if cel[0] in telas and cel not in mexido[k] and idx.get(k) == a
                         and (passo == "forma" or partes(cel[1])[1] in tams)]
                if not ficou:
                    continue
                fortes = [c for c in ficou if self._forte(mudou, c)]
                tela = sorted(mudou)[0][0]
                self.reportados.add(k[1])
                for lista, bloqueia in ((fortes, True), ([c for c in ficou if c not in fortes], False)):
                    if lista:
                        self.acha("parcial", tela, f"{nome(k)}: {_descreve(a, d)} em {resumir(mudou)}; continua como era em {resumir(lista)}",
                                  lista, bloqueia)

    def entradas(self) -> None:
        """Bloco novo num tamanho de um estado: os outros tamanhos, onde o vizinho dele existe, também ganharam?"""
        grupos: dict[tuple, list] = defaultdict(list)
        for (t, c), antes in self._bf.items():
            depois = self._if.get((t, c))
            if depois is None:
                continue
            seq = [chave(el) for el in self.h[t][c]["elementos"]]
            e, z = partes(c)
            for k in depois:
                if k in antes:
                    continue
                i = seq.index(k)
                ancora = next((x for x in reversed(seq[:i]) if x in antes), None) or next((x for x in seq[i + 1:] if x in antes), None)
                faltam = [(t, f"{e}@{o}") for o in TAMANHOS if o != z and (t, f"{e}@{o}") in self._if
                          and k not in self._if[(t, f"{e}@{o}")] and (ancora is None or ancora in self._if[(t, f"{e}@{o}")])]
                if faltam:
                    grupos[(t, k, tuple(o for _, o in faltam))].append((t, c))
        por_chave: dict[tuple, dict] = defaultdict(lambda: {"onde": set(), "faltam": set()})
        for (t, k, _), onde in grupos.items():
            g = por_chave[(t, k)]
            g["onde"].update(onde)
            g["faltam"].update((t, f"{partes(c)[0]}@{o}") for _, c in onde for o in TAMANHOS
                               if (t, f"{partes(c)[0]}@{o}") in self._if and k not in self._if[(t, f"{partes(c)[0]}@{o}")])
        for (t, k), g in sorted(por_chave.items(), key=str):
            self.reportados.add(k[1])
            self.acha("entrou", t, f"{nome(k)} entrou em {resumir(g['onde'])} e não em {resumir(g['faltam'])}", sorted(g["faltam"]), True)

    def ordem(self) -> None:
        def unicos(cel: dict) -> list:
            n = Counter(chave(el) for el in cel["elementos"])
            return [chave(el) for el in cel["elementos"] if n[chave(el)] == 1]

        grupos: dict[tuple, set] = defaultdict(set)
        for t, cs in self.b.items():
            for c, cel in cs.items():
                if c not in self.h[t]:
                    continue
                sb, sh = unicos(cel), unicos(self.h[t][c])
                pos = {k: i for i, k in enumerate(sb)}
                comuns = [k for k in sh if k in pos]
                for x, y in zip(comuns, comuns[1:]):
                    if pos[x] > pos[y]:             # y vinha antes de x; agora x vem antes
                        grupos[(t, partes(c)[0], x, y)].add(partes(c)[1])
        for (t, e, x, y), tams in sorted(grupos.items(), key=str):
            ficou = []
            for o in TAMANHOS:
                if o in tams or f"{e}@{o}" not in self.h[t]:
                    continue
                s = unicos(self.h[t][f"{e}@{o}"])
                if x in s and y in s and s.index(y) < s.index(x):
                    ficou.append((t, f"{e}@{o}"))
            if ficou:
                self.acha("ordem", t, f"{nome(x)} passou para antes de {nome(y)} em {e}@{{{', '.join(sorted(tams))}}}; a ordem antiga continua em {resumir(ficou)}",
                          ficou, True)

    def textos(self) -> None:
        grupos: dict[tuple, dict] = defaultdict(lambda: {"estados": set(), "mud": set(), "fic": set()})
        for t, cs in self.b.items():
            for c, cel in cs.items():
                atual = self.h[t].get(c)
                if atual is None:
                    continue
                e, z = partes(c)
                tb, th = set(cel["textos"]), set(atual["textos"])
                for o in TAMANHOS:
                    outra, outra_base = self.h[t].get(f"{e}@{o}"), cs.get(f"{e}@{o}")
                    if o == z or outra is None or outra_base is None:
                        continue
                    to = set(outra["textos"])
                    parecidas = len(tb & set(outra_base["textos"])) >= 0.8 * max(1, len(tb))
                    for x in tb - th:
                        if x in to:
                            g = grupos[(t, "saiu de", "continua em", x)]
                            g["estados"].add(e), g["mud"].add(z), g["fic"].add(o)
                    for x in th - tb:
                        if x not in to and parecidas:
                            g = grupos[(t, "entrou em", "não em", x)]
                            g["estados"].add(e), g["mud"].add(z), g["fic"].add(o)
        for (t, verbo, resto, x), g in sorted(grupos.items(), key=str):
            fic = sorted(g["fic"] - g["mud"])
            if not fic or any(x in r for r in self.reportados):
                continue                 # o bloco que contém esse texto já foi apontado
            es = sorted(g["estados"])
            self.acha("texto", t, f"\"{x[:90]}\" {verbo} {', '.join(sorted(g['mud']))} ({len(es)} estado(s): {', '.join(es[:6])}{'…' if len(es) > 6 else ''}); "
                      f"{resto} {', '.join(fic)}", [(t, f"{e}@{o}") for e in es for o in fic], True)

    def cenarios_sem_texto(self) -> None:
        """Texto citado num cenário de um RF da tela que a base mostrava e nenhum protótipo do módulo mostra mais."""
        todos = " \n ".join(x for cs in self.h.values() for cel in cs.values() for x in cel["textos"])
        for t, cs in self.b.items():
            antes = " \n ".join(x for cel in cs.values() for x in cel["textos"])
            for rf, cid, texto in self.cenarios.get(t, []):
                fixo = max(re.split(r"\{[^}]*\}", texto), key=len).strip()
                if len(fixo) >= 4 and fixo in antes and fixo not in todos:
                    self.acha("cenario", t, f"\"{texto}\" é citado em {rf}:{cid}, estava em {t} e saiu de todos os protótipos do módulo", [(t, "")], True)

    def tamanhos_parciais(self, mud: dict) -> None:
        for t, estados in sorted(mud.items()):
            por: dict[tuple, list[str]] = defaultdict(list)
            for e, tams in estados.items():
                todos = [z for z in TAMANHOS if f"{e}@{z}" in self.h[t]]
                if set(tams) != set(todos):
                    por[(tuple(sorted(tams)), tuple(z for z in todos if z not in tams))].append(e)
            for (mudou, igual), es in sorted(por.items()):
                self.acha("tamanho", t, f"mudou só em {', '.join(mudou)} ({len(es)} estado(s): {', '.join(es[:6])}{'…' if len(es) > 6 else ''}); "
                          f"{', '.join(igual)} iguais à base", [(t, f"{e}@{z}") for e in es for z in igual], False)

    # -------------------------------------------------------------- sem base: irmãos e regras por tamanho
    def prototipos_irmaos(self) -> None:
        grupos: dict[tuple, list] = defaultdict(list)
        for i in self.irmaos:
            (ta, ea), (tb, eb), z = i["a"], i["b"], i["tamanho"]
            # A tela é lida no primeiro tamanho que ela mesma cobre (o roteiro diz quais seguem outro protótipo).
            a = next((self.h.get(ta, {}).get(f"{ea}@{o}") for o in TAMANHOS if o not in i.get("cobertos", ()) and f"{ea}@{o}" in self.h.get(ta, {})), None)
            b = self.h.get(tb, {}).get(f"{eb}@{z}")
            if a is None or b is None:
                continue
            tudo_b = set(b["textos"])
            falta = tuple(x for x in a.get("corpo", []) if x not in tudo_b)
            if falta:
                grupos[(ta, ea, tb, eb, i["item"], falta)].append(z)
        for (ta, ea, tb, eb, item, falta), tams in sorted(grupos.items(), key=str):
            self.acha("irmao", ta, f"em {', '.join(tams)} a tela `{ea}` segue {tb} `{eb}` (roteiro, item `{item}`), que não mostra: "
                      + "; ".join(f"\"{x[:60]}\"" for x in falta[:6]) + (f" (+{len(falta) - 6})" if len(falta) > 6 else ""),
                      [(tb, f"{eb}@{z}") for z in tams], ta in self.mud or tb in self.mud)

    def regras(self) -> None:
        nav: dict[tuple, list] = defaultdict(list)
        dock: dict[tuple, list] = defaultdict(list)
        # O roteiro já registra a decisão de comparar sem a navegação quando o protótipo desenha outra (`navegacao`).
        nav_decidida = {(i["b"][0], i["tamanho"]) for i in self.irmaos if i.get("navegacao")}
        for t, cs in self.h.items():
            for c, cel in cs.items():
                z = partes(c)[1]
                if cel["nav"] not in NAV_ESPERADA[z] and (t, z) not in nav_decidida:
                    nav[(t, z, cel["nav"])].append((t, c))
                if cel["dock"] and cel["dock"] != DOCK_ESPERADO[z]:
                    dock[(t, z, cel["dock"])].append((t, c))
        for (t, z, n), onde in sorted(nav.items()):
            self.acha("regra", t, f"em {z} a navegação é {ROTULO_NAV[n]}; adaptatividade.md 3.1 pede {ROTULO_NAV[NAV_ESPERADA[z][0]]}", onde, True)
        for (t, z, d), onde in sorted(dock.items()):
            pede = "botão de largura total" if DOCK_ESPERADO[z] == "total" else "botão alinhado ao fim"
            self.acha("regra", t, f"em {z} o ActionDock tem o botão {'de largura total' if d == 'total' else 'alinhado ao fim'}; adaptatividade.md 3.6 pede {pede}", onde, True)

    # -------------------------------------------------------------- tabela por tamanho (vai para a rodada e para a spec)
    def por_tamanho(self) -> dict[str, dict[str, dict]]:
        segue: dict[tuple, str] = {}
        for i in self.irmaos:
            segue[(i["a"][0], i["tamanho"])] = i["b"][0]
        out: dict[str, dict[str, dict]] = {}
        for t, cs in sorted(self.h.items()):
            for z in TAMANHOS:
                cels = [cel for c, cel in cs.items() if partes(c)[1] == z]
                if not cels:
                    continue
                moda = lambda campo, so_com=False: (Counter(c[campo] for c in cels if c[campo] or not so_com).most_common(1) or [("", 0)])[0][0]  # noqa: E731
                linha = {"nav": moda("nav"), "paineis": moda("paineis"), "grade": max(c["grade"] for c in cels), "dock": moda("dock", True)}
                linha["estados_diferentes"] = sum(1 for c in cels if (c["nav"], c["paineis"]) != (linha["nav"], linha["paineis"]))
                if (t, z) in segue:
                    linha["segue"] = segue[(t, z)]
                out.setdefault(t, {})[z] = linha
        return out

    def tudo(self) -> dict:
        mud = self.mud = self.mudancas()
        if self.b:
            self.parciais()
            self.entradas()
            self.ordem()
            self.textos()
            self.cenarios_sem_texto()
            self.tamanhos_parciais(mud)
        self.prototipos_irmaos()
        if self.regras_de_tamanho:
            self.regras()
        return {"mudou": mud, "achados": self.achados, "por_tamanho": self.por_tamanho()}


def aplicar_aceitos(achados: list[dict], aceitos: list[dict]) -> tuple[list[dict], list[dict]]:
    """Separa os achados aceitos pelo responsável (`consistencia.aceitos` na config.json: tela, checagem, contem, decisao)."""
    ficam, saem = [], []
    for a in achados:
        k = next((k for k in aceitos if k.get("tela") == a["tela"] and k.get("checagem") == a["checagem"] and (k.get("contem") or "") in a["detalhe"]), None)
        (saem if k else ficam).append({**a, **({"decisao": k.get("decisao", "")} if k else {})})
    return ficam, saem
