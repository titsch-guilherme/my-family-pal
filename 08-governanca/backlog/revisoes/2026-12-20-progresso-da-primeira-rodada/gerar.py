# Progresso da primeira rodada de feedbacks (69 itens), congelado em 2026-12-20.
# Uso, na raiz do repositório ou nesta pasta: python3 -I gerar.py
# Escreve index.html (relatório) nesta pasta e o índice
# 09-memoria-multi-sessao/open-items-2026-12-20/00-indice-rodada-de-feedbacks.md.
# O índice também confere a cobertura: para cada item, quais arquivos de thread em open-items-2026-12-20/ citam o código.
import re, html, pathlib
from collections import Counter

AQUI = pathlib.Path(__file__).resolve().parent
RAIZ = AQUI.parents[3]
PASTA_MEM = RAIZ / "09-memoria-multi-sessao" / "open-items-2026-12-20"
FONTE = RAIZ / "08-governanca/backlog/revisoes/2026-12-16-primeira-rodada-de-feedbacks/gerar.py"
REPO = "https://github.com/titsch-guilherme/my-family-pal/pull/"

ST = {"main": "Na main", "parte": "Parte na main", "pr": "Em PR aberto", "doc": "Só requisitos aprovados",
      "causa": "Sem causa confirmada", "nao": "Não começou", "back": "Só backlog"}
ORDEM = list(ST)

# Threads donas (títulos no projeto)
EXE = "Terminar a execução de treino"
TEL = "Ajustar a tela de treinos"
BASE = "Melhorar base e design system"
ADR = "Estender o ADR-0078 à saúde e alimentação"
ALI = "Atender os feedbacks da alimentação"
INI = "Redesenhar o Início em widgets"
NEN = "Nenhuma (backlog)"

def E(s): return html.escape(s, quote=False)
def pr(t):
    def g(m): return re.sub(r"\d{2,4}", lambda n: f'<a href="{REPO}{n.group(0)}">{n.group(0)}</a>', m.group(0))
    return re.sub(r"\bPRs? \d{2,4}(?:(?:, | e | a )\d{2,4})*", g, t)
def T(t): return pr(E(t))

WA = "Web e Android na main e em prod (PRs 264, 282 e 293)."
IB = " iPhone no PR 384 (rascunho, branch claude/modulo-03-etapa-b-ios)"
NB = "Terminar o PR 384 (etapa B do iPhone): o que falta, casos mockados, capturas, Maestro e E2E (DEC-673); portão e merge."
def b(x="."): return WA + IB + x
R31 = "Requisitos e protótipos aprovados na r31, na main (PR 381). Código não começou."
R31N = "Implementar a r31 por capacidade no web, Android e iPhone (PRs de até ~1.500 linhas), com E2E."

# (código, título, situação, nota, thread dona, próximo passo)
SECOES = [
 ("m3a", "Treino: defeitos", "Módulo 03, etapa A",
  "Cinco dos sete defeitos estão corrigidos nas três plataformas (PRs 251 e 255). O superset durante o treino falta só no iPhone.",
  [("EXE-03","Editar série já registrada não grava o novo valor","main","Corrigido nas três plataformas (PRs 251 e 255).",EXE,"Nenhum."),
   ("EXE-16","Superset não aparece na execução depois de mudado","parte","Exibição corrigida nas três plataformas (PR 251). Mudar o superset na sessão: web (PR 264), Android (PR 282), serviço (PR 284). O PR 384 do iPhone já manda todas as séries ao concluir (DIV-165).",EXE,"No PR 384: mudar o superset durante a sessão no iPhone."),
   ("DAD-03","Tela preta ao iniciar e ao concluir o treino","main","Corrigido nas três plataformas (PRs 251 e 255).",EXE,"Nenhum."),
   ("DAD-04","Valor gravado demora a aparecer","main","Corrigido nas três plataformas (PRs 251 e 255).",EXE,"Nenhum."),
   ("PLT-04","Vibração do fim do descanso parou","main","Corrigido nos apps (PRs 251 e 255); no Android também vibra no silencioso (PR 282).",EXE,"Nenhum."),
   ("PLT-05","Notificações continuam depois do treino","main","Corrigido nos apps (PRs 251 e 255).",EXE,"Nenhum."),
   ("PLT-06","App fechou ao voltar para a execução","causa","Sem falha no Crashlytics no horário de 15/12; hipótese: o sistema fechou o app em segundo plano. Retomar sem rede foi corrigido.",EXE,"Reabrir só se acontecer de novo; olhar o Crashlytics no horário."),
  ]),
 ("m3b", "Treino: execução", "Módulo 03, etapa B",
  "Web e Android estão na main e em prod nos 17 itens. Falta o iPhone, cuja etapa B está no PR 384 (rascunho): já tem série digitada, registro ao fechar o teclado, sugestão de carga, pausa e ações do descanso. Faltam pular e deslizar, superset, detalhe do exercício, som, capturas e E2E.",
  [("EXE-01","Tocar num exercício abre a execução; botão “Iniciar treino”","parte",b(),EXE,NB),
   ("EXE-02","Pausar o relógio do treino e o do descanso","parte",b(", que já pausa treino e descanso."),EXE,NB),
   ("EXE-04","Corrigir valores no resumo antes de salvar","parte",b(),EXE,NB),
   ("EXE-06","Registrar a série ao fechar o teclado","parte",b(", que já registra ao fechar o teclado."),EXE,NB),
   ("EXE-07","“Adicionar série” e o foco do campo","parte",b(),EXE,NB),
   ("EXE-08","Excluir série ao lado de “Adicionar série”","parte",b(),EXE,NB),
   ("EXE-09","Sugerir a carga da série anterior","parte",b(", que já sugere a carga com “Usar”."),EXE,NB),
   ("EXE-10","Carga arredondada","parte","Serviço com duas casas (PR 263). "+b(),EXE,NB),
   ("EXE-11","Indicar quando aumentar, manter ou baixar a carga","parte",b(", que já indica aumentar, manter ou diminuir."),EXE,NB),
   ("EXE-12","Pular exercício com um toque","parte",b("; pular ainda falta nele."),EXE,NB),
   ("EXE-13","Concluir embaixo, com a confirmação como último passo","parte",b(),EXE,NB),
   ("EXE-14","Deslizar entre exercícios","parte",b("; deslizar ainda falta nele."),EXE,NB),
   ("EXE-15","Sugerir mudar o descanso ao usar ±15 s","parte",b(", que já tem “Usar {tempo} sempre”."),EXE,NB),
   ("EXE-17","Estado “com registro, não concluído”","parte",b(),EXE,NB),
   ("EXE-18","Tirar o treino concluído da navegação","parte",b(". No web, o PR 296 avisa antes de sair com mudança salvando."),EXE,NB),
   ("EXE-19","Tocar no título abre o detalhe do exercício","parte",b("; o detalhe ainda falta nele."),EXE,NB),
   ("PLT-03","Som do fim do descanso no modo silencioso","parte",WA+" O som é o RF-SAU-EXECUCAO-014 (r30 aprovada), com código nas três plataformas na branch claude/modulo-03-som-descanso, sem PR. No iPhone em silencioso e em segundo plano, o sistema só permite vibrar.",EXE,"Depois do PR 384: trazer a main para a branch do som (conflito previsto com o RF-SAU-EXECUCAO-015 no README da execução), capturas, portão e PR."),
  ]),
 ("m3c", "Treinos, planos e exercícios", "Módulo 03, etapa C",
  "A r31 (PR 381) aprovou os requisitos e protótipos da tela de treinos, e o serviço dos planos de treino entrou (PR 386). O arrastar está nas três plataformas desde o PR 383 do iPhone. O catálogo tem 1.414 exercícios com “por lado” (PR 356).",
  [("TRE-01","Reordenar exercícios arrastando","main","Nas três plataformas: web (PRs 264 e 287), Android (PR 282) e iPhone (PR 383, com DIV-217 e DIV-219).",TEL,"Nenhum."),
   ("TRE-02","Registro rápido do treino","doc",R31+" Registrar como feito é o RF-SAU-TREINO-007.",TEL,R31N),
   ("TRE-03","Indicador de superset no detalhe","nao","Fora da r31. Falta validar, agora que o superset está corrigido no web e no Android.",TEL,"Validar nas três plataformas; abrir DIV se o indicador não aparecer."),
   ("TRE-04","Cartão “Continuar” flutuante","doc",R31+" Componente SessionBar (RF-SAU-EXECUCAO-015).",TEL,R31N),
   ("TRE-05","Tela de planos e catálogo da família","parte","r31 na main (PR 381); serviço dos planos da família na main (PR 386: listar, arquivar, escolher, excluir). Faltam as telas.",TEL,"Telas de planos (RF-SAU-TREINO-018) no web, Android e iPhone, com E2E. Antes, devolver a troca de modelo ao protótipo (REV-011)."),
   ("TRE-06","Treino entra no plano por padrão","doc",R31+" RF-SAU-TREINO-003.",TEL,R31N),
   ("TRE-07","Dar nome antes de criar","doc",R31+" RF-SAU-TREINO-003.",TEL,R31N),
   ("TRE-08","Texto que explica a opção no Criar plano","doc",R31+" RF-SAU-TREINO-010.",TEL,R31N),
   ("TRE-09","“Por estrutura” como padrão","doc",R31+" RF-SAU-TREINO-010.",TEL,R31N),
   ("TRE-10","Excluir treino de um plano","parte","r31 na main; “Tirar do plano” no serviço (PR 386, RF-SAU-TREINO-017). Faltam as telas.",TEL,"Telas de “Tirar do plano” e “Excluir treino” no web, Android e iPhone, com E2E."),
   ("TRE-11","Arquivar e excluir plano","parte","r31 na main; arquivar e excluir plano no serviço (PR 386). Faltam as telas.",TEL,"Telas de arquivar e excluir plano no web, Android e iPhone, com E2E."),
   ("TRE-12","“Plano” vira “Plano de treino”","doc",R31+" O texto muda nos protótipos; o catálogo muda com o código.",TEL,"Trocar os textos do catálogo junto com o primeiro PR de telas da r31."),
   ("TRE-13","Padrões de séries, repetições e descanso","doc",R31+" Padrões de série do membro (RF-SAU-TREINO-019).",TEL,R31N),
   ("TRE-14","Link de vídeo do YouTube","doc",R31+" Vídeo do exercício da família (RF-SAU-EXERCICIO-007).",TEL,R31N),
   ("EXR-01","Filtro recolhido com chips","doc",R31+" Chip removível, RF-SAU-EXERCICIO-001 C07 (adiado no web e no iPhone até o PR da biblioteca, DEC-812).",TEL,"PR da biblioteca da r31 nas três plataformas; ao entrar, tirar o adiamento da DEC-812."),
   ("EXR-02","Atalho para criar exercício da família","doc",R31+" RF-SAU-EXERCICIO-003 C04.",TEL,"PR da biblioteca da r31 nas três plataformas."),
   ("EXR-03","Rótulo “por lado”","main","Nas três plataformas (PR 356).",EXE,"Nenhum."),
   ("EXR-04","Conciliar o catálogo com o CSV","main","Exercícios do CSV no catálogo, 1.414 no total (r27, DEC-646, PR 356).",EXE,"Nenhum."),
   ("CAR-03","Catálogo de exercícios","main","842 revisados e busca por relevância (PRs 243 a 246); 1.414 com o CSV (PR 356).",EXE,"Nenhum."),
  ]),
 ("m00", "Base e design system", "Módulo 00",
  "Teclado e folhas fechados nas três plataformas, com jornada web (PR 376). Ordem da navegação corrigida no web e nos apps (PRs 366 e 371); capturas do Android da navegação no PR 393. A evolução do DAD-02 (ADR-0078) está na família e em parte da saúde.",
  [("EXE-05","Teclado cobre o campo da série","main","Nas três plataformas (PRs 256, 265, 285 e 266); jornada web no PR 376.",BASE,"Nenhum."),
   ("PLT-01","Bottom sheet não fecha ao arrastar","main","Nas três plataformas (PRs 256, 265, 285 e 266).",BASE,"Nenhum."),
   ("PLT-02","Bottom sheet e botão principal seguem o teclado","main","Nas três plataformas (PRs 256, 265, 285 e 266).",BASE,"Nenhum."),
   ("PLT-07","Tema escuro escuro demais","main","Paleta mais clara nos três apps (PR 257), em prod.",BASE,"Nenhum."),
   ("DAD-01","Esqueleto no carregamento","parte","Base pronta: esqueleto para Família, Objetivos, Treinos e execução, e os formatos das outras telas no web (PR 256).",BASE,"Cada módulo aplica o esqueleto nas suas telas ao mexer nelas (02, 07 e as telas novas da r31)."),
   ("DAD-02","Atualizar a tela de origem ao voltar","main","Entregue nas três plataformas (PRs 228, 230, 231 e 233). Evolução ADR-0078: família (PRs 377 a 382, 396), saúde no serviço (PRs 389, 390), web (PRs 391, 392) e Android (PR 397).",ADR,"ADR-0078 da saúde no iPhone; depois a alimentação (serviço, web, Android, iPhone), pela DEC-901."),
   ("DAD-05","Copiar os dados da família de prod para dev","back","No backlog, com as perguntas respondidas (PR 247).",NEN,"ADR quando for priorizado."),
   ("MAR-01","Logo sem o “F”","main","Logo novo em todos os apps (PR 259) e ícones do site (PR 365).",BASE,"Nenhum."),
   ("MAR-02","Logo para tema claro e escuro","main","Logo nos dois temas (PR 259).",BASE,"Nenhum."),
   ("CAR-01","Carga aplicada no deploy","main","Em uso em dev (PRs 225, 229 e 234).",BASE,"Registrar a validação em prod no próximo deploy de prod (só com o sim do Guilherme)."),
  ]),
 ("m01", "Configurações do membro", "Módulo 01",
  "Preferências, idioma e zona de perigo estão nas três plataformas. A conversão de unidades está no treino (PR 375) e na alimentação do web (PRs 395 e 398).",
  [("CFG-01","Libras e conversão","parte","Escolha da unidade nas três plataformas (PRs 334, 354, 355). Conversão no treino (PR 375): web e Android completos; no iPhone, Objetivos, Medidas e Avaliação. Alimentação no web (PRs 395 e 398).",ALI,"Carga do treino em lb no iPhone com o PR 384 (DEC-652, dono: "+EXE+"). Unidades da alimentação no Android e no iPhone, e meta sugerida nos apps (DEC-748). Jornada E2E das Preferências."),
   ("CFG-02","Idioma escolhido pelo membro","main","Nas três plataformas (PRs 334, 354 e 355).",ALI,"Nenhum."),
   ("CFG-03","Zona de perigo no perfil","main","Nas três plataformas (PRs 334, 354 e 355).",ALI,"Nenhum."),
  ]),
 ("m02", "Alimentação", "Módulo 02",
  "Guia do cardápio e Diário primeiro estão nas três plataformas (PRs 372, 373 e 394). “Comi o planejado” e a troca de item estão no web (PR 388). Requisitos da r18 e r19 na main.",
  [("ALI-01","Guia de primeiro uso do cardápio","main","Serviço e web (PR 372), Android e iPhone (PR 394).",ALI,"Jornada E2E do guia."),
   ("ALI-02","Deslizar no Cardápio e no Diário","doc","Requisitos da r18 na main (PR 369). Código não começou.",ALI,"Web, depois Android e iPhone."),
   ("ALI-03","Diário como primeira aba","main","Web (PR 373, jornada no PR 387), Android e iPhone (PR 394).",ALI,"Nenhum."),
   ("ALI-04","Avisos dispensáveis e empilhados","doc","Requisitos da r19 na main (PR 374, componente BannerStack). Código não começou.",ALI,"BannerStack e avisos no serviço e web, depois Android e iPhone."),
   ("ALI-06","Cardápio considera alimentos fora das refeições","doc","Requisitos da r19 na main (PR 374). Código não começou.",ALI,"Alimentos do dia a dia na Meta nutricional e desconto no cardápio: serviço, web, Android, iPhone."),
   ("ALI-07","Substituições na refeição","parte","Web (PR 388): “Trocar” sugere a quantidade que mantém as calorias.",ALI,"Android e iPhone."),
   ("ALI-08","Registrar a refeição alimento por alimento","parte","Web (PR 388): “Comi o planejado” abre a folha e grava um registro por item.",ALI,"Android e iPhone; jornada E2E."),
   ("CAR-02","Catálogo base de alimentos","parte","8.157 alimentos da USDA e busca (PRs 229 e 241), alimentação em prod no web (PR 328). Nomes em pt-BR no PR 315 (rascunho, DEC-347 aprovada); visual do Android em claude/visual-02-android-u09xzi.",ALI,"Terminar o visual do Android (Alimentos em 76%, leitor de código na lista), portão e merge do PR 315. Depois, produtos de marca (Open Food Facts, GTIN)."),
   ("CAR-04","Catálogo base de receitas","doc","Requisitos da r19 na main (PR 374): “Do app” e “Adicionar à família”, carga a partir da planilha (DEC-521).",ALI,"Carga das receitas do app e telas nas três plataformas."),
  ]),
 ("m07", "Início", "Módulo 07",
  "A r10 do 07 foi aprovada em 20/12 (painel de widgets e guia por módulo, 27/27 RFs prontos), na branch claude/project-thread-0jnzqe, ainda sem PR.",
  [("INI-01","Guia por módulo no Início","doc","RF-INI-PASSOS-004 aprovado na r10, na branch claude/project-thread-0jnzqe, sem PR. Reaproveita o SetupGuide do PR 394.",INI,"PR dos documentos da r10; depois serviço e web, Android e iPhone. Guias das outras features ficam com os módulos donos."),
   ("INI-02","Novo layout do Início","doc","Painel em widgets (RF-INI-PAINEL-001 a 012, componente Widget, tela InicioPainel) aprovado na r10, na branch claude/project-thread-0jnzqe, sem PR.",INI,"PR dos documentos da r10; depois o código do painel nas três plataformas."),
  ]),
 ("mbl", "Só backlog", "Sem implementação prevista agora",
  "Registrados para depois, como combinado.",
  [("ALI-05","Alimento pela foto do rótulo","back","No backlog. Espera o assistente existir.",NEN,"Retomar quando o assistente existir."),
   ("MEN-01","Saúde mental como nova capacidade","back","No backlog. Precisa reabrir a SAU-P-13 e responder a PQ-088.",NEN,"Decisão do Guilherme."),
  ]),
]

NEED = [("Nada bloqueado por você",
         "Para revisar quando puder: DEC-811, DEC-930, DEC-931 e DEC-932, tomadas por delegação; REV-011 (troca de modelo do plano volta ao protótipo na próxima rodada do 03). Deploy de prod só com o seu sim: prod está no deploy de 18/12.",
         "08-governanca/atas-e-decisoes/decisoes-de-implementacao.md")]

E2E = [("Treino (03)","Web: jornadas 05 a 07 (PRs 295 e 313). Android: treino, objetivos e avaliação (PRs 340, 360, 361 e 364). iPhone: seletor, objetivos e avaliação (PRs 361 e 364). Faltam a execução no iPhone (PR 384), as unidades e os planos."),
       ("Base (00)","Apps: PR 266. Web: teclado e folhas (PR 376)."),
       ("Alimentação (02)","Navegação abrindo no Diário (PR 387). Faltam as jornadas do guia e de “Comi o planejado”."),
       ("Configurações (01)","Aviso a quem é removido (PR 347). Falta a jornada das Preferências."),
       ("Início (07)","Sem jornada dos itens. O passivo cobre 11 de 31 casos web (PR 312).")]

NEXT = [("Execução de treino","PR 384 (etapa B do iPhone) até o merge; depois o PR do som."),
        ("Tela de treinos","Telas da r31 por capacidade, começando pelos planos (serviço já na main)."),
        ("Alimentação","PR 315 (pt-BR), ALI-07/08 nos apps, depois ALI-02, ALI-04, ALI-06 e CAR-04."),
        ("ADR-0078","Saúde no iPhone, depois a alimentação."),
        ("Início","PR dos documentos da r10, depois o painel e os guias."),
        ("Deploy","Dev recebe a main a cada merge; prod só com o sim do Guilherme.")]

H1 = "Rodada de feedbacks congelada: 21 itens completos, 26 em parte"
DATA = "situação congelada em 20/12/2026 às 12h (horário do leste dos EUA)"
NEWS = ("<strong>Desde as 7h de hoje:</strong> entraram os PRs 383 (arrastar no iPhone), 393 (capturas do Android da navegação), "
        "394 (Diário primeiro e guia do cardápio nos apps), 395 e 398 (unidades na alimentação do web), 396 e 397 (ADR-0078). "
        "Abertos só o 384 (etapa B do iPhone) e o 315 (nomes em pt-BR), em rascunho. O trabalho foi congelado; cada thread registrou o que fez e o que falta em 09-memoria-multi-sessao/open-items-2026-12-20/.")

# ---------------------------------------------------------------- montagem
itens = [(*i, s[0]) for s in SECOES for i in s[4]]
codigos = [i[0] for i in itens]
assert len(itens) == 69 and len(set(codigos)) == 69
if FONTE.exists():
    fonte = set(re.findall(r'^\("([A-Z]{3}-\d\d)"', FONTE.read_text(), flags=re.M))
    assert fonte == set(codigos), (fonte ^ set(codigos))
cont = Counter(i[2] for i in itens)
print(dict(cont))

usados = [k for k in ORDEM if cont[k]]
keys = "".join(f'<button class="k {k}" data-f="{k}" aria-pressed="false"><b>{cont[k]}</b><span>{ST[k]}</span></button>' for k in usados)
bars = ""
for sid, nome, _, _, its in SECOES:
    c = Counter(i[2] for i in its)
    seg = "".join(f'<i class="{k}" style="width:{100*c[k]/len(its):.2f}%" title="{ST[k]}: {c[k]}">{c[k]}</i>' for k in ORDEM if c[k])
    bars += f'<a class="row" href="#{sid}"><span>{E(nome)} <small>{len(its)}</small></span><span class="bar">{seg}</span></a>'
legend = "".join(f'<span><i class="sw {k}"></i>{ST[k]}</span>' for k in usados)
need = "".join(f"<li><strong>{E(t)}</strong><p>{T(d)}</p><small>{E(r)}</small></li>" for t, d, r in NEED)
e2e = "".join(f'<tr><th scope="row">{E(a)}</th><td>{T(x)}</td></tr>' for a, x in E2E)
nxt = "".join(f"<li><strong>{E(a)}.</strong> {T(x)}</li>" for a, x in NEXT)
secs = ""
for sid, nome, mod, txt, its in SECOES:
    lis = "".join(f'<li data-s="{s}"><div><code>{c}</code><em class="{s}">{ST[s]}</em></div><strong>{E(t)}</strong><p>{T(n)}</p>'
                  f'<p class="nx"><small>{E(o)}.</small> Próximo: {T(x)}</p></li>' for c, t, s, n, o, x in its)
    secs += f'<section id="{sid}"><div class="h"><h3>{E(nome)}</h3><small>{E(mod)}, {len(its)} itens</small><p>{T(txt)}</p></div><ul>{lis}</ul></section>'
intro = (f"Primeira rodada de feedbacks, {DATA}. {cont['main']} dos 69 itens estão inteiros na main e {cont['parte']} entraram em parte; "
         f"{cont['doc']} têm requisitos aprovados e esperam o código; {cont['nao']} não começou.")
out = (AQUI / "modelo.html").read_text()
for k, v in {"H1": E(H1), "INTRO": T(intro), "NEWS": pr(NEWS), "KEYS": keys, "BARS": bars, "LEGEND": legend,
             "NEED": need, "E2E": e2e, "NEXT": nxt, "SECTIONS": secs}.items():
    assert "{{" + k + "}}" in out, k
    out = out.replace("{{" + k + "}}", v)
assert "{{" not in out
(AQUI / "index.html").write_text(out)

# ---------------------------------------------------------------- índice em markdown + cobertura
PASTA_MEM.mkdir(parents=True, exist_ok=True)
INDICE = PASTA_MEM / "00-indice-rodada-de-feedbacks.md"
arquivos = sorted(p for p in PASTA_MEM.glob("*.md") if p != INDICE)
textos = {p.name: p.read_text() for p in arquivos}
def cobre(c): return [n for n, t in textos.items() if re.search(rf"\b{re.escape(c)}\b", t)]
lin = ["---", "status: ativo", "atualizado: 2026-12-20", "---", "",
       "# Rodada de feedbacks: índice dos 69 itens (congelado em 2026-12-20)", "",
       "Um item por linha, com a situação, onde está, a thread dona e o próximo passo para fechar a rodada. "
       "Gerado por `08-governanca/backlog/revisoes/2026-12-20-progresso-da-primeira-rodada/gerar.py`, que também gera o relatório "
       "`index.html` da mesma pasta. Para atualizar, edite `SECOES` no `gerar.py` e rode `python3 -I gerar.py`.", "",
       "Fonte dos itens: `08-governanca/backlog/revisoes/2026-12-16-primeira-rodada-de-feedbacks/`. "
       "Regra: um item só conta como implementado quando a própria thread entrega a jornada E2E (DEC-673).", "",
       "Situações: " + "; ".join(f"`{k}` = {v} ({cont[k]})" for k, v in ST.items() if cont[k]) + ".", "",
       "A coluna \"Arquivos de thread\" lista os arquivos desta pasta que citam o código do item.", ""]
for sid, nome, mod, txt, its in SECOES:
    lin += [f"## {nome} ({mod})", "", txt, "",
            "| Item | Título | Situação | Onde está | Thread dona | Próximo passo | Arquivos de thread |",
            "|---|---|---|---|---|---|---|"]
    for c, t, s, n, o, x in its:
        cv = ", ".join(f"`{a}`" for a in cobre(c)) or "—"
        lin.append(f"| {c} | {t} | `{s}` | {n} | {o} | {x} | {cv} |".replace("\n", " "))
    lin.append("")
sem = [c for c in codigos if not cobre(c)]
lin += ["## Cobertura", "",
        f"Arquivos de thread nesta pasta: {', '.join(f'`{a}`' for a in textos) or 'nenhum'}.", "",
        (f"Itens sem arquivo de thread que os cite ({len(sem)}): {', '.join(sem)}. Para eles, vale a linha deste índice." if sem
         else "Todos os 69 itens são citados por pelo menos um arquivo de thread."), "",
        "## Abertos e branches", "",
        "- PR 384 (rascunho): etapa B do iPhone, branch `claude/modulo-03-etapa-b-ios`.",
        "- PR 315 (rascunho): nomes dos alimentos em pt-BR, branch `claude/alimentos-pt-br-54486`.",
        "- Branch `claude/modulo-03-som-descanso`: som do fim do descanso (PLT-03), sem PR.",
        "- Branch `claude/visual-02-android-u09xzi`: visual do Android da alimentação, para o PR 315.",
        "- Branch `claude/project-thread-0jnzqe`: r10 do 07 (INI-01, INI-02), sem PR.", ""]
INDICE.write_text("\n".join(lin))
print("sem cobertura:", sem)
