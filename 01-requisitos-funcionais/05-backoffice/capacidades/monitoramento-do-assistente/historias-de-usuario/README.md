---
id: HU-BKO-ASSIST
status: rascunho
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/monitoramento-do-assistente]
afeta: [web-admin-app, api-agente]
atualizado: 2026-12-07
---

# historias-de-usuario — monitoramento-do-assistente

Dados de saúde e de dependentes aparecem **minimizados** (`RN-BKO-ASSIST-003`): `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`.

### RF-BKO-ASSIST-001 — Painel de uso e qualidade do assistente

**Como** operador, **quero** ver indicadores agregados do assistente, **para** saber se ele está sendo usado e funcionando bem.

- Origem: stub inicial ("revisão de uso e qualidade do agente"); [sugestão BKO-P-11]. Regras: `RN-BKO-ASSIST-004`. Fluxo: `FL-BKO-ASSIST-01`.

```gherkin
Cenário: Indicadores
  Quando o operador abre o painel do assistente para os últimos 7 dias
  Então vê número de conversas e de ações executadas
  E taxas de sucesso, recusa e erro por ferramenta
  E confirmações apresentadas, aceitas, recusadas e expiradas
  E latência (mediana e percentis altos) e custo estimado

Cenário: Filtros
  Quando filtra por ferramenta, canal ou ambiente
  Então os números refletem o filtro

Cenário: Sem identificação
  Então o painel não mostra famílias, usuários nem conteúdo de conversas
```

### RF-BKO-ASSIST-002 — Consultar a auditoria de ações do assistente

**Como** auditor do assistente, **quero** consultar as ações do assistente registradas, **para** investigar um problema ou uma reclamação.

- Origem: `RN-IA-LIMITES-010`, `IA-P-11`. Regras: `RN-BKO-ASSIST-001` a `-003`, `-006`. Fluxo: `FL-BKO-ASSIST-02`.

```gherkin
Cenário: Consulta com motivo
  Quando o auditor busca ações de uma família no último mês e informa o motivo da consulta
  Então vê, por ação: data e hora, usuário do chat (identificador), família, ferramenta, membro-alvo (identificador), resumo minimizado dos parâmetros, nível e momento da confirmação, resultado, identificador da conversa e canal

Cenário: Dado de saúde minimizado
  Dado que a ação foi registrar um peso
  Então o registro mostra "progresso registrado" sem o valor

Cenário: Motivo obrigatório
  Quando o auditor tenta consultar por família ou usuário sem motivo
  Então a consulta não é executada

Cenário: Somente leitura
  Então nenhuma tela permite alterar ou apagar registros de auditoria
```

### RF-BKO-ASSIST-003 — Ver recusas e tentativas suspeitas

**Como** auditor do assistente, **quero** ver as ações recusadas e os sinais de manipulação, **para** detectar abuso e falhas de segurança.

- Origem: `RN-IA-LIMITES-004`, `RN-IA-LIMITES-011`, `RF-IA-LIMITES-009`. Regras: `RN-BKO-ASSIST-005`.

```gherkin
Cenário: Recusas por permissão
  Quando o auditor filtra por resultado "recusado"
  Então vê as ações recusadas pelo serviço de destino, com o motivo (sem permissão, membro-alvo inválido, etc.)

Cenário: Tentativa de injeção
  Dado que o sistema sinalizou um conteúdo de dado tentando dar instruções ao assistente
  Então o evento aparece em "Tentativas suspeitas" com data, ferramenta envolvida e identificador da conversa, sem o texto completo

Cenário: Tendência
  Quando o número de recusas de uma ferramenta sobe acima do normal
  Então o painel destaca a ferramenta [sugestão BKO-P-11]
```

### RF-BKO-ASSIST-004 — Revisão de qualidade por amostra [sugestão BKO-P-08]

**Como** auditor do assistente, **quero** revisar uma amostra de ações e classificá-las, **para** medir e melhorar a qualidade.

- Origem: [sugestão BKO-P-08]. Regras: `RN-BKO-ASSIST-007`. Fluxo: `FL-BKO-ASSIST-03`.

```gherkin
Cenário: Revisão
  Quando o auditor abre a fila de amostra
  Então vê uma ação por vez (registro minimizado) e marca "adequada", "inadequada" ou "suspeita" com uma nota

Cenário: Resultado
  Então as marcações alimentam o relatório de qualidade e os conjuntos de avaliação (06-qualidade)

Cenário: Sem conteúdo de conversa
  Então a revisão não mostra o texto das mensagens do usuário [sugestão BKO-P-08]
```

### RF-BKO-ASSIST-005 — Acesso restrito e registro das consultas

**Como** administrador da plataforma, **quero** que o acesso a essas informações seja restrito e registrado, **para** proteger os dados dos usuários.

- Origem: derivado; [sugestão BKO-P-10]. Regras: `RN-BKO-ASSIST-002`, `-006`, `-008`.

```gherkin
Cenário: Papéis
  Dado que o operador tem o papel Curador
  Então a área do assistente não aparece para ele

Cenário: Painel para Suporte
  Dado que o operador tem o papel Suporte
  Então ele vê o painel agregado, mas não a auditoria detalhada

Cenário: Consulta registrada
  Quando um auditor consulta a auditoria de uma família
  Então a consulta (quem, quando, filtros, motivo) fica na trilha dos operadores (RN-BKO-USUARIO-007)
```
