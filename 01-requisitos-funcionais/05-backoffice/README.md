---
id: MOD-BKO
status: rascunho
deriva_de: [00-visao/proposta-de-valor, 00-visao/roadmap, 98-prompt/2026-12-07-001-initial-review.md, 01-requisitos-funcionais/04-assistente-ia]
afeta: [web-admin-app, servico-identidade-familia, servico-alimentacao, api-agente]
atualizado: 2026-12-07
---

# 05-backoffice

> **Revisão do módulo adiada pelo responsável em 2026-12-07; revisitar perto da implementação — ver `09-memoria-multi-sessao/decisoes-adiadas.md`.** As decisões das perguntas em aberto (PQ) tomadas em 2026-12-07 foram aplicadas mesmo assim.

Funcionalidades do **web-admin-app**, o backoffice em React usado pela equipe do My Family Pal para operar o produto. Disponível em `admin.my-family-pal.com` (e `admin.dev.my-family-pal.com` no ambiente de desenvolvimento). Fase `VIS-FASE-0` em diante: cresce junto com os módulos (roadmap: "o backoffice ganha o que for preciso para operar o módulo").

## Visão do módulo

Dar à equipe do produto as ferramentas mínimas para manter o produto saudável: curar o **catálogo base de alimentos** que todas as famílias usam, apoiar usuários e famílias no **suporte** (inclusive bloquear contas) e **monitorar o assistente** (uso, qualidade e ações auditadas). O backoffice é **independente do app da família**: tem identidade, usuários, papéis e domínio próprios. **Não é para a família** e **não é o administrador de família** (esse é um papel do app, ver `00-visao/glossario`): quem usa o backoffice é o **operador**.

Princípio de privacidade: o operador trabalha com **metadados e agregados**. Dados de saúde (metas, treinos, objetivos, progresso) e conteúdo de dependentes **não são exibidos** no backoffice (`RN-BKO-USUARIO-002`).

## Escopo

| Entra | Não entra (nesta fase) |
|---|---|
| Curadoria do catálogo base de alimentos (criar, editar, desativar, importar em lote, revisar sugestões) | Curadoria de receitas pré-cadastradas (decidido em 2026-12-12, ALI-P-11) |
| Suporte: buscar e ver usuários e famílias (metadados), bloquear e desbloquear, revogar sessões, cancelar convites | Ver ou editar dados de saúde, receitas, cardápios, conteúdo de conversas das famílias; agir em nome do usuário (impersonation) |
| Auditoria de ações dos operadores; apoio a pedidos de privacidade | Cobrança, planos pagos, faturamento |
| Monitoramento do assistente: painel de uso, auditoria de ações, recusas, revisão por amostra | Uso do assistente pelos operadores (`IA-P-12`); alteração de prompts e modelos (é do componente `api-agente`) |
| Gestão dos próprios operadores e papéis (decisão adiada, PQ-063) [sugestão BKO-P-01; decisão adiada pelo responsável, PQ-063] | Painéis de negócio (métricas de produto, funil), observabilidade técnica (exceção proposta: dashboard de custos, `monitoramento-de-custos`) (ver `02-requisitos-nao-funcionais/01-sistema/observabilidade`) |

Tecnologia, autenticação do backoffice (pool de identidade separado do app) e domínio estão em `03-arquitetura/01-sistema/05-seguranca-e-autenticacao`, `03-arquitetura/01-sistema/07-infraestrutura` e `03-arquitetura/02-por-componente/web-admin-app`. Este módulo descreve só o comportamento.

## Atores

| Ator | Quem é | O que faz neste módulo |
|---|---|---|
| Operador | Pessoa da equipe com acesso ao backoffice. Não faz parte de nenhuma família por esse papel | Usa as capacidades conforme o papel de operador |
| Curador de catálogo (papel) | Operador | Gere o catálogo base de alimentos |
| Suporte (papel) | Operador | Atende usuários e famílias: consulta, bloqueio, sessões, convites |
| Auditor do assistente (papel) | Operador | Consulta a auditoria e a qualidade do assistente |
| Administrador da plataforma (papel) | Operador | Tudo o que os demais fazem, mais gestão dos operadores e leitura da trilha de auditoria |

Papéis e matriz são **sugestão** [sugestão BKO-P-01; decisão adiada pelo responsável, PQ-063]:

| Capacidade / ação | Curador | Suporte | Auditor | Admin da plataforma |
|---|---|---|---|---|
| Catálogo base: ver | ✓ | ✓ | ✗ | ✓ |
| Catálogo base: criar, editar, desativar, importar, revisar sugestões | ✓ | ✗ | ✗ | ✓ |
| Usuários e famílias: buscar, ver ficha | ✗ | ✓ | ✗ | ✓ |
| Usuários e famílias: bloquear, revogar sessões, cancelar convite | ✗ | ✓ | ✗ | ✓ |
| Pedidos de privacidade: executar exportação ou exclusão | ✗ | ✗ | ✗ | ✓ (PQ-030) |
| Assistente: painel agregado | ✗ | ✓ | ✓ | ✓ |
| Assistente: auditoria detalhada, recusas, revisão por amostra | ✗ | ✗ | ✓ | ✓ |
| Trilha de auditoria dos operadores | ✗ | ✗ | ✓ | ✓ |
| Gerir operadores e papéis | ✗ | ✗ | ✗ | ✓ |

## Custos (proposto)

Decidido em 2026-12-07 (PQ-038): além da meta de custo de LLM (US$ 1,00/família/mês, teto US$ 3,00, `RNF-CUSTOS-006`), o produto terá um **dashboard de monitoramento de custos** (custo AWS e custo de LLM). Onde ele fica (neste backoffice ou num app de infraestrutura próprio) está em aberto (`BKO-P-13`). Enquanto isso, está especificado como capacidade proposta [`monitoramento-de-custos`](capacidades/monitoramento-de-custos/README.md).

## Capacidades

| Capacidade | Resumo | Requisitos |
|---|---|---|
| [gestao-de-catalogo-base](capacidades/gestao-de-catalogo-base/README.md) | Curadoria do catálogo base de alimentos usado por todas as famílias | `RF-BKO-CATBASE-001` a `-007` |
| [gestao-de-usuarios-e-familias](capacidades/gestao-de-usuarios-e-familias/README.md) | Suporte, bloqueio, auditoria de contas e apoio a pedidos de privacidade | `RF-BKO-USUARIO-001` a `-008` |
| [monitoramento-do-assistente](capacidades/monitoramento-do-assistente/README.md) | Uso, auditoria de ações e qualidade do assistente | `RF-BKO-ASSIST-001` a `-005` |
| [monitoramento-de-custos](capacidades/monitoramento-de-custos/README.md) (proposta) | Dashboard de custos de nuvem (AWS) e de LLM, por ambiente e por família | `RF-BKO-CUSTO-001` a `-003` (propostos) |

## Estados e termos do módulo

| Termo | Definição curta | Casa da definição |
|---|---|---|
| Operador | Pessoa da equipe com acesso ao backoffice (glossário) | `00-visao/glossario` |
| Item do catálogo base | Alimento pré-cadastrado; estados **Ativo** e **Inativo** | `RN-BKO-CATBASE-005` |
| Sugestão de produto | Alimento cadastrado por uma família quando o código de barras não foi encontrado, enviado à curadoria | `RN-BKO-CATBASE-007` |
| Conta/usuário bloqueado | Estados do usuário no suporte: **Ativo**, **Bloqueado** | `RN-BKO-USUARIO-004` |
| Registro de auditoria do assistente | Evento por ação do assistente (`RN-IA-LIMITES-010`), consumido aqui | `RN-BKO-ASSIST-001` |
| Trilha de auditoria do backoffice | Registro imutável das ações dos operadores | `RN-BKO-USUARIO-007` |

## Dependências

- Módulo `02-alimentacao`: o catálogo base é consumido por `catalogo-de-alimentos` (`RN-ALI-ALIMENTO-001`, `-003`, `-008`).
- Módulo `01-identidade-e-familia`: modelo de família, membro, estados, convites (`RN-IDF-MEMBRO-001`, `RN-IDF-CONVITE-*`); exclusão de conta (`IDF-P-13`).
- Módulo `04-assistente-ia`: auditoria `RN-IA-LIMITES-010`, `IA-P-11`, `IA-P-12`.
- RNF: `02-requisitos-nao-funcionais/01-sistema/seguranca` (acesso de operadores, MFA), `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade` (minimização, retenção, LGPD), `02-requisitos-nao-funcionais/01-sistema/observabilidade` (auditoria), `02-requisitos-nao-funcionais/02-por-componente/web-admin-app`, `02-requisitos-nao-funcionais/02-por-componente/api-agente/seguranca-do-agente`.
- Arquitetura: `03-arquitetura/02-por-componente/web-admin-app`, `03-arquitetura/01-sistema/05-seguranca-e-autenticacao`.
- Design: sem protótipo do backoffice ainda (lacuna).

## Dados sensíveis

O backoffice acessa **dados pessoais** (nome, e-mail da conta Google, identificadores) e **registros de auditoria** que referenciam ações sobre dados de saúde e de dependentes. Regras: acesso mínimo por papel, motivo registrado para consultas individuais, mascaramento de dados de saúde e de dependentes, trilha imutável e retenção: `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade` e `seguranca`.

## Perguntas em aberto

As linhas marcadas "Decidido em 2026-12-07" têm a resposta do responsável (revisão da iteração 07). As demais não estão decididas: as sugestões foram usadas nos requisitos marcados com **[sugestão BKO-P-NN]** e precisam de confirmação do responsável pelo produto.

| # | Pergunta | Sugestão registrada | Afeta |
|---|---|---|---|
| BKO-P-01 | Como operadores entram e quais papéis existem? Falta uma capacidade de gestão de operadores? | **Decisão adiada pelo responsável em 2026-12-07 (PQ-063; administradores e IdP do backoffice)**; sugestão mantida: pool de identidade próprio do backoffice, MFA obrigatório; os quatro papéis acima; capacidade `gestao-de-operadores` a especificar | `RN-BKO-USUARIO-001`, matriz acima |
| BKO-P-02 | De onde vêm os dados do catálogo base e há importação em lote (planilha)? (`ALI-P-12`) | Importação por arquivo CSV com prévia e validação; fonte registrada por item | `RF-BKO-CATBASE-005`, `RN-BKO-CATBASE-006` |
| BKO-P-03 | Uma correção no catálogo base afeta famílias que já usam o item? Precisa de aprovação de um segundo operador? | Itens copiados para o catálogo da família não mudam; receitas que usam o item base diretamente são recalculadas; cardápios guardam instantâneo. Sem dupla aprovação nesta fase, com histórico | `RF-BKO-CATBASE-003`, `RN-BKO-CATBASE-004` |
| BKO-P-04 | Sugestões de produtos das famílias chegam à curadoria? | Sim, em fila "Sugestões de produtos", sem identificar a família | `RF-BKO-CATBASE-006`, `RN-BKO-CATBASE-007` |
| BKO-P-05 | Quais ações de suporte são permitidas? | Bloquear e desbloquear usuário, revogar sessões, cancelar convite pendente. Sem impersonation e sem editar dados da família | `RF-BKO-USUARIO-004`, `-006`, `RN-BKO-USUARIO-006` |
| BKO-P-06 | O backoffice executa pedidos de privacidade (exportar e excluir dados, direitos do titular na LGPD)? | **Decidido em 2026-12-07 (PQ-030):** sim, só o administrador da plataforma, com confirmação reforçada e prazo registrado; o usuário também pode excluir a própria conta pelo app (`RF-IDF-AUTH-010`); fluxo definido em privacidade (`IDF-P-13`) | `RF-BKO-USUARIO-008`, `RN-BKO-USUARIO-008` |
| BKO-P-07 | O que o operador vê de uma conta e de uma família? | Metadados: identificador, nome, e-mail, datas, estados, papéis, contagens por tipo de membro, convites pendentes. Dependentes só como "Dependente" + identificador. Nada de saúde | `RF-BKO-USUARIO-002`, `-003`, `RN-BKO-USUARIO-002` |
| BKO-P-08 | O operador pode ler conversas do assistente para avaliar qualidade? | Não. Só registros de auditoria minimizados. Revisão de conteúdo de conversas só com consentimento do usuário, em fase futura | `RF-BKO-ASSIST-004`, `RN-BKO-ASSIST-003` |
| BKO-P-09 | Bloquear uma família é necessário e o que acontece com os membros? | Sim, para abuso; membros adultos perdem o acesso, dados preservados, papéis intactos; sempre com motivo | `RF-BKO-USUARIO-005`, `RN-BKO-USUARIO-005` |
| BKO-P-10 | Retenção da trilha de auditoria dos operadores e da auditoria do assistente | Definir em privacidade e observabilidade; sugestão de 12 meses | `RN-BKO-USUARIO-007`, `RN-BKO-ASSIST-008` |
| BKO-P-11 | Quais indicadores de qualidade do assistente? | Volume, taxas de sucesso, recusa e erro por ferramenta, confirmações (apresentadas, aceitas, recusadas, expiradas), latência e custo estimado | `RF-BKO-ASSIST-001`, `RN-BKO-ASSIST-004` |
| BKO-P-12 | O usuário é avisado quando é bloqueado, e como contesta? | O app mostra mensagem de conta bloqueada com contato do suporte; canal e prazo de contestação a definir | `RF-BKO-USUARIO-004` |
| BKO-P-13 | Onde fica o dashboard de custos (AWS e LLM): no backoffice (`web-admin-app`), que hoje exclui painéis de negócio e observabilidade técnica, ou num app de infraestrutura próprio? Quem vê (só o administrador da plataforma?) | Sugestão: no backoffice, como capacidade `monitoramento-de-custos`, restrita ao Administrador da plataforma; mover para app de infra se o escopo crescer | `RF-BKO-CUSTO-001` a `-003` |
