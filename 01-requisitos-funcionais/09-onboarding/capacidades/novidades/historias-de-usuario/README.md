---
id: HU-ONB-NOVIDADE
status: aprovado
deriva_de: [01-requisitos-funcionais/09-onboarding/capacidades/novidades]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-24
---

# historias-de-usuario

### RF-ONB-NOVIDADE-001 — Ver só o módulo que mudou

**Como** membro que atualizou o app, **quero** ver só a novidade que ainda não vi, **para** descobrir o que mudou sem repetir a apresentação.

- Origem: pedido de 2026-12-24 (`DEC-1372`).
- Regras: `RN-ONB-NOVIDADE-001`, `-002`, `-003`.
- Fluxo: `FL-ONB-NOVIDADE-01`.
- Componentes: app-android, app-ios, web-app.

**Critérios de aceite**

```gherkin
Cenário: Um módulo com novidade
  Dado que Jessica já viu a apresentação inteira
  E a versão nova traz a lista de compras em Alimentação
  Quando ela abre o app atualizado
  Então vê uma só página, "Novidade em Alimentação", sobre a lista de compras
  E não vê boas-vindas nem os outros módulos

Cenário: Dois módulos com novidade
  Dado que a versão nova traz novidade em Alimentação e em Saúde
  Quando Jessica abre o app atualizado
  Então vê duas páginas, uma de cada módulo, na ordem do artefato

Cenário: Atualização sem novidade
  Dado que a versão nova só corrige defeitos
  Quando Jessica abre o app atualizado
  Então vai direto para o Início

Cenário: Novidade já vista
  Dado que Jessica viu ou pulou a novidade de Alimentação
  Quando o app é atualizado de novo, sem outra novidade nesse módulo
  Então Alimentação não aparece

Cenário: Quem já usava o app antes da apresentação existir
  Dado que Guilherme usa o app há semanas e o aparelho não tem registro
  Quando ele atualiza para a primeira versão com a apresentação
  Então vê a apresentação inteira, uma vez
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Um módulo com novidade | and, ios, web | and, ios, web | and, ios, web | — |
| C02 Dois módulos com novidade | and, ios, web | — | and, ios, web | — |
| C03 Atualização sem novidade | and, ios, web | — | — | and, ios, web |
| C04 Novidade já vista | and, ios, web | — | — | — |
| C05 Quem já usava o app antes da apresentação existir | and, ios, web | — | — | — |

### RF-ONB-NOVIDADE-002 — Conhecer um módulo novo

**Como** membro, **quero** conhecer um módulo quando ele chega ao meu app, **para** saber que ele existe e para que serve.

- Origem: pedido de 2026-12-24 (`DEC-1372`); liberação posterior: (decidido em 2026-12-24, ONB-P-07).
- Regras: `RN-ONB-NOVIDADE-002`, `RN-ONB-MODULOS-003`.
- Fluxo: `FL-ONB-NOVIDADE-01`.
- Componentes: app-android, app-ios, web-app.

**Critérios de aceite**

```gherkin
Cenário: Módulo que chega com a atualização
  Dado que Jessica já viu a apresentação sem Tarefas e calendário
  Quando a versão nova traz esse módulo liberado
  Então ela vê só a página de Tarefas e calendário, marcada como "Novo"

Cenário: Módulo liberado sem atualizar o app
  Dado que o módulo já estava no app, mas não liberado
  Quando ele é liberado e Jessica abre o app
  Então ela vê a página dele, marcada como "Novo"

Cenário: Módulo novo já na segunda revisão
  Dado que Tarefas e calendário está na revisão 2 e Jessica nunca o viu
  Quando ela abre o app
  Então vê a apresentação do módulo, e não a página de novidade
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Módulo que chega com a atualização | and, ios, web | and, ios, web | and, ios, web | — |
| C02 Módulo liberado sem atualizar o app | and, ios, web | — | — | — |
| C03 Módulo novo já na segunda revisão | and, ios, web | — | — | — |

### RF-ONB-NOVIDADE-003 — Juntar as novidades de quem ficou versões sem atualizar

**Como** membro que demorou a atualizar, **quero** ver as novidades de cada módulo juntas, **para** não passar por muitas páginas.

- Origem: (decidido em 2026-12-24, ONB-P-06).
- Regras: `RN-ONB-NOVIDADE-004`.
- Fluxo: `FL-ONB-NOVIDADE-01`.
- Componentes: app-android, app-ios, web-app.

**Critérios de aceite**

```gherkin
Cenário: Duas novidades no mesmo módulo
  Dado que o aparelho viu Alimentação na revisão 1 e a atual é a 3
  Quando a pessoa abre o app atualizado
  Então vê uma página de Alimentação com as duas novidades, a mais recente primeiro

Cenário: Muitas novidades
  Dado que o aparelho perdeu cinco novidades de Saúde
  Quando a pessoa abre o app atualizado
  Então a página de Saúde mostra as três mais recentes
  E todas ficam gravadas como vistas
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Duas novidades no mesmo módulo | and, ios, web | — | and, ios, web | — |
| C02 Muitas novidades | and, ios, web | — | — | — |
