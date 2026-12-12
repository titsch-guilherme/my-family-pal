---
id: ESP-RF-APP-NAV-007-app-android
status: a fazer   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: bloqueada   # gerado
responsavel: 
rf: RF-APP-NAV-007
componente: app-android
deriva_de: [01-requisitos-funcionais/00-compartilhado/capacidades/navegacao-principal/historias-de-usuario, 10-revisoes-de-requisitos/00-compartilhado]
afeta: [app-android]
base: 40e7397986c7be00
atualizado: 2026-12-11
---

# RF-APP-NAV-007 · app-android — Seções dentro de um destino, com voltar entre seções

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-APP-NAV-007](../../../../01-requisitos-funcionais/00-compartilhado/capacidades/navegacao-principal/historias-de-usuario/README.md#rf-app-nav-007--seções-dentro-de-um-destino-com-voltar-entre-seções) · capacidade `navegacao-principal` · visão do RF: [README](README.md) · fila: [_por-componente/app-android.md](../../_por-componente/app-android.md)

> Como membro, quero alternar entre as partes de uma área (ex.: Treinos, Objetivos e Medidas em Saúde) no topo da tela e voltar pela seção anterior, para não precisar de mais destinos na navegação principal nem me perder ao voltar.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-10-r02 (2026-12-10) |
| Auditoria de prontidão do RF | ⛔ | Tela desenhada: Nenhuma tela em 05-design/telas/<etapa>/compartilhado/ cita o RF. Matriz: Saúde: TreinosPlano, Objetivos, Progresso (módulo 03) |
| Telas em `3-aprovado` | ⚠️ | RF sem tela desenhada (confirme se a interface é do sistema) |
| Componentes do design system em `3-aprovado` | ✅ | 0 componentes |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: APP-P-03 |

**Bloqueada:** resolva os itens ⛔ antes de começar.

## 2. Onde implementar

- **Módulo:** `:feature:navegacao-principal` em `codigo/apps/app-android/feature/navegacao-principal/` (a criar pela receita de 09-modulos-e-camadas §6).
- **Camadas:** `src/main/kotlin/com/myfamilypal/feature/navegacao-principal/{domain,application,adapters/outbound,adapters/inbound,di}`. `domain` com entidades e portas; `application` com um caso de uso por intenção; `adapters/outbound` com o cliente HTTP do contrato e um fake; `adapters/inbound` com estado de tela (UDF) e a tela; `di` com a composição.
- **Regras de arquitetura:** [09-modulos-e-camadas §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#33-regras-obrigatórias-e-verificáveis) (R1 a R7). Navegação para outro domínio só por `core:navigation`.
- **Arquitetura do componente:** [03-arquitetura/02-por-componente/app-android](../../../../03-arquitetura/02-por-componente/app-android/README.md) · ficha [04-componentes/app-android](../../../../04-componentes/app-android/README.md).

## 3. Contratos

Sem contrato próprio. Matriz: —.

## 4. Interface: telas, design system e fluxos

Nenhuma tela desenhada liga este RF (interface do sistema ou comportamento sem tela).

**Sempre:** textos em recurso traduzível en-US e pt-BR ([internacionalização](../../../../05-design/design-system/internacionalizacao.md)), quatro tamanhos de tela com ActionDock na ação primária ([adaptatividade](../../../../05-design/design-system/adaptatividade.md)), temas claro e escuro, tokens de [plataformas.md](../../../../05-design/design-system/plataformas.md).

## 5. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-APP-NAV-008` | Um destino com partes distintas mostra um **seletor de seção** no topo da tela raiz, em vez de ganhar destinos novos. Abre na primeira seção na primeira visita e, depois, na última seção usada; o membro escolhido (quando o destino filtra por membro) acompanha a troca de seção. Em `large`/`xlarge`, a gaveta pode listar as seções do destino atual. Seções vigentes: **Saúde** → Treinos · Objetivos · Medidas (módulo 03). **Alimentação** → Cardápio · Receitas · Alimentos (decidido em 2026-12-10, APP-P-03). **Voltar entre seções:** cada troca de seção entra na pilha do destino; o voltar do Android e do navegador volta à seção anterior; só na primeira seção aberta vale o voltar da navegação principal (`RN-APP-NAV-011`). |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/00-compartilhado/capacidades/navegacao-principal/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-USAB-010](../../../../02-requisitos-nao-funcionais/01-sistema/usabilidade-e-acessibilidade/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0028](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0028-layout-adaptativo-por-classes-de-janela.md) (aprovado).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Nível | Teste esperado |
|---|---|---|---|
| C01 Seções de Saúde | cobre | unidade + UI | `codigo/apps/app-android/feature/navegacao-principal/src/test/kotlin/com/myfamilypal/feature/navegacao-principal/RfAppNav007Test.kt` |
| C02 O membro escolhido acompanha a troca de seção | cobre | unidade + UI | `codigo/apps/app-android/feature/navegacao-principal/src/test/kotlin/com/myfamilypal/feature/navegacao-principal/RfAppNav007Test.kt` |
| C03 Seção lembrada ao voltar ao destino | cobre | unidade + UI | `codigo/apps/app-android/feature/navegacao-principal/src/test/kotlin/com/myfamilypal/feature/navegacao-principal/RfAppNav007Test.kt` |
| C04 Seções na gaveta | cobre | unidade + UI | `codigo/apps/app-android/feature/navegacao-principal/src/test/kotlin/com/myfamilypal/feature/navegacao-principal/RfAppNav007Test.kt` |
| C05 Seções de Alimentação (decidido em 2026-12-10, APP-P-03) | cobre | unidade + UI | `codigo/apps/app-android/feature/navegacao-principal/src/test/kotlin/com/myfamilypal/feature/navegacao-principal/RfAppNav007Test.kt` |
| C06 Voltar do Android leva à seção anterior | cobre | unidade + UI | `codigo/apps/app-android/feature/navegacao-principal/src/test/kotlin/com/myfamilypal/feature/navegacao-principal/RfAppNav007Test.kt` |
| C07 Voltar do navegador leva à seção anterior | cobre | unidade + UI | `codigo/apps/app-android/feature/navegacao-principal/src/test/kotlin/com/myfamilypal/feature/navegacao-principal/RfAppNav007Test.kt` |
| C08 Na primeira seção aberta, vale o voltar da navegação principal | cobre | unidade + UI | `codigo/apps/app-android/feature/navegacao-principal/src/test/kotlin/com/myfamilypal/feature/navegacao-principal/RfAppNav007Test.kt` |
| C09 Trocar de seção pelo seletor também empilha | cobre | unidade + UI | `codigo/apps/app-android/feature/navegacao-principal/src/test/kotlin/com/myfamilypal/feature/navegacao-principal/RfAppNav007Test.kt` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-APP-NAV-007] <título do cenário>`, para `grep -r RF-APP-NAV-007 codigo/` achar todos.

- **Níveis:** unidade (casos de uso e ViewModel, JUnit) em `src/test`; UI com Compose Test em `src/androidTest` (instrumentado, local com evidência no PR). Onde roda: CI ci-app-android (unidade) · Local emulador (instrumentado) ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Verificar antes do PR:** `./gradlew assembleDevDebug testDevDebugUnitTest verifyArchitecture` (em `codigo/apps/app-android`) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** `06-qualidade/validacoes/00-compartilhado/navegacao-principal/RF-APP-NAV-007.md` (ainda não criado). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-APP-NAV-007 --componentes and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `and`), acrescenta a execução e, no fim, `revalidar` e `indice 00-compartilhado --matriz` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/app-android.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-APP-NAV-007` | `e835391d4258b40f` |
| Cenário | `Na primeira seção aberta, vale o voltar da navegação principal` | `9bc6c8b08bb993b5` |
| Cenário | `O membro escolhido acompanha a troca de seção` | `a8ba002a418112b9` |
| Cenário | `Seção lembrada ao voltar ao destino` | `8b1be822f137e55e` |
| Cenário | `Seções de Alimentação (decidido em 2026-12-10, APP-P-03)` | `f92caf2a7d30387f` |
| Cenário | `Seções de Saúde` | `33a6145ce2f01dc3` |
| Cenário | `Seções na gaveta` | `0bddceef923c40e8` |
| Cenário | `Trocar de seção pelo seletor também empilha` | `849ca74a066e51af` |
| Cenário | `Voltar do Android leva à seção anterior` | `3154bc15cdb50537` |
| Cenário | `Voltar do navegador leva à seção anterior` | `5ed18dab879d5235` |
| RN | `RN-APP-NAV-008` | `8a300cd56f90f6bb` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-11 | criada | gerada a partir do RF aprovado |
