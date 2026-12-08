---
id: HU-BKO-USUARIO
status: rascunho
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/gestao-de-usuarios-e-familias]
afeta: [web-admin-app, servico-identidade-familia]
atualizado: 2026-12-07
---

# historias-de-usuario — gestao-de-usuarios-e-familias

Dados pessoais e de dependentes: `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`.

### RF-BKO-USUARIO-001 — Buscar usuários e famílias

**Como** operador de suporte, **quero** buscar uma conta ou família, **para** atender um pedido de ajuda.

- Origem: derivado; roadmap (fase 0: backoffice mínimo). Regras: `RN-BKO-USUARIO-001`, `-003`. Fluxo: `FL-BKO-USUARIO-01`.

```gherkin
Cenário: Busca por e-mail
  Quando o operador busca o e-mail exato de uma conta
  Então vê o usuário correspondente com a família e o estado

Cenário: Busca por nome da família
  Quando busca "Silva"
  Então vê uma lista limitada de famílias com esse nome, com identificador e número de membros

Cenário: Sem permissão
  Dado que o operador tem o papel Curador
  Então a busca de usuários não aparece

Cenário: Busca registrada
  Então cada busca fica registrada na trilha de auditoria (RF-BKO-USUARIO-007)
```

### RF-BKO-USUARIO-002 — Ver a ficha da família

**Como** operador de suporte, **quero** ver a situação de uma família, **para** entender o problema sem acessar dados de saúde.

- Origem: [sugestão BKO-P-07]. Regras: `RN-BKO-USUARIO-002`.

```gherkin
Cenário: Ficha
  Quando o operador abre a ficha de uma família
  Então vê identificador, nome da família, data de criação, estado (Ativa ou Bloqueada)
  E a lista de adultos (nome de exibição, e-mail, papel, estado: Ativo ou Pendente)
  E a contagem de dependentes, sem nomes
  E os convites pendentes (estado, data de criação e validade), sem o link

Cenário: Dados que nunca aparecem
  Então a ficha não mostra metas de macros, treinos, objetivos, progresso, receitas, cardápios nem conversas do assistente
```

### RF-BKO-USUARIO-003 — Ver a ficha do usuário

**Como** operador de suporte, **quero** ver o estado de uma conta, **para** diagnosticar problemas de acesso.

- Origem: [sugestão BKO-P-07]. Regras: `RN-BKO-USUARIO-002`.

```gherkin
Cenário: Ficha
  Quando o operador abre a ficha de um usuário
  Então vê identificador, nome, e-mail da conta Google, data de criação, último acesso, estado (Ativo ou Bloqueado) e a família com o papel

Cenário: Conta vinculada a dependente
  Dado um usuário que é dependente com conta vinculada
  Então a ficha o identifica só como "Conta vinculada a perfil de dependente" e mostra o estado, sem outros dados do dependente
```

### RF-BKO-USUARIO-004 — Bloquear e desbloquear usuário

**Como** operador de suporte, **quero** bloquear uma conta que viola as regras de uso, **para** proteger a plataforma e as famílias.

- Origem: stub inicial ("suporte, bloqueio, auditoria de contas"); [sugestão BKO-P-05]. Regras: `RN-BKO-USUARIO-004`. Fluxo: `FL-BKO-USUARIO-02`.

```gherkin
Cenário: Bloquear
  Quando o operador bloqueia um usuário e informa o motivo
  Então o estado muda para Bloqueado e as sessões ativas são revogadas
  E no próximo acesso o usuário vê que a conta está bloqueada e como contatar o suporte [sugestão BKO-P-12]
  E os dados e o papel do usuário na família permanecem

Cenário: Desbloquear
  Quando o operador desbloqueia
  Então o usuário volta a entrar com a conta Google

Cenário: Motivo obrigatório
  Quando o operador tenta bloquear sem motivo
  Então a ação não é executada

Cenário: Bloquear a si mesmo ou a outro operador
  Então a ação é recusada
```

### RF-BKO-USUARIO-005 — Bloquear e desbloquear família [sugestão BKO-P-09]

**Como** operador de suporte, **quero** bloquear uma família inteira em caso de abuso, **para** interromper o uso sem apagar nada.

- Origem: [sugestão BKO-P-09]. Regras: `RN-BKO-USUARIO-005`.

```gherkin
Cenário: Bloquear família
  Quando o operador bloqueia a família com um motivo
  Então os adultos da família perdem o acesso às funcionalidades e ao assistente
  E nenhum dado é apagado e os papéis permanecem

Cenário: Desbloquear
  Quando o operador desbloqueia a família
  Então o acesso é restabelecido
```

### RF-BKO-USUARIO-006 — Ações de suporte: revogar sessões e cancelar convite pendente [sugestão BKO-P-05]

**Como** operador de suporte, **quero** revogar sessões de uma conta e cancelar um convite pendente, **para** resolver problemas de acesso sem mexer nos dados da família.

- Origem: [sugestão BKO-P-05]. Regras: `RN-BKO-USUARIO-006`.

```gherkin
Cenário: Revogar sessões
  Quando o operador revoga as sessões de um usuário
  Então o usuário precisa entrar de novo em todos os dispositivos

Cenário: Cancelar convite
  Dado um convite pendente da família
  Quando o operador o cancela
  Então o convite fica inválido e a família pode gerar outro (RN-IDF-CONVITE-*)

Cenário: Fora do escopo
  Então o operador não cria convites, não altera papéis, não remove membros nem edita dados da família
```

### RF-BKO-USUARIO-007 — Trilha de auditoria das ações dos operadores

**Como** auditor ou administrador da plataforma, **quero** ver tudo o que cada operador fez, **para** garantir responsabilidade e conformidade.

- Origem: stub inicial ("auditoria de contas"); [sugestão BKO-P-10]. Regras: `RN-BKO-USUARIO-007`. Fluxo: `FL-BKO-USUARIO-03`.

```gherkin
Cenário: Registro de ação
  Quando um operador bloqueia um usuário
  Então a trilha registra operador, data e hora, ação, alvo, motivo e resultado

Cenário: Consulta da trilha
  Quando um auditor filtra por operador e período
  Então vê as ações em ordem de data

Cenário: Imutabilidade
  Então nenhuma tela permite alterar ou apagar registros da trilha
```

### RF-BKO-USUARIO-008 — Apoiar pedidos de privacidade (exportação e exclusão) (decidido em 2026-12-07, PQ-030)

**Como** administrador da plataforma, **quero** registrar e executar pedidos de exportação e exclusão de dados de um titular, **para** cumprir a LGPD dentro do prazo.

- Origem: `IDF-P-13`; (decidido em 2026-12-07, PQ-030). Regras: `RN-BKO-USUARIO-008`. Fluxo: `FL-BKO-USUARIO-04`.

```gherkin
Cenário: Exclusão
  Dado um pedido de exclusão de conta registrado
  Quando o administrador da plataforma o executa com confirmação reforçada
  Então os dados do titular são tratados conforme a política de privacidade
  E o pedido, o prazo e o resultado ficam na trilha de auditoria

Cenário: Sem permissão
  Dado que o operador tem o papel Suporte
  Então a execução do pedido não está disponível para ele
```
