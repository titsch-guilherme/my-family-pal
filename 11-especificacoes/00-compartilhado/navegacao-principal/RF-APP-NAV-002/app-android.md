---
id: ESP-RF-APP-NAV-002-app-android
status: a fazer   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: bloqueada   # gerado
responsavel: 
rf: RF-APP-NAV-002
componente: app-android
deriva_de: [01-requisitos-funcionais/00-compartilhado/capacidades/navegacao-principal/historias-de-usuario, 10-revisoes-de-requisitos/00-compartilhado]
afeta: [app-android]
base: 0a47f7ebfeec7720
atualizado: 2026-12-11
---

# RF-APP-NAV-002 · app-android — Forma da navegação pela largura da janela

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-APP-NAV-002](../../../../01-requisitos-funcionais/00-compartilhado/capacidades/navegacao-principal/historias-de-usuario/README.md#rf-app-nav-002--forma-da-navegação-pela-largura-da-janela) · capacidade `navegacao-principal` · visão do RF: [README](README.md) · fila: [_por-componente/app-android.md](../../_por-componente/app-android.md)

> Como membro que usa o app no celular, no foldable, no tablet ou no computador, quero que a navegação se ajuste ao espaço disponível, para ter mais área de conteúdo em telas grandes sem perder o acesso aos destinos.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-10-r01 (2026-12-10) |
| Auditoria de prontidão do RF | ⛔ | Tela desenhada: Nenhuma tela em 05-design/telas/<etapa>/compartilhado/ cita o RF. Matriz: 9 FamiliaAdaptativa (`?size=`) |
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
| `RN-APP-NAV-003` | A forma da navegação é decidida pela **largura da janela**, não pelo tipo de aparelho: `compact` (< 600) → barra no rodapé; `medium` e `expanded` (600–1199) → rail; `large` e `xlarge` (≥ 1200) → gaveta permanente. Não há trava de orientação. |
| `RN-APP-NAV-004` | Trocar de destino, girar, dobrar ou redimensionar a janela **preserva** o destino atual e o estado de cada destino: pilha de telas, seção escolhida, posição de rolagem e rascunhos. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/00-compartilhado/capacidades/navegacao-principal/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-USAB-007](../../../../02-requisitos-nao-funcionais/01-sistema/usabilidade-e-acessibilidade/README.md), [RNF-COMPAT-004](../../../../02-requisitos-nao-funcionais/01-sistema/compatibilidade/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003).
- **ADRs:** [ADR-0028](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0028-layout-adaptativo-por-classes-de-janela.md) (aprovado).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Nível | Teste esperado |
|---|---|---|---|
| C01 Celular em retrato | cobre | unidade + UI | `codigo/apps/app-android/feature/navegacao-principal/src/test/kotlin/com/myfamilypal/feature/navegacao-principal/RfAppNav002Test.kt` |
| C02 Foldable aberto, tablet ou celular em paisagem | cobre | unidade + UI | `codigo/apps/app-android/feature/navegacao-principal/src/test/kotlin/com/myfamilypal/feature/navegacao-principal/RfAppNav002Test.kt` |
| C03 Tela larga | cobre | unidade + UI | `codigo/apps/app-android/feature/navegacao-principal/src/test/kotlin/com/myfamilypal/feature/navegacao-principal/RfAppNav002Test.kt` |
| C04 A largura decide, não o tipo de aparelho | cobre | unidade + UI | `codigo/apps/app-android/feature/navegacao-principal/src/test/kotlin/com/myfamilypal/feature/navegacao-principal/RfAppNav002Test.kt` |
| C05 Mudar a largura não perde o lugar | cobre | unidade + UI | `codigo/apps/app-android/feature/navegacao-principal/src/test/kotlin/com/myfamilypal/feature/navegacao-principal/RfAppNav002Test.kt` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-APP-NAV-002] <título do cenário>`, para `grep -r RF-APP-NAV-002 codigo/` achar todos.

- **Níveis:** unidade (casos de uso e ViewModel, JUnit) em `src/test`; UI com Compose Test em `src/androidTest` (instrumentado, local com evidência no PR). Onde roda: CI ci-app-android (unidade) · Local emulador (instrumentado) ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Verificar antes do PR:** `./gradlew assembleDevDebug testDevDebugUnitTest verifyArchitecture` (em `codigo/apps/app-android`) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** `06-qualidade/validacoes/00-compartilhado/navegacao-principal/RF-APP-NAV-002.md` (ainda não criado). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-APP-NAV-002 --componentes and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `and`), acrescenta a execução e, no fim, `revalidar` e `indice 00-compartilhado --matriz` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/app-android.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-APP-NAV-002` | `4d4c4fcee6bcbb73` |
| Cenário | `A largura decide, não o tipo de aparelho` | `d67f0fe737f088d5` |
| Cenário | `Celular em retrato` | `eec41adb102380b9` |
| Cenário | `Foldable aberto, tablet ou celular em paisagem` | `a26c62bea7900915` |
| Cenário | `Mudar a largura não perde o lugar` | `bd486a628384ef8f` |
| Cenário | `Tela larga` | `72cc1bd670aaf317` |
| RN | `RN-APP-NAV-003` | `883355513a0273c4` |
| RN | `RN-APP-NAV-004` | `23e5b44991a8f628` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-11 | criada | gerada a partir do RF aprovado |
