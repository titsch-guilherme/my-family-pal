---
id: GOV-BACKLOG-REVISAO-2026-12-11
status: rascunho
deriva_de: [08-governanca/backlog/README.md, 08-governanca/backlog/perguntas-em-aberto.md, 09-memoria-multi-sessao/decisoes-adiadas.md, 09-memoria-multi-sessao/RESUMO.md, 03-arquitetura/01-sistema/02-decisoes-adr, 10-revisoes-de-requisitos, "PRs abertos 20, 21, 22, 24, 25, 26"]
afeta: [08-governanca/backlog, 09-memoria-multi-sessao/decisoes-adiadas.md]
atualizado: 2026-12-11
---

# Revisão do backlog — 2026-12-11

Fotografia de tudo o que está em aberto em 2026-12-11, a partir da `main` (`2089251`) e dos PRs abertos. Cada linha aponta para a casa do item; nada aqui é decisão. Método e fontes em [`README.md`](README.md).

## Resumo

| Grupo | Quantos | Onde |
|---|---|---|
| Precisa de você agora (bloqueia trabalho em andamento) | 6 | §1 |
| Decisões adiadas com gatilho | 10 (de 12 ADI; 2 já decididas) | §2 |
| ADRs `proposto` | 8 (7 na `main` + ADR-0045 no PR 20) | §3 |
| Módulos de requisitos sem aprovação | 3 adiados (02, 04, 05) + `00-compartilhado` em `rascunho` | §3 |
| Perguntas abertas | 5 Alta, 74 Média, 74 Baixa; 18 encaminhadas; 6 adiadas | §4 |
| Trabalho pendente sem decisão | 14 | §5 |
| Melhoria pedida | 1 (delta no relatório de revisão, BKL-001) | §6 |
| Inconsistências nos registros | 6 | §7 |

## 1. Precisa de você agora

Bloqueiam PRs ou threads que já estão em andamento.

| # | O quê | Bloqueia | Onde decidir | Registro |
|---|---|---|---|---|
| 1 | Reaprovar 5 protótipos do módulo 01 atualizados pela thread do web: Convite, Compartilhar, MembroPendente, PerfilAdulto e FamiliaAdaptativa | 17 RFs falham em "Telas aprovadas"; G0 do módulo 01 nos PRs 24, 25 e 26 | Rodada r04 do módulo 01 (aberta no Mac) | REV-008 |
| 2 | Reaprovar 6 telas da landing alteradas para seguir requisitos aprovados mais novos | G0 da landing; [PR 22](https://github.com/titsch-guilherme/myfamilypal/pull/22) | `/revisar-requisito 06` | REV-007 |
| 3 | Aceitar a medição das capturas nativas do iOS sem corte, como no Android (o corte antigo de 9% desalinhava o que fica ancorado embaixo) | Resultado do G0 no iOS; [PR 24](https://github.com/titsch-guilherme/myfamilypal/pull/24) | Card na thread do iOS | REV-009 |
| 4 | [PR 21](https://github.com/titsch-guilherme/myfamilypal/pull/21) (specs da landing) foi aberto a partir da branch da navegação e leva para a `main` 74 commits e 1.148 arquivos, não só as specs | Merge seguro das specs da landing | Fechar e reabrir a partir da branch certa, ou manter | — |
| 5 | ADR-0042 (offline first para leitura, online first para ações) e `RF-APP-DADOS-001` a `-005` em `proposto` | Implementação de RF-APP-DADOS, adiada para thread própria | Próxima rodada do `00-compartilhado` | REV-006 |
| 6 | [PR 20](https://github.com/titsch-guilherme/myfamilypal/pull/20) (ADR-0045): com a decisão adiada, o PR fica aberto como registro ou é fechado até o gatilho? | Nada (só higiene de PRs) | Comentário no PR | ADI-012 |

## 2. Decisões adiadas (sem ação até o gatilho)

Fonte: [`decisoes-adiadas.md`](../../../09-memoria-multi-sessao/decisoes-adiadas.md) §1.

| ID | Decisão | Gatilho |
|---|---|---|
| ADI-001 | ADR-0024: provedor e modelos de LLM (Bedrock proposto) | `IMPL:api-agente` |
| ADI-002 | PQ-046: laço de agente próprio × framework | `IMPL:api-agente` |
| ADI-004 | Revisão do módulo 04 (assistente de IA) | `IMPL:api-agente` |
| ADI-005 | Revisão do módulo 02 (alimentação) | `FASE-1` |
| ADI-007 | Revisão do módulo 05 (backoffice) | `IMPL:web-admin-app` |
| ADI-008 | PQ-063: administradores, IdP e papéis do backoffice | `IMPL:web-admin-app` |
| ADI-009 | PQ-050: validação jurídica (COPPA, leis estaduais, LGPD) e DPO; inclui PQ-203 (base legal da transferência para `us-east-1`) | `DADOS-REAIS` |
| ADI-010 | PQ-054: políticas de público infantil das lojas e SDKs de analytics | `LOJAS` |
| ADI-011 | PQ-215: conteúdo compartilhado na exclusão de conta | `IMPL:identidade` ou `FASE-1` |
| ADI-012 | **Nova (2026-12-11).** ADR-0045: conta do bucket S3 das evidências da auditoria (`mfp-dev` ou `mfp-shared`), retenção e custo. Enquanto isso, as evidências ficam centralizadas no clone principal do Mac, `/Users/jessicatitschkoski/projects/my-family-pal`, com uma worktree por thread | `EVIDENCIAS` (novo gatilho) |

Já decididas: ADI-003 (módulo 01, aprovado em 2026-12-08) e ADI-006 (módulo 03, aprovado em 2026-12-10).

Atenção ao gatilho `IMPL:identidade`: o módulo 01 já está sendo implementado nos três apps (PRs 24, 25, 26), então a ADI-011 (PQ-215) já pode ser cobrada quando `CMD-DeleteUserAccount` entrar no serviço.

## 3. Aprovações pendentes

### ADRs em `proposto`

| ADR | Tema | Situação |
|---|---|---|
| ADR-0024 | Provedor de LLM | Adiado (ADI-001) |
| ADR-0031 | Apps mobile multi-modulares | Aguarda revisão desde a iteração 06 (REV-001); o código já segue o ADR |
| ADR-0033 | Microsserviços Fastify hexagonal | Idem |
| ADR-0034 | Monorepo pnpm e Node 26 | Idem; ligado à PQ-148 (runtime `nodejs26.x` em `us-east-1`) |
| ADR-0035 | Ambiente local completo | Aguarda revisão (REV-002) |
| ADR-0036 | Workflows do GitHub, templates de PR, testes locais | Aguarda revisão (REV-002) |
| ADR-0042 | Offline first para leitura, online first para ações | Aguarda revisão (REV-006) |
| ADR-0045 | Armazenamento das evidências da auditoria | PR 20; adiado (ADI-012) |

### Requisitos e design

| Módulo | Situação |
|---|---|
| `00-compartilhado` | `rascunho`; navegação aprovada em r01 a r03; capacidade `dados-e-conexao` (`RF-APP-DADOS-001` a `-005`) em `proposto` |
| `01-identidade-e-familia` | Aprovado (r02); 5 protótipos a reaprovar (§1); rodada r04 aberta |
| `02-alimentacao` | Revisão adiada (ADI-005) |
| `03-saude-e-exercicios` | Aprovado (r03) |
| `04-assistente-ia` | Revisão adiada (ADI-004) |
| `05-backoffice` | Revisão adiada (ADI-007) |
| `06-landing-page` | Aprovado (r02); 6 telas a reaprovar (§1) |
| `07-inicio` | Aprovado (r03); `RF-INI-RESUMO-001` ainda `proposto` na tabela da capacidade |

Outras revisões pendentes antigas, sem prazo: 20 escolhas técnicas da iteração 06 (REV-003) e 72 documentos aprovados na iteração 05 e alterados na 06 (REV-004).

## 4. Perguntas em aberto

Fonte: [`perguntas-em-aberto.md`](../perguntas-em-aberto.md) (PQ-001 a PQ-269 na `main`; PQ-270 a PQ-273 vêm no PR 20).

| Estado | Quantas |
|---|---|
| Abertas, prioridade Alta | 5 |
| Abertas, Média | 74 |
| Abertas, Baixa | 74 |
| Encaminhadas (aprovar o ADR/RNF fecha) | 18 |
| Adiadas | 6 (PQ-046, PQ-050, PQ-054, PQ-063, PQ-203, PQ-215) |

As 5 de prioridade Alta ainda abertas:

| PQ | Pergunta | Por que importa agora |
|---|---|---|
| PQ-148 | O runtime `nodejs26.x` do Lambda existe em `us-east-1`? Se não, imagem de container | Primeiro deploy de qualquer serviço (RISCO-021) |
| PQ-182 | `.well-known` reais (`assetlinks.json`, AASA) | Sem eles o convite não abre o app; depende dos ids das lojas (PQ-178) |
| PQ-188 | Cognito real nos frontends web e DTO definitivo de `ListFamilyMembers` | O módulo 01 na web ainda usa o adaptador de desenvolvimento |
| PQ-191 | Entropia mínima do token de convite (16–128 caracteres × ≥ 128 bits) | Segurança do convite, fluxo principal da Fase 0 |
| PQ-221 | Quando e-mail e senha (PQ-059) precisa estar pronto: antes da primeira submissão à App Store? | Define a ordem do EP-14 |

## 5. Trabalho pendente (não depende de decisão)

Registrado nos épicos do [backlog](../README.md).

| Item | Épico | Origem |
|---|---|---|
| Sincronizar a ordem dos destinos entre aparelhos (hoje só no aparelho; falta endpoint de preferências) | EP-07 | PR 23; `RN-APP-NAV-013` |
| Implementar `RF-APP-DADOS-001` a `-005` em thread própria (depois do ADR-0042) | EP-07 | PR 23 |
| Ícones definitivos dos apps (K3): Android ainda com placeholder; iOS e web por criar | EP-07 | `05-design/marca`; `plataformas.md` |
| Fontes com tamanho óptico no Android e no iOS (a web já trocou) | EP-07 | PR 22 |
| Ficha do TabBar no design system: iOS segue o protótipo, não o TabView do sistema | EP-07 | PR 23 |
| iOS: lista-detalhe de "Adicionar membro" no tablet; testes citando `RF-IDF-AUTH-001`, `-006`, `RF-IDF-CONVITE-014` | EP-07 | PR 24 |
| Revalidar 13 registros de validação do módulo 01 nas três plataformas | EP-07 | PRs 25, 26 |
| Revalidar 40 registros de validação da landing; SHA ausente em `RF-LND-LEGAL-003` | EP-08 | PR 22 |
| 2 testes do iOS da landing que já falhavam | EP-08 | PR 22 |
| PRs 24, 25 e 26 em rascunho até o G0 passar | EP-07 | — |
| Ligar `validacao.py verificar` no `ci-docs` | EP-21 | `RESUMO.md` |
| Workflows `.github/workflows/*.yml`, scripts do ambiente local, `codigo/infra/envs/*` | EP-19 | `RESUMO.md` |
| Contratos CQRS de alimentação, saúde e da API do backoffice | EP-05 e Fases 1/2 | `RESUMO.md` |
| Implementação do armazenamento das evidências (depois de ADI-012) | EP-21 | PR 20 |

## 6. Melhoria pedida

**BKL-001 — Delta no relatório de revisão** (EP-21). Quando um requisito ou artefato volta à revisão como "atualizado", a página mostra o que mudou desde a última decisão: resumo estruturado por tipo de item, diff de linhas colapsável e contagem. Exige guardar, ao registrar uma decisão, o commit e uma cópia do texto normalizado da versão decidida, porque hoje o `estado.json` só guarda o hash. Detalhe e critério de pronto no [backlog](../README.md#bkl-001--delta-no-relatório-de-revisão).

## 7. Inconsistências encontradas nos registros

| # | Onde | O que está errado | Correção |
|---|---|---|---|
| 1 | `perguntas-em-aberto.md`, "As 10 mais urgentes" | Ainda lista PQ-199, respondida em 2026-12-07, e foi atualizada pela última vez na iteração 07 | Refazer a lista na próxima consolidação (proposta: as 5 Alta da §4 + PQ-003, PQ-055, PQ-179, PQ-180, PQ-204) |
| 2 | `decisoes-adiadas.md` §3 | Tabela gerada em 2026-12-07 ("190 perguntas"), antes das PQ-198 a PQ-269 | Regenerar a partir do registro |
| 3 | `decisoes-adiadas.md`, REV-001 | Cita ADR-0032 como pendente, mas ele já está `aprovado` | Retirar ADR-0032 da linha na próxima consolidação |
| 4 | `RESUMO.md` | Fala em "250 perguntas (PQ-001 a PQ-250)"; o registro vai até PQ-269 | Atualizar na próxima consolidação |
| 5 | `backlog/README.md`, EP-08 | Dizia `conteudo-legal` "em retrabalho", mas o módulo 06 foi aprovado por inteiro na r02 | Fica como histórico; a situação atual está na atualização de 2026-12-11 do EP-08 |
| 6 | Épicos EP-01 a EP-20 | Sem estado (aberto, em andamento, feito); EP-07 e EP-08 já estão em andamento | Proposta: coluna "Estado" por item na próxima revisão do backlog |

As correções 1 a 4 não foram feitas neste PR para não misturar a revisão com a consolidação da memória; ficam para a próxima consolidação do `RESUMO.md`.
