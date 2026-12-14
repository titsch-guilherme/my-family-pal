---
id: HU-BKO-ACAO
status: rascunho
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/acoes-de-familia]
afeta: [web-admin-app, servico-identidade-familia]
atualizado: 2026-12-13
---

# historias-de-usuario — acoes-de-familia

Família dos exemplos: a dos [dados de exemplo](../../../../_artefatos/dados-de-exemplo/README.md) (**Guilherme**, **Marina**, **Pedro** e **Ana** pendentes, **Lia** dependente). Operadores: **Bia** (suporte) e **Rafa** (administrador da plataforma). Toda ação segue o padrão de confirmação do `RF-BKO-ACAO-009`.

### RF-BKO-ACAO-001 — Bloquear e desbloquear usuário

**Como** operadora de suporte, **quero** bloquear uma conta que viola as regras de uso, **para** proteger a plataforma e as famílias.

- Origem: versão de 2026-12-07 (`RF-BKO-USUARIO-004`);. Regras: `RN-BKO-ACAO-001`, `-003`. Fluxo: `FL-BKO-ACAO-01`.

```gherkin
Cenário: Bloquear com um clique
  Quando "Bia" clica em "Bloquear" na ficha de "Marina", escolhe o motivo "Abuso" e confirma
  Então "Marina" passa a "Bloqueada" e as sessões dela são encerradas
  E a ficha mostra "Usuária bloqueada" com a data e o motivo

Cenário: O que a usuária vê
  Dado que "Marina" está bloqueada
  Quando ela abre o app
  Então vê que a conta está bloqueada e o contato support@my-family-pal.com, sem acesso aos dados

Cenário: Desbloquear
  Quando "Bia" clica em "Desbloquear" e confirma com um motivo
  Então "Marina" volta a "Ativa" e pode entrar de novo

Cenário: Dados preservados
  Então bloquear não apaga nem altera nenhum dado de "Marina" nem da família
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Bloquear com um clique | — | admin | admin | admin |
| C02 O que a usuária vê | — | admin | admin | admin |
| C03 Desbloquear | — | admin | — | admin |
| C04 Dados preservados | id-fam, mcp | admin | — | admin |

### RF-BKO-ACAO-002 — Bloquear e desbloquear família

**Como** operadora de suporte, **quero** bloquear uma família inteira em caso de abuso, **para** parar o problema de uma vez.

- Origem: versão de 2026-12-07 (`RF-BKO-USUARIO-005`). Regras: `RN-BKO-ACAO-001`, `-003`.

```gherkin
Cenário: Bloquear a família
  Quando "Bia" bloqueia a "Família de Guilherme" com o motivo "Abuso"
  Então todos os membros com conta perdem o acesso e as sessões deles são encerradas
  E os convites pendentes deixam de poder ser aceitos

Cenário: Desbloquear a família
  Quando "Bia" desbloqueia a família
  Então os membros voltam a entrar, exceto quem estiver bloqueado individualmente
  E os convites que ainda estiverem na validade voltam a valer
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Bloquear a família | — | admin | — | admin |
| C02 Desbloquear a família | id-fam, mcp | admin | — | admin |

### RF-BKO-ACAO-003 — Encerrar as sessões do usuário

**Como** operadora de suporte, **quero** encerrar as sessões de uma pessoa, **para** atender quem perdeu o celular ou suspeita de acesso indevido.

- Origem: versão de 2026-12-07 (`RF-BKO-USUARIO-006`). Regras: `RN-BKO-ACAO-001`.

```gherkin
Cenário: Encerrar sessões
  Quando "Bia" clica em "Encerrar sessões" na ficha de "Guilherme" e confirma
  Então todos os aparelhos de "Guilherme" pedem um novo login
  E a lista de sessões da ficha fica vazia

Cenário: Sem desfazer
  Então a confirmação avisa que a ação não pode ser desfeita, mas não pede a passkey (não perde dados)
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Encerrar sessões | — | admin | admin | admin |
| C02 Sem desfazer | id-fam, mcp | admin | — | admin |

### RF-BKO-ACAO-004 — Cancelar convite pendente

**Como** operadora de suporte, **quero** cancelar um convite enviado por engano, **para** que o link não sirva mais.

- Origem: versão de 2026-12-07 (`RF-BKO-USUARIO-006`); `RF-IDF-CONVITE-007`. Regras: `RN-BKO-ACAO-001`, `-002`.

```gherkin
Cenário: Cancelar
  Quando "Bia" clica em "Cancelar convite" no convite de "Pedro" e confirma
  Então o convite fica cancelado e "Pedro" sai da lista de pendentes
  E quem abrir o link vê "Convite indisponível" (RF-IDF-CONVITE-011)

Cenário: Convite já aceito
  Dado que "Ana" aceitou o convite enquanto a ficha estava aberta
  Quando "Bia" tenta cancelar
  Então vê "Este convite já foi aceito" e a ficha é atualizada
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Cancelar | — | admin, id-fam, mcp | admin | admin |
| C02 Convite já aceito | — | admin | admin | admin |

### RF-BKO-ACAO-005 — Promover adulto a administrador da família

**Como** operadora de suporte, **quero** promover um adulto a administrador, **para** destravar uma família cujo único administrador perdeu o acesso.

- Origem: pedido (2026-12-13); `RF-IDF-FAMILIA-004`. Regras: `RN-BKO-ACAO-001`, `-002`, `-004`.

```gherkin
Cenário: Promover
  Dado que o único administrador da "Família de Guilherme" está bloqueado
  Quando "Bia" clica em "Promover a administradora" em "Marina" e confirma
  Então "Marina" passa a administradora da família

Cenário: Dependente não pode ser promovido
  Então o botão "Promover" não aparece em "Lia"

Cenário: Desfazer
  Quando "Bia" clica em "Desfazer" em até 10 segundos
  Então "Marina" volta a ser membro
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Promover | id-fam, mcp | admin | — | admin |
| C02 Dependente não pode ser promovido | id-fam, mcp | admin | admin | admin |
| C03 Desfazer | — | admin | — | admin |

### RF-BKO-ACAO-006 — Remover membro da família

**Como** operadora de suporte, **quero** remover um membro a pedido do administrador da família, **para** resolver o que ele não consegue fazer pelo app.

- Origem: pedido (2026-12-13); `RF-IDF-FAMILIA-006`, `-007`. Regras: `RN-BKO-ACAO-001`, `-002`, `-004`.

```gherkin
Cenário: Remover adulto
  Quando "Bia" clica em "Remover da família" em "Marina", confirma e usa a passkey
  Então "Marina" sai da família com os mesmos efeitos de RF-IDF-FAMILIA-006 e a conta dela continua existindo

Cenário: Remover dependente
  Quando "Bia" remove o perfil de "Lia"
  Então a confirmação diz que os dados de "Lia" serão excluídos, como em RF-IDF-FAMILIA-007
  E a ação só é feita depois da passkey e de digitar "Lia"

Cenário: Último administrador
  Quando "Bia" tenta remover o único administrador ativo
  Então vê "Promova outro adulto antes de remover o último administrador"
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Remover adulto | — | admin | — | admin |
| C02 Remover dependente | id-fam, mcp | admin | — | admin |
| C03 Último administrador | id-fam, mcp | admin | admin | admin |

### RF-BKO-ACAO-007 — Exportar os dados de um usuário a pedido do titular

**Como** administrador da plataforma, **quero** gerar a exportação dos dados de um usuário, **para** atender um pedido de direito do titular dentro do prazo.

- Origem: (decidido em 2026-12-07, PQ-030). Regras: `RN-BKO-ACAO-005`.

```gherkin
Cenário: Gerar exportação
  Quando "Rafa" clica em "Exportar dados" na ficha de "Guilherme", informa o número do pedido e confirma
  Então o backoffice gera um arquivo com os dados de "Guilherme" em todos os módulos
  E mostra o link de download, válido por 7 dias, só para "Rafa"

Cenário: Prazo do pedido
  Então a ficha mostra a data do pedido e o prazo legal de resposta

Cenário: Suporte não exporta
  Dado que "Bia" é do Suporte
  Então o botão "Exportar dados" não aparece
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E | Observação |
|---|---|---|---|---|---|
| C01 Gerar exportação | id-fam | admin, id-fam, mcp | admin | — | arquivo exportado conferido no teste mockado |
| C02 Prazo do pedido | — | admin | admin | admin | — |
| C03 Suporte não exporta | — | admin | admin | admin | — |

### RF-BKO-ACAO-008 — Excluir a conta a pedido do titular

**Como** administrador da plataforma, **quero** excluir a conta de quem pediu e não consegue fazer isso pelo app, **para** cumprir o pedido de exclusão.

- Origem: (decidido em 2026-12-07, PQ-030); `RF-IDF-AUTH-010`. Regras: `RN-BKO-ACAO-002`, `-004`, `-005`.

```gherkin
Cenário: Excluir conta
  Quando "Rafa" clica em "Excluir conta" de "Marina", informa o número do pedido, digita o e-mail dela e usa a passkey
  Então a conta é excluída com os mesmos efeitos de RF-IDF-AUTH-010, inclusive os dados dela na família

Cenário: Único administrador com outros adultos
  Dado que "Guilherme" é o único administrador e a família tem outros adultos
  Quando "Rafa" tenta excluir a conta de "Guilherme"
  Então o backoffice pede antes para promover outro adulto

Cenário: Sem desfazer
  Então a confirmação diz "Esta ação não pode ser desfeita"
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Excluir conta | id-fam, mcp | admin | — | admin |
| C02 Único administrador com outros adultos | id-fam, mcp | admin | — | admin |
| C03 Sem desfazer | id-fam, mcp | admin | — | admin |

### RF-BKO-ACAO-009 — Confirmação de um clique, resultado e desfazer

**Como** operadora de suporte, **quero** que cada ação seja um botão com uma confirmação curta, **para** resolver o atendimento rápido sem errar.

- Origem: pedido (2026-12-13): "ações de 1 click";. Regras: `RN-BKO-ACAO-001`, `-002`.

```gherkin
Cenário: Confirmação no próprio botão
  Quando "Bia" clica em "Bloquear"
  Então uma confirmação abre junto do botão com o resumo do efeito, o motivo (lista com "Outro") e "Confirmar"
  E nenhuma outra página é aberta

Cenário: Motivo reaproveitado
  Dado que "Bia" informou o motivo ao abrir a ficha
  Então a confirmação já vem com esse motivo escolhido

Cenário: Resultado
  Quando "Bia" confirma
  Então vê "Usuária bloqueada" e a ficha é atualizada sem recarregar a página

Cenário: Desfazer
  Dado uma ação reversível concluída
  Então a mensagem oferece "Desfazer" por 10 segundos

Cenário: Clique duplo
  Quando "Bia" clica duas vezes em "Confirmar"
  Então a ação é executada uma vez só

Cenário: Falha
  Quando o serviço não responde
  Então vê "Não foi possível bloquear. Nada foi alterado." e pode tentar de novo
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Confirmação no próprio botão | — | admin | admin | admin |
| C02 Motivo reaproveitado | — | admin | — | admin |
| C03 Resultado | — | admin | admin | admin |
| C04 Desfazer | — | admin | — | admin |
| C05 Clique duplo | id-fam, mcp | admin | — | admin |
| C06 Falha | — | admin | admin | — |

