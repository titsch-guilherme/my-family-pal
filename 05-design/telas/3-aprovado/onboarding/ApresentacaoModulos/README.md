---
id: TELA-ONB-APRESENTACAO
status: aprovado
modulo: onboarding
componentes: [ModuleScene, ProgressBar, Button, IconButton, Badge]
deriva_de: [01-requisitos-funcionais/09-onboarding, ADR-0080, ADR-0091]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-24
aprovado_em: 2026-12-24
---

# Apresentação dos módulos

Protótipo: [`ApresentacaoModulos.dc.html`](ApresentacaoModulos.dc.html) (abrir por um servidor local, ver [como abrir](../../../README.md#como-abrir)).

Uma página por módulo, por cima do Início. Em cima, a cena animada feita com os blocos da marca; embaixo, o módulo, um título, uma frase e a ação. Ao tocar em "Continuar", os mesmos blocos se rearrumam na cena seguinte, então o fluxo inteiro parece um desenho só que vai mudando. Depois de uma atualização, a mesma tela mostra só o módulo que mudou.

| | |
|---|---|
| Estados (`?state=`) | `boasVindas`, `familia`, `alimentacao`, `saude`, `tarefas`, `assistente`, `continuar`, `novidade`, `novidades`, `acumuladas`, `moduloNovo`, `movimentoReduzido`, `letraGrande` |
| Tamanhos de tela | `compact` (cena em cima, texto embaixo), `medium` (a mesma ordem, centralizada na largura de formulário), `expanded` e `large` (cena à esquerda, conteúdo e ações à direita) |
| Requisitos | RF-ONB-MODULOS-001 a -007; RF-ONB-NOVIDADE-001 a -003; RF-ONB-REGISTRO-001 a -003 |
| Componentes do design system | [ModuleScene](../../../../design-system/componentes/3-aprovado/ModuleScene/README.md), [ProgressBar](../../../../design-system/componentes/3-aprovado/ProgressBar/README.md), [Button](../../../../design-system/componentes/3-aprovado/Button/README.md), [IconButton](../../../../design-system/componentes/3-aprovado/IconButton/README.md), [Badge](../../../../design-system/componentes/3-aprovado/Badge/README.md) |
| Classes usadas | `mfp-module-scene` (`--still`), `mfp-progress`, `mfp-button--primary`, `mfp-button--text`, `mfp-icon-button`, `mfp-badge` |

## Estado por requisito

| Estado | O que mostra | Requisitos |
|---|---|---|
| `boasVindas` | Primeira página, sem "Voltar", com "Pular" e "1 de 6" | RF-ONB-MODULOS-001 (C01, C02), -002 (C03), -003 (C01) |
| `familia`, `alimentacao`, `saude`, `tarefas` | Uma cena por módulo, com "Voltar", "Pular" e "Continuar" | RF-ONB-MODULOS-001 (C04), -002 (C01, C02, C04), -004 (C01, C03, C04) |
| `assistente` | Última página: "Pular" some e a ação vira "Começar" | RF-ONB-MODULOS-002 (C04), -003 (C03); RF-ONB-REGISTRO-001 (C01) |
| `continuar` | Quem fechou depois de Alimentação volta em Saúde, "1 de 3", sem boas-vindas | RF-ONB-REGISTRO-003 (C01) |
| `novidade` | "Novidade em Alimentação", uma página só, sem progresso, com "Entendi" | RF-ONB-NOVIDADE-001 (C01) |
| `novidades` | Dois módulos mudaram: "1 de 2" e "Continuar" | RF-ONB-NOVIDADE-001 (C02) |
| `acumuladas` | Duas novidades do mesmo módulo na mesma página | RF-ONB-NOVIDADE-003 (C01) |
| `moduloNovo` | A página de apresentação do módulo, com a etiqueta "Novo" | RF-ONB-NOVIDADE-002 (C01, C02) |
| `movimentoReduzido` | A cena aparece pronta e o texto não desliza | RF-ONB-MODULOS-004 (C02) |
| `letraGrande` | A cena encolhe, o texto rola e as ações continuam no rodapé | RF-ONB-MODULOS-005 (C02) |

Sem estado próprio, porque a tela é a mesma ou não aparece: RF-ONB-MODULOS-006 (rever abre em `boasVindas`), RF-ONB-MODULOS-007 (a apresentação espera), RF-ONB-REGISTRO-002 (reinstalar abre em `boasVindas`).

As novidades do protótipo são exemplos. Nenhuma está publicada no artefato [apresentacoes](../../../../../01-requisitos-funcionais/_artefatos/apresentacoes/README.md).

## Leituras do requisito (para confirmar na revisão)

- **Tarefas e calendário no protótipo.** O protótipo mostra a página para que ela seja revisada agora. No app, ela só aparece quando o módulo for liberado (ONB-P-07), e até lá o progresso conta cinco páginas.
- **Barra contínua no progresso.** Usa o ProgressBar aprovado. O StepProgress tem um botão por segmento e é da sessão de treino.
- **Tela cheia nos três tamanhos.** Em tela larga a apresentação ocupa a janela inteira, sem virar um diálogo.

## Critério para aprovar

- O componente [ModuleScene](../../../../design-system/componentes/3-aprovado/ModuleScene/README.md) aprovado na mesma rodada.
- As cenas, os textos e o ritmo da animação aceitos, nos temas claro e escuro.
- As leituras acima aceitas ou corrigidas.
