---
id: ESP-RF-APP-NAV-004-app-android
status: a fazer   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: bloqueada   # gerado
responsavel: 
rf: RF-APP-NAV-004
componente: app-android
deriva_de: [01-requisitos-funcionais/00-compartilhado/capacidades/navegacao-principal/historias-de-usuario, 10-revisoes-de-requisitos/00-compartilhado]
afeta: [app-android]
base: 0a47dc38778e4a48
atualizado: 2026-12-11
---

# RF-APP-NAV-004 · app-android — Destino atual visível e anunciado

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-APP-NAV-004](../../../../01-requisitos-funcionais/00-compartilhado/capacidades/navegacao-principal/historias-de-usuario/README.md#rf-app-nav-004--destino-atual-visível-e-anunciado) · capacidade `navegacao-principal` · visão do RF: [README](README.md) · fila: [_por-componente/app-android.md](../../_por-componente/app-android.md)

> Como membro, inclusive quem usa leitor de tela, teclado ou fonte grande, quero saber em que destino estou e conseguir usar a navegação, para me orientar no app.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-10-r01 (2026-12-10) |
| Auditoria de prontidão do RF | ⛔ | Tela desenhada: Nenhuma tela em 05-design/telas/<etapa>/compartilhado/ cita o RF. Matriz: TabBar, NavigationRail (estados) |
| Telas em `3-aprovado` | ⚠️ | RF sem tela desenhada (confirme se a interface é do sistema) |
| Componentes do design system em `3-aprovado` | ✅ | 0 componentes |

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
| `RN-APP-NAV-012` | Acessibilidade da navegação: é anunciada como "Navegação principal"; o destino atual é anunciado como selecionado; todo destino tem rótulo escrito (não só ícone); o destaque do destino atual não depende só da cor; cada item tem alvo de toque de pelo menos 48 × 48; rótulos não ficam menores que 12 pt; na web, a navegação é alcançável e usável só com o teclado, com foco visível. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/00-compartilhado/capacidades/navegacao-principal/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-USAB-001](../../../../02-requisitos-nao-funcionais/01-sistema/usabilidade-e-acessibilidade/README.md), [RNF-USAB-004](../../../../02-requisitos-nao-funcionais/01-sistema/usabilidade-e-acessibilidade/README.md), [RNF-USAB-005](../../../../02-requisitos-nao-funcionais/01-sistema/usabilidade-e-acessibilidade/README.md), [RNF-USAB-006](../../../../02-requisitos-nao-funcionais/01-sistema/usabilidade-e-acessibilidade/README.md), [RNF-USAB-009](../../../../02-requisitos-nao-funcionais/01-sistema/usabilidade-e-acessibilidade/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0028](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0028-layout-adaptativo-por-classes-de-janela.md) (aprovado).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Nível | Teste esperado |
|---|---|---|---|
| C01 Destino atual destacado | provável N/A | unidade + UI | `codigo/apps/app-android/feature/navegacao-principal/src/test/kotlin/com/myfamilypal/feature/navegacao-principal/RfAppNav004Test.kt` |
| C02 Leitor de tela | cobre | unidade + UI | `codigo/apps/app-android/feature/navegacao-principal/src/test/kotlin/com/myfamilypal/feature/navegacao-principal/RfAppNav004Test.kt` |
| C03 Teclado no navegador | cobre | unidade + UI | `codigo/apps/app-android/feature/navegacao-principal/src/test/kotlin/com/myfamilypal/feature/navegacao-principal/RfAppNav004Test.kt` |
| C04 Fonte grande | cobre | unidade + UI | `codigo/apps/app-android/feature/navegacao-principal/src/test/kotlin/com/myfamilypal/feature/navegacao-principal/RfAppNav004Test.kt` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-APP-NAV-004] <título do cenário>`, para `grep -r RF-APP-NAV-004 codigo/` achar todos.

- **Níveis:** unidade (casos de uso e ViewModel, JUnit) em `src/test`; UI com Compose Test em `src/androidTest` (instrumentado, local com evidência no PR). Onde roda: CI ci-app-android (unidade) · Local emulador (instrumentado) ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Verificar antes do PR:** `./gradlew assembleDevDebug testDevDebugUnitTest verifyArchitecture` (em `codigo/apps/app-android`) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** `06-qualidade/validacoes/00-compartilhado/navegacao-principal/RF-APP-NAV-004.md` (ainda não criado). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-APP-NAV-004 --componentes and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `and`), acrescenta a execução e, no fim, `revalidar` e `indice 00-compartilhado --matriz` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/app-android.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-APP-NAV-004` | `76ff0a5b0ba2a395` |
| Cenário | `Destino atual destacado` | `e30a1da7204f1d9f` |
| Cenário | `Fonte grande` | `b71e28e150e96ca7` |
| Cenário | `Leitor de tela` | `b6026d789d82584e` |
| Cenário | `Teclado no navegador` | `ccddf52c44a3464b` |
| RN | `RN-APP-NAV-012` | `2abf0201d7836dfe` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-11 | criada | gerada a partir do RF aprovado |
