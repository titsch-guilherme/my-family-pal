---
id: HU-INI-ATALHO
status: proposto
deriva_de: [01-requisitos-funcionais/07-inicio/capacidades/atalhos]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-10
---

# historias-de-usuario

### RF-INI-ATALHO-001 — Atalhos no Início (decidido em 2026-12-10, INI-P-09)

**Como** membro, **quero** atalhos no Início para as áreas que uso e que não estão na barra, **para** chegar a elas com um toque.

- Origem: revisão r01 (decidido em 2026-12-10, APP-P-05); quantidade e tipos: (decidido em 2026-12-10, INI-P-09).
- Regras: `RN-INI-ATALHO-001`.
- Componentes: app-android, app-ios, web-app.

**Critérios de aceite**

```gherkin
Cenário: Atalho abre o destino
  Dado que o Guilherme tem o atalho Calendário no Início
  Quando ele toca no atalho
  Então o app abre o Calendário
  E a navegação marca o destino atual como em RF-APP-NAV-010

Cenário: Atalho para uma seção
  Dado que o Guilherme tem o atalho Receitas no Início
  Quando ele toca no atalho
  Então o app abre Alimentação na seção Receitas

Cenário: Sem atalhos
  Dado que o Guilherme não tem atalhos escolhidos nem padrão
  Então o Início não mostra a área de atalhos
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Atalho abre o destino | — | and, ios, web | — | and, ios, web |
| C02 Atalho para uma seção | — | and, ios, web | — | and, ios, web |
| C03 Sem atalhos | — | and, ios, web | and, ios, web | and, ios, web |

### RF-INI-ATALHO-002 — Escolher os atalhos junto com a navegação (decidido em 2026-12-10, APP-P-07)

**Como** membro, **quero** escolher os atalhos do Início na mesma tela em que ordeno a navegação, **para** organizar o acesso às áreas num lugar só.

- Origem: revisão r01 (decidido em 2026-12-10, APP-P-05); onde fica a tela: (decidido em 2026-12-10, APP-P-07).
- Regras: `RN-INI-ATALHO-002`; navegação: `RN-APP-NAV-013`.
- Fluxo: `FL-APP-NAV-04`.
- Componentes: app-android, app-ios, web-app.

**Critérios de aceite**

```gherkin
Cenário: Escolher atalhos
  Dado que o Guilherme está em "Personalizar navegação"
  Quando ele marca Receitas e Medidas como atalhos do Início e salva
  Então o Início mostra os atalhos Receitas e Medidas, nessa ordem

Cenário: Limite de atalhos (decidido em 2026-12-10, INI-P-09)
  Dado que o Guilherme já escolheu quatro atalhos
  Então as outras opções ficam indisponíveis até ele tirar um atalho

Cenário: Atalhos valem em todos os aparelhos do membro
  Dado que o Guilherme escolheu atalhos no celular
  Quando ele entra no web-app
  Então o Início mostra os mesmos atalhos
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Escolher atalhos | and, ios, web | and, ios, web | and, ios, web | and, ios, web |
| C02 Limite de atalhos (decidido em 2026-12-10, INI-P-09) | and, ios, web | and, ios, web | — | and, ios, web |
| C03 Atalhos valem em todos os aparelhos do membro | — | and, ios, web | and, ios, web | and, ios, web |

### RF-INI-ATALHO-003 — Atalhos padrão (decidido em 2026-12-10, INI-P-09)

**Como** membro que ainda não personalizou o Início, **quero** que os destinos que ficaram fora da barra apareçam como atalhos, **para** não depender só do "Mais".

- Origem: (decidido em 2026-12-10, INI-P-09).
- Regras: `RN-INI-ATALHO-003`.
- Componentes: app-android, app-ios, web-app.

**Critérios de aceite**

```gherkin
Cenário: Destinos em "Mais" viram atalhos
  Dado que o app tem sete destinos e o Guilherme nunca escolheu atalhos
  Então o Início mostra como atalhos os destinos que estão em "Mais", até quatro

Cenário: Cinco destinos ou menos
  Dado que o app tem cinco destinos e o Guilherme nunca escolheu atalhos
  Então o Início não mostra a área de atalhos

Cenário: Restaurar padrão
  Dado que o Guilherme escolheu atalhos
  Quando ele toca em "Restaurar padrão" em "Personalizar navegação" e confirma
  Então o Início volta aos atalhos padrão
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E | Observação |
|---|---|---|---|---|---|
| C01 Destinos em "Mais" viram atalhos | — | and, ios, web | and, ios, web | — | o dev tem cinco destinos, sem "Mais" não há atalho padrão para o E2E ver (DEC-312) |
| C02 Cinco destinos ou menos | — | and, ios, web | and, ios, web | and, ios, web | — |
| C03 Restaurar padrão | — | and, ios, web | — | and, ios, web | — |

