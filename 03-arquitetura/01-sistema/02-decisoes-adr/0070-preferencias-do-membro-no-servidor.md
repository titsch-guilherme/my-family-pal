---
id: ADR-0070
status: aprovado
deriva_de: [DEC-311, ADR-0042, ADR-0038, ADR-0033, RN-INI-RESUMO-010, RN-INI-PASSOS-003, RN-INI-ATALHO-002, RN-APP-NAV-013]
relaciona: [ADR-0018 (contratos em JSON Schema), ADR-0028 (navegação adaptativa)]
afeta: [servico-identidade-familia, codigo/contratos/family, app-android, app-ios, web-app]
atualizado: 2026-12-14
aprovado_em: 2026-12-14   # revisão holística (07-inicio)
---

# ADR-0070 — Preferências do membro no servidor

## Contexto

Quatro preferências do próprio membro precisam valer **em todos os aparelhos dele**:

| Preferência | Regra | Caso de teste que exige o servidor |
|---|---|---|
| Aviso do Início dispensado | `RN-INI-RESUMO-010` | `RF-INI-RESUMO-002` C05 |
| Primeiros passos dispensados | `RN-INI-PASSOS-003` | `RF-INI-PASSOS-003` C01 e C02 (E2E) |
| Atalhos do Início | `RN-INI-ATALHO-002` | `RF-INI-ATALHO-002` C03 (E2E) |
| Ordem da navegação | `RN-APP-NAV-013` | `RF-APP-NAV-010` |

O [ADR-0042](0042-offline-first-para-leitura-online-first-para-acoes.md) já classifica essas preferências como exceção ao "online first": valem na hora no aparelho e são enviadas quando a conexão volta, e vale a mais recente. Mas nenhum serviço guarda preferências hoje. A ordem da navegação fica só no aparelho (`order-store.ts` no web-app, `UserPreferences` no Android, `MFPStorage` no iOS), e por isso o "vale em todos os aparelhos" do `RN-APP-NAV-013` não é cumprido.

O responsável decidiu guardar as preferências no servidor, no `servico-identidade-familia` (`DEC-311`, 2026-12-14).

## Decisão

### 1. Onde e de quem

- As preferências ficam no `servico-identidade-familia`, ligadas à **conta** (`userId`), não à família. A ordem da navegação e os atalhos valem antes de a pessoa ter família e continuam valendo se ela trocar de família.
- Só o próprio usuário lê e grava (`self`). Nenhum outro membro, administrador ou responsável vê ou muda as preferências de outra pessoa (`RN-INI-PASSOS-003`: a dispensa "não afeta os outros membros").
- Não são dados sensíveis: não trazem saúde nem dado de dependente, só ids de destino, de seção e de item dispensado.
- São apagadas com a conta (`EVT-UserAccountDeleted`, `RNF-PRIV-006`).

### 2. Contratos

| Contrato | Autorização | Entrada | Saída |
|---|---|---|---|
| `CMD-UpdateMyPreferences` | `self` | Só os campos que mudaram, cada um com `updatedAt` do aparelho; idempotência pelo cabeçalho `Idempotency-Key` do `@mfp/service-kit` | `EVT-UserPreferencesUpdated` |
| `QRY-GetMyPreferences` | `self` | — | Todas as preferências e o `updatedAt` de cada uma |

Campos:

| Campo | Tipo | Regra |
|---|---|---|
| `navigationOrder` | lista de ids de destino, sem `home` | O Início é sempre o primeiro (`RN-APP-NAV-013`); `null` = ordem padrão |
| `homeShortcuts` | até 4 ids de destino ou de seção, na ordem | `null` = atalhos padrão (`RN-INI-ATALHO-003`); lista vazia = nenhum atalho |
| `firstStepsDismissed` | booleano | Permanente (`RN-INI-PASSOS-003`) |
| `dismissedNotices` | lista de chaves `<tipo>:<item>` | Acrescentar e retirar; o servidor guarda as 50 mais recentes |
| `restSound` | `classic` ou `low` | Som do fim do descanso (`RF-SAU-EXECUCAO-014`, `RN-SAU-EXECUCAO-013`); `null` = Clássico. Acrescentado em 2026-12-19, revisão r29 do módulo 03 |

A chave de um aviso dispensado identifica o **item**, não o tipo, para que um item novo volte a aparecer (`RN-INI-RESUMO-010`):

| Aviso | Chave |
|---|---|
| Convite que falhou | `failed-invite:<inviteId>` |
| Cardápio em Rascunho | `draft-menu:<menuId>` (gerar outro cardápio cria outro `menuId`, então o novo rascunho volta à pilha) |
| Semana sem cardápio | `no-menu:<weekStart>` |

`EVT-UserPreferencesUpdated` leva só `userId` e os nomes dos campos que mudaram. Ninguém fora do serviço o consome; ele existe para a projeção de leitura, como os outros eventos do serviço.

### 3. Conflito entre aparelhos

Vale a mais recente **por campo**, pelo `updatedAt` que o aparelho manda (ADR-0042). Uma escrita com `updatedAt` mais antigo que o guardado é ignorada sem erro, e a resposta devolve o valor vigente. Em `dismissedNotices`, acrescentar e retirar são operações por chave, então duas dispensas feitas em aparelhos diferentes nunca se anulam.

Um app só tira da ordem e dos atalhos os destinos que ele mostra. Os que só o web-app tem, hoje Tarefas e Calendário, voltam à lista que o Android ou o iPhone salvou, no lugar que tinham (`DEC-1268`, 2027-01-01, a revisar). O serviço reconhece o celular pelo `client_id` do token.

### 4. Nos apps

- **Android e iOS:** a preferência vale na hora (armazenamento de preferências do ADR-0038), entra na fila de envio com a chave de idempotência e é sincronizada quando há conexão. Ao abrir o app e ao voltar a conexão, o app lê `QRY-GetMyPreferences` e aplica, campo a campo, o que for mais novo.
- **web-app:** o cache fica em memória durante a sessão da aba (ADR-0038). Sem conexão, a dispensa vale na aba e é enviada quando a conexão volta, enquanto a aba estiver aberta.
- A ordem da navegação passa a usar o mesmo contrato. O armazenamento local de hoje vira cache dele.

### 5. Assistente

Nenhum dos dois contratos é ferramenta (`x-assistant.exposed: false`). É o que já dizem os "uso via assistente" do Início e da navegação: escolher atalhos e ordem é feito na tela "Personalizar navegação". Lá também está escrito "sem contrato CQRS". Com este ADR essa frase fica desatualizada, e a correção (para "contrato não exposto ao assistente") vai na próxima rodada do módulo.

## Alternativas consideradas

| Opção | Prós | Contras |
|---|---|---|
| **Serviço de identidade e família, por conta** (escolhida) | O usuário já está lá; sem serviço novo; apagar a conta apaga as preferências | O serviço passa a ter um dado que não é de família |
| Preferências só no aparelho | Nenhum contrato novo | Não cumpre "em todos os aparelhos" (`RN-INI-RESUMO-010`, `RN-INI-PASSOS-003`, `RN-INI-ATALHO-002`, `RN-APP-NAV-013`); os casos E2E de várias plataformas não teriam como passar |
| Serviço novo de preferências | Fronteira limpa | Custo fixo e operação de mais um serviço para quatro campos; contraria "custo tendendo a zero" |
| Atributos do usuário no Cognito | Já existe por usuário | Limite de tamanho e de escrita; mistura identidade de login com preferência de tela; não tem a fila nem o conflito por campo |

## Consequências

- O catálogo [`catalogo-identidade-familia.md`](../03-cqrs-e-eventos/catalogo-identidade-familia.md) e `codigo/contratos/family` ganham `CMD-UpdateMyPreferences`, `QRY-GetMyPreferences` e `EVT-UserPreferencesUpdated`.
- `RF-APP-NAV-010` passa a cumprir "vale em todos os aparelhos" nos três apps. A mudança desce junto com a implementação do Início.
- Testes: o serviço testa o conflito por campo e a dispensa por chave; o E2E de `RF-INI-PASSOS-003` e de `RF-INI-ATALHO-002` usa duas plataformas com a mesma conta de teste.
