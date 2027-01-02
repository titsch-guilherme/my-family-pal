#!/usr/bin/env python3
"""Auditoria de desenvolvimento: um relatório holístico por módulo com a prova de que cada RF está implementado.

A auditoria de requisitos (`10-revisoes-de-requisitos`) mostra se o RF está pronto para
desenvolvimento. Esta mostra se o desenvolvimento dele está **completo**, juntando num único
HTML, por RF e por história de usuário:

- a prontidão do requisito (mesma auditoria de `revisao_requisitos.py`);
- o status das specs por componente (`11-especificacoes`);
- o registro de validação (`06-qualidade/validacoes`): critérios, testes, execuções, base e
  a marca "a revalidar" (`validacao.py`);
- os **resultados dos testes executados** (JUnit XML de Vitest, Gradle e `swift test`), ligados
  ao RF pelo ID que cada teste cita no nome;
- a **coleção de capturas e vídeos** por RF, tela e plataforma (web, Android, iOS).

O que fica no repositório: o roteiro de captura, o manifesto das capturas (`capturas.json`),
o relatório (`AAAA-MM-DD-auditoria-dev.html` e `.json`) e o histórico no README do módulo.
Nada disso entra no git (ADR-0036 §7 e ADR-0043): as imagens e os vídeos ficam na pasta de imagens da
máquina, fora do repositório (`../my-family-pal-screenshots/<worktree>/<modulo>/{midia,design}/`, ao lado do
clone principal; DEC-602), com um link em `<modulo>/_local/`; o XML de testes fica em `<modulo>/_local/`.
Os dois seguem no PR pela publicação do relatório (`--publicar`).

Uso (a partir da raiz do repositório; só biblioteca padrão, Python 3.9+):

    python3 -I 06-qualidade/auditorias-de-desenvolvimento/_ferramentas/auditoria_dev.py testes <modulo> [--executar] [--componentes web-app,...]
    python3 -I 06-qualidade/auditorias-de-desenvolvimento/_ferramentas/auditoria_dev.py capturas <modulo>
    python3 -I 06-qualidade/auditorias-de-desenvolvimento/_ferramentas/auditoria_dev.py registrar-captura <modulo> --arquivo <caminho> \\
        --plataforma and|ios|web --tela <Tela> [--estado <estado>] --rfs RF-..,RF-.. [--criterios C01,..] [--tamanho compact] [--descricao "..."]
    python3 -I 06-qualidade/auditorias-de-desenvolvimento/_ferramentas/auditoria_dev.py auditar <modulo> [--publicar <pasta>]
    python3 -I 06-qualidade/auditorias-de-desenvolvimento/_ferramentas/auditoria_dev.py pre-voo <modulo>
    python3 -I 06-qualidade/auditorias-de-desenvolvimento/_ferramentas/auditoria_dev.py consistencia <modulo> [--base <ref>]
    python3 -I 06-qualidade/auditorias-de-desenvolvimento/_ferramentas/auditoria_dev.py pronto <modulo> [--carimbar]
    python3 -I 06-qualidade/auditorias-de-desenvolvimento/_ferramentas/auditoria_dev.py pacote <modulo> [--registrar <item> --classe mecanica|decisao --ref DIV-NNN|DEC-NNN]
    python3 -I 06-qualidade/auditorias-de-desenvolvimento/_ferramentas/auditoria_dev.py ligar <modulo> [--aplicar --evidencia "PR ...#NN"]
    python3 -I 06-qualidade/auditorias-de-desenvolvimento/_ferramentas/auditoria_dev.py specs <modulo> [--aplicar]
    python3 -I 06-qualidade/auditorias-de-desenvolvimento/_ferramentas/auditoria_dev.py gate [--base origin/main] [--capacidades 03/execucao-de-treino|compartilhado] [--rfs RF-..]
    python3 -I 06-qualidade/auditorias-de-desenvolvimento/_ferramentas/auditoria_dev.py gate <modulo>[/<capacidade>] --fechamento

`pre-voo` roda **antes do código** e só lê: lista num lote único o que o responsável precisa decidir (tela sem item no
roteiro, texto do cenário fora do catálogo ou do protótipo, tela que o RF cita e não cita o RF, dependência de outro
módulo). `ligar` propõe (e, com `--aplicar`, escreve) as linhas cenário × componente que faltam no registro de validação,
a partir dos testes executados que citam o RF e o cenário. `specs` propõe o status `implementada` das specs que já têm
todos os critérios provados. `gate`, sem módulo, é o portão de código: roda uma vez por PR e cobra os RFs que o código
do PR toca, nos componentes que ele muda. `gate <modulo>/<capacidade> --fechamento` é o portão de qualidade: a
capacidade inteira, com todos os RFs completos ou adiados com decisão registrada; com só o módulo, confere todas as
capacidades dele (ADR-0081).

`consistencia` compara o que cada protótipo do módulo desenha em cada estado e tamanho (`estrutura-prototipo.cjs`) com
a base (o merge-base com `origin/main`, ou `--base`): uma mudança parcial de layout que ficou para trás noutro tamanho
do mesmo estado, noutro estado ou noutra tela da mesma capacidade, um texto de cenário que saiu de todos os protótipos,
o protótipo irmão do roteiro (`design_por_tamanho`) que não mostra o que a tela mostra, e a navegação e o ActionDock
fora do que `adaptatividade.md` pede para o tamanho. Grava `consistencia-prototipo.json` (versionado), com a tabela de
navegação, painéis, grade e dock por tamanho de cada tela. Achado que é intenção do responsável:
`consistencia.aceitos` na config.json, `[{"tela", "checagem", "contem", "motivo", "decisao": "DEC-NNN"}]`.

`pronto` é o critério para começar o código de um módulo (DEC-053; AGENTS.md, seção 7, regra 20): passa só com os
RFs prontos, a auditoria do protótipo (`auditar-prototipo.cjs`) sem bloqueio e feita sobre os protótipos atuais, a
consistência dos protótipos (`consistencia`) sem bloqueio, todo texto visível no catálogo, a matriz cenário → estado → item do roteiro completa, os dados de exemplo do módulo válidos
contra o contrato, as specs geradas, a tabela do que é nativo e nenhuma divergência aberta. Com `--carimbar`, grava
`pacote.json`: o carimbo dos inputs com que o código começa. `pacote` compara os inputs com o carimbo; o que mudou
precisa de classe (`mecanica` ou `decisao`) e referência, e o `gate` bloqueia mudança sem classe.

Na `config.json` do módulo, além de `suites`, `aderencia_minima` e `excecoes_aderencia`:
- `excecoes_aderencia[].regra`: classe da exceção (ex.: "barras do sistema", "componente nativo: DatePicker"). Com
  `regra`, a exceção não fica presa ao hash do protótipo: continua valendo depois de uma reaprovação enquanto a nota
  não cair e nenhuma divergência localizada aparecer fora das regiões aceitas.
- `nativos`: `[{"componente", "plataformas": [...], "comparacao": "mascara"|"so_evidencia"|"igual", "motivo"}]`: o que
  cada plataforma desenha com o controle do sistema, decidido antes do código. Lista vazia é resposta válida.
- `cenarios_sem_estado`: `[{"rf", "criterios": ["C03"], "motivo"}]`: cenários que não têm o que mostrar numa tela.
- `estados_sem_captura`: `[{"tela", "estados": [...], "motivo"}]`: estados do protótipo que o roteiro não captura.
- `catalogo_destinos`: módulos de código cujos textos pertencem ao módulo (ex.: `["foods", "recipes", "menu"]`).
- `contrato`: pasta de `codigo/contratos` (ex.: `nutrition`); `auditoria_prototipo.aceitos`: ver `auditar-prototipo.cjs`.
- `telas_por_plataforma`: `[{"tela", "plataformas": ["web"|"and"|"ios"], "decisao": "DEC-NNN", "motivo"}]`: a tela só
  existe nessas plataformas; a auditoria não cobra captura nas outras (ex.: página da landing aberta no celular).
  Lista vazia: outra tela a substituiu em todas.
- `adiamentos`: `[{"rf", "telas": [...], "verificacoes": ["visual", "design", ...], "decisao": "DEC-NNN", "gatilho",
  "motivo"}]`: essas verificações do RF ficam `adiadas` até o gatilho; o RF aparece como "adiado (DEC-NNN)", que não
  conta como completo nem como parcial. Em `casos`, `criterios`, `base`, `design` e `visual`, `"componentes":
  ["app-ios"]` (opcional) limita o adiamento a esses componentes (em `design` e `visual`, às plataformas deles e às
  `telas`), e em `casos` e `criterios` `"casos": ["C05"]` o limita a esses casos; em `casos`, `"camadas": ["e2e"]` o
  limita a essas camadas (`unitário`, `mockado`, `screenshot`, `e2e`); o resto continua cobrado. Só o
  adiamento limitado deixa de bloquear o `gate` naquilo que cobre (vira aviso); `componentes` numa verificação do RF
  inteiro (`requisito`, `specs`, `registro`, `status_teste`, `execucao`) é erro de config.
- `sem_estado_visual`: `[{"rf", "decisao": "DEC-NNN", "motivo"}]`: o protótipo aprovado diz que o RF não tem estado
  visual próprio (só comportamento, provado nos testes); a auditoria não cobra captura nem aderência dele.
As duas só valem com a `DEC-NNN` no registro de decisões de implementação; sem ela, a entrada é ignorada e o gate bloqueia.

`testes --executar` roda as suítes da `config.json` do módulo que existem nesta máquina e grava o
JUnit em `_local/testes/<componente>__<suite>.xml`; XML de outra máquina (ex.: Android e iOS no Mac)
entra copiando para a mesma pasta com o mesmo nome. `capturas` confere o manifesto contra o roteiro
e os arquivos. `auditar` gera o relatório; com `--publicar`, copia o HTML (como `index.html`) e as
mídias para uma pasta pronta para publicar ou anexar ao PR.
"""
from __future__ import annotations

import argparse
import contextlib
import copy
import datetime as dt
import fcntl
import functools
import glob
import hashlib
import html
import importlib.util
import json
import os
import re
import shlex
import shutil
import subprocess
import sys
import xml.etree.ElementTree as ET
from collections import Counter
from pathlib import Path

PASTA = "06-qualidade/auditorias-de-desenvolvimento"
ESPECIFICACAO_PY = "11-especificacoes/_ferramentas/especificacao.py"
LOCAL = "_local"                     # ignorado pelo git: XML de testes e os links para a pasta de imagens
PASTA_IMAGENS = "my-family-pal-screenshots"   # ao lado do clone principal, fora do repositório (DEC-602)
TIPOS_IMAGENS = ("midia", "design")  # capturas e vídeos; protótipos e mapas de diferença da aderência
PLATAFORMAS_UI = {"web-app": "web", "landing-page": "web", "web-admin-app": "web", "app-android": "and", "app-ios": "ios"}
ROTULO_PLAT = {"web": "Web", "and": "Android", "ios": "iOS"}
ROTULO_COMP = {"servico-identidade-familia": "Serviço", "web-app": "Web", "app-android": "Android", "app-ios": "iOS",
               "landing-page": "Landing", "web-admin-app": "Backoffice", "api-agente": "Assistente", "mcp-membros": "MCP", "mcp-backoffice": "MCP"}
OK, AVISO, FALHA, NA = "ok", "aviso", "falha", "na"
ADIADO = "adiado"                    # verificação adiada por decisão do responsável (`adiamentos` na config.json)
DECISOES_DIR = "08-governanca/atas-e-decisoes/decisoes"
DECISOES_ARQUIVADAS_MD = "08-governanca/atas-e-decisoes/arquivo/decisoes-arquivadas.md"
CATALOGO_JSON = "01-requisitos-funcionais/_artefatos/catalogo-de-textos/catalogo-de-textos.json"
DADOS_EXEMPLO_JSON = "01-requisitos-funcionais/_artefatos/dados-de-exemplo/dados-de-exemplo.json"
TELAS_DIR = "05-design/telas"
RF_ID = re.compile(r"RF-[A-Z]+-[A-Z]+-\d{3}")

_spec = importlib.util.spec_from_file_location(
    "codigo_do_pr", os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../validacoes/_ferramentas/codigo_do_pr.py"))
codigo_do_pr = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(codigo_do_pr)
JORNADAS_MOBILE, JORNADAS_WEB = "codigo/e2e-mobile", "codigo/e2e-web"
JORNADAS_CANAIS = "codigo/e2e-channels"   # MCP e assistente, sem app (ADR-0085)
JORNADAS = codigo_do_pr.JORNADAS
COBERTURA_E2E_PY = f"{PASTA}/_ferramentas/cobertura_e2e.py"

R = ""
esp = val = rr = None


# ------------------------------------------------------------------ utilidades

def raiz() -> str:
    out = subprocess.run(["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True, check=True)
    return out.stdout.strip()


def carregar_modulos() -> None:
    global esp, val, rr
    spec = importlib.util.spec_from_file_location("especificacao", os.path.join(R, ESPECIFICACAO_PY))
    esp = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(esp)
    esp.R = R
    esp.carregar_modulos()
    val, rr = esp.val, esp.rr


@functools.lru_cache(maxsize=None)
def _ferramenta(nome: str, caminho: str):
    """Outra ferramenta desta pasta, carregada como módulo."""
    spec = importlib.util.spec_from_file_location(nome, os.path.join(raiz(), caminho))
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


def agora() -> str:
    return dt.datetime.now().replace(microsecond=0).isoformat()


def hoje() -> str:
    return dt.date.today().isoformat()


def sha_atual() -> str:
    out = subprocess.run(["git", "rev-parse", "--short", "HEAD"], capture_output=True, text=True, cwd=R)
    return out.stdout.strip()


def ler_json(p: str, padrao):
    caminho = os.path.join(R, p)
    if not os.path.exists(caminho):
        return padrao
    with open(caminho, encoding="utf-8") as f:
        return json.load(f)


def gravar_json(p: str, dados) -> None:
    rr.escrever(p, json.dumps(dados, ensure_ascii=False, indent=2) + "\n")


def esc(x) -> str:
    return html.escape(str(x if x is not None else ""), quote=True)


def pasta_mod(mod: str) -> str:
    return f"{PASTA}/{mod}"


def config(mod: str) -> dict:
    cfg = ler_json(f"{pasta_mod(mod)}/config.json", {})
    cfg.setdefault("suites", [])
    cfg["suites"] = [s for s in cfg["suites"] if not sem_fluxos(s)]
    cfg["suites"] += suites_de_jornada(mod, cfg["suites"])
    return cfg


def sem_fluxos(s: dict) -> bool:
    """Suíte do Maestro declarada para uma pasta de fluxos que não existe (ex.: `flows/alimentacao`): não há o que rodar."""
    m = re.search(r"\btest flows/([\w-]+)", s.get("comando", "")) if s.get("pasta") == JORNADAS_MOBILE else None
    return bool(m) and not os.path.isdir(os.path.join(R, JORNADAS_MOBILE, "flows", m[1]))


def suites_de_jornada(mod: str, declaradas: list[dict]) -> list[dict]:
    """Suítes `e2e` do módulo contra dev, pelas jornadas que existem na pasta dele (DEC-663).

    Quem escreve a primeira jornada de um módulo não precisa mexer na `config.json`. No Android e no iOS, a suíte que a
    `config.json` já declara com o `rodar.sh` do módulo continua valendo. `fontes`: o que, mudando, envelhece o resultado.
    """
    out = []
    if glob.glob(os.path.join(R, JORNADAS_WEB, "journeys", mod, "*.spec.mjs")):
        out.append({"componente": "web-app", "nome": "e2e", "pasta": JORNADAS_WEB, "requer": ["$MFP_E2E_TEST_KEY"],
                    "fontes": [f"{JORNADAS_WEB}/{x}" for x in (f"journeys/{mod}", "support", "playwright.config.mjs")],
                    "comando": 'MFP_E2E_OUTPUT_DIR="{saida_dir}" MFP_E2E_JUNIT="{saida}" node_modules/.bin/playwright test --trace off '
                               f"journeys/{mod}/"})
    if glob.glob(os.path.join(R, JORNADAS_CANAIS, "journeys", mod, "*.spec.mjs")):
        out.append({"componente": "mcp-membros", "nome": "e2e", "pasta": JORNADAS_CANAIS, "requer": ["$MFP_E2E_TEST_KEY"],
                    "fontes": [f"{JORNADAS_CANAIS}/{x}" for x in (f"journeys/{mod}", "support", "playwright.config.mjs")],
                    "comando": 'MFP_E2E_OUTPUT_DIR="{saida_dir}" MFP_E2E_JUNIT="{saida}" node_modules/.bin/playwright test --trace off '
                               f"journeys/{mod}/"})
    fluxos = [rr.ler(os.path.relpath(p, R)).split("\n---", 1)[0] for p in glob.glob(os.path.join(R, JORNADAS_MOBILE, "flows", mod, "*.yaml"))]
    for comp, ab in (("app-android", "and"), ("app-ios", "ios")):
        if any(f"rodar.sh {ab} {mod}" in s["comando"] for s in declaradas) or not any(re.search(rf"^\s*-\s*{ab}\s*$", f, re.M) for f in fluxos):
            continue
        out.append({"componente": comp, "nome": "e2e", "pasta": JORNADAS_MOBILE, "requer": ["maestro"],
                    "fontes": [f"{JORNADAS_MOBILE}/{x}" for x in (f"flows/{mod}", "subflows", "scripts")],
                    "comando": f'sh scripts/rodar.sh {ab} {mod} "{{saida_dir}}"; s=$?; cp -f "{{saida_dir}}/junit.xml" "{{saida}}" 2>/dev/null; exit $s'})
    return out


# ------------------------------------------------------------------ testes (JUnit)

def trava_da_fila() -> str:
    """O arquivo que a `fila_de_jornadas.py` prende enquanto roda nesta worktree."""
    return os.path.join(R, PASTA, LOCAL, "fila", "fila.lock")


@contextlib.contextmanager
def fora_da_fila():
    """Recusa a rodada de jornadas com a fila rodando nesta worktree, e segura a fila até ela acabar (DEC-2381).

    As duas gravam o resultado no mesmo arquivo do módulo, e a última a terminar apagaria o que a outra juntou. A trava é
    dividida: duas rodadas à mão, em módulos ou plataformas diferentes, continuam podendo rodar juntas.
    """
    os.makedirs(os.path.dirname(trava_da_fila()), exist_ok=True)
    with open(trava_da_fila(), "a", encoding="utf-8") as f:
        try:
            fcntl.flock(f, fcntl.LOCK_SH | fcntl.LOCK_NB)
        except BlockingIOError:
            sys.exit("Há uma fila de jornadas rodando nesta worktree: espere o fim dela ou rode em outra worktree.")
        yield


def importar_capturas_da_suite(mod: str, s: dict, pasta_saida: str) -> None:
    """Registra no manifesto as capturas que a suíte deixou, se ela declara `capturas` (testes nativos e Maestro, ADR-0044)."""
    if not (cap := s.get("capturas")):
        return
    pasta_caps = cap["pasta"].replace("{saida_dir}", pasta_saida)
    if not os.path.isabs(pasta_caps):
        pasta_caps = os.path.join(R, s["pasta"], pasta_caps)
    n, ign = importar_capturas(mod, pasta_caps, cap["plataforma"], cap.get("origem", s["nome"]), cap.get("dados", "app com adaptadores simulados"))
    print(f"  capturas importadas: {n}" + (f" (ignoradas, fora da convenção: {', '.join(ign[:5])})" if ign else ""))


def cmd_testes(a) -> None:
    """Termina com 1 se alguma suíte desta execução falhou, pelo critério do portão: teste falhando ou comando com erro.

    Só no fim, com todos os resultados gravados. Suíte pulada por falta de ferramenta só é falha com `--jornadas`; o portão a cobra.
    """
    mod = rr.resolver_modulo(a.modulo)
    so = set(a.componentes.split(",")) if a.componentes else None
    jornadas = a.executar and not getattr(a, "destino", None) and any(
        roda_jornadas(mod, s) and (not so or so & {s["componente"], f"{s['componente']}/{s['nome']}"}) for s in config(mod)["suites"])
    with fora_da_fila() if jornadas else contextlib.nullcontext():
        falharam = rodar_testes(a)
    if falharam:
        sys.exit(f"\nFalhou: {', '.join(falharam)}")


def rodar_testes(a) -> list[str]:
    """Roda as suítes pedidas, guarda e mostra os resultados; devolve as que falharam nesta execução."""
    mod = rr.resolver_modulo(a.modulo)
    cfg = config(mod)
    destino = getattr(a, "destino", None) or os.path.join(R, pasta_mod(mod), LOCAL, "testes")
    os.makedirs(destino, exist_ok=True)
    falharam = []
    todas_pedidas = pedidas = [j.strip() for j in (a.jornadas or "").split(",") if j.strip()]
    if pedidas and not a.executar:
        sys.exit("`--jornadas` pede `--executar`.")
    if a.executar:
        so = set(a.componentes.split(",")) if a.componentes else None
        rodou, retomar, a_parte = False, [], []
        for s in cfg["suites"]:
            pedidas = todas_pedidas
            if so and s["componente"] not in so and f"{s['componente']}/{s['nome']}" not in so:   # componente ou componente/suíte
                continue
            titulos = jornadas_da_suite(mod, s)
            if pedidas:   # só as suítes do Maestro que têm todas as jornadas pedidas
                if not set(pedidas) <= set(titulos):
                    continue
                rodou = True
            req = s.get("requer") or []
            req = [req] if isinstance(req, str) else req
            if req and not any(disponivel(x, os.path.join(R, s["pasta"])) for x in req):
                print(f"– {s['componente']}/{s['nome']}: pulado (falta {' ou '.join(req)} nesta máquina)")
                if pedidas:   # pediu estas jornadas e nenhuma rodou: não pode parecer que passaram
                    falharam.append(f"{s['componente']}/{s['nome']}")
                continue
            # A jornada que pede o aparelho preparado roda sozinha, por dentro do preparo, depois das outras: nelas ele atrapalharia.
            preparos = preparos_das_jornadas(mod, pedidas or titulos)
            so_estas = pedidas
            if preparos and len(pedidas) != 1:
                a_parte += [(f"{s['componente']}/{s['nome']}", j) for j in preparos]
                titulos = {j: t for j, t in titulos.items() if j not in preparos}
                so_estas = [j for j in pedidas or titulos if j not in preparos]
                pedidas = pedidas and so_estas
                if not so_estas:
                    continue
            arq = os.path.join(destino, f"{s['componente']}__{s['nome']}.xml")
            antes = None
            if pedidas and casos_junit(arq):
                with open(arq, encoding="utf-8") as f:
                    antes = (f.read(), ler_json(os.path.relpath(arq + ".meta.json", R), {}))
            # A rodada parcial escreve à parte e só troca o resultado no fim: interrompida, o anterior fica como estava.
            saida = arq + ".parcial" if pedidas else arq
            if os.path.exists(saida):   # suíte que para antes de escrever o XML (pré-voo do rodar.sh) não herda o resultado anterior
                os.remove(saida)
            if s.get("resultados"):   # resultados antigos não entram na execução nova
                for velho in glob.glob(os.path.join(R, s["pasta"], s["resultados"]), recursive=True):
                    os.remove(velho)
            pasta_saida = arq[:-4]   # pasta da suíte em _local/testes (capturas, saída de depuração)
            if os.path.isdir(pasta_saida):
                shutil.rmtree(pasta_saida)
            os.makedirs(pasta_saida, exist_ok=True)
            cmd = s["comando"].replace("{saida_dir}", pasta_saida).replace("{saida}", saida)
            if preparado := len(pedidas) == 1 and pedidas[0] in preparos:
                # Com um aparelho só ligado, é ele. O `exit` mantém o shell: um Ctrl+C aqui mata o shell, e não o preparo, que ainda devolve os ajustes.
                cmd = ('PATH="$PATH:${ANDROID_HOME:-$HOME/Library/Android/sdk}/platform-tools"; export PATH; '
                       f'node {preparos[pedidas[0]]} "${{MFP_ANDROID_DEVICE:-$(adb get-serialno)}}" -- sh -c {shlex.quote(cmd)}; exit $?')
            publicado = sha_em_dev() if na_pasta(s["pasta"], JORNADAS_WEB) or na_pasta(s["pasta"], JORNADAS_CANAIS) else None   # antes da rodada: o que ela abre
            print(f"▶ {s['componente']}/{s['nome']}: {cmd}")
            simulador = os.environ.get("MFP_IOS_DEVICE", "") if s["componente"] == "app-ios" and na_pasta(s["pasta"], JORNADAS_MOBILE) else ""
            if simulador and ajustar_teclado(simulador):
                print("  AVISO: teclado do simulador não ajustado")
            r = subprocess.run(cmd, shell=True, cwd=os.path.join(R, s["pasta"]), capture_output=True, text=True,
                               env={**os.environ, "MFP_JORNADAS": ",".join(so_estas)})
            if preparado:   # o que o preparo diz do aparelho: sem isto, um ajuste não devolvido passaria calado
                print("".join(f"  {l}\n" for l in (r.stdout + r.stderr).splitlines() if l.startswith("Ajustes")), end="")
            if s.get("resultados"):   # Gradle: vários XML; junta num só
                juntar_junit(glob.glob(os.path.join(R, s["pasta"], s["resultados"]), recursive=True), arq)
            meta = {"sha": sha_atual(), "data": agora(), "comando": cmd, "codigo_saida": r.returncode,
                    "maquina": os.uname().sysname, **({"sha_publicado": publicado} if publicado else {})}
            faltam = []
            if titulos and na_pasta(s["pasta"], JORNADAS_MOBILE):   # antes da junção: só o que rodou agora
                for x in marcar_avisos(saida, pasta_saida):
                    print(f"  AVISO: {x}")
                try:
                    n = registrar_tentativas(saida, meta, s["componente"], {titulos[j] for j in pedidas or titulos})
                    print(f"  tentativas registradas: {n} em {os.path.join(raiz_imagens(), TENTATIVAS)}")
                    if (onde := guardar_falha(saida, pasta_saida, meta, s["componente"])):
                        print(f"  falha guardada em {onde}")
                except (OSError, ValueError) as e:   # o registro é só histórico: sem ele, o resultado da rodada ainda é guardado
                    print(f"  AVISO: tentativas não registradas ({e})")
                if s["componente"] == "app-ios" and (faltam := jornadas_a_retomar(saida, r.stdout + r.stderr, {j: titulos[j] for j in pedidas or titulos})):
                    terminadas = {c["nome"] for c in casos_junit(saida) if c["status"] != "falhou"}
                    # Se sobra jornada que não passou nem volta a rodar, a suíte falhou, seja qual for a retomada.
                    retomar.append((f"{s['componente']}/{s['nome']}", faltam, all(j in faltam or titulos[j] in terminadas for j in pedidas or titulos)))
            if (r.returncode or resumo_junit([saida])["falhou"]) and not faltam:   # antes da junção: a falha de uma jornada não pedida não conta
                falharam.append(f"{s['componente']}/{s['nome']}")
            if pedidas:
                meta = juntar_rodada_parcial(antes, saida, meta, {titulos[j] for j in pedidas})
                os.replace(saida, arq)
            with open(arq + ".meta.json", "w", encoding="utf-8") as f:
                json.dump(meta, f, ensure_ascii=False, indent=2)
            tot = resumo_junit([arq])
            print(f"  {tot['passou']} passou / {tot['falhou']} falhou / {tot['pulou']} pulou (saída {r.returncode})")
            if r.returncode and not tot["falhou"]:   # o motivo está na saída do comando, não nos testes
                print("  " + (r.stderr or r.stdout)[-800:].replace("\n", "\n  "))
            if not getattr(a, "destino", None):   # na fila, quem importa é ela, uma jornada por vez: o manifesto é um arquivo só
                importar_capturas_da_suite(mod, s, pasta_saida)
        for suite, faltam, resto_passou in retomar:   # depois de guardar o que rodou: a retomada é uma rodada parcial, junta ao resultado
            recuperou = False
            if getattr(a, "retomada", False):
                print(f"  AVISO: o Maestro perdeu o simulador de novo; faltam: {', '.join(faltam)}")
            elif reiniciar_simulador(os.environ.get("MFP_IOS_DEVICE", "")):
                print(f"↻ {suite}: o Maestro perdeu o simulador; reiniciado, roda uma vez o que faltou: {', '.join(faltam)}")
                recuperou = not rodar_testes(argparse.Namespace(**{**vars(a), "componentes": suite, "jornadas": ",".join(faltam), "retomada": True}))
            else:
                print(f"  AVISO: o Maestro perdeu o simulador, que não foi reiniciado (MFP_IOS_DEVICE com o UDID?); faltam: {', '.join(faltam)}")
            if not (recuperou and resto_passou):
                falharam.append(suite)
        for suite, jornada in a_parte:
            falharam += [f for f in rodar_testes(argparse.Namespace(**{**vars(a), "componentes": suite, "jornadas": jornada})) if f not in falharam]
        if todas_pedidas and not rodou:
            sys.exit(f"Nenhuma suíte de jornadas de {mod}, nos componentes pedidos, tem todas estas: {', '.join(todas_pedidas)}. "
                     "Jornada que só roda numa plataforma pede `--componentes`.")
    xs = sorted(glob.glob(os.path.join(destino, "*.xml")))
    print(f"\nResultados em {os.path.relpath(destino, R)}: {len(xs)} arquivo(s)")
    for x in xs:
        t = resumo_junit([x])
        print(f"  {os.path.basename(x)}: {t['passou']} passou / {t['falhou']} falhou / {t['pulou']} pulou")
    return falharam


APARELHO_PERDIDO = re.compile(r"DeviceUnreachable|Device (?:became )?unreachable", re.I)   # o Maestro, e não a jornada


def jornadas_a_retomar(xml: str, saida: str, titulos: dict[str, str]) -> list[str]:
    """As jornadas que o Maestro não terminou porque perdeu o simulador: a que caiu e as que nem começaram (DEC-2384).

    `saida`: o que o comando escreveu; `titulos`: {jornada: título} das que a rodada pediu. Sem perda do aparelho, nada:
    jornada que falhou por outro motivo nunca é repetida sozinha. As que vêm depois da queda param em segundos com
    "Unknown error" (03/57 e 03/61, 2026-12-27): só nesse lugar, isso também é a perda. Jornada que passou depois da queda
    mostra que o simulador voltou, e o "Unknown error" seguinte já é dela. Quando o Maestro sai sem escrever o JUnit, a que o
    texto dele dá como `[Failed]` por outro motivo também não é repetida: fica sem resultado, e o portão cobra.
    """
    try:
        casos = {tc.get("name", ""): tc for tc in ET.parse(xml).getroot().iter("testcase")}
    except (ET.ParseError, FileNotFoundError):
        casos = {}

    caidas, sem_aparelho = set(), False
    for n, tc in sorted(casos.items(), key=lambda c: c[1].get("timestamp") or ""):
        motivo = " ".join(f"{f.get('message') or ''} {f.text or ''}" for f in (*tc.findall("failure"), *tc.findall("error")))
        if APARELHO_PERDIDO.search(motivo) or (sem_aparelho and "Unknown error" in motivo):
            caidas.add(n)
            sem_aparelho = True
        elif not motivo:
            sem_aparelho = False
    if not caidas and (casos or not APARELHO_PERDIDO.search(saida)):
        return []
    falhas = [l for l in saida.splitlines() if "[Failed]" in l and not APARELHO_PERDIDO.search(l) and "Unknown error" not in l]
    return [j for j, t in titulos.items() if t in caidas or (t not in casos and not any(t in l for l in falhas))]


DOMINIOS_DO_TECLADO = ("com.apple.keyboard.preferences", "com.apple.Preferences")


def ajustar_teclado(udid: str) -> list[str]:
    """Desliga, com o simulador ligado, a preferência que esconde o teclado de software; devolve os domínios em que falhou.

    Uma vez, antes da rodada e depois de reiniciar o simulador. O sistema a liga de novo no meio das jornadas, e isso não muda
    nada: com ela em 0 ou em 1, o teclado some quando o Maestro digita e volta de 1,2 a 2,0 s depois (2026-12-28). O que
    protege a jornada é o roteiro esperar (`subflows/esperar-teclado.yaml`).
    """
    falhou = []
    for dominio in DOMINIOS_DO_TECLADO:
        try:
            r = subprocess.run(["xcrun", "simctl", "spawn", udid, "defaults", "write", dominio, "AutomaticMinimizationEnabled", "-bool", "false"],
                               capture_output=True, text=True, timeout=30)
            if r.returncode != 0:
                falhou.append(dominio)
        except (OSError, subprocess.TimeoutExpired):
            falhou.append(dominio)
    return falhou


def reiniciar_simulador(udid: str) -> bool:
    """Desliga e liga o simulador `udid`, e só ele; False se não há UDID ou se ele não voltou em 3 minutos.

    O reinício volta a preferência que esconde o teclado de software (medido em 2026-12-28): ela é desligada de novo aqui.
    """
    if not udid:
        return False
    try:
        subprocess.run(["xcrun", "simctl", "shutdown", udid], capture_output=True, timeout=60)   # já desligado sai com erro, e serve
        if subprocess.run(["xcrun", "simctl", "bootstatus", udid, "-b"], capture_output=True, timeout=180).returncode != 0:
            return False
        for dominio in ajustar_teclado(udid):
            print(f"  AVISO: teclado do simulador não ajustado em {dominio}")
        return True
    except (OSError, subprocess.TimeoutExpired):
        return False


def disponivel(req: str, pasta: str) -> bool:
    """`$VAR`: variável de ambiente definida; senão, comando no PATH ou arquivo na pasta da suíte."""
    if req.startswith("$"):
        return bool(os.environ.get(req[1:]))
    return bool(shutil.which(req)) or os.path.exists(os.path.join(pasta, req))


def juntar_junit(arquivos: list[str], saida: str) -> None:
    raiz_xml = ET.Element("testsuites")
    for a in sorted(arquivos):
        try:
            r = ET.parse(a).getroot()
        except ET.ParseError:
            continue
        for s in ([r] if r.tag == "testsuite" else r.findall("testsuite")):
            raiz_xml.append(s)
    ET.ElementTree(raiz_xml).write(saida, encoding="utf-8", xml_declaration=True)


def avisos_do_caso(tc) -> list[str]:
    """Os avisos que `marcar_avisos` pôs na jornada."""
    return [l[len("AVISO: "):] for s in tc.findall("system-out") for l in (s.text or "").splitlines() if l.startswith("AVISO: ")]


def casos_junit(arq: str) -> list[dict]:
    try:
        r = ET.parse(arq).getroot()
    except (ET.ParseError, FileNotFoundError):
        return []
    out = []
    for tc in r.iter("testcase"):
        if tc.find("failure") is not None or tc.find("error") is not None:
            st = "falhou"
        elif tc.find("skipped") is not None:
            st = "pulou"
        else:
            st = "passou"
        nome = tc.get("name", "")
        classe = tc.get("classname", "")
        avisos = avisos_do_caso(tc)
        out.append({"nome": nome, "classe": classe, "status": st, "tempo": tc.get("time", ""), **({"avisos": avisos} if avisos else {})})
    return out


def resumo_junit(arqs: list[str]) -> dict:
    t = {"passou": 0, "falhou": 0, "pulou": 0, "total": 0}
    for a in arqs:
        for c in casos_junit(a):
            t[c["status"]] += 1
            t["total"] += 1
    return t


def nomes_swift() -> dict[tuple[str, str], str]:
    """("alvo.suíte", nome da função) -> nome de exibição do @Test("...") nos testes do app iOS.

    O XML do `swift test` traz o nome da função, não o texto do @Test; o ID do RF fica no texto. Duas suítes repetem nomes
    de função (`dependent`, `free`), e dois pacotes repetem o nome da suíte (`Adr0078FamilyTests`), por isso a chave é o
    `classname` do XML (`MFPFeatureHomeTests.Adr0078FamilyTests`): o alvo é a pasta logo abaixo de `Tests/`.
    """
    out: dict[tuple[str, str], str] = {}
    pat = re.compile(r'^(?:@\w+(?:\([^\n]*\))?\s+)*(?:(?:public|final|private|fileprivate|internal)\s+)*(?:struct|class|actor|enum|extension)\s+(\w+)'
                     r'|@Test\(\s*"((?:[^"\\]|\\.)*)".*?\bfunc\s+(\w+)', re.S | re.M)
    for arq in glob.glob(os.path.join(R, "codigo/apps/app-ios/**/Tests/**/*.swift"), recursive=True):
        suite = ""
        alvo = arq.replace(os.sep, "/").rsplit("/Tests/", 1)[1].split("/")[0]
        with open(arq, encoding="utf-8") as f:
            for m in pat.finditer(f.read()):
                if m.group(1):
                    suite = m.group(1)
                else:
                    out.setdefault((f"{alvo}.{suite}", m.group(3)), m.group(2))
    return out


def carregar_testes(mod: str) -> dict:
    """{'suites': [...], 'por_rf': {rid: {componente: [casos]}}}"""
    pasta = os.path.join(R, pasta_mod(mod), LOCAL, "testes")
    suites, por_rf, de_jornada = [], {}, {}
    for x in sorted(glob.glob(os.path.join(pasta, "*.xml"))):
        base = os.path.basename(x)[:-4]
        comp, _, nome = base.partition("__")
        meta = {}
        if os.path.exists(x + ".meta.json"):
            with open(x + ".meta.json", encoding="utf-8") as f:
                meta = json.load(f)
        casos = casos_junit(x)
        if comp == "app-ios":
            mapa = nomes_swift()
            for c in casos:
                func = re.sub(r"\(.*$", "", c["nome"]).split(".")[-1].split("/")[-1]
                titulo = mapa.get((c["classe"], func))
                if not RF_ID.search(c["nome"]) and titulo:
                    c["nome"] = f"{titulo} ({func})"
        tot = resumo_junit([x])
        suites.append({"componente": comp, "nome": nome or comp, "arquivo": os.path.relpath(x, R), **tot, **meta})
        if comp in ("app-android", "app-ios") and nome in ("e2e", "maestro"):
            de_jornada.setdefault(comp, []).extend(
                {**c, "sha": (meta.get("jornadas") or {}).get(c["nome"], meta).get("sha", "")} for c in casos)
        for c in casos:
            texto = f"{c['classe']} {c['nome']}"
            ids = set(RF_ID.findall(texto))
            if not ids:
                continue
            crit = re.findall(r"\bC(\d{2})\b", c["nome"])
            sha = (meta.get("jornadas") or {}).get(c["nome"], meta).get("sha", "")   # jornada rodada à parte tem o SHA dela
            for rid in ids:
                por_rf.setdefault(rid, {}).setdefault(comp, []).append(
                    {**c, "criterios": [f"C{n}" for n in crit], "suite": nome or comp, "sha": sha,
                     "sha_publicado": meta.get("sha_publicado", "")})
    return {"suites": suites, "por_rf": por_rf, "casos_de_jornada": de_jornada}


# ------------------------------------------------------------------ capturas

def aderencia(mod: str) -> dict:
    """Resultado do comparar-design.cjs, com o limiar da config.json (`aderencia_minima`, padrão 0,75)."""
    a = ler_json(f"{pasta_mod(mod)}/aderencia-design.json", {"comparacoes": []})
    a["limiar"] = float(config(mod).get("aderencia_minima", a.get("limiar", 0.75)))
    excecoes = {e["arquivo"]: e for e in config(mod).get("excecoes_aderencia", [])}
    for c in a["comparacoes"]:
        c.setdefault("regioes", [])
        c["status"] = "ok" if c["aderencia"] >= a["limiar"] and not c["regioes"] else "abaixo"
        e = excecoes.get(c["arquivo"])
        if c["status"] == "abaixo" and e:
            motivo = motivo_excecao_invalida(c, e)
            if motivo:
                c["excecao_invalida"] = f'{e["decisao"]}: {motivo}'
            else:
                c["status"], c["excecao"] = "excecao", e["decisao"]
    return a


def hash_prototipo(rel: str) -> str:
    """Hash do arquivo do protótipo (16 hex), para a exceção de aderência valer só para o protótipo que foi aceito."""
    try:
        with open(os.path.join(R, rel), "rb") as f:
            return hashlib.sha256(f.read()).hexdigest()[:16]
    except OSError:
        return ""


def motivo_excecao_invalida(c: dict, e: dict) -> str:
    """Exceção de aderência aceita pelo responsável (`excecoes_aderencia` na config.json, com a DEC): vale só com o
    mesmo estado, a nota no máximo 1 ponto abaixo da registrada e nenhuma divergência localizada nova. Sem `regra`,
    vale só para o protótipo aceito (hash). Com `regra` (a classe da diferença: barras do sistema, componente nativo…),
    sobrevive à reaprovação do protótipo, porque as outras três condições já provam que a diferença é a mesma."""
    if c.get("estado") != e.get("estado"):
        return f'estado mudou ({e.get("estado")} → {c.get("estado")})'
    if not e.get("regra") and hash_prototipo(c["prototipo"]) != e.get("prototipo_hash"):
        return "o protótipo mudou desde a exceção (exceção sem `regra` vale só para o protótipo aceito)"
    if c["aderencia"] < float(e["aderencia"]) - 0.01:
        return f'nota caiu de {float(e["aderencia"]):.1%} para {c["aderencia"]:.1%}'
    aceitas = e.get("regioes", [])
    for g in c.get("regioes", []):
        if not any(g["tipo"] == h["tipo"] and abs(g["y"] - h["y"]) <= 0.05 and g["area"] <= h["area"] + 0.02 for h in aceitas):
            return f'divergência localizada nova ({g["tipo"]}, {g["area"]:.0%} da tela, a {g["y"]:.0%} do topo)'
    return ""


def descrever_regioes(c: dict) -> str:
    return ", ".join(f"{g['tipo']} ({g['area']:.0%} da tela, a {g['y']:.0%} do topo)" for g in c.get("regioes", []))


def roteiro(mod: str) -> dict:
    return ler_json(f"{pasta_mod(mod)}/roteiro-de-captura.json", {"capturas": []})


def manifesto(mod: str) -> dict:
    return ler_json(f"{pasta_mod(mod)}/capturas.json", {"modulo": mod, "capturas": []})


def chave_captura(c: dict) -> tuple[str, str]:
    """(módulo que guarda a captura, arquivo): dois módulos podem ter arquivos com o mesmo nome. "" é o próprio módulo."""
    return c.get("modulo", ""), c["arquivo"]


def capturas_de_outros_modulos(mod: str, rids: set[str]) -> dict[str, list[dict]]:
    """O que outro módulo guarda e cita um RF deste (DIV-2088): itens do roteiro, capturas e comparações.

    A tela de Preferências é do 01 e mostra os padrões de treino do 03: a captura fica no 01 e prova o RF do 03. Cada
    entrada leva em `modulo` a pasta de onde veio, e a comparação já vem com o limiar e as exceções de lá.
    """
    out: dict[str, list[dict]] = {"roteiro": [], "capturas": [], "comparacoes": []}
    for outro in rr.listar_dirs(PASTA):
        if outro == mod:
            continue
        do_rf = lambda xs: [{**x, "modulo": outro} for x in xs if rids & set(x.get("rfs", []))]
        itens, caps = do_rf(roteiro(outro).get("capturas", [])), do_rf(manifesto(outro)["capturas"])
        out["roteiro"] += itens
        out["capturas"] += caps
        if caps:
            arquivos, ader = {c["arquivo"] for c in caps}, aderencia(outro)
            out["comparacoes"] += [{**c, "modulo": outro, "limiar": ader["limiar"]} for c in ader["comparacoes"] if c["arquivo"] in arquivos]
    return out


def raiz_imagens() -> str:
    """Pasta de imagens da máquina (DEC-602): `MFP_AUDIT_IMAGES` ou `my-family-pal-screenshots` ao lado do clone principal."""
    if os.environ.get("MFP_AUDIT_IMAGES"):
        return os.path.abspath(os.path.expanduser(os.environ["MFP_AUDIT_IMAGES"]))
    out = subprocess.run(["git", "rev-parse", "--git-common-dir"], capture_output=True, text=True, cwd=R)
    # Worktrees share the .git of the main clone, so all of them reach the same folder. Outside git, R is the clone.
    clone = os.path.dirname(os.path.realpath(os.path.join(R, out.stdout.strip()))) if out.returncode == 0 else R
    return os.path.join(os.path.dirname(clone), PASTA_IMAGENS)


def pasta_imagens(mod: str, tipo: str) -> str:
    """`<raiz>/<worktree>/<modulo>/<tipo>`, criada, com `_local/<tipo>` como link (o relatório abre por ele).

    One folder per worktree: two threads capturing the same module do not overwrite each other, and the commit stamped
    in the manifest stays true. Images that an older version of this tool left in `_local/<tipo>` are moved.
    """
    destino = os.path.join(raiz_imagens(), os.path.basename(os.path.realpath(R)), mod, tipo)
    link = os.path.join(R, pasta_mod(mod), LOCAL, tipo)
    os.makedirs(destino, exist_ok=True)
    os.makedirs(os.path.dirname(link), exist_ok=True)
    if os.path.islink(link):
        if os.path.realpath(link) == os.path.realpath(destino):
            return destino
        os.unlink(link)
    elif os.path.isdir(link):
        for nome in os.listdir(link):
            antigo, novo = os.path.join(link, nome), os.path.join(destino, nome)
            if os.path.exists(novo) and os.path.getmtime(novo) >= os.path.getmtime(antigo):
                os.remove(antigo)   # the folder already has the newer capture
            else:
                shutil.move(antigo, novo)
        os.rmdir(link)
    os.symlink(destino, link, target_is_directory=True)
    return destino


def cmd_pasta_imagens(a) -> None:
    print(pasta_imagens(rr.resolver_modulo(a.modulo), a.tipo))


def caminho_midia(mod: str, arquivo: str) -> str:
    return os.path.join(pasta_imagens(mod, "midia"), arquivo)


def registrar(mod: str, origem: str, campos: dict, nome: str | None = None) -> str:
    """Copia a mídia para a pasta de imagens (com `nome`, se dado) e faz upsert no manifesto."""
    nome = nome or os.path.basename(origem)
    dest = caminho_midia(mod, nome)
    if os.path.realpath(dest) != os.path.realpath(origem):
        shutil.copy2(origem, dest)
    man = manifesto(mod)
    man["capturas"] = [c for c in man["capturas"] if c["arquivo"] != nome]
    tipo = "video" if nome.lower().endswith((".mp4", ".webm", ".mov")) else "imagem"
    man["capturas"].append({
        "arquivo": nome, "tipo": tipo, "plataforma": campos["plataforma"], "tela": campos["tela"],
        "estado": campos.get("estado") or "", "rfs": campos.get("rfs") or [], "criterios": campos.get("criterios") or [],
        "tamanho": campos.get("tamanho") or "", "tema": campos.get("tema") or "claro", "descricao": campos.get("descricao") or "",
        "roteiro": campos.get("roteiro") or "", "dados": campos.get("dados") or "", "sha": sha_atual(), "capturado_em": agora(),
        "origem": campos.get("origem") or "manual",
    })
    man["capturas"].sort(key=lambda c: (c["plataforma"], c["tela"], c["arquivo"]))
    man.pop("atualizado", None)   # a branch from before DEC-1360 may still carry the date
    gravar_json(f"{pasta_mod(mod)}/capturas.json", man)
    return nome


def cmd_registrar_captura(a) -> None:
    mod = rr.resolver_modulo(a.modulo)
    origem = os.path.abspath(a.arquivo)
    if not os.path.exists(origem):
        sys.exit(f"arquivo não encontrado: {a.arquivo}")
    nome = registrar(mod, origem, {
        "plataforma": a.plataforma, "tela": a.tela, "estado": a.estado,
        "rfs": [x.strip() for x in a.rfs.split(",") if x.strip()],
        "criterios": [x.strip() for x in (a.criterios or "").split(",") if x.strip()],
        "tamanho": a.tamanho, "tema": a.tema, "descricao": a.descricao, "roteiro": a.roteiro, "dados": a.dados,
        "origem": a.origem})
    print(f"registrada: {nome} ({a.plataforma}, {a.tela}, {a.rfs})")


TAMANHOS = ("compact", "medium", "expanded", "large")
# `xctest-render`: the app frame on iOS, drawn from the window of the Mock app that hosts the tests (module 00).
ORIGENS_NATIVAS = {"roborazzi", "swift-snapshot-testing", "xctest-render"}
# What an end-to-end run captured (Maestro, Playwright journeys) proves the run, not the design: adherence to the
# prototype compares state captures only (ADR-0066, DEC-225). Same list in comparar-design.cjs (ORIGENS_DE_EXECUCAO).
ORIGENS_DE_EXECUCAO = {"maestro", "playwright-e2e"}


def capturas_de_estado(cs: list[dict]) -> list[dict]:
    """Images of one script item on one platform that are compared with the prototype.

    State captures only. While an item still has none (its only image came from an old mock flow of Maestro), that
    image keeps being compared, so no state loses its comparison before its state capture exists; the gate warns.
    """
    imgs = [c for c in cs if c.get("tipo") == "imagem"]
    estado = [c for c in imgs if c.get("origem") not in ORIGENS_DE_EXECUCAO]
    return estado or imgs


def so_captura_de_execucao(cs: list[dict]) -> bool:
    """The item has images on this platform, and all of them came from an end-to-end run."""
    imgs = [c for c in cs if c.get("tipo") == "imagem"]
    return bool(imgs) and all(c.get("origem") in ORIGENS_DE_EXECUCAO for c in imgs)
EXT_MIDIA = (".png", ".jpg", ".jpeg", ".mp4", ".webm", ".mov")


def casar_roteiro(stem: str, plat: str, itens: list[dict]) -> tuple[dict, str, str] | None:
    """`<plat>-<id>[-<tamanho>][-escuro]` (ADR-0044) -> (item do roteiro, tamanho, tema)."""
    resto = stem[len(plat) + 1:] if stem.startswith(plat + "-") else stem
    if resto.endswith("-nativo"):
        resto = resto[:-7]
    tema = "claro"
    if resto.endswith("-escuro"):
        resto, tema = resto[:-7], "escuro"
    tamanho = "compact"
    for t in TAMANHOS:
        if resto.endswith("-" + t):
            resto, tamanho = resto[:-len(t) - 1], t
            break
    item = next((i for i in itens if i["id"] == resto), None)
    return (item, tamanho, tema) if item else None


def importar_capturas(mod: str, pasta: str, plat: str, origem: str, dados: str) -> tuple[int, list[str]]:
    """Registra as mídias de uma pasta (saída de Roborazzi, swift-snapshot-testing ou Maestro) pelo nome."""
    itens = roteiro(mod).get("capturas", [])
    n, ignoradas = 0, []
    for arq in sorted(glob.glob(os.path.join(pasta, "**", "*"), recursive=True)):
        ext = os.path.splitext(arq)[1].lower()
        if not os.path.isfile(arq) or ext not in EXT_MIDIA or f"{os.sep}intermediates{os.sep}" in arq:
            continue   # build/intermediates: cópias internas do Roborazzi (as imagens valem em build/outputs)
        stem = os.path.splitext(os.path.basename(arq))[0]
        m = casar_roteiro(stem, plat, itens)
        if not m:
            ignoradas.append(os.path.basename(arq))
            continue
        item, tamanho, tema = m
        # testes de captura nativos ganham o sufixo -nativo para não sobrescrever o fluxo (Maestro, Playwright)
        nome = (f"{plat}-{item['id']}-{tamanho}" + ("-escuro" if tema == "escuro" else "")
                + ("-nativo" if origem in ORIGENS_NATIVAS else "") + ext)
        registrar(mod, arq, {"plataforma": plat, "tela": item.get("tela", ""), "estado": item.get("estado", ""),
                             "rfs": item.get("rfs", []), "criterios": item.get("criterios", []), "tamanho": tamanho,
                             "tema": tema, "descricao": item.get("descricao", ""), "roteiro": item["id"],
                             "dados": dados, "origem": origem}, nome)
        n += 1
    return n, ignoradas


def cmd_importar_capturas(a) -> None:
    mod = rr.resolver_modulo(a.modulo)
    n, ign = importar_capturas(mod, os.path.abspath(a.pasta), a.plataforma, a.origem, a.dados or "app com adaptadores simulados")
    print(f"{n} captura(s) importada(s) de {a.pasta}")
    for x in ign:
        print(f"  ignorada (nome fora da convenção <plataforma>-<id do roteiro>-<tamanho>[-escuro]): {x}")


def cmd_capturas(a) -> None:
    mod = rr.resolver_modulo(a.modulo)
    rot, man = roteiro(mod), manifesto(mod)
    feitas = {(c.get("roteiro"), c["plataforma"]) for c in man["capturas"]}
    faltam = 0
    for c in rot["capturas"]:
        for plat in c.get("plataformas", []):
            if (c["id"], plat) not in feitas:
                faltam += 1
                print(f"falta: {c['id']} ({ROTULO_PLAT.get(plat, plat)}) — {c.get('descricao', '')}")
    sem_arquivo = [c["arquivo"] for c in man["capturas"] if not os.path.exists(caminho_midia(mod, c["arquivo"]))]
    for s in sem_arquivo:
        print(f"no manifesto, mas sem o arquivo na pasta de imagens: {s}")
    print(f"\nPasta de imagens: {pasta_imagens(mod, 'midia')}")
    print(f"{len(man['capturas'])} capturas no manifesto; {faltam} do roteiro por fazer; {len(sem_arquivo)} sem arquivo local.")


# ------------------------------------------------------------------ coleta

def decisoes_registradas() -> set[str]:
    """IDs `DEC-NNN` do registro de decisões de implementação (AGENTS.md, seção 7, regra 16)."""
    return {os.path.basename(p)[:-3] for p in glob.glob(os.path.join(R, DECISOES_DIR, "DEC-*.md"))}


def falta_da_decisao(dec: str) -> str:
    """Por que `dec` não sustenta uma entrada da config.json. A arquivada deixou de valer (`decisoes.py arquivar`)."""
    try:
        with open(os.path.join(R, DECISOES_ARQUIVADAS_MD), encoding="utf-8") as f:
            for linha in f:
                cels = [c.strip() for c in re.split(r"(?<!\\)\|", linha)[1:-1]]
                if len(cels) == 9 and cels[0] == dec:
                    return f"{dec} foi arquivada em {cels[7]} ({cels[8]}) e não vale mais: peça decisão nova ao responsável ou tire a entrada"
    except FileNotFoundError:
        pass
    return f"{dec} não está em {DECISOES_DIR}"


def regras_de_cobranca(mod: str) -> dict:
    """`telas_por_plataforma` e `adiamentos` da config.json. Só valem com a decisão no registro (`DEC-NNN`)."""
    cfg, decs, erros = config(mod), decisoes_registradas(), []
    telas: dict[str, dict] = {}
    adiamentos: dict[str, list[dict]] = {}

    def valida(e: dict, chave: str, obrigatorios: tuple) -> bool:
        nome = e.get("tela") or e.get("rf") or "?"
        # `plataformas: []` é resposta: a tela saiu de todas (ex.: o painel no lugar da `Inicio`, DEC-319).
        falta = [k for k in obrigatorios if not e.get(k) and not (k == "plataformas" and e.get(k) == [])]
        if falta:
            erros.append(f"config.json `{chave}` ({nome}): falta {', '.join(falta)}")
            return False
        if e["decisao"] not in decs:
            erros.append(f"config.json `{chave}` ({nome}): {falta_da_decisao(e['decisao'])}")
            return False
        return True

    for t in cfg.get("telas_por_plataforma", []):
        if not valida(t, "telas_por_plataforma", ("tela", "plataformas", "decisao")):
            continue
        fora = sorted(set(t["plataformas"]) - set(ROTULO_PLAT))
        if fora:
            erros.append(f"config.json `telas_por_plataforma` ({t['tela']}): plataforma desconhecida: {', '.join(fora)}")
            continue
        telas[t["tela"]] = t
    conhecidos = set(val.COMPONENTES.values())
    for a in cfg.get("adiamentos", []):
        if not valida(a, "adiamentos", ("rf", "verificacoes", "decisao", "gatilho")):
            continue
        if a.get("componentes"):
            # `componentes` limita o adiamento só onde a verificação é por componente; numa verificação do
            # RF inteiro, ele seria ignorado em silêncio e a decisão valeria para todas as plataformas.
            fora = [v for v in a["verificacoes"] if v in DO_RF_INTEIRO]
            nomes = sorted(set(a["componentes"]) - conhecidos)
            if fora or nomes:
                erros.append(f"config.json `adiamentos` ({a['rf']}, {a['decisao']}): "
                             + (f"`componentes` só limita {', '.join(POR_COMPONENTE)}; {', '.join(fora)} é do RF inteiro" if fora
                                else f"componente desconhecido: {', '.join(nomes)}"))
                continue
        if a.get("camadas"):
            # A camada só existe em `casos`: em outra verificação, o limite seria ignorado em silêncio.
            fora = sorted(set(a["camadas"]) - set(rr.ROTULO_CAMADA))
            if fora or a["verificacoes"] != ["casos"]:
                erros.append(f"config.json `adiamentos` ({a['rf']}, {a['decisao']}): "
                             + (f"camada desconhecida: {', '.join(fora)}" if fora else "`camadas` só limita `casos`"))
                continue
        adiamentos.setdefault(a["rf"], []).append(a)
    sem_visual = {e["rf"]: e for e in cfg.get("sem_estado_visual", []) if valida(e, "sem_estado_visual", ("rf", "decisao", "motivo"))}
    return {"telas": telas, "adiamentos": adiamentos, "sem_visual": sem_visual, "erros": erros}


COBERTURA_E2E = "cobertura-e2e.json"
JORNADAS_DO_PR_PY = f"{PASTA}/_ferramentas/jornadas_do_pr.py"
PLAT_DE_ABREV = {"and": "and", "ios": "ios", "web": "web", "land": "web", "admin": "web"}


COMP_DA_JORNADA = {"and": ("app-android",), "ios": ("app-ios",), "web": ("web-app", "landing-page", "web-admin-app"), "mcp-mem": ("mcp-membros",)}
NO_PUBLICADO = ("web", "mcp-mem")   # a jornada abre o que está em dev, e não a worktree
SEM_JORNADA = "sem jornada"


def cobertura_e2e(mod: str, testes: dict, capacidades: dict[str, str], componentes: dict[str, list[str]] | None = None) -> dict[tuple[str, str, str], str]:
    """(RF, C01, plataforma) → "" quando a jornada que cobre o caso rodou e passou contra dev; senão, o que falta (DEC-663).

    A matriz (`cobertura-e2e.json`, ADR-0066, DEC-232) tem uma linha por caso de teste de camada E2E da tabela do RF
    (DEC-263): `rf`, `cenario` (`C01`), `plataforma` (`and`, `ios`, `web`), `situacao`, `jornada` e `motivo`. A linha
    `coberto` diz qual jornada percorre o caso; a prova é o resultado dela em `_local/testes`. `testes` vem de
    `carregar_testes`, `capacidades` é RF → capacidade e `componentes`, RF → componentes.
    """
    j = ler_json(f"{pasta_mod(mod)}/{COBERTURA_E2E}", {}) or {}
    cob, out = _ferramenta("cobertura_e2e", COBERTURA_E2E_PY), {}
    for l in j.get("linhas", j if isinstance(j, list) else []):
        rid, plat = l.get("rf", ""), l.get("plataforma", "")
        motivo = SEM_JORNADA
        if l.get("situacao") == "nao-coberto":
            motivo = f"a jornada não alcança (`{l.get('motivo')}`): mude a camada na tabela ou adie, com o responsável"
        elif l.get("situacao") == "coberto":
            arq = os.path.relpath(cob.arquivo_da_jornada(mod, plat, l.get("jornada") or "-"), cob.RAIZ)
            motivo = falta_da_jornada(rid, plat, arq, testes, pastas_do_rf(mod, rid, capacidades.get(rid, ""), plat,
                                                                                (componentes or {}).get(rid, [])))
        out[(rid, l.get("cenario", ""), plat)] = motivo
    return out


def falta_da_jornada(rid: str, plat: str, arquivo: str, testes: dict, codigo: tuple[list[str], list[str]]) -> str:
    """Por que o resultado da jornada `arquivo` ainda não prova o RF na plataforma; "" quando prova.

    `codigo`: pastas do app em que o RF mora e as que não contam. Mudança nelas depois da rodada pede outra rodada.
    No web, a jornada abre o app publicado em dev, e não a worktree: a tela é comparada com o SHA que o `deploy-dev`
    tinha publicado quando a rodada começou (`sha_publicado`), e não com o SHA da worktree.
    """
    nome = os.path.splitext(os.path.basename(arquivo))[0].removesuffix(".spec")
    if not os.path.isfile(os.path.join(R, arquivo)):
        return f"jornada `{nome}` não existe"
    titulos = [t for t in _ferramenta("cobertura_e2e", COBERTURA_E2E_PY).nomes_da_jornada(Path(R, arquivo)) if f"[{rid}]" in t]
    casos = [c for comp in COMP_DA_JORNADA.get(plat, ()) for c in testes["por_rf"].get(rid, {}).get(comp, []) if any(t in c["nome"] for t in titulos)]
    if not casos:
        return f"jornada `{nome}` sem resultado contra dev"
    if any(c["status"] != "passou" for c in casos):
        return f"jornada `{nome}` não passou"
    if any(mudou_desde(c["sha"], [arquivo]) for c in casos):
        return f"jornada `{nome}` rodou antes da última mudança nela"
    if plat in NO_PUBLICADO and not all(c.get("sha_publicado") for c in casos):
        return f"jornada `{nome}` sem o SHA publicado em dev na rodada (rode pelo `testes`, com o `gh` autenticado)"
    if any(mudou_desde(c["sha_publicado"] if plat in NO_PUBLICADO else c["sha"], *codigo) for c in casos):
        return f"jornada `{nome}` rodou contra uma versão da tela anterior à atual" + (" (publique em dev e rode de novo)" if plat in NO_PUBLICADO else "")
    return ""


def so_backoffice(comps) -> bool:
    """O RF só tem interface no web-admin-app: no navegador, ele não depende do código do web-app."""
    return "web-admin-app" in comps and not {"web-app", "landing-page"} & set(comps)


def pastas_do_rf(mod: str, rid: str, cap: str, plat: str, comps: list[str] = ()) -> tuple[list[str], list[str]]:
    """(pastas do app em que o RF mora, pastas que não contam): o módulo de cliente dele ou, sem módulo próprio
    (ex.: a navegação), o app sem os módulos de cliente. RF da landing, no web, mora na landing, e o do backoffice, no web-admin-app."""
    if plat == "web" and "landing-page" in comps and "web-app" not in comps:
        return [RAIZ_COMP["landing-page"], "codigo/pacotes/ui-web"], []
    if plat == "web" and so_backoffice(comps):
        return RAIZ_ADMIN, []
    if plat == "mcp-mem":
        return [RAIZ_COMP["mcp-membros"]], []
    modelo = MODULOS_PLAT.get(plat)
    if not modelo:
        return [], []
    cfg = ler_json(f"11-especificacoes/{mod}/config.json", {})
    m = cfg.get("modulo_por_rf", {}).get(rid) or cfg.get("modulo_por_capacidade", {}).get(cap)
    pasta = modelo.format(m=m, M=m.capitalize()) if m else ""
    if pasta and os.path.isdir(os.path.join(R, pasta)):
        return [pasta], []
    return RAIZ_PLAT[plat], [os.path.dirname(modelo)]


def cita(item: dict, rid: str, cid: str) -> bool:
    """O item do roteiro (ou a captura) cita o cenário `cid` do RF `rid`: `RF-…:C03`, ou `C03` quando o item é de um RF
    só. Mesma regra da matriz cenário → estado (`matriz`): `C03` solto num item de vários RFs não diz de qual RF é."""
    crit = item.get("criterios", [])
    if f"{rid}:{cid}" in crit:
        return True
    return cid in crit and len(item.get("rfs", [])) <= 1


def evidencia_casos(rf: dict, crit: list[dict], caps: list[dict], e2e: dict, comps: list[str], execs: dict | None = None) -> dict:
    """Confere, para cada caso de teste × componente da tabela do RF, um teste na camada declarada.

    unitário e mockado: linha do registro de validação no cenário e componente, com `Nível` dessa camada e teste
    passando. screenshot: captura do roteiro na plataforma que cita o cenário (ou linha do registro com nível
    screenshot). e2e (DEC-663): a jornada da linha `coberto` da matriz rodou e passou contra dev (`cobertura_e2e`), ou
    linha do registro com nível E2E, teste numa pasta de jornadas e execução em dev. `execs`: execuções do registro.
    """
    bloco = rf.get("casos_bloco") or ""
    if not bloco:
        return {"status": NA, "detalhe": "o RF ainda não tem a tabela de casos de teste", "faltas": []}
    rid = rf["id"]
    titulos = rr.titulos_cenarios(rf.get("historia", ""))
    lidos = rr.ler_casos(bloco)
    abrev_rf = {val.COMPONENTES.get(a, a) for a in rf.get("comps_abrev", [])}
    faltas, total, tabela = [], 0, []

    def passou(l: dict) -> bool:
        t = l["teste"].strip("` ")
        return bool(t) and not t.upper().startswith("N/A") and l["resultado"].lower().startswith("passou")

    def em_dev(l: dict) -> bool:
        onde = (execs or {}).get(l.get("execucao", "").strip(), {}).get("onde", "")
        return l["teste"].strip("` ").startswith(JORNADAS) and any(x.lower().startswith("dev") for x in (l.get("onde", ""), onde))

    for ln in lidos["linhas"]:
        cid = ln["id"]
        tit = titulos[int(cid[1:]) - 1] if cid.startswith("C") and 0 < int(cid[1:]) <= len(titulos) else ln["titulo"]
        linhas = [l for l in crit if val.normalizar_titulo(l["criterio"]) == val.normalizar_titulo(tit)]
        linha_t = {"caso": cid, "titulo": tit, "camadas": {}}
        tabela.append(linha_t)
        for camada, abrevs in ln["camadas"].items():
            for ab in abrevs:
                comp = val.COMPONENTES.get(ab, ab)
                if comps and comp not in comps and comp not in abrev_rf:
                    continue
                total += 1
                no_reg = [l for l in linhas if (l["componente"] == ab or (l["componente"] == "apps" and ab in ("and", "ios", "web")))
                          and val.camada_do_nivel(l["nivel"]) == camada and passou(l) and (camada != "e2e" or em_dev(l))]
                ok, motivo = bool(no_reg), ""
                if not ok and camada == "screenshot":
                    ok = any(c["plataforma"] == PLAT_DE_ABREV.get(ab, ab) and c.get("tipo") == "imagem" and cita(c, rid, cid) for c in caps)
                if not ok and camada == "e2e":
                    motivo = e2e.get((rid, cid, PLAT_DE_ABREV.get(ab, ab)), SEM_JORNADA)
                    ok = not motivo
                linha_t["camadas"].setdefault(camada, []).append((ab, ok))
                if not ok:
                    faltas.append({"caso": cid, "camada": camada, "abrev": ab, "componente": comp, "titulo": tit, "motivo": motivo})
    if not total:
        return {"status": NA, "detalhe": "nenhum caso de teste neste componente", "faltas": [], "tabela": tabela}
    aprovados = bool(rf.get("casos_aprovados"))
    st = OK if not faltas else (AVISO if len(faltas) < total else FALHA)
    rot = [f"{f['caso']} {rr.ROTULO_CAMADA[f['camada']]} × {f['abrev']}" for f in faltas]
    det = (f"{total - len(faltas)}/{total} caso × componente com teste na camada"
           + (f"; faltam: {', '.join(rot[:8])}" + ("…" if len(rot) > 8 else "") if rot else ""))
    if not aprovados and st != OK:
        # Antes da aprovação dos casos de teste na revisão, a verificação só informa (não conta no veredito nem no G0).
        st, det = NA, "informativo até a aprovação dos casos de teste: " + det
    return {"status": st, "detalhe": det, "faltas": faltas, "aprovados": aprovados, "tabela": tabela}


POR_COMPONENTE = ("casos", "criterios", "base", "design", "visual")   # onde `componentes` limita o adiamento
DO_RF_INTEIRO = ("requisito", "specs", "registro", "status_teste", "execucao")   # onde não limita


def adiamento_limitado(a: dict, chave: str = "casos") -> bool:
    """O adiamento da verificação diz quais componentes (ou, em `casos` e `criterios`, quais casos; em `casos`, quais
    camadas) cobre, em vez do RF inteiro?"""
    if chave not in a["verificacoes"]:
        return False
    return bool(a.get("componentes") or (chave in ("casos", "criterios") and a.get("casos"))
                or (chave == "casos" and a.get("camadas")))


def criterio_adiado(adiamentos: list[dict], componente: str, cenario: str) -> dict | None:
    """O adiamento limitado de `criterios` que cobre esta linha (componente e cenário `C01`), se houver."""
    return next((a for a in adiamentos if adiamento_limitado(a, "criterios") and adiamento_cobre(a, "criterios", componente=componente)
                 and cenario in (a.get("casos") or [cenario])), None)


def adiamento_cobre(a: dict, chave: str, componente: str | None = None, plataforma: str | None = None,
                    tela: str | None = None) -> bool:
    """O adiamento cobre esta verificação neste componente (ou plataforma de interface) e nesta tela?

    Sem `componentes`, cobre todos (revisão do PR 266: um adiamento só do iPhone não dispensa o Android nem o web)."""
    if chave not in a["verificacoes"]:
        return False
    comps = a.get("componentes") or []
    if componente and comps and componente not in comps:
        return False
    if plataforma and comps and plataforma not in {PLATAFORMAS_UI.get(c) for c in comps}:
        return False
    return not (tela and a.get("telas") and tela not in a["telas"])


def onde_retoma(a: dict) -> str:
    return f"{a['decisao']}, retoma em: {a['gatilho']}"


def agrupar_por_decisao(arquivos: list[str], de: dict) -> dict[str, list[str]]:
    out: dict[str, list[str]] = {}
    for f in arquivos:
        out.setdefault(onde_retoma(de[f]), []).append(f)
    return out


def adiar_base(check: dict, reval: list[dict], adiamentos: list[dict]) -> list[dict]:
    """Tira da base a revalidar só os componentes que um adiamento limitado de `base` cobre e devolve o que continua
    cobrado. Mudança que não diz os componentes continua cobrada; a verificação só vira `adiada` sem sobra."""
    lim = [a for a in adiamentos if adiamento_limitado(a, "base")]
    if not lim or not reval:
        return reval
    resto, cobertos = [], {}
    for d in reval:
        falta = []
        for c in d.get("componentes", []):
            a = next((a for a in lim if adiamento_cobre(a, "base", componente=val.COMPONENTES.get(c, c))), None)
            if a:
                cobertos.setdefault(onde_retoma(a), set()).add(c)
            else:
                falta.append(c)
        if falta or not d.get("componentes"):
            resto.append({**d, "componentes": falta})
    if cobertos:
        check["detalhe"] += "; adiado " + "; ".join(f"({k}) em {', '.join(sorted(v))}" for k, v in cobertos.items())
        if not resto:
            check["status"] = ADIADO
    return resto


def base_adiada(reval: list[dict], adiamentos: list[dict]) -> dict[str, str]:
    """Componente (nome completo) → decisão, para os componentes cuja base a revalidar um adiamento limitado cobre."""
    out = {}
    for c in sorted({c for d in reval for c in d.get("componentes", [])}):
        comp = val.COMPONENTES.get(c, c)
        a = next((a for a in adiamentos if adiamento_limitado(a, "base") and adiamento_cobre(a, "base", componente=comp)), None)
        if a:
            out[comp] = onde_retoma(a)
    return out


def adiar_casos(check: dict, faltas: list[dict], adiamentos: list[dict]) -> list[dict]:
    """Tira das faltas só os casos que um adiamento limitado cobre e devolve as que continuam cobradas.

    A verificação só vira `adiada` quando não sobra falta nenhuma."""
    for a in adiamentos:
        if not adiamento_limitado(a):
            continue
        cobre = [f for f in faltas if f["caso"] in (a.get("casos") or [f["caso"]])
                 and f["componente"] in (a.get("componentes") or [f["componente"]])
                 and (not a.get("camadas") or f["camada"] in a["camadas"])]
        if not cobre:
            continue
        faltas = [f for f in faltas if f not in cobre]
        check["detalhe"] += (f"; adiado ({a['decisao']}, retoma em: {a['gatilho']}): "
                             + ", ".join(f"{f['caso']} × {f['abrev']}" for f in cobre))
        if not faltas:
            check["status"] = ADIADO
    return faltas


def nivel_status(checks: list[dict]) -> str:
    sts = [c["status"] for c in checks if c["status"] not in (NA, ADIADO)]
    if not sts:
        return NA
    if all(s == OK for s in sts):
        return OK
    return FALHA if FALHA in sts else AVISO


def componentes_a_revalidar(difs: list[dict]) -> list[str] | None:
    """Componentes com a base a revalidar (ADR-0081): None sem mudança, [] quando o registro não diz em quais."""
    if not difs:
        return None
    return sorted({val.COMPONENTES.get(c, c) for d in difs for c in d.get("componentes", [])})


def coletar(mod: str) -> dict:
    ctx = esp.contexto(mod)
    inv = ctx["inv"]
    testes = carregar_testes(mod)
    man = manifesto(mod)
    rot = roteiro(mod)
    ader = aderencia(mod)
    de_fora = capturas_de_outros_modulos(mod, {r["id"] for r in ctx["rfs"]})
    man["capturas"] = man["capturas"] + de_fora["capturas"]
    rot["capturas"] = rot.get("capturas", []) + de_fora["roteiro"]
    ader["comparacoes"] = ader["comparacoes"] + de_fora["comparacoes"]
    regs = {os.path.basename(p)[:-3]: p for p in val.registros_do_modulo(mod)}
    comp_por_arq = {chave_captura(c): c for c in ader["comparacoes"]}
    regras = regras_de_cobranca(mod)
    abrev_comp = {v: k for k, v in val.COMPONENTES.items()}
    e2e = cobertura_e2e(mod, testes, {r["id"]: r["cap"] for r in ctx["rfs"]}, {r["id"]: r["comps"] for r in ctx["rfs"]})
    rfs = []
    for r in ctx["rfs"]:
        rid, rf = r["id"], r["rf"]
        comps = r["comps"]
        plats_ui = list(dict.fromkeys(PLATAFORMAS_UI[c] for c in comps if c in PLATAFORMAS_UI))
        checks = []

        # 1. Requisito pronto para desenvolvimento
        aud_checks = r["aud"].get("checks", [])
        falhas_req = [c["rotulo"] for c in aud_checks if c["status"] == FALHA]
        checks.append({"chave": "requisito", "rotulo": "Requisito pronto para desenvolvimento",
                       "status": OK if r["aud"].get("pronto") or (aud_checks and not falhas_req) else FALHA,
                       "detalhe": "auditoria de requisitos sem falhas" if not falhas_req else "; ".join(falhas_req)})

        # 2. Specs por componente
        specs = []
        for c in comps:
            p = esp.caminho_spec(mod, r["cap"], rid, c)
            st, pr = esp.spec_status(p) if os.path.exists(os.path.join(R, p)) else ("ausente", "")
            specs.append({"componente": c, "caminho": p, "status": st, "prontidao": pr})
        nao_impl = [f"{ROTULO_COMP.get(s['componente'], s['componente'])}: {s['status']}" for s in specs if s["status"] != "implementada"]
        checks.append({"chave": "specs", "rotulo": "Specs implementadas em todos os componentes",
                       "status": NA if not specs else (OK if not nao_impl else (FALHA if any("ausente" in x or "a fazer" in x for x in nao_impl) else AVISO)),
                       "detalhe": "; ".join(nao_impl) or f"{len(specs)} spec(s) `implementada`"})

        # 3-6. Registro de validação
        reg_p = regs.get(rid)
        reg, erros, avisos, resumo = None, [], [], {}
        if reg_p:
            erros, avisos, resumo = val.checar_registro(reg_p)
            reg = val.ler_registro(reg_p)
        checks.append({"chave": "registro", "rotulo": "Registro de validação consistente (`validacao.py verificar`)",
                       "status": FALHA if not reg_p or erros else (AVISO if avisos else OK),
                       "detalhe": "sem registro" if not reg_p else ("; ".join(erros[:4]) or "; ".join(avisos[:3]) or "sem erros")})
        crit = reg["criterios"] if reg else []
        cobertos = sum(1 for c in crit if val.criterio_coberto(c))
        # Cada cenário precisa de uma linha em cada componente do RF (teste ou `N/A — motivo`): linha que não existe
        # não conta como coberta.
        sem_linha = []
        if reg:
            for i, (titulo, _) in enumerate(val.cenarios_texto(rf.get("historia", "")), 1):
                tem = {c["componente"] for c in crit if val.normalizar_titulo(c["criterio"]) == val.normalizar_titulo(titulo)}
                for c in comps:
                    ab = abrev_comp.get(c)
                    if ab and ab not in tem and not ("apps" in tem and ab in ("and", "ios", "web")):
                        sem_linha.append({"cenario": f"C{i:02d}", "titulo": titulo, "componente": c})
        # Adiamento de `criterios` com `componentes` ou `casos` tira só essas linhas.
        adi_rf = regras["adiamentos"].get(rid, [])
        cid_de = {val.normalizar_titulo(t): f"C{i:02d}" for i, (t, _) in enumerate(val.cenarios_texto(rf.get("historia", "")), 1)}
        crit_adiados: dict[tuple[str, str], dict] = {}
        linhas_adiadas = 0
        for l in crit:
            passou = val.criterio_coberto(l)
            chave_l = (val.COMPONENTES.get(l["componente"], l["componente"]), cid_de.get(val.normalizar_titulo(l["criterio"]), ""))
            x = None if passou else criterio_adiado(adi_rf, *chave_l)
            if x:
                crit_adiados[chave_l] = x
                linhas_adiadas += 1
        for x_l in sem_linha:
            x = criterio_adiado(adi_rf, x_l["componente"], x_l["cenario"])
            if x:
                crit_adiados[(x_l["componente"], x_l["cenario"])] = x
        sem_linha_c = [x for x in sem_linha if (x["componente"], x["cenario"]) not in crit_adiados]
        pendentes = len(crit) - cobertos - linhas_adiadas
        st_crit = NA if not reg else (OK if crit and not pendentes and not sem_linha_c else (AVISO if cobertos else FALHA))
        if st_crit == OK and crit_adiados:
            st_crit = ADIADO
        checks.append({"chave": "criterios", "rotulo": "Critérios de aceite com teste passando (todas as plataformas)",
                       "status": st_crit,
                       "detalhe": f"{cobertos}/{len(crit) + len(sem_linha)} linhas critério × componente"
                       + ("; sem linha no registro: " + ", ".join(f"{x['cenario']} × {ROTULO_COMP.get(x['componente'], x['componente'])}" for x in sem_linha_c[:6])
                          + ("…" if len(sem_linha_c) > 6 else "") + " (`auditoria_dev.py ligar`)" if sem_linha_c else "")
                       + ("; adiado " + "; ".join(f"({k}): {', '.join(v)}" for k, v in agrupar_por_decisao(
                           [f"{c} × {ROTULO_COMP.get(comp, comp)}" for comp, c in crit_adiados],
                           {f"{c} × {ROTULO_COMP.get(comp, comp)}": x for (comp, c), x in crit_adiados.items()}).items())
                          if crit_adiados else "")})
        st_teste = (reg or {}).get("fm", {}).get("status_teste", "não iniciado").split("#")[0].strip() if reg else "não iniciado"
        checks.append({"chave": "status_teste", "rotulo": "Status de teste `automatizado` ou acima",
                       "status": OK if st_teste in val.STATUS_PROVADOS else (FALHA if st_teste in ("não iniciado", "regrediu") else AVISO),
                       "detalhe": st_teste})
        reval_todo = resumo.get("revalidar") or []
        check_base = {"chave": "base", "rotulo": "Base validada fechada e sem mudança depois (sem ⚠ revalidar)", "status": OK, "detalhe": ""}
        reval = adiar_base(check_base, reval_todo, adi_rf)
        if check_base["status"] != ADIADO:
            check_base["status"] = NA if not reg else (FALHA if reval else (OK if val.base_fechada(reg) else AVISO))
            check_base["detalhe"] = (("a revalidar: " + "; ".join(val.descrever_dif(d) for d in reval[:3])) if reval
                                     else ("fechada" if reg and val.base_fechada(reg) else "base ainda não fechada (`revalidar --execucao`)")) \
                + check_base["detalhe"]
        else:
            check_base["detalhe"] = "a revalidar só onde a decisão adiou" + check_base["detalhe"]
        checks.append(check_base)

        # 7. Testes executados nesta auditoria
        exec_rf = testes["por_rf"].get(rid, {})
        plat_sem = [ROTULO_COMP.get(c, c) for c in comps if not exec_rf.get(c)]
        falhos = [f"{ROTULO_COMP.get(c, c)}: {t['nome'][:70]}" for c, ts in exec_rf.items() for t in ts if t["status"] == "falhou"]
        n_exec = sum(len(v) for v in exec_rf.values())
        checks.append({"chave": "execucao", "rotulo": "Testes que citam o RF executados e passando, em cada componente",
                       "status": FALHA if falhos or not n_exec else (AVISO if plat_sem else OK),
                       "detalhe": ("falhou: " + "; ".join(falhos[:3])) if falhos else
                       (f"{n_exec} teste(s) passaram" + (f"; sem resultado de: {', '.join(plat_sem)}" if plat_sem else ""))})

        # 8. Evidência visual
        caps = [c for c in man["capturas"] if rid in c.get("rfs", [])]
        telas = [t["nome"] for t in r["telas"]]
        adi_vis = [x for x in adi_rf if "visual" in x["verificacoes"]]

        def tela_adiada(t: str, plat: str) -> bool:
            return any(t in (x.get("telas") or telas) and adiamento_cobre(x, "visual", plataforma=plat) for x in adi_vis)
        faltando, dispensadas = [], []
        for plat in plats_ui:
            if telas:
                for t in telas:
                    regra = regras["telas"].get(t)
                    if regra and plat not in regra["plataformas"]:
                        dispensadas.append(f"{t} ({ROTULO_PLAT[plat]}, {regra['decisao']})")
                        continue
                    if tela_adiada(t, plat):
                        continue
                    # A captura vale para a tela com que foi comparada (`design_por_tamanho`, ex.: Família em
                    # expanded/large é o FamiliaAdaptativa, DEC-002).
                    if not any(c["plataforma"] == plat and t in (nome_da_tela(c["tela"]), nome_da_tela(comp_por_arq.get(chave_captura(c), {}).get("tela"))) for c in caps):
                        faltando.append(f"{t} ({ROTULO_PLAT[plat]})")
            elif not any(adiamento_cobre(x, "visual", plataforma=plat) for x in adi_vis) and not any(c["plataforma"] == plat for c in caps):
                faltando.append(f"qualquer tela ({ROTULO_PLAT[plat]})")
        sem_vis = regras["sem_visual"].get(rid) if not caps else None
        st_vis = NA if not plats_ui or sem_vis else (OK if not faltando else (AVISO if caps else FALHA))
        if any(adiamento_cobre(x, "visual", plataforma=p) for x in adi_vis for p in plats_ui) and not faltando:
            st_vis = ADIADO
        checks.append({"chave": "visual", "rotulo": "Capturas de cada tela do RF em cada plataforma",
                       "status": st_vis,
                       "detalhe": f"sem estado visual próprio ({sem_vis['decisao']}: {sem_vis['motivo']})" if sem_vis else (f"{len(caps)} captura(s)" + (f"; faltam: {', '.join(faltando[:6])}" + ("…" if len(faltando) > 6 else "") if faltando else "")
                                   + (f"; não se cobra: {', '.join(dispensadas)}" if dispensadas else "")
                                   + ("; adiado: " + "; ".join(f"{', '.join(x.get('telas') or telas)}"
                                                               + (f" em {', '.join(ROTULO_COMP.get(c, c) for c in x['componentes'])}" if x.get("componentes") else "")
                                                               + f" ({onde_retoma(x)})" for x in adi_vis) if adi_vis else ""))})

        # 9. Aderência ao design (protótipo aprovado × captura da implementação)
        # `so_evidencia` no item do roteiro: nessas plataformas a captura prova o fluxo, sem nota de aderência (ex.: a
        # folha de compartilhar do sistema, que o app não desenha; decisão do responsável em 2026-12-11).
        so_ev = {(i.get("modulo", ""), i["id"], p) for i in rot.get("capturas", []) for p in i.get("so_evidencia", [])}
        imgs = [c for c in caps if c["tipo"] == "imagem" and c.get("roteiro") and (c.get("modulo", ""), c["roteiro"], c["plataforma"]) not in so_ev]
        # Only the state captures of each item and platform are compared (ADR-0066): the image of an end-to-end run
        # is not "without comparison" when the same state has a state capture.
        por_item: dict[tuple, list[dict]] = {}
        for c in imgs:
            por_item.setdefault((c.get("modulo", ""), c["roteiro"], c["plataforma"]), []).append(c)
        imgs = [c for cs_item in por_item.values() for c in capturas_de_estado(cs_item)]
        adi_des = [x for x in adi_rf if "design" in x["verificacoes"]]
        # Adiamento com `componentes` tira só as capturas dessas plataformas e telas; o resto continua cobrado.
        des_lim = [x for x in adi_des if adiamento_limitado(x, "design")]
        des_de = {c["arquivo"]: next((x for x in des_lim if adiamento_cobre(
            x, "design", plataforma=c["plataforma"], tela=comp_por_arq.get(chave_captura(c), {}).get("tela") or c.get("tela"))), None) for c in imgs}
        des_adiadas = [c["arquivo"] for c in imgs if des_de[c["arquivo"]]]
        imgs_cob = [c for c in imgs if not des_de[c["arquivo"]]]
        comps_d = [comp_por_arq[chave_captura(c)] for c in imgs if chave_captura(c) in comp_por_arq]
        comps_cob = [comp_por_arq[chave_captura(c)] for c in imgs_cob if chave_captura(c) in comp_por_arq]
        abaixo = [x for x in comps_cob if x["status"] == "abaixo"]
        sem_cmp = [c["arquivo"] for c in imgs_cob if chave_captura(c) not in comp_por_arq]
        media = sum(x["aderencia"] for x in comps_d) / len(comps_d) if comps_d else 0
        st_des = NA if not plats_ui or sem_vis else (FALHA if abaixo or not (comps_cob or des_adiadas) else (AVISO if sem_cmp else OK))
        if st_des == OK and des_adiadas:
            st_des = ADIADO
        if any(not adiamento_limitado(x, "design") for x in adi_des) and plats_ui and not abaixo:
            st_des = ADIADO
        checks.append({"chave": "design", "rotulo": f"Aderência ao protótipo ≥ {ader['limiar']:.0%} e sem divergência localizada, em cada captura",
                       "status": st_des,
                       "detalhe": ("; ".join(f"adiado ({onde_retoma(x)})" for x in adi_des if not adiamento_limitado(x, "design")) + "; "
                                   if any(not adiamento_limitado(x, "design") for x in adi_des) else "")
                                  + ("sem comparação (`comparar-design.cjs`)" if not comps_d else
                                   f"média {media:.0%} em {len(comps_d)} comparação(ões)"
                                   + (f"; reprovadas: " + ", ".join(f"{x['arquivo']} {x['aderencia']:.0%}" + (f" ({len(x['regioes'])} divergência(s) localizada(s))" if x["regioes"] else "") for x in sorted(abaixo, key=lambda x: x["aderencia"])[:4])
                                      + ("…" if len(abaixo) > 4 else "") if abaixo else "")
                                   + (f"; {len(sem_cmp)} captura(s) sem comparação" if sem_cmp else "")
                                   + ("; adiado " + "; ".join(f"({k}): {', '.join(v)}" for k, v in agrupar_por_decisao(des_adiadas, des_de).items())
                                      if des_adiadas else ""))})

        # 10. Casos de teste do RF na camada declarada (estratégia de testes §2.9, DEC-260 a DEC-264)
        ct = evidencia_casos(rf, crit, caps, e2e, comps, (reg or {}).get("execucoes"))
        checks.append({"chave": "casos", "rotulo": "Cada caso de teste com teste na camada declarada (unitário, mockado, screenshot, E2E)",
                       "status": ct["status"], "detalhe": ct["detalhe"]})
        casos_faltas = adiar_casos(checks[-1], ct["faltas"], adi_rf) if ct.get("aprovados") else []

        # Cenários: critérios do registro + testes executados + capturas, por cenário
        cens = []
        for i, (titulo, texto) in enumerate(val.cenarios_texto(rf.get("historia", "")), 1):
            cid = f"C{i:02d}"
            linhas = [c for c in crit if val.normalizar_titulo(c["criterio"]) == val.normalizar_titulo(titulo)]
            ok_l = [l for l in linhas if val.criterio_coberto(l)]
            caps_c = [c["arquivo"] for c in caps if cita(c, rf["id"], cid)]
            falta_c = [x["componente"] for x in sem_linha if x["cenario"] == cid]
            cens.append({"id": cid, "titulo": titulo, "gherkin": texto.strip(), "linhas": linhas, "sem_linha": falta_c,
                         "status": OK if linhas and len(ok_l) == len(linhas) and not falta_c else (AVISO if ok_l else FALHA),
                         "capturas": caps_c})

        # Outras verificações adiadas por decisão (as de captura e design já foram tratadas acima).
        for x in adi_rf:
            for c in checks:
                if c["chave"] in ("casos", "criterios", "base") and adiamento_limitado(x, c["chave"]):
                    continue   # já aplicado acima, só no que o adiamento cobre
                if c["chave"] in x["verificacoes"] and c["chave"] not in ("visual", "design") and c["status"] in (AVISO, FALHA):
                    c["status"] = ADIADO
                    c["detalhe"] += f"; adiado ({x['decisao']}, retoma em: {x['gatilho']})"
        adiamento = next(({"decisao": x["decisao"], "gatilho": x["gatilho"], "motivo": x.get("motivo", "")}
                          for x in adi_rf if any(c["status"] == ADIADO and c["chave"] in x["verificacoes"] for c in checks)), None)
        veredito = nivel_status(checks)
        rfs.append({
            "id": rid, "titulo": rf["titulo"], "capacidade": r["cap"], "historia": rf.get("historia", ""),
            "componentes": comps, "plataformas_ui": plats_ui, "telas": telas, "specs": specs,
            "registro": reg_p, "status_teste": st_teste, "execucoes": list((reg or {}).get("execucoes", {}).values()),
            "a_revalidar": componentes_a_revalidar(reval), "base_adiada": base_adiada(reval_todo, adi_rf), "adiamentos": adi_rf,
            "criterios_adiados": {f"{comp}|{c}": onde_retoma(x) for (comp, c), x in crit_adiados.items()}, "erros_registro": erros, "avisos_registro": avisos, "testes": exec_rf, "capturas": [c["arquivo"] for c in caps],
            "design": [x["arquivo"] for x in sorted(comps_d, key=lambda x: x["aderencia"])],
            "cenarios": cens, "checks": checks, "sem_linha": sem_linha, "adiamento": adiamento, "casos_faltas": casos_faltas, "casos_tabela": ct.get("tabela", []),
            "veredito": ("adiado" if adiamento else "completo") if veredito == OK
                        else ("não iniciado" if st_teste == "não iniciado" and not n_exec else "parcial"),
        })
    resumo = {
        "total": len(rfs), "completos": sum(1 for r in rfs if r["veredito"] == "completo"),
        "adiados": sum(1 for r in rfs if r["veredito"] == "adiado"),
        "parciais": sum(1 for r in rfs if r["veredito"] == "parcial"),
        "nao_iniciados": sum(1 for r in rfs if r["veredito"] == "não iniciado"),
        "cenarios": sum(len(r["cenarios"]) for r in rfs),
        "cenarios_ok": sum(1 for r in rfs for c in r["cenarios"] if c["status"] == OK),
        "por_check": {},
    }
    for r in rfs:
        for c in r["checks"]:
            d = resumo["por_check"].setdefault(c["chave"], {"rotulo": c["rotulo"], OK: 0, AVISO: 0, FALHA: 0, NA: 0, ADIADO: 0})
            d[c["status"]] += 1
    return {"modulo": mod, "titulo": inv.get("titulo", mod), "gerado_em": agora(), "sha": sha_atual(),
            "rfs": rfs, "caps": inv["caps"], "resumo": resumo, "suites": testes["suites"],
            "capturas": man["capturas"], "roteiro": rot.get("capturas", []), "ambiente": man.get("ambiente", {}),
            "aderencia": ader, "config_erros": regras["erros"]}


# ------------------------------------------------------------------ HTML

CSS_DEV = r"""
.wrap{max-width:1280px;margin:0 auto;padding:24px 20px 80px}
div.top h1{font-family:Fraunces,Georgia,serif;font-size:30px;margin:0 0 4px}
div.top p{color:var(--muted);margin:2px 0}
.kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin:18px 0}
.kpi{background:var(--surface);border:1px solid var(--line);border-radius:var(--radius);padding:12px 14px}
.kpi b{display:block;font-size:26px}.kpi span{color:var(--muted);font-size:13px}
.tabs{display:flex;gap:6px;flex-wrap:wrap;margin:18px 0 10px;position:sticky;top:0;background:var(--bg);padding:8px 0;z-index:5}
.tabs button,.filtros button{border:1px solid var(--line);background:var(--surface);color:var(--ink);border-radius:999px;padding:6px 12px;cursor:pointer;font:inherit;font-size:13.5px}
.tabs button.on,.filtros button.on{background:var(--brand);color:#fff;border-color:var(--brand)}
section.aba{display:none}section.aba.on{display:block}
.filtros{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0 14px;align-items:center}
.filtros input{border:1px solid var(--line);border-radius:999px;padding:6px 12px;font:inherit;font-size:13.5px;min-width:220px;background:var(--surface);color:var(--ink)}
table.mx{width:100%;border-collapse:collapse;background:var(--surface);border:1px solid var(--line);border-radius:var(--radius);overflow:hidden;font-size:13.5px}
table.mx th,table.mx td{padding:7px 8px;border-bottom:1px solid var(--line);text-align:left;vertical-align:top}
table.mx td code{white-space:nowrap}table.mx th{background:var(--na-soft);font-size:12px;text-transform:uppercase;letter-spacing:.03em;color:var(--muted)}
td.c{text-align:center}
.dot{display:inline-block;width:12px;height:12px;border-radius:50%}
.dot.ok{background:var(--ok)}.dot.aviso{background:var(--warn)}.dot.falha{background:var(--fail)}.dot.na{background:var(--line)}.dot.adiado{background:#c58a00}
.ver{font-weight:700;border-radius:999px;padding:2px 10px;font-size:12.5px;white-space:nowrap}
.ver.completo{background:var(--ok-soft);color:var(--ok)}.ver.parcial{background:var(--warn-soft);color:var(--warn)}.ver.nao{background:var(--fail-soft);color:var(--fail)}.ver.adiado{background:#f3ead7;color:#8a6a1f}
details.rf{background:var(--surface);border:1px solid var(--line);border-radius:var(--radius);margin:10px 0;padding:0}
details.rf>summary{cursor:pointer;padding:12px 14px;display:flex;gap:10px;align-items:center;flex-wrap:wrap;list-style:none}
details.rf>summary::-webkit-details-marker{display:none}
details.rf>summary .id{font-weight:700;font-family:ui-monospace,Menlo,monospace;font-size:13px}
details.rf .corpo{padding:0 16px 16px;border-top:1px solid var(--line)}
.historia{background:var(--brand-soft);border-radius:10px;padding:10px 14px;margin:12px 0}
.historia p{margin:4px 0}
.grid2{display:grid;grid-template-columns:1fr 1fr;gap:14px}@media(max-width:900px){.grid2{grid-template-columns:1fr}}
ul.checks{list-style:none;padding:0;margin:8px 0}ul.checks li{display:flex;gap:8px;align-items:flex-start;padding:4px 0;font-size:13.5px}
ul.checks li .dot{margin-top:4px;flex:none}ul.checks small{color:var(--muted);display:block}
.cen{border:1px solid var(--line);border-radius:10px;margin:8px 0;padding:8px 12px}
.cen summary{cursor:pointer;font-size:14px}
.cen pre{white-space:pre-wrap;font-size:12.5px;background:var(--na-soft);padding:8px 10px;border-radius:8px;margin:8px 0}
.galeria{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px;margin:8px 0}
.galeria.grande{grid-template-columns:repeat(auto-fill,minmax(200px,1fr))}
figure.cap{margin:0;background:var(--surface);border:1px solid var(--line);border-radius:10px;overflow:hidden;cursor:zoom-in}
figure.cap img,figure.cap video{width:100%;height:260px;object-fit:contain;object-position:top;background:var(--na-soft);display:block}
figure.cap figcaption{font-size:12px;padding:6px 8px;color:var(--muted)}
figure.cap figcaption b{color:var(--ink)}
figure.cap .falta{height:260px;display:flex;align-items:center;justify-content:center;text-align:center;padding:10px;color:var(--muted);font-size:12px;background:var(--na-soft)}
.tag{display:inline-block;border:1px solid var(--line);border-radius:6px;padding:0 6px;font-size:11.5px;margin:1px 2px 1px 0;color:var(--muted)}
.tag.web{border-color:#6c8ebf}.tag.and{border-color:#3ddc84}.tag.ios{border-color:#999}
#lb{position:fixed;inset:0;background:rgba(0,0,0,.85);display:none;align-items:center;justify-content:center;z-index:50;flex-direction:column;gap:8px}
#lb.on{display:flex}#lb img,#lb video{max-width:94vw;max-height:86vh;border-radius:8px;background:#fff}
#lb p{color:#fff;font-size:13px;margin:0;max-width:90vw;text-align:center}
.muted{color:var(--muted)}code{font-size:12.5px}
.trio{background:var(--surface);border:1px solid var(--line);border-left:4px solid var(--ok);border-radius:10px;margin:10px 0;padding:10px 12px}
.trio.abaixo{border-left-color:var(--fail)}
.trio-cab{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:8px;font-size:13.5px}
.nota{font-weight:700;border-radius:999px;padding:1px 10px}.nota.ok{background:var(--ok-soft);color:var(--ok)}.nota.abaixo{background:var(--fail-soft);color:var(--fail)}.nota.excecao{background:#fff3d6;color:#7a5200}.trio.excecao{border-left-color:#c58a00}
.barra{position:relative;display:inline-block;width:140px;height:8px;border-radius:99px;background:var(--na-soft)}
.barra i{position:absolute;left:0;top:0;bottom:0;border-radius:99px;background:var(--brand)}
.barra em{position:absolute;top:-3px;bottom:-3px;width:2px;background:var(--ink)}
.regs{font-size:12.5px;margin:-2px 0 8px}.reg{display:inline-block;border-radius:6px;padding:1px 8px;margin:2px 4px 0 0;border:1.5px solid}
.reg.a-mais{border-color:#1f6feb;color:#1f6feb}.reg.faltando{border-color:#d97706;color:#b45309}.reg.tom-diferente{border-color:#8250df;color:#8250df}
.trio-imgs{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.trio-imgs figure.cap img{height:340px}
.testes li{font-size:12.5px}.testes li.falhou{color:var(--fail)}.testes li.pulou{color:var(--warn)}
"""

JS_DEV = r"""
const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)];
$$('.tabs button').forEach(b=>b.onclick=()=>{$$('.tabs button').forEach(x=>x.classList.toggle('on',x===b));$$('section.aba').forEach(s=>s.classList.toggle('on',s.id===b.dataset.aba));history.replaceState(null,'','#'+b.dataset.aba)});
const h=location.hash.slice(1);if(h){const b=$(`.tabs button[data-aba="${h}"]`);if(b)b.click();else{const t=document.getElementById(h);if(t){$('.tabs button[data-aba="rfs"]').click();t.open=true;t.scrollIntoView()}}}
function filtrar(){const q=($('#q')||{}).value?.toLowerCase()||'';const v=($('.filtros button.on[data-v]')||{}).dataset?.v||'todos';
 $$('details.rf').forEach(d=>{const okv=v==='todos'||d.dataset.v===v;const okq=!q||d.textContent.toLowerCase().includes(q);d.style.display=okv&&okq?'':'none'})}
$$('.filtros button[data-v]').forEach(b=>b.onclick=()=>{$$('.filtros button[data-v]').forEach(x=>x.classList.toggle('on',x===b));filtrar()});
const q=$('#q');if(q)q.oninput=filtrar;
function filtrarGal(){const p=($('.filtros button.on[data-p]')||{}).dataset?.p||'todas';$$('#galeria figure.cap').forEach(f=>f.style.display=p==='todas'||f.dataset.p===p?'':'none')}
$$('.filtros button[data-p]').forEach(b=>b.onclick=()=>{$$('.filtros button[data-p]').forEach(x=>x.classList.toggle('on',x===b));filtrarGal()});
function filtrarDesign(){const v=($('.filtros button.on[data-dp]')||{}).dataset?.dp||'todas';$$('#trios .trio').forEach(t=>t.style.display=v==='todas'||t.dataset.p===v||(v==='abaixo'&&t.dataset.st==='abaixo')?'':'none')}
$$('.filtros button[data-dp]').forEach(b=>b.onclick=()=>{$$('.filtros button[data-dp]').forEach(x=>x.classList.toggle('on',x===b));filtrarDesign()});
const lb=$('#lb');
document.addEventListener('click',e=>{const f=e.target.closest('figure.cap');if(!f||!f.dataset.src)return;
 const v=f.dataset.tipo==='video';lb.innerHTML=(v?`<video src="${f.dataset.src}" controls autoplay></video>`:`<img src="${f.dataset.src}">`)+`<p>${f.dataset.leg}</p>`;lb.classList.add('on')});
lb.onclick=e=>{if(e.target===lb){lb.classList.remove('on');lb.innerHTML=''}};
document.addEventListener('keydown',e=>{if(e.key==='Escape'){lb.classList.remove('on');lb.innerHTML=''}});
"""


CAPS_ARQ: dict = {}


def figura(c: dict, href: str) -> str:
    leg = f"{c['tela']}{(' · ' + c['estado']) if c.get('estado') else ''} · {ROTULO_PLAT.get(c['plataforma'], c['plataforma'])}" \
          f"{(' · ' + c['tamanho']) if c.get('tamanho') else ''}"
    desc = c.get("descricao", "")
    dados = c.get("dados", "")
    titulo = f"{leg} — {desc} ({', '.join(c.get('rfs', []))}; {c.get('sha', '')}{'; ' + dados if dados else ''})"
    if c["tipo"] == "video":
        poster = re.sub(r"\.(webm|mp4|mov)$", ".png", href)
        tem_poster = re.sub(r"\.(webm|mp4|mov)$", ".png", c["arquivo"]) in CAPS_ARQ
        midia = (f'<video src="{esc(href)}" poster="{esc(poster)}" muted preload="none"></video>' if tem_poster
                 else f'<video src="{esc(href)}#t=1" muted preload="metadata"></video>')
    else:
        midia = f'<img loading="lazy" src="{esc(href)}" alt="{esc(leg)}" onerror="this.outerHTML=\'<div class=falta>arquivo não incluído nesta publicação (capturado em outra máquina):<br>{esc(c["arquivo"])}</div>\'">'
    return (f'<figure class="cap" data-p="{esc(c["plataforma"])}" data-src="{esc(href)}" data-tipo="{c["tipo"]}" data-leg="{esc(titulo)}">'
            f'{midia}<figcaption><b>{esc(leg)}</b>{" ▶ vídeo" if c["tipo"] == "video" else ""}<br>{esc(desc)}</figcaption></figure>')


def dot(st: str) -> str:
    return f'<span class="dot {st}" title="{ {OK: "ok", AVISO: "parcial", FALHA: "falta", NA: "não se aplica", ADIADO: "adiado por decisão"}[st] }"></span>'


def rotulo_ver(r: dict) -> str:
    """Veredito como aparece no relatório: o adiamento fica à vista, com a decisão."""
    if r["veredito"] == "adiado":
        return f'adiado ({r["adiamento"]["decisao"]})'
    return r["veredito"]


def classe_ver(v: str) -> str:
    return {"completo": "completo", "parcial": "parcial", "adiado": "adiado"}.get(v, "nao")


def html_relatorio(d: dict, saida_dir: str, midia_rel: str) -> str:
    mod = d["modulo"]
    res = d["resumo"]
    caps_por_arq = {c["arquivo"]: c for c in d["capturas"]}
    # A captura de outro módulo abre pela pasta de lá; na publicação, todas ficam juntas em `midia/` e `design/`.
    pasta_de = lambda c, rel: f"../{c['modulo']}/{rel}" if c.get("modulo") and rel.startswith(LOCAL) else rel
    CAPS_ARQ.clear()
    CAPS_ARQ.update(caps_por_arq)
    href = lambda c: f'{pasta_de(c, midia_rel)}/{c["arquivo"]}'
    design_rel = midia_rel[: -len("midia")] + "design" if midia_rel.endswith("midia") else "design"
    ader = d.get("aderencia") or {"limiar": 0.75, "comparacoes": []}
    cmp_arq = {c["arquivo"]: c for c in ader["comparacoes"]}
    n_ok_d = sum(1 for c in ader["comparacoes"] if c.get("status") == "ok")
    n_exc_d = sum(1 for c in ader["comparacoes"] if c.get("status") == "excecao")
    media_d = (sum(c["aderencia"] for c in ader["comparacoes"]) / len(ader["comparacoes"])) if ader["comparacoes"] else 0

    def trio(c: dict) -> str:
        """Protótipo × implementação × diferenças, com a nota de aderência."""
        impl = caps_por_arq.get(c["arquivo"], {"arquivo": c["arquivo"], "tipo": "imagem", "tela": c["tela"], "plataforma": c["plataforma"]})
        cls = c.get("status") or ("ok" if c["aderencia"] >= ader["limiar"] else "abaixo")
        leg = f"{c['tela']} · {c.get('estado', '')} · {ROTULO_PLAT.get(c['plataforma'], c['plataforma'])} · {c.get('tamanho', '')}"
        def fig(src, rot):
            return (f'<figure class="cap" data-src="{esc(src)}" data-tipo="imagem" data-leg="{esc(rot + " — " + leg)}">'
                    f'<img loading="lazy" src="{esc(src)}" alt="{esc(rot)}" onerror="this.outerHTML=\'<div class=falta>arquivo não incluído nesta publicação</div>\'">'
                    f'<figcaption><b>{esc(rot)}</b></figcaption></figure>')
        return (f'<div class="trio {cls}" data-p="{esc(c["plataforma"])}" data-st="{cls}"><div class="trio-cab"><b>{esc(leg)}</b>'
                f'<span class="nota {cls}">{c["aderencia"]:.0%}</span>'
                + (f'<span class="nota excecao">aceita por exceção ({esc(c["excecao"])})</span>' if c.get("excecao") else "")
                + (f'<span class="nota abaixo">perdeu a exceção {esc(c["excecao_invalida"])}</span>' if c.get("excecao_invalida") else "")
                + f'<span class="barra"><i style="width:{c["aderencia"] * 100:.0f}%"></i><em style="left:{ader["limiar"] * 100:.0f}%"></em></span>'
                f'<span class="muted">estrutura {c["ssim"]:.0%} · layout {c.get("layout", 0):.0%} · cor {c["cor"]:.0%} · <a href="{esc(rr.rel_link(c["prototipo"], saida_dir))}?state={esc(c.get("estado", ""))}&amp;size={esc(c.get("tamanho", ""))}">protótipo</a></span></div>'
                + (f'<div class="regs">Divergências localizadas: ' + "".join(f'<span class="reg {esc(g["tipo"].replace(" ", "-"))}">{esc(g["tipo"])} · {g["area"]:.0%} da tela · a {g["y"]:.0%} do topo</span>' for g in c["regioes"]) + '</div>' if c.get("regioes") else '')
                + f'<div class="trio-imgs">{fig(pasta_de(c, design_rel) + "/" + c["prototipo_img"], "Protótipo (05-design)")}'
                f'{fig(href(c), "Implementação")}{fig(pasta_de(c, design_rel) + "/" + c["diff_img"], "Diferenças (azul: a mais · laranja: faltando · roxo: fundo de outro tom)")}</div></div>')
    chaves = [c["chave"] for c in d["rfs"][0]["checks"]] if d["rfs"] else []
    rot_curto = {"requisito": "Requisito", "specs": "Specs", "registro": "Registro", "criterios": "Critérios",
                 "status_teste": "Status", "base": "Base", "execucao": "Testes", "visual": "Capturas", "design": "Design"}

    out = [f'<div class="wrap"><div class="top"><h1>Auditoria de desenvolvimento — {esc(mod)}</h1>',
           f'<p>Gerada em {esc(d["gerado_em"].replace("T", " "))} no commit <code>{esc(d["sha"])}</code>. '
           f'Por RF e por história: requisito, specs, registro de validação, testes executados e capturas.</p>',
           f'<p class="muted">Ferramenta: <code>{PASTA}/_ferramentas/auditoria_dev.py</code> · critérios em '
           f'<code>{PASTA}/README.md</code> · ADR-0043.</p></div>']
    tot_t = {"passou": sum(s["passou"] for s in d["suites"]), "falhou": sum(s["falhou"] for s in d["suites"]),
             "pulou": sum(s["pulou"] for s in d["suites"])}
    por_plat = {p: sum(1 for c in d["capturas"] if c["plataforma"] == p) for p in ROTULO_PLAT}
    out.append('<div class="kpis">'
               f'<div class="kpi"><b>{res["completos"]}/{res["total"]}</b><span>RFs com desenvolvimento completo</span></div>'
               + (f'<div class="kpi"><b>{res["adiados"]}</b><span>RFs adiados com decisão registrada</span></div>' if res.get("adiados") else '') +
               f'<div class="kpi"><b>{res["parciais"]}</b><span>RFs parciais</span></div>'
               f'<div class="kpi"><b>{res["nao_iniciados"]}</b><span>RFs não iniciados</span></div>'
               f'<div class="kpi"><b>{res["cenarios_ok"]}/{res["cenarios"]}</b><span>cenários Gherkin com teste passando em todas as plataformas</span></div>'
               f'<div class="kpi"><b>{tot_t["passou"]}</b><span>testes passaram ({tot_t["falhou"]} falharam, {tot_t["pulou"]} pulados) em {len(d["suites"])} suítes</span></div>'
               f'<div class="kpi"><b>{n_ok_d}/{len(ader["comparacoes"])}</b><span>capturas aprovadas contra o protótipo: aderência ≥ {ader["limiar"]:.0%} e sem divergência localizada (média {media_d:.0%})'
               + (f'; {n_exc_d} aceita(s) por exceção' if n_exc_d else '') + '</span></div>'
               f'<div class="kpi"><b>{len(d["capturas"])}</b><span>capturas e vídeos ({", ".join(f"{ROTULO_PLAT[p]} {por_plat[p]}" for p in ROTULO_PLAT)})</span></div>'
               '</div>')
    out.append('<nav class="tabs"><button class="on" data-aba="matriz">Visão geral</button><button data-aba="rfs">RFs e histórias</button>'
               '<button data-aba="galeria-aba">Capturas e vídeos</button><button data-aba="design">Design × implementação</button><button data-aba="testes">Execuções de teste</button>'
               '<button data-aba="como">Como ler</button></nav>')

    # --- Visão geral
    out.append('<section class="aba on" id="matriz"><h2>O que falta, por verificação</h2><table class="mx"><tr><th>Verificação</th>'
               '<th class="c">ok</th><th class="c">parcial</th><th class="c">falta</th><th class="c">adiado</th><th class="c">n/a</th></tr>')
    for k, v in res["por_check"].items():
        out.append(f'<tr><td>{esc(v["rotulo"])}</td><td class="c">{v[OK]}</td><td class="c">{v[AVISO]}</td><td class="c">{v[FALHA]}</td><td class="c">{v.get(ADIADO, 0)}</td><td class="c">{v[NA]}</td></tr>')
    if d.get("capacidades"):
        out.append('</table><h2>O que falta, por capacidade</h2><table class="mx"><tr><th>Capacidade</th><th class="c">RFs completos</th>'
                   '<th class="c">Itens que faltam no portão de qualidade</th></tr>')
        out += [f'<tr><td><code>{esc(c["id"])}</code></td><td class="c">{c["completos"]}/{c["total"]}</td><td class="c">{c["faltam"]}</td></tr>'
                for c in d["capacidades"]]
    out.append('</table><h2>Matriz RF × verificação</h2><table class="mx"><tr><th>RF</th><th>Título</th><th>Veredito</th>')
    out += [f'<th class="c">{rot_curto.get(k, k)}</th>' for k in chaves]
    out.append('<th>Status de teste</th><th class="c">Cenários</th><th class="c">Capturas</th></tr>')
    cap_atual = None
    for r in d["rfs"]:
        if r["capacidade"] != cap_atual:
            cap_atual = r["capacidade"]
            out.append(f'<tr><th colspan="{len(chaves) + 6}">{esc(cap_atual)}</th></tr>')
        cok = sum(1 for c in r["cenarios"] if c["status"] == OK)
        out.append(f'<tr><td><a href="#{r["id"]}" onclick="$(\'.tabs button[data-aba=rfs]\').click();document.getElementById(\'{r["id"]}\').open=true">'
                   f'<code>{r["id"]}</code></a></td><td>{esc(r["titulo"])}</td><td><span class="ver {classe_ver(r["veredito"])}">{esc(rotulo_ver(r))}</span></td>')
        out += [f'<td class="c">{dot(c["status"])}</td>' for c in r["checks"]]
        out.append(f'<td>{esc(r["status_teste"])}</td><td class="c">{cok}/{len(r["cenarios"])}</td><td class="c">{len(r["capturas"])}</td></tr>')
    out.append('</table></section>')

    # --- RFs e histórias
    out.append('<section class="aba" id="rfs"><div class="filtros"><input id="q" placeholder="Filtrar por ID, título, tela, teste…">'
               '<button class="on" data-v="todos">Todos</button><button data-v="completo">Completos</button>'
               '<button data-v="parcial">Parciais</button>'
               + ('<button data-v="adiado">Adiados</button>' if res.get("adiados") else '')
               + '<button data-v="não iniciado">Não iniciados</button></div>')
    cap_atual = None
    for r in d["rfs"]:
        if r["capacidade"] != cap_atual:
            cap_atual = r["capacidade"]
            out.append(f'<h2>{esc(cap_atual)}</h2>')
        out.append(f'<details class="rf" id="{r["id"]}" data-v="{esc(r["veredito"])}"><summary><span class="ver {classe_ver(r["veredito"])}">{esc(rotulo_ver(r))}</span>'
                   f'<span class="id">{r["id"]}</span><span>{esc(r["titulo"])}</span>'
                   f'<span class="muted" style="margin-left:auto">{" ".join(dot(c["status"]) for c in r["checks"])}</span></summary><div class="corpo">')
        # história (só o parágrafo "Como… quero… para…")
        hist = r["historia"]
        m = re.search(r"\*\*Como\*\*.*?(?:\n\n|$)", hist, re.S)
        if m:
            out.append(f'<div class="historia">{rr.md_html(m.group(0), "", saida_dir)}</div>')
        out.append('<div class="grid2"><div><h3>Evidências de que o desenvolvimento está completo</h3><ul class="checks">')
        for c in r["checks"]:
            out.append(f'<li>{dot(c["status"])}<span>{esc(c["rotulo"])}<small>{rr.md_inline(esc(c["detalhe"]), {"fonte": "", "saida": saida_dir}) if c["detalhe"] else ""}</small></span></li>')
        out.append('</ul></div><div><h3>Componentes e specs</h3><table class="mx"><tr><th>Componente</th><th>Spec</th><th>Testes executados</th></tr>')
        for s in r["specs"]:
            ts = r["testes"].get(s["componente"], [])
            ok_t = sum(1 for t in ts if t["status"] == "passou")
            link = rr.rel_link(s["caminho"], saida_dir)
            out.append(f'<tr><td>{esc(ROTULO_COMP.get(s["componente"], s["componente"]))}</td><td><a href="{esc(link)}">{esc(s["status"])}</a></td>'
                       f'<td>{f"{ok_t}/{len(ts)} passaram" if ts else "sem resultado nesta auditoria"}</td></tr>')
        out.append('</table>')
        if r["registro"]:
            out.append(f'<p>Registro: <a href="{esc(rr.rel_link(r["registro"], saida_dir))}"><code>{esc(os.path.basename(r["registro"]))}</code></a> · '
                       f'status <b>{esc(r["status_teste"])}</b></p>')
            if r["execucoes"]:
                out.append('<table class="mx"><tr><th>Execução</th><th>Data</th><th>SHA</th><th>Onde</th><th>Resultado</th><th>Evidência</th></tr>')
                for e in r["execucoes"]:
                    out.append(f'<tr><td>{esc(e["id"])}</td><td>{esc(e["data"])}</td><td><code>{esc(e["sha"])}</code></td><td>{esc(e["onde"])}</td>'
                               f'<td>{esc(e["resultado"])}</td><td>{esc(e["evidencia"])}</td></tr>')
                out.append('</table>')
        out.append('</div></div>')
        # casos de teste por camada (tabela do RF × evidência encontrada)
        if r.get("casos_tabela"):
            out.append('<h3>Casos de teste por camada</h3><table class="mx"><tr><th>Caso</th>'
                       + "".join(f"<th>{esc(rr.ROTULO_CAMADA[c])}</th>" for c in rr.CAMADAS) + "</tr>")
            for ct_l in r["casos_tabela"]:
                cels = "".join("<td>" + (" ".join(f'<span class="tag {esc(ab)}">{"✓" if ok_ else "✗"} {esc(ab)}</span>' for ab, ok_ in ct_l["camadas"].get(c, [])) or "—") + "</td>"
                               for c in rr.CAMADAS)
                out.append(f'<tr><td><b>{esc(ct_l["caso"])}</b> {esc(ct_l["titulo"][:70])}</td>{cels}</tr>')
            out.append('</table>')
        # cenários
        out.append(f'<h3>Critérios de aceite ({sum(1 for c in r["cenarios"] if c["status"] == OK)}/{len(r["cenarios"])} completos)</h3>')
        for c in r["cenarios"]:
            out.append(f'<details class="cen"><summary>{dot(c["status"])} <b>{c["id"]}</b> {esc(c["titulo"])}</summary><pre>{esc(c["gherkin"])}</pre>')
            if c["linhas"]:
                out.append('<table class="mx"><tr><th>Componente</th><th>Nível</th><th>Teste</th><th>Onde</th><th>Execução</th><th>Resultado</th></tr>')
                for l in c["linhas"]:
                    out.append(f'<tr><td>{esc(l["componente"])}</td><td>{esc(l["nivel"])}</td><td><code>{esc(l["teste"].strip("`"))}</code></td>'
                               f'<td>{esc(l["onde"])}</td><td>{esc(l["execucao"])}</td><td>{esc(l["resultado"] or "sem teste")}</td></tr>')
                out.append('</table>')
            else:
                out.append('<p class="muted">Sem linha no registro de validação.</p>')
            if c["capturas"]:
                out.append('<div class="galeria">' + "".join(figura(caps_por_arq[a], href(caps_por_arq[a])) for a in c["capturas"] if a in caps_por_arq) + '</div>')
            out.append('</details>')
        # testes executados
        if r["testes"]:
            out.append('<h3>Testes executados que citam o RF</h3>')
            for comp, ts in r["testes"].items():
                out.append(f'<p><b>{esc(ROTULO_COMP.get(comp, comp))}</b> — {sum(1 for t in ts if t["status"] == "passou")}/{len(ts)} passaram</p><ul class="testes">')
                out += [f'<li class="{t["status"]}">{"✓" if t["status"] == "passou" else ("✗" if t["status"] == "falhou" else "–")} {esc(t["nome"])}</li>' for t in ts]
                out.append('</ul>')
        # aderência ao design
        if r.get("design"):
            out.append(f'<h3>Design × implementação ({len(r["design"])}; limiar {ader["limiar"]:.0%})</h3>'
                       + "".join(trio(cmp_arq[a]) for a in r["design"] if a in cmp_arq))
        # capturas do RF
        caps = [caps_por_arq[a] for a in r["capturas"] if a in caps_por_arq]
        out.append(f'<h3>Capturas e vídeos ({len(caps)})</h3>')
        if caps:
            out.append('<div class="galeria">' + "".join(figura(c, href(c)) for c in caps) + '</div>')
        else:
            out.append('<p class="muted">Nenhuma captura ligada a este RF.</p>')
        out.append('</div></details>')
    out.append('</section>')

    # --- Galeria
    out.append('<section class="aba" id="galeria-aba"><div class="filtros"><button class="on" data-p="todas">Todas</button>'
               + "".join(f'<button data-p="{p}">{r}</button>' for p, r in ROTULO_PLAT.items()) + '</div>')
    amb = d.get("ambiente") or {}
    if amb:
        out.append('<p class="muted">' + " · ".join(f"<b>{esc(ROTULO_PLAT.get(k, k))}</b>: {esc(v)}" for k, v in amb.items()) + '</p>')
    telas = sorted({c["tela"] for c in d["capturas"]})
    out.append('<div id="galeria">')
    for t in telas:
        cs = [c for c in d["capturas"] if c["tela"] == t]
        rfs_t = sorted({x for c in cs for x in c.get("rfs", [])})
        out.append(f'<h3>{esc(t)} <span class="muted" style="font-weight:400;font-size:13px">{esc(", ".join(rfs_t))}</span></h3>'
                   f'<div class="galeria grande">' + "".join(figura(c, href(c)) for c in cs) + '</div>')
    faltam = [(c, p) for c in d["roteiro"] for p in c.get("plataformas", [])
              if not any(x.get("roteiro") == c["id"] and x["plataforma"] == p and x.get("modulo") == c.get("modulo") for x in d["capturas"])]
    if faltam:
        out.append(f'<h3>Previstas no roteiro e ainda não capturadas ({len(faltam)})</h3><table class="mx"><tr><th>Captura</th><th>Plataforma</th><th>Tela</th><th>RFs</th></tr>')
        out += [f'<tr><td>{esc(c["id"])}</td><td>{esc(ROTULO_PLAT.get(p, p))}</td><td>{esc(c.get("tela", ""))}</td><td>{esc(", ".join(c.get("rfs", [])))}</td></tr>' for c, p in faltam]
        out.append('</table>')
    out.append('</div></section>')

    # --- Design × implementação
    out.append(f'<section class="aba" id="design"><h2>Aderência ao protótipo aprovado</h2>'
               f'<p>Cada captura da implementação ao lado do protótipo de <code>05-design/telas</code> no mesmo estado, tamanho e tema, '
               f'com o mapa de diferenças (vermelho: regiões que divergem; retângulos: divergências localizadas). Uma captura passa com aderência de pelo menos <b>{ader["limiar"]:.0%}</b> '
               f'<b>e</b> sem divergência localizada (componente a mais, faltando ou fundo de outro tom em área ≥ 2% da tela), porque a média dilui um componente inteiro. Limiar '
               f'(<code>aderencia_minima</code> na <code>config.json</code> do módulo). {n_ok_d} de {len(ader["comparacoes"])} aprovadas; média {media_d:.0%}.</p>'
               f'<p class="muted">Método: {esc(ader.get("metodo", ""))}. Gerado por <code>{PASTA}/_ferramentas/comparar-design.cjs</code>.</p>'
               '<div class="filtros"><button class="on" data-dp="todas">Todas</button>'
               + "".join(f'<button data-dp="{p}">{r}</button>' for p, r in ROTULO_PLAT.items())
               + '<button data-dp="abaixo">Reprovadas</button></div><div id="trios">')
    if not ader["comparacoes"]:
        out.append('<p class="muted">Sem comparações: rode <code>comparar-design.cjs &lt;modulo&gt;</code>.</p>')
    for c in sorted(ader["comparacoes"], key=lambda x: (x["aderencia"], x["arquivo"])):
        out.append(trio(c))
    out.append('</div></section>')

    # --- Execuções
    out.append('<section class="aba" id="testes"><h2>Suítes executadas para esta auditoria</h2><table class="mx"><tr><th>Componente</th><th>Suíte</th>'
               '<th class="c">Passou</th><th class="c">Falhou</th><th class="c">Pulou</th><th>Commit</th><th>Quando</th><th>Máquina</th></tr>')
    for s in d["suites"]:
        out.append(f'<tr><td>{esc(ROTULO_COMP.get(s["componente"], s["componente"]))}</td><td>{esc(s["nome"])}</td><td class="c">{s["passou"]}</td>'
                   f'<td class="c">{s["falhou"]}</td><td class="c">{s["pulou"]}</td><td><code>{esc(s.get("sha", ""))}</code></td>'
                   f'<td>{esc(s.get("data", "").replace("T", " "))}</td><td>{esc(s.get("maquina", ""))}</td></tr>')
    if not d["suites"]:
        out.append('<tr><td colspan="8" class="muted">Nenhum resultado em <code>_local/testes</code>: rode <code>auditoria_dev.py testes &lt;modulo&gt; --executar</code>.</td></tr>')
    out.append('</table><p class="muted">Os XML JUnit ficam em <code>_local/testes/</code> (fora do git) e seguem como anexo do PR. '
               'Um teste conta para o RF quando cita o ID no nome (<code>[RF-…]</code>), como pede <code>06-qualidade/validacoes</code>.</p></section>')

    # --- Como ler
    out.append('<section class="aba" id="como"><h2>Como ler</h2><p>Um RF tem o <b>desenvolvimento completo</b> quando todas as verificações estão ok:</p><ol>'
               '<li><b>Requisito</b>: a auditoria de requisitos (10-revisoes-de-requisitos) não aponta falha.</li>'
               '<li><b>Specs</b>: a spec de cada componente em 11-especificacoes está <code>implementada</code>.</li>'
               '<li><b>Registro</b>: o registro em 06-qualidade/validacoes passa no <code>validacao.py verificar</code>.</li>'
               '<li><b>Critérios</b>: cada cenário Gherkin tem, em cada componente do RF, uma linha no registro com teste e resultado <code>passou</code> (ou <code>N/A — motivo</code>). Linha que não existe conta como falta.</li>'
               '<li><b>Status</b>: <code>status_teste</code> é <code>automatizado</code> ou acima.</li>'
               '<li><b>Base</b>: a base validada está fechada e nada mudou depois (sem ⚠ revalidar).</li>'
               '<li><b>Testes</b>: nesta auditoria, os testes que citam o RF rodaram em cada componente e passaram.</li>'
               '<li><b>Capturas</b>: cada tela do RF tem captura em cada plataforma de interface do RF.</li>'
               f'<li><b>Design</b>: cada captura tem aderência ao protótipo aprovado de pelo menos {ader["limiar"]:.0%} '
               '(só regiões com conteúdo: 50% estrutura, 30% layout, 20% cor) e nenhuma divergência localizada.</li></ol>'
               '<p>Verde: ok · amarelo: parcial · vermelho: falta · cinza: não se aplica · ocre: adiado. “Não iniciado”: sem registro e sem teste executado.</p>'
               '<p><b>Adiado (DEC-NNN)</b>: o responsável adiou uma verificação do RF até um gatilho (por exemplo, a tela depende de outro módulo) e todo o resto está provado. '
               'O RF não conta como completo nem como parcial e não bloqueia o gate. '
               'O adiamento fica na <code>config.json</code> do módulo (<code>adiamentos</code>) e só vale com a decisão registrada. '
               '<code>telas_por_plataforma</code> diz em que plataformas uma tela existe; nas outras a captura não é cobrada.</p>'
               '<p>As capturas vêm do roteiro versionado (<code>roteiro-de-captura.json</code>) e do manifesto (<code>capturas.json</code>), '
               'com o commit e os dados usados. Dados sempre sintéticos.</p></section>')
    out.append('<div id="lb"></div></div>')
    return rr.pagina(f"Auditoria de desenvolvimento — {mod}", "".join(out), rr.CSS_REV.split(".layout")[0] + CSS_DEV, JS_DEV)


def atualizar_readme(mod: str, d: dict, html_p: str) -> None:
    p = f"{pasta_mod(mod)}/README.md"
    hist = ler_json(f"{pasta_mod(mod)}/historico.json", [])
    hist = [h for h in hist if h["data"] != hoje()] + [{
        "data": hoje(), "sha": d["sha"], "completos": d["resumo"]["completos"], "adiados": d["resumo"].get("adiados", 0),
        "total": d["resumo"]["total"],
        "cenarios_ok": d["resumo"]["cenarios_ok"], "cenarios": d["resumo"]["cenarios"], "capturas": len(d["capturas"]),
        "relatorio": os.path.basename(html_p)}]
    gravar_json(f"{pasta_mod(mod)}/historico.json", hist)
    linhas = ["---", f"id: AUD-DEV-{mod}", "status: gerado", f"deriva_de: [{PASTA}/README.md, 06-qualidade/validacoes/{mod}, 11-especificacoes/{mod}]",
              f"atualizado: {hoje()}", "---", "", f"# Auditoria de desenvolvimento — {mod}", "",
              f"Gerado por `auditoria_dev.py auditar {mod}` (não edite à mão). Processo e critérios: [`{PASTA}`](../README.md).", "",
              "| Data | Commit | RFs completos | Cenários ok | Capturas | Relatório |", "|---|---|---|---|---|---|"]
    for h in sorted(hist, key=lambda x: x["data"], reverse=True):
        adiados = f" (+{h['adiados']} adiado)" if h.get("adiados") else ""
        linhas.append(f"| {h['data']} | `{h['sha']}` | {h['completos']}/{h['total']}{adiados} | {h['cenarios_ok']}/{h['cenarios']} | {h['capturas']} | "
                      f"[{h['relatorio']}]({h['relatorio']}) |")
    linhas += ["", "Arquivos: `config.json` (suítes de teste), `roteiro-de-captura.json` (o que capturar), `capturas.json` (manifesto do que foi capturado), "
               "`historico.json`. As imagens ficam em `my-family-pal-screenshots/` (DEC-602) e o XML de testes em `_local/`, tudo fora do git (ADR-0043).", ""]
    rr.escrever(p, "\n".join(linhas))


def o_que_falta(d: dict) -> list[str]:
    """Uma linha por verificação que impede um RF de estar completo (e os adiamentos, à parte)."""
    out = []
    for r in d["rfs"]:
        if r["veredito"] in ("completo", "adiado"):
            continue
        for c in r["checks"]:
            if c["status"] in (AVISO, FALHA):
                out.append(f"{r['id']}: {c['rotulo']} — {c['detalhe']}")
    return out


def imprimir_o_que_falta(d: dict) -> None:
    for e in d.get("config_erros", []):
        print(f"  ✗ {e}")
    falta = o_que_falta(d)
    if falta:
        print(f"  O que falta para o módulo fechar ({len(falta)}):")
        for f in falta:
            print(f"    - {f[:260]}")
    for r in d["rfs"]:
        if r["veredito"] == "adiado":
            print(f"  ~ {r['id']}: adiado ({r['adiamento']['decisao']}; retoma em: {r['adiamento']['gatilho']})")


def cmd_auditar(a) -> None:
    mod = rr.resolver_modulo(a.modulo)
    d = coletar(mod)
    d["capacidades"] = resumo_por_capacidade(mod, d)
    saida = pasta_mod(mod)
    for m in {mod, *(c["modulo"] for c in d["capturas"] if c.get("modulo"))}:
        for tipo in TIPOS_IMAGENS:
            pasta_imagens(m, tipo)   # the report opens the images through the links in _local/
    html_p = f"{saida}/{hoje()}-auditoria-dev.html"
    rr.escrever(html_p, html_relatorio(d, saida, f"{LOCAL}/midia"))
    leve = copy.deepcopy({k: v for k, v in d.items() if k not in ("roteiro",)})
    for r in leve["rfs"]:
        r.pop("historia", None)
        for c in r["cenarios"]:
            c.pop("gherkin", None)
    gravar_json(f"{saida}/{hoje()}-auditoria-dev.json", leve)
    atualizar_readme(mod, d, html_p)
    res = d["resumo"]
    print(f"Auditoria de desenvolvimento — {mod} ({d['sha']})")
    print(f"  RFs completos: {res['completos']}/{res['total']}" + (f" · adiados com decisão: {res['adiados']}" if res.get("adiados") else "")
          + f" · parciais: {res['parciais']} · não iniciados: {res['nao_iniciados']}")
    print(f"  Cenários com teste passando em todas as plataformas: {res['cenarios_ok']}/{res['cenarios']}")
    ad = d["aderencia"]
    print(f"  Suítes: {len(d['suites'])} · capturas: {len(d['capturas'])} · aderência ao design ≥ {ad['limiar']:.0%}: "
          f"{sum(1 for c in ad['comparacoes'] if c['status'] == 'ok')}/{len(ad['comparacoes'])} aprovadas")
    for k, v in res["por_check"].items():
        print(f"  - {v['rotulo']}: ok {v[OK]} · parcial {v[AVISO]} · falta {v[FALHA]} · adiado {v.get(ADIADO, 0)} · n/a {v[NA]}")
    print("  Por capacidade (portão de qualidade, ADR-0081):")
    for c in d["capacidades"]:
        print(f"  - {c['id']}: {c['completos']} de {c['total']} RFs completos, " + (f"faltam {c['faltam']} itens" if c["faltam"] else "passa no portão"))
    imprimir_o_que_falta(d)
    print(f"\nRelatório: {html_p}")
    print(f"Imagens: {os.path.dirname(pasta_imagens(mod, 'midia'))}")
    if a.publicar:
        dest = os.path.abspath(a.publicar)
        os.makedirs(os.path.join(dest, "midia"), exist_ok=True)
        with open(os.path.join(dest, "index.html"), "w", encoding="utf-8") as f:
            pub = html_relatorio(d, saida, "midia")
            busca = ("Relatório de auditoria de desenvolvimento de um módulo do app: por requisito funcional e história de usuário, "
                     "mostra se a implementação está completa, com specs, registro de validação, testes executados e uma galeria de "
                     "capturas e vídeos por tela e plataforma. Matriz de rastreabilidade com semáforo por verificação.")
            f.write(pub.replace("</title>", f'</title><meta name="claude:search" content="{esc(busca)}">', 1))
        n = 0
        for c in d["capturas"]:
            src = caminho_midia(c.get("modulo", mod), c["arquivo"])
            if os.path.exists(src):
                shutil.copy2(src, os.path.join(dest, "midia", c["arquivo"]))
                n += 1
        os.makedirs(os.path.join(dest, "design"), exist_ok=True)
        for c in d["aderencia"]["comparacoes"]:
            for k in ("prototipo_img", "diff_img"):
                src = os.path.join(pasta_imagens(c.get("modulo", mod), "design"), c[k])
                if os.path.exists(src):
                    shutil.copy2(src, os.path.join(dest, "design", c[k]))
        print(f"Publicação: {dest}/index.html + {n} mídia(s) em midia/ + comparações em design/")


# ------------------------------------------------------------------ portões de código e de qualidade (ADR-0044, ADR-0081)

RAIZ_COMP = {"app-android": "codigo/apps/app-android", "app-ios": "codigo/apps/app-ios", "web-app": "codigo/apps/web-app",
             "landing-page": "codigo/apps/landing-page", "web-admin-app": "codigo/apps/web-admin-app",
             "api-agente": "codigo/servicos/api-agente", "mcp-membros": "codigo/servicos/mcp-membros",
             "mcp-backoffice": "codigo/servicos/mcp-backoffice"}
RAIZ_PLAT = {"web": ["codigo/apps/web-app", "codigo/pacotes/ui-web"], "and": ["codigo/apps/app-android"],
             "ios": ["codigo/apps/app-ios"]}
RAIZ_ADMIN = [RAIZ_COMP["web-admin-app"], "codigo/pacotes/ui-web"]   # fora de RAIZ_PLAT: mudar o backoffice não envelhece captura do web-app
# Onde ficam os módulos de cliente de cada plataforma. Um módulo não importa outro (03-arquitetura/01-sistema/09-modulos-e-camadas, R1 a R7).
MODULOS_PLAT = {"web": "codigo/apps/web-app/modules/{m}", "and": "codigo/apps/app-android/feature/{m}",
                "ios": "codigo/apps/app-ios/Packages/Features/{M}"}


def git(*args: str) -> str:
    return subprocess.run(["git", *args], cwd=R, capture_output=True, encoding="utf-8", errors="replace").stdout


def pastas_comp(cfg: dict) -> dict[str, set[str]]:
    out: dict[str, set[str]] = {c: {p} for c, p in RAIZ_COMP.items()}
    for s in cfg["suites"]:
        out.setdefault(s["componente"], set()).add(s["pasta"])
        if s["componente"].startswith("servico-"):
            out[s["componente"]].add(os.path.dirname(s["pasta"]))
    return out


def mudou_desde(sha: str, pastas, fora=()) -> bool:
    """`fora`: pastas dentro de `pastas` cujas mudanças não contam."""
    return _mudou_desde(sha, tuple(sorted(pastas)), tuple(sorted(fora)))


@functools.lru_cache(maxsize=None)
def _mudou_desde(sha: str, pastas: tuple, fora: tuple = ()) -> bool:
    """True se alguma pasta mudou entre `sha` e o estado atual (commits ou arquivos não commitados)."""
    if not sha:
        return True
    pastas = [p for p in pastas if os.path.exists(os.path.join(R, p))]
    if not pastas:
        return False
    pastas += [f":(exclude){p}" for p in fora]
    r = subprocess.run(["git", "diff", "--quiet", sha, "--", *pastas], cwd=R)
    if r.returncode != 0:
        return True
    return bool(git("status", "--porcelain", "--untracked-files=normal", "--", *pastas).strip())


# Portão de código (DEC-731): a captura só envelhece com o que o próprio PR mudou depois dela. O que veio da `main` ao
# trazê-la já entrou com as capturas do PR que o mudou. `None` fora do portão de código (o de qualidade cobra tudo).
BASE_DO_PR: str | None = None
# Itens do roteiro que o portão de código achou sem captura ou com captura velha: (módulo, plataforma) -> ids.
A_REFAZER: dict[tuple[str, str], set[str]] = {}


def _arquivos_mudados(ref: str, pastas: list[str]) -> set[str] | None:
    """Arquivos das `pastas` que diferem entre `ref` e a worktree, com os ainda sem commit. `None` se o git não acha `ref`."""
    r = subprocess.run(["git", "diff", "--name-only", "--no-renames", ref, "--", *pastas], cwd=R, capture_output=True, text=True)
    if r.returncode != 0:
        return None
    soltos = git("ls-files", "--others", "--exclude-standard", "--", *pastas).splitlines()
    return set(r.stdout.splitlines()) | set(soltos)


@functools.lru_cache(maxsize=None)
def _mudou_no_pr(sha: str, base: str, pastas: tuple, fora: tuple = ()) -> bool:
    """True se um arquivo das `pastas` mudou depois de `sha` **e** foi mudado pelo PR (desde `base`)."""
    if not sha:
        return True
    pastas = [p for p in pastas if os.path.exists(os.path.join(R, p))]
    if not pastas:
        return False
    pastas += [f":(exclude){p}" for p in fora]
    depois, do_pr = _arquivos_mudados(sha, pastas), _arquivos_mudados(base, pastas)
    if depois is None or do_pr is None:
        return True
    return bool(depois & do_pr)


def captura_velha(sha: str, pastas, fora=()) -> bool:
    """A captura é de antes da última mudança no módulo da tela ou na base comum do app.

    No portão de código conta só a mudança do próprio PR (DEC-731): trazer a `main` não obriga a recapturar.
    """
    if not mudou_desde(sha, pastas, fora):
        return False
    if BASE_DO_PR is None:
        return True
    return _mudou_no_pr(sha, BASE_DO_PR, tuple(sorted(pastas)), tuple(sorted(fora)))


def tamanho_do_pr(base: str, produto: list[str]) -> int:
    """Linhas acrescentadas e removidas no código de produto escrito à mão, sem testes nem gerados (DEC-732)."""
    if not produto:
        return 0
    total = 0
    for l in git("diff", "--numstat", "--no-renames", base, "--", *produto).splitlines():
        a, r, *_ = l.split("\t")
        total += (int(a) if a.isdigit() else 0) + (int(r) if r.isdigit() else 0)
    for f in produto:
        if not git("ls-files", "--", f).strip() and os.path.isfile(os.path.join(R, f)):   # novo, sem commit
            with open(os.path.join(R, f), encoding="utf-8", errors="ignore") as arq:
                total += sum(1 for _ in arq)
    return total


def merges_do_pr(base_ref: str, merge_base: str) -> tuple[int, int]:
    """(vezes que a base foi trazida, merges de outra branch que ainda não está na base) nos commits do PR (DEC-730).

    Trazer a cópia remota da própria branch (`origin/<branch>`, como o log da revisão) não é empilhar: só conta o pai
    que está numa branch remota que não é a base nem a do próprio PR.
    """
    propria = git("rev-parse", "--abbrev-ref", "HEAD").strip()
    nome_base = base_ref.split("/", 1)[1] if base_ref.startswith("origin/") else base_ref
    da_base = outras = 0
    for l in git("rev-list", "--merges", "--parents", f"{merge_base}..HEAD").splitlines():
        for pai in l.split()[2:]:
            if subprocess.run(["git", "merge-base", "--is-ancestor", pai, base_ref], cwd=R).returncode == 0:
                da_base += 1
                continue
            remotas = {x.strip().split("/", 1)[-1] for x in git("branch", "-r", "--contains", pai).splitlines() if "->" not in x}
            if remotas - {propria, nome_base, "HEAD"}:
                outras += 1
    return da_base, outras


TETO_DO_PR = 1500   # linhas de código de produto escrito à mão (DEC-732)


CODIGO = "codigo/"
PRODUTO = ("codigo/apps/", "codigo/servicos/", "codigo/pacotes/", "codigo/contratos/")
TESTE = re.compile(r"(^|/)(tests?|__tests__|[A-Za-z]*Tests|androidTest\w*|test[A-Z]\w*)/|\.(test|spec)\.\w+$")
COMPARTILHADO = "compartilhado"


def arquivo_gerado(caminho: str, base: str) -> bool:
    return codigo_do_pr.arquivo_gerado(R, caminho, base)


conta_no_portao = codigo_do_pr.conta_no_portao


def rfs_do_codigo(diff: str, gerados: set[str]) -> set[str]:
    """RFs citados nas linhas acrescentadas ou removidas do código e dos testes (`git diff -U0 --no-renames`)."""
    citados, antes, conta, corpo = set(), "", False, False
    for l in diff.splitlines():
        if l.startswith("diff --git "):
            antes, conta, corpo = "", False, False
        elif l.startswith("@@"):
            corpo = True
        elif not corpo:
            if l.startswith("--- "):
                antes = l[4:].removeprefix("a/").strip()
            elif l.startswith("+++ "):
                depois = l[4:].removeprefix("b/").strip()
                conta = conta_no_portao(antes if depois == "/dev/null" else depois, gerados)
        elif conta and l[:1] in "+-":
            citados |= set(RF_ID.findall(l))
    return citados


def so_acrescenta(caminho: str, base: str) -> bool:
    """O arquivo continua no PR e o diff contra a base não muda nem apaga linha. Binário não dá para saber: False."""
    if not os.path.isfile(os.path.join(R, caminho)):
        return False
    linha = git("diff", "--numstat", "--no-renames", base, "--", caminho).split("\t")
    return linha == [""] or linha[1] == "0"   # sem diff: arquivo novo, ainda sem commit


def dizem_a_plataforma(alterados: set[str], gerados: set[str], do_pr: set[str] | None, base: str) -> set[str]:
    """Os arquivos do PR que dizem em que componentes ele trabalha (DEC-2941).

    `do_pr`: as siglas de `validacao.componentes_do_pr`, os componentes com código escrito à mão no PR (DEC-2661). Num
    componente em que o PR não escreve nada à mão, saem da conta o README e o arquivo gerado em que ele só acrescenta
    linhas (ex.: o texto novo do catálogo, que regera o arquivo dos três apps). Linha mudada ou apagada no gerado pode
    quebrar o app, e continua contando. Onde o PR também escreve à mão, tudo conta. Sem código de um componente do
    registro, ou com um pacote que alcança vários, tudo conta e o PR é cobrado por inteiro.
    """
    a_mao = {val.COMPONENTES[c] for c in do_pr or () if c in val.COMPONENTES}
    if not a_mao:
        return alterados
    def de_outro(f: str) -> bool:
        m = re.match(r"codigo/(?:apps|servicos(?:/servicos-cqrs)?)/([^/]+)/", f)
        return bool(m) and m.group(1) not in a_mao and (f.endswith(".md") or f in gerados and so_acrescenta(f, base))
    return {f for f in alterados if not de_outro(f)}


def mudancas_do_pr(base: str) -> tuple[set[str], set[str], set[str]]:
    """(arquivos que o PR muda, os gerados entre eles, RFs citados nas linhas que ele muda), com o que ainda não tem commit."""
    novos = set(git("ls-files", "--others", "--exclude-standard").splitlines())
    alterados = set(git("diff", "--name-only", "--no-renames", base).splitlines()) | novos
    gerados = {f for f in alterados if f.startswith(CODIGO) and arquivo_gerado(f, base)}
    citados = rfs_do_codigo(git("diff", "-U0", "--no-renames", base), gerados)
    for f in novos:   # arquivo ainda sem commit não aparece no `git diff`
        if conta_no_portao(f, gerados):
            with open(os.path.join(R, f), encoding="utf-8", errors="ignore") as arq:
                citados |= set(RF_ID.findall(arq.read()))
    return alterados, gerados, citados


def rfs_pedidos(arg: str | None, mapa: dict[str, str]) -> set[str]:
    """Os RFs de `--rfs`; para se algum não tem história."""
    pedidos = {x.strip() for x in (arg or "").split(",") if x.strip()}
    if pedidos - set(mapa):
        sys.exit(f"RF sem história em {rr.PASTA_RF}: {', '.join(sorted(pedidos - set(mapa)))}")
    return pedidos


def mapa_de_capacidades() -> dict[str, str]:
    """RF → `<modulo>/<capacidade>`: a pasta de `01-requisitos-funcionais` em que a história do RF está escrita."""
    out = {}
    for p in glob.glob(os.path.join(R, rr.PASTA_RF, "[0-9]*", "capacidades", "*", "historias-de-usuario", "**", "*.md"), recursive=True):
        partes = os.path.relpath(p, os.path.join(R, rr.PASTA_RF)).split(os.sep)
        with open(p, encoding="utf-8") as f:
            for rid in re.findall(r"^#+ .*?(RF-[A-Z]+-[A-Z]+-\d{3})", f.read(), re.M):
                out[rid] = f"{partes[0]}/{partes[2]}"
    return out


def nome_curto(cap: str) -> str:
    """`03-saude-e-exercicios/treinos` → `03/treinos`."""
    mod, _, nome = cap.partition("/")
    return f"{mod.split('-')[0]}/{nome}"


def resolver_capacidade(arg: str, capacidades: set[str]) -> str:
    mod, _, nome = arg.strip().strip("/").partition("/")
    cap = f"{rr.resolver_modulo(mod)}/{nome}"
    if cap not in capacidades:
        sys.exit(f"Capacidade não encontrada: {arg}. Do módulo: {', '.join(sorted(nome_curto(c) for c in capacidades if c.startswith(cap.split('/')[0] + '/')))}")
    return cap


def falta_declarar(produto: list[str], tocados: set[str], declaradas: list[str], compartilhado: bool, mapa: dict[str, str]) -> list[str]:
    """Bloqueios da declaração: código de produto sem capacidade, e capacidade declarada sem dizer o RF."""
    out = []
    if produto and not tocados and not declaradas and not compartilhado:
        out.append(f"o PR muda {len(produto)} arquivo(s) de produto (ex.: {produto[0]}) e nenhuma capacidade foi achada: declare os RFs "
                   f"com `--rfs`, ou `--capacidades {COMPARTILHADO}` para design system e base comum")
    com_rf = {mapa[x] for x in tocados if x in mapa}
    out += [f"{nome_curto(c)}: capacidade declarada, mas nenhum RF dela foi achado no código: diga qual com `--rfs`"
            for c in declaradas if c not in com_rf]
    return out


def itens_mudados_pelo_pr(mod: str, itens: list[str], alterados: set[str], prototipos: dict[str, str], dados: str,
                          textos_base: dict, textos: dict) -> set[str]:
    """Dos itens do pacote que mudaram depois do carimbo, os que o próprio PR muda em relação à base.

    Texto: a entrada do catálogo é outra na base (o arquivo mudar não basta, ele é um só para todos os módulos). Tela,
    roteiro e dados de exemplo: o arquivo está no diff. Se o PR muda a `config.json` ou o `pacote.json` do módulo, que
    definem quais são os itens e o carimbo, todos contam.
    """
    pasta = pasta_mod(mod)
    if {f"{pasta}/config.json", f"{pasta}/pacote.json"} & alterados:
        return set(itens)

    def mudou(item: str) -> bool:
        tipo, _, nome = item.partition(":")
        if tipo == "TEXTO":
            return textos_base.get(nome) != textos.get(nome)
        if tipo == "TELA":
            # Tela que saiu do módulo não tem mais protótipo no inventário: vale o nome dela no caminho do arquivo.
            return prototipos[nome] in alterados if prototipos.get(nome) else any(nome in f for f in alterados)
        return (dados if tipo == "DADOS" else f"{pasta}/roteiro-de-captura.json") in alterados
    return {i for i in itens if mudou(i)}


def estado_do_modulo(mod: str, config_erros: list[str], sem_classe: list[str], escopo: set[str], mudou_config: bool,
                     do_pr: set[str], inteiro: bool = False) -> tuple[list[str], list[str]]:
    """Bloqueios e avisos da `config.json` e do pacote carimbado, que são do módulo e não de um RF.

    Bloqueia o que o próprio PR muda e o que cita um RF ou uma tela do `escopo`. O resto já estava assim e vira aviso.
    `inteiro` (portão de qualidade): bloqueia também o que não tem dono (texto, dados de exemplo, roteiro).
    """
    def do_escopo(t: str) -> bool:
        return any(re.search(rf"(?<![\w-]){re.escape(x)}(?![\w-])", t) for x in escopo)

    bloqueios, avisos = [], []
    for e in config_erros:
        (bloqueios if mudou_config or do_escopo(e) else avisos).append(e)
    for k in sem_classe:
        t = f"pacote — {k} mudou depois do carimbo, sem classe (`pacote {mod} --registrar`)"
        (bloqueios if k in do_pr or do_escopo(k) or (inteiro and not k.startswith("TELA:")) else avisos).append(t)
    return bloqueios, ["de fora do que se confere, não bloqueia: " + t for t in avisos]


def arquivo_da_suite(mod: str, s: dict) -> str:
    return os.path.join(R, pasta_mod(mod), LOCAL, "testes", f"{s['componente']}__{s['nome']}.xml")


def roda_jornadas(mod: str, s: dict) -> str:
    """`and` ou `ios` se a suíte roda as jornadas do módulo contra dev, pelo `rodar.sh`; "" nas outras."""
    m = re.search(rf"\brodar\.sh (and|ios) {re.escape(mod)}(?![\w-])", s.get("comando", ""))
    return m[1] if m else ""


def jornadas_da_suite(mod: str, s: dict) -> dict[str, str]:
    """Jornada (nome do arquivo) → título no JUnit, das que uma suíte do `rodar.sh` roda; vazio nas outras suítes."""
    plat = roda_jornadas(mod, s)
    if not plat:
        return {}
    cob, out = _ferramenta("cobertura_e2e", COBERTURA_E2E_PY), {}
    for p in sorted(Path(R, JORNADAS_MOBILE, "flows", mod).glob("*.yaml")):
        if cob.plataformas_da_jornada(p, plat):
            out[p.stem] = (cob.nomes_da_jornada(p) or [p.stem])[0]
    return out


def preparos_das_jornadas(mod: str, jornadas) -> dict[str, str]:
    """Jornada → script que prepara o aparelho, das que pedem um (tag `preparo-<nome>`)."""
    jp, pasta = _ferramenta("jornadas_do_pr", JORNADAS_DO_PR_PY), Path(R, JORNADAS_MOBILE, "flows", mod)
    return {j: p for j in jornadas if (pasta / f"{j}.yaml").is_file() and (p := jp.preparo_da_jornada(pasta / f"{j}.yaml"))}


def jornadas_sem_resultado(mod: str, s: dict, arq: str) -> list[str]:
    """Jornadas da suíte que não estão no JUnit: a rodada de algumas não vale pela suíte."""
    nomes = {c["nome"] for c in casos_junit(arq)}
    return [j for j, titulo in jornadas_da_suite(mod, s).items() if titulo not in nomes]


# Os adaptadores simulados de cada app: fora do app de dev, mas dentro do que a suíte `mock` do Maestro abre.
# A sessão simulada mora no núcleo: a `01/01-primeiro-acesso`, que cobre o código comum, abre o app de dev e não passa por ela.
SIMULADOS = {"and": (f"{RAIZ_COMP['app-android']}/app/src/mock", f"{RAIZ_COMP['app-android']}/core/auth/fake/src/main"),
             "ios": (f"{RAIZ_COMP['app-ios']}/MyFamilyPalMock", f"{RAIZ_COMP['app-ios']}/Packages/Core/Sources/MFPAuthFakes")}
TENTATIVAS = "tentativas-das-jornadas.jsonl"   # na pasta das imagens, fora do repositório: sobrevive à worktree


FALHAS, FALHAS_GUARDADAS = "falhas-das-jornadas", 40   # rodadas com falha que ficam em cada Mac


def guardar_falha(xml: str, pasta: str, meta: dict, comp: str) -> str:
    """Copia o JUnit, as capturas e os registros de uma rodada que falhou para fora da worktree; devolve a pasta, ou "".

    A rodada seguinte apaga a pasta da suíte (DEC-2384). Os vídeos não vão, e só ficam as últimas `FALHAS_GUARDADAS`.
    """
    if not meta["codigo_saida"] and not resumo_junit([xml])["falhou"]:
        return ""
    raiz_f = os.path.join(raiz_imagens(), FALHAS)
    destino = os.path.join(raiz_f, f"{re.sub(r'[^0-9T]', '', meta['data'])}-{comp}-{meta['sha'][:9]}-{os.getpid()}")
    if os.path.isdir(pasta):
        shutil.copytree(pasta, destino, ignore=shutil.ignore_patterns("*.mp4", "*.mov"))
    os.makedirs(destino, exist_ok=True)
    if os.path.exists(xml):
        shutil.copy2(xml, os.path.join(destino, "resultado.xml"))
    for velha in sorted(os.listdir(raiz_f))[:-FALHAS_GUARDADAS]:
        shutil.rmtree(os.path.join(raiz_f, velha), ignore_errors=True)
    return destino


# A jornada que seguiu por um contorno grava a captura `aviso-<nome>-<campo>`: passou, mas não prova o caso do contorno.
AVISOS_DA_JORNADA = {"sem-teclado": "seguiu sem o teclado do simulador no campo {campo}: esta rodada não prova a ação acima do teclado "
                                    "(RF-APP-TELA-001 C02), que no iPhone fica com o KeyboardAndSheetUITests (DEC-2385)"}


def marcar_avisos(xml: str, pasta: str) -> list[str]:
    """Põe no JUnit (`system-out` da jornada) os avisos que a rodada deixou em `pasta`, para irem com o resultado (DEC-2385)."""
    achados: dict[str, set[str]] = {}
    for p in sorted(Path(pasta).rglob("aviso-*.png")):
        nome = next((n for n in AVISOS_DA_JORNADA if p.stem.startswith(f"aviso-{n}")), None)
        if nome:   # <pasta>/<data>/<nome do fluxo>/takeScreenshot/<captura>.png
            fluxo = p.parent.parent.name if p.parent.name == "takeScreenshot" else p.parent.name
            achados.setdefault(fluxo, set()).add(AVISOS_DA_JORNADA[nome].format(campo=p.stem[len(f"aviso-{nome}-"):] or "?"))
    if not achados or not casos_junit(xml):
        return []
    chave, arvore, out = (lambda s: re.sub(r"[\W_]", "", s)), ET.parse(xml), []
    casos = list(arvore.getroot().iter("testcase"))
    for fluxo, avisos in achados.items():
        dele = [tc for tc in casos if chave(tc.get("name", "")) == chave(fluxo)] or casos   # sem saber de qual é, vale para todas
        for tc in dele:
            ET.SubElement(tc, "system-out").text = "\n".join(f"AVISO: {a}" for a in sorted(avisos))
            out += [f"{tc.get('name', '')}: {a}" for a in sorted(avisos)]
    arvore.write(xml, encoding="utf-8", xml_declaration=True)
    return out


def avisos_das_jornadas(jornadas: list[tuple[str, str]], resultados=None) -> list[str]:
    """Os avisos guardados com o resultado das jornadas pedidas: (componente, módulo)."""
    resultados = resultados or carregar_testes
    return [f"jornada {c['nome']} em {ROTULO_COMP[comp]}: {a}" for comp, mod in jornadas
            for c in resultados(mod)["casos_de_jornada"].get(comp, []) for a in c.get("avisos", [])]


def registrar_tentativas(xml: str, meta: dict, comp: str, titulos: set[str]) -> int:
    """Acrescenta uma linha por jornada rodada, com o resultado, o tempo e o motivo da falha (DEC-2384); devolve quantas.

    `titulos`: as jornadas que a rodada pediu. A que não chegou ao XML entra como `sem resultado`. O tempo do build vem de
    `MFP_BUILD_S` (segundos), que quem compilou o app põe no ambiente; sem ele, fica nulo.
    """
    aparelho = os.environ.get({"app-android": "MFP_ANDROID_DEVICE", "app-ios": "MFP_IOS_DEVICE"}[comp], "")
    build = os.environ.get("MFP_BUILD_S", "")
    base = {"data": meta["data"], "sha": meta["sha"], "componente": comp, "maquina": os.uname().nodename, "aparelho": aparelho,
            "carga": round(os.getloadavg()[0], 1), "build_s": int(build) if build.isdigit() else None}
    try:
        casos = list(ET.parse(xml).getroot().iter("testcase"))
    except (ET.ParseError, FileNotFoundError):
        casos = []
    linhas = []
    for tc in casos:
        falha = next((f for f in (tc.find("failure"), tc.find("error")) if f is not None), None)
        motivo = "" if falha is None else (falha.get("message") or falha.text or "sem mensagem").strip()[:300]
        linhas.append({**base, "jornada": tc.get("name", ""), "resultado": "passou" if falha is None else "falhou",
                       "tempo_s": float(tc.get("time") or 0), "motivo": motivo, "avisos": avisos_do_caso(tc)})
    for t in sorted(titulos - {l["jornada"] for l in linhas}):
        linhas.append({**base, "jornada": t, "resultado": "sem resultado", "tempo_s": 0.0, "avisos": [], "motivo": f"o comando saiu com {meta['codigo_saida']}"})
    destino = os.path.join(raiz_imagens(), TENTATIVAS)
    os.makedirs(os.path.dirname(destino), exist_ok=True)
    with open(destino, "a", encoding="utf-8") as f:   # uma escrita só: threads do mesmo Mac gravam no mesmo arquivo
        f.write("".join(json.dumps(l, ensure_ascii=False) + "\n" for l in linhas))
    return len(linhas)


def juntar_rodada_parcial(antes: tuple[str, dict] | None, arq: str, meta: dict, pedidas: set[str]) -> dict:
    """Junta em `arq` a rodada de algumas jornadas ao resultado anterior da suíte e devolve o `meta.json` do conjunto.

    `antes`: (texto do XML, meta) da rodada anterior; `pedidas`: títulos das jornadas desta. O resultado antigo delas sai
    mesmo que a rodada nova não tenha chegado a escrever o dela. Cada jornada guarda o SHA da própria rodada
    (`jornadas`); o `sha` do conjunto continua o da rodada completa, para a suíte envelhecer por ela, até que nenhum
    resultado dela sobre. `saida_de`: as jornadas da rodada parcial que terminou com erro sem teste que falhasse (ex.: o
    pré-voo); a saída dela sai quando todas rodam de novo.
    """
    desta = {"sha": meta["sha"], "data": meta["data"]}
    novos = ET.parse(arq).getroot() if casos_junit(arq) else None
    raiz_xml = ET.Element("testsuites")
    suite = ET.SubElement(raiz_xml, "testsuite", name="e2e")
    shas, falhou_antes, sobrou_falha = {}, False, False
    velho = antes[1] if antes else {}
    if antes:
        for tc in ET.fromstring(antes[0]).iter("testcase"):
            falha = tc.find("failure") is not None or tc.find("error") is not None
            falhou_antes |= falha
            if tc.get("name", "") in pedidas:
                continue
            sobrou_falha |= falha
            suite.append(tc)
            shas[tc.get("name", "")] = (velho.get("jornadas") or {}).get(tc.get("name", ""), {k: velho.get(k, "") for k in ("sha", "data")})
    for tc in novos.iter("testcase") if novos is not None else ():
        suite.append(tc)
        shas[tc.get("name", "")] = desta
    ET.ElementTree(raiz_xml).write(arq, encoding="utf-8", xml_declaration=True)
    if all(v is desta for v in shas.values()):   # nada da rodada anterior sobrou: ela não conta mais
        velho = {}
    # A saída de antes continua valendo quando a jornada que falhou ficou ou quando nenhuma das repetidas a explica (ex.: o aparelho caiu).
    de = set(velho.get("saida_de") or [])
    fica = bool(velho.get("codigo_saida")) and (sobrou_falha or (not de <= pedidas if de else not falhou_antes))
    if meta["codigo_saida"] and not resumo_junit([arq])["falhou"] and (de or not fica):
        de = (de if fica else set()) | pedidas
    elif not fica:
        de = set()
    return {**meta, "sha": velho.get("sha") or meta["sha"], "codigo_saida": meta["codigo_saida"] or (velho["codigo_saida"] if fica else 0),
            "jornadas": shas, **({"saida_de": sorted(de)} if de else {})}


def _mock_mudou(sha: str, plat: str) -> bool:
    """Se os adaptadores simulados da plataforma não estão como em nenhuma das `pontas_do_lote` da rodada (DEC-2382, DEC-2768)."""
    vencidos = _vencidos_no_lote(sha, list(SIMULADOS[plat])) if sha else None
    return vencidos is None or bool(vencidos)


def suite_mock_mudou(sha: str, s: dict) -> bool | None:
    """Se algo que a suíte da variante `mock` do Maestro usa mudou depois de `sha`; None nas outras suítes (DEC-2380).

    Ela roda `maestro test flows/<pasta>` direto. Conta o que a plataforma dela executa (roteiros, subflows e scripts, com o
    `config.yaml`), os adaptadores simulados do app e os módulos de cliente que citam os RFs dos títulos ou desenham as
    seções abertas. Sem módulo conhecido, conta o app inteiro.
    """
    m = re.search(r"\bmaestro\b.*\btest (flows/[\w-]+)", s.get("comando", "")) if s.get("pasta") == JORNADAS_MOBILE else None
    plat = PLATAFORMAS_UI.get(s["componente"])
    if not m or plat not in SIMULADOS:
        return None
    jp, cob = _ferramenta("jornadas_do_pr", JORNADAS_DO_PR_PY), _ferramenta("cobertura_e2e", COBERTURA_E2E_PY)
    fluxos = [f for f in sorted(Path(R, JORNADAS_MOBILE, m[1]).resolve().glob("*.yaml")) if cob.plataformas_da_jornada(f, plat)]
    if not fluxos:
        return None
    arqs = frozenset().union(*(jp.percurso(f, plat)[0] for f in fluxos))
    rfs = {rf for f in fluxos for nome in cob.nomes_da_jornada(f) for rf in re.findall(r"\[(RF-[A-Z0-9-]+)\]", nome)}
    area = modulos_das_secoes(arqs, plat, jp.linhas_da_plataforma).union(*(modulos_que_citam(plat).get(rf, ()) for rf in rfs))
    dela = {f"{JORNADAS_MOBILE}/config.yaml", *(os.path.relpath(a, Path(R).resolve()) for a in arqs)}
    return _app_mudou(sha, tuple(sorted(dela | (area or set(RAIZ_PLAT[plat])))), plat=plat) or _mock_mudou(sha, plat)


def estado_da_suite(mod: str, s: dict) -> tuple[list[str], bool]:
    """(o que impede a suíte de valer como prova, se ela falhou).

    Falhou: algum teste falhou, ou o comando terminou com saída diferente de zero. O build que quebra no meio deixa só os
    testes que chegaram a rodar, todos verdes: o XML sozinho não prova a suíte.
    """
    rot, arq = f"{s['componente']}/{s['nome']}", arquivo_da_suite(mod, s)
    if not os.path.exists(arq):
        return [f"suíte {rot}: sem resultado (rode `testes {mod} --executar --componentes {s['componente']}`)"], False
    meta, tot, out = ler_json(os.path.relpath(arq + ".meta.json", R), {}), resumo_junit([arq]), []
    saida = meta.get("codigo_saida")
    if tot["falhou"]:
        out.append(f"suíte {rot} ({mod[:2]}): {tot['falhou']} teste(s) falhando")
    if not tot["total"]:
        out.append(f"suíte {rot} ({mod[:2]}): resultado vazio (saída {saida})")
    elif saida and not tot["falhou"]:
        out.append(f"suíte {rot} ({mod[:2]}): o comando falhou (saída {saida}), embora nenhum dos {tot['total']} teste(s) do resultado tenha falhado")
    if tot["total"] and (faltam := jornadas_sem_resultado(mod, s, arq)):
        out.append(f"suíte {rot} ({mod[:2]}): resultado parcial, sem {len(faltam)} jornada(s): {', '.join(faltam)}")
    velha = suite_mock_mudou(meta.get("sha", ""), s)
    if mudou_desde(meta.get("sha", ""), s.get("fontes") or [s["pasta"]]) if velha is None else velha:
        o_que = "a pasta mudou" if velha is None else "um roteiro dela ou o código das telas dela mudou"
        out.append(f"suíte {rot} ({mod[:2]}): resultado velho (gerado em {meta.get('sha', '?')}; {o_que} depois)")
    return out, bool(tot["falhou"] or saida)


def sha_em_dev() -> str:
    """SHA da última execução do `deploy-dev` na `main` cujo job `deploy / deploy (dev)` rodou e passou: o que o web de dev serve agora.
    "" sem o `gh`. Execução com os jobs pulados (ex.: `MFP_CI_AWS_READY` desligado) termina `success` sem publicar nada."""
    def gh(*args: str) -> str:
        try:
            return subprocess.run(["gh", *args], cwd=R, capture_output=True, text=True, timeout=60).stdout.strip()
        except (OSError, subprocess.TimeoutExpired):
            return ""
    sha = ""
    for linha in gh("run", "list", "--workflow", "deploy-dev.yml", "--branch", "main", "--status", "success", "--limit", "20",
                    "--json", "databaseId,headSha", "--jq", r'.[] | "\(.databaseId) \(.headSha)"').splitlines():
        rid, _, candidato = linha.partition(" ")
        if gh("run", "view", rid, "--json", "jobs", "--jq", '.jobs[] | select(.name | startswith("deploy")) | .conclusion') == "success":
            sha = candidato
            break
    if re.fullmatch(r"[0-9a-f]{40}", sha) and subprocess.run(["git", "cat-file", "-e", f"{sha}^{{commit}}"], cwd=R).returncode:
        subprocess.run(["git", "fetch", "-q", "origin", "main"], cwd=R)
    return sha if re.fullmatch(r"[0-9a-f]{40}", sha) else ""


def na_pasta(caminho: str, pasta: str) -> bool:
    return caminho == pasta or caminho.startswith(pasta.rstrip("/") + "/")


def tem_jornada(mod: str) -> bool:
    """Se o módulo já tem alguma jornada de ponta a ponta escrita, na pasta com o nome dele (com ou sem o número)."""
    nomes = (mod, re.sub(r"^\d+-", "", mod))
    return any(os.path.isfile(f) for j in JORNADAS for n in nomes for f in glob.glob(os.path.join(R, j, "*", n, "**", "*"), recursive=True))


def areas_da_suite(s: dict) -> set[str] | None:
    """Pastas do repositório que a suíte testa, lidas do comando dela; None quando ela roda a pasta inteira.

    Gradle: `:feature:foods:testDebugUnitTest` testa `feature/foods`; tarefa sem módulo (`testDebugUnitTest`) roda todos.
    `snapshots.sh` do iOS: os pacotes de `MFP_SNAPSHOT_PACKAGES` ou, sem a variável, os do padrão do script. `Core` é
    `Packages/Core`, cujos testes com UIKit só rodam no simulador.
    """
    cmd, raiz = s.get("comando", ""), s["pasta"].rstrip("/")
    if "gradlew" in cmd:
        tarefas = [t for t in cmd.split() if re.fullmatch(r"(:[\w:-]+:)?test\w*", t)]
        if not tarefas or any(not t.startswith(":") for t in tarefas):
            return None
        return {f"{raiz}/" + t.rsplit(":", 1)[0].strip(":").replace(":", "/") for t in tarefas}
    if "scripts/snapshots.sh" in cmd:
        padrao = r"\$\{MFP_SNAPSHOT_PACKAGES:-([\w ]+)\}"
        m = re.search(padrao, cmd) or re.search(r"MFP_SNAPSHOT_PACKAGES=[\"']?([\w ]+?)[\"']?\s+\S*snapshots\.sh", cmd) \
            or re.search(padrao, rr.ler(f"{raiz}/scripts/snapshots.sh"))
        if m:
            return {f"{raiz}/{x}" for pac in m.group(1).split()
                    for x in (("MyFamilyPal", "MyFamilyPalMock", "MyFamilyPalMockTests") if pac == "App"
                              else ("Packages/Core",) if pac == "Core" else (f"Packages/Features/{pac}",))}
    return None


def jornada_de_outra_plataforma(f: str, componente: str) -> bool:
    """Se o fluxo do Maestro só tem as etiquetas (`and`, `ios`) de outra plataforma: mudá-lo não envelhece esta suíte.

    Fluxo sem etiqueta de plataforma, apagado ou que perdeu a etiqueta neste PR continua cobrado, pela versão da base.
    """
    if not na_pasta(f, f"{JORNADAS_MOBILE}/flows") or not f.endswith(".yaml") or not os.path.isfile(os.path.join(R, f)):
        return False
    etiquetas = lambda t: set(re.findall(r"^\s*-\s*(and|ios)\s*$", t.split("\n---", 1)[0], re.M))
    agora = etiquetas(rr.ler(f))
    antes = etiquetas(git("show", f"{BASE_DO_PR}:{f}")) if BASE_DO_PR else set()
    return bool(agora) and PLATAFORMAS_UI.get(componente) not in agora | antes


def suites_do_pr(cfgs: dict[str, dict], afetados: list[str], modulos_tocados: set[str], alterados: set[str],
                 estado=None, com_jornada=tem_jornada) -> list[str]:
    """Bloqueios das suítes no portão de código.

    Módulo com RF tocado: todas as suítes dos componentes que o PR muda. Nos outros, teste falhando bloqueia, e cada
    arquivo que o PR muda precisa de um resultado atual de uma suíte que rode os testes da área dele, em pelo menos um
    módulo: os módulos dividem pastas, mas nem sempre rodam a pasta inteira (`areas_da_suite`). A suíte das jornadas só
    é cobrada de outro módulo quando o PR muda uma jornada dele, e nunca do módulo que ainda não tem nenhuma: esse E2E é
    do portão de qualidade (DEC-662). A do web abre o app publicado em dev, que ainda não tem o PR: mesmo no módulo do RF
    tocado, só é cobrada de quem muda a jornada (DEC-663). As do Maestro contra dev ficam fora daqui: o PR deve só as
    escolhidas pelo que ele muda (`jornadas_do_portao`, DEC-2020).
    """
    estado = estado or estado_da_suite
    out, por_pasta = [], {}
    for mod, cfg in cfgs.items():
        for s in cfg["suites"]:
            jornada = (s["pasta"].rstrip("/") + "/").startswith(JORNADAS)
            muda = any(na_pasta(f, s["pasta"]) for f in alterados)
            if (s["componente"] not in afetados and not muda) or (jornada and not com_jornada(mod)) or roda_jornadas(mod, s):
                continue
            probs, falhou = estado(mod, s)
            cobrada = mod in modulos_tocados and s["componente"] in afetados and not na_pasta(s["pasta"], JORNADAS_WEB) \
                and not na_pasta(s["pasta"], JORNADAS_CANAIS)
            if jornada and not cobrada:
                nomes = {mod, re.sub(r"^\d+-", "", mod)}
                cobrada = any(na_pasta(f, s["pasta"]) and nomes & set(f.split("/")) and not jornada_de_outra_plataforma(f, s["componente"])
                              for f in alterados)
            elif falhou:
                cobrada = True
            if cobrada:
                out += probs
            if muda and not jornada:
                por_pasta.setdefault(s["pasta"], []).append((areas_da_suite(s), [] if cobrada else probs))
    faltam: dict[tuple, str] = {}
    for pasta, suites in por_pasta.items():
        for f in sorted(f for f in alterados if na_pasta(f, pasta) and not f.endswith(".md")):
            # Área que nenhuma suíte declara (ex.: pacote sem capturas): vale qualquer resultado atual da pasta.
            da_area = [x for x in suites if x[0] is None or any(na_pasta(f, a) for a in x[0])] or suites
            if all(probs for _, probs in da_area):
                faltam.setdefault(tuple(min((probs for _, probs in da_area), key=len)), f)
    out += [f"{p} — é a que roda os testes de `{f}`" for probs, f in faltam.items() for p in probs]
    return list(dict.fromkeys(out))


PRIMEIRO_ACESSO = ("01-identidade-e-familia", "01-primeiro-acesso")   # a jornada curta que prova o código comum do app (DEC-2380)


# A seção do app (ou o botão que só ela tem) e o módulo de cliente que a desenha: a jornada que toca nela depende dele, mesmo que o RF seja de outro.
SECOES = {"Cardápio": "menu", "Lista de compras": "menu", "Receitas": "recipes", "Alimentos": "foods", "Diário": "foods",
          "Treinos": "workouts", "Objetivos": "goals",
          "Novo treino": "workouts", "Iniciar este treino": "workouts", "Criar: Criar um objetivo": "goals"}   # quem chega pela aba "Saúde" ou pelo Início
ABRE_SECAO = re.compile(r"""(?:tapOn:\s*(?:\n\s*text:\s*)?|SECAO:\s*)["'](%s)["']\s*$""" % "|".join(SECOES), re.M)


def codigo_do_app(f: str) -> bool:
    """Se o arquivo entra no app que a jornada abre. Teste, variante `mock`, script e documento não o mudam."""
    if na_pasta(f, RAIZ_COMP["app-android"]) and re.search(r"\.gradle\.kts$|\.versions\.toml$|/gradle\.properties$", f):
        return True   # dependência e configuração da compilação
    if na_pasta(f, RAIZ_COMP["app-android"]):
        return bool(re.search(r"/src/(main|dev|debug|live)/", f))
    if na_pasta(f, RAIZ_COMP["app-ios"]):
        return not re.search(r"Tests/|/MyFamilyPalMock/|/scripts/|\.md$", f)
    return True


LOTE = "Lote de jornadas:"   # começo do assunto de cada merge da branch em que os PRs de um lote rodam juntos (DEC-2382)


@functools.lru_cache(maxsize=None)
def pontas_do_lote(sha: str) -> tuple[str, ...]:
    """O SHA da rodada e, quando ele é de um lote, também cada merge do lote, cada PR que entrou nele e a `main` de partida."""
    pontas = [sha]
    while pontas[-1]:
        pais, _, assunto = git("log", "-1", "--format=%P%x09%s", pontas[-1]).partition("\t")
        if not assunto.startswith(LOTE) or len(pais.split()) != 2:
            break
        primeiro, pr = pais.split()
        pontas += [pr, primeiro]
    return tuple(pontas)


@functools.lru_cache(maxsize=None)
def _igual_na_plataforma(ref: str, f: str, plat: str) -> bool:
    """Se o roteiro `f` executa em `plat` o mesmo que em `ref`: só mudou comentário, ou o que é da outra plataforma.

    Ficam de fora os blocos com `when: platform` da outra e a etiqueta dela. Arquivo novo, apagado ou que não é YAML do
    Maestro conta como mudado.
    """
    if not (na_pasta(f, JORNADAS_MOBILE) and f.endswith(".yaml") and "/" in f[len(JORNADAS_MOBILE) + 1:] and os.path.isfile(os.path.join(R, f))):
        return False
    antes = git("show", f"{ref}:{f}")
    if not antes:
        return False
    jp, outra = _ferramenta("jornadas_do_pr", JORNADAS_DO_PR_PY), {"and": "ios", "ios": "and"}[plat]

    def executa(texto: str) -> list[str]:
        linhas = [l.rstrip() for l in jp.linhas_da_plataforma(texto, plat)]
        corpo = next((i for i, l in enumerate(linhas) if l.startswith("---")), 0)
        return [l for i, l in enumerate(linhas) if i >= corpo or not re.fullmatch(rf"\s*-\s*{outra}", l)]

    return executa(antes) == executa(rr.ler(f))


def jornadas_alteradas(alterados, base: str, plat: str) -> set[str]:
    """Os arquivos de `codigo/e2e-mobile` que o PR muda no que a plataforma executa, relativos à pasta."""
    return {os.path.relpath(f, JORNADAS_MOBILE) for f in alterados if na_pasta(f, JORNADAS_MOBILE) and not _igual_na_plataforma(base, f, plat)}


def _contem(ref: str, commit: str) -> bool:
    return subprocess.run(["git", "merge-base", "--is-ancestor", commit, ref], cwd=R, capture_output=True).returncode == 0


def _vencidos_no_lote(sha: str, onde: list[str], plat: str = "") -> set[str] | None:
    """Os arquivos que não estão como em nenhuma ponta do lote que vale para eles. `None` se o git não acha uma ponta.

    O arquivo que um PR do lote já contido no head mudou só vale como numa ponta que tem esse PR: nas outras ele está sem a
    mudança, e desfazê-la depois da rodada passaria sem prova (DIV-2903).
    """
    pontas, mudados = pontas_do_lote(sha), {}
    for p in pontas:
        fs = _arquivos_mudados(p, onde)
        if fs is None:
            return None
        mudados[p] = {f for f in fs if not _igual_na_plataforma(p, f, plat)} if plat else fs
    servem: dict[str, set[str]] = {}
    for pr in pontas[1::2]:   # [rodada, PR, o lote antes dele, PR, ..., `main` de partida]
        if _contem("HEAD", pr):
            com_ele = {p for p in pontas if _contem(p, pr)}
            for f in git("diff", "--name-only", "--no-renames", f"{pontas[-1]}...{pr}", "--", *onde).splitlines():
                servem[f] = servem.get(f, set(pontas)) & com_ele
    return {f for f in set().union(*mudados.values()) if all(f in mudados[p] for p in servem.get(f, pontas))}


@functools.lru_cache(maxsize=None)
def _app_mudou(sha: str, pastas: tuple, fora: tuple = (), plat: str = "") -> bool:
    """Se o app ou o roteiro mudou nas `pastas` depois de `sha`, pelo PR ou pela `main`. SHA que o git não acha conta como mudado.

    Na rodada de um lote (DEC-2382), cada PR entra sem o código dos outros: só conta o arquivo que não está como em nenhuma
    das `pontas_do_lote` que valem para ele. Com `plat`, o roteiro que mudou só para a outra plataforma também não conta.
    """
    if not sha:
        return True
    vencidos = _vencidos_no_lote(sha, [*pastas, *(f":(exclude){p}" for p in fora)], plat)
    return vencidos is None or any(codigo_do_app(f) for f in vencidos)


def muda_codigo_comum(alterados, plat: str) -> bool:
    """Se algum dos arquivos é código do app da plataforma fora dos módulos de cliente (sessão, navegação, rede...)."""
    raiz, modulos = RAIZ_PLAT[plat][0], os.path.dirname(MODULOS_PLAT[plat])
    return any(na_pasta(f, raiz) and not na_pasta(f, modulos) and codigo_do_app(f) for f in alterados)


@functools.lru_cache(maxsize=None)
def modulos_que_citam(plat: str) -> dict[str, set[str]]:
    """RF → pastas dos módulos de cliente cujo código o cita: a tela de um RF pode morar em mais de um módulo."""
    out: dict[str, set[str]] = {}
    raiz = os.path.dirname(MODULOS_PLAT[plat])
    for l in git("grep", "-Eo", "RF-[A-Z]+-[A-Z]+-[0-9]{3}", "--", raiz).splitlines():
        arq, _, rf = l.rpartition(":")
        if codigo_do_app(arq):
            out.setdefault(rf, set()).add("/".join(arq.split("/")[:raiz.count("/") + 2]))
    return out


def modulos_das_secoes(arquivos, plat: str, linhas) -> set[str]:
    """As pastas dos módulos cujas seções a jornada abre. `linhas(texto, plat)`: as do roteiro que a plataforma executa."""
    nomes = {SECOES[n] for a in arquivos if a.suffix != ".js"
             for n in ABRE_SECAO.findall("\n".join(linhas(a.read_text(encoding="utf-8"), plat)))}
    return {MODULOS_PLAT[plat].format(m=m, M=m.capitalize()) for m in nomes}


def falta_das_jornadas(plat: str, escolhidas: dict, matriz: list[dict], resultados, pastas) -> list[str]:
    """Bloqueios das jornadas do Maestro que o PR precisa passar numa plataforma (DEC-2020, DEC-2380).

    `escolhidas`: {(módulo, jornada): motivos}, do `jornadas_do_pr.py`. `matriz`: as linhas do `cobertura-e2e.json`, com
    `modulo`. O resultado vale enquanto não muda, no PR nem na `main`, a jornada, um subflow ou script por que ela passa ou
    um módulo das telas dela: o dos RFs que ela cobre (pela matriz ou pelo título), os que citam esses RFs no código e os das
    seções que ela abre. Entrar, convidar e trocar de conta são preparo e não contam. Jornada só de RF sem módulo próprio (ex.: a navegação) vence com o código
    comum do app, e a que não tem dono conhecido, com o app inteiro. Nas outras, o código comum que mudou depois da rodada pede só a `PRIMEIRO_ACESSO`, que vence com ele.
    `resultados(módulo)`: o `carregar_testes`; `pastas(módulo, rf)`: `pastas_do_rf`, em que o código comum vem com `fora`.
    """
    jp, cob = _ferramenta("jornadas_do_pr", JORNADAS_DO_PR_PY), _ferramenta("cobertura_e2e", COBERTURA_E2E_PY)
    comp, out = COMP_DA_JORNADA[plat][0], []
    app = tuple(RAIZ_PLAT[plat])
    comum = (app, (os.path.dirname(MODULOS_PLAT[plat]),))

    def confere(mod: str, jornada: str, motivos: list[str]) -> bool:
        """Junta em `out` o que falta nela; True se vale, mas o código comum mudou depois da rodada."""
        arq = Path(R, JORNADAS_MOBILE, "flows", mod, f"{jornada}.yaml").resolve()
        titulo = (cob.nomes_da_jornada(arq) or [jornada])[0]
        casos = [c for c in resultados(mod)["casos_de_jornada"].get(comp, []) if c["nome"] == titulo]
        rot = f"jornada {mod[:2]}/{jornada} em {ROTULO_COMP[comp]}"
        porque = f" — {'; '.join(motivos)}"
        if not casos:
            out.append(f"{rot}: sem resultado{porque}")
            return False
        if any(c["status"] != "passou" for c in casos):
            out.append(f"{rot}: não passou{porque}")
        arqs = jp.percurso(arq, plat)[0]
        dela = [*(os.path.relpath(a, Path(R).resolve()) for a in arqs),
                *(f"{JORNADAS_MOBILE}/{p}" for p in jp.pecas_implicitas(arqs, plat))]   # rodar.sh, config.yaml: ninguém os cita
        rfs = {l["rf"] for l in matriz if l["plataforma"] == plat and l["situacao"] == "coberto"
               and (l["modulo"], l.get("jornada")) == (mod, jornada)} | set(re.findall(r"\[(RF-[A-Z0-9-]+)\]", titulo))
        onde = [pastas(mod, rf) for rf in sorted(rfs)]
        dos_rfs = {p for ps, fora in onde if not fora for p in ps}
        area = dos_rfs.union(modulos_das_secoes(arqs, plat, jp.linhas_da_plataforma), *(modulos_que_citam(plat).get(rf, ()) for rf in rfs))
        vence_com_comum = not area or (mod, jornada) == PRIMEIRO_ACESSO or (not dos_rfs and any(rf.startswith("RF-APP-") for rf in rfs))
        codigo = [(tuple(sorted({*dela, *area})), ()), *([comum] if vence_com_comum else [])]
        if not area and not any(rf.startswith("RF-APP-") for rf in rfs):
            codigo.append((app, ()))   # ninguém disse em que módulo ela mora (nem RF, nem seção): conta o app inteiro
        if any(_app_mudou(c["sha"], *x, plat=plat) for c in casos for x in codigo):
            out.append(f"{rot}: a jornada ou o código da área dela mudou depois da rodada{porque}")
            return False
        return not vence_com_comum and any(_app_mudou(c["sha"], *comum) for c in casos)

    pedem = [f"{mod[:2]}/{j}" for (mod, j), motivos in escolhidas.items() if confere(mod, j, motivos)]
    if pedem and PRIMEIRO_ACESSO not in escolhidas:
        confere(*PRIMEIRO_ACESSO, [f"o código comum do app mudou depois da rodada de {', '.join(pedem)}"])
    return out


def jornadas_do_portao(alterados: set[str], tocados: set[str], mapa: dict[str, str]) -> list[str]:
    """Os bloqueios de `falta_das_jornadas` no Android e no iOS, para o PR da worktree."""
    jp, out = _ferramenta("jornadas_do_pr", JORNADAS_DO_PR_PY), []
    matriz = jp.matriz_completa()
    resultados = functools.lru_cache(maxsize=None)(carregar_testes)

    def pastas(mod: str, rf: str, plat: str) -> tuple[list[str], list[str]]:
        dono, _, cap = mapa.get(rf, "").partition("/")
        return pastas_do_rf(dono or mod, rf, cap, plat)

    for plat in ("and", "ios"):
        muda_app = any(na_pasta(f, x) for f in alterados for x in RAIZ_PLAT[plat])
        js, _ = jp.escolher(Path(R, JORNADAS_MOBILE), plat, jornadas_alteradas(alterados, BASE_DO_PR or "", plat), tocados, matriz, muda_app, muda_codigo_comum(alterados, plat))
        out += falta_das_jornadas(plat, js, matriz, resultados, functools.partial(pastas, plat=plat))
    return out


def modulos_de_outras_telas(item: dict, plat: str, d: dict) -> list[str]:
    """Pastas dos módulos de cliente que não desenham este item do roteiro: mudança nelas não envelhece a captura.

    O módulo da tela vem dos RFs do item (`config.json` de 11-especificacoes) e da rota web. Se algum RF não aponta um
    módulo que exista na plataforma (ex.: a navegação, que fica no shell), a lista é vazia e o app inteiro conta.
    Item que outro módulo guarda (`modulo`): a tela é de lá, então os módulos de cliente de lá também contam.
    """
    modelo = MODULOS_PLAT[plat]
    pasta = lambda m: modelo.format(m=m, M=m.capitalize())
    cfg = ler_json(f"11-especificacoes/{d['modulo']}/config.json", {})
    caps = {r["id"]: r["capacidade"] for r in d["rfs"]}
    dela = {cfg.get("modulo_por_rf", {}).get(x) or cfg.get("modulo_por_capacidade", {}).get(caps.get(x)) or "?" for x in item.get("rfs", [])}
    if not dela or any(not os.path.isdir(os.path.join(R, pasta(m))) for m in dela):
        return []
    if item.get("modulo"):
        de_la = ler_json(f"11-especificacoes/{item['modulo']}/config.json", {})
        dela |= set(de_la.get("modulo_por_capacidade", {}).values()) | set(de_la.get("modulo_por_rf", {}).values())
    dela.add(re.split(r"[/?#]", ((item.get("web") or {}).get("rota") or "").lstrip("/"))[0])
    raiz_mods = os.path.dirname(modelo)
    return sorted(f"{raiz_mods}/{m}" for m in rr.listar_dirs(raiz_mods) if f"{raiz_mods}/{m}" not in {pasta(x) for x in dela if x})


def cobrar_rf(r: dict, d: dict, afetados, plats_afetadas, com_e2e: bool) -> tuple[list[str], list[str]]:
    """Bloqueios e avisos de um RF nos componentes e plataformas dados.

    `com_e2e`: no portão de qualidade, caso sem jornada que passou contra dev bloqueia; no de código, só avisa (DEC-663).
    """
    rid, bloqueios, avisos = r["id"], [], []
    cmp_g = {chave_captura(c): c for c in d["aderencia"]["comparacoes"]}
    ck = {c["chave"]: c for c in r["checks"]}
    if ck["registro"]["status"] == FALHA:
        bloqueios.append(f"{rid}: registro de validação — {ck['registro']['detalhe']}")
    for comp, dec in (r.get("base_adiada") or {}).items():
        if comp in afetados:
            avisos.append(f"{rid}: base a revalidar em {ROTULO_COMP.get(comp, comp)} adiada ({dec})")
    if r.get("a_revalidar") is not None:
        comps = set(r["a_revalidar"])
        if not comps or comps & set(afetados):
            aqui = sorted(comps & set(afetados))
            bloqueios.append(f"{rid}: {ck['base']['detalhe']} (`validacao.py revalidar"
                             + (f" --componentes`, em {', '.join(ROTULO_COMP.get(c, c) for c in aqui)}" if aqui else "`") + ")")
        else:
            avisos.append(f"{rid}: ainda a revalidar em {', '.join(ROTULO_COMP.get(c, c) for c in sorted(comps))}, que este PR não muda")
    for c, ts in r["testes"].items():
        for t in (t for t in ts if t["status"] == "falhou"):
            if not com_e2e and (c, t.get("suite")) in (("web-app", "e2e"), ("mcp-membros", "e2e")):   # abriu o app publicado, sem o PR; quem muda a jornada responde em `suites_do_pr`
                avisos.append(f"{rid}: jornada do {'web' if c == 'web-app' else 'MCP'} falhou contra dev, que ainda não tem o PR — {t['nome'][:80]}")
            else:
                bloqueios.append(f"{rid}: teste falhando em {ROTULO_COMP.get(c, c)} — {t['nome'][:80]}")
    # Verificação adiada com decisão (`adiamentos` da config.json) não bloqueia: o adiamento fica nos avisos.
    exec_adiada = ck.get("execucao", {}).get("status") == ADIADO
    crit_adiado = ck.get("criterios", {}).get("status") == ADIADO
    for c in r["componentes"]:
        if c in afetados and not exec_adiada and not r["testes"].get(c):
            bloqueios.append(f"{rid}: nenhum teste executado em {ROTULO_COMP.get(c, c)} cita o RF")
    # Cobertura por cenário: cada cenário do RF precisa, em cada componente afetado, de uma linha no registro com
    # teste passando (ou `N/A — motivo`). Um teste qualquer que cite o RF não basta.
    crit_adi = r.get("criterios_adiados") or {}
    for chave_l, dec in crit_adi.items():
        comp, cid = chave_l.split("|")
        if comp in afetados:
            avisos.append(f"{rid}: cenário {cid} em {ROTULO_COMP.get(comp, comp)} adiado ({dec})")
    for x in r["sem_linha"]:
        if f"{x['componente']}|{x['cenario']}" in crit_adi:
            continue
        if x["componente"] in afetados and not crit_adiado:
            bloqueios.append(f"{rid}: cenário {x['cenario']} ({x['titulo'][:60]}) sem teste ligado em "
                             f"{ROTULO_COMP.get(x['componente'], x['componente'])} (`auditoria_dev.py ligar {d['modulo']}`)")
    for cen in r["cenarios"]:
        for l in cen["linhas"]:
            comp_l = val.COMPONENTES.get(l["componente"], l["componente"])
            t = l["teste"].strip("` ")
            if f"{comp_l}|{cen['id']}" in crit_adi:
                continue
            if comp_l in afetados and not crit_adiado and not val.criterio_coberto(l):
                if not com_e2e and val.camada_do_nivel(l["nivel"]) == "e2e":
                    continue   # contado abaixo, com os casos da tabela
                bloqueios.append(f"{rid}: cenário {cen['id']} sem teste passando em {ROTULO_COMP.get(comp_l, comp_l)} "
                                 f"({'sem teste' if not t else 'resultado: ' + (l['resultado'] or 'vazio')})")
    # Casos de teste aprovados: cada caso × componente afetado precisa do teste na camada declarada.
    e2e: list[str] = []
    for f in r.get("casos_faltas", []) if ck.get("casos", {}).get("status") != ADIADO else []:
        if f["componente"] not in afetados:
            continue
        if f["camada"] == "e2e" and not com_e2e:
            e2e.append(f"{f['caso']} ({ROTULO_COMP.get(f['componente'], f['componente'])}: {f.get('motivo') or SEM_JORNADA})")
            continue
        bloqueios.append(f"{rid}: caso {f['caso']} ({f['titulo'][:50]}) sem teste {rr.ROTULO_CAMADA[f['camada']]} passando em "
                         f"{ROTULO_COMP.get(f['componente'], f['componente'])} (registro com `Nível` {f['camada']}"
                         + (", captura do roteiro que cite o cenário" if f["camada"] == "screenshot" else "")
                         + (", ou a jornada da matriz E2E" if f["camada"] == "e2e" else "") + ")"
                         + (f": {f['motivo']}" if f.get("motivo") else ""))
    if e2e:
        avisos.append(f"{rid}: falta o E2E contra dev de {', '.join(e2e)}; não bloqueia o PR, mas o RF só conta como implementado com a jornada "
                      "passando (DEC-663). Depois do merge, quem muda o caso escreve a jornada")
    for item in d["roteiro"]:
        if rid not in item.get("rfs", []):
            continue
        for plat in item.get("plataformas", []):
            if plat not in plats_afetadas or plat not in r["plataformas_ui"]:
                continue
            raizes, outras = ((RAIZ_ADMIN, []) if plat == "web" and so_backoffice(r["componentes"])
                              else (RAIZ_PLAT[plat], modulos_de_outras_telas(item, plat, d)))
            cs = [c for c in d["capturas"] if c.get("roteiro") == item["id"] and c["plataforma"] == plat and c.get("modulo") == item.get("modulo")]
            # Adiamento com `componentes`: nessa plataforma e tela, o que ele adia vira aviso.
            adi_v = next((x for x in r.get("adiamentos", []) if adiamento_limitado(x, "visual")
                          and adiamento_cobre(x, "visual", plataforma=plat, tela=item.get("tela"))), None)
            adi_d = next((x for x in r.get("adiamentos", []) if adiamento_limitado(x, "design")
                          and adiamento_cobre(x, "design", plataforma=plat, tela=item.get("tela"))), None)
            if adi_v and (not cs or all(captura_velha(c.get("sha", ""), raizes, outras) for c in cs)):
                avisos.append(f"{rid}: captura `{item['id']}` ({ROTULO_PLAT[plat]}) adiada ({onde_retoma(adi_v)})")
                continue
            if not cs:
                A_REFAZER.setdefault((item.get("modulo", d["modulo"]), plat), set()).add(item["id"])
                bloqueios.append(f"{rid}: falta captura `{item['id']}` ({ROTULO_PLAT[plat]})")
            elif all(captura_velha(c.get("sha", ""), raizes, outras) for c in cs):
                A_REFAZER.setdefault((item.get("modulo", d["modulo"]), plat), set()).add(item["id"])
                bloqueios.append(f"{rid}: captura `{item['id']}` ({ROTULO_PLAT[plat]}) é de antes da última mudança no módulo da tela ou na base comum do app")
            else:
                imgs = [] if plat in item.get("so_evidencia", []) else capturas_de_estado(cs)
                if imgs and so_captura_de_execucao(cs):
                    avisos.append(f"{rid}: captura `{item['id']}` ({ROTULO_PLAT[plat]}) só existe por fluxo de ponta a ponta; "
                                  "falta a captura de estado (Roborazzi, swift-snapshot-testing) para comparar com o protótipo")
                cmp = [cmp_g[chave_captura(c)] for c in imgs if chave_captura(c) in cmp_g]
                if adi_d:
                    ruins = [x["arquivo"] for x in cmp if x.get("status") != "excecao"
                             and (x["aderencia"] < x.get("limiar", d["aderencia"]["limiar"]) or x.get("regioes") or x.get("excecao_invalida"))]
                    if ruins or (imgs and not cmp):
                        avisos.append(f"{rid}: aderência de `{item['id']}` ({ROTULO_PLAT[plat]}) adiada ({onde_retoma(adi_d)})"
                                      + (f": {', '.join(f'`{a}`' for a in ruins)}" if ruins else ": sem comparação"))
                    cmp, imgs = [x for x in cmp if x.get("status") == "excecao"], []
                if imgs and not cmp:
                    bloqueios.append(f"{rid}: captura `{item['id']}` ({ROTULO_PLAT[plat]}) sem comparação com o protótipo (`comparar-design.cjs`)")
                for x in cmp:
                    if x.get("status") == "excecao":
                        avisos.append(f"{rid}: `{x['arquivo']}` aceita por exceção ({x['excecao']}), aderência {x['aderencia']:.1%}")
                        continue
                    if x.get("excecao_invalida"):
                        bloqueios.append(f"{rid}: `{x['arquivo']}` perdeu a exceção {x['excecao_invalida']}")
                    limiar = x.get("limiar", d["aderencia"]["limiar"])
                    if x["aderencia"] < limiar:
                        bloqueios.append(f"{rid}: `{x['arquivo']}` com aderência {x['aderencia']:.0%} ao protótipo (mínimo {limiar:.0%})")
                    if x.get("regioes"):
                        bloqueios.append(f"{rid}: `{x['arquivo']}` diverge do protótipo em: {descrever_regioes(x)}")
            if cs and all(c.get("origem") in ("adb", "simctl", "manual") for c in cs):
                avisos.append(f"{rid}: captura `{item['id']}` ({ROTULO_PLAT[plat]}) é assistida; automatizar (ADR-0044)")
    return bloqueios, avisos


def qualidade_da_capacidade(mod: str, cap: str, d: dict, cfg: dict, sem_classe: list[str]) -> dict:
    """Portão de qualidade de uma capacidade: todos os RFs dela, em todos os componentes e plataformas."""
    rfs = [r for r in d["rfs"] if r["capacidade"] == cap]
    comps = {c for r in rfs for c in r["componentes"]}
    bloqueios, avisos = estado_do_modulo(mod, d.get("config_erros", []), sem_classe,
                                         {r["id"] for r in rfs} | {t for r in rfs for t in r["telas"]}, False, set(), inteiro=True)
    for s in cfg["suites"]:
        if s["componente"] in comps:
            bloqueios += estado_da_suite(mod, s)[0]
    for r in rfs:
        b, w = cobrar_rf(r, d, comps, set(RAIZ_PLAT), com_e2e=True)
        bloqueios, avisos = bloqueios + b, avisos + w
        if r["veredito"] == "adiado":
            avisos.append(f"{r['id']}: adiado ({r['adiamento']['decisao']}; retoma em: {r['adiamento']['gatilho']})")
    # DEC-2385: a jornada que seguiu por um contorno passou, mas não prova o caso dele
    avisos += [x for x in avisos_das_jornadas([(COMP_DA_JORNADA[p][0], mod) for p in ("and", "ios")]) if any(r["id"] in x for r in rfs)]
    bloqueios += [f"fechamento — {f[:260]}" for f in o_que_falta({"rfs": rfs})]
    return {"capacidade": f"{mod}/{cap}", "total": len(rfs), "completos": sum(r["veredito"] == "completo" for r in rfs),
            "adiados": sum(r["veredito"] == "adiado" for r in rfs), "bloqueios": list(dict.fromkeys(bloqueios)), "avisos": avisos}


def contagem_da_capacidade(mod: str, cap: str, d: dict, cfg: dict, sem_classe: list[str]) -> dict:
    """A mesma cobrança, só para o resumo do portão de código: os RFs que o PR não toca não entram em `capturas_a_refazer`."""
    do_pr = {chave: set(ids) for chave, ids in A_REFAZER.items()}
    try:
        return qualidade_da_capacidade(mod, cap, d, cfg, sem_classe)
    finally:
        A_REFAZER.clear()
        A_REFAZER.update(do_pr)


def pacote_sem_classe(mod: str, ctx: dict) -> list[str]:
    pac = mudancas_do_pacote(mod, ctx)
    return pac["sem_classe"] if pac else []


def resumo_por_capacidade(mod: str, d: dict) -> list[dict]:
    cfg, sem_classe = config(mod), pacote_sem_classe(mod, esp.contexto(mod))
    out = []
    for cap in dict.fromkeys(r["capacidade"] for r in d["rfs"]):
        q = qualidade_da_capacidade(mod, cap, d, cfg, sem_classe)
        out.append({"id": nome_curto(f"{mod}/{cap}"), "completos": q["completos"], "total": q["total"], "faltam": len(q["bloqueios"])})
    return out


def relatorios_do_gate(a, mods: list[str]) -> None:
    if a.sem_relatorio:
        return
    for mod in mods:
        destino = a.publicar and (os.path.join(a.publicar, mod) if len(mods) > 1 else a.publicar)
        cmd_auditar(argparse.Namespace(modulo=mod, publicar=destino))


def imprimir_resultado(bloqueios: list[str], avisos: list[str]) -> None:
    for b in bloqueios:
        print(f"  ✗ {b}")
    for w in avisos:
        print(f"  ! {w}")


def imprimir_capturas_a_refazer(refazer: dict[str, list[str]]) -> None:
    """Só as capturas que faltam ou que o PR envelheceu, com o comando de cada plataforma (DEC-731)."""
    if not refazer:
        return
    print("\nCapturas a refazer (só estas; o resto continua valendo):")
    for chave, ids in refazer.items():
        mod, plat = chave.split("/")
        print(f"  {mod} ({ROTULO_PLAT.get(plat, plat)}): {', '.join(ids)}")
        if plat == "web":
            print(f"    node {PASTA}/_ferramentas/capturar-web.cjs {mod} --so {','.join(ids)}")


def cmd_gate(a) -> None:
    (portao_de_qualidade if a.fechamento else portao_de_codigo)(a)


def portao_de_qualidade(a) -> None:
    """`gate <modulo>/<capacidade> --fechamento`; com só o módulo, todas as capacidades dele (ADR-0081)."""
    global BASE_DO_PR
    BASE_DO_PR = None   # o de qualidade cobra qualquer mudança depois da captura (DEC-731)
    if not a.alvo:
        sys.exit("Diga a capacidade: `gate 03/execucao-de-treino --fechamento` (ou o módulo, para todas).")
    if a.rfs or a.capacidades:
        sys.exit("`--rfs` e `--capacidades` são do portão de código; aqui a capacidade vai no alvo.")
    capacidades = set(mapa_de_capacidades().values())
    caps = [resolver_capacidade(a.alvo, capacidades)] if "/" in a.alvo.strip("/") and not a.alvo.startswith(rr.PASTA_RF) else \
        sorted(c for c in capacidades if c.startswith(rr.resolver_modulo(a.alvo) + "/"))
    mod = caps[0].split("/")[0]
    d, cfg, sem_classe = coletar(mod), config(mod), pacote_sem_classe(mod, esp.contexto(mod))
    res = [qualidade_da_capacidade(mod, c.split("/")[1], d, cfg, sem_classe) for c in caps]
    print(f"Portão de qualidade — {nome_curto(caps[0]) if len(caps) == 1 else mod} @ {sha_atual()}")
    for q in res:
        curto = nome_curto(q["capacidade"])
        gravar_json(f"{pasta_mod(mod)}/{LOCAL}/fechamento-{curto.split('/')[1]}.json",
                    {**q, "sha": sha_atual(), "data": agora(), "passou": not q["bloqueios"]})
        print(f"\n{curto}: {q['completos']} de {q['total']} RFs completos" + (f", {q['adiados']} adiado(s) com decisão" if q["adiados"] else "")
              + (f"; faltam {len(q['bloqueios'])} itens" if q["bloqueios"] else "; passou"))
        imprimir_resultado(q["bloqueios"], q["avisos"])
    relatorios_do_gate(a, [mod])
    faltam = [q for q in res if q["bloqueios"]]
    print("\nResultado: " + (f"BLOQUEADO ({sum(len(q['bloqueios']) for q in faltam)} itens em {len(faltam)} de {len(res)} capacidade(s))" if faltam
                             else "PASSOU — " + ("o módulo pode fechar." if len(res) > 1 else "a capacidade pode ser dada por concluída.")))
    if faltam:
        sys.exit(1)


def portao_de_codigo(a) -> None:
    """`gate --base origin/main`: uma vez por PR, sobre os RFs que o código dele toca (ADR-0081)."""
    if a.alvo:
        sys.exit("O portão do PR não recebe mais o módulo (ADR-0081): rode `gate --base origin/main` uma vez por PR. "
                 f"Para fechar uma capacidade, `gate {a.alvo} --fechamento`.")
    mapa = mapa_de_capacidades()
    base = git("merge-base", a.base, "HEAD").strip() or a.base
    global BASE_DO_PR
    BASE_DO_PR = base
    A_REFAZER.clear()
    alterados, gerados, citados = mudancas_do_pr(base)
    do_codigo = sorted(f for f in alterados if f.startswith(CODIGO))
    produto = [f for f in do_codigo if f.startswith(PRODUTO) and conta_no_portao(f, gerados) and not TESTE.search(f)]
    pedidos = rfs_pedidos(a.rfs, mapa)
    tocados = (citados & set(mapa)) | pedidos
    declarado = [x.strip() for x in (a.capacidades or "").split(",") if x.strip()]
    declaradas = [resolver_capacidade(x, set(mapa.values())) for x in declarado if x != COMPARTILHADO]
    bloqueios, avisos = falta_declarar(produto, tocados, declaradas, COMPARTILHADO in declarado, mapa), []
    caps = sorted({mapa[x] for x in tocados})
    for f in do_codigo:
        nome = re.sub(r"[^a-z0-9]", "", os.path.basename(f).lower())
        rid = next((x for x in mapa if re.sub(r"[^a-z0-9]", "", x.lower()) in nome), None)
        if rid and rid not in tocados and not f.startswith(JORNADAS):
            avisos.append(f"{rid}: o arquivo de teste dele muda ({f}), mas o RF não foi achado no diff; se o PR muda o RF, some com `--rfs`")

    mods = rr.listar_dirs(rr.PASTA_RF)
    mods = [m for m in mods if re.match(r"\d\d-", m)]
    cfgs = {m: config(m) for m in mods}
    comp_p: dict[str, set[str]] = {}
    for cfg in cfgs.values():
        for c, ps in pastas_comp(cfg).items():
            comp_p.setdefault(c, set()).update(p for p in ps if not (p.rstrip("/") + "/").startswith(JORNADAS))
    # DEC-2941: README e arquivo gerado que só ganha linhas não cobram o app em que o PR não escreve
    componentes_a_mao = val.componentes_do_pr(base)
    contam = dizem_a_plataforma(alterados, gerados, componentes_a_mao, base)
    afetados = sorted(c for c, ps in comp_p.items() if any(na_pasta(f, p) for f in contam for p in ps))
    plats = {p for p, raizes in [*RAIZ_PLAT.items(), ("web", RAIZ_ADMIN)] if any(na_pasta(f, x) for f in contam for x in raizes)}
    mods_tocados = sorted({c.split("/")[0] for c in caps})
    bloqueios += suites_do_pr(cfgs, afetados, set(mods_tocados), contam)
    bloqueios += jornadas_do_portao(contam, tocados, mapa)
    avisos += avisos_das_jornadas([(COMP_DA_JORNADA[p][0], m) for p in ("and", "ios") for m in mods])
    # DEC-933: o RF que o próprio PR muda (história, regra ou registro) não entra com a validação a revalidar,
    # mesmo sem código no PR; a dívida dos RFs que o PR não muda segue as regras acima (DEC-662)
    # DEC-2661: com código no PR, só bloqueia o que falta nos componentes que ele muda
    for rid in sorted(val.rfs_mudados(base)):
        dele, outros = val.a_revalidar(rid, componentes_a_mao)
        if dele:
            bloqueios.append(f"{rid}: o PR muda o RF e a validação ficou a revalidar — {dele} (`validacao.py revalidar {rid}`, DEC-933)")
        if outros:
            avisos.append(f"{rid}: validação a revalidar só em componentes que este PR não muda — {outros} (DEC-2661)")

    resumo_caps = []
    cat_base = None
    for mod in mods:
        ctx = esp.contexto(mod)
        sem_classe, do_pr = pacote_sem_classe(mod, ctx), set()
        if sem_classe:
            if cat_base is None:
                cat_base = json.loads(git("show", f"{base}:{CATALOGO_JSON}") or "{}").get("textos") or {}
            do_pr = itens_mudados_pelo_pr(mod, sem_classe, alterados, {n: t["prototipo"] for n, t in _telas_do_modulo(ctx).items()},
                                          cfgs[mod].get("dados_de_exemplo") or f"{DADOS_EXEMPLO_DIR}/{mod}.json",
                                          cat_base, ler_json(CATALOGO_JSON, {}).get("textos") or {})
        d = coletar(mod) if mod in mods_tocados else {"rfs": [], "config_erros": regras_de_cobranca(mod)["erros"]}
        meus = [r for r in d["rfs"] if r["id"] in tocados]
        b, w = estado_do_modulo(mod, d["config_erros"], sem_classe, {r["id"] for r in meus} | {t for r in meus for t in r["telas"]},
                                f"{pasta_mod(mod)}/config.json" in alterados, do_pr)
        bloqueios, avisos = bloqueios + [f"{mod}: {x}" for x in b], avisos + ([f"{mod}: {x}" for x in w] if meus else [])
        for r in meus:
            b, w = cobrar_rf(r, d, afetados, plats, com_e2e=False)
            bloqueios, avisos = bloqueios + b, avisos + w
        for cap in dict.fromkeys(r["capacidade"] for r in meus):
            q = contagem_da_capacidade(mod, cap, d, cfgs[mod], sem_classe)
            resumo_caps.append({"id": nome_curto(q["capacidade"]), "rfs_tocados": sorted(r["id"] for r in meus if r["capacidade"] == cap),
                                "completos": q["completos"], "total": q["total"], "faltam_para_fechar": len(q["bloqueios"])})
    linhas = tamanho_do_pr(base, produto)
    if linhas > TETO_DO_PR:
        avisos.append(f"PR grande: {linhas} linhas de código de produto (teto de cerca de {TETO_DO_PR}, DEC-732). "
                      "Divida por RF ou capacidade e plataforma, ou explique na descrição por que não dá")
    vezes, outras = merges_do_pr(a.base, base)
    if vezes > 1:
        avisos.append(f"a base foi trazida {vezes} vezes para este PR; traga-a uma vez só, quando chegar a vez dele na fila (DEC-730)")
    if outras:
        avisos.append(f"{outras} merge(s) de branch que ainda não está em {a.base}: PR empilhado (DEC-730). "
                      "Cada PR parte da base, depois que aquilo de que depende entrou")
    refazer = {f"{m}/{p}": sorted(ids) for (m, p), ids in sorted(A_REFAZER.items())}
    bloqueios = list(dict.fromkeys(bloqueios))
    res = {"sha": sha_atual(), "base": a.base, "linhas_de_produto": linhas, "capturas_a_refazer": refazer, "data": agora(), "declarado": declarado, "capacidades": resumo_caps,
           "componentes_afetados": afetados, "plataformas_afetadas": sorted(plats), "rfs_tocados": sorted(tocados),
           "rfs_declarados": sorted(pedidos), "bloqueios": bloqueios, "avisos": avisos, "passou": not bloqueios}
    gravar_json(f"{PASTA}/{LOCAL}/gate.json", res)
    print(f"Portão de código — {res['sha']} contra {a.base}")
    print(f"  componentes que o PR muda: {', '.join(afetados) or 'nenhum'}")
    print(f"  Capacidades: {', '.join(c['id'] for c in resumo_caps) or (COMPARTILHADO if COMPARTILHADO in declarado else 'nenhuma')}")
    for c in resumo_caps:
        print(f"  {c['id']}: toca {', '.join(c['rfs_tocados'])}; {c['completos']} de {c['total']} RFs completos; "
              f"faltam {c['faltam_para_fechar']} itens para fechar a capacidade")
    imprimir_resultado(bloqueios, avisos)
    imprimir_capturas_a_refazer(refazer)
    relatorios_do_gate(a, mods_tocados)
    print("\nResultado: " + ("PASSOU — pode abrir o PR; anexe ou linke o relatório." if not bloqueios else f"BLOQUEADO ({len(bloqueios)})"))
    if bloqueios:
        sys.exit(1)


# ------------------------------------------------------------------ pré-voo (antes do código)

def _textos_do_catalogo() -> list[str]:
    cat = ler_json(CATALOGO_JSON, {})
    return [v["pt-BR"] for v in (cat.get("textos") or {}).values() if isinstance(v, dict) and isinstance(v.get("pt-BR"), str)]


def _padrao_texto(t: str) -> re.Pattern:
    """Texto com `{parâmetro}` vira padrão; espaços e aspas tipográficas não contam."""
    partes = [re.escape(p) for p in re.split(r"\{[^}]*\}", " ".join(t.split()))]
    return re.compile("^" + ".+?".join(partes) + "$", re.S)


def _nomes_de_exemplo() -> set[str]:
    achados: set[str] = set()

    def anda(o):
        if isinstance(o, dict):
            for v in o.values():
                anda(v)
        elif isinstance(o, list):
            for v in o:
                anda(v)
        elif isinstance(o, str) and 1 < len(o) < 80:
            achados.add(o)
    anda(ler_json(DADOS_EXEMPLO_JSON, {}))
    # Dados de exemplo de cada módulo e artefatos anexos (catálogos de alimentos, nutrientes, restrições…): nome de alimento,
    # de receita ou de alérgeno citado num cenário é dado, não texto de interface.
    for arq in glob.glob(os.path.join(R, os.path.dirname(DADOS_EXEMPLO_JSON), "*.json")) + glob.glob(os.path.join(R, os.path.dirname(DADOS_EXEMPLO_JSON), "..", "*", "*.json")):
        if arq.endswith(".schema.json") or "catalogo-de-textos" in arq:
            continue
        anda(ler_json(os.path.relpath(arq, R), {}))
    return achados


_UNIDADES = re.compile(r"(?<![^\W\d_])(kcal|kj|kg|mg|mcg|g|ml|l|cm|mm|km|m|min|h|s|oz|fl|lb|de|e|a|por|em|às|até)(?![^\W\d_])", re.I)


def _frase_composta_coberta(q: str, padroes_ci: list, exemplos_ord: list[str]) -> bool:
    """Frase de cenário que junta rótulo e valor ("Restam 730 kcal", "Pão italiano · 2 fatias"): cada parte, sem os dados de
    exemplo, os números e as unidades, ou não sobra (é dado) ou é um texto do catálogo. A mesma leitura do `auditar-prototipo.cjs`."""
    for parte in re.split(r"\s+[·•|–—]\s+|:\s+", q):
        resto = parte
        for ex in exemplos_ord:
            resto = re.sub(re.escape(ex), " ", resto, flags=re.I)
        resto = _UNIDADES.sub(" ", re.sub(r"[\d.,:%/+×()\-–—·•°'\"!?]", " ", resto))
        resto = " ".join(resto.split())
        if len(resto.replace(" ", "")) < 3:
            continue
        if not any(p.match(resto) for p in padroes_ci) and not any(p.match(" ".join(parte.split())) for p in padroes_ci):
            return False
    return True


def _prototipo_da_tela(mod: str, tela: str) -> str:
    """Conteúdo do protótipo aprovado da tela, sem as marcações, para procurar um texto."""
    achados = glob.glob(os.path.join(R, TELAS_DIR, "*", "*", tela, "*.dc.html"))
    txt = ""
    for p in achados:
        with open(p, encoding="utf-8") as f:
            txt += html.unescape(f.read())
    return " ".join(txt.split())


def nome_da_tela(tela) -> str:
    """Nome da tela sem o módulo de design: o roteiro escreve `compartilhado/NavegacaoPrincipal` quando a tela é de
    outro módulo (como o comparar-design.cjs lê), e o README da tela diz só `NavegacaoPrincipal`."""
    return (tela or "").rsplit("/", 1)[-1]


def itens_da_tela(itens: list[dict], rid: str, tela: str, plat: str) -> list[dict]:
    """Itens do roteiro que provam o RF nesta tela e plataforma, também pela tela de outro tamanho."""
    return [i for i in itens if rid in i.get("rfs", []) and plat in i.get("plataformas", [])
            and tela in {nome_da_tela(x) for x in [i.get("tela")] + [v.get("tela") for v in (i.get("design_por_tamanho") or {}).values()]}]


def roteiro_cobrado(rid: str, tela: str, plat: str, regras: dict, adiadas) -> bool:
    """O RF precisa de um item do roteiro nesta tela e plataforma? Não, se a tela é só de outra plataforma, se está
    adiada, ou se o RF foi decidido como sem evidência visual (`sem_visual`: gesto, foco, ordem de leitura)."""
    regra = regras["telas"].get(tela)
    if regra and plat not in regra["plataformas"]:
        return False
    return tela not in adiadas and rid not in regras["sem_visual"]


def pre_voo(mod: str, ctx: dict) -> tuple[dict, dict]:
    """Checagens de leitura do pré-voo: devolve os grupos de achados e as regras de cobrança."""
    rot = roteiro(mod).get("capturas", []) + capturas_de_outros_modulos(mod, {r["id"] for r in ctx["rfs"]})["roteiro"]
    regras = regras_de_cobranca(mod)
    catalogo = _textos_do_catalogo()
    padroes = [(_padrao_texto(t), t) for t in catalogo]
    exemplos = _nomes_de_exemplo()
    padroes_ci = [re.compile(p.pattern, re.S | re.I) for p, _ in padroes]
    exemplos_ord = sorted((e for e in exemplos if len(e) >= 3), key=len, reverse=True)
    todas_telas = {os.path.basename(os.path.dirname(p)) for p in glob.glob(os.path.join(R, TELAS_DIR, "*", "*", "*", "*.dc.html"))}
    sigla = next((m.group(1) for r in ctx["rfs"] for m in [re.match(r"RF-([A-Z]+)-", r["id"])] if m), "")
    grupos: dict[str, list[str]] = {k: [] for k in ("roteiro", "tela_nao_cita", "outro_modulo", "texto_catalogo", "texto_prototipo")}
    # Um cenário pode citar um texto de outra tela do módulo (um selo da lista, por exemplo): procura-se em todas.
    protos_mod = {t["nome"]: _prototipo_da_tela(mod, t["nome"]) for r in ctx["rfs"] for t in r["telas"]}

    for r in ctx["rfs"]:
        rid, rf = r["id"], r["rf"]
        hist = rf.get("historia", "")
        telas = [t["nome"] for t in r["telas"]]
        plats = list(dict.fromkeys(PLATAFORMAS_UI[c] for c in r["comps"] if c in PLATAFORMAS_UI))
        adiadas = {t for x in regras["adiamentos"].get(rid, []) if "visual" in x["verificacoes"] for t in (x.get("telas") or telas)}

        # 1. O roteiro pede captura de cada tela do RF em cada plataforma de interface do RF?
        for t in telas:
            for p in plats:
                if not roteiro_cobrado(rid, t, p, regras, adiadas):
                    continue
                if not itens_da_tela(rot, rid, t, p):
                    grupos["roteiro"].append(f"{rid}: sem item no roteiro para a tela {t} em {ROTULO_PLAT[p]} "
                                             f"(acrescente o item, ou decida `telas_por_plataforma` / `adiamentos`)")

        # 2. O RF cita uma tela que não cita o RF de volta?
        for t in sorted(todas_telas):
            if t not in telas and re.search(r"`" + re.escape(t) + r"`", hist):
                grupos["tela_nao_cita"].append(f"{rid}: a história cita a tela `{t}`, mas o README da tela não lista o RF em \"Requisitos\"")

        # 3. Textos citados nos cenários: estão no catálogo? aparecem no protótipo das telas do RF?
        for bloco in val.blocos_gherkin(hist):
            for linha in bloco.splitlines():
                if linha.count('"') % 2:
                    continue
                for q in re.findall(r'"([^"]+)"', linha):
                    q = " ".join(q.split())
                    if len(q) < 4 or not (q[0].isupper() or q[0].isdigit()) or q in exemplos or "@" in q:
                        continue
                    no_catalogo = (any(p.match(q) for p, _ in padroes) or any(_padrao_texto(q).match(t) for t in catalogo if "{" in q)
                                   or _frase_composta_coberta(q, padroes_ci, exemplos_ord))
                    if not no_catalogo:
                        grupos["texto_catalogo"].append(f"{rid}: \"{q}\" não está no catálogo de textos (pt-BR)")
                    fixo = max(re.split(r"\{[^}]*\}", q), key=len).strip()
                    if telas and len(fixo) >= 4 and not any(fixo in p for p in protos_mod.values()):
                        grupos["texto_prototipo"].append(f"{rid}: \"{q}\" não aparece em nenhum protótipo do módulo (telas do RF: {', '.join(telas)})")

        # 4. O RF ou as telas dele dependem de outro módulo?
        outros = set()
        fontes = [hist] + [rr.ler(t["caminho"]) for t in r["telas"] if t.get("caminho")]
        for txt in fontes:
            outros |= {m for m in re.findall(r"\b(?:RF|RN)-([A-Z]+)-[A-Z]+-\d{3}", txt) if m not in (sigla, "APP")}
        if regras["adiamentos"].get(rid):
            outros = set()      # já decidido: o adiamento está na config.json, com a DEC
        if outros and telas:
            grupos["outro_modulo"].append(f"{rid}: cita regras ou requisitos de {', '.join(sorted(outros))} "
                                          f"(telas: {', '.join(telas)}); se a tela só fecha com esse módulo, registre um adiamento")

    return grupos, regras


def cmd_pre_voo(a) -> None:
    """Checagens de leitura para rodar antes de implementar um módulo. Não altera nada."""
    mod = rr.resolver_modulo(a.modulo)
    grupos, regras = pre_voo(mod, esp.contexto(mod))
    titulos = {
        "roteiro": "Para decidir — telas sem item no roteiro de captura",
        "tela_nao_cita": "Para decidir — RF cita uma tela que não cita o RF",
        "outro_modulo": "Para decidir — dependência de outro módulo",
        "texto_catalogo": "Para conferir — textos dos cenários fora do catálogo (pode ser dado de exemplo)",
        "texto_prototipo": "Para conferir — textos dos cenários que nenhum protótipo do módulo mostra",
    }
    decidir = sum(len(set(grupos[k])) for k in ("roteiro", "tela_nao_cita", "outro_modulo")) + len(regras["erros"])
    conferir = sum(len(set(grupos[k])) for k in ("texto_catalogo", "texto_prototipo"))
    total = decidir + conferir
    print(f"Pré-voo — {mod} @ {sha_atual()} (só leitura; rode antes de implementar)")
    for e in regras["erros"]:
        print(f"  ✗ {e}")
    n = 0
    for k, titulo in titulos.items():
        itens = list(dict.fromkeys(grupos[k]))
        if not itens:
            print(f"  ok  {titulo}: nada")
            continue
        print(f"\n  {titulo} ({len(itens)}):")
        for i in itens:
            n += 1
            print(f"    {n:>3}. {i}")
    print("\n  Telas a atualizar (RF mais novo que o protótipo): "
          f"`python3 -I 10-revisoes-de-requisitos/_ferramentas/revisao_requisitos.py auditar {mod}`")
    print(f"\n{decidir} item(ns) para decidir e {conferir} texto(s) para conferir antes do código. Leve as decisões ao responsável num lote só,"
          "\ncom uma recomendação por item; cada decisão vira DEC-NNN no mesmo turno (AGENTS.md, seção 7, regra 16).")
    if a.estrito and decidir:
        sys.exit(1)


# ------------------------------------------------------------------ consistência dos protótipos (mudança parcial × escopo)

ESTRUTURA_JS = f"{PASTA}/_ferramentas/estrutura-prototipo.cjs"
CONSISTENCIA_PY = f"{PASTA}/_ferramentas/consistencia_prototipo.py"
# Mudança nestes caminhos muda o desenho de todas as telas: a base é extraída para o módulo inteiro.
DESIGN_COMPARTILHADO = (f"{TELAS_DIR}/_compartilhado", "05-design/design-system/componentes/mfp-components.css", "05-design/design-system/tokens")


def _consistencia():
    return _ferramenta("consistencia_prototipo", CONSISTENCIA_PY)


def escopo_das_telas(ctx: dict) -> dict[str, dict]:
    """tela → RFs que a citam, capacidades desses RFs e as outras telas das mesmas capacidades."""
    por_cap: dict[str, set[str]] = {}
    out: dict[str, dict] = {}
    for r in ctx["rfs"]:
        for t in r["telas"]:
            por_cap.setdefault(r["cap"], set()).add(t["nome"])
            e = out.setdefault(t["nome"], {"rfs": [], "capacidades": []})
            e["rfs"].append(r["id"])
            if r["cap"] not in e["capacidades"]:
                e["capacidades"].append(r["cap"])
    for nome, e in out.items():
        e["telas"] = sorted({t for c in e["capacidades"] for t in por_cap[c]} - {nome})
    return out


def irmaos_do_roteiro(mod: str) -> list[dict]:
    """Pares que o roteiro declara em `design_por_tamanho`: noutro tamanho a tela segue outro protótipo aprovado."""
    out = []
    for i in roteiro(mod).get("capturas", []):
        dpt = i.get("design_por_tamanho") or {}
        for z, v in dpt.items():
            b = (v.get("tela") or i.get("tela", ""), v.get("estado") or i.get("estado") or "")
            if b != (i.get("tela", ""), i.get("estado") or ""):
                out.append({"item": i["id"], "a": (i.get("tela", ""), i.get("estado") or ""), "b": b, "tamanho": z, "cobertos": sorted(dpt),
                            "navegacao": bool(v.get("navegacao"))})
    return out


def textos_dos_cenarios(ctx: dict) -> dict[str, list[tuple[str, str, str]]]:
    """tela → [(RF, Cnn, texto entre aspas no cenário)] dos RFs que citam a tela."""
    out: dict[str, list] = {}
    for r in ctx["rfs"]:
        if not r["telas"]:
            continue
        for n, (_, corpo) in enumerate(val.cenarios_texto(r["rf"].get("historia", "")), 1):
            for linha in corpo.splitlines():
                if linha.count('"') % 2:
                    continue
                for q in re.findall(r'"([^"]+)"', linha):
                    q = " ".join(q.split())
                    if len(q) >= 4 and (q[0].isupper() or q[0].isdigit()) and "@" not in q:
                        for t in r["telas"]:
                            out.setdefault(t["nome"], []).append((r["id"], f"C{n:02d}", q))
    return out


def _extrair_estrutura(mod: str, saida: str, ref: str = "", telas: list[str] | None = None) -> dict:
    cmd = ["node", os.path.join(R, ESTRUTURA_JS), mod, "--saida", os.path.join(R, saida)]
    if ref:
        cmd += ["--ref", ref]
    if telas is not None:
        cmd += ["--telas", ",".join(telas)]
    v = subprocess.run(cmd, cwd=R, capture_output=True, text=True)
    if v.returncode:
        sys.exit(f"estrutura-prototipo.cjs falhou: {(v.stdout + v.stderr).strip()[-400:]}")
    return ler_json(saida, {"telas": {}})


def _telas_mudadas(base: str, telas: dict[str, dict]) -> list[str] | None:
    """Telas cujo protótipo difere da base. None = tudo (mudou CSS ou runtime compartilhado)."""
    if subprocess.run(["git", "diff", "--quiet", base, "--", *DESIGN_COMPARTILHADO], cwd=R).returncode:
        return None
    out = []
    for nome, t in telas.items():
        antes = subprocess.run(["git", "show", f"{base}:{t['prototipo']}"], cwd=R, capture_output=True)
        if antes.returncode == 0 and hashlib.sha256(antes.stdout).hexdigest()[:16] != _hash_arquivo(t["prototipo"]):
            out.append(nome)
    return sorted(out)


def consistencia(mod: str, ctx: dict, base: str) -> dict:
    cp = _consistencia()
    cfg = config(mod)
    local = f"{pasta_mod(mod)}/{LOCAL}/consistencia"
    head = _extrair_estrutura(mod, f"{local}/head.json")
    telas = {n: {"prototipo": t["prototipo"]} for n, t in head["telas"].items()}
    mudadas = _telas_mudadas(base, telas) if base else []
    antes = None
    if base and (mudadas is None or mudadas):
        antes = _extrair_estrutura(mod, f"{local}/base.json", base, mudadas)
    esc_ = escopo_das_telas(ctx)
    # TabBar no celular, rail e gaveta são do app da família; o web-admin-app é só de desktop e tem a navegação dele.
    do_app = any(c in PLATAFORMAS_UI and c != "web-admin-app" for r in ctx["rfs"] for c in r["comps"])
    res = cp.Analise(head, antes, esc_, irmaos_do_roteiro(mod), textos_dos_cenarios(ctx), regras_de_tamanho=do_app).tudo()
    achados, aceitos = cp.aplicar_aceitos(res["achados"], (cfg.get("consistencia") or {}).get("aceitos", []))
    saida = {"modulo": mod, "sha": sha_atual(), "base": base, "gerado_em": agora(), "telas": {}, "escopo": {}, "achados": achados, "aceitos": aceitos}
    for nome, t in sorted(head["telas"].items()):
        saida["telas"][nome] = {"hash": t["hash"], "por_tamanho": res["por_tamanho"].get(nome, {}), "mudou": res["mudou"].get(nome, {})}
    for nome in sorted(res["mudou"]):
        e = esc_.get(nome, {"rfs": [], "capacidades": [], "telas": []})
        saida["escopo"][nome] = {"rfs": e["rfs"], "capacidades": e["capacidades"],
                                 "telas_sem_mudanca": [t for t in e["telas"] if t not in res["mudou"]]}
    saida["resumo"] = {"telas": len(head["telas"]), "celulas": sum(len(t["celulas"]) for t in head["telas"].values()),
                       "telas_mudadas": len(res["mudou"]), "bloqueios": sum(1 for a in achados if a["bloqueia"]),
                       "conferir": sum(1 for a in achados if not a["bloqueia"]), "aceitos": len(aceitos)}
    return saida


def cmd_consistencia(a) -> None:
    """Consistência dos protótipos do módulo: mudança parcial contra o escopo do RF e da capacidade. Sai com 1 se bloqueia."""
    mod = rr.resolver_modulo(a.modulo)
    base = "" if a.sem_base else (a.base or git("merge-base", "HEAD", "origin/main").strip())
    res = consistencia(mod, esp.contexto(mod), base)
    gravar_json(f"{pasta_mod(mod)}/consistencia-prototipo.json", res)
    rs = res["resumo"]
    print(f"Consistência dos protótipos — {mod} @ {res['sha']}" + (f" (base {base[:9]})" if base else " (sem base: só regras e irmãos)")
          + f": {rs['telas']} telas, {rs['celulas']} células, {rs['telas_mudadas']} tela(s) mudaram")
    for nome, e in res["escopo"].items():
        mud = res["telas"][nome]["mudou"]
        print(f"\n  {nome}: mudou em {len(mud)} estado(s) ({', '.join(f'{k}@' + '/'.join(v) for k, v in list(mud.items())[:4])}{'…' if len(mud) > 4 else ''})")
        print(f"     escopo: {len(e['rfs'])} RF(s) em {', '.join(e['capacidades']) or '—'}; telas do escopo sem mudança: {', '.join(e['telas_sem_mudanca']) or 'nenhuma'}")
    for titulo, bloqueia in (("Bloqueiam", True), ("Para conferir", False)):
        itens = [x for x in res["achados"] if x["bloqueia"] is bloqueia]
        if itens:
            print(f"\n  {titulo} ({len(itens)}):")
            for x in itens:
                print(f"    {'✗' if bloqueia else '!'} [{x['checagem']}] {x['tela']}: {x['detalhe'][:420]}")
    print(f"\n{rs['bloqueios']} bloqueio(s), {rs['conferir']} para conferir, {rs['aceitos']} aceito(s) com decisão. "
          f"Achado que é intenção do responsável: `consistencia.aceitos` na config.json, com a DEC.")
    print(f"Gravado: {pasta_mod(mod)}/consistencia-prototipo.json")
    if rs["bloqueios"]:
        sys.exit(1)


# ------------------------------------------------------------------ pronto: o pacote de implementação fechado (DEC-053)

DIVERGENCIAS_DIR = "08-governanca/backlog/divergencias"
DADOS_EXEMPLO_DIR = "01-requisitos-funcionais/_artefatos/dados-de-exemplo"
CONTRATOS_DIR = "codigo/contratos"
COMPARACOES_NATIVO = ("mascara", "so_evidencia", "igual")


def _hash_arquivo(rel: str) -> str:
    try:
        with open(os.path.join(R, rel), "rb") as f:
            return hashlib.sha256(f.read()).hexdigest()[:16]
    except OSError:
        return ""


def _telas_do_modulo(ctx: dict) -> dict[str, dict]:
    """Telas do módulo (pelo inventário da revisão): nome → {prototipo, estados declarados no README}."""
    telas = {}
    for it in ctx["inv"]["itens"].values():
        if it.get("tipo") != "TELA":
            continue
        linha = next((l for l in rr.ler(f"{it['pasta']}/README.md").splitlines() if re.match(r"^\|\s*Estados", l)), "")
        estados = re.findall(r"`([^`]+)`", (linha.split("|") + ["", "", ""])[2])
        telas[it["nome"]] = {"prototipo": it.get("prototipo", ""), "estados": estados, "etapa": it.get("etapa", "")}
    return telas


def _estados_do_item(i: dict) -> set[tuple[str, str]]:
    """(tela, estado) que um item do roteiro compara, em qualquer plataforma ou tamanho."""
    pares = {(i.get("tela", ""), i.get("estado") or "")}
    if i.get("estado_movel"):
        pares.add((i.get("tela", ""), i["estado_movel"]))
    for v in list((i.get("design_por_tamanho") or {}).values()) + list((i.get("design_por_plataforma") or {}).values()):
        pares.add((v.get("tela") or i.get("tela", ""), v.get("estado") or i.get("estado") or ""))
    return pares


AVALIACAO_PY = "06-qualidade/avaliacao-do-assistente/_ferramentas/avaliacao.py"


def _avaliacao():
    """Módulo da avaliação do assistente (contexto de qualidade próprio, ADR-0053), ou None se não existir."""
    caminho = os.path.join(R, AVALIACAO_PY)
    if not os.path.exists(caminho):
        return None
    spec = importlib.util.spec_from_file_location("avaliacao_do_assistente", caminho)
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


def _cenarios_avaliados() -> dict[str, set[str]]:
    av = _avaliacao()
    return av.cobertos_por_avaliacao() if av else {}


def matriz(mod: str, ctx: dict) -> dict:
    """Cenário → estado → item do roteiro. Um cenário de RF com tela está coberto quando um item do roteiro o cita em
    `criterios` (`C03`, ou `RF-…:C03` se o item prova mais de um RF), ou quando a config o declara sem estado visual."""
    cfg = config(mod)
    rot = roteiro(mod).get("capturas", []) + capturas_de_outros_modulos(mod, {r["id"] for r in ctx["rfs"]})["roteiro"]
    telas = _telas_do_modulo(ctx)
    sem_estado = {(e.get("rf"), c) for e in cfg.get("cenarios_sem_estado", []) if e.get("motivo") for c in e.get("criterios", [])}
    sem_captura = {(e.get("tela"), s) for e in cfg.get("estados_sem_captura", []) if e.get("motivo") for s in e.get("estados", [])}
    falta_cenario, falta_estado, estado_inexistente = [], [], []
    total = cobertos = 0
    # Comportamento do modelo não se prova por captura: o cenário também conta como ligado quando um caso da
    # avaliação do assistente o cita (06-qualidade/avaliacao-do-assistente, ADR-0053).
    avaliados = _cenarios_avaliados()
    por_avaliacao = 0
    for r in ctx["rfs"]:
        if not r["telas"] or not any(c in PLATAFORMAS_UI for c in r["comps"]):
            continue
        rid = r["id"]
        itens = [i for i in rot if rid in i.get("rfs", [])]
        citados = set()
        for i in itens:
            for c in i.get("criterios", []):
                if ":" in c:
                    citados |= {c.split(":", 1)[1]} if c.startswith(rid + ":") else set()
                elif len(i.get("rfs", [])) == 1:
                    citados.add(c)
        for n, titulo in enumerate(val.cenarios(r["rf"].get("historia", "")), 1):
            cid = f"C{n:02d}"
            total += 1
            if cid in citados or (rid, cid) in sem_estado:
                cobertos += 1
            elif cid in avaliados.get(rid, ()):
                cobertos += 1
                por_avaliacao += 1
            else:
                falta_cenario.append(f"{rid} {cid} \"{titulo}\"")
    usados = set()
    for i in rot:
        usados |= _estados_do_item(i)
    for nome, t in sorted(telas.items()):
        for e in t["estados"]:
            if (nome, e) not in usados and (nome, e) not in sem_captura:
                falta_estado.append(f"{nome} `{e}`")
    for tela, estado in sorted(usados):
        if tela in telas and estado and estado not in telas[tela]["estados"]:
            estado_inexistente.append(f"{tela} `{estado}` (o README da tela não declara esse estado)")
    return {"cenarios": total, "cobertos": cobertos, "falta_cenario": falta_cenario, "falta_estado": falta_estado,
            "estado_inexistente": estado_inexistente, "telas": telas, "por_avaliacao": por_avaliacao}


def _valida_schema(v, sch: dict, onde: str, erros: list[str]) -> None:
    """Validador mínimo de JSON Schema: as palavras que os contratos usam (type, properties, required,
    additionalProperties, items, enum, const, oneOf, anyOf, pattern, minLength, maxLength, minimum, maximum, format date)."""
    if len(erros) > 40:
        return
    for chave in ("oneOf", "anyOf"):
        if chave in sch:
            ok = 0
            for alt in sch[chave]:
                e2: list[str] = []
                _valida_schema(v, alt, onde, e2)
                ok += not e2
            if ok == 0 or (chave == "oneOf" and ok > 1):
                erros.append(f"{onde}: não bate com {'exatamente uma' if chave == 'oneOf' else 'nenhuma'} das alternativas ({chave})")
            return
    tipos = sch.get("type")
    if tipos:
        tipos = [tipos] if isinstance(tipos, str) else tipos
        nome = ("null" if v is None else "boolean" if isinstance(v, bool) else "integer" if isinstance(v, int) else "number" if isinstance(v, float)
                else "string" if isinstance(v, str) else "array" if isinstance(v, list) else "object")
        if nome not in tipos and not (nome == "integer" and "number" in tipos):
            erros.append(f"{onde}: é {nome}, o contrato pede {' ou '.join(tipos)}")
            return
    if "const" in sch and v != sch["const"]:
        erros.append(f"{onde}: deveria ser {sch['const']!r}")
    if "enum" in sch and v not in sch["enum"]:
        erros.append(f"{onde}: {v!r} não está entre os valores do contrato ({', '.join(map(str, sch['enum'][:8]))}…)")
    if isinstance(v, str):
        if "pattern" in sch and not re.search(sch["pattern"], v):
            erros.append(f"{onde}: {v!r} não segue o padrão {sch['pattern']}")
        if len(v) < sch.get("minLength", 0) or len(v) > sch.get("maxLength", 10**9):
            erros.append(f"{onde}: tamanho {len(v)} fora do limite do contrato")
        if sch.get("format") == "date" and not re.fullmatch(r"\d{4}-\d{2}-\d{2}", v):
            erros.append(f"{onde}: {v!r} não é data AAAA-MM-DD")
    if isinstance(v, (int, float)) and not isinstance(v, bool):
        if v < sch.get("minimum", float("-inf")) or v > sch.get("maximum", float("inf")):
            erros.append(f"{onde}: {v} fora do intervalo do contrato")
    if isinstance(v, dict):
        props = sch.get("properties", {})
        for k in sch.get("required", []):
            if k not in v:
                erros.append(f"{onde}: falta o campo obrigatório `{k}`")
        for k, x in v.items():
            if k in props:
                _valida_schema(x, props[k], f"{onde}.{k}", erros)
            elif sch.get("additionalProperties") is False:
                erros.append(f"{onde}: o campo `{k}` não existe no contrato (a tela mostra algo que o serviço não devolve?)")
            elif isinstance(sch.get("additionalProperties"), dict):
                _valida_schema(x, sch["additionalProperties"], f"{onde}.{k}", erros)
    if isinstance(v, list) and isinstance(sch.get("items"), dict):
        for n, x in enumerate(v):
            _valida_schema(x, sch["items"], f"{onde}[{n}]", erros)


def dados_do_modulo(mod: str, ctx: dict) -> dict:
    """Dados de exemplo do módulo (`dados-de-exemplo/<modulo>.json`), no formato das respostas do contrato:
    `{"data_de_referencia", "respostas": {"<Query>": [{"caso", "params"?, "result"}]}}`. Cada `result` é validado contra
    `codigo/contratos/<contrato>/queries/<Query>.v1.json` (`admin/queries/` para as `Admin*`, do backoffice). Consulta de outro serviço usada por uma tela do módulo fica em
    `respostas_de_outros_servicos` (`{"<contrato>": {"<Query>": […]}}`), com a mesma validação. Toda consulta citada por um RF com tela precisa de exemplo."""
    cfg = config(mod)
    rel = cfg.get("dados_de_exemplo") or f"{DADOS_EXEMPLO_DIR}/{mod}.json"
    dados = ler_json(rel, None)
    erros, avisos = [], []
    precisa = sorted({c.replace("QRY-", "") for r in ctx["rfs"] if r["telas"] for c in r["contratos"] if c.startswith("QRY-")})
    if dados is None:
        return {"arquivo": rel, "existe": False, "erros": [f"não existe {rel}"], "avisos": [], "consultas": precisa, "com_exemplo": []}
    contrato = cfg.get("contrato") or dados.get("contrato") or ""
    if not re.fullmatch(r"\d{4}-\d{2}-\d{2}", str(dados.get("data_de_referencia", ""))):
        erros.append(f"{rel}: falta `data_de_referencia` (o \"hoje\" dos protótipos, AAAA-MM-DD)")
    respostas = dados.get("respostas") or {}
    todas = [(contrato, n, c) for n, c in respostas.items()]
    todas += [(s, n, c) for s, qs in (dados.get("respostas_de_outros_servicos") or {}).items() for n, c in qs.items()]
    respostas = {n: c for _, n, c in todas}
    for servico, nome, casos in todas:
        pasta = "admin/queries" if nome.startswith("Admin") else "queries"
        arq = f"{CONTRATOS_DIR}/{servico}/{pasta}/{nome}.v1.json"
        sch = ler_json(arq, None)
        if sch is None:
            erros.append(f"{nome}: não existe {arq}")
            continue
        for c in casos if isinstance(casos, list) else [casos]:
            onde = f"{nome}[{c.get('caso', '?')}]"
            if "result" not in c:
                erros.append(f"{onde}: falta `result`")
                continue
            _valida_schema(c["result"], sch.get("properties", {}).get("result", {}), f"{onde}.result", erros)
    for q in precisa:
        if q not in respostas:
            erros.append(f"consulta {q} (citada por RF com tela) sem resposta de exemplo")
    # Uso pelos protótipos: os textos da fixture aparecem em algum protótipo do módulo?
    protos = " ".join(_prototipo_da_tela(mod, t) for t in _telas_do_modulo(ctx))
    textos: set[str] = set()

    def anda(o):
        if isinstance(o, dict):
            for v in o.values():
                anda(v)
        elif isinstance(o, list):
            for v in o:
                anda(v)
        elif isinstance(o, str) and 3 < len(o) < 80 and " " in o and not re.fullmatch(r"[\d\-T:.Z ]+", o):
            textos.add(o)
    for casos in respostas.values():
        for c in casos if isinstance(casos, list) else [casos]:
            anda(c.get("result"))
    fora = sorted(t for t in textos if t not in protos)
    if textos and len(fora) > len(textos) // 2:
        avisos.append(f"{len(fora)} de {len(textos)} textos dos dados de exemplo não aparecem em nenhum protótipo do módulo: "
                      "os protótipos ainda não leem a fixture (ex.: " + "; ".join(fora[:3]) + ")")
    return {"arquivo": rel, "existe": True, "erros": erros, "avisos": avisos, "consultas": precisa, "com_exemplo": sorted(respostas)}


def divergencias_abertas(mod: str) -> list[str]:
    """Divergências `aberta` ou `decidida` (ainda sem correção) com o módulo na coluna "Módulo"."""
    abertas = []
    for l in "\n".join(rr.registros(DIVERGENCIAS_DIR).values()).splitlines():
        cols = [c.strip() for c in re.split(r"(?<!\\)\|", l)[1:-1]]
        if l.startswith("| DIV-") and cols[1] == mod:
            estado = next((c for c in cols if c in ("aberta", "decidida", "corrigida", "fechada", "aceita")), "")
            if estado in ("aberta", "decidida"):
                abertas.append(f"{cols[0]} ({estado}): {cols[3][:90]}")
    return abertas


def carimbo(mod: str, ctx: dict) -> dict:
    """Os inputs do código, com o hash de cada um: protótipos, textos do módulo no catálogo, dados de exemplo e roteiro."""
    cfg = config(mod)
    destinos = set(cfg.get("catalogo_destinos", []))
    cat = ler_json(CATALOGO_JSON, {}).get("textos") or {}
    itens = {f"TELA:{n}": _hash_arquivo(t["prototipo"]) for n, t in sorted(_telas_do_modulo(ctx).items())}
    for chave, v in sorted(cat.items()):
        if isinstance(v, dict) and destinos & {d.split(":", 1)[-1] for d in v.get("destinos", [])}:
            itens[f"TEXTO:{chave}"] = hashlib.sha256(json.dumps(v, sort_keys=True, ensure_ascii=False).encode()).hexdigest()[:16]
    itens["DADOS"] = _hash_arquivo(cfg.get("dados_de_exemplo") or f"{DADOS_EXEMPLO_DIR}/{mod}.json")
    itens["ROTEIRO"] = _hash_arquivo(f"{pasta_mod(mod)}/roteiro-de-captura.json")
    return itens


def mudancas_do_pacote(mod: str, ctx: dict) -> dict | None:
    """Diferença entre os inputs de agora e o `pacote.json` carimbado. None quando o módulo não tem pacote."""
    pac = ler_json(f"{pasta_mod(mod)}/pacote.json", None)
    if pac is None:
        return None
    agora_, antes = carimbo(mod, ctx), pac.get("itens", {})
    mudou = sorted(k for k in set(agora_) | set(antes) if agora_.get(k) != antes.get(k))
    return {"pacote": pac, "atual": agora_, "sem_classe": mudou}


def avaliar_prontidao(mod: str, ctx: dict) -> dict:
    cfg = config(mod)
    secoes: list[dict] = []

    def secao(chave: str, titulo: str, bloqueios: list[str], avisos: list[str] | None = None, resumo: str = "") -> None:
        secoes.append({"chave": chave, "titulo": titulo, "bloqueios": bloqueios, "avisos": avisos or [], "resumo": resumo})

    # 1. Requisitos prontos na revisão
    nao = [r["id"] for r in ctx["rfs"] if not r["aud"].get("pronto")]
    aud = ctx["aud"]
    secao("requisitos", "Requisitos aprovados e sem mudança depois",
          [f"{len(nao)} RF(s) não prontos: {', '.join(nao[:8])}{'…' if len(nao) > 8 else ''}"] if nao else [],
          [f"tela a atualizar: {x['id']} × {x['rf']}" for x in aud.get("telas_a_atualizar", [])][:10],
          f"{len(ctx['rfs']) - len(nao)} de {len(ctx['rfs'])} RFs prontos")
    if aud.get("telas_a_atualizar"):
        ta = aud["telas_a_atualizar"]
        secoes[-1]["bloqueios"].append(f"{len(ta)} tela(s) ou fluxo(s) aprovados antes de uma mudança do RF (/sincronizar-prototipo), ex.: "
                                       + "; ".join(f"{x['id']} × {x['rf']}" for x in ta[:3]))
        secoes[-1]["avisos"] = []
    inval = [x["id"] for x in aud.get("alterados_desde_decisao", []) if x.get("invalida_aprovacao")]
    if inval:
        secoes[-1]["bloqueios"].append(f"{len(inval)} item(ns) aprovados e alterados depois (nova rodada, ou `recarimbar` se a correção foi mecânica): "
                                       + ", ".join(inval[:8]) + ("…" if len(inval) > 8 else ""))

    # 2. Auditoria do protótipo
    ap = ler_json(f"{pasta_mod(mod)}/auditoria-prototipo.json", None)
    telas = _telas_do_modulo(ctx)
    b, textos_fora = [], 0
    if ap is None:
        b.append(f"auditoria do protótipo não rodada: `node {PASTA}/_ferramentas/auditar-prototipo.cjs {mod}`")
    else:
        velhas = sorted(n for n, t in telas.items() if (ap["telas"].get(n) or {}).get("hash") != _hash_arquivo(t["prototipo"]))
        if velhas:
            b.append(f"a auditoria do protótipo é anterior ao protótipo atual de: {', '.join(velhas)} (rode de novo)")
        if set(ap.get("tamanhos", [])) != set(TAMANHOS):
            b.append("a auditoria do protótipo não cobriu os quatro tamanhos")
        for nome, t in sorted(ap["telas"].items()):
            for a_ in t["achados"]:
                b.append(f"{nome} [{a_['checagem']}] {a_['detalhe']} ({a_['ocorrencias']}×, ex.: {', '.join(a_['onde'][:2])})")
            textos_fora += len(t.get("textos_fora", []))
            for a_ in t.get("aceitos", []):
                if a_.get("decisao") not in decisoes_registradas():
                    b.append(f"{nome}: achado aceito sem decisão registrada ({a_.get('decisao') or 'sem DEC'})")
    secao("prototipo", "Protótipos: auditoria do gabarito (controles nativos, tamanho zero, vazamento, classes, estados)", b,
          resumo="" if ap is None else f"{ap['resumo']['renderizacoes']} renderizações em {ap['resumo']['telas']} telas")

    # 2b. Consistência dos protótipos: mudança parcial contra o escopo do RF e da capacidade
    cp = ler_json(f"{pasta_mod(mod)}/consistencia-prototipo.json", None)
    b, w = [], []
    if cp is None:
        b.append(f"consistência dos protótipos não rodada: `python3 -I {PASTA}/_ferramentas/auditoria_dev.py consistencia {mod}`")
    else:
        velhas = sorted(n for n, t in telas.items() if (cp["telas"].get(n) or {}).get("hash") != _hash_arquivo(t["prototipo"]))
        if velhas:
            b.append(f"a consistência dos protótipos é anterior ao protótipo atual de: {', '.join(velhas)} (rode de novo)")
        for a_ in cp["achados"]:
            (b if a_["bloqueia"] else w).append(f"{a_['tela']} [{a_['checagem']}] {a_['detalhe']}")
        for a_ in cp.get("aceitos", []):
            if a_.get("decisao") not in decisoes_registradas():
                b.append(f"{a_['tela']}: achado de consistência aceito sem decisão registrada ({a_.get('decisao') or 'sem DEC'})")
    secao("consistencia", "Protótipos: consistência entre tamanhos, estados e telas da capacidade", b, w[:8],
          "" if cp is None else f"{cp['resumo']['celulas']} células em {cp['resumo']['telas']} telas")

    # 3. Textos
    grupos, regras = pre_voo(mod, ctx)
    b = []
    if textos_fora:
        b.append(f"{textos_fora} texto(s) visíveis nos protótipos fora do catálogo de textos (lista em auditoria-prototipo.json, `textos_fora`)")
    fora_cat = list(dict.fromkeys(grupos["texto_catalogo"]))
    if fora_cat:
        b.append(f"{len(fora_cat)} texto(s) de cenário fora do catálogo, ex.: {fora_cat[0]}")
    if not cfg.get("catalogo_destinos"):
        b.append("config.json sem `catalogo_destinos` (os módulos de código cujos textos são deste módulo)")
    secao("textos", "Catálogo de textos completo", b, list(dict.fromkeys(grupos["texto_prototipo"]))[:6])

    # 4. Matriz cenário → estado → roteiro
    m = matriz(mod, ctx)
    b = []
    if m["falta_cenario"]:
        b.append(f"{len(m['falta_cenario'])} de {m['cenarios']} cenários sem estado declarado no roteiro (`criterios`) nem em `cenarios_sem_estado`, "
                 f"ex.: {'; '.join(m['falta_cenario'][:3])}")
    if m["falta_estado"]:
        b.append(f"{len(m['falta_estado'])} estado(s) de protótipo sem item no roteiro nem em `estados_sem_captura`, ex.: {', '.join(m['falta_estado'][:6])}")
    b += [f"roteiro aponta para estado que não existe: {x}" for x in m["estado_inexistente"]]
    b += list(dict.fromkeys(grupos["roteiro"]))[:8] + list(dict.fromkeys(grupos["tela_nao_cita"])) + regras["erros"]
    if len(set(grupos["roteiro"])) > 8:
        b.append(f"… e mais {len(set(grupos['roteiro'])) - 8} tela(s) × plataforma sem item no roteiro")
    secao("matriz", "Matriz cenário → estado → item do roteiro", b, list(dict.fromkeys(grupos["outro_modulo"]))[:6],
          f"{m['cobertos']} de {m['cenarios']} cenários ligados a um estado"
          + (f" ({m['por_avaliacao']} deles são comportamento do modelo, observado em uso por telemetria)" if m.get("por_avaliacao") else ""))

    # 5. Dados de exemplo no formato do contrato
    d = dados_do_modulo(mod, ctx)
    secao("dados", "Dados de exemplo do módulo, válidos contra o contrato", d["erros"][:14], d["avisos"],
          f"{len(d['com_exemplo'])} de {len(d['consultas'])} consultas com resposta de exemplo")

    # 6. Specs
    b = []
    pasta_specs = os.path.join(R, "11-especificacoes", mod)
    if not os.path.isdir(pasta_specs):
        b.append(f"specs não geradas: `python3 -I {ESPECIFICACAO_PY} gerar {mod}`")
    else:
        v = subprocess.run([sys.executable, "-I", os.path.join(R, ESPECIFICACAO_PY), "verificar", mod], capture_output=True, text=True, cwd=R)
        if v.returncode:
            b.append("`especificacao.py verificar` acusa erro: " + " ".join((v.stdout + v.stderr).split())[-300:])
    secao("specs", "Specs geradas e verificadas", b)

    # 7. Configuração da auditoria
    b = []
    if not os.path.exists(os.path.join(R, pasta_mod(mod), "config.json")):
        b.append(f"não existe {pasta_mod(mod)}/config.json")
    else:
        if not cfg["suites"]:
            b.append("config.json sem `suites`")
        if "nativos" not in cfg:
            b.append("config.json sem `nativos`: decida antes do código o que cada plataforma desenha com o controle do sistema (lista vazia vale)")
        for n in cfg.get("nativos", []):
            if not (n.get("componente") and n.get("plataformas") and n.get("motivo")) or n.get("comparacao") not in COMPARACOES_NATIVO:
                b.append(f"`nativos` ({n.get('componente', '?')}): precisa de componente, plataformas, motivo e comparacao em {COMPARACOES_NATIVO}")
        if not cfg.get("contrato"):
            b.append("config.json sem `contrato` (pasta de codigo/contratos)")
    if not roteiro(mod).get("capturas"):
        b.append(f"não existe roteiro de captura em {pasta_mod(mod)}")
    secao("config", "Configuração da auditoria fechada (suítes, roteiro, o que é nativo)", b)

    # 8. Divergências
    secao("divergencias", "Nenhuma divergência aberta", [f"divergência {x}" for x in divergencias_abertas(mod)])

    # 9. Observação do assistente (ADR-0053): só para módulos com RF no componente `api-agente`. O comportamento do modelo
    #    não é provado por teste: é acompanhado por sinais de telemetria em dev e prod; aqui só se confere a coerência dos sinais.
    if any("api-agente" in r["comps"] for r in ctx["rfs"]):
        av, b, resumo = _avaliacao(), [], ""
        if av is None:
            b.append(f"o módulo tem RF no agente e não existe {AVALIACAO_PY}")
        else:
            b += av.verificar()[:12]
            prov = av.cobertos_por_avaliacao()
            ids = {r["id"] for r in ctx["rfs"]}
            declarados = {e.get("rf") for chave in ("rfs_sem_observacao", "rfs_sem_avaliacao") for e in cfg.get(chave, []) if e.get("motivo")}
            sem = [r["id"] for r in ctx["rfs"] if "api-agente" in r["comps"] and not r["telas"] and not prov.get(r["id"]) and r["id"] not in declarados]
            if sem:
                b.append(f"{len(sem)} RF(s) do agente sem tela e sem nenhum sinal de observação (ligue a um sinal em sinais.json ou declare em `rfs_sem_observacao` com motivo): "
                         + ", ".join(sem[:8]))
            resumo = f"{len(av.sinais())} sinais; {sum(len(v) for k, v in prov.items() if k in ids)} cenários do módulo observados em uso"
        secao("avaliacao", "Observação do assistente coerente (sinais de telemetria)", b, resumo=resumo)

    total = sum(len(s["bloqueios"]) for s in secoes)
    return {"modulo": mod, "sha": sha_atual(), "data": agora(), "pronto": total == 0, "bloqueios": total, "secoes": secoes}


def cmd_pronto(a) -> None:
    """Critério para começar o código de um módulo. Sai com 1 se algo falta."""
    mod = rr.resolver_modulo(a.modulo)
    ctx = esp.contexto(mod)
    res = avaliar_prontidao(mod, ctx)
    gravar_json(f"{pasta_mod(mod)}/prontidao.json", res)
    print(f"Pronto para o código? — {mod} @ {res['sha']}")
    for s in res["secoes"]:
        print(f"  {'✗' if s['bloqueios'] else 'ok'}  {s['titulo']}" + (f" — {s['resumo']}" if s["resumo"] else ""))
        for b in s["bloqueios"]:
            print(f"       ✗ {b[:300]}")
        for w in s["avisos"]:
            print(f"       ! {w[:300]}")
    if res["pronto"]:
        print("\nResultado: PRONTO. O código pode começar (o web abre caminho: AGENTS.md, seção 7, regra 22).")
        if a.carimbar:
            gravar_json(f"{pasta_mod(mod)}/pacote.json", {"modulo": mod, "carimbado_em": agora(), "sha": res["sha"],
                                                         "itens": carimbo(mod, ctx), "mudancas": []})
            print(f"Pacote carimbado em {pasta_mod(mod)}/pacote.json. A partir daqui, mudança nos inputs pede classe (`pacote {mod}`).")
        else:
            print(f"Carimbe o pacote antes do primeiro commit de código: `pronto {mod} --carimbar`.")
        return
    print(f"\nResultado: NÃO PRONTO ({res['bloqueios']} bloqueio(s)). O código do módulo não começa (AGENTS.md, seção 7, regra 20).")
    print(f"Detalhe em {pasta_mod(mod)}/prontidao.json.")
    sys.exit(1)


def cmd_pacote(a) -> None:
    """Compara os inputs com o pacote carimbado. Mudança sem classe bloqueia o gate."""
    mod = rr.resolver_modulo(a.modulo)
    ctx = esp.contexto(mod)
    m = mudancas_do_pacote(mod, ctx)
    if m is None:
        sys.exit(f"{mod} não tem pacote carimbado: rode `pronto {mod} --carimbar`.")
    pac = m["pacote"]
    if a.registrar:
        if a.classe not in ("mecanica", "decisao") or not re.fullmatch(r"(DIV|DEC)-[A-Z0-9]+", a.ref or ""):
            sys.exit("--registrar pede --classe mecanica|decisao e --ref DIV-NNN (mecânica) ou DEC-NNN (decisão).")
        if a.classe == "decisao" and a.ref not in decisoes_registradas():
            sys.exit(f"{a.ref} não está em {DECISOES_DIR}: mudança de classe `decisao` só entra depois da decisão do responsável.")
        alvo = [k for k in m["sem_classe"] if k == a.registrar or (a.registrar.endswith("*") and k.startswith(a.registrar[:-1]))]
        if not alvo:
            sys.exit(f"{a.registrar} não mudou desde o carimbo. Mudaram: {', '.join(m['sem_classe']) or 'nada'}")
        for k in alvo:
            pac.setdefault("mudancas", []).append({"item": k, "classe": a.classe, "ref": a.ref, "em": agora(), "sha": sha_atual(),
                                                   "de": pac["itens"].get(k, ""), "para": m["atual"].get(k, "")})
            if k in m["atual"]:
                pac["itens"][k] = m["atual"][k]
            else:
                pac["itens"].pop(k, None)
        gravar_json(f"{pasta_mod(mod)}/pacote.json", pac)
        print(f"Registrado: {len(alvo)} item(ns) como `{a.classe}` ({a.ref}).")
        m = mudancas_do_pacote(mod, ctx)
    print(f"Pacote de {mod}, carimbado em {pac.get('carimbado_em')} @ {pac.get('sha')}: {len(pac['itens'])} inputs, "
          f"{len(pac.get('mudancas', []))} mudança(s) classificada(s) desde então.")
    for k in m["sem_classe"]:
        print(f"  ✗ mudou sem classe: {k}")
    if m["sem_classe"]:
        print("\nClassifique cada uma: `pacote <modulo> --registrar <item> --classe mecanica --ref DIV-NNN` "
              "(obedece a algo já aprovado) ou `--classe decisao --ref DEC-NNN` (escolha do responsável).")
        sys.exit(1)
    print("  ok  nenhum input mudou sem classe")


# ------------------------------------------------------------------ ligar cenário e teste; status das specs

ONDE_PADRAO = (("vitest", "Local (Vitest)"), ("gradlew", "Local (JVM, Gradle)"), ("swift test", "Local (swift test, macOS)"),
               ("scripts/rodar.sh", "Dev (Maestro, ponta a ponta)"), ("maestro", "Local (Maestro)"))


def _arquivo_do_teste(caso: dict, suite: dict | None, comp: str) -> str:
    """Caminho do arquivo de teste a partir do caso JUnit (classname do Vitest, classe do Gradle ou do swift test)."""
    pasta = (suite or {}).get("pasta", "")
    classe = caso.get("classe", "")
    if pasta and classe and os.path.isfile(os.path.join(R, pasta, classe)):
        return os.path.normpath(os.path.join(pasta, classe))
    simples = re.split(r"[.$/]", classe)[-1] if classe else ""
    raiz_comp = pasta or RAIZ_COMP.get(comp, "codigo")
    for ext in (".kt", ".swift", ".ts", ".tsx"):
        achados = [p for p in glob.glob(os.path.join(R, raiz_comp, "**", simples + ext), recursive=True)
                   if "/build/" not in p and "/node_modules/" not in p] if simples else []
        if achados:
            return os.path.relpath(sorted(achados)[0], R)
    return ""


def _casar_teste(caso: dict, cid: str, titulo: str) -> bool:
    if cid in caso.get("criterios", []):
        return True
    return val.normalizar_titulo(titulo) in val.normalizar_titulo(caso["nome"])


def propostas_de_ligacao(mod: str, d: dict) -> list[dict]:
    cfg = config(mod)
    suites = {(s["componente"], s["nome"]): s for s in cfg["suites"]}
    abrev = {v: k for k, v in val.COMPONENTES.items()}
    # Nível e "onde roda" mais usados no módulo para cada componente, para as linhas novas ficarem como as vizinhas.
    usados: dict[str, dict[str, dict[str, int]]] = {}
    for r in d["rfs"]:
        for c in r["cenarios"]:
            for l in c["linhas"]:
                u = usados.setdefault(l["componente"], {"nivel": {}, "onde": {}})
                for k in ("nivel", "onde"):
                    if l[k]:
                        u[k][l[k]] = u[k].get(l[k], 0) + 1
    out = []
    for r in d["rfs"]:
        for x in r["sem_linha"]:
            comp, cid, titulo = x["componente"], x["cenario"], x["titulo"]
            casos = [c for c in r["testes"].get(comp, []) if _casar_teste(c, cid, titulo)]
            p = {"rf": r["id"], "registro": r["registro"], "cenario": cid, "titulo": titulo, "componente": comp,
                 "abrev": abrev.get(comp, comp), "casos": casos, "motivo": ""}
            if not casos:
                p["motivo"] = "nenhum teste executado cita o RF e o cenário (escreva o teste com o `Cnn` no nome, ou registre `N/A — motivo`)"
            elif any(c["status"] != "passou" for c in casos):
                p["motivo"] = "teste que cita o cenário não passou"
            else:
                suite = suites.get((comp, casos[0].get("suite", "")))
                p["arquivo"] = _arquivo_do_teste(casos[0], suite, comp)
                if not p["arquivo"]:
                    p["motivo"] = f"não achei o arquivo do teste ({casos[0].get('classe', '')})"
                u = usados.get(p["abrev"], {"nivel": {}, "onde": {}})
                p["nivel"] = max(u["nivel"], key=u["nivel"].get) if u["nivel"] else "unitário"
                # A camada declarada nos casos de teste do RF vale mais que o costume dos vizinhos.
                decl = [c for ct_l in r.get("casos_tabela", []) if ct_l["caso"] == cid for c, abs_ in ct_l["camadas"].items()
                        if c in ("unitário", "mockado") and any(ab == p["abrev"] for ab, _ in abs_)]
                if len(decl) == 1 and val.camada_do_nivel(p["nivel"]) != decl[0]:
                    p["nivel"] = decl[0]
                cmd = (suite or {}).get("comando", "")
                p["onde"] = max(u["onde"], key=u["onde"].get) if u["onde"] else next((o for k, o in ONDE_PADRAO if k in cmd), "Local")
                p["sha"] = casos[0].get("sha", "")
            out.append(p)
    return out


def cmd_ligar(a) -> None:
    mod = rr.resolver_modulo(a.modulo)
    d = coletar(mod)
    props = propostas_de_ligacao(mod, d)
    if not props:
        print(f"Nada a ligar em {mod}: todo cenário tem linha em cada componente do RF.")
        return
    prontas = [p for p in props if not p["motivo"]]
    print(f"Ligação cenário × componente — {mod}: {len(props)} linha(s) faltando, {len(prontas)} com teste executado e passando")
    for p in props:
        rot = f"{p['rf']} {p['cenario']} × {ROTULO_COMP.get(p['componente'], p['componente'])}"
        print(f"  {'+' if not p['motivo'] else '✗'} {rot}: " + (f"`{p['arquivo']}` ({len(p['casos'])} teste(s))" if not p["motivo"] else p["motivo"]))
    if not a.aplicar:
        print("\nPara escrever as linhas marcadas com + nos registros: `ligar <modulo> --aplicar --evidencia \"PR <repo>#<n>\"`.")
        return
    por_reg: dict[str, list[dict]] = {}
    for p in prontas:
        por_reg.setdefault(p["registro"], []).append(p)
    for caminho, ps in por_reg.items():
        reg = val.ler_registro(caminho)
        txt = reg["txt"]
        execs = dict(reg["execucoes"])
        novas_exec, linhas = [], []
        for p in ps:
            ex = next((e["id"] for e in execs.values() if p["sha"] and (e["sha"].startswith(p["sha"]) or p["sha"].startswith(e["sha"]))), None)
            if not ex:
                if not a.evidencia:
                    sys.exit(f"{caminho}: o teste rodou em {p['sha'] or 'commit desconhecido'}, que não está nas execuções do registro. "
                             "Passe --evidencia \"PR <repo>#<n>\" para registrar a execução nova.")
                ex = f"E{max([val.num_exec(e) for e in execs] or [0]) + 1}"
                execs[ex] = {"id": ex, "sha": p["sha"]}
                novas_exec.append(f"| {ex} | {hoje()} | `{p['sha']}` | {p['onde']} | passou | "
                                  f"{a.evidencia}; anexos em `{pasta_mod(mod)}/{LOCAL}/` |")
            linhas.append(f"| {p['cenario']} {p['titulo']} | {p['abrev']} | {p['nivel']} | `{p['arquivo']}` | {p['onde']} | {ex} | passou |")
        txt = val.acrescentar_linhas(txt, r"1\. Critérios", linhas)
        if novas_exec:
            txt = val.acrescentar_linhas(txt, r"2\. Execuções", novas_exec)
        rr.escrever(caminho, txt)
        print(f"  escrito: {caminho} (+{len(linhas)} linha(s)" + (f", +{len(novas_exec)} execução(ões)" if novas_exec else "") + ")")
    print(f"\nConfira com `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py verificar {mod}`.")


def cmd_specs(a) -> None:
    """Spec `implementada` deixa de ser marcada à mão: sai do registro de validação e dos testes executados."""
    mod = rr.resolver_modulo(a.modulo)
    d = coletar(mod)
    abrev = {v: k for k, v in val.COMPONENTES.items()}
    prontas, pendentes = [], []
    for r in d["rfs"]:
        for s in r["specs"]:
            if s["status"] in ("implementada", "ausente"):
                continue
            comp, ab = s["componente"], abrev.get(s["componente"])
            linhas = [l for c in r["cenarios"] for l in c["linhas"] if l["componente"] in (ab, "apps" if ab in ("and", "ios", "web") else ab)]
            provadas = [l for l in linhas if val.criterio_coberto(l)]
            falta_linha = [x for x in r["sem_linha"] if x["componente"] == comp]
            casos = r["testes"].get(comp, [])
            motivo = ""
            if falta_linha:
                motivo = f"{len(falta_linha)} cenário(s) sem linha no registro"
            elif not linhas or len(provadas) < len(linhas):
                motivo = f"{len(provadas)}/{len(linhas)} critérios provados"
            elif not casos:
                motivo = "nenhum teste executado cita o RF neste componente"
            elif any(c["status"] == "falhou" for c in casos):
                motivo = "teste falhando"
            elif e2e := [f["caso"] for f in r["casos_faltas"] if f["camada"] == "e2e" and f["componente"] == comp]:
                motivo = f"falta o E2E contra dev de {', '.join(e2e)} (DEC-663)"
            (pendentes if motivo else prontas).append((r["id"], comp, s["status"], motivo))
    print(f"Status das specs — {mod}: {len(prontas)} pronta(s) para `implementada`, {len(pendentes)} ainda não")
    for rid, comp, st, _ in prontas:
        print(f"  + {rid} {comp} ({st} → implementada)")
    for rid, comp, st, motivo in pendentes:
        print(f"  ✗ {rid} {comp} ({st}): {motivo}")
    if a.aplicar:
        for rid, comp, _, _ in prontas:
            r = subprocess.run([sys.executable, "-I", os.path.join(R, ESPECIFICACAO_PY), "status", rid, comp, "implementada"],
                               cwd=R, capture_output=True, text=True)
            print(f"  {'ok' if r.returncode == 0 else 'ERRO'} {rid} {comp}" + ("" if r.returncode == 0 else f": {(r.stderr or r.stdout).strip()[:200]}"))
    elif prontas:
        print("\nPara marcar: `specs <modulo> --aplicar` (usa `especificacao.py status`). A spec só fica `implementada` com o código na base do PR.")


def main() -> None:
    global R
    R = raiz()
    carregar_modulos()
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    t = sub.add_parser("testes", help="roda as suítes do módulo (JUnit em _local/testes) e mostra os resultados")
    t.add_argument("modulo")
    t.add_argument("--executar", action="store_true")
    t.add_argument("--componentes", help="só estes componentes ou suítes (ex.: web-app,servico-identidade-familia ou app-ios/family)")
    t.add_argument("--jornadas", help="com --executar, só estas jornadas do Maestro (ex.: 02-receitas-da-familia,03-diario-alimentar), "
                                      "juntadas ao resultado que já existe; a lista do PR sai do jornadas_do_pr.py")
    t.add_argument("--destino", type=os.path.abspath, help="grava os resultados nesta pasta, e não em _local/testes: a fila_de_jornadas.py "
                                                           "dá uma a cada aparelho e junta tudo no fim")
    t.set_defaults(f=cmd_testes)
    c = sub.add_parser("capturas", help="confere o manifesto contra o roteiro e os arquivos")
    c.add_argument("modulo")
    c.set_defaults(f=cmd_capturas)
    g = sub.add_parser("registrar-captura", help="copia uma captura para a pasta de imagens e registra no manifesto")
    g.add_argument("modulo")
    g.add_argument("--arquivo", required=True)
    g.add_argument("--plataforma", required=True, choices=sorted(ROTULO_PLAT))
    g.add_argument("--tela", required=True)
    g.add_argument("--estado")
    g.add_argument("--rfs", required=True)
    g.add_argument("--criterios")
    g.add_argument("--tamanho")
    g.add_argument("--tema")
    g.add_argument("--descricao")
    g.add_argument("--roteiro", help="id da captura no roteiro-de-captura.json")
    g.add_argument("--dados", help="de onde vieram os dados (ex.: adaptadores simulados, seed do ambiente local)")
    g.add_argument("--origem", help="ferramenta que capturou (playwright, adb, simctl, manual)")
    g.set_defaults(f=cmd_registrar_captura)
    pi = sub.add_parser("pasta-imagens", help="cria e imprime a pasta de imagens do módulo nesta worktree (DEC-602)")
    pi.add_argument("modulo")
    pi.add_argument("tipo", nargs="?", default="midia", choices=TIPOS_IMAGENS)
    pi.set_defaults(f=cmd_pasta_imagens)
    u = sub.add_parser("auditar", help="gera o relatório HTML e JSON do módulo")
    u.add_argument("modulo")
    u.add_argument("--publicar", help="pasta onde copiar index.html + midia/ para publicar ou anexar ao PR")
    u.set_defaults(f=cmd_auditar)
    im = sub.add_parser("importar-capturas", help="registra as mídias de uma pasta pelo nome <plataforma>-<id>-<tamanho>[-escuro]")
    im.add_argument("modulo")
    im.add_argument("--pasta", required=True)
    im.add_argument("--plataforma", required=True, choices=sorted(ROTULO_PLAT))
    im.add_argument("--origem", required=True, help="roborazzi, swift-snapshot-testing, maestro, playwright…")
    im.add_argument("--dados")
    im.set_defaults(f=cmd_importar_capturas)
    gt = sub.add_parser("gate", help="portão de código do PR ou, com --fechamento, portão de qualidade da capacidade (ADR-0081)")
    gt.add_argument("alvo", nargs="?", help="só com --fechamento: 03/execucao-de-treino, ou 03 para todas as capacidades do módulo")
    gt.add_argument("--base", default="origin/main", help="ref de comparação (padrão origin/main)")
    gt.add_argument("--rfs", help="RFs que o PR muda e o código não cita (somam aos achados)")
    gt.add_argument("--capacidades", help="o que o PR declara na linha `Capacidades:` (ex.: 03/treinos,03/exercicios ou compartilhado)")
    gt.add_argument("--publicar", help="pasta onde copiar o relatório e as mídias para anexar ao PR")
    gt.add_argument("--sem-relatorio", action="store_true", help="não gera o relatório")
    gt.add_argument("--fechamento", action="store_true",
                    help="portão de qualidade: todos os RFs da capacidade completos (ou adiados com DEC), em todos os componentes")
    gt.set_defaults(f=cmd_gate)
    pv = sub.add_parser("pre-voo", help="antes do código: lista num lote o que o responsável precisa decidir (só lê)")
    pv.add_argument("modulo")
    pv.add_argument("--estrito", action="store_true", help="sai com erro se houver item a decidir")
    pv.set_defaults(f=cmd_pre_voo)
    cs = sub.add_parser("consistencia", help="protótipos: mudança parcial contra o escopo do RF e da capacidade (sai com 1 se bloqueia)")
    cs.add_argument("modulo")
    cs.add_argument("--base", help="ref do git com os protótipos de antes da mudança (padrão: merge-base com origin/main)")
    cs.add_argument("--sem-base", action="store_true", help="só as checagens que não comparam com a base (irmãos e regras por tamanho)")
    cs.set_defaults(f=cmd_consistencia)
    lg = sub.add_parser("ligar", help="propõe as linhas cenário × componente que faltam no registro, pelos testes executados")
    lg.add_argument("modulo")
    lg.add_argument("--aplicar", action="store_true", help="escreve as linhas (e a execução, se preciso) nos registros")
    lg.add_argument("--evidencia", help='registro e evidência da execução nova, ex.: "PR titsch-guilherme/my-family-pal#26"')
    lg.set_defaults(f=cmd_ligar)
    pr = sub.add_parser("pronto", help="critério para começar o código: o pacote de implementação está fechado? (sai com 1 se não)")
    pr.add_argument("modulo")
    pr.add_argument("--carimbar", action="store_true", help="se passar, grava pacote.json com o hash de cada input")
    pr.set_defaults(f=cmd_pronto)
    pc = sub.add_parser("pacote", help="compara os inputs com o pacote carimbado; mudança precisa de classe")
    pc.add_argument("modulo")
    pc.add_argument("--registrar", help="item que mudou (ex.: TELA:Diario, TEXTO:foods.title, TEXTO:*, DADOS, ROTEIRO)")
    pc.add_argument("--classe", help="mecanica (obedece a algo já aprovado) ou decisao (escolha do responsável)")
    pc.add_argument("--ref", help="DIV-NNN da divergência (mecânica) ou DEC-NNN da decisão")
    pc.set_defaults(f=cmd_pacote)
    sp = sub.add_parser("specs", help="propõe `implementada` para as specs com todos os critérios do componente provados")
    sp.add_argument("modulo")
    sp.add_argument("--aplicar", action="store_true", help="marca as specs com `especificacao.py status`")
    sp.set_defaults(f=cmd_specs)
    a = ap.parse_args()
    a.f(a)


if __name__ == "__main__":
    main()
