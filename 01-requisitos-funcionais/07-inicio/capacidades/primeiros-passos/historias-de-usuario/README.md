---
id: HU-INI-PASSOS
status: proposto
deriva_de: [01-requisitos-funcionais/07-inicio/capacidades/primeiros-passos]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-22
---

# historias-de-usuario

### RF-INI-PASSOS-001 — Sugerir os primeiros passos (decidido em 2026-12-10, INI-P-01)

**Como** administrador que acabou de criar a família, **quero** ver o que fazer em seguida, **para** começar a usar o app sem procurar.

- Origem: `VIS-JOR-01` (etapa 5: "próximos passos sugeridos: adicionar membros, cadastrar receitas, falar com o assistente"); `RF-IDF-FAMILIA-001` ("o Início sugere 'Adicionar membros', que leva à tela Família"); lista e regras: (decidido em 2026-12-10, INI-P-01), com o passo de treino acrescentado pelo responsável na revisão r01.
- Regras: `RN-INI-PASSOS-001`, `RN-INI-PASSOS-002`.
- Fluxo: `FL-INI-PASSOS-01`.
- Componentes: app-android, app-ios, web-app.

**Critérios de aceite**

```gherkin
Cenário: Família recém-criada
  Dado que o Guilherme acabou de criar a família "Família Titschkoski"
  Quando o app mostra o Início
  Então ele vê os primeiros passos "Adicionar membros", "Cadastrar a primeira receita", "Cadastrar o primeiro treino" e "Falar com o assistente"

Cenário: Cada passo leva à tela certa
  Dado que o Início mostra os primeiros passos
  Quando o Guilherme toca em "Adicionar membros"
  Então o app abre a tela Família, com a ação de adicionar membro
  E a navegação marca Família como destino atual

Cenário: Membro que entra numa família já organizada
  Dado que a Jessica aceitou o convite de uma família que já tem membros e receitas
  E ela já tem um treino e já conversou com o assistente
  Quando o app mostra o Início
  Então ela não vê os primeiros passos
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Família recém-criada | — | and, ios, web | and, ios, web | and, ios, web |
| C02 Cada passo leva à tela certa | — | and, ios, web | and, ios, web | and, ios, web |
| C03 Membro que entra numa família já organizada | — | and, ios, web | and, ios, web | and, ios, web |

### RF-INI-PASSOS-002 — Passo feito some da lista (decidido em 2026-12-10, INI-P-01)

**Como** administrador, **quero** que o passo que já fiz saia da lista, **para** ver só o que falta.

- Regras: `RN-INI-PASSOS-002`.
- Componentes: app-android, app-ios, web-app.

**Critérios de aceite**

```gherkin
Cenário: Passo concluído
  Dado que o Início mostra os quatro primeiros passos
  Quando o Guilherme cadastra a primeira receita da família
  E volta ao Início
  Então "Cadastrar a primeira receita" não aparece mais

Cenário: Treino cadastrado
  Dado que o Início mostra "Cadastrar o primeiro treino"
  Quando o Guilherme cria o treino "Treino A" em Saúde
  E volta ao Início
  Então "Cadastrar o primeiro treino" não aparece mais

Cenário: Todos os passos concluídos
  Dado que a família tem outro membro e uma receita
  E o Guilherme tem um treino e uma conversa com o assistente
  Então o Início não mostra a área de primeiros passos
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Passo concluído | — | and, ios, web | and, ios, web | and, ios, web |
| C02 Treino cadastrado | — | and, ios, web | and, ios, web | and, ios, web |
| C03 Todos os passos concluídos | — | and, ios, web | and, ios, web | and, ios, web |

### RF-INI-PASSOS-003 — Dispensar os primeiros passos (decidido em 2026-12-10, INI-P-01)

**Como** administrador que já sabe o que fazer, **quero** esconder os primeiros passos, **para** ir direto ao resumo do dia.

- Regras: `RN-INI-PASSOS-003`.
- Componentes: app-android, app-ios, web-app.

**Critérios de aceite**

```gherkin
Cenário: Dispensar
  Dado que o Início mostra os primeiros passos
  Quando o Guilherme toca em "Dispensar"
  Então a área de primeiros passos some
  E não volta nas próximas aberturas, em nenhum aparelho em que ele entrar

Cenário: Dispensar vale só para quem dispensou
  Dado que o Guilherme dispensou os primeiros passos
  Quando a Jessica, outra administradora da mesma família, abre o Início
  Então ela ainda vê os passos que faltam
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Dispensar | — | and, ios, web | and, ios, web | and, ios, web |
| C02 Dispensar vale só para quem dispensou | — | and, ios, web | and, ios, web | and, ios, web |


### RF-INI-PASSOS-004 — Guia por módulo no Início

**Como** administrador de uma família nova, **quero** ver, para cada módulo, os passos que deixam a área pronta e quanto falta em cada um, **para** sair do Início vazio e começar a usar a família inteira do app.

- Origem: feedback INI-01 (`BL-INI-GUIA-01`) da primeira rodada de feedbacks; reaproveita o guia do cardápio (`RF-ALI-CARDAPIO-013`, componente `SetupGuide`, PR 394); pedido do responsável em 2026-12-20 ("guias igual o incorporado do PR 394"). Substitui a lista de `RF-INI-PASSOS-001` (decidido em 2026-12-20, INI-P-16).
- Regras: `RN-INI-PASSOS-004`, `RN-INI-PASSOS-005`; `RN-INI-PASSOS-003` (dispensar).
- Componentes: app-android, app-ios, web-app.

**Critérios de aceite**

```gherkin
Cenário: Um guia por módulo na família nova
  Dado que "Guilherme" acabou de criar a família
  Quando ele abre o Início
  Então ele vê o guia com as abas "Família", "Alimentação" e "Saúde"
  E a aba "Família" mostra "Adicionar membros" (0 de 1) e "Falar com o assistente"

Cenário: Guia de Alimentação
  Quando "Guilherme" abre a aba "Alimentação" do guia
  Então ele vê os passos "Meta de cada adulto", "Receitas por refeição", "Gerar o primeiro cardápio" e "Registrar a primeira refeição no diário", cada um com a sua contagem

Cenário: Guia de Saúde
  Quando "Guilherme" abre a aba "Saúde" do guia
  Então ele vê os passos "Cadastrar o primeiro treino", "Montar o plano de treino", "Criar um objetivo" e "Registrar o primeiro progresso"

Cenário: Cada passo leva à tela certa
  Quando "Guilherme" toca em "Criar" no passo "Criar um objetivo"
  Então o app abre a criação de objetivo em Saúde

Cenário: Módulo pronto sai do guia
  Dado que todos os passos de Alimentação foram feitos
  Então a aba "Alimentação" sai do guia e o widget do módulo mostra os dados
  E com todas as abas feitas, o guia some

Cenário: Mesmo guia do cardápio
  Dado que o guia do cardápio (RF-ALI-CARDAPIO-013) mostra café da manhã em 1 de 2, almoço e jantar em 2 de 3 e lanche em 1 de 2
  Então o passo "Receitas por refeição" do Início mostra "4 de 7 receitas"
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Um guia por módulo na família nova | and, ios, web | and, ios, web | and, ios, web | and, ios, web |
| C02 Guia de Alimentação | and, ios, web | — | and, ios, web | — |
| C03 Guia de Saúde | and, ios, web | — | and, ios, web | — |
| C04 Cada passo leva à tela certa | — | — | — | and, ios, web |
| C05 Módulo pronto sai do guia | and, ios, web | — | and, ios, web | — |
| C06 Mesmo guia do cardápio | and, ios, web | — | — | — |
