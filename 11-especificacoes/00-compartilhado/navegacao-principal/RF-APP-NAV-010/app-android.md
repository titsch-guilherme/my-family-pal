---
id: ESP-RF-APP-NAV-010-app-android
status: a fazer   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: bloqueada   # gerado
responsavel: 
rf: RF-APP-NAV-010
componente: app-android
deriva_de: [01-requisitos-funcionais/00-compartilhado/capacidades/navegacao-principal/historias-de-usuario, 10-revisoes-de-requisitos/00-compartilhado]
afeta: [app-android]
base: fc20b4764e85fc9d
atualizado: 2026-12-11
---

# RF-APP-NAV-010 · app-android — Ordem dos destinos configurável e item "Mais"

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-APP-NAV-010](../../../../01-requisitos-funcionais/00-compartilhado/capacidades/navegacao-principal/historias-de-usuario/README.md#rf-app-nav-010--ordem-dos-destinos-configurável-e-item-mais) · capacidade `navegacao-principal` · visão do RF: [README](README.md) · fila: [_por-componente/app-android.md](../../_por-componente/app-android.md)

> Como membro, quero escolher a ordem dos destinos e deixar os que uso menos em "Mais", para ter à mão as áreas que mais uso quando o app tiver mais módulos do que cabem na barra.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-10-r02 (2026-12-10) |
| Auditoria de prontidão do RF | ⛔ | Tela desenhada: Nenhuma tela em 05-design/telas/<etapa>/compartilhado/ cita o RF. Matriz: n/p |
| Telas em `3-aprovado` | ⚠️ | RF sem tela desenhada (confirme se a interface é do sistema) |
| Componentes do design system em `3-aprovado` | ✅ | 0 componentes |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: APP-P-05, APP-P-07, APP-P-08 |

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
| `RN-APP-NAV-001` | **Ordem padrão** dos destinos principais: Início, Alimentação, Saúde, Assistente, Família; módulos lançados depois entram no fim, na ordem de lançamento. O membro pode mudar a ordem (`RN-APP-NAV-013`). Nomes e ordem são os mesmos em todas as plataformas e em todas as formas da navegação. |
| `RN-APP-NAV-002` | A barra mostra **no máximo cinco itens**. Com até cinco destinos, mostra todos; com mais, mostra os **quatro primeiros** da ordem do membro e o item **"Mais"**, que lista os outros e "Personalizar navegação". O rail mostra os mesmos itens da barra; a gaveta (`large`, `xlarge`) lista todos, sem "Mais" (decidido em 2026-12-10, APP-P-08). Quando o destino atual está em "Mais", "Mais" aparece como atual. Destino nunca aparece desativado: um módulo que ainda não existe não entra na navegação. |
| `RN-APP-NAV-013` | **Personalizar navegação:** o membro reordena os destinos arrastando; o Início fica fixo na primeira posição; a ordem é do membro (não da família), vale em todos os aparelhos dele e pode voltar ao padrão com "Restaurar padrão". A opção fica em "Mais" (quando existe) e nas preferências do próprio perfil. A mesma tela escolhe os atalhos do Início (`RN-INI-ATALHO-001`). (decidido em 2026-12-10, APP-P-07) |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/00-compartilhado/capacidades/navegacao-principal/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-USAB-010](../../../../02-requisitos-nao-funcionais/01-sistema/usabilidade-e-acessibilidade/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0042](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0042-offline-first-para-leitura-online-first-para-acoes.md) (aprovado).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Nível | Teste esperado |
|---|---|---|---|
| C01 Reordenar os destinos (decidido em 2026-12-10, APP-P-07) | cobre | unidade + UI | `codigo/apps/app-android/feature/navegacao-principal/src/test/kotlin/com/myfamilypal/feature/navegacao-principal/RfAppNav010Test.kt` |
| C02 Início fica fixo na primeira posição (decidido em 2026-12-10, APP-P-07) | cobre | unidade + UI | `codigo/apps/app-android/feature/navegacao-principal/src/test/kotlin/com/myfamilypal/feature/navegacao-principal/RfAppNav010Test.kt` |
| C03 Mais de cinco destinos na barra | cobre | unidade + UI | `codigo/apps/app-android/feature/navegacao-principal/src/test/kotlin/com/myfamilypal/feature/navegacao-principal/RfAppNav010Test.kt` |
| C04 Cinco destinos ou menos | cobre | unidade + UI | `codigo/apps/app-android/feature/navegacao-principal/src/test/kotlin/com/myfamilypal/feature/navegacao-principal/RfAppNav010Test.kt` |
| C05 Destino atual dentro de "Mais" | cobre | unidade + UI | `codigo/apps/app-android/feature/navegacao-principal/src/test/kotlin/com/myfamilypal/feature/navegacao-principal/RfAppNav010Test.kt` |
| C06 Gaveta mostra todos (decidido em 2026-12-10, APP-P-08) | cobre | unidade + UI | `codigo/apps/app-android/feature/navegacao-principal/src/test/kotlin/com/myfamilypal/feature/navegacao-principal/RfAppNav010Test.kt` |
| C07 Restaurar a ordem padrão | cobre | unidade + UI | `codigo/apps/app-android/feature/navegacao-principal/src/test/kotlin/com/myfamilypal/feature/navegacao-principal/RfAppNav010Test.kt` |
| C08 A ordem é de cada membro | cobre | unidade + UI | `codigo/apps/app-android/feature/navegacao-principal/src/test/kotlin/com/myfamilypal/feature/navegacao-principal/RfAppNav010Test.kt` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-APP-NAV-010] <título do cenário>`, para `grep -r RF-APP-NAV-010 codigo/` achar todos.

- **Níveis:** unidade (casos de uso e ViewModel, JUnit) em `src/test`; UI com Compose Test em `src/androidTest` (instrumentado, local com evidência no PR). Onde roda: CI ci-app-android (unidade) · Local emulador (instrumentado) ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Verificar antes do PR:** `./gradlew assembleDevDebug testDevDebugUnitTest verifyArchitecture` (em `codigo/apps/app-android`) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** `06-qualidade/validacoes/00-compartilhado/navegacao-principal/RF-APP-NAV-010.md` (ainda não criado). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-APP-NAV-010 --componentes and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `and`), acrescenta a execução e, no fim, `revalidar` e `indice 00-compartilhado --matriz` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/app-android.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-APP-NAV-010` | `c19f3a2794f44f15` |
| Cenário | `A ordem é de cada membro` | `1093850e8902a914` |
| Cenário | `Cinco destinos ou menos` | `60856af1c360f8b5` |
| Cenário | `Destino atual dentro de "Mais"` | `2536f4ca1766b2df` |
| Cenário | `Gaveta mostra todos (decidido em 2026-12-10, APP-P-08)` | `b23054f95828a7da` |
| Cenário | `Início fica fixo na primeira posição (decidido em 2026-12-10, APP-P-07)` | `70fb6686223f6a03` |
| Cenário | `Mais de cinco destinos na barra` | `880e0a00a51142b6` |
| Cenário | `Reordenar os destinos (decidido em 2026-12-10, APP-P-07)` | `385106fae6b48cbf` |
| Cenário | `Restaurar a ordem padrão` | `05708024f5c2683a` |
| RN | `RN-APP-NAV-001` | `ed793803da8316fa` |
| RN | `RN-APP-NAV-002` | `73402bc0b4462379` |
| RN | `RN-APP-NAV-013` | `cb8054b35b19df22` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-11 | criada | gerada a partir do RF aprovado |
