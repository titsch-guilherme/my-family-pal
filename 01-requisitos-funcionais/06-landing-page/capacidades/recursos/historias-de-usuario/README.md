---
id: HU-LND-RECURSOS
status: proposto
deriva_de: [01-requisitos-funcionais/06-landing-page/capacidades/recursos]
afeta: [landing-page]
atualizado: 2026-12-08
---

# historias-de-usuario — recursos

Tela de todas as histórias desta capacidade: `05-design/telas/3-aprovado/landing-page/LandingRecursos/`. Fluxo: `05-design/fluxos/3-aprovado/landing-page/01-visitante-ate-o-app/`.

### RF-LND-RECURSOS-001 — Página de recursos com seções por módulo

**Como** visitante, **quero** uma página com o detalhe de cada módulo, **para** entender o que o produto faz antes de instalar.

- Origem: pedido (iteração 2026-12-08); rota já existente em `codigo/apps/landing-page`. Regras: `RN-LND-RECURSOS-001`, `RN-LND-RECURSOS-002`, `RN-LND-INICIO-003`. Fluxo: `FL-LND-RECURSOS-01`.
- Tela: `05-design/telas/3-aprovado/landing-page/LandingRecursos/`.
- Componentes: landing-page.

**Critérios de aceite**

```gherkin
Cenário: Estrutura da página
  Dado que o visitante abre https://my-family-pal.com/features/
  Então ele vê o mesmo cabeçalho e o mesmo rodapé da página inicial
  E vê as seções "Alimentação", "Saúde e exercícios", "Assistente" e "Família e convites", nesta ordem
  E cada seção tem uma âncora estável (#nutrition, #health-and-fitness, #assistant, #family)

Cenário: Chegada por âncora
  Dado que o visitante tocou em "Saiba mais" no cartão "Alimentação" da página inicial
  Então a página de recursos abre já na seção "Alimentação"

Cenário: Funcionalidade não lançada
  Dado que uma funcionalidade descrita numa seção ainda não está disponível em produção
  Então ela aparece com o selo "Em breve" (RN-LND-INICIO-003)
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Estrutura da página | land | land | land | land |
| C02 Chegada por âncora | — | land | land | land |
| C03 Funcionalidade não lançada | — | land | land | land |

### RF-LND-RECURSOS-002 — Seção Família e convites

**Como** quem organiza a casa, **quero** saber como a família entra no produto, **para** ver que trazer todo mundo é simples.

- Origem: `01-identidade-e-familia` (login com Google, convites, perfil de dependente, papéis). Regras: `RN-LND-RECURSOS-003`, `RN-LND-INICIO-010`.
- Tela: `05-design/telas/3-aprovado/landing-page/LandingRecursos/` (seção `#family`).
- Componentes: landing-page.

**Critérios de aceite**

```gherkin
Cenário: Conteúdo da seção
  Dado que o visitante está na seção "Família e convites"
  Então ele lê como se entra, só com os jeitos de entrar ligados em produção (hoje, só a conta Google)
  E lê que os adultos são convidados por um link enviado pelo app de mensagens que a pessoa preferir
  E lê que crianças e adolescentes entram como perfil gerenciado pelo responsável, sem precisar de conta
  E lê que os adultos da família veem e organizam as informações uns dos outros e que os dependentes ficam com os responsáveis
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Conteúdo da seção | — | land | land | land |

### RF-LND-RECURSOS-003 — Seção Alimentação

**Como** quem planeja as refeições da casa, **quero** ver como o cardápio semanal funciona, **para** saber se ele atende pessoas com metas diferentes comendo a mesma comida.

- Origem: [`02-alimentacao`](../../../../02-alimentacao/README.md); diferencial "planejamento para a família, não para o indivíduo" (`00-visao/proposta-de-valor`, seção 5). Regras: `RN-LND-RECURSOS-003`, `RN-LND-RECURSOS-004`, `RN-LND-INICIO-003`.
- Tela: `05-design/telas/3-aprovado/landing-page/LandingRecursos/` (seção `#nutrition`).
- Componentes: landing-page.

**Critérios de aceite**

```gherkin
Cenário: Conteúdo da seção
  Dado que o visitante está na seção "Alimentação"
  Então ele lê que a família monta um cardápio semanal único com as receitas dela
  E lê que o cardápio busca atender as metas de macros de cada membro que tem meta
  E lê que há um catálogo de alimentos com busca por código de barras

Cenário: Sem prescrição
  Então a seção diz que o produto organiza e acompanha e não prescreve dieta nem substitui nutricionista ou médico

Cenário: Antes da fase 1
  Dado que o módulo de alimentação ainda não está em produção
  Então a seção inteira mostra o selo "Em breve"
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Conteúdo da seção | land | land | — | land |
| C02 Sem prescrição | — | land | — | — |
| C03 Antes da fase 1 | — | land | land | — |

### RF-LND-RECURSOS-004 — Seção Saúde e exercícios

**Como** adulto que treina, **quero** ver como registro treinos, objetivos e progresso, **para** saber se posso deixar de usar outro app.

- Origem: [`03-saude-e-exercicios`](../../../../03-saude-e-exercicios/README.md). Regras: `RN-LND-RECURSOS-003`, `RN-LND-RECURSOS-004`, `RN-LND-INICIO-003`.
- Tela: `05-design/telas/3-aprovado/landing-page/LandingRecursos/` (seção `#health-and-fitness`).
- Componentes: landing-page.

**Critérios de aceite**

```gherkin
Cenário: Conteúdo da seção
  Dado que o visitante está na seção "Saúde e exercícios"
  Então ele lê que cada membro cadastra treinos, objetivos com valor-alvo e registros de peso e medidas
  E lê que um adulto pode planejar o treino de outro adulto da família

Cenário: Sem prescrição
  Então a seção diz que o produto não diagnostica nem substitui profissional de saúde

Cenário: Antes da fase 2
  Dado que o módulo de saúde e exercícios ainda não está em produção
  Então a seção inteira mostra o selo "Em breve"
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Conteúdo da seção | land | land | — | land |
| C02 Sem prescrição | — | land | — | — |
| C03 Antes da fase 2 | — | land | land | — |

### RF-LND-RECURSOS-005 — Seção Assistente

**Como** visitante, **quero** ver exemplos concretos do que o assistente faz e dos limites dele, **para** entender o que significa um app AI Native.

- Origem: pedido; [`04-assistente-ia`](../../../../04-assistente-ia/README.md). Regras: `RN-LND-RECURSOS-005`, `RN-LND-INICIO-011`.
- Tela: `05-design/telas/3-aprovado/landing-page/LandingRecursos/` (seção `#assistant`).
- Componentes: landing-page.

**Critérios de aceite**

```gherkin
Cenário: Conteúdo da seção
  Dado que o visitante está na seção "Assistente"
  Então ele vê de três a seis exemplos de pedidos, cada um com o resultado esperado
  E lê que o assistente age com as permissões de quem conversa com ele
  E lê que ações sensíveis ou irreversíveis pedem confirmação por botão
  E lê que o assistente não envia mensagens por conta própria: o convite é compartilhado pelo próprio usuário

Cenário: Exemplos por fase
  Dado que só as ferramentas de família estão em produção
  Então os exemplos citam só ações de família e convites
  E exemplos de cardápio ou treino só aparecem depois que essas ferramentas entram em produção

Cenário: Idioma do assistente
  Então a seção só afirma que o assistente conversa em en-US e pt-BR depois que a PQ-219 for decidida
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Conteúdo da seção | land | land | land | land |
| C02 Exemplos por fase | land | land | — | — |
| C03 Idioma do assistente | land | land | — | — |

### RF-LND-RECURSOS-006 — Chamada para obter o app no fim da página

**Como** visitante convencido pelos recursos, **quero** obter o app sem voltar à página inicial, **para** começar logo.

- Origem: pedido. Regras: `RN-LND-RECURSOS-006`, `RN-LND-INICIO-004`, `RN-LND-INICIO-005`, `RN-LND-ESPERA-001`.
- Tela: `05-design/telas/3-aprovado/landing-page/LandingRecursos/` (fim da página).
- Componentes: landing-page.

**Critérios de aceite**

```gherkin
Cenário: Chamada no modo lançamento
  Dado que o visitante chega ao fim da página de recursos e a landing está no modo lançamento
  Então ele vê as mesmas opções de RF-LND-INICIO-003 para o aparelho dele

Cenário: Chamada no modo lista de espera
  Dado que a landing está no modo lista de espera
  Então o fim da página oferece a inscrição por e-mail (RF-LND-ESPERA-001)
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Chamada no modo lançamento | — | land, web | land, web | — |
| C02 Chamada no modo lista de espera | — | land, web | land, web | — |

