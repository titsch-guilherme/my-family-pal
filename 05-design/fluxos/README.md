---
id: DESIGN-FLUXOS
status: proposto
deriva_de: [98-prompt/2026-12-07-001-initial-review (terceira iteração), 01-requisitos-funcionais/01-identidade-e-familia, 05-design/telas]
afeta: [app-android, app-ios, web-app, landing-page, 05-design/telas]
atualizado: 2026-12-13
---

# fluxos

Fluxos completos: a sequência de telas de uma jornada, com os desvios, os estados de erro e a adaptação a telas grandes. A fonte de verdade do **comportamento** são os requisitos em `01-requisitos-funcionais`; aqui fica a **forma**. Cada tela de um fluxo está em [`../telas/`](../telas/README.md).

Cada fluxo é uma pasta com `README.md` dentro da etapa em que está:

```
fluxos/
├── README.md                          este índice
├── mapa-geral.html                    navegação entre as telas de todos os módulos (gerado)
├── mapa-identidade-e-familia.html     mapa navegável de todas as telas do módulo (abre as telas onde estiverem)
├── canvas-identidade-e-familia.json   posição das telas no canvas do Claude Design
├── 1-rascunho/<modulo>/<NN-fluxo>/    fluxos em elaboração (ex.: landing-page/01-visitante-ate-o-app)
├── 2-em-revisao/<modulo>/<NN-fluxo>/  prontos para a revisão do responsável
└── 3-aprovado/<modulo>/<NN-fluxo>/    aprovados: podem ser implementados
```

O `README.md` de cada fluxo lista, no front matter, as telas de que depende (`telas: [...]`). **Um fluxo só pode ser aprovado depois que todas as suas telas estiverem aprovadas.** Ver o ciclo completo em [`../README.md`](../README.md#ciclo-de-aprovação).

## Mapa de navegação

[`mapa-geral.html`](mapa-geral.html) mostra a navegação entre as telas de todos os fluxos aprovados (e das telas do Assistente, que ainda não tem fluxo), com cada tela ligada ao seu protótipo. É gerado por [`../_ferramentas/navigation_map.py`](../_ferramentas/navigation_map.py): ao mudar um fluxo, atualize o grafo no script e rode `python3 -I 05-design/_ferramentas/navigation_map.py`.

O `ci-docs` roda `navigation_map.py verificar` e falha quando uma tela da lista `telas:` de um fluxo aprovado não está no mapa, quando um nó aponta para uma tela que não existe ou quando o `mapa-geral.html` versionado difere do gerado. O teste que prova essas falhas é [`../_ferramentas/test_navigation_map.py`](../_ferramentas/test_navigation_map.py).

## Fluxos

| Fluxo | Módulo |
|---|---|
| [01. Entrada: splash, introdução, Google e início](3-aprovado/identidade-e-familia/01-entrada/README.md) | Identidade e família |
| [02. Adicionar membro e compartilhar convite](3-aprovado/identidade-e-familia/02-adicionar-membro-e-convidar/README.md) | Identidade e família |
| [03. Aceitar convite pelo link](3-aprovado/identidade-e-familia/03-aceitar-convite/README.md) | Identidade e família |
| [04. Perfil próprio: sair da família e excluir conta](3-aprovado/identidade-e-familia/04-perfil-sair-e-excluir-conta/README.md) | Identidade e família |
| [01. Visitante até o app](3-aprovado/landing-page/01-visitante-ate-o-app/README.md) | Landing-page |
| [02. Cookies, idioma e endereços](3-aprovado/landing-page/02-cookies-e-idioma/README.md) | Landing-page |
| [03. Lista de espera](3-aprovado/landing-page/03-lista-de-espera/README.md) | Landing-page |
| [01. Montar o plano de treino](3-aprovado/saude-e-exercicios/01-montar-plano/README.md) | Saúde e exercícios |
| [02. Fazer um treino guiado](3-aprovado/saude-e-exercicios/02-fazer-treino-guiado/README.md) | Saúde e exercícios |
| [01. Registrar o que comeu](3-aprovado/alimentacao/01-registrar-no-diario/README.md) | Alimentação |
| [02. Planejar a semana da família](3-aprovado/alimentacao/02-planejar-a-semana/README.md) | Alimentação |
| [03. Metas, restrições e catálogo](3-aprovado/alimentacao/03-meta-restricoes-e-catalogo/README.md) | Alimentação |
| [01. Atender um pedido de suporte](3-aprovado/backoffice/01-atender-suporte/README.md) | Backoffice |
| [02. Corrigir o catálogo em lote](3-aprovado/backoffice/02-lote-do-catalogo/README.md) | Backoffice |
| [03. Calibrar o uso do assistente](3-aprovado/backoffice/03-calibrar-assistente/README.md) | Backoffice |
| [01. O dia da família](3-aprovado/tarefas-e-calendario/01-o-dia-da-familia/README.md) | Tarefas e calendário |
| [02. Criar e mudar uma tarefa](3-aprovado/tarefas-e-calendario/02-criar-e-mudar-uma-tarefa/README.md) | Tarefas e calendário |
| [03. Estrelas e recompensas](3-aprovado/tarefas-e-calendario/03-estrelas-e-recompensas/README.md) | Tarefas e calendário |
| [04. O calendário da família](3-aprovado/tarefas-e-calendario/04-o-calendario/README.md) | Tarefas e calendário |
| [05. Conectar agendas e receber lembretes](3-aprovado/tarefas-e-calendario/05-agendas-e-lembretes/README.md) | Tarefas e calendário |
| [01. Apresentação e novidades](2-em-revisao/onboarding/01-apresentacao-e-novidades/README.md) | Onboarding |
| Objetivos e progresso (sem fluxo ainda; só o esboço do [protótipo inicial](../_arquivo/0-prototipo-inicial/README.md)) | Saúde |
| Assistente (sem fluxo ainda; telas em [`../telas/assistente-ia.md`](../telas/assistente-ia.md)) | Assistente |

A etapa de cada fluxo é a pasta onde ele está (aparece no próprio link). Para a lista sempre atual, rode `python3 -I 05-design/_ferramentas/design_status.py listar`.

**Decisões do responsável incorporadas (2026-12-07):** PQ-020 convite de 7 dias, uso único, "Você aparecerá como {nome}" (editável depois no perfil); PQ-021 página `my-family-pal.com/invite/{token}` com lojas e "Continuar no navegador" e recuperação do convite após instalar; PQ-022 quem entra sem convite vê "Criar sua família" (login não cria família); PQ-023 uma família por conta nesta fase (o aceite oferece sair da atual); PQ-024 só administradores convidam e adicionam dependentes (promoção depois, no perfil; rebaixar/remover enquanto restar um administrador); PQ-025 todos os administradores são responsáveis por todos os dependentes; PQ-026 dependente com conta vê os próprios dados e o cardápio e registra o próprio progresso, sem alterar metas, convidar ou sair; PQ-028 adultos veem e editam as informações uns dos outros (inclusive medidas); PQ-030 no perfil próprio, "Sair da família" e "Excluir conta" (excluir remove também os dados do usuário na família); PQ-051 disclaimer ao marcar "É dependente" e termos/política de privacidade a definir; PQ-060 **login pelo Cognito managed login em aba do navegador é aceito** (1.2).

## Perguntas em aberto

0. ~~"Excluir conta" do único administrador ou do único adulto~~ **resolvida (RF-IDF-AUTH-010):** permite e exclui a família, com confirmação reforçada que lista quem perde o acesso e o que é excluído (`PerfilAdulto?state=confirmarExcluirContaUnico`).
1. Texto da mensagem que acompanha o link no compartilhamento (proposta: "Guilherme convidou você para a família no My Family Pal: https://{domínio do ambiente}/invite/{token}"). Pertence aos requisitos de convite.
2. Pré-visualização do link (Open Graph) da página `/invite/{token}`: mostrar nome de quem convidou? (privacidade: o token não pode vazar dados além do nome de exibição).
3. ~~Desenho da tela "Criar sua família" (1.4) e do perfil de membro adulto~~ — prototipados em `CriarFamilia` e `PerfilAdulto` (telas de identidade e família).
4. Fluxos de objetivos e progresso (Saúde) e do Assistente a partir do protótipo inicial: documentar aqui na próxima iteração.
