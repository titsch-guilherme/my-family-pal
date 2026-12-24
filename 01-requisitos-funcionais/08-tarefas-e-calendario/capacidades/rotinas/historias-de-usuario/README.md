---
id: HU-TAR-ROTINA
status: proposto
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/rotinas]
afeta: [app-android, app-ios, web-app, servico-tarefas-e-calendario]
atualizado: 2026-12-24
---

# historias-de-usuario

### RF-TAR-ROTINA-001 — Criar uma rotina

**Como** membro adulto, **quero** criar uma rotina com a parte do dia em que ela acontece, **para** a família ter hábitos à vista.

- Origem: pedido de 2026-12-24 (referência: formulário de rotina).
- Regras: `RN-TAR-ROTINA-001`, `RN-TAR-ROTINA-002`, `RN-TAR-ROTINA-003`, `RN-TAR-ROTINA-008`.
- Fluxo: `FL-TAR-ROTINA-01`.
- Componentes: app-android, app-ios, web-app, servico-tarefas-e-calendario.

**Critérios de aceite**

```gherkin
Cenário: Rotina diária
  Quando Guilherme cria a rotina "Café", para ele, todo dia, de manhã
  Então ela aparece na manhã do grupo dele em todos os dias a partir de hoje

Cenário: Dias da semana
  Quando Jessica cria a rotina "Estudar inglês", a cada 1 semana, às segundas e quartas-feiras, à noite
  Então ela aparece só nesses dias, na noite do grupo da Jessica

Cenário: Mais de uma parte do dia
  Quando Jessica cria "Colocar ração" para a manhã e a noite
  Então aparecem duas marcações no dia, uma em cada parte
  E marcar a da manhã não marca a da noite

Cenário: Campos obrigatórios
  Dado que o título está vazio ou nenhum membro foi escolhido
  Quando a pessoa tenta salvar
  Então a rotina não é criada e o campo que falta fica indicado

Cenário: Ícone sugerido
  Quando a pessoa digita um título e não escolhe um ícone
  Então a rotina é salva com o ícone padrão de rotina
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Rotina diária | tar | and, ios, web | — | and, ios, web |
| C02 Dias da semana | tar | and, ios, web | — | and, ios, web |
| C03 Mais de uma parte do dia | tar | and, ios, web | — | — |
| C04 Campos obrigatórios | tar | — | and, ios, web | and, ios, web |
| C05 Ícone sugerido | tar | and, ios, web | — | — |

### RF-TAR-ROTINA-002 — Rotina não feita passa em branco

**Como** membro da família, **quero** que a rotina que não fiz não vire cobrança, **para** começar cada dia do zero.

- Origem: pedido de 2026-12-24 (`DEC-1241`).
- Regras: `RN-TAR-ROTINA-004`, `RN-TAR-ROTINA-005`, `RN-TAR-ROTINA-006`.
- Fluxo: `FL-TAR-ROTINA-02`.
- Componentes: app-android, app-ios, web-app, servico-tarefas-e-calendario.

**Critérios de aceite**

```gherkin
Cenário: No dia seguinte ela volta limpa
  Dado que a rotina diária "Fio dental" não foi feita na terça-feira, 22 de dezembro
  Quando chega a quarta-feira, 23 de dezembro
  Então aparece um só "Fio dental" por fazer, o de quarta-feira
  E nada no quadro diz que o de terça-feira ficou para trás

Cenário: Vários dias sem marcar
  Dado que a rotina "Devocional" não foi feita por cinco dias
  Quando Jessica abre o quadro no sexto dia
  Então a rotina aparece uma vez, por fazer, sem contagem de dias perdidos

Cenário: Não entra nas pendências
  Dado que a rotina de ontem ficou em branco
  Quando a pessoa liga "Pendentes" no filtro
  Então a rotina não aparece entre as pendentes

Cenário: Sem aviso
  Dado que a parte do dia da rotina terminou e ela não foi feita
  Então nenhum aviso é enviado, nem no dia nem depois

Cenário: Parte do dia que já passou
  Dado que são 15h e a rotina "Café" da manhã não foi feita
  Quando Guilherme abre o quadro
  Então ela continua na manhã, por fazer, sem marca de atraso
  E ele ainda pode marcá-la até o fim do dia
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 No dia seguinte ela volta limpa | tar | and, ios, web | — | and, ios, web |
| C02 Vários dias sem marcar | tar | and, ios, web | — | — |
| C03 Não entra nas pendências | tar | and, ios, web | — | — |
| C04 Sem aviso | tar | — | — | — |
| C05 Parte do dia que já passou | tar | and, ios, web | — | — |

### RF-TAR-ROTINA-003 — A mesma rotina para vários membros

**Como** membro adulto, **quero** dar a mesma rotina a mais de uma pessoa, **para** não criar uma por uma.

- Origem: pedido de 2026-12-24 (referência: Atribuir).
- Regras: `RN-TAR-ROTINA-007`.
- Fluxo: `FL-TAR-ROTINA-01`.
- Componentes: app-android, app-ios, web-app, servico-tarefas-e-calendario.

**Critérios de aceite**

```gherkin
Cenário: Cada um marca a sua
  Dado que "Escovar os dentes" é de Guilherme, Jessica e Maya
  Quando Jessica marca a dela
  Então a de Guilherme e a de Maya continuam por fazer

Cenário: Tirar um membro
  Quando um adulto tira a Maya da rotina a partir de hoje
  Então ela deixa de aparecer no grupo da Maya
  E continua nos grupos de Guilherme e Jessica
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Cada um marca a sua | tar | and, ios, web | — | and, ios, web |
| C02 Tirar um membro | tar | and, ios, web | — | — |
