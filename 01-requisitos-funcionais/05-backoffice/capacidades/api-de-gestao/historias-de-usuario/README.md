---
id: HU-BKO-API
status: rascunho
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/api-de-gestao]
afeta: [servico-identidade-familia, servico-alimentacao, servico-saude]
atualizado: 2026-12-13
---

# historias-de-usuario — api-de-gestao

Família dos exemplos: a dos [dados de exemplo](../../../../_artefatos/dados-de-exemplo/README.md). **Bia** é operadora de suporte e usa um script de integração. Os nomes das operações são provisórios até o catálogo administrativo (ADR-0061). Dados de saúde e de dependentes: `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`.

### RF-BKO-API-001 — Acessar a API com o login do operador

**Como** operadora, **quero** que meu script use o meu login do backoffice, **para** integrar sem criar uma credencial que ninguém vigia.

- Origem: pedido (2026-12-13);. Regras: `RN-BKO-API-001`. Fluxo: `FL-BKO-ACESSO-03`.

```gherkin
Cenário: Token do operador
  Quando o script de "Bia" pede acesso pelo fluxo de autorização com PKCE
  Então "Bia" faz o login do backoffice no navegador e o script recebe um token de 60 minutos com os papéis dela

Cenário: Sem token
  Quando um programa chama a API sem token
  Então recebe 401 com o endereço da autorização

Cenário: Token das famílias
  Quando alguém chama a API de gestão com um token do pool das famílias
  Então recebe 401, e um token do backoffice também é recusado na API pública

Cenário: Sem conta de serviço
  Então a API não emite chave fixa nem token sem um operador por trás
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Token do operador | — | admin, mcp | — | — |
| C02 Sem token | — | ali, id-fam, sau | — | — |
| C03 Token das famílias | — | ali, id-fam, sau | — | — |
| C04 Sem conta de serviço | ali, id-fam, sau | — | — | — |

### RF-BKO-API-002 — Consultar usuários, famílias e dados dos membros pela API

**Como** operadora, **quero** ler pela API o mesmo que vejo nas fichas, **para** automatizar diagnósticos e relatórios de atendimento.

- Origem: pedido (2026-12-13);. Regras: `RN-BKO-API-002`, `RN-BKO-VISAO-002`, `-005`.

```gherkin
Cenário: Ficha da família
  Quando o script chama "AdminGetFamily" da "Família de Guilherme" com o motivo "caso 1234"
  Então recebe membros, papéis, situação e convites pendentes, como na ficha

Cenário: Motivo obrigatório
  Quando o script chama "AdminGetFamily" sem motivo
  Então recebe 400 com o código "reason_required"

Cenário: Dado sensível escondido
  Quando o script lê a meta de macros de "Marina" sem ter revelado
  Então o campo vem como "hidden" e a resposta indica como revelar

Cenário: Revelado
  Dado que "Bia" revelou os dados de "Marina" há 5 minutos
  Então o script recebe os valores da meta
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Ficha da família | — | id-fam, ali, sau | — | — |
| C02 Motivo obrigatório | id-fam | id-fam, ali, sau | — | — |
| C03 Dado sensível escondido | ali | ali | — | — |
| C04 Revelado | — | ali | — | — |

### RF-BKO-API-003 — Gerir o cardápio de uma família pela API

**Como** operadora, **quero** ler e corrigir o cardápio de uma família pela API, **para** resolver um problema de cardápio sem pedir que a família refaça tudo.

- Origem: pedido (2026-12-13): "gerir dados dos membros, como cardápio";. Regras: `RN-BKO-API-002`, `-003`, `-004`.

```gherkin
Cenário: Ler o cardápio
  Quando o script chama "AdminGetWeeklyMenu" da "Família de Guilherme" para a semana atual
  Então recebe o mesmo cardápio que a família vê, com o estado

Cenário: Trocar uma refeição
  Quando o script troca a receita do jantar de quarta pela receita "Sopa de legumes" da família, com o motivo "caso 1234"
  Então o cardápio muda com as mesmas regras do app (restrições, metas, aviso de troca incompatível)
  E a linha do tempo da família mostra "Cardápio alterado pela Equipe My Family Pal"

Cenário: Gerar de novo
  Quando o script pede "AdminGenerateWeeklyMenu" para a próxima semana
  Então um rascunho é gerado como se a família tivesse pedido, e a família continua decidindo se aprova

Cenário: Regra do domínio recusa
  Quando o script troca por uma receita que não é da família
  Então recebe 422 com o mesmo motivo que o app daria
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Ler o cardápio | — | ali | — | — |
| C02 Trocar uma refeição | ali | ali | — | — |
| C03 Gerar de novo | — | ali | — | — |
| C04 Regra do domínio recusa | ali | ali | — | — |

### RF-BKO-API-004 — Gerir as receitas de uma família pela API

**Como** operadora, **quero** criar, corrigir e excluir receitas de uma família pela API, **para** ajudar quem não consegue cadastrar sozinho.

- Origem: pedido (2026-12-13): "receitas";. Regras: `RN-BKO-API-002`, `-003`, `-004`.

```gherkin
Cenário: Corrigir ingrediente
  Quando o script altera a quantidade de um ingrediente da receita "Panqueca de aveia" da família
  Então a receita é recalculada como no app (RN-ALI-RECEITA-005) e cardápios já gerados não mudam

Cenário: Criar receita em nome da equipe
  Quando o script cria a receita "Arroz integral" para a família
  Então a receita aparece no catálogo da família com o autor "Equipe My Family Pal"

Cenário: Excluir
  Quando o script exclui uma receita com motivo
  Então valem as mesmas regras de exclusão do módulo 02 e o efeito fica na trilha
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Corrigir ingrediente | — | ali | — | — |
| C02 Criar receita em nome da equipe | — | ali | — | — |
| C03 Excluir | ali | ali | — | — |

### RF-BKO-API-005 — Gerir alimentos, metas e restrições pela API

**Como** operadora, **quero** corrigir alimentos da família, metas de macros e restrições de um membro pela API, **para** consertar dados cadastrados errado.

- Origem: pedido (2026-12-13): "etc.";. Regras: `RN-BKO-API-002`, `-003`, `-004`, `RN-BKO-VISAO-005`.

```gherkin
Cenário: Corrigir um alimento da família
  Quando o script corrige as calorias de um alimento próprio da família
  Então as receitas que o usam são recalculadas como no app

Cenário: Meta de macros pede revelação
  Dado que "Bia" não revelou os dados de "Marina"
  Quando o script tenta alterar a meta de macros de "Marina"
  Então recebe 403 com o código "sensitive_not_revealed"

Cenário: Dependente
  Quando o script altera as restrições de "Lia" depois de revelar com motivo
  Então a alteração vale como se um responsável a tivesse feito, com o autor "Equipe My Family Pal"
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Corrigir um alimento da família | ali | ali | — | — |
| C02 Meta de macros pede revelação | — | ali | — | — |
| C03 Dependente | — | ali | — | — |

### RF-BKO-API-006 — Executar as ações de família pela API

**Como** operadora, **quero** fazer pela API tudo o que os botões da ficha fazem, **para** automatizar atendimentos repetitivos.

- Origem: princípio P1 (uma operação, três canais). Regras: `RN-BKO-API-002`, `RN-BKO-ACAO-*`.

```gherkin
Cenário: Bloquear pela API
  Quando o script chama "AdminBlockUser" de "Marina" com motivo
  Então o efeito é o mesmo do botão "Bloquear" (RF-BKO-ACAO-001)

Cenário: Irreversível pela API
  Quando o script chama "AdminRemoveMember"
  Então a API responde 401 com "reauth_required" até "Bia" usar a passkey no navegador
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Bloquear pela API | — | id-fam, mcp | — | — |
| C02 Irreversível pela API | — | id-fam | — | — |

### RF-BKO-API-007 — Contrato publicado e versionado

**Como** desenvolvedor de uma integração, **quero** um contrato claro e estável, **para** escrever o cliente sem adivinhar.

- Origem: derivado (integração). Regras: `RN-BKO-API-005`.

```gherkin
Cenário: Documento do contrato
  Quando um operador autenticado abre admin.my-family-pal.com/api/docs
  Então vê todas as operações da API de gestão com parâmetros, respostas, erros e exemplos, geradas dos schemas

Cenário: Mudança incompatível
  Quando uma operação muda de forma incompatível
  Então ela ganha uma nova versão no caminho (v2) e a v1 continua funcionando por pelo menos 90 dias, marcada como obsoleta

Cenário: Sem documento público
  Quando alguém sem login abre /api/docs
  Então é levado ao login do backoffice
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E | Observação |
|---|---|---|---|---|---|
| C01 Documento do contrato | — | admin | admin | admin | — |
| C02 Mudança incompatível | ali, id-fam, sau, mcp | — | — | — | teste de contrato compara o schema publicado com o anterior |
| C03 Sem documento público | — | admin | — | admin | — |

### RF-BKO-API-008 — Erros, limites e repetição segura

**Como** desenvolvedor de uma integração, **quero** erros previsíveis e repetição segura, **para** que uma falha de rede não duplique uma alteração.

- Origem: derivado (integração). Regras: `RN-BKO-API-006`.

```gherkin
Cenário: Repetição com a mesma chave
  Quando o script repete um comando com o mesmo "Idempotency-Key" depois de um erro de rede
  Então recebe o resultado da primeira execução e nada é feito duas vezes

Cenário: Limite de chamadas
  Quando o script passa de 20 chamadas por segundo
  Então recebe 429 com "Retry-After"

Cenário: Formato de erro
  Então todo erro vem no formato de problema (tipo, título, código, detalhe e id de correlação)
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Repetição com a mesma chave | — | ali, id-fam, sau | — | — |
| C02 Limite de chamadas | — | ali, id-fam, sau | — | — |
| C03 Formato de erro | ali, id-fam, sau | ali, id-fam, sau | — | — |

### RF-BKO-API-009 — Gerir treinos e objetivos de um membro pela API

**Como** operadora, **quero** ler e corrigir o plano de treino e os objetivos de um membro pela API, **para** atender problemas do módulo de saúde.

- Origem: pedido (2026-12-13): "etc.";,. Regras: `RN-BKO-API-002`, `-003`, `-004`, `RN-BKO-VISAO-005`.

```gherkin
Cenário: Corrigir um treino do plano
  Dado que "Bia" revelou os dados de "Guilherme" com motivo
  Quando o script troca um exercício de um treino do plano dele
  Então o plano muda com as mesmas regras do app (RN-SAU-*) e o autor "Equipe My Family Pal"

Cenário: Sem revelação
  Quando o script lê os objetivos de "Guilherme" sem revelar
  Então os campos vêm como "hidden"

Cenário: Histórico de treinos não é editável
  Então a API não altera sessões de treino já registradas pelo membro, só as lê
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Corrigir um treino do plano | sau | sau | — | — |
| C02 Sem revelação | — | sau | — | — |
| C03 Histórico de treinos não é editável | sau | sau | — | — |

