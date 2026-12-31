#!/usr/bin/env python3
"""Reparte jornadas do Maestro entre os aparelhos de um Mac, uma por aparelho, a mais longa primeiro (DEC-2381).

Cada aparelho livre pega a próxima jornada da plataforma dele até a fila acabar. A jornada roda pelo `auditoria_dev.py testes`, então o
registro das tentativas (DEC-2384) e a retomada do simulador perdido (DEC-2387) valem como numa rodada comum. Cada resultado
entra no `_local/testes` do módulo assim que a jornada termina, no lugar do antigo dela, e é o que o portão lê.

Uso (na worktree do SHA a provar, com o app `dev` já instalado em todos os aparelhos; só biblioteca padrão):

    python3 -I 06-qualidade/auditorias-de-desenvolvimento/_ferramentas/fila_de_jornadas.py --ios UDID --ios UDID --android SERIAL
        [--telefone SERIAL]                 telefone Android de verdade, pelo scripts/telefone-android.sh
        [--base origin/main] [--rfs RF-...]  as jornadas do PR, pelo jornadas_do_pr.py (é o padrão)
        [--jornadas 03/47,07/02]            só estas, em cada plataforma que tem aparelho
        [--todas] [--modulo 02]             todas as jornadas, ou as de um módulo
        [--mostrar]                         só mostra a ordem e o tempo previsto

O tempo de cada jornada é a mediana das últimas vezes em que ela passou neste Mac; sem registro, a conta por passos do
`jornadas_do_pr.py`. Jornada que falha não se repete. O aparelho que se perde, ou em que a jornada nem começa, sai da fila, e os
outros da plataforma ficam com o que falta. Termina com 1 se alguma jornada falhou ou ficou sem rodar.

Entre os dois Macs quem reparte é o coordenador, com `--jornadas`: uma fila não vê os aparelhos da outra máquina.
"""
from __future__ import annotations

import argparse
import fcntl
import hashlib
import json
import os
import shutil
import signal
import statistics
import subprocess
import sys
import threading
import time
from dataclasses import dataclass
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))  # o -I tira a pasta do script do caminho
import auditoria_dev as ad  # noqa: E402
import jornadas_do_pr as jp  # noqa: E402

ESPERA_DO_FIM = 10   # segundos para o Maestro acabar sozinho depois do sinal de parada
VEZES = 5   # quantas passagens recentes entram na mediana


@dataclass(frozen=True)
class Aparelho:
    nome: str   # o que aparece na tela e no resumo: o serial não sai daqui
    plat: str
    serial: str
    telefone: bool = False


@dataclass(frozen=True)
class Jornada:
    plat: str
    modulo: str
    nome: str
    suite: str    # componente/suíte da config do módulo
    titulo: str   # o nome dela no JUnit
    segundos: float

    @property
    def rotulo(self) -> str:
        return f"{self.modulo}/{self.nome} ({ad.ROTULO_PLAT[self.plat]})"


def aparelhos(ios: list[str], android: list[str], telefone: list[str]) -> list[Aparelho]:
    seriais = [*ios, *android, *telefone]
    if repetidos := sorted({s for s in seriais if seriais.count(s) > 1}):
        raise SystemExit(f"Aparelho repetido: {', '.join(repetidos)}.")
    return [*(Aparelho(f"iPhone {i}", "ios", s) for i, s in enumerate(ios, 1)),
            *(Aparelho(f"emulador {i}", "and", s) for i, s in enumerate(android, 1)),
            *(Aparelho(f"telefone {i}", "and", s, True) for i, s in enumerate(telefone, 1))]


def ocupados(lista: list[Aparelho], processos: str) -> list[str]:
    """Por que a fila não pode começar: outro Maestro num destes aparelhos, ou num que não dá para saber qual é."""
    out = []
    for l in processos.splitlines():
        if "maestro.cli" not in l:
            continue
        partes = l.replace("--device=", "--device ").split()
        dele = partes[partes.index("--device") + 1] if "--device" in partes[:-1] else None
        if dele is None:
            out.append("há outro Maestro neste Mac sem --device: não dá para saber o aparelho dele")
        out += [f"{a.nome} já está com outro Maestro" for a in lista if a.serial == dele]
    return out


def travar(lista: list[Aparelho], pasta: Path) -> list:
    """Reserva cada aparelho neste Mac e o `_local` desta worktree até a fila terminar; para se outra fila já os tem.

    O `ocupados` só vê o Maestro que está rodando: entre uma jornada e outra de outra fila não há nenhum. E duas filas na mesma
    worktree apagariam a pasta e o resultado uma da outra. O sistema solta a trava quando o processo acaba, mesmo com `kill -9`.
    """
    comum = Path(ad.raiz_imagens(), "filas-de-jornadas")
    presas = []
    for nome, arq in [("esta worktree", pasta / "fila.lock"),
                      *((a.nome, comum / f"{hashlib.sha256(a.serial.encode()).hexdigest()[:16]}.lock") for a in lista)]:
        arq.parent.mkdir(parents=True, exist_ok=True)
        f = open(arq, "w")
        try:
            fcntl.flock(f, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except BlockingIOError:
            for x in (f, *presas):
                x.close()
            raise SystemExit(f"A fila não começou: {nome} já está com outra fila de jornadas.") from None
        presas.append(f)
    return presas


def sinalizar(grupo: int, sinal: int) -> bool:
    """Manda o sinal ao grupo de processos; False se ele já acabou (no Mac, o grupo que só tem processo morto responde EPERM)."""
    try:
        os.killpg(grupo, sinal)
        return True
    except (ProcessLookupError, PermissionError):
        return False


def tempos(registro: Path) -> dict[tuple[str, str], float]:
    """(componente, título) → mediana, em segundos, das últimas vezes em que a jornada passou neste Mac."""
    vistos: dict[tuple[str, str], list[float]] = {}
    if registro.is_file():
        for l in registro.read_text(encoding="utf-8").splitlines():
            try:
                x = json.loads(l)
                if x["resultado"] == "passou" and x["tempo_s"] > 0:
                    vistos.setdefault((x["componente"], x["jornada"]), []).append(float(x["tempo_s"]))
            except (ValueError, KeyError, TypeError):   # linha cortada não derruba a rodada
                continue
    return {k: statistics.median(v[-VEZES:]) for k, v in vistos.items()}


def montar(pedidas: list[tuple[str, str, str]], medidos: dict[tuple[str, str], float]) -> list[Jornada]:
    """As jornadas (plataforma, módulo, nome) na ordem da fila: a mais longa primeiro."""
    e2e, out = Path(ad.R, ad.JORNADAS_MOBILE), []
    for plat, mod, nome in pedidas:
        s = next(s for s in ad.config(mod)["suites"] if ad.roda_jornadas(mod, s) == plat)
        titulo = ad.jornadas_da_suite(mod, s)[nome]
        passos = jp.percurso((e2e / "flows" / mod / f"{nome}.yaml").resolve(), plat)[1]
        out.append(Jornada(plat, mod, nome, f"{s['componente']}/{s['nome']}", titulo,
                           medidos.get((s["componente"], titulo), passos * jp.SEGUNDOS_POR_PASSO)))
    return sorted(out, key=lambda j: (-j.segundos, j.plat, j.modulo, j.nome))


def previsao(fila: list[Jornada], lista: list[Aparelho]) -> float:
    """Segundos até a última jornada terminar, com cada aparelho livre pegando a próxima."""
    fim = {a: 0.0 for a in lista}
    for j in fila:
        a = min((a for a in lista if a.plat == j.plat), key=fim.__getitem__)
        fim[a] += j.segundos
    return max(fim.values(), default=0.0)


def escolher(a, plats: set[str]) -> list[tuple[str, str, str]]:
    todas = [(p, m, n) for p in sorted(plats) for m, n in jp.jornadas(Path(ad.R, ad.JORNADAS_MOBILE), p)]
    if a.jornadas:
        out = []
        for x in (x.strip() for x in a.jornadas.split(",") if x.strip()):
            mod, _, nome = x.partition("/")
            # "03/47" ou o nome inteiro; "4" não vale por 47.
            achadas = [t for t in todas if nome and (t[1] == mod or t[1].startswith(f"{mod}-")) and (t[2] == nome or t[2].startswith(f"{nome}-"))]
            if not achadas:
                raise SystemExit(f"Jornada {x} não existe nas plataformas com aparelho ({', '.join(sorted(plats))}).")
            out += [t for t in achadas if t not in out]
        return out
    if a.todas:
        mod = ad.rr.resolver_modulo(a.modulo) if a.modulo else None
        return [t for t in todas if mod in (None, t[1])]
    cmd = [sys.executable, "-I", jp.__file__, "--json", "--base", a.base, *(["--rfs", a.rfs] if a.rfs else [])]
    r = subprocess.run(cmd, cwd=ad.R, capture_output=True, text=True)
    if r.returncode:
        raise SystemExit(r.stderr.strip() or "O jornadas_do_pr.py falhou.")
    lido = json.loads(r.stdout)
    for p in sorted(set(jp.COMPONENTE) - plats):
        if lido[p]["jornadas"]:
            print(f"AVISO: {len(lido[p]['jornadas'])} jornada(s) do PR em {ad.ROTULO_PLAT[p]} ficam de fora: nenhum aparelho dela na fila.")
    return [(p, x["modulo"], x["jornada"]) for p in sorted(plats) for x in lido[p]["jornadas"]]


def comando(j: Jornada, a: Aparelho, destino: Path) -> tuple[list[str], dict[str, str]]:
    cmd = [sys.executable, "-I", ad.__file__, "testes", j.modulo, "--executar", "--componentes", j.suite, "--jornadas", j.nome,
           "--destino", str(destino)]
    if a.telefone:
        cmd = ["sh", os.path.join(ad.R, ad.JORNADAS_MOBILE, "scripts/telefone-android.sh"), a.serial, *cmd]
    return cmd, {"MFP_IOS_DEVICE" if a.plat == "ios" else "MFP_ANDROID_DEVICE": a.serial}


class Fila:
    """Uma linha de execução por aparelho; `trava` protege a fila, os resultados e a junção no `_local/testes`."""

    def __init__(self, fila: list[Jornada], lista: list[Aparelho], pasta: Path, sha: str):
        self.faltam, self.lista, self.pasta, self.sha = list(fila), lista, pasta, sha
        self.resultados: dict[Jornada, tuple[str, str]] = {}   # jornada → (resultado, aparelho)
        self.trava, self.parar, self.vivos = threading.Lock(), False, set()

    def rodar(self) -> None:
        linhas = [threading.Thread(target=self._aparelho, args=(a,)) for a in self.lista]
        for t in linhas:
            t.start()
        try:
            for t in linhas:
                while t.is_alive():
                    t.join(0.5)   # com prazo, para o sinal de parada ser atendido
        except KeyboardInterrupt:
            with self.trava:
                self.parar = True
                grupos = [p.pid for p in self.vivos]
                for g in grupos:   # o grupo inteiro: o Maestro não pode ficar órfão no aparelho
                    sinalizar(g, signal.SIGTERM)
            for t in linhas:
                t.join()
            prazo = time.monotonic() + ESPERA_DO_FIM
            while (grupos := [g for g in grupos if sinalizar(g, 0)]) and time.monotonic() < prazo:
                time.sleep(0.1)
            for g in grupos:   # o Maestro que não atendeu ao SIGTERM
                sinalizar(g, signal.SIGKILL)

    def _aparelho(self, a: Aparelho) -> None:
        while True:
            with self.trava:
                j = next((j for j in self.faltam if j.plat == a.plat), None)
                if self.parar or j is None:
                    return
                self.faltam.remove(j)
                print(f"▶ {a.nome}: {j.rotulo}, cerca de {minutos(j.segundos)}", flush=True)
            try:
                resultado, perdido = self._jornada(j, a)
            except Exception as e:   # um aparelho com erro não derruba os outros nem some com a jornada
                resultado, perdido = f"sem resultado ({e})", True
            with self.trava:
                self.resultados[j] = (resultado, a.nome)
                print(f"{'✓' if resultado == 'passou' else '✗'} {a.nome}: {j.rotulo} {resultado}", flush=True)
                if perdido and not self.parar:
                    print(f"  {a.nome} sai da fila; a saída está em {self._destino(j) / 'saida.txt'}", flush=True)
            if perdido:
                return

    def _destino(self, j: Jornada) -> Path:
        return self.pasta / j.plat / j.modulo / j.nome

    def _jornada(self, j: Jornada, a: Aparelho) -> tuple[str, bool]:
        """(resultado, se o aparelho deixou de servir)."""
        destino = self._destino(j)
        shutil.rmtree(destino, ignore_errors=True)
        destino.mkdir(parents=True)
        cmd, env = comando(j, a, destino)
        with open(destino / "saida.txt", "w", encoding="utf-8") as saida:
            with self.trava:
                if self.parar:
                    return "interrompida", False
                p = subprocess.Popen(cmd, cwd=ad.R, env={**os.environ, **env}, stdout=saida, stderr=subprocess.STDOUT, start_new_session=True)
                self.vivos.add(p)
            codigo = p.wait()
            with self.trava:
                self.vivos.discard(p)
                if self.parar:   # o que ficou pela metade não substitui o resultado anterior
                    return "interrompida", False
        xml = destino / f"{j.suite.replace('/', '__')}.xml"
        casos = {c["nome"]: c["status"] for c in ad.casos_junit(str(xml))}
        perdido = j.titulo not in casos or bool(ad.APARELHO_PERDIDO.search(xml.read_text(encoding="utf-8")))
        with self.trava:
            juntar(j, xml, self.sha)
        if j.titulo not in casos:
            return "sem resultado", True
        if casos[j.titulo] == "passou" and codigo:
            return f"falhou (saída {codigo})", perdido
        return casos[j.titulo], perdido


def juntar(j: Jornada, xml: Path, sha: str) -> None:
    """Põe o resultado de uma jornada no arquivo do módulo que o portão lê, como o `testes --jornadas` faz.

    `sha`: o do começo da fila, que é o do app instalado. Commit novo na worktree com a fila rodando não vira prova dele.
    """
    meta = Path(f"{xml}.meta.json")
    if not meta.is_file():   # nem chegou ao Maestro: o resultado anterior fica
        return
    s = next(s for s in ad.config(j.modulo)["suites"] if f"{s['componente']}/{s['nome']}" == j.suite)
    final = Path(ad.arquivo_da_suite(j.modulo, s))
    final.parent.mkdir(parents=True, exist_ok=True)
    antes, meta_final = None, Path(f"{final}.meta.json")
    if ad.casos_junit(str(final)):
        antes = (final.read_text(encoding="utf-8"), json.loads(meta_final.read_text(encoding="utf-8")) if meta_final.is_file() else {})
    novo = Path(f"{final}.parcial")
    novo.unlink(missing_ok=True)
    if xml.is_file():
        shutil.copyfile(xml, novo)
    # O `saida_de` da rodada de uma jornada só não vale para o conjunto: a junção calcula o dele.
    desta = {k: v for k, v in json.loads(meta.read_text(encoding="utf-8")).items() if k != "saida_de"} | {"sha": sha}
    junto = ad.juntar_rodada_parcial(antes, str(novo), desta, {j.titulo})
    os.replace(novo, final)
    meta_final.write_text(json.dumps(junto, ensure_ascii=False, indent=2), encoding="utf-8")
    ad.importar_capturas_da_suite(j.modulo, s, str(xml)[:-len(".xml")])


def minutos(segundos: float) -> str:
    return f"{max(1, round(segundos / 60))} min"


def resumo(fila: list[Jornada], resultados: dict[Jornada, tuple[str, str]], sha: str, quando: str) -> tuple[str, bool]:
    passaram = sum(r == "passou" for r, _ in resultados.values())
    linhas = [f"# Fila de jornadas: {passaram} de {len(fila)} passaram", "", f"`{sha}`, {quando}.", "",
              "| Jornada | Resultado | Aparelho |", "|---|---|---|"]
    for j in fila:
        r, a = resultados.get(j, ("sem rodar", "nenhum"))
        linhas.append(f"| `{j.rotulo}` | {r} | {a} |")
    return "\n".join(linhas) + "\n", passaram == len(fila)


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--ios", action="append", default=[], metavar="UDID", help="simulador do iPhone; repita para cada um")
    ap.add_argument("--android", action="append", default=[], metavar="SERIAL", help="emulador Android")
    ap.add_argument("--telefone", action="append", default=[], metavar="SERIAL", help="telefone Android de verdade")
    ap.add_argument("--base", default="origin/main")
    ap.add_argument("--rfs")
    ap.add_argument("--jornadas")
    ap.add_argument("--todas", action="store_true")
    ap.add_argument("--modulo")
    ap.add_argument("--mostrar", action="store_true")
    a = ap.parse_args()
    if a.jornadas and a.todas:
        ap.error("--jornadas e --todas não andam juntos")
    if a.modulo and not a.todas:
        ap.error("--modulo pede --todas")
    lista = aparelhos(a.ios, a.android, a.telefone)
    if not lista:
        ap.error("diga ao menos um aparelho: --ios, --android ou --telefone")
    ad.R = ad.raiz()
    ad.carregar_modulos()
    fila = montar(escolher(a, {x.plat for x in lista}), tempos(Path(ad.raiz_imagens(), ad.TENTATIVAS)))
    if not fila:
        print("Nenhuma jornada a rodar.")
        return 0
    print(f"{len(fila)} jornada(s), {minutos(sum(j.segundos for j in fila))} ao todo; em {len(lista)} aparelho(s), cerca de {minutos(previsao(fila, lista))}.")
    if a.mostrar:
        for j in fila:
            print(f"  {minutos(j.segundos):>7}  {j.rotulo}")
        return 0
    pasta, sha = Path(ad.R, ad.PASTA, ad.LOCAL, "fila"), ad.sha_atual()
    travas = travar(lista, pasta)   # noqa: F841 — presas até o processo acabar
    # O `ww` é do Mac: sem ele, o `ps` corta a linha na largura da janela, antes do `maestro.cli` que vem depois do classpath.
    if motivos := ocupados(lista, subprocess.run(["ps", "-Awwo", "command"], capture_output=True, text=True).stdout):
        sys.exit("A fila não começou: " + "; ".join(sorted(set(motivos))) + ".")
    if shutil.which("caffeinate"):   # o Mac não dorme com a fila rodando; com a tampa fechada, dorme mesmo assim
        subprocess.Popen(["caffeinate", "-ims", "-w", str(os.getpid())])
    signal.signal(signal.SIGTERM, signal.default_int_handler)   # `kill` para a fila como o Ctrl-C
    if signal.getsignal(signal.SIGHUP) != signal.SIG_IGN:   # janela fechada; com `nohup`, segue
        signal.signal(signal.SIGHUP, signal.default_int_handler)
    f = Fila(fila, lista, pasta, sha)
    f.rodar()
    texto, passou = resumo(fila, f.resultados, sha, ad.agora())
    pasta.mkdir(parents=True, exist_ok=True)
    (pasta / "resumo.md").write_text(texto, encoding="utf-8")
    print(f"\n{texto}\nResumo em {pasta / 'resumo.md'}")
    return 0 if passou else 1


if __name__ == "__main__":
    sys.exit(main())
