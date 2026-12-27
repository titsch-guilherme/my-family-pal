#!/usr/bin/env python3
"""Generates the screen navigation map from the approved flows.

    python3 -I 05-design/_ferramentas/navigation_map.py                    writes 05-design/fluxos/mapa-geral.html
    python3 -I 05-design/_ferramentas/navigation_map.py verificar          read-only, used by ci-docs: fails when a screen of an
                                                                          approved flow is missing from the map, a node points
                                                                          to no screen, or the committed page is stale
    python3 -I 05-design/_ferramentas/navigation_map.py --previews DIR     also writes design system preview pages

The graph below is transcribed from 05-design/fluxos/3-aprovado/*/*/README.md and RF-APP-NAV; the assistant has no flow yet
and comes from 05-design/telas/assistente-ia.md. When a flow changes, change it here and run again. Text shown to readers is Portuguese, like the rest of the design documentation.
"""
import html
import re
import sys
from pathlib import Path

DESIGN = Path(__file__).resolve().parents[1]
SCREENS = DESIGN / "telas/3-aprovado"
FLOWS = DESIGN / "fluxos/3-aprovado"
PAGE = DESIGN / "fluxos/mapa-geral.html"
IDF, ALI, SAU, LND, APP = "identidade-e-familia", "alimentacao", "saude-e-exercicios", "landing-page", "compartilhado"
IA, BKO, TAR, ONB = "assistente-ia", "backoffice", "tarefas-e-calendario", "onboarding"

NODE_W, NODE_H, COL_W, ROW_H, PAD = 176, 54, 306, 80, 16


def S(key, col, row, title, detail="", screen=""):
    """A screen node; `screen` is module/Folder under telas/3-aprovado."""
    return (key, col, row, title, detail, screen, "screen")


def X(key, col, row, title, detail=""):
    """Something outside the app's screens: system UI, another flow, an external place."""
    return (key, col, row, title, detail, "", "external")


DIAGRAMS = [
    ("Geral", "Visão geral", "Entradas no produto e os cinco destinos principais, na ordem padrão (RF-APP-NAV-001).", [
        X("open", 0, 2, "Abre o app", "splash do sistema"),
        X("link", 0, 6.4, "Link de convite", "/invite/{token}"),
        X("site", 0, 3.7, "Visita o site", "my-family-pal.com"),
        S("login", 1, 1, "Introdução", "Continuar com Google", f"{IDF}/Login"),
        S("create", 2, 0, "Termos → Criar família", "primeiro acesso", f"{IDF}/CriarFamilia"),
        S("invweb", 1, 5.1, "Convite na web", "sem o app", f"{IDF}/ConviteWeb"),
        S("accept", 2, 6.4, "Aceitar convite", "", f"{IDF}/AceitarConvite"),
        S("landing", 1, 3.7, "Landing", "lista de espera ou lojas", f"{LND}/LandingInicio"),
        S("nav", 3, 3, "Navegação principal", "TabBar · rail · gaveta", f"{APP}/NavegacaoPrincipal"),
        S("home", 4, 0, "Início", "dependente: InicioDependente", f"{IDF}/InicioDependente"),
        S("food", 4, 2, "Alimentação", "abre em Cardápio", f"{ALI}/Cardapio"),
        S("health", 4, 3, "Saúde", "abre em Treinos", f"{SAU}/TreinosPlano"),
        S("assistant", 4, 4, "Assistente", "conversa", f"{IA}/Assistente"),
        S("family", 4, 5, "Família", "", f"{IDF}/Familia"),
    ], [
        ("open", "login", "sem sessão"), ("open", "nav", "sessão válida"), ("login", "create", "1º acesso"),
        ("login", "nav", "já tem família"), ("create", "nav", ""), ("link", "invweb", "sem app"), ("link", "accept", "app instalado"),
        ("invweb", "accept", "no navegador"), ("accept", "nav", "aceitou"), ("site", "landing", ""), ("landing", "login", "Entrar"),
        ("nav", "home", ""), ("nav", "food", ""), ("nav", "health", ""), ("nav", "assistant", ""), ("nav", "family", ""),
    ]),
    ("Identidade", "01. Entrada", "Splash, introdução, Google e primeiro acesso.", [
        X("splash", 0, 0, "Splash do sistema"), S("intro", 1, 0, "Introdução", "", f"{IDF}/Login"),
        X("google", 2, 0, "Conta Google", "do sistema"), S("terms", 3, 0, "Termos", "aceitar e criar conta", f"{IDF}/Termos"),
        S("create", 4, 0, "Criar sua família", "", f"{IDF}/CriarFamilia"), X("home", 4, 2, "Início"),
        S("password", 1, 1, "Login com e-mail e senha", "quando ligado", f"{IDF}/LoginComSenha"),
        S("blocked", 3, 3, "Conta bloqueada", "no login ou durante o uso", f"{IDF}/ContaBloqueada"),
    ], [
        ("splash", "intro", "sem sessão"), ("splash", "home", "sessão válida"), ("intro", "google", "Google"),
        ("google", "intro", "falhou"), ("google", "terms", "1º acesso"), ("google", "home", "já tem família"),
        ("terms", "create", "aceitar"), ("terms", "intro", "não aceito"), ("create", "home", ""),
        ("intro", "password", "senha ligada"), ("password", "home", "entrou"), ("home", "blocked", "conta bloqueada"),
    ]),
    ("Identidade", "02. Adicionar membro e convidar", "Convidar adulto: só administradores (PQ-024). Adicionar dependente: qualquer adulto da família (PQ-025).", [
        S("family", 0, 0, "Família", "lista de membros", f"{IDF}/Familia"),
        S("add", 1, 0, "Adicionar membro", "nome, é dependente?", f"{IDF}/Convite"),
        S("share", 2, 0, "Folha nativa", "compartilhar link", f"{IDF}/Compartilhar"),
        S("pending", 3, 0, "Membro pendente", "reenviar, cancelar", f"{IDF}/MembroPendente"),
        S("dependent", 2, 1, "Perfil do dependente", "", f"{IDF}/Dependente"),
        S("wide", 0, 1, "Lista-detalhe", "tablet e web", f"{IDF}/FamiliaAdaptativa"),
    ], [
        ("family", "add", "adicionar"), ("add", "share", "adulto"), ("add", "dependent", "dependente"),
        ("share", "pending", "enviou"), ("pending", "family", "voltar"), ("dependent", "share", "vincular"),
        ("family", "wide", "≥ 840 px"),
    ]),
    ("Identidade", "03. Aceitar convite", "O convite vale 7 dias e é de uso único.", [
        X("link", 0, 1, "Link de convite"), S("web", 1, 0, "Convite na web", "lojas ou navegador", f"{IDF}/ConviteWeb"),
        S("accept", 2, 1, "Aceitar convite", "", f"{IDF}/AceitarConvite"), X("google", 3, 0, "Conta Google"),
        S("gone", 3, 1, "Indisponível", "expirado, usado, cancelado", f"{IDF}/AceitarConvite"),
        S("other", 3, 2, "Em outra família", "sair e aceitar", f"{IDF}/AceitarConvite"),
        X("home", 4, 0, "Início na família"),
    ], [
        ("link", "web", "sem app"), ("link", "accept", "com app"), ("web", "accept", "continuar"), ("accept", "google", "válido"),
        ("accept", "gone", "inválido"), ("accept", "other", "já tem outra"), ("google", "home", "aceito"),
    ]),
    ("Identidade", "04. Perfil, sair e excluir conta", "Ações destrutivas sempre com confirmação.", [
        S("profile", 0, 1, "Seu perfil", "", f"{IDF}/PerfilAdulto"),
        S("edit", 1, 0, "Editar nome", "", f"{IDF}/PerfilAdulto"),
        S("leave", 1, 1, "Sair da família", "confirmação reforçada", f"{IDF}/PerfilAdulto"),
        S("signout", 1, 2, "Sair da conta", "neste aparelho", f"{IDF}/PerfilAdulto"),
        S("delete", 1, 3, "Excluir conta", "apaga os dados", f"{IDF}/PerfilAdulto"),
        S("intro", 2, 2, "Introdução", "", f"{IDF}/Login"),
    ], [
        ("profile", "edit", ""), ("profile", "leave", ""), ("profile", "signout", ""), ("profile", "delete", ""),
        ("signout", "intro", "confirma"),
    ]),
    ("Identidade", "05. Sobre o app", "Aberta pelo item no fim da tela Família. Ainda não há fluxo documentado: segue a tela SobreApp (RF-IDF-SOBRE-001 a -006).", [
        S("family", 0, 1, "Família", "item no fim da lista", f"{IDF}/Familia"),
        S("about", 1, 1, "Sobre o app", "versão e quatro itens", f"{IDF}/SobreApp"),
        S("faq", 2, 0, "Perguntas frequentes", "", f"{IDF}/SobreApp"),
        S("licenses", 2, 1, "Licenças", "dados e bibliotecas", f"{IDF}/SobreApp"),
        X("legal", 2, 2, "Termos e Política", "abrem no navegador"),
        S("license", 3, 1, "Texto da licença", "", f"{IDF}/SobreApp"),
    ], [
        ("family", "about", ""), ("about", "faq", ""), ("about", "licenses", ""), ("about", "legal", ""), ("licenses", "license", ""),
    ]),
    ("Alimentação", "01. Registrar o que comeu", "", [
        S("diary", 0, 1, "Diário", "hoje, por pessoa", f"{ALI}/Diario"),
        S("meal", 1, 0, "Refeição", "itens: editar, remover", f"{ALI}/Diario"),
        S("add", 1, 1, "Adicionar alimento", "busca, recentes", f"{ALI}/AdicionarAlimento"),
        S("goal", 0, 2.6, "Meta e restrições", "menu …", f"{ALI}/MetaNutricional"),
        S("detail", 2, 0, "Quanto?", "medida, aviso de restrição", f"{ALI}/AdicionarAlimento"),
        S("scan", 2, 1, "Código de barras", "ler ou digitar", f"{ALI}/AdicionarAlimento"),
        S("new", 2, 2, "Cadastrar", "alimento ou receita", f"{ALI}/Alimentos"),
        S("done", 3, 0, "Registrado", "desfazer", f"{ALI}/AdicionarAlimento"),
    ], [
        ("diary", "meal", "refeição"), ("diary", "add", "Adicionar"), ("diary", "goal", "…"), ("add", "detail", "item"),
        ("add", "scan", "código"), ("add", "new", "cadastrar"), ("scan", "detail", "achou"), ("scan", "new", "não achou"),
        ("detail", "done", "registrar"), ("new", "add", "volta"),
    ]),
    ("Alimentação", "02. Planejar a semana", "", [
        S("week", 0, 0, "Cardápio da semana", "cobertura das metas", f"{ALI}/Cardapio"),
        S("generate", 1, 0, "Gerar cardápio", "semana vazia", f"{ALI}/Cardapio"),
        S("draft", 2, 0, "Rascunho", "avisos de meta", f"{ALI}/Cardapio"),
        S("approve", 3, 0, "Aprovar", "", f"{ALI}/Cardapio"),
        S("meal", 1, 1, "Refeição", "porções por membro", f"{ALI}/Cardapio"),
        S("recipes", 2, 1, "Receitas", "lista e detalhe", f"{ALI}/Receitas"),
        S("edit", 3, 1, "Criar ou editar", "receita", f"{ALI}/Receitas"),
        S("diary", 3, 2, "Diário", "“Comi o planejado”", f"{ALI}/Diario"),
    ], [
        ("week", "generate", "vazia"), ("generate", "draft", "gerar"), ("draft", "approve", "revisar"), ("week", "meal", "…"),
        ("meal", "recipes", "trocar"), ("recipes", "edit", "nova, …"), ("approve", "diary", "no dia"), ("recipes", "diary", "registrar"),
    ]),
    ("Alimentação", "03. Metas, restrições e alimentos", "", [
        S("diary", 0, 1, "Diário", "", f"{ALI}/Diario"),
        S("goal", 1, 0, "Meta nutricional", "por pessoa", f"{ALI}/MetaNutricional"),
        S("grams", 2, 0, "Definir ou alterar", "gramas, % ou sugestão", f"{ALI}/MetaNutricional"),
        S("history", 3, 0, "Histórico", "", f"{ALI}/MetaNutricional"),
        S("restrict", 1, 1, "Dieta e alergias", "", f"{ALI}/Restricoes"),
        S("foods", 1, 2, "Alimentos", "família e base", f"{ALI}/Alimentos"),
        S("food", 2, 2, "Detalhe do alimento", "", f"{ALI}/Alimentos"),
        S("create", 3, 2, "Criar ou editar", "medidas, alérgenos", f"{ALI}/Alimentos"),
    ], [
        ("diary", "goal", "meta"), ("goal", "grams", "alterar"), ("grams", "history", "histórico"), ("diary", "restrict", "…"),
        ("diary", "foods", "seção"), ("foods", "food", "item"), ("food", "create", "editar"),
    ]),
    ("Saúde", "01. Montar o plano de treino", "", [
        S("plan", 0, 1, "Treinos", "plano por pessoa", f"{SAU}/TreinosPlano"),
        S("goals", 1, 0, "Objetivos", "seção de Saúde", f"{SAU}/Objetivos"),
        S("measures", 2, 0, "Medidas", "progresso", f"{SAU}/Progresso"),
        S("day", 1, 1, "Dia de treino", "exercícios e séries", f"{SAU}/TreinosPlano"),
        S("copy", 1, 2, "Copiar o plano", "para alguém", f"{SAU}/TreinosPlano"),
        S("library", 2, 1, "Biblioteca", "buscar, criar, trocar", f"{SAU}/BibliotecaExercicios"),
        S("series", 2, 2, "Séries e descanso", "", f"{SAU}/TreinosPlano"),
        S("run", 2, 3, "Treino guiado", "fluxo 02", f"{SAU}/ExecucaoTreino"),
    ], [
        ("plan", "goals", "seção"), ("plan", "measures", "seção"), ("plan", "day", "dia"), ("plan", "copy", "…"), ("day", "library", "adicionar"),
        ("day", "series", "…"), ("day", "run", "iniciar"),
    ]),
    ("Saúde", "02. Fazer um treino guiado", "", [
        S("plan", 0, 0, "Treinos", "“Iniciar treino”", f"{SAU}/TreinosPlano"),
        S("set", 1, 0, "Série", "registrar", f"{SAU}/ExecucaoTreino"),
        S("rest", 2, 0, "Descanso", "±15 s, pular", f"{SAU}/ExecucaoTreino"),
        S("swap", 2, 1, "Trocar exercício", "só hoje", f"{SAU}/BibliotecaExercicios"),
        S("summary", 3, 0, "Resumo", "volume, recordes", f"{SAU}/ResumoTreino"),
        S("saved", 4, 0, "Treino salvo", "plano avança", f"{SAU}/ResumoTreino"),
    ], [
        ("plan", "set", "iniciar"), ("set", "rest", "registrar"), ("rest", "set", "próxima"), ("set", "swap", "…"),
        ("rest", "summary", "concluir"), ("summary", "saved", "salvar"), ("set", "plan", "voltar"),
    ]),
    ("Tarefas e calendário", "01. O dia da família", "Rotina não feita passa em branco; tarefa doméstica fica pendente até ser feita ou começar um novo ciclo.", [
        S("board", 0, 1, "Tarefas", "hoje, por membro", f"{TAR}/QuadroTarefas"),
        S("done", 1, 0, "Feita", "marcar com um toque", f"{TAR}/QuadroTarefas"),
        S("party", 2, 0, "Comemoração", "tudo de hoje feito", f"{TAR}/QuadroTarefas"),
        S("options", 1, 1, "Opções da tarefa", "pular, pegar para mim", f"{TAR}/QuadroTarefas"),
        S("timer", 2, 1, "Cronômetro", "no fim, oferece marcar", f"{TAR}/Cronometro"),
        S("habit", 2, 2, "Histórico do hábito", "mês e sequência", f"{TAR}/Habito"),
        S("days", 1, 2, "Outro dia ou semana", "corrige os últimos 7 dias", f"{TAR}/QuadroTarefas"),
    ], [
        ("board", "done", "círculo"), ("done", "party", "última"), ("board", "options", "texto"), ("options", "timer", "iniciar"),
        ("options", "habit", "rotina"), ("board", "days", "‹ ›"),
    ]),
    ("Tarefas e calendário", "02. Criar e mudar uma tarefa", "", [
        S("board", 0, 1, "Tarefas", "adicionar ou editar", f"{TAR}/QuadroTarefas"),
        S("form", 1, 0, "Rotina ou doméstica", "formulário", f"{TAR}/FormularioTarefa"),
        S("box", 1, 1, "Caixa de tarefas", "modelos", f"{TAR}/CaixaTarefas"),
        S("scope", 2, 0, "Alcance", "só esta ou as próximas", f"{TAR}/FormularioTarefa"),
        S("remove", 1, 2, "Excluir", "só esta, próximas, tudo", f"{TAR}/QuadroTarefas"),
        S("remind", 2, 1, "Ligar lembretes", "primeira tarefa com hora", f"{TAR}/Lembretes"),
    ], [
        ("board", "form", "adicionar"), ("board", "box", "da caixa"), ("box", "form", "escolher"), ("form", "scope", "editar"),
        ("form", "remind", "salvar"), ("board", "remove", "excluir"),
    ]),
    ("Tarefas e calendário", "03. Estrelas e recompensas", "Sem ranking nem comparação entre membros.", [
        S("board", 0, 0.5, "Tarefas", "menu …, aviso de pedido", f"{TAR}/QuadroTarefas"),
        S("stars", 1, 0, "Estrelas", "saldo e histórico", f"{TAR}/Estrelas"),
        S("rewards", 2, 0, "Recompensas", "resgatar", f"{TAR}/Recompensas"),
        S("ask", 3, 0, "Pedir", "dependente com conta", f"{TAR}/Recompensas"),
        S("decide", 2, 1, "Pedidos", "aceitar ou recusar", f"{TAR}/Recompensas"),
    ], [
        ("board", "stars", "Estrelas"), ("stars", "rewards", ""), ("rewards", "ask", ""), ("board", "decide", "ver pedido"), ("ask", "decide", ""),
    ]),
    ("Tarefas e calendário", "04. O calendário da família", "", [
        S("month", 0, 1, "Calendário", "agenda, semana ou mês", f"{TAR}/Calendario"),
        S("event", 1, 0, "Evento", "detalhe, excluir", f"{TAR}/Calendario"),
        S("form", 2, 0, "Criar ou editar", "repetição, lembretes", f"{TAR}/FormularioEvento"),
        S("filter", 1, 2, "Filtro e camadas", "membros, agendas", f"{TAR}/Calendario"),
        S("task", 2, 2, "Tarefa da camada", "abre em Tarefas", f"{TAR}/QuadroTarefas"),
    ], [
        ("month", "event", "evento"), ("event", "form", "editar"), ("month", "form", "novo"), ("month", "filter", "filtro"), ("filter", "task", "tarefa"),
    ]),
    ("Tarefas e calendário", "05. Conectar agendas e receber lembretes", "Agendas de fora são só leitura. No web não há notificação nesta fase.", [
        S("menu", 0, 1, "Calendário", "menu …, aviso de conexão", f"{TAR}/Calendario"),
        S("list", 1, 0, "Agendas conectadas", "contas e links", f"{TAR}/AgendasConectadas"),
        X("google", 2, 0, "Conta Google", "do sistema"),
        S("choose", 3, 0, "Escolher agendas", "tudo ou só ocupado", f"{TAR}/AgendasConectadas"),
        S("link", 2, 1, "Agenda por link", "iCloud, Outlook, outros", f"{TAR}/AgendasConectadas"),
        S("remind", 1, 2, "Lembretes", "ligar e escolher", f"{TAR}/Lembretes"),
        X("push", 2, 2, "Notificação", "abre o item"),
    ], [
        ("menu", "list", ""), ("list", "google", "Google"), ("google", "choose", "autorizou"), ("list", "link", "link"),
        ("menu", "remind", ""), ("remind", "push", "na hora"),
    ]),
    ("Landing", "01. Visitante até o app", "Todas as URLs em inglês; pt-BR sob /pt-br/.", [
        S("home", 0, 1, "Landing", "/", f"{LND}/LandingInicio"),
        S("features", 1, 0, "Recursos", "/features/", f"{LND}/LandingRecursos"),
        S("privacy", 1, 1, "Privacidade e termos", "/privacy/ /terms/", f"{LND}/LandingPrivacidade"),
        S("delete", 1, 2, "Excluir conta", "/delete-account/", f"{LND}/LandingExcluirConta"),
        S("notfound", 1, 4, "404", "endereço inexistente", f"{LND}/Landing404"),
        X("stores", 2, 0, "Lojas", "depois do lançamento"),
        S("login", 1, 3, "Introdução do web-app", "/app", f"{IDF}/Login"),
    ], [
        ("home", "features", "saiba mais"), ("home", "privacy", "política"), ("home", "delete", "excluir"),
        ("features", "stores", "selo"), ("delete", "login", "abrir"), ("notfound", "home", "início"), ("home", "login", "Entrar"),
    ]),
    ("Landing", "02. Cookies e idioma", "Estados sobre a própria página, sem sair dela.", [
        S("banner", 0, 1, "Aviso de cookies", "primeira visita", f"{LND}/LandingInicio"),
        S("accepted", 1, 0, "Aceitou", "medição começa", f"{LND}/LandingInicio"),
        S("refused", 1, 2, "Recusou", "sem medição", f"{LND}/LandingInicio"),
        S("prefs", 2, 1, "Preferências", "pelo rodapé", f"{LND}/LandingInicio"),
        S("lang", 3, 1, "Trocar idioma", "mesma página e âncora", f"{LND}/LandingInicio"),
    ], [
        ("banner", "accepted", "aceitar"), ("banner", "refused", "recusar"), ("accepted", "prefs", "rever"),
        ("refused", "prefs", "rever"), ("prefs", "lang", ""),
    ]),
    ("Landing", "03. Lista de espera", "Estado de lançamento da landing.", [
        S("form", 0, 0, "Inscrição", "só o e-mail", f"{LND}/LandingInicio"),
        S("mail", 1, 0, "E-mail de confirmação", "prazo de 7 dias", f"{LND}/EmailListaDeEspera"),
        S("confirmed", 2, 0, "Confirmado", "", f"{LND}/LandingListaDeEspera"),
        S("expired", 2, 1, "Link vencido", "inscrever de novo", f"{LND}/LandingListaDeEspera"),
        S("left", 2, 2, "Saiu da lista", "um toque", f"{LND}/LandingListaDeEspera"),
    ], [
        ("form", "mail", "enviar"), ("mail", "confirmed", "confirmar"), ("mail", "expired", "vencido"),
        ("mail", "left", "sair"), ("expired", "mail", "de novo"),
    ]),
    ("Assistente", "Conversa, histórico e ações", "Ainda sem fluxo documentado: transcrito das telas (05-design/telas/assistente-ia.md).", [
        S("chat", 0, 0.5, "Assistente", "conversa e cartões", f"{IA}/Assistente"),
        S("history", 1, 0, "Conversas", "abrir, apagar", f"{IA}/HistoricoConversas"),
        S("actions", 2, 0, "Ações do assistente", "últimos 90 dias", f"{IA}/AcoesDoAssistente"),
        S("mcp", 2, 1, "Conectar outra IA", "só para quem foi liberado", f"{IA}/ConexaoMcp"),
        X("app", 1, 1.5, "Telas do app", "“Abrir”, leitor, convite"),
    ], [
        ("chat", "history", "histórico"), ("history", "actions", "ações"), ("history", "mcp", "conectar"), ("history", "chat", "abrir"), ("chat", "app", "cartão"),
    ]),
    ("Onboarding", "01. Apresentação e novidades", "Abre por cima do Início, uma vez por abertura do app.", [
        X("home", 0, 1, "Início", "há módulo por ver"),
        S("tour", 1, 0, "Apresentação dos módulos", "primeira vez, um por página", f"{ONB}/ApresentacaoModulos"),
        S("resume", 1, 1, "Continuar", "fechou no meio", f"{ONB}/ApresentacaoModulos"),
        S("news", 1, 2, "Novidades", "só o módulo que mudou", f"{ONB}/ApresentacaoModulos"),
        X("back", 2, 1, "Início", "gravado no aparelho"),
    ], [
        ("home", "tour", "sem registro"), ("home", "resume", "faltou ver"), ("home", "news", "atualizou"),
        ("tour", "back", "começar ou pular"), ("resume", "back", ""), ("news", "back", "entendi"),
    ]),
    ("Backoffice", "Visão geral", "Painel web de operação, separado do app da família. A navegação lateral mostra os destinos que o papel permite.", [
        S("signin", 0, 3, "Entrar", "passkey", f"{BKO}/Entrar"),
        S("search", 1, 0, "Busca", "usuários e famílias", f"{BKO}/Busca"),
        S("catalog", 1, 1, "Catálogo", "base de alimentos", f"{BKO}/Catalogo"),
        S("batches", 1, 2, "Lotes", "envio em massa", f"{BKO}/Lotes"),
        S("usage", 1, 3, "Uso do assistente", "custo e limites", f"{BKO}/UsoDoAssistente"),
        S("trail", 1, 4, "Trilha", "auditoria", f"{BKO}/Trilha"),
        S("operators", 1, 5, "Operadores", "equipe e clientes", f"{BKO}/Operadores"),
        S("account", 1, 6, "Minha conta", "clientes conectados", f"{BKO}/MinhaConta"),
    ], [("signin", k, "") for k in ("search", "catalog", "batches", "usage", "trail", "operators", "account")]),
    ("Backoffice", "01. Atender um pedido de suporte", "Cada busca e cada ação entram na trilha.", [
        S("search", 0, 0, "Busca", "", f"{BKO}/Busca"),
        S("family", 1, 0, "Ficha da família", "membros, linha do tempo", f"{BKO}/FichaFamilia"),
        S("reveal", 2, 0, "Revelar dados", "motivo, por 30 min", f"{BKO}/FichaFamilia"),
        S("actions", 2, 1, "Ações na família", "promover, remover, bloquear", f"{BKO}/FichaFamilia"),
        S("user", 2, 2, "Ficha do usuário", "bloquear, excluir, MCP", f"{BKO}/FichaUsuario"),
        S("trail", 3, 1, "Trilha", "o que foi feito no caso", f"{BKO}/Trilha"),
    ], [
        ("search", "family", "abrir"), ("family", "reveal", "membro"), ("family", "actions", ""), ("family", "user", "conta"),
        ("actions", "trail", ""), ("user", "trail", ""),
    ]),
    ("Backoffice", "02. Corrigir o catálogo em lote", "", [
        S("catalog", 0, 0, "Catálogo", "buscar, corrigir", f"{BKO}/Catalogo"),
        S("send", 1, 0, "Enviar lote", "CSV ou JSON Lines", f"{BKO}/Lotes"),
        S("preview", 2, 0, "Prévia", "antes e depois", f"{BKO}/Lotes"),
        S("applied", 3, 0, "Aplicado", "desfazer em até 30 dias", f"{BKO}/Lotes"),
        S("expired", 2, 1, "Prévia vencida", "mais de 24 horas", f"{BKO}/Lotes"),
    ], [
        ("catalog", "send", "enviar"), ("send", "preview", "validar"), ("preview", "applied", "aplicar"),
        ("preview", "expired", "vence"), ("applied", "preview", "desfazer"),
    ]),
    ("Backoffice", "03. Calibrar o uso do assistente", "", [
        S("panel", 0, 0.5, "Uso do assistente", "custo do mês", f"{BKO}/UsoDoAssistente"),
        S("config", 1, 0, "Teto e limites", "", f"{BKO}/UsoDoAssistente"),
        S("impact", 2, 0, "Impacto", "salvar com passkey", f"{BKO}/UsoDoAssistente"),
        S("families", 1, 1, "Por família", "exceções ativas", f"{BKO}/UsoDoAssistente"),
        S("family", 2, 1, "Ficha da família", "exceção de teto", f"{BKO}/FichaFamilia"),
    ], [
        ("panel", "config", ""), ("config", "impact", "baixou"), ("panel", "families", ""), ("families", "family", "abrir"),
    ]),
]


def esc(text):
    return html.escape(text, quote=True)


def stage(screen):
    """Folder the screen lives in today: a new screen is linked while it is still under review."""
    return next((s for s in ("3-aprovado", "2-em-revisao") if (DESIGN / "telas" / s / screen).is_dir()), "3-aprovado")


def draw(nodes, edges, linked):
    pos = {k: (PAD + c * COL_W, PAD + r * ROW_H, c) for k, c, r, *_ in nodes}
    width = max(x for x, _, _ in pos.values()) + NODE_W + PAD
    height = max(y for _, y, _ in pos.values()) + NODE_H + PAD + 44
    paths, labels, boxes = [], [], []
    for a, b, label in edges:
        ax, ay, ac = pos[a]
        bx, by, bc = pos[b]
        if bc > ac:  # forward
            x1, y1, x2, y2 = ax + NODE_W, ay + NODE_H / 2, bx, by + NODE_H / 2
            mid = (x1 + x2) / 2
            c1, c2 = (mid, y1), (mid, y2)
        elif bc == ac:  # same column
            down = by > ay
            x1, y1, x2, y2 = ax + NODE_W / 2, ay + (NODE_H if down else 0), bx + NODE_W / 2, by + (0 if down else NODE_H)
            c1, c2 = (x1, (y1 + y2) / 2), (x2, (y1 + y2) / 2)
        else:  # back: loop under both boxes
            x1, y1, x2, y2 = ax + NODE_W / 2, ay + NODE_H, bx + NODE_W / 2 + 24, by + NODE_H
            low = max(y1, y2) + 40
            c1, c2 = (x1, low), (x2, low)
        dash = ' class="edge back"' if bc < ac else ' class="edge"'
        paths.append(f'<path{dash} d="M{x1:.0f} {y1:.0f} C{c1[0]:.0f} {c1[1]:.0f} {c2[0]:.0f} {c2[1]:.0f} {x2:.0f} {y2:.0f}" marker-end="url(#arrow)"/>')
        if label:
            # Point at t=0.6 of the curve: keeps labels of edges leaving the same box apart.
            t = 0.6
            lx, ly = (((1 - t) ** 3 * p + 3 * (1 - t) ** 2 * t * q + 3 * (1 - t) * t ** 2 * r + t ** 3 * s)
                      for p, q, r, s in ((x1, c1[0], c2[0], x2), (y1, c1[1], c2[1], y2)))
            w = len(label) * 6.2 + 10
            labels.append(f'<rect class="tag" x="{lx - w / 2:.0f}" y="{ly - 9:.0f}" width="{w:.0f}" height="18" rx="9"/>'
                          f'<text class="tagtext" x="{lx:.0f}" y="{ly + 4:.0f}">{esc(label)}</text>')
    for key, _, _, title, detail, screen, kind in nodes:
        x, y, _ = pos[key]
        ty = y + (23 if detail else 32)
        body = (f'<rect class="{kind}" x="{x}" y="{y}" width="{NODE_W}" height="{NODE_H}" rx="12"/>'
                f'<text class="title" x="{x + NODE_W / 2:.0f}" y="{ty}">{esc(title)}</text>'
                + (f'<text class="detail" x="{x + NODE_W / 2:.0f}" y="{y + 40}">{esc(detail)}</text>' if detail else ""))
        if screen and linked:
            name = screen.split("/")[1]
            body = f'<a href="../telas/{stage(screen)}/{screen}/{name}.dc.html" aria-label="Protótipo {esc(title)}">{body}</a>'
        boxes.append(body)
    return (f'<svg viewBox="0 0 {width} {height}" width="{width}" height="{height}" role="img">'
            '<defs><marker id="arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="8" markerHeight="8" orient="auto">'
            '<path class="head" d="M0 0 8 4 0 8z"/></marker></defs>'
            + "".join(paths) + "".join(boxes) + "".join(labels) + "</svg>")


STYLE = """
body{margin:0;padding:24px;background:var(--mfp-bg-app);color:var(--mfp-text-primary);font:400 14px/1.45 var(--mfp-font-sans)}
h1{font:600 28px/1.15 var(--mfp-font-display);margin:0 0 8px}
h2{font:600 20px/1.25 var(--mfp-font-display);margin:32px 0 4px}
p{margin:0 0 12px;color:var(--mfp-text-secondary)}
a{color:var(--mfp-text-link)}
.wrap{overflow-x:auto;background:var(--mfp-bg-surface);border:1px solid var(--mfp-border-default);border-radius:16px}
svg{display:block;font-family:var(--mfp-font-sans)}
.screen{fill:var(--mfp-action-secondary-bg);stroke:var(--mfp-border-control)}
.external{fill:var(--mfp-bg-surface);stroke:var(--mfp-border-control);stroke-dasharray:4 4}
.title{font-size:13px;font-weight:700;text-anchor:middle;fill:var(--mfp-text-primary)}
.detail{font-size:11px;text-anchor:middle;fill:var(--mfp-text-secondary)}
.edge{fill:none;stroke:var(--mfp-border-control);stroke-width:1.5}
.back{stroke-dasharray:5 4}
.head{fill:var(--mfp-border-control)}
.tag{fill:var(--mfp-bg-surface);stroke:var(--mfp-border-default)}
.tagtext{font-size:11px;text-anchor:middle;fill:var(--mfp-text-primary)}
"""

LEGEND = "Caixa cheia: tela do produto. Caixa tracejada: sistema ou lugar fora das telas. Linha tracejada: volta."


def sections(group, linked):
    out = []
    for g, title, note, nodes, edges in DIAGRAMS:
        if group and g != group:
            continue
        heading = title if group or g == "Geral" else f"{g} · {title}"
        out.append(f"<h2>{esc(heading)}</h2>" + (f"<p>{esc(note)}</p>" if note else "") + f'<div class="wrap">{draw(nodes, edges, linked)}</div>')
    return "\n".join(out)


def render():
    """The committed page. Depends only on DIAGRAMS, so two runs give the same bytes."""
    return ('<!doctype html>\n<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
            "<title>Mapa de navegação — My Family Pal</title>"
            '<link rel="stylesheet" href="../design-system/tokens/tokens.css">'
            f"<style>{STYLE}</style></head><body><h1>Mapa de navegação</h1>"
            f"<p>{LEGEND} Cada tela abre o seu protótipo (por um servidor local). Gerado por _ferramentas/navigation_map.py.</p>"
            f"{sections(None, True)}</body></html>\n")


def flow_screens():
    """(screen, flow folder) for every `telas:` entry in the front matter of an approved flow."""
    for readme in sorted(FLOWS.glob("*/*/README.md")):
        front = readme.read_text(encoding="utf-8").split("\n---", 1)[0]
        found = re.search(r"^telas:\s*\[(.*?)\]", front, re.MULTILINE)
        flow = readme.parent.relative_to(FLOWS).as_posix()
        if not found:
            yield None, flow
            continue
        for screen in found.group(1).split(","):
            if screen.strip():
                yield screen.strip(), flow


def check():
    """Problems that make the map untrustworthy, as messages for the reader of the CI log."""
    errors = []
    mapped = {node[5] for *_, nodes, _ in DIAGRAMS for node in nodes if node[5]}
    for screen, flow in flow_screens():
        if screen is None:
            errors.append(f"fluxo {flow}: front matter sem a lista `telas:`")
        elif screen not in mapped:
            errors.append(f"fluxo {flow}: a tela {screen} não aparece em nenhum nó do mapa")
    for screen in sorted(mapped):
        if not (DESIGN / "telas" / stage(screen) / screen / f"{screen.split('/')[-1]}.dc.html").is_file():
            errors.append(f"nó do mapa aponta para uma tela que não existe em telas/3-aprovado nem em telas/2-em-revisao: {screen}")
    if not PAGE.is_file() or PAGE.read_bytes() != render().encode("utf-8"):
        errors.append("fluxos/mapa-geral.html difere do que o script gera: rode navigation_map.py e faça o commit")
    return errors


def main():
    if sys.argv[1:] == ["verificar"]:
        errors = check()
        for error in errors:
            print(f"ERROR {error}")
        if not errors:
            print("ok    navigation map matches the approved flows and screens")
        sys.exit(1 if errors else 0)
    PAGE.write_text(render(), encoding="utf-8")

    if "--previews" in sys.argv:
        out = Path(sys.argv[sys.argv.index("--previews") + 1])
        for folder, group in (("FlowOverview", "Geral"), ("FlowIdentity", "Identidade"), ("FlowFood", "Alimentação"),
                              ("FlowHealth", "Saúde"), ("FlowAssistant", "Assistente"), ("FlowLanding", "Landing"),
                              ("FlowTasks", "Tarefas e calendário"), ("FlowOnboarding", "Onboarding"),
                              ("FlowBackoffice", "Backoffice")):
            target = out / folder
            target.mkdir(parents=True, exist_ok=True)
            (target / "preview.html").write_text(
                '<!-- @dsCard group="Navegação entre telas" height=600 width=1500 page -->\n<!doctype html><html lang="pt-BR"><head>'
                f'<meta charset="utf-8"><style>{STYLE}</style></head><body><p>{LEGEND}</p>{sections(group, False)}</body></html>\n',
                encoding="utf-8")
            names = ", ".join(t for g, t, *_ in DIAGRAMS if g == group)
            (target / "README.md").write_text(
                f"Navegação entre telas: {names}. Derivado dos fluxos aprovados em `05-design/fluxos/3-aprovado/`; "
                "no repositório, `05-design/fluxos/mapa-geral.html` liga cada tela ao protótipo.\n", encoding="utf-8")


if __name__ == "__main__":
    main()
