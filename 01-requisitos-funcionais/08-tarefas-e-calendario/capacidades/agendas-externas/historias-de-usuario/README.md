---
id: HU-TAR-AGENDA
status: proposto
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/agendas-externas]
afeta: [app-android, app-ios, web-app, servico-tarefas-e-calendario]
atualizado: 2026-12-24
---

# historias-de-usuario

### RF-TAR-AGENDA-001 — Conectar uma conta do Google (decidido em 2026-12-24, TAR-P-10)

**Como** membro adulto, **quero** trazer minhas agendas do Google, **para** não digitar tudo de novo no app.

- Origem: pedido de 2026-12-24 (referência: sincronizar agenda); (decidido em 2026-12-24, TAR-P-10).
- Regras: `RN-TAR-AGENDA-001`, `RN-TAR-AGENDA-002`, `RN-TAR-AGENDA-003`.
- Fluxo: `FL-TAR-AGENDA-01`.
- Componentes: app-android, app-ios, web-app, servico-tarefas-e-calendario.

**Critérios de aceite**

```gherkin
Cenário: Conectar
  Quando Guilherme escolhe "Google" e autoriza a leitura das agendas
  Então o app mostra a lista de agendas da conta, todas desligadas
  E nada aparece no calendário da família até ele escolher

Cenário: Conta diferente da do login
  Dado que Guilherme entra no app com uma conta Google
  Quando conecta outra conta Google
  Então as agendas da outra conta ficam disponíveis
  E o login dele não muda

Cenário: Autorização recusada
  Quando Guilherme cancela na tela do Google
  Então volta para "Agendas conectadas" sem nenhuma conta nova

Cenário: Só leitura
  Então a permissão pedida ao Google é apenas a de ler agendas e eventos
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Conectar | tar | and, ios, web | and, ios, web | — |
| C02 Conta diferente da do login | tar | and, ios, web | — | — |
| C03 Autorização recusada | tar | and, ios, web | — | — |
| C04 Só leitura | tar | — | — | — |

### RF-TAR-AGENDA-002 — Assinar uma agenda por link (decidido em 2026-12-24, TAR-P-10)

**Como** membro adulto, **quero** colar o link de uma agenda publicada, **para** acompanhar iCloud, Outlook, escola, time ou feriados.

- Origem: pedido de 2026-12-24 (referência: URL de agenda, iCloud, Outlook, feriados); (decidido em 2026-12-24, TAR-P-10).
- Regras: `RN-TAR-AGENDA-001`, `RN-TAR-AGENDA-004`, `RN-TAR-AGENDA-005`.
- Fluxo: `FL-TAR-AGENDA-02`.
- Componentes: app-android, app-ios, web-app, servico-tarefas-e-calendario.

**Critérios de aceite**

```gherkin
Cenário: Link válido
  Quando Jessica cola o link da agenda da escola e dá um nome
  Então os eventos dela aparecem no calendário da família

Cenário: Link que não é de agenda
  Quando Jessica cola o endereço de uma página qualquer
  Então o app diz que o link não é de uma agenda e não salva

Cenário: Endereço não permitido
  Quando o link aponta para um endereço interno ou sem HTTPS
  Então o serviço recusa sem abrir o endereço

Cenário: Ajuda para achar o link
  Quando a pessoa escolhe iCloud ou Outlook
  Então o app mostra como publicar a agenda e copiar o link em cada um

Cenário: Aviso sobre o link
  Quando a pessoa vai salvar o link
  Então o app avisa que quem tem esse link consegue ver a agenda
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Link válido | tar | and, ios, web | — | and, ios, web |
| C02 Link que não é de agenda | tar | and, ios, web | — | and, ios, web |
| C03 Endereço não permitido | tar | — | — | — |
| C04 Ajuda para achar o link | — | and, ios, web | — | and, ios, web |
| C05 Aviso sobre o link | tar | and, ios, web | — | — |

### RF-TAR-AGENDA-003 — Escolher agendas, donos e o que mostrar (decidido em 2026-12-24, TAR-P-11)

**Como** membro adulto, **quero** escolher quais agendas entram e o que a família vê de cada uma, **para** não expor o meu trabalho nem encher o calendário.

- Origem: pedido de 2026-12-24 (referência: agendas sincronizadas); (decidido em 2026-12-24, TAR-P-11).
- Regras: `RN-TAR-AGENDA-006`, `RN-TAR-AGENDA-007`, `RN-TAR-AGENDA-008`.
- Fluxo: `FL-TAR-AGENDA-01`.
- Componentes: app-android, app-ios, web-app, servico-tarefas-e-calendario.

**Critérios de aceite**

```gherkin
Cenário: Ligar uma agenda
  Dado que a conta tem as agendas "Família", "Trabalho" e "Feriados"
  Quando Guilherme liga só "Família"
  Então só os eventos dela aparecem

Cenário: Mostrar só "Ocupado"
  Quando Guilherme liga "Trabalho" com "Só ocupado"
  Então a família vê o horário como "Ocupado", com o nome dele
  E o título, o local e as notas não são guardados

Cenário: De quem é a agenda
  Quando Jessica diz que a agenda da escola é da Maya
  Então os eventos dela aparecem como da Maya

Cenário: Só quem conectou muda
  Dado que Guilherme conectou a conta
  Quando Jessica abre "Agendas conectadas"
  Então vê que a agenda existe e de quem é
  E não pode mudar o que ela mostra nem reconectar
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Ligar uma agenda | tar | and, ios, web | and, ios, web | — |
| C02 Mostrar só "Ocupado" | tar | and, ios, web | — | — |
| C03 De quem é a agenda | tar | and, ios, web | — | — |
| C04 Só quem conectou muda | tar | and, ios, web | — | — |

### RF-TAR-AGENDA-004 — Manter as agendas atualizadas

**Como** membro da família, **quero** que as mudanças feitas na agenda de fora cheguem sozinhas, **para** confiar no calendário da família.

- Origem: derivado de `RF-TAR-AGENDA-001` e `-002`.
- Regras: `RN-TAR-AGENDA-009`, `RN-TAR-AGENDA-010`.
- Fluxo: `FL-TAR-AGENDA-03`.
- Componentes: app-android, app-ios, web-app, servico-tarefas-e-calendario.

**Critérios de aceite**

```gherkin
Cenário: Mudança no Google
  Dado que a agenda "Família" está ligada
  Quando um evento muda de hora no Google
  Então a hora nova chega ao calendário da família sem ninguém pedir

Cenário: Evento apagado
  Quando um evento é apagado na agenda de fora
  Então ele some do calendário da família

Cenário: Atualizar agora
  Quando a pessoa puxa para atualizar o Calendário
  Então o app pede uma atualização das agendas e mostra a hora da última

Cenário: Agenda de fora indisponível
  Dado que o provedor não responde
  Então os eventos já trazidos continuam no calendário
  E o serviço tenta de novo mais tarde
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Mudança no Google | tar | — | — | — |
| C02 Evento apagado | tar | — | — | — |
| C03 Atualizar agora | tar | and, ios, web | — | — |
| C04 Agenda de fora indisponível | tar | — | — | — |

### RF-TAR-AGENDA-005 — Avisar e reconectar quando a conexão cai

**Como** quem conectou a agenda, **quero** saber quando ela parou de atualizar, **para** não confiar em dado velho.

- Origem: derivado de `RF-TAR-AGENDA-001`.
- Regras: `RN-TAR-AGENDA-011`.
- Fluxo: `FL-TAR-AGENDA-03`.
- Componentes: app-android, app-ios, web-app, servico-tarefas-e-calendario.

**Critérios de aceite**

```gherkin
Cenário: Acesso retirado no Google
  Dado que Guilherme retirou o acesso do app na conta Google
  Quando abre "Agendas conectadas"
  Então a conta mostra "Precisa reconectar", com a data da última atualização

Cenário: Reconectar
  Quando Guilherme reconecta a mesma conta
  Então as agendas voltam com as mesmas escolhas de antes

Cenário: Link que parou de funcionar
  Dado que o link da escola falha há mais de 24 horas
  Então a agenda mostra que não está atualizando e oferece trocar o link
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Acesso retirado no Google | tar | and, ios, web | and, ios, web | — |
| C02 Reconectar | tar | and, ios, web | — | — |
| C03 Link que parou de funcionar | tar | and, ios, web | — | — |

### RF-TAR-AGENDA-006 — Desconectar uma agenda ou conta

**Como** membro adulto, **quero** tirar uma agenda do app, **para** parar de compartilhar o que é meu.

- Origem: `RNF-PRIV-006`.
- Regras: `RN-TAR-AGENDA-012`.
- Fluxo: `FL-TAR-AGENDA-03`.
- Componentes: app-android, app-ios, web-app, servico-tarefas-e-calendario.

**Critérios de aceite**

```gherkin
Cenário: Desconectar a conta
  Quando Guilherme desconecta a conta do Google e confirma
  Então os eventos dela somem do calendário da família
  E o app perde o acesso à conta
  E nada é apagado no Google

Cenário: Sair da família
  Dado que Guilherme conectou uma conta
  Quando ele sai da família
  Então as agendas que ele conectou saem junto

Cenário: Tirar um link
  Quando Jessica tira a agenda da escola e confirma
  Então os eventos dela somem do calendário da família
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Desconectar a conta | tar | and, ios, web | and, ios, web | — |
| C02 Sair da família | tar | and, ios, web | — | — |
| C03 Tirar um link | tar | and, ios, web | — | and, ios, web |
