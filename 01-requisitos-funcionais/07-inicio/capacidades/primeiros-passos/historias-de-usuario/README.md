---
id: HU-INI-PASSOS
status: proposto
deriva_de: [01-requisitos-funcionais/07-inicio/capacidades/primeiros-passos]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-10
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

